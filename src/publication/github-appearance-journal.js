import {execFileSync} from 'node:child_process';
import {createObservedAppearance} from './appearance-trace.js';

// Operator adapter. The caller supplies the authorized custody configuration,
// not a browser page or an untrusted plan. No tokens or bodies in diagnostics.
export function createGithubAppearanceCustody({publicRepo,restrictedRepo,branch='main',api=ghApi}={}){
 const repos={public:publicRepo,restricted:restrictedRepo};
 if(Object.values(repos).some(r=>!(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(r||'')))||
    publicRepo===restrictedRepo||branch!=='main')throw Error('journal_repo_config_invalid');
 const route=(v,suffix='')=>'repos/'+repos[v]+suffix;
 function check(v){
  const meta=api(route(v));
  if(meta.full_name?.toLowerCase()!==repos[v].toLowerCase()||meta.visibility!==(v==='public'?'public':'private')||meta.default_branch!==branch)throw Error('journal_repository_visibility_unconfirmed');
  const sha=api(route(v,'/git/ref/heads/'+branch)).object?.sha;
  if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('journal_revision_unconfirmed');
  return sha;
 }
 function snapshot(v){
  const revision=check(v);
  const tree=api(route(v,'/git/commits/'+revision)).tree?.sha;
  if(!/^[a-f0-9]{40}$/.test(tree||''))throw Error('journal_tree_unconfirmed');
  const list=api(route(v,'/git/trees/'+tree+'?recursive=1'));
  if(list.truncated!==false||!Array.isArray(list.tree))throw Error('journal_tree_incomplete');
  const files=list.tree.filter(e=>e.path.startsWith('appearance-log/')&&e.path.endsWith('.jsonl')).map(e=>{
   if(e.type!=='blob'||e.mode!=='100644')throw Error('journal_blob_invalid');
   const b=api(route(v,'/git/blobs/'+e.sha));
   if(b.encoding!=='base64'||b.sha!==e.sha||typeof b.content!=='string')throw Error('journal_blob_unconfirmed');
   return {path:e.path,text:Buffer.from(b.content,'base64').toString('utf8')};
  });
  return {visibility:v,revision,tree,files};
 }
 return {
  async read(){return {public:snapshot('public'),restricted:snapshot('restricted')}},
  async append(plan){
   const v=plan.visibility;
   if(!['public','restricted'].includes(v)||plan.status!=='prepared_not_written'||typeof plan.text!=='string'||!/^appearance-log\/[a-z][a-z0-9-]{0,30}\/\d{4}\/(?:0[1-9]|1[0-2])\/segment-\d{4}\.jsonl$/.test(plan.path||''))throw Error('journal_append_invalid');
   const s=snapshot(v),other=v==='public'?'restricted':'public';
   if(s.revision!==plan.expected[v]||check(other)!==plan.expected[other])throw Error('journal_revision_changed');
   const old=s.files.find(f=>f.path===plan.path)?.text??'';
   const prefix=old+(old&&!old.endsWith('\n')?'\n':'');
   if(!plan.text.startsWith(prefix)||!plan.text.endsWith('\n'))throw Error('journal_not_append_only');
   const added=plan.text.slice(prefix.length,-1);
   if(!added||added.includes('\n'))throw Error('journal_append_one_record_required');
   const a=JSON.parse(added);
   if(a.schema!=='ubikia.observed-appearance.v0.1'||a.kind!=='comment'||a.visibility!==v||a.id!==plan.appearance_ref||a.integrity_sha256!==plan.integrity_sha256||createObservedAppearance(a).integrity_sha256!==a.integrity_sha256)throw Error('journal_append_record_invalid');
   const tree=api(route(v,'/git/trees'),{base_tree:s.tree,tree:[{path:plan.path,mode:'100644',type:'blob',content:plan.text}]});
   const commit=api(route(v,'/git/commits'),{message:'Append verified own appearance',tree:tree.sha,parents:[s.revision]});
   if(!/^[a-f0-9]{40}$/.test(commit.sha||''))throw Error('journal_commit_unconfirmed');
   // The ref update is non-forced: concurrent commits cannot be overwritten.
   const ref=api(route(v,'/git/refs/heads/'+branch),{sha:commit.sha,force:false},'PATCH');
   if(ref.object?.sha!==commit.sha)throw Error('journal_ref_unconfirmed');
   return {ok:true,revision:commit.sha};
  }
 };
}
function ghApi(path,payload,method='POST'){
 try{
  return JSON.parse(execFileSync('gh',['api',path,...(payload?['--method',method,'--input','-']:[])],
   {encoding:'utf8',input:payload?JSON.stringify(payload):undefined,stdio:['pipe','pipe','pipe'],maxBuffer:24*1024*1024,timeout:20000}));
 }catch{throw Error('journal_github_transport_failed');}
}
