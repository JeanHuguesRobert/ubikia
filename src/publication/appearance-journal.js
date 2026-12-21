import {prepareOwnCommentReconciliation} from './own-comment-observer.js';
import {createObservedAppearance,createAppearanceLocatorObservation} from './appearance-trace.js';

const pathPattern=/^appearance-log\/[a-z][a-z0-9-]{0,30}\/\d{4}\/(?:0[1-9]|1[0-2])\/segment-\d{4}\.jsonl$/;
function readEntries(snapshots){
 const entries=[];
 for(const visibility of ['public','restricted']){
  const s=snapshots[visibility];
  if(s?.visibility!==visibility||!s.revision||!Array.isArray(s.files))throw Error('journal_custody_unconfirmed');
  const paths=new Set();
  for(const file of s.files){
   if(!pathPattern.test(file.path)||typeof file.text!=='string'||paths.has(file.path))throw Error('journal_segment_invalid');
   paths.add(file.path);
   for(const line of file.text.split('\n').filter(l=>l.trim())){
    const record=JSON.parse(line);
    const rebuilt=record.schema==='ubikia.observed-appearance.v0.1'?createObservedAppearance(record):
      record.schema==='ubikia.appearance-locator-observation.v0.1'?createAppearanceLocatorObservation(record):null;
    if(!rebuilt||rebuilt.integrity_sha256!==record.integrity_sha256)throw Error('journal_record_integrity_conflict');
    if(record.schema==='ubikia.observed-appearance.v0.1'&&record.visibility!==visibility)throw Error('journal_visibility_conflict');
    entries.push({record,visibility,path:file.path});
   }
  }
 }
 return entries;
}

// Exactly one append candidate, never a rewrite or a promotion of an existing
// appearance. Both custody partitions are read before any write.
export function planOwnCommentAppend(observation,snapshots){
 const entries=readEntries(snapshots);
 const result=prepareOwnCommentReconciliation(observation,entries.map(e=>e.record));
 if(result.status==='already_recorded'){
  const e=entries.find(e=>e.record.id===result.appearance_ref);
  return {...result,visibility:e.visibility,path:e.path,revision:snapshots[e.visibility].revision,integrity_sha256:e.record.integrity_sha256};
 }
 if(result.status!=='prepared_not_written')return result;
 const a=result.appearance;
 if(!['public','restricted'].includes(a.visibility)||!/^[a-z][a-z0-9-]{0,30}$/.test(a.platform)||
    !/^\d{4}-\d{2}-\d{2}T/.test(a.observed_at)||!Number.isFinite(Date.parse(a.observed_at)))throw Error('journal_appearance_invalid');
 const month=new Date(a.observed_at).toISOString().slice(0,7).replace('-','/');
 const prefix='appearance-log/'+a.platform+'/'+month+'/segment-';
 const files=snapshots[a.visibility].files;
 const last=files.filter(f=>f.path.startsWith(prefix)).sort((a,b)=>a.path.localeCompare(b.path)).at(-1);
 let path=last?.path??prefix+'0001.jsonl',before=last?.text??'';
 if(Buffer.byteLength(before)>1024*1024){
  const n=Number(path.slice(-10,-6))+1;
  if(n>9999)throw Error('journal_segment_limit');
  path=prefix+String(n).padStart(4,'0')+'.jsonl';before='';
 }
 const text=before+(before&&!before.endsWith('\n')?'\n':'')+JSON.stringify(a)+'\n';
 return {status:'prepared_not_written',visibility:a.visibility,path,text,appearance_ref:a.id,
  integrity_sha256:a.integrity_sha256,revision:snapshots[a.visibility].revision,
  expected:{public:snapshots.public.revision,restricted:snapshots.restricted.revision}};
}

// The injected custody is responsible for authorization and compare-and-append.
// A successful transport receipt is insufficient without independent readback.
export async function reconcileOwnCommentJournal(observation,custody,{write=false}={}){
 const snapshots=await custody.read();
 const plan=planOwnCommentAppend(observation,snapshots);
 if(plan.status!=='prepared_not_written')return plan;
 const {text,expected,...summary}=plan;
 if(!write)return summary;
 const receipt=await custody.append(plan);
 if(receipt?.ok!==true||!receipt.revision)throw Error('journal_append_unconfirmed');
 const after=planOwnCommentAppend(observation,await custody.read());
 if(after.status!=='already_recorded'||after.integrity_sha256!==plan.integrity_sha256||
    after.path!==plan.path||after.visibility!==plan.visibility)throw Error('journal_readback_unconfirmed');
 return {...after,status:'reconciled',commit:receipt.revision};
}
