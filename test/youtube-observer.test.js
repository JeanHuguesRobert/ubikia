import test from 'node:test';
import assert from 'node:assert/strict';
import {observeYouTubePublication,readYouTubeAtomEntry} from '../src/publication/youtube-observer.js';
const p={video_id:'zWxGO7Vh1s4',channel_id:'UCkKakpGogpj5MvFjwbm8zEw',title:'A & B',
 video_sha256:'a'.repeat(64),visibility:'public',bound_at:'2026-11-22T14:00:00Z'};
const entry='<entry><yt:videoId>'+p.video_id+'</yt:videoId><yt:channelId>'+p.channel_id+'</yt:channelId><title>A &amp; B</title><published>2026-11-22T14:56:43+00:00</published></entry>';
const feed=e=>'<feed xmlns="http://www.w3.org/2005/Atom">'+e+'</feed>';
const embed={type:'video',provider_name:'YouTube',title:p.title,html:'<iframe src="https://www.youtube.com/embed/'+p.video_id+'?feature=oembed"></iframe>'};
function fixture(xml=feed(entry),o=embed){
 const calls=[];
 return {calls,fetchImpl:async(url,opts)=>{calls.push(url);assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');
  return {ok:true,status:200,text:async()=>url.includes('/feeds/')?xml:JSON.stringify(o)}}};
}
test('bound public video requires channel feed plus independent oEmbed, no publication effect',async()=>{
 const f=fixture(),r=await observeYouTubePublication(p,f);
 assert.equal(r.status,'verified');assert.equal(r.video_id,p.video_id);assert.equal(r.published_at,'2026-11-22T14:56:43.000Z');
 assert.equal(r.evidence.remote_media_hash_verified,false);assert.equal(f.calls.length,2);
});
test('absent, duplicate, wrong channel, same title different ID, historical publication never match',async()=>{
 for(const xml of [feed(''),feed(entry+entry),feed(entry.replace(p.channel_id,'UC'+'x'.repeat(22))),feed(entry.replace(p.video_id,'aaaaaaaaaaa')),feed(entry.replace('14:56:43','13:00:00'))]){
  const f=fixture(xml);assert.equal((await observeYouTubePublication(p,f)).status,'waiting');assert.equal(f.calls.length,1);
 }
 const f=fixture(feed(entry),{...embed,html:embed.html.replace(p.video_id,'aaaaaaaaaaa')});
 assert.equal((await observeYouTubePublication(p,f)).status,'waiting');
 assert.throws(()=>readYouTubeAtomEntry('<!DOCTYPE feed>'+feed(entry),p),/atom_invalid/);
 await assert.rejects(observeYouTubePublication({...p,video_id:undefined},fixture()),/plan_invalid/);
});

test('existing record path reconciles verified observation, waits without writes, and preserves replay',async t=>{
 const {mkdtemp,writeFile,readFile,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const {createHash}=await import('node:crypto');
 const {recordYouTubePublication}=await import('../src/audible/record-publication.js');
 const dir=await mkdtemp(join(tmpdir(),'ubikia-observe-youtube-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const media=Buffer.from('fixture mp4 bytes'),sha=createHash('sha256').update(media).digest('hex');
 const plan={...p,video_sha256:sha};
 const video={filename:'fixture.mp4',sha256:sha};
 await writeFile(join(dir,video.filename),media);
 await writeFile(join(dir,'manifest.json'),JSON.stringify({publication_assets:{youtube_video:video}}));
 const pkg=JSON.stringify({target:'youtube',title:p.title,video,transcript:{review_status:'reviewed'}});
 await writeFile(join(dir,'youtube-package.json'),pkg);
 const args={outputDirectory:dir,url:'https://youtu.be/'+p.video_id,ledgerPath:join(dir,'ledger.json'),
  recordedBy:'Ubikia observer',publicObservationPlan:plan,slug:'fixture'};
 const pending=await recordYouTubePublication({...args,observationOptions:fixture(feed(''))});
 assert.equal(pending.status,'waiting');
 assert.equal(await readFile(join(dir,'youtube-package.json'),'utf8'),pkg);
 const result=await recordYouTubePublication({...args,observationOptions:fixture()});
 assert.equal(result.status,'published');assert.equal(result.evidence.remote_verification,'confirmed');
 assert.equal(result.ledger.changed,true);
 const previous=await readFile(args.ledgerPath,'utf8');
 const replay=await recordYouTubePublication({...args,observationOptions:fixture()});
 assert.equal(replay.ledger.changed,false);assert.equal(await readFile(args.ledgerPath,'utf8'),previous);
 await writeFile(join(dir,video.filename),'modified');
 await assert.rejects(recordYouTubePublication({...args,observationOptions:fixture()}),/media_hash_mismatch/);
});
