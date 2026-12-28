import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {observeArchivedSubstackPost,reconcileArchivedSubstackPost} from '../src/publication/substack-archive.js';
import {upsertPublicationLedgerEntry} from '../src/audible/publication-ledger.js';
const url='https://demo.substack.com/p/essay',id='substack:123',locator={id,url};
const data={id:123,canonical_url:url,is_published:true,audience:'everyone',title:'Essay',subtitle:'Subtitle',body_html:'<p>First known public text.</p>',post_date:'2026-06-01T00:00:00.000Z'};
const observe=(changes={})=>observeArchivedSubstackPost(locator,{fetchImpl:async(u,o)=>{assert.equal(u,'https://demo.substack.com/api/v1/posts/essay');assert.equal(o.method,'GET');return new Response(JSON.stringify({...data,...changes}));},now:()=> '2026-12-28T04:00:00Z'});
test('retrospective capture is public only and never asserts a historical draft or original version',async()=>{
 for(const c of [{id:999},{canonical_url:url+'2'},{is_published:false},{audience:'only_paid'}])assert.equal((await observe(c)).status,'waiting');
 const r=await observe();assert.equal(r.entry.source,null);assert.equal(r.entry.evidence.original_version,'not_asserted');assert.equal(r.entry.evidence.draft_id,undefined);
});
test('recover missing public snapshots without replacing earlier receipts or sources; exact replay is idempotent',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'substack-archive-')),ledgerPath=join(dir,'ledger.json');
 try{
 const prior={id,platform:'substack',platform_id:'123',url,canonical_url:url,title:'Essay',status:'published',visibility:'public',recorded_at:'2026-06-01',source:{repository:'owner/repo',path:'essay.md',commit:'a'.repeat(40)},evidence:{type:'historical_confirmation',body_html_sha256:createHash('sha256').update(data.body_html).digest('hex')}};
 await upsertPublicationLedgerEntry(prior,{ledgerPath});const r=await observe();const recovered=await reconcileArchivedSubstackPost(r,{ledgerPath});assert.equal(recovered.changed,true);assert.equal(recovered.entry.recorded_at,prior.recorded_at);assert.deepEqual(recovered.entry.source,prior.source);assert.deepEqual(recovered.entry.evidence.prior_receipt,prior.evidence);assert.equal(recovered.entry.published_html,data.body_html);
 const bytes=await readFile(ledgerPath,'utf8');assert.equal((await reconcileArchivedSubstackPost(r,{ledgerPath})).changed,false)
 const changed=await observe({body_html:'<p>Changed</p>'});await assert.rejects(()=>reconcileArchivedSubstackPost(changed,{ledgerPath}),/snapshot_conflict/);assert.equal(await readFile(ledgerPath,'utf8'),bytes);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('historical appearance admits separately sourced complements without inventing draft provenance',async()=>{
 const {observeSubstackRevision,reconcileSubstackRevision}=await import('../src/publication/substack-observer.js');
 const {latestPublicationSnapshot}=await import('../src/audible/publication-ledger.js');
 const sha=s=>createHash('sha256').update(s).digest('hex');
 const dir=await mkdtemp(join(tmpdir(),'substack-archive-revision-')),ledgerPath=join(dir,'ledger.json');
 try{
 const initial=await observe();await reconcileArchivedSubstackPost(initial,{ledgerPath});
 const source={repository:'owner/repo',path:'complement.md',commit:'a'.repeat(40),source_sha256:'b'.repeat(64)};
 const after=data.body_html+'<p>New complement</p>';
 const plan={draft_url:'https://demo.substack.com/publish/post/123',public_url:url,title:data.title,subtitle:data.subtitle,published_at:data.post_date,source,source_role:'editorial_complement',expected_previous_sha256:sha(data.body_html),expected_body_html_sha256:sha(after)};
 const read=async(p,body)=>observeSubstackRevision(p,url,{fetchImpl:async()=>new Response(JSON.stringify({...data,body_html:body})),now:()=> '2026-12-28T05:00:00Z'});
 assert.equal((await read(plan,data.body_html)).reason,'revision_not_public');
 assert.equal((await read(plan,'<p>Unplanned</p>')).reason,'revision_unexpected_content');
 const v=await read(plan,after);assert.equal(v.status,'verified');assert.equal(v.entry.evidence.draft_id,undefined);
 assert.equal(v.entry.evidence.type,'public_substack_api_existing_post_revision');
 assert.equal((await reconcileSubstackRevision(v,{ledgerPath})).changed,true);
 assert.equal((await reconcileSubstackRevision(v,{ledgerPath})).changed,false);
 const e=JSON.parse(await readFile(ledgerPath,'utf8')).entries[0];assert.equal(e.source,null);assert.deepEqual(e.evidence,initial.entry.evidence);assert.equal(e.published_html,data.body_html);assert.equal(latestPublicationSnapshot(e).published_html,after);
 const after2=after+'<p>Other complement</p>',next={...plan,source:{...source,path:'other.md'},expected_previous_sha256:sha(after),expected_body_html_sha256:sha(after2)};
 assert.equal((await reconcileSubstackRevision(await read(next,after2),{ledgerPath})).entry.revisions.length,2);
 const bad={...next,expected_body_html_sha256:sha(after2+'!')};await assert.rejects(async()=>reconcileSubstackRevision(await read(bad,after2+'!'),{ledgerPath}),/revision_conflict/);
 const legacy={...next,source_role:undefined};await assert.rejects(async()=>reconcileSubstackRevision(await read(legacy,after2),{ledgerPath}),/revision_invalid/);
 }finally{await rm(dir,{recursive:true,force:true})}
});
