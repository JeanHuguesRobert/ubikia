// Correlate a bounded, already prepared share to an observed public post.
// An authenticated DOM is evidence of displayed facts, not an anonymous HTTP check.
import {createHash} from 'node:crypto';
import {upsertPublicationLedgerEntry} from '../audible/publication-ledger.js';
const sha=x=>createHash('sha256').update(x,'utf8').digest('hex');
const norm=x=>String(x).replace(/\s+/gu,' ').trim();
const hex=/^[a-f0-9]{64}$/;
export function validateFacebookObservationPlan(p){
 if(!p||!/^https:\/\/www\.facebook\.com\/[A-Za-z0-9.]+$/.test(p.author_url||'')||
    typeof p.prepared_text!=='string'||!p.prepared_text.trim()||p.prepared_text.length>12000||
    !/^[\w.-]+\/[\w.-]+$/.test(p.source?.repository||'')||!/^([a-f0-9]{40})$/.test(p.source?.commit||'')||
    !hex.test(p.source?.source_sha256||'')||typeof p.source?.path!=='string'||!p.source.path.endsWith('.md')||
    p.source.path.split('/').some(s=>!s||s==='..'||s==='.')||
    !/^https:\/\/[a-z0-9-]+\.substack\.com\/p\/[a-zA-Z0-9_-]+$/.test(p.preview_url||'')||
    typeof p.preview_title!=='string'||!p.preview_title.trim()||
    !/^substack:[1-9][0-9]*$/.test(p.linked_publication_id||''))throw Error('facebook_plan_invalid');
 if(p.known_permalink!==undefined&&facebookCandidate(p,p.known_permalink)!==p.known_permalink)throw Error('facebook_known_permalink_invalid');
 return p;
}
export function facebookCandidate(p,value){
 let u;try{u=new URL(value)}catch{return null}
 if(u.origin!=='https://www.facebook.com'||u.username||u.password||
    !u.pathname.startsWith(new URL(p.author_url).pathname+'/posts/')||
    !/^(?:pfbid[A-Za-z0-9]+|[0-9]+)\/?$/.test(u.pathname.slice(new URL(p.author_url).pathname.length+7)))return null;
 return u.origin+u.pathname.replace(/\/$/,'');
}
export function classifyFacebookObservation(plan,candidate,observed,{boundTransition=false,now=()=>new Date().toISOString()}={}){
 validateFacebookObservationPlan(plan);
 const url=facebookCandidate(plan,candidate);
 const wait=reason=>({status:'waiting',reason});
 if(!url||observed?.url!==url||observed?.status!=='observed')return wait(observed?.reason||'facebook_post_unobserved');
 if(observed.author_url!==plan.author_url||observed.public_audience!==true||
    typeof observed.text!=='string'||observed.text.length>20000||!observed.text.trim())return wait('facebook_public_author_unconfirmed');
 // A direct-link share has a different observation contract from a
 // share-channel preview. Only a known permalink may use this route.
 // Expand exactly one independently verified anchor label, never guess
 // what an ellipsis means; keep the observed text unchanged in the ledger.
 const links=Array.isArray(observed.body_links)?observed.body_links:[];
 const direct=links.length===1&&links[0]?.url===plan.preview_url&&
   typeof links[0].label==='string'&&links[0].label.length>0&&
   observed.text.split(links[0].label).length===2&&url===plan.known_permalink;
 const prepared=norm(plan.prepared_text),actual=norm(direct?
   observed.text.replace(links[0].label,links[0].url):observed.text);
 if(actual!==prepared&&!(actual.startsWith(prepared+' ')&&/^#[\p{L}\p{N}_]+(?: #[\p{L}\p{N}_]+)*$/u.test(actual.slice(prepared.length+1))))return wait('facebook_text_changed');
 if(!direct&&(observed.preview_domain!==new URL(plan.preview_url).hostname||observed.preview_title!==plan.preview_title))return wait('facebook_preview_unconfirmed');
 if(observed.preview_url&&observed.preview_url!==plan.preview_url)return wait('facebook_destination_conflict');
 // Old unrelated reposts may have the same text. Only a known permalink or
 // the exact enrolled composer transition can establish this appearance.
 // For an unknown ID also require the actual destination, not a title match.
 if(url!==plan.known_permalink&&(!boundTransition||observed.preview_url!==plan.preview_url))return wait('facebook_correlation_unconfirmed');
 const id=url.split('/').at(-1);
 return {status:'verified',entry:{
  id:'facebook:'+id,platform:'facebook',platform_id:id,url,canonical_url:url,
  title:"Partage de « "+plan.preview_title+" »",visibility:'public',status:'published',
  published_at:null,published_at_display:observed.date_display||null,recorded_at:now(),
  recorded_by:'Ubikia — observation of author publication',
  source:{...plan.source,substack_url:plan.preview_url},
  product:{kind:'editorial_share',form:'social_post',platform_package:'facebook',linked_publication_id:plan.linked_publication_id},
  published_text:observed.text,
  evidence:{type:direct?'authenticated_browser_bound_public_post_direct_link':'authenticated_browser_bound_public_post',remote_verification:'confirmed',
   published_text_sha256:sha(observed.text),public_audience:true,author_url:observed.author_url,
   preview_title:observed.preview_title,preview_domain:observed.preview_domain,
   preview_destination:observed.preview_url||null,correlation:url===plan.known_permalink?'known_permalink':'bound_transition',
   ...(direct?{substack_url:links[0].url,displayed_link:links[0].label,
    normalized_text_matches_prepared_after_link_expansion:true,preview_verified:observed.preview_domain===new URL(plan.preview_url).hostname&&observed.preview_title===plan.preview_title&&observed.preview_url===plan.preview_url}: {})},
  platform_as_backup:true,notes:'Post observé dans le navigateur connecté ; date affichée sans fuseau établi ; aucune émission.'
 }};
}
export async function reconcileFacebookObservation(observation,{ledgerPath}={}){
 const e=observation?.entry;
 if(observation?.status!=='verified'||e?.platform!=='facebook'||!['authenticated_browser_bound_public_post','authenticated_browser_bound_public_post_direct_link'].includes(e.evidence?.type)||
    sha(e.published_text)!==e.evidence.published_text_sha256)throw Error('facebook_verified_observation_required');
 return upsertPublicationLedgerEntry(e,{...(ledgerPath?{ledgerPath}:{}),reconcileObserved:true});
}
