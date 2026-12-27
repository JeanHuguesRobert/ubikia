// Pure projection: reuse the existing Markdown parser, serialize its AST safely.
// Neither this module nor its CLI performs a network or browser effect.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {markdownToProseMirrorDoc,parsePublicationMarkdown} from '../substack-publisher.js';

const sha = value => createHash('sha256').update(value).digest('hex');
const escapeText = text => String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const escapeAttr = text => escapeText(text).replace(/"/g,'&quot;');
function href(value){
 const url=new URL(value);
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('substack_link_unsupported');
 return escapeAttr(value);
}
export function substackDocumentHtml(doc){
 const tags={paragraph:'p',blockquote:'blockquote',bullet_list:'ul',list_item:'li'};
 function emit(n){
  if(n.type==='text'){
   let s=escapeText(n.text);
   for(const m of n.marks||[]){
    if(m.type==='link')s='<a href="'+href(m.attrs.href)+'">'+s+'</a>';
    else if(['strong','em','code'].includes(m.type))s='<'+m.type+'>'+s+'</'+m.type+'>';
    else throw Error('substack_mark_unsupported');
   }
   return s;
  }
  if(n.type==='horizontal_rule')return '<hr>';
  if(n.type==='doc')return n.content.map(emit).join('\n');
  const tag=n.type==='heading'&&[1,2,3].includes(n.attrs?.level)?'h'+n.attrs.level:tags[n.type];
  if(!tag)throw Error('substack_node_unsupported');
  return '<'+tag+'>'+(n.content||[]).map(emit).join('')+'</'+tag+'>';
 }
 return emit(doc);
}
export function renderSubstackDraft(markdown,{repository,revision,path}={}){
 if(!/^[\w.-]+\/[\w.-]+$/.test(repository||'')||!/^([a-f0-9]{40})$/.test(revision||'')||
   typeof path!=='string'||path.startsWith('/')||path.split('/').some(s=>!s||s==='..'||s==='.')||!path.endsWith('.md'))throw Error('source_identity_invalid');
 const {title,subtitle,body,tags}=parsePublicationMarkdown(markdown,{requireFrontmatter:true});
 const doc=markdownToProseMirrorDoc(body);
 const html=substackDocumentHtml(doc);
 return {schema:'ubikia.substack-draft/v1',source:{repository,revision,path,sha256:sha(markdown)},title,subtitle,tags,html,html_sha256:sha(html),publication:'not_submitted'};
}
export function renderCommittedSubstackDraft({checkout,repository,revision,path}){
 const git=(...args)=>execFileSync('git',['-C',checkout,...args],{encoding:'utf8',maxBuffer:2**20});
 if(!/^[\w.-]+\/[\w.-]+$/.test(repository||'')||!/^([a-f0-9]{40})$/.test(revision||'')||typeof path!=='string'||path.startsWith('/')||path.includes('\\')||path.split('/').some(s=>!s||s==='..'||s==='.')||!path.endsWith('.md'))throw Error('source_identity_invalid');
 const remote=git('remote','get-url','origin').trim();
 if(![ 'https://github.com/'+repository, 'https://github.com/'+repository+'.git','git@github.com:'+repository,'git@github.com:'+repository+'.git','github.com:'+repository,'github.com:'+repository+'.git'].includes(remote))throw Error('source_checkout_mismatch');
 return renderSubstackDraft(git('show',revision+':'+path),{repository,revision,path});
}
