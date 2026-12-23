// One continuous loop for the approach and one for all seven rounds.
function nightMusic(){
 const music={enabled:true,muffle,section,reset,silence,step,prepare,cue};
 const buffers=[];
 let loading,track=0,source,bus,tone,clear=20000,started=0,offset=0;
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
  bus=ac.createGain();tone=ac.createBiquadFilter();tone.type='lowpass';tone.Q.value=.4;tone.frequency.value=clear;
  source.connect(bus).connect(tone).connect(ac.destination);
  started=ac.currentTime;
  bus.gain.setValueAtTime(0,started);
  bus.gain.setTargetAtTime(.24,started,.016);
  source.start(started,offset);
 }
 // 中破中は音楽がこもる。hz より高い音を落とす。
 function muffle(hz,time=.05){
  if(hz===clear)return;
  clear=hz;
  if(source)tone.frequency.setTargetAtTime(hz,source.context.currentTime,time);
 }
 let hiss;
 function noise(ac,at,len,amp,type,from,to){
  if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  n.buffer=hiss;f.type=type;f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+len);
  g.gain.setValueAtTime(amp,at);g.gain.exponentialRampToValueAtTime(.0002,at+len);
  n.connect(f).connect(g).connect(ac.destination);n.start(at,Math.random()*.3,len);
 }
 function thud(ac,at,from,to,len,amp){
  const o=ac.createOscillator(),g=ac.createGain();
  o.type='sine';o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+len*.6);
  g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(amp,at+.004);g.gain.exponentialRampToValueAtTime(.0002,at+len);
  o.connect(g).connect(ac.destination);o.start(at);o.stop(at+len+.02);
 }
 // 被弾、ガラスの破砕、喰らいボム。音程のある合図ではなく、物がぶつかる音。
 const blows={
  hit(ac,at){
   noise(ac,at,.05,.26,'highpass',2400,1700);noise(ac,at+.006,.19,.85,'bandpass',1400,420);
   thud(ac,at+.004,190,38,.62,.24);thud(ac,at,620,110,.16,.2);
   noise(ac,at+.01,.34,.34,'lowpass',2600,190);noise(ac,at+.05,.75,.16,'lowpass',700,90);
  },
  crash(ac,at){
   thud(ac,at,130,34,.5,.26);thud(ac,at,480,120,.12,.2);noise(ac,at,.26,.17,'highpass',2600,4600);noise(ac,at,.2,.4,'bandpass',1500,500);
   for(let i=0;i<22;i++){
    const f=2300+5600*rand(i*7+3),o=ac.createOscillator(),g=ac.createGain(),when=at+.42*rand(i+40)**1.7,len=.09+.24*rand(i+9);
    o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.034,when);g.gain.exponentialRampToValueAtTime(.0002,when+len);
    o.connect(g).connect(ac.destination);o.start(when);o.stop(when+len+.01);
   }
  },
  parry(ac,at){
   // 開く一撃。止まった間のあと、波が走って、星の音が駆け上がり、和音で晴れる。
   thud(ac,at,210,52,.5,.34);noise(ac,at,.07,.2,'highpass',5200,2600);
   thud(ac,at+.1,120,36,.8,.3);noise(ac,at+.1,.7,.3,'bandpass',420,6800);noise(ac,at+.1,.4,.22,'lowpass',1800,200);
   [69,72,76,79,81,84,88,91,93,96].forEach((m,i)=>note(ac,at+.1+.034*i,m,.5,.045,'triangle',1));
   [69,76,81,88,93].forEach(m=>note(ac,at+.46,m,1.7,.034,'sine',1));
  }
 };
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
 // Shared notes of E minor and A minor.
 const tones={shift:[74,81,86],open:[62,69,74,81],win:[72,76,79,81,86,88],break:[72,76,79,84],
  card:[64,69,76,81],launch:[69],pop:[72,79],bit:[81],filled:[81,88,93],cast:[64],graze:[86]};
 function cue(ac,key,n){
  if(blows[key]){blows[key](ac,ac.currentTime);return}
  const seq=tones[key];if(!seq)return;
  const loud=seq.length>=3,now=ac.currentTime;
  seq.forEach((m,i)=>{
   const k=key==='graze'?[0,2,5,7][n%4]:key==='pop'?[0,2,4,7][n%4]:key==='bit'?[0,3,5,7,10,12,15,17,19,22][min(n,9)]:key==='cast'?[0,3,5,8,10][n%5]:0;
   note(ac,now+(loud?.098:.043)*i,m+k,loud?.67:.22,loud?.064:key==='cast'?.024:.032,'sine',key==='cast'?.5:1);
  });
 }
 return music;
}
