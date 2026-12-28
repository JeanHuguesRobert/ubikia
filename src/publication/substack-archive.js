// Public recovery, independent of any earlier draft or authoring operation.
import {createHash} from 'node:crypto';
import {upsertPublicationLedgerEntry} from '../audible/publication-ledger.js';
const sha=s=>createHash('sha256').update(s).digest('hex');
export async function observeArchivedSubstackPost(locator,{fetchImpl=fetch,now=()=>new Date().toISOString()}={}){
 const url=new URL(locator?.url),id=locator?.id?.split(':').at(-1);
 if(!/^[a-z0-9-]+\.substack\.com$/.test(url.hostname)||url.protocol!=='https:'||url.port||url.username||url.password||url.search||url.hash||
    !/^\/p\/[a-zA-Z0-9_-]+$/.test(url.pathname)||!/^substack:[1-9][0-9]*$/.test(locator.id||''))throw Error('archive_locator_invalid');
 const endpoint=url.origin+'/api/v1/posts/'+url.pathname.split('/').at(-1);
 const r=await fetchImpl(endpoint,{method:'GET',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
 if(!r.ok)return {status:'waiting',reason:'archive_http_'+r.status};
 const raw=await r.text();if(raw.length>2_000_000)throw Error('archive_response_too_large');
 const p=JSON.parse(raw);
 if(String(p.id)!==id||p.canonical_url!==url.href||p.is_published!==true||p.audience!=='everyone'||
    typeof p.body_html!=='string'||!p.body_html.trim()||typeof p.title!=='string'||!p.title.trim()||
    typeof p.post_date!=='string'||!Number.isFinite(Date.parse(p.post_date)))return {status:'waiting',reason:'archive_public_identity_unverified'};
 return {status:'verified',entry:archiveEntryFromObservation({id:locator.id,url:url.href,title:p.title,subtitle:p.subtitle??'',published_at:new Date(p.post_date).toISOString(),body_html:p.body_html,body_sha256:sha(p.body_html),remote_updated_at:p.updated_at??null,status:'observed_public'},now())};
}
// The observation packet is from a bounded GET of the public API, not a
// claimed original or a reconstructed source. Caller must retain provenance.
export function archiveEntryFromObservation(p,observedAt){
 if(p?.status!=='observed_public'||typeof p.body_html!=='string'||sha(p.body_html)!==p.body_sha256||
   typeof observedAt!=='string'||!Number.isFinite(Date.parse(observedAt)))throw Error('archive_observation_invalid');
 const u=new URL(p.url),id=p.id.split(':').at(-1),slug=u.pathname.split('/').at(-1);
 return {id:p.id,platform:'substack',platform_id:id,url:p.url,canonical_url:p.url,title:p.title,subtitle:p.subtitle??'',
  visibility:'public',status:'published',published_at:p.published_at,recorded_at:observedAt,recorded_by:'Ubikia — retrospective public archive observation',
  source:null,slug,product:{kind:'editorial_article',form:'substack_article',platform_package:'substack'},
  published_html:p.body_html,evidence:{type:'public_substack_api_retrospective',remote_verification:'confirmed',post_id:id,
   endpoint:u.origin+'/api/v1/posts/'+slug,body_html_sha256:p.body_sha256,observed_at:observedAt,
   remote_updated_at:p.remote_updated_at??null,original_version:'not_asserted',email_distribution:'not_verified'},
  platform_as_backup:true,notes:'Public snapshot observed retrospectively; not a new publication or proof of its initial historical content.'};
}
export function reconcileArchivedSubstackPost(observation,{ledgerPath}={}){
 if(observation?.status!=='verified')throw Error('verified_archive_observation_required');
 return upsertPublicationLedgerEntry(observation.entry,{...(ledgerPath?{ledgerPath}:{}),recoverPublicSnapshot:true});
}
