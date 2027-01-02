// Public observation of an already bound upload, never an upload or publication.
// No title-only discovery: the video ID must come from the prepared Studio draft.
const idPattern=/^[A-Za-z0-9_-]{11}$/;
const channelPattern=/^UC[A-Za-z0-9_-]{22}$/;
const hashPattern=/^[a-f0-9]{64}$/;
const wait=reason=>({status:'waiting',reason});
function decodeXml(s){
 return s.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g,x=>{
  const named={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"};
  if(Object.hasOwn(named,x))return named[x];
  const n=x.startsWith('&#x')?parseInt(x.slice(3,-1),16):Number(x.slice(2,-1));
  if(!Number.isInteger(n)||n<0||n>0x10ffff||n>=0xd800&&n<=0xdfff)throw Error('youtube_xml_entity_invalid');
  return String.fromCodePoint(n);
 });
}
function field(xml,name){
 const m=[...xml.matchAll(new RegExp('<'+name+'>([^<]*)</'+name+'>','g'))];
 return m.length===1?decodeXml(m[0][1]):null;
}
export function validateYouTubeObservationPlan(p){
 if(!idPattern.test(p?.video_id||'')||!channelPattern.test(p?.channel_id||'')||
    !hashPattern.test(p?.video_sha256||'')||typeof p.title!=='string'||!p.title.trim()||
    p.title.length>200||!Number.isFinite(Date.parse(p.bound_at))||
    p.visibility!=='public')throw Error('youtube_observation_plan_invalid');
 return p;
}
// Parse only fixed, plain-text Atom fields; reject unsupported XML rather than
// resolving entities or interpreting markup. Feed presence, not oEmbed alone,
// is the independent evidence of public visibility.
export function readYouTubeAtomEntry(xml,plan){
 validateYouTubeObservationPlan(plan);
 if(typeof xml!=='string'||xml.length>2_000_000||/<!DOCTYPE|<!ENTITY/i.test(xml)||
    !/<feed\s[^>]*xmlns="http:\/\/www.w3.org\/2005\/Atom"/.test(xml))throw Error('youtube_atom_invalid');
 const matches=[...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
  .map(m=>m[1]).filter(e=>field(e,'yt:videoId')===plan.video_id);
 if(matches.length!==1)return null;
 const e=matches[0],channel=field(e,'yt:channelId'),title=field(e,'title'),published=field(e,'published');
 if(channel!==plan.channel_id||title!==plan.title||!Number.isFinite(Date.parse(published))||
    Date.parse(published)<Date.parse(plan.bound_at))return null;
 return {video_id:plan.video_id,channel_id:channel,title,published_at:new Date(published).toISOString()};
}
export async function observeYouTubePublication(plan,{fetchImpl=fetch,now=()=>new Date().toISOString()}={}){
 validateYouTubeObservationPlan(plan);
 const feed='https://www.youtube.com/feeds/videos.xml?channel_id='+plan.channel_id;
 const url='https://www.youtube.com/watch?v='+plan.video_id;
 const embed='https://www.youtube.com/oembed?'+new URLSearchParams({url,format:'json'});
 const get=endpoint=>fetchImpl(endpoint,{method:'GET',redirect:'error',signal:AbortSignal.timeout(10000)});
 const f=await get(feed);
 if(!f.ok)return wait('public_feed_http_'+f.status);
 const entry=readYouTubeAtomEntry(await f.text(),plan);
 if(!entry)return wait('bound_video_not_publicly_observed');
 const o=await get(embed);
 if(!o.ok)return wait('public_oembed_http_'+o.status);
 const raw=await o.text();
 if(raw.length>100_000)throw Error('youtube_oembed_response_too_large');
 const d=JSON.parse(raw);
 if(d.type!=='video'||d.provider_name!=='YouTube'||d.title!==entry.title||
    typeof d.html!=='string'||!d.html.includes('src="https://www.youtube.com/embed/'+plan.video_id+'?')&&
    !d.html.includes('src="https://www.youtube.com/embed/'+plan.video_id+'"'))return wait('public_oembed_identity_unconfirmed');
 return {status:'verified',url:'https://youtu.be/'+plan.video_id,...entry,visibility:'public',
  observed_at:now(),evidence:{type:'youtube_bound_draft_and_public_oembed_atom',remote_verification:'confirmed',
   channel_id:entry.channel_id,video_id:entry.video_id,public_atom_feed:feed,
   public_atom_published_at:entry.published_at,public_oembed_http:o.status,
   video_sha256:plan.video_sha256,remote_media_hash_verified:false,bound_at:plan.bound_at}};
}
