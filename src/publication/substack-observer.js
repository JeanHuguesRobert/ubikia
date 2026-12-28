// Verification of an author-selected public appearance. GET only; never
// publish, access private drafts, or treat a navigation as a publication.
import {createHash} from 'node:crypto';
import {upsertPublicationLedgerEntry} from '../audible/publication-ledger.js';
import {observeArchivedSubstackPost} from './substack-archive.js';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hash=/^[a-f0-9]{64}$/;
export function validateSubstackObservationPlan(plan){
 const u=new URL(plan.draft_url);
 if(u.protocol!=='https:'||u.port||u.username||u.password||u.search||u.hash||
   !/^[a-z0-9-]+\.substack\.com$/.test(u.hostname)||!/^\/publish\/post\/[1-9][0-9]*$/.test(u.pathname)||
   !/^[\w.-]+\/[\w.-]+$/.test(plan.source?.repository||'')||!/^([a-f0-9]{40})$/.test(plan.source?.commit||'')||
   !hash.test(plan.source?.source_sha256||'')||typeof plan.source?.path!=='string'||!plan.source.path.endsWith('.md')||
   plan.source.path.split('/').some(s=>!s||s==='..'||s==='.')||
   typeof plan.title!=='string'||!plan.title.trim())throw Error('observation_plan_invalid');
 return {origin:u.origin,id:u.pathname.split('/').at(-1)};
}
export function substackCandidate(plan,value){
 const {origin}=validateSubstackObservationPlan(plan);
 let u;try{u=new URL(value)}catch{return null}
 if(u.origin!==origin||u.username||u.password||!/^\/p\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname))return null;
 return origin+u.pathname.replace(/\/$/,'');
}
export function planFromSubstackArtifact(artifact,draft_url){
 if(artifact?.schema!=='ubikia.substack-draft/v1'||artifact.publication!=='not_submitted'||
    typeof artifact.html!=='string'||sha(artifact.html)!==artifact.html_sha256)throw Error('artifact_invalid');
 const p={draft_url,title:artifact.title,source:{repository:artifact.source?.repository,path:artifact.source?.path,commit:artifact.source?.revision,source_sha256:artifact.source?.sha256}};
 validateSubstackObservationPlan(p);return p;
}
export async function observeSubstackPublication(plan,candidate,{fetchImpl=fetch,now=()=>new Date().toISOString()}={}){
 const {origin,id}=validateSubstackObservationPlan(plan);
 const url=substackCandidate(plan,candidate);
 if(!url)return {status:'waiting',reason:'no_public_candidate'};
 const slug=new URL(url).pathname.split('/').at(-1);
 const r=await fetchImpl(origin+'/api/v1/posts/'+slug,{method:'GET',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
 if(r.status===404||r.status===403)return {status:'waiting',reason:'not_publicly_observed'};
 if(!r.ok)throw Error('substack_observation_http_'+r.status);
 const raw=await r.text();
 if(raw.length>2_000_000)throw Error('substack_response_too_large');
 const d=JSON.parse(raw);
 if(String(d.id)!==id)return {status:'waiting',reason:'different_post'};
 if(d.is_published!==true||d.audience!=='everyone'||d.canonical_url!==url||
   typeof d.body_html!=='string'||!d.body_html.trim()||typeof d.title!=='string'||!d.title.trim()||
   typeof d.post_date!=='string'||!Number.isFinite(Date.parse(d.post_date)))return {status:'waiting',reason:'publication_not_verified'};
 return {status:'verified',entry:{
   id:'substack:'+id,platform:'substack',platform_id:id,url,canonical_url:url,title:d.title,subtitle:d.subtitle??'',
   visibility:'public',status:'published',published_at:new Date(d.post_date).toISOString(),recorded_at:now(),
   recorded_by:'Ubikia — observation of author publication',slug,
   source:{...plan.source,relation:'source du brouillon identifié par le même ID ; identité textuelle non présumée'},
   product:{kind:'editorial_article',form:'substack_article',platform_package:'substack'},
   published_html:d.body_html,
   evidence:{type:'public_substack_api_and_bound_draft_id',remote_verification:'confirmed',body_html_sha256:sha(d.body_html),draft_id:id,endpoint:origin+'/api/v1/posts/'+slug,email_distribution:'not_verified',
     ...(typeof d.updated_at==='string'&&Number.isFinite(Date.parse(d.updated_at))?{remote_updated_at:new Date(d.updated_at).toISOString()}: {})},
   platform_as_backup:true,notes:'Publication constatée, non émise par le mécanisme de vérification.'
 }};
}
// For an existing historical appearance, identify the public post, not a
// supposedly recovered original draft. Source is the new complement only.
export async function observeSubstackRevisionBaseline(plan,options={}){
 const {id}=validateSubstackObservationPlan(plan);
 if(typeof plan.public_url!=='string'||substackCandidate(plan,plan.public_url)!==plan.public_url||
    (plan.source_role!==undefined&&plan.source_role!=='editorial_complement'))throw Error('revision_plan_invalid');
 if(plan.source_role==='editorial_complement')return observeArchivedSubstackPost({id:'substack:'+id,url:plan.public_url},options);
 return observeSubstackPublication(plan,plan.public_url,options);
}

// Explicit update of an existing appearance. Observation alone is not
// permission to replace a prior snapshot or to claim an unplanned edit.
export async function observeSubstackRevision(plan,candidate,options={}){
 const previous=plan.expected_previous_sha256,expected=plan.expected_body_html_sha256;
 if(!hash.test(previous||'')||!hash.test(expected||'')||previous===expected||
    typeof plan.public_url!=='string'||substackCandidate(plan,plan.public_url)!==plan.public_url||
    substackCandidate(plan,candidate)!==plan.public_url||
    typeof plan.subtitle!=='string'||typeof plan.published_at!=='string'||
    !Number.isFinite(Date.parse(plan.published_at)))throw Error('revision_plan_invalid');
 const observed=await observeSubstackRevisionBaseline(plan,options);
 if(observed.status!=='verified')return observed;
 const e=observed.entry;
 if(e.title!==plan.title||e.subtitle!==plan.subtitle||e.published_at!==plan.published_at)
  return {status:'waiting',reason:'revision_identity_changed'};
 if(e.evidence.body_html_sha256===previous)return {status:'waiting',reason:'revision_not_public'};
 if(e.evidence.body_html_sha256!==expected)return {status:'waiting',reason:'revision_unexpected_content'};
 const retrospective=plan.source_role==='editorial_complement';
 return {...observed,entry:{...e,
   source:{...plan.source,relation:'source du complément éditorial attendu ; révision publique vérifiée par empreinte exacte'},
   ...(retrospective?{evidence:{...e.evidence,type:'public_substack_api_existing_post_revision',
     previous_body_html_sha256:previous,source_role:'editorial_complement'}}:{})},
   revision:{expected_previous_sha256:previous,expected_body_html_sha256:expected,
     ...(retrospective?{source_role:'editorial_complement'}:{})}};
}

export async function reconcileSubstackRevision(observation,{ledgerPath}={}){
 if(observation?.status!=='verified'||!observation.revision)throw Error('verified_revision_required');
 const e=observation.entry;
 if(e?.platform!=='substack'||e?.evidence?.type!==(observation.revision.source_role==='editorial_complement'?
    'public_substack_api_existing_post_revision':'public_substack_api_and_bound_draft_id')||
    sha(e.published_html)!==e.evidence.body_html_sha256)throw Error('observation_integrity_invalid');
 return upsertPublicationLedgerEntry(e,{...(ledgerPath?{ledgerPath}:{}),reconcileRevision:observation.revision});
}

export async function reconcileSubstackObservation(observation,{ledgerPath}={}){
 if(observation?.status!=='verified')throw Error('verified_observation_required');
 const e=observation.entry;
 if(e?.platform!=='substack'||e?.evidence?.type!=='public_substack_api_and_bound_draft_id'||
    sha(e.published_html)!==e.evidence.body_html_sha256)throw Error('observation_integrity_invalid');
 return upsertPublicationLedgerEntry(e,{...(ledgerPath?{ledgerPath}:{}),reconcileObserved:true});
}
