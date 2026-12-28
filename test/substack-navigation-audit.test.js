import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const origin='https://demo.substack.com',a='substack:1',b='substack:2',urlA=origin+'/p/a',urlB=origin+'/p/b';
const sha=s=>createHash('sha256').update(s).digest('hex');
const post=(id,url,html)=>({id,url,title:id,published_at:'2026-01-01T00:00:00Z',status:'observed_public',body_html:html,body_sha256:sha(html)});
const prop={from:a,to:b,priority:'first',theme:'test',reason:'Related argument'};
test('navigation audit retains one directed relation, distinguishes observed from proposed, and refuses false absence',()=>{
 const dir=mkdtempSync(join(tmpdir(),'substack-audit-'));
 try{
 const path=name=>join(dir,name+'.json'),write=(name,value)=>writeFileSync(path(name),JSON.stringify(value));
 write('ledger',{entries:[]});write('proposals',[prop]);
 const run=(posts,stamp,previous)=>{write('observations',{archive_url:origin+'/archive',observed_at:stamp,posts});if(previous)write('previous',previous);return JSON.parse(execFileSync('python3',['cli/substack-navigation-audit.py','--observations',path('observations'),'--ledger',path('ledger'),'--proposals',path('proposals'),...(previous?['--previous',path('previous')]:[])],{encoding:'utf8'}));};
 const before=[post(a,urlA,'<p>First</p>'),post(b,urlB,'<p>Second</p>')];
 const first=run(before,'2026-12-28T01:00:00Z');assert.equal(first.relations[0].status,'proposed_missing');assert.equal(first.relations[0].review_required,false);
 assert.deepEqual(run(before,'2026-12-28T02:00:00Z',first),first);
 const published=[post(a,urlA,'<p>First <a href="'+urlB+'?utm_source=x">second</a><a href="'+urlB+'">again</a></p>'),before[1]];
 const second=run(published,'2026-12-28T03:00:00Z',first);assert.equal(second.relations.length,1);assert.equal(second.relations[0].status,'observed_public');assert.deepEqual(second.relations[0].proposal,first.relations[0].proposal);
 assert.deepEqual(run(published,'2026-12-28T04:00:00Z',second),second);
 const removed=run(before,'2026-12-28T05:00:00Z',second);assert.equal(removed.relations[0].status,'previously_observed_missing');assert.equal(removed.relations[0].review_required,true);
 write('proposals',[]);const missing=run([before[1]],'2026-12-28T06:00:00Z',second);assert.equal(missing.relations[0].status,'source_unobserved');assert.equal(missing.posts.length,2);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
