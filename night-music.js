// One continuous loop for the approach and one for all seven rounds.
function nightMusic(){
 const music={enabled:true,section,reset,silence,step,prepare,cue};
 const buffers=[];
 let loading,track=0,source,bus,started=0,offset=0;
 function prepare(ac){
  return loading??=Promise.all(nightTracks.map(async (data,i)=>{
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0));
   buffers[i]=await ac.decodeAudioData(bytes.buffer);
  })).catch(e=>console.error('BGM decode failed',e));
 }
 function silence(fade=.05){
  if(!source)return;
  const at=source.context.currentTime;
  offset=(offset+at-started)%source.buffer.duration;
  bus.gain.setTargetAtTime(0,at,fade/5);
  source.stop(at+fade);
  source=bus=null;
 }
 function reset(){silence();offset=0}
 function section(zone){
  const next=zone===3?1:0;
  if(next===track)return;
  silence(.36);offset=0;track=next;
 }
 function step(ac){
  if(!music.enabled||source||ac.state==='closed')return;
  if(!buffers[track]){prepare(ac);return}
  source=ac.createBufferSource();source.buffer=buffers[track];source.loop=true;
  bus=ac.createGain();source.connect(bus).connect(ac.destination);
  started=ac.currentTime;
  bus.gain.setValueAtTime(0,started);
  bus.gain.setTargetAtTime(.24,started,.016);
  source.start(started,offset);
 }
 function note(ac,at,midi,len,amp,type,bend){
  const osc=ac.createOscillator(),g=ac.createGain(),hz=440*2**((midi-69)/12);
  osc.type=type;
  osc.frequency.setValueAtTime(hz*bend,at);
  if(bend!==1)osc.frequency.exponentialRampToValueAtTime(hz,at+min(.1,len*.5));
  g.gain.setValueAtTime(.00001,at);
  g.gain.linearRampToValueAtTime(amp,at+min(.014,len*.12));
  g.gain.exponentialRampToValueAtTime(.00004,at+len);
  osc.connect(g).connect(ac.destination);
  osc.start(at);osc.stop(at+len+.012);
 }
 // Shared notes of E minor and A minor. Leave the descending miss warning distinct.
 const tones={shift:[74,81,86],open:[62,69,74,81],win:[72,76,79,81,86,88],break:[72,76,79,84],
  card:[64,69,76,81],miss:[55,49,43],launch:[69],pop:[72,79],cast:[64],graze:[86]};
 function cue(ac,key,n){
  const seq=tones[key];if(!seq)return;
  const loud=seq.length>=3,now=ac.currentTime;
  seq.forEach((m,i)=>{
   const k=key==='graze'?[0,2,5,7][n%4]:key==='pop'?[0,2,4,7][n%4]:key==='cast'?[0,3,5,8,10][n%5]:0;
   note(ac,now+(loud?.098:.043)*i,m+k,loud?.67:.22,loud?.064:key==='cast'?.024:.032,
    key==='miss'?'triangle':'sine',key==='miss'?1.9:key==='cast'?.5:1);
  });
 }
 return music;
}
