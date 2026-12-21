import {createObservedAppearance} from './appearance-trace.js';

const textKey=s=>s.replace(/\s+/gu,' ').trim();
const safeUrl=s=>{
 try{
  const u=new URL(s);
  return u.protocol==='https:'&&!u.username&&!u.password&&u.href===s;
 }catch{return false}
};

// A prepared receipt is not a publication. The caller supplies the exact
// final text (including any human corrections), its own publisher identity
// and the parent document. A channel adapter must independently observe a
// published comment, not an editor, under those same selectors.
export function classifyOwnCommentObservation(plan,observed,{now=()=>new Date().toISOString()}={}){
 if(!plan||!/^[a-z][a-z0-9-]{0,30}$/.test(plan.platform||'')||
    !safeUrl(plan.parent_url)||!safeUrl(plan.publisher_url)||
    typeof plan.publisher!=='string'||!plan.publisher.trim()||
    typeof plan.final_text!=='string'||!plan.final_text.trim()||plan.final_text.length>20000||
    typeof plan.observed_by!=='string'||!plan.observed_by.trim())throw Error('own_comment_plan_invalid');
 const wait=reason=>({status:'waiting',reason});
 if(observed?.status!=='observed')return wait(observed?.reason||'own_comment_unobserved');
 if(observed.parent_url!==plan.parent_url||observed.publisher_url!==plan.publisher_url||
    observed.published_comment!==true)return wait('own_comment_scope_unconfirmed');
 if(typeof observed.text!=='string'||observed.text.length>20000||textKey(observed.text)!==textKey(plan.final_text))
   return wait('own_comment_text_changed');
 // A locatorless observation can support human judgment but cannot establish
 // an automatic deduplication key. Never invent a platform ID.
 if(typeof observed.platform_id!=='string'||!/^[A-Za-z0-9_-]{1,200}$/.test(observed.platform_id)||
    !safeUrl(observed.canonical_url)||observed.canonical_url===plan.parent_url)
   return wait('own_comment_locator_unconfirmed');
 if(plan.known_comment_url&&plan.known_comment_url!==observed.canonical_url)
   return wait('own_comment_locator_conflict');
 if(new URL(observed.canonical_url).origin!==new URL(plan.parent_url).origin)
   return wait('own_comment_locator_conflict');
 const appearance=createObservedAppearance({
  id:plan.platform+':comment:'+observed.platform_id,platform:plan.platform,kind:'comment',
  text_snapshot:observed.text,visibility:observed.public_audience===true?'public':'restricted',
  observed_at:now(),observed_at_precision:'exact',observed_by:plan.observed_by,publisher:plan.publisher,
  locator:{canonical_url:observed.canonical_url,retrieval_locator:plan.parent_url,platform_id:observed.platform_id},
  parent_context:{kind:'publication',url:plan.parent_url}
 });
 return {status:'verified',appearance,displayed_date:observed.date_display||null,
  correlation:'explicit_final_text_and_observed_locator',submitted:false};
}

// Compare with an existing immutable appearance record. This is deliberately
// prepare-only: placement and authorization belong to the Principal's
// existing source log. A different body is a later observation, not an upsert.
export function prepareOwnCommentReconciliation(result,priorRecords=[]){
 const a=result?.appearance;
 if(result?.status!=='verified'||a?.schema!=='ubikia.observed-appearance.v0.1'||a.kind!=='comment'||
    !a.locator?.platform_id||!Array.isArray(priorRecords))throw Error('own_comment_verified_observation_required');
 // Recompute the immutable record and validate its integrity before routing.
 const validated=createObservedAppearance(a);
 if(validated.integrity_sha256!==a.integrity_sha256)throw Error('own_comment_integrity_conflict');
 const sourceRecords=priorRecords.filter(p=>p?.schema==='ubikia.observed-appearance.v0.1'&&p.kind==='comment');
 const locatorRecords=priorRecords.filter(p=>p?.schema==='ubikia.appearance-locator-observation.v0.1');
 const sameOrigin=l=>{try{return new URL(l.canonical_url).origin===new URL(a.locator.canonical_url).origin}catch{return false}};
 const sameLocator=l=>l&&(l.canonical_url===a.locator.canonical_url||
   (sameOrigin(l)&&l.platform_id&&l.platform_id===a.locator.platform_id));
 const direct=sourceRecords.filter(p=>p.platform===a.platform&&
   (p.id===a.id||p.locator?.platform_id===a.locator.platform_id||sameLocator(p.locator)));
 const linked=locatorRecords.filter(p=>sameLocator(p.locator));
 const aliases=sourceRecords.filter(p=>p.platform===a.platform&&linked.some(l=>l.appearance_ref===p.id));
 const matches=[...new Set([...direct,...aliases])];
 if(linked.some(l=>!sourceRecords.some(p=>p.id===l.appearance_ref)))
   return {status:'conflict',reason:'own_comment_orphan_locator'};
 if(matches.length>1)return {status:'conflict',reason:'own_comment_multiple_records'};
 if(matches.length){
  const p=matches[0];
  const later=locatorRecords.filter(l=>l.appearance_ref===p.id&&l.locator?.canonical_url);
  if((p.locator?.canonical_url&&p.locator.canonical_url!==a.locator.canonical_url)||
     (p.locator?.platform_id&&p.locator.platform_id!==a.locator.platform_id)||
     later.some(l=>l.locator.canonical_url!==a.locator.canonical_url||l.locator.platform_id!==a.locator.platform_id)||
     p.locator?.retrieval_locator!==a.locator.retrieval_locator||p.publisher!==a.publisher||
     p.text_snapshot_sha256!==a.text_snapshot_sha256||p.visibility!==a.visibility)
    return {status:'conflict',reason:'own_comment_later_observation_required',appearance_ref:p.id};
  return {status:'already_recorded',appearance_ref:p.id};
 }
 if(sourceRecords.some(p=>p.platform===a.platform&&!p.locator?.platform_id&&!p.locator?.canonical_url&&
   p.locator?.retrieval_locator===a.locator.retrieval_locator&&p.publisher===a.publisher&&
   p.text_snapshot_sha256===a.text_snapshot_sha256))
   return {status:'conflict',reason:'own_comment_unresolved_prior_locator'};
 return {status:'prepared_not_written',appearance:a};
}
