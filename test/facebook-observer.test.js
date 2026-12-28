import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {facebookCandidate,classifyFacebookObservation,reconcileFacebookObservation} from '../src/publication/facebook-observer.js';
const author_url='https://www.facebook.com/example',url=author_url+'/posts/pfbid123';
const plan={author_url,prepared_text:'Un exemple.\n\nDeuxième paragraphe.',source:{repository:'owner/repo',path:'essay.md',commit:'a'.repeat(40),source_sha256:'b'.repeat(64)},preview_url:'https://demo.substack.com/p/essay',preview_title:'Essay',linked_publication_id:'substack:123'};
const o={status:'observed',url,author_url,public_audience:true,text:'Un exemple.\nDeuxième paragraphe.\n#Exemple',preview_domain:'demo.substack.com',preview_title:'Essay',preview_url:null};
test('correlation refuses opaque unknown links, unrelated posts, nonpublic or altered text',()=>{
 assert.equal(facebookCandidate(plan,url+'?tracking=1'),url);
 assert.equal(facebookCandidate(plan,'https://www.facebook.com/other/posts/pfbid123'),null);
 assert.equal(classifyFacebookObservation(plan,url,o,{boundTransition:true}).reason,'facebook_correlation_unconfirmed');
 assert.equal(classifyFacebookObservation(plan,url,{...o,preview_url:plan.preview_url}).reason,'facebook_correlation_unconfirmed');
 assert.equal(classifyFacebookObservation(plan,url,{...o,preview_url:plan.preview_url},{boundTransition:true}).status,'verified');
 const known={...plan,known_permalink:url};
 assert.equal(classifyFacebookObservation(known,url,o).status,'verified');
 assert.equal(classifyFacebookObservation(known,url,{...o,public_audience:false}).status,'waiting');
 assert.equal(classifyFacebookObservation(known,url,{...o,text:'Un exemple. Autre texte'}).reason,'facebook_text_changed');
 assert.equal(classifyFacebookObservation(known,url,{...o,preview_url:plan.preview_url+'-other'}).reason,'facebook_destination_conflict');
});
test('reconciliation preserves author hashtags, refuses conflict, replay byte-identical',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'fb-reconcile-')),ledgerPath=join(dir,'ledger.json');
 try{
 const p={...plan,known_permalink:url};
 const v=classifyFacebookObservation(p,url,o);
 assert.equal((await reconcileFacebookObservation(v,{ledgerPath})).changed,true);
 const bytes=await readFile(ledgerPath,'utf8');
 assert.equal(JSON.parse(bytes).entries[0].published_text,o.text);
 assert.equal((await reconcileFacebookObservation(v,{ledgerPath})).changed,false);
 assert.equal(await readFile(ledgerPath,'utf8'),bytes);
 await assert.rejects(()=>reconcileFacebookObservation(classifyFacebookObservation(p,url,{...o,text:o.text+' #Autre'}),{ledgerPath}),/observation_conflict/);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('direct share expands only the independently observed anchor at a known permalink; never confuses the preview',async()=>{
 const full=plan.preview_url,label='https://demo.substack.com/.../essay...';
 const p={...plan,known_permalink:url,prepared_text:'Un exemple.\n\n'+full+'\n\n#Exemple'};
 const direct={...o,text:'Un exemple.\n'+label+'\n#Exemple',body_links:[{label,url:full}],preview_domain:'unrelated.example',preview_title:'Other',preview_url:null};
 const v=classifyFacebookObservation(p,url,direct);
 assert.equal(v.status,'verified');assert.equal(v.entry.evidence.type,'authenticated_browser_bound_public_post_direct_link');
 assert.equal(v.entry.evidence.preview_verified,false);assert.equal(v.entry.evidence.substack_url,full);assert.equal(v.entry.published_text,direct.text);
 for(const a of [{...direct,body_links:[]},{...direct,body_links:[{label,url:full+'-other'}]},{...direct,text:direct.text+' '+label},{...direct,body_links:[...direct.body_links,...direct.body_links]}])assert.equal(classifyFacebookObservation(p,url,a).status,'waiting');
 assert.equal(classifyFacebookObservation({...p,known_permalink:undefined},url,direct,{boundTransition:true}).status,'waiting');
 assert.equal(classifyFacebookObservation(p,url,{...direct,preview_url:full+'-other'}).reason,'facebook_destination_conflict');
 const dir=await mkdtemp(join(tmpdir(),'fb-direct-')),ledgerPath=join(dir,'ledger.json');
 try{assert.equal((await reconcileFacebookObservation(v,{ledgerPath})).changed,true);assert.equal((await reconcileFacebookObservation(v,{ledgerPath})).changed,false)}finally{await rm(dir,{recursive:true,force:true})}
});
