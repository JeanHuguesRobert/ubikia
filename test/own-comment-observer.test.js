import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyOwnCommentObservation,prepareOwnCommentReconciliation} from '../src/publication/own-comment-observer.js';
const parent='https://example.org/posts/123',publisher='https://example.org/users/me';
const plan={platform:'forum',parent_url:parent,publisher_url:publisher,publisher:'Fixture author',
 final_text:'A reading room.\n\nOpen on Saturday. #Reading',observed_by:'fixture observer'};
const observed={status:'observed',parent_url:parent,publisher_url:publisher,published_comment:true,
 canonical_url:parent+'?comment_id=99',platform_id:'99',text:plan.final_text.replace('\n\n','\n')};
const verify=o=>classifyOwnCommentObservation(plan,o,{now:()=> '2026-12-21T12:00:00.000Z'});
test('own published comment preserves observed text and restricted visibility by default',()=>{
 const r=verify(observed);
 assert.equal(r.status,'verified');assert.equal(r.appearance.text_snapshot,observed.text);
 assert.equal(r.appearance.visibility,'restricted');assert.equal(r.submitted,false);
 assert.equal(r.appearance.locator.retrieval_locator,parent);
 assert.equal(verify({...observed,public_audience:true}).appearance.visibility,'public');
});
test('draft, unrelated author, wrong parent, edited body and missing locator do not verify',()=>{
 for(const delta of [{published_comment:false},{publisher_url:'https://example.org/users/other'},
  {parent_url:'https://example.org/posts/elsewhere'},{text:'other'},{platform_id:null},
  {canonical_url:'https://elsewhere.org/comment/99'}]){
  assert.equal(verify({...observed,...delta}).status,'waiting');
 }
});
test('immutable appearance preparation is idempotent and refuses conflicts',()=>{
 const r=verify(observed),a=r.appearance;
 assert.equal(prepareOwnCommentReconciliation(r).status,'prepared_not_written');
 assert.equal(prepareOwnCommentReconciliation(r,[a]).status,'already_recorded');
 assert.equal(prepareOwnCommentReconciliation(r,[{...a,text_snapshot_sha256:'different'}]).status,'conflict');
 assert.throws(()=>prepareOwnCommentReconciliation({...r,appearance:{...a,text_snapshot:'tampered'}}),/integrity_conflict/);
});

test('historical comment with a later locator observation is not duplicated',()=>{
 const r=verify(observed),a=r.appearance;
 const historic={...a,id:'local-historical-observation',locator:{canonical_url:null,retrieval_locator:parent,platform_id:null}};
 const locator={schema:'ubikia.appearance-locator-observation.v0.1',appearance_ref:historic.id,locator:a.locator};
 assert.equal(prepareOwnCommentReconciliation(r,[historic]).reason,'own_comment_unresolved_prior_locator');
 assert.deepEqual(prepareOwnCommentReconciliation(r,[historic,locator]),{status:'already_recorded',appearance_ref:historic.id});
 assert.equal(prepareOwnCommentReconciliation(r,[locator]).reason,'own_comment_orphan_locator');
});

test('numeric locator IDs on other services do not establish an alias',()=>{
 const r=verify(observed),a=r.appearance;
 const historic={...a,id:'other:comment:99',platform:'other',locator:{canonical_url:null,retrieval_locator:'https://other.example/post',platform_id:null}};
 const other={schema:'ubikia.appearance-locator-observation.v0.1',appearance_ref:historic.id,
  locator:{canonical_url:'https://other.example/post?comment_id=99',platform_id:'99'}};
 assert.equal(prepareOwnCommentReconciliation(r,[historic,other]).status,'prepared_not_written');
});
