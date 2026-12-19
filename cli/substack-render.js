import {parseArgs} from 'node:util';
import {renderCommittedSubstackDraft} from '../src/publication/substack-renderer.js';
try{
 const {values}=parseArgs({options:{checkout:{type:'string'},repository:{type:'string'},revision:{type:'string'},path:{type:'string'}}});
 console.log(JSON.stringify(renderCommittedSubstackDraft(values),null,2));
}catch(e){console.error(e.message);process.exitCode=1}
