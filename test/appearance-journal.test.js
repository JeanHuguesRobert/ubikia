import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyOwnCommentObservation} from '../src/publication/own-comment-observer.js';
import {planOwnCommentAppend,reconcileOwnCommentJournal} from '../src/publication/appearance-journal.js';
import {createGithubAppearanceCustody} from '../src/publication/github-appearance-journal.js';
const parent='https://example.org/library/post/1',publisher='https://example.org/me';
const plan={platform:'forum',parent_url:parent,publisher_url:publisher,publisher:'Library reader',final_text:'Reading room open on Saturday.',observed_by:'fixture'};
const verify=(opts={})=>classifyOwnCommentObservation(plan,{status:'observed',parent_url:parent,publisher_url:publisher,published_comment:true,canonical_url:parent+'?comment_id=1',platform_id:'1',text:plan.final_text,...opts},{now:()=> '2026-12-21T12:00:00.000Z'});
const empty=()=>({public:{visibility:'public',revision:'p1',files:[]},restricted:{visibility:'restricted',revision:'r1',files:[]}});
test('write restricted, read independently, replay idempotently; public partition unchanged',async()=>{
 const state=empty();let writes=0;
 const custody={read:async()=>structuredClone(state),append:async p=>{writes++;assert.equal(p.visibility,'restricted');assert.equal(p.revision,'r1');state.restricted.files.push({path:p.path,text:p.text});state.restricted.revision='r2';return {ok:true,revision:'r2'}}};
 const dry=await reconcileOwnCommentJournal(verify(),custody);assert.equal(dry.status,'prepared_not_written');assert(!dry.text);assert.equal(writes,0);
 const a=await reconcileOwnCommentJournal(verify(),custody,{write:true});assert.equal(a.status,'reconciled');assert.equal(a.path,'appearance-log/forum/2026/12/segment-0001.jsonl');assert.equal(writes,1);
 assert.equal((await reconcileOwnCommentJournal(verify(),custody,{write:true})).status,'already_recorded');assert.equal(writes,1);assert.deepEqual(state.public.files,[]);
 assert.equal(planOwnCommentAppend(verify({public_audience:true}),state).status,'conflict');
});
test('public routing, tampered history and missing readback fail',async()=>{
 const p=planOwnCommentAppend(verify({public_audience:true}),empty());assert.equal(p.visibility,'public');
 const s=empty();s.public.files.push({path:p.path,text:p.text.replace('Saturday','Sunday')});
 assert.throws(()=>planOwnCommentAppend(verify(),s),/integrity_conflict/);
 await assert.rejects(reconcileOwnCommentJournal(verify(),{read:async()=>empty(),append:async()=>({ok:true,revision:'r2'})},{write:true}),/readback_unconfirmed/);
});
test('GitHub custody refuses wrong visibility before reading any blob',async()=>{
 let calls=0;const custody=createGithubAppearanceCustody({publicRepo:'fixture/public',restrictedRepo:'fixture/private',api:()=>{calls++;return {full_name:'fixture/public',visibility:'private',default_branch:'main'}}});
 await assert.rejects(custody.read(),/visibility_unconfirmed/);assert.equal(calls,1);
});
