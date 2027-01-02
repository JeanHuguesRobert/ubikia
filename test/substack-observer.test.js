import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {observeSubstackPublication,reconcileSubstackObservation,substackCandidate,planFromSubstackArtifact} from '../src/publication/substack-observer.js';
import {upsertPublicationLedgerEntry} from '../src/audible/publication-ledger.js';
const origin='https://demo.substack.com',url=origin+'/p/essay',draft_url=origin+'/publish/post/123';
const source={repository:'owner/repo',path:'essay.md',commit:'a'.repeat(40),source_sha256:'b'.repeat(64)};
const plan={draft_url,title:'Essay',source};
const sha=x=>createHash('sha256').update(x).digest('hex');
const data={id:123,is_published:true,audience:'everyone',canonical_url:url,body_html:'<h2>Title</h2><p>Edited &amp; public.</p>',title:'Essay',subtitle:'Subtitle',post_date:'2026-12-19T20:20:33.127Z'};
const fake=(changes={})=>async (target,options)=>{
 assert.equal(target,origin+'/api/v1/posts/essay');assert.equal(options.method,'GET');assert.equal(options.redirect,'error');
 return new Response(JSON.stringify({...data,...changes}),{status:200});
};
const observe=(changes={})=>observeSubstackPublication(plan,url,{fetchImpl:fake(changes),now:()=> '2026-12-20T04:00:00.000Z'});
test('bound draft identity and canonical public appearance, never mere navigation',async()=>{
 assert.equal(substackCandidate(plan,url+'?utm_source=app#x'),url);
 assert.equal(substackCandidate(plan,'https://evil.example/p/essay'),null);
 assert.equal(substackCandidate(plan,draft_url),null);
 assert.equal((await observe({id:456})).reason,'different_post');
 assert.equal((await observe({is_published:false})).status,'waiting');
 assert.equal((await observe({audience:'only_paid'})).status,'waiting');
 assert.equal((await observe({canonical_url:origin+'/p/other'})).status,'waiting');
 const got=await observe();
 assert.equal(got.status,'verified');assert.equal(got.entry.id,'substack:123');
 assert.equal(got.entry.published_html,data.body_html);assert.equal(got.entry.evidence.body_html_sha256,sha(data.body_html));
 assert.equal(got.entry.source.commit,source.commit);
});
test('a pinned render artifact establishes the source and draft binding',()=>{
 const html='<p>Essay</p>';
 const p=planFromSubstackArtifact({schema:'ubikia.substack-draft/v1',publication:'not_submitted',source:{repository:source.repository,path:source.path,revision:source.commit,sha256:source.source_sha256},title:'Essay',html,html_sha256:sha(html)},draft_url);
 assert.deepEqual(p,plan);
 assert.throws(()=>planFromSubstackArtifact({},draft_url),/artifact_invalid/);
});
test('ledger keeps exact snapshot; replay is byte-identical; changed publication conflicts',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'ubikia-observe-')),ledgerPath=join(dir,'ledger.json');
 try{
  const verified=await observe();
  assert.equal((await reconcileSubstackObservation(verified,{ledgerPath})).changed,true);
  const bytes=await readFile(ledgerPath,'utf8');
  assert.equal(JSON.parse(bytes).entries[0].published_html,data.body_html);
  assert.equal((await reconcileSubstackObservation(verified,{ledgerPath})).changed,false);
  assert.equal(await readFile(ledgerPath,'utf8'),bytes);
  await assert.rejects(()=>reconcileSubstackObservation({status:'waiting'},{ledgerPath}),/verified_observation_required/);
  const changed=await observe({body_html:'<p>New version</p>'});
  await assert.rejects(()=>reconcileSubstackObservation(changed,{ledgerPath}),/observation_conflict/);
  assert.equal(await readFile(ledgerPath,'utf8'),bytes);
  await writeFile(ledgerPath+'.lock','other writer');
  await assert.rejects(()=>reconcileSubstackObservation(verified,{ledgerPath}),/ledger_busy/);
 }finally{await rm(dir,{recursive:true,force:true})}
});
test('generic ledger keeps observed text and unrelated fields',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'ubikia-ledger-')),ledgerPath=join(dir,'ledger.json');
 try{
 const text='Published text',entry={id:'facebook:example',platform:'facebook',url:'https://www.facebook.com/example/posts/example',visibility:'public',status:'published',title:'Example',source,evidence:{remote_verification:'confirmed',published_text_sha256:sha(text)},published_text:text,published_at_display:'Today'};
 const first=await upsertPublicationLedgerEntry(entry,{ledgerPath,reconcileObserved:true});
 assert.equal(first.entry.published_text,text);
 await upsertPublicationLedgerEntry({id:entry.id,platform:entry.platform,url:entry.url,notes:'New note'},{ledgerPath});
 const updated=JSON.parse(await readFile(ledgerPath,'utf8')).entries[0];
 assert.equal(updated.published_text,text);assert.equal(updated.published_at_display,'Today');assert.deepEqual(updated.source,source);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('generic updates return the correct entry even after chronological reordering',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'ubikia-ledger-order-')),ledgerPath=join(dir,'ledger.json');
 try{
 const a={id:'youtube:a',platform:'youtube',url:'https://youtu.be/a',published_at:'2026-01-01T00:00:00Z'};
 const b={id:'youtube:b',platform:'youtube',url:'https://youtu.be/b',published_at:'2026-02-01T00:00:00Z'};
 await upsertPublicationLedgerEntry(a,{ledgerPath});await upsertPublicationLedgerEntry(b,{ledgerPath});
 const updated=await upsertPublicationLedgerEntry({...a,published_at:'2026-03-01T00:00:00Z'},{ledgerPath});
 assert.equal(updated.entry.id,a.id);assert.equal(JSON.parse(await readFile(ledgerPath,'utf8')).entries[1].id,a.id);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('explicit revisions append to the same appearance, preserve the original, and reject stale or unplanned edits',async()=>{
 const {observeSubstackRevision,reconcileSubstackRevision}=await import('../src/publication/substack-observer.js');
 const {latestPublicationSnapshot}=await import('../src/audible/publication-ledger.js');
 const dir=await mkdtemp(join(tmpdir(),'ubikia-revise-')),ledgerPath=join(dir,'ledger.json');
 try{
  const initial=await observe();await reconcileSubstackObservation(initial,{ledgerPath});
  const updated=data.body_html+'<p>New link</p>',source2={...source,commit:'c'.repeat(40),source_sha256:'d'.repeat(64)};
  const p={...plan,public_url:url,source:source2,subtitle:data.subtitle,published_at:data.post_date,expected_previous_sha256:sha(data.body_html),expected_body_html_sha256:sha(updated)};
  const get=(changes,p2=p)=>observeSubstackRevision(p2,url,{fetchImpl:fake(changes),now:()=> '2026-12-28T04:00:00.000Z'});
  assert.equal((await get({})).reason,'revision_not_public');
  assert.equal((await get({body_html:'changed'})).reason,'revision_unexpected_content');
  assert.equal((await get({body_html:updated,title:'Other'})).reason,'revision_identity_changed');
  const v=await get({body_html:updated,updated_at:'2026-12-28T03:00:00Z'});assert.equal(v.status,'verified');
  assert.equal((await reconcileSubstackRevision(v,{ledgerPath})).changed,true);
  const bytes=await readFile(ledgerPath,'utf8'),l=JSON.parse(bytes);assert.equal(l.entries.length,1);
  const e=l.entries[0];assert.equal(e.published_html,data.body_html);assert.deepEqual(e.source,initial.entry.source);assert.deepEqual(e.evidence,initial.entry.evidence);assert.equal(e.revisions.length,1);
  assert.equal(latestPublicationSnapshot(e).published_html,updated);assert.equal(latestPublicationSnapshot(e).published_at,initial.entry.published_at);
  assert.equal((await reconcileSubstackRevision(v,{ledgerPath})).changed,false);assert.equal(await readFile(ledgerPath,'utf8'),bytes);
  const other=updated+'<p>Second</p>',p2={...p,expected_body_html_sha256:sha(other)};
  const stale=await get({body_html:other},p2);await assert.rejects(()=>reconcileSubstackRevision(stale,{ledgerPath}),/revision_conflict/);
  await assert.rejects(()=>reconcileSubstackObservation(v,{ledgerPath}),/observation_conflict/);
  assert.equal(await readFile(ledgerPath,'utf8'),bytes);
  const next=await get({body_html:other},{...p2,expected_previous_sha256:sha(updated)});assert.equal((await reconcileSubstackRevision(next,{ledgerPath})).changed,true);
  assert.equal(JSON.parse(await readFile(ledgerPath,'utf8')).entries[0].revisions.length,2);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('public Notes use a distinct identifier and exact text, native media and account binding',async()=>{
 const {observeSubstackNote,reconcileSubstackNote}=await import('../src/publication/substack-observer.js');
 const url='https://substack.com/profile/42-demo/note/c-123',canonical='https://substack.com/@demo/note/c-123';
 const body='A native video Note\n\nFull text',date='2027-01-02T16:42:46.599Z';
 const ld={'@type':'SocialMediaPosting',identifier:'c-123',url:canonical,datePublished:'2027-01-02T16:42:46Z',author:{identifier:'42',alternateName:'demo',name:'Demo'},text:body};
 const comment={id:123,user_id:42,handle:'demo',type:'feed',post_id:null,ancestor_path:'',body,date,attachments:[{id:'a',type:'video',comment_id:123,user_id:42,media_upload_id:'m',mediaUpload:{id:'m',user_id:42,name:'v.mp4',state:'transcoded',primary_file_size:123,width:1280,height:720,duration:120}}]};
 const get=async (patch={})=>observeSubstackNote({url,account_id:'42'},{fetchImpl:async(target,opts)=>{assert.equal(target,url);assert.equal(opts.method,'GET');return new Response('<script type="application/ld+json">'+JSON.stringify(ld)+'</script><script type="application/json" id="preloads-json">'+JSON.stringify({feedData:{feedItem:{comment:{...comment,...patch}}}})+'</script>')},now:()=>date});
 const o=await get();assert.equal(o.status,'verified');assert.equal(o.entry.id,'substack:c-123');assert.equal(o.entry.product.form,'substack_note');assert.equal(o.entry.canonical_url,canonical);assert.equal(o.entry.evidence.native_video[0].primary_file_size,123);assert.equal(o.entry.published_text,body);
 assert.equal((await get({user_id:43})).status,'waiting');assert.equal((await get({body:'different'})).status,'waiting');
 const dir=await mkdtemp(join(tmpdir(),'ubikia-note-')),ledgerPath=join(dir,'ledger.json');
 try{await upsertPublicationLedgerEntry({id:'substack:123',platform:'substack',url:'https://demo.substack.com/p/essay',platform_id:'123',product:{form:'substack_article'}},{ledgerPath});assert.equal((await reconcileSubstackNote(o,{ledgerPath})).changed,true);assert.equal((await reconcileSubstackNote(o,{ledgerPath})).changed,false);assert.equal(JSON.parse(await readFile(ledgerPath,'utf8')).entries.length,2);}
 finally{await rm(dir,{recursive:true,force:true})}
});
