// 虹星夜行　第一面「湖上の星詣で」
function createStage(){
 const route=[
  {zone:0,name:'星明かりの湖',duration:30},
  {zone:1,name:'水面の螺旋',id:'butterfly',hp:290,duration:25},
  {zone:1,name:'蝶符「水鏡の羽衣」',id:'wings',hp:490,duration:36,card:true},
  {zone:2,name:'灯籠の参道',duration:32},
  {zone:3,name:'紅白の輪',id:'redWhite',hp:350,duration:29},
  {zone:3,name:'霊符「月追いの陰陽玉」',id:'duality',hp:580,duration:42,card:true},
  {zone:3,name:'扇流し',id:'fans',hp:400,duration:32},
  {zone:3,name:'界符「八重咲きの星結界」',id:'constellation',hp:620,duration:44,card:true},
  {zone:3,name:'天翔ける針雨',id:'needles',hp:410,duration:33},
  {zone:3,name:'夢符「七彩の夢想封印」',id:'dream',hp:680,duration:47,card:true},
  {zone:3,name:'「天と湖の二重結界」',id:'mirror',hp:780,duration:55,card:true}
 ];
 // End time, speaker, line, Marisa's face, Reimu's face.
 const greeting=[
  [2.65,'霊夢','さっきから何を拾ってるのよ。','smirk','curious'],
  [5.35,'魔理沙','落ちてきた星を、ちょっと拾いにな。','normal','curious'],
  [8.65,'霊夢','星ねぇ。湖に映った月にまで手を出すつもり？','smirk','normal'],
  [12,'魔理沙','もちろん、好きなものは取っておくタイプなの。','laugh','normal'],
  [15.85,'霊夢','随分と欲張りね。私にも星の一つくらい寄越しなさいよ。','smirk','pout'],
  [17.6,'魔理沙','早い者勝ちだぜ。','wink','pout']
 ];
 const farewell=[
  [5.1,'霊夢','で、私の分はちゃんと拾ったんでしょうね？','smirk','pout'],
  [8.55,'魔理沙','拾った星は半分こだな。お茶はそっち持ちね。','laugh','laugh']
 ];
 const farewellAt=1.97,fallTime=1.22;
 let starAt=Infinity;
 const names=['星明かりの湖','宵の星蝶','灯籠の参道','博麗霊夢'];
 const parts=['道中　前半','中ボス','道中　後半','最終決戦'];
 const game={route,maxLives:1,own:null,playing:false,maiden:false,road:false,second:false,gates:1,travel:0,red:0,eclipse:0,group:0,
  get canFire(){return !ending&&age>=0&&(!game.road||!!focus)},
  get gather(){return !game.road&&!ending?(age<0?smooth(-1.1,-.15,age):sky.charge(age)):0},
  frame,move,followRoad,blendView,counter,hit,hurt,graze,sound,keydown,underCursor,aimAt,intercept,paintGate};
 const sky=nightSky(game),music=nightMusic(),foes=[];
 let mode='title',section=route[0],index=0,entered=0,activeAt=0,elapsed=0,ending=0;
 let panX=0,panY=0,focusAt=-1;
 let focus=null,groupStart=0,groupEnd=0,groupBasis=null;
 let hp=0,lives=1,points=0,misses=0,cleared=0,bonus=0,continues=0,won=0,ranOut=0,failed=false;
 let practice=false,bossRun=false,session=0,checkpoint,age=0,heal=0,invoked=false;
 let titleClock=0,note='',noteUntil=-1,previousMenu,menu=[],selected=0,oldLives=-1,oldScore=-1;
 let report='',timeStop=false,background=true;
 let stageLeg=0,arrival=null,secondWind=false,viewPan=null;
 const voice=$('voice'),call=$('callout'),help=$('guide'),hud=$('hud'),menuEl=$('menu');
 const drawPortraits=portraitRig(hud);
 const furnace=$('furnace').getContext('2d'),reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let furnaceAngle=0;
 const menuKeys=mobile?'':'↑ ↓　選択　　 Z / ENTER　決定　　X / Esc　戻る';
 const scoreKey='hoshiwatari.stage1.score.v1';
 const scoreText=n=>String(Math.round(n)).padStart(8,'0');
 const text=(id,x)=>{const node=$(id);if(node.textContent!==x)node.textContent=x};
 const alpha=(node,k)=>{node.style.opacity=clamp(k,0,1)};
 const clampLake=p=>[p[0],max(lake+2.25,p[1]),p[2]];
 function sound(kind,pitch=0){if(audible&&wind&&!document.hidden)music.cue(wind.audio,kind,pitch)}
 function saveScore(){
  if(practice||bossRun||continues)return;
  try{if(points>Number(localStorage.getItem(scoreKey)))localStorage.setItem(scoreKey,String(Math.round(points)))}catch{}
 }
 function homeWorld(){
  viewPan=null;
  furnaceAngle=0;
  endPointer();home();blooms.length=0;sky.reset();
  t=clock=hits=grazes=0;hitAt=grazeAt=-10;trial=5;plan(3);
  frozen=false;leveling=true;game.lastHurt=-5;noteUntil=-1;
  birth=Infinity;foes.length=0;focus=null;phaseStart=0;game.road=false;game.maiden=false;
  oldLives=oldScore=-1;beamAt=-10;
 }
 function start(i=0,exercise=false,fromSave=false){
  startWind();wind?.audio.resume();
  if(!fromSave){
   practice=exercise;bossRun=i===4&&!exercise;session=i;
   lives=game.maxLives;continues=points=misses=cleared=won=elapsed=ranOut=0;
  }else{
   points=checkpoint.points;cleared=checkpoint.cleared;won=checkpoint.won;
   continues++;lives=game.maxLives;
  }
  homeWorld();
  if(fromSave)grazes=checkpoint.grazes;
  mode='play';background=false;game.playing=true;$('cover').hidden=true;hud.hidden=false;
  game.gates=i>=3?1:0;game.red=i>=4?.72:i===3?.34:0;game.travel=0;game.eclipse=0;
  music.reset();enter(i,true);last=performance.now();
 }
 // Carry the last framing in camera space so steering still responds during the pan.
 function currentView(){
  if(!locked||blazeView)return null;
  camera();
  return {cam,back,right};
 }
 function acquire(view,duration){
  joined=false;
  if(locked)retarget(1);
  viewPan=null;
  if(!view)return;
  camera();
  const local=v=>[scalar(v,right),scalar(v,up),scalar(v,back)];
  viewPan={start:t,duration,eye:local(add(view.cam,cam,-1)),axis:local(view.back),side:local(view.right)};
  blendView();
 }
 function blendView(){
  if(!viewPan)return;
  const {start,duration,eye,axis,side}=viewPan;
  if(t-start>=duration){viewPan=null;return}
  const k=smooth(duration,0,t-start);
  const world=([x,y,z])=>add(add(mul(right,x),up,y),back,z);
  cam=add(cam,world(eye),k);
  const across=mix(right,world(side),k);
  back=unit(mix(back,world(axis),k));
  up=unit(cross(back,across));right=unit(cross(up,back));
 }
 function enter(i,initial=false){
  const view=i===4&&!practice?currentView():null;
  section=game.own?.section||route[i];index=i;entered=t;ending=0;noteUntil=-1;
  game.road=!section.id;game.second=section.zone===2;game.maiden=section.zone===3;
  const intro=practice?1.6:game.road?2.4:i===1?2.9:i===4?greeting.at(-1)[0]:section.card?2.3:1.35;
  starAt=game.second&&!practice?entered+.2:Infinity;
  blazeContacts.clear();
  activeAt=t+intro;age=-intro;stageLeg=0;game.group=-1;foes.length=0;focus=null;
  checkpoint={points,grazes,cleared,won};
  hp=section.hp||1;failed=invoked=secondWind=false;heal=0;bonus=0;
  dodge=null;slip=[0,0,0];nextDodge=t+1;pressure=0;turnAt=lastImpact=-10;brace=0;
  trial=5;plan(3);path.length=0;phaseStart=t;
  arrival=null;
  if(initial||i===1||i===4){
   const pilot=add(origin,P);
   const axis=unit([N[0],clamp(N[1],-.33,.39),N[2]]);
   const dest=clampLake(add(pilot,axis,-(initial?27:29)));
   origin=dest;
   if(!practice&&(i===1||i===4)){
    arrival={to:dest,from:add(add(add(dest,U,i===1?-16:16),Y,10),N,-14)};
    origin=arrival.from;
   }
   P=add(pilot,origin,-1);acquire(view,1.55);
   leg.from=origin;leg.goal=origin;
  }
  if(game.road){groupStart=groupEnd=panX=panY=0;groupBasis=null}
  const zone=section.zone;
  text('part',game.own?'弾幕工房':(practice?'練習':'第一面')+'　／　'+parts[zone]);
  text('partTitle',game.own?'描いた弾幕':game.road?section.name:zone===1?'湖上の羽音':'紅白の巫女');
  text('enemy',names[zone]);
  text('rounds',game.road||game.own?'':'◆'.repeat((zone===1?2:route.length-1)-i));
  text('spell',section.name);$('life').classList.toggle('card',!!section.card);$('life').hidden=game.road;
  $('wound').style.transition='none';$('wound').style.transform=$('heart').style.transform='scaleX(1)';
  if(section.card)sound('card');else if(game.road||i===4)sound('open');
  if(section.zone===3&&i===4)game.gates=1;
  music.section(zone,i);
 }
 function tell(s,duration=1.1){note=s;noteUntil=t+duration}
 function complete(){
  if(ending)return;
  ending=t;
  const killed=!game.road&&hp<=0;
  if(!game.road&&!killed)ranOut++;
  if(!game.road&&killed){
   bonus=10000+floor((section.duration-age)*240);
   if(section.card&&!failed&&!invoked){won++;bonus+=50000}
  }
  const big=index===route.length-1||index===2;
  if(!game.road){
   hp=0;
   sky.burst(origin,game.maiden?rubyColor:ice,big?2.8:1.35,big?145:66);
   sound(big?'win':'break');
  }
  for(const f of foes)sky.burst(f.pos,f.color,.69,14);
  foes.length=0;focus=null;sky.clear(big?1.05:.58);
  if(!practice&&(index===2||index===3)&&lives<game.maxLives){lives++;heal=1}
  points+=bonus;
  report=game.road?'撃破　'+(cleared-checkpoint.cleared)+' 体':!killed?'時間切れ　・　回避成功':
    section.card&&!failed&&!invoked?'スペル取得　＋'+bonus.toLocaleString('ja-JP'):'撃破　＋'+bonus.toLocaleString('ja-JP');
  if(heal)report+='　✦ 1回復';
  releaseShots();
 }
 function releaseShots(){
  hold=null;brace=0;
  lasers.length=sweeps.length=seekers.length=volleys.length=comets.length=0;
  nextShot=nextSweep=nextVolley=nextSeek=t;
 }
 const rubyColor=[255,50,95];
 function nextSection(){
  if(practice||index===route.length-1){
   if(!practice){points+=lives*20000;saveScore()}
   finish(true);return;
  }
  enter(index+1);
 }
 function hurt(){
  if(!game.playing||blazing()||t-game.lastHurt<2.3||ending||age<0)return;
  game.lastHurt=hitAt=t;hits++;lives--;misses++;failed=true;
  sound('miss');sky.burst(add(origin,P),rose,.88,30);
  tell(lives?'被弾　・　無敵 2 秒':'被弾',.96);
 }
 function graze(){
  if(ending||age<0||!game.playing)return;
  if(clock-grazeAt>.12)sound('graze',grazes);
  grazeAt=clock;grazes++;points+=250;
 }
 function hit(amount,target){
  if(ending||age<0||!game.playing||frozen)return;
  if(game.road){
   const f=target||focus;
   if(!f||f.hp<=0)return;
   f.hp-=amount;f.hurt=t;
   if(f.hp<=0){
    points+=game.second?1800:1200;cleared++;
    sky.burst(f.pos,f.color,.86,25);sound('pop',cleared);
   }
  }else{
   const d=min(hp,amount);
   hp-=d;points+=d*14;
  }
 }
 function underCursor(x,y){
  let best=Infinity,target=origin;
  for(const f of foes){
   if(f.hp<=0||!project(...f.pos,mote))continue;
   const distance=hypot(mote.x-x,mote.y-y);
   if(distance<best&&distance<1.9*mote.k){best=distance;target=f.pos}
  }
  return target;
 }
 function aimAt(point){
  let found=null,near=1.45;
  for(const f of foes){
   const r=length3(add(f.pos,point,-1));
   if(f.hp>0&&r<near){found=f;near=r}
  }
  return found;
 }
 function intercept(prev,p){
  for(const f of foes)if(f.hp>0&&closest(add(prev,f.prev,-1),add(p,f.pos,-1))<1.1)return f;
 }
 const blazeContacts=new Set();
 function blazeHit(target,from,to,pos){
  if(closest(from,to)<2.6&&!blazeContacts.has(target)){
   hit(80,target);
   sky.burst(pos,honey,1.25,24);
   sound('pop',1);
   blazeContacts.add(target);
  }
  if(length3(to)>2.6)blazeContacts.delete(target);
 }
 function attacks(dt){
  if(beamPower()>.05)invoked=true;
  for(const s of lasers)if(s.hit&&s.off===undefined&&(t-s.born)*300>=s.range)hit(dt*8.7,s.foe);
  if(brace&&!game.road)hit(dt*brace*(33+42*(shotRadius/beamRadius-1)));
  if(game.road&&beamPower()&&beam)for(const f of foes){
   const v=add(f.pos,beam.from,-1),z=scalar(v,beam.axis);
   if(z>0&&z<125*smooth(0,.29,t-beamAt)&&length3(add(v,beam.axis,-z))<beamRadiusAt(z,beamPower())+1)
    hit(dt*beamPower()*58,f);
  }
 }
 function startGroup(k,at){
  const n=game.second?[4,5,4,5][k]:[3,4,4,5][k];
  for(const f of foes)if(f.hp>0)sky.burst(f.pos,f.color,.55,12);
  foes.length=0;focus=null;game.group=k;groupStart=at;groupEnd=at+section.duration/4;
  const dir=unit([N[0],clamp(N[1],-.3,.3),N[2]]);
  const u=unit(cross(Y,dir));
  groupBasis={dir,u,v:cross(dir,u),start:add(origin,P)};
  for(let i=0;i<n;i++){
   const color=(game.second?[ivory,rose,sun,rose,ivory]:[ice,lilac,mint,ice,ivory])[i];
   const f={id:i,n,color,hp:game.second?27:21,volley:0,hurt:-10,next:at+.87+i*.29};
   f.pos=f.prev=formation(f,0);
   foes.push(f);
  }
  pickTarget();
 }
 function pickTarget(){
  const p=add(origin,P);
  let best=-Infinity,next=null;
  for(const f of foes){
   if(f.hp<=0)continue;
   const dir=add(p,f.pos,-1),merit=scalar(unit(dir),N)-.002*length3(dir);
   if(merit>best){best=merit;next=f}
  }
  focus=next;
  if(!focus){
   groupEnd=min(groupEnd,age+.84);releaseShots();path.length=0;return;
  }
  // Transfer the shot immediately. The same pilot position and view survive the handoff.
  origin=focus.pos;P=add(p,origin,-1);focusAt=t;
  joined=locked&&!blazeView;
  passKey=false;path.length=0;
 }
 function followRoad(dt){
  if(!locked||!joined||!focus||blazing()){panX=panY=0;return}
  // Frame the squad. A target inside this ellipse needs no camera movement.
  const x=scalar(P,U),y=scalar(P,V),z=scalar(P,N),r=hypot(x,y);
  const a=Math.atan2(r,z),u=r>1e-6?x/r:1,v=r>1e-6?y/r:0;
  const margin=1/hypot(u/.31,v/.165);
  const speed=min(max(0,a-margin)*5.6,1.52+2.6*smooth(.55,1.55,a));
  // Keep room for the other wing when a wide formation still fits on screen.
  let yaw=u*speed;
  if(a<1.15){
   const pilot=add(origin,P);
   let lo=-Infinity,hi=Infinity;
   for(const f of foes){
    if(f.hp<=0)continue;
    const d=add(pilot,f.pos,-1),depth=scalar(d,N);
    if(depth<=0)continue;
    const side=scalar(d,U),angle=Math.atan2(side,depth);
    // The camera sits 7 m behind the pilot. Allow 35 degrees on either side.
    const half=.61+Math.asin(min(.5,7*sin(.61)/hypot(side,depth)));
    lo=max(lo,angle-half);hi=min(hi,angle+half);
   }
   if(lo<=hi)yaw=clamp(yaw,lo*5.6,hi*5.6);
   else yaw=(lo+hi)*2.8;
   yaw=clamp(yaw,-1.52,1.52);
  }
  const k=1-exp(-dt*12);
  panX+=(yaw-panX)*k;panY+=(v*speed-panY)*k;
  turn(panX*dt,panY*dt);
 }
 function formation(f,a){
  const {start,dir,u,v}=groupBasis;
  const i=f.id,n=f.n,k=game.group,side=i%2?1:-1;
  const l=i-(n-1)*.5,j=TAU*i/n,opening=smooth(0,1.56,a);
  const z=38-13*opening-1.11*a+sin(j+a)*2.2;
  let x=l*6.7,y=2.8*sin(j+a*1.3);
  if(k===0){x*=1.78-.81*opening;x+=2.15*sin(a*.95);y+=abs(l)*1.1-1.6}
  if(k===1){x=side*(15-3.9*a)+l*2.3;y=4.8*sin(j+.78*a)}
  if(k===2){x=(11.5+.8*sin(a)) *cos(j+.66*a);y=5.9*sin(j+.66*a)}
  if(k===3){x=l*7.1+sin(a*.8+j)*4.1;y=side*(4.5*cos(a*.65))+.8*l}
  return clampLake(add(add(add(start,dir,-z),u,x),v,y));
 }
 function roadMove(dt){
  if(!focus)return origin;
  const a=age-groupStart;
  for(const f of foes){
   f.prev=f.pos;if(f.hp>0)f.pos=formation(f,a);
  }
  const p=add(origin,P),d=add(focus.pos,p,-1),r=length3(d);
  // Let the formation follow a long flyby without slowing the pilot.
  if(locked&&blazing()&&r>48){
   const shift=mul(d,(48-r)/r);
   groupBasis.start=add(groupBasis.start,shift);
   for(const f of foes)f.pos=add(f.pos,shift);
  }
  // Holding forward used to push only the selected moth past its formation.
  // Leave framing room while there is still another target, then allow close range.
  if(locked&&joined&&!blazing()&&key('KeyW')&&vel[2]>0&&scalar(N,groupBasis.dir)>.65){
   const axis=groupBasis.dir;
   let near=Infinity,count=0;
   for(const f of foes)if(f.hp>0){
    near=min(near,scalar(add(p,f.pos,-1),axis));count++;
   }
   const room=count>1?14.5:6.3;
   if(near>0&&near<room){
    const shift=mul(axis,max(near-room,-dt*(vel[2]+20)));
    groupBasis.start=add(groupBasis.start,shift);
    for(const f of foes)f.pos=clampLake(add(f.pos,shift));
    return focus.pos;
   }
  }
  if(locked&&!blazing()&&r<6.3)focus.pos=clampLake(add(p,unit(d),6.3));
  return focus.pos;
 }
 function footwork(dt,range){
  const id=section.id;
  const pass=phase===2&&t-phaseStart<leg.duration;
  if(!pass&&phase!==7&&t-phaseStart>leg.duration)stageLeg++;
  if(phase===7&&(blazing()||length3(P)>18&&vel[2]<3)){stageLeg++;plan(3);leg.duration=.32}
  if(!pass&&phase!==7&&(t-phaseStart>leg.duration||stageLeg===0)){
   const steps={
    butterfly:[6,3,2,3,6],wings:[3,2,6,3,1],
    redWhite:[3,0,3,2,3],duality:[3,6,3,2,3],fans:[0,3,2,3,6],
    constellation:[3,3,0,3,1],needles:[2,3,0,2,3],dream:[3,1,3,2,3],mirror:[3,0,3,6,3,2],own:[3,0,3,2,3,6]
   };
   if(!stageLeg)stageLeg=1;
   const path=steps[id];
   const choice=length3(P)>40?4:path[(stageLeg-1)%path.length];
   plan(choice);
   if(choice===3){
    const r=length3(P),axis=unit(P);
    leg.goal=clampLake(add(add(origin,leg.horizontal,sideSign*4.7),axis,clamp(r-24,-6,6)));
    leg.bow=mul(Y,1.48);leg.duration=section.card?3.7:2.55;
    sideSign*=-1;
   }
   if(choice===1&&origin[1]>cloudY+6){leg.goal[1]=max(lake+3,origin[1]-19)}
  }
  if(phase===2)respond(dt);
  const closing=max(0,range-length3(P));
  let dest=phase===7?escapeFlight(dt,closing):motion(t-phaseStart);
  if(!blazing()&&phase!==7&&phase!==2&&closest(add(origin,add(origin,P),-1),add(dest,add(origin,P),-1))<(vel[2]>1?10:6)){
   plan(7);dest=escapeFlight(dt,closing);
  }
  // Don't let the current push invalidate a committed flyby.
  if(brace&&phase!==2&&phase!==7)phaseStart+=dt*.55;
  // Move the whole flight leg with the correction so a boost cannot strand the duel.
  const pilot=add(origin,P),toward=add(pilot,dest,-1),r=length3(toward);
  if(r>34||r<6.2&&!blazing()){
   const gain=r>34?(r-34)*(1-exp(-dt*2.4)):r-6.2;
   const adjusted=clampLake(add(dest,unit(toward),gain));
   const correction=add(adjusted,dest,-1);
   leg.from=add(leg.from,correction);leg.goal=add(leg.goal,correction);
   dest=adjusted;
  }
  return clampLake(dest);
 }
 function move(dt,range){
  age=t-activeAt;
  if(arrival){
   const f=smooth(0,index===1?2.35:3.05,t-entered);
   if(f<1&&age<0)return add(mix(arrival.from,arrival.to,f),Y,1.48*sin(f*Math.PI));
   const dest=arrival.to;arrival=null;
   return dest;
  }
  if(ending||age<0)return origin;
  if(game.road)return roadMove(dt);
  return footwork(dt,range);
 }
 function counter(){if(!game.road&&!ending&&age>0)sky.counter()}
 function simulate(dt){
  const charging=blazing(),previous=P;
  const before=advance(dt),world=add(origin,P);
  camera();project(...world,player);
  if(frozen)return;
  if(hold&&!reduceMotion.matches)furnaceAngle-=TAU*dt*chargeFraction();
  elapsed+=dt;
  game.travel+=dt*(game.road?9.5:1.36);
  game.gates+=((index>=3?1:0)-game.gates)*dt*.93;
  game.red+=(((index===10&&ending)?0:index>=4?.92:index===3?.48:0)-game.red)*dt*.52;
  game.eclipse+=((section.card&&!ending?(secondWind?1:.79):0)-game.eclipse)*dt*1.48;
  if(index===10&&ending)game.red*=exp(-dt*.97);
  if(!ending&&age>=0){
   if(!charging)blazeContacts.clear();
   else if(game.road){
    for(const f of foes)if(f.hp>0)blazeHit(f,add(before,f.prev,-1),add(world,f.pos,-1),f.pos);
   }else blazeHit(section,previous,P,origin);
   attacks(dt);
   if(game.road){
    if(focus&&focus.hp<=0)pickTarget();
    if(age>=groupEnd&&game.group<3)startGroup(game.group+1,age);
    for(const f of foes){
     if(f.hp>0&&age>=f.next&&age<groupEnd-.6){
      sky.roadShot(f);f.next=age+(game.second?1.9:2.15);
     }
    }
   }else if(hp>0){
    const progress=max(age/section.duration,1-hp/section.hp);
    if(section.card&&game.maiden&&progress>.51&&!secondWind){
     secondWind=true;sound('shift');sky.burst(origin,ivory,1.7,50);
    }
    sky.cast(section.id,age,progress);
   }
   if((!game.road&&hp<=0)||age>=section.duration||game.road&&game.group===3&&age>=groupEnd)complete();
  }
  sky.step(before,world,dt);
  if(lives<=0){finish(false);return}
  if(ending&&t-ending>(index===route.length-1&&!practice?farewell.at(-1)[0]:index===2?2.75:1.74))nextSection();
 }

 function paintGate(){
  const im=document.createElement('canvas');im.width=1024;im.height=768;
  const g=im.getContext('2d');
  const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function curve(x,y,u,v,x1,y1,c,w){
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,x1,y1);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function lamp(x,y,s){
   g.save();g.translate(x,y);g.scale(s,s);
   const halo=g.createRadialGradient(0,0,0,0,0,122);
   halo.addColorStop(0,'#ffb951f7');halo.addColorStop(.33,'#f7452940');halo.addColorStop(1,'#ff572000');
   block(-122,-122,244,244,halo);
   block(-17,-27,34,54,'#802233');block(-22,-19,44,38,'#e85b32');block(-17,-23,34,45,'#ffbd51');
   block(-10,-19,20,38,'#fff4a8');block(-14,-30,28,6,'#2d1530');block(-14,24,28,6,'#2d1530');
   for(let j=-2;j<=2;j++)block(-20,7*j,40,1,'#8c1d32aa');
   block(-2,30,4,18,'#db462c');block(-4,46,8,8,'#d99142');g.restore();
  }
  for(const sign of [-1,1]){
   const x=512+sign*226;
   block(x-32,162,64,602,'#2c1431');block(x-28,164,56,572,'#772031');
   block(x-16,173,29,561,'#a6292e');block(x-8,174,9,560,'#c74232');
   block(x-27*sign-3,299,6,352,'#ee6740');
   for(const y of [165,265,630,705]){
    block(x-36,y,72,32,'#1b142b');block(x-37,y+4,74,3,'#c08950');block(x-37,y+29,74,3,'#865637');
   }
   block(x-48,665,96,93,'#191732');block(x-55,724,110,32,'#25213a');
   block(x-60,749,120,17,'#20142c');
   for(let i=0;i<28;i++){
    const w=12+34*rand(i+19),h=5+21*rand(4+i);
    block(x+(rand(i+15)-.5)*205,762-h,w,h,i%2?'#1f192e':'#2c2143');
   }
  }
  block(157,231,710,33,'#4c1326');block(157,232,710,21,'#992835');block(157,232,710,4,'#e46940');
  curve(95,100,512,211,929,100,'#390f26',55);
  curve(95,94,512,205,929,94,'#a02e36',32);
  curve(81,74,512,187,943,74,'#17132a',35);
  curve(75,55,512,168,949,55,'#35223e',9);
  curve(75,52,512,165,949,52,'#e79456',3);
  curve(99,87,512,197,925,87,'#fc8655',4);
  block(480,149,64,114,'#3b1930');block(485,150,54,106,'#c18a49');block(489,154,46,98,'#261732');
  g.fillStyle='#fddd87';g.textAlign='center';g.font='bold 30px "Yu Mincho",serif';g.fillText('星',512,194);g.fillText('渡',512,229);
  curve(275,288,512,434,749,288,'#3e2334',11);
  curve(275,285,512,431,749,285,'#d39862',5);
  for(let i=-4;i<=4;i++){
   const x=512+i*45,y=358-i*i*2.61;
   g.save();g.translate(x,y);g.rotate(-i*.12);
   block(-4,1,10,15,'#e2ceb7');block(-11,10,13,23,'#faf1de');
   block(-18,26,13,15,'#ead9de');block(-25,38,14,11,'#f0dbc6');g.restore();
  }
  for(const x of [184,840,330,694]){
   block(x-2,263,4,67,'#221328');lamp(x,342,x===184||x===840?1:.72);
  }
  return im;
 }
 function paperLamp(x,y,size,tint){
  ctx.save();ctx.translate(x,y);ctx.rotate(.11*sin(t*3+x*.02));ctx.scale(size/24,size/24);
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  for(const s of [-1,1])for(let k=0;k<4;k++){
   rect(s*(9+k*2)-1,-5-k*2,3,6+k,'#d88f65');
   rect(s*(9+k*2),-6-k*2,2,3+k,'#ffeaae');
  }
  rect(-6,-11,12,21,'#8b2948');rect(-8,-8,16,15,'#c82e44');rect(-6,-9,12,17,'#ff743b');
  rect(-4,-9,8,17,tint===ivory?'#fff6c5':'#ffc96b');
  rect(-6,-12,12,3,'#3b152d');rect(-5,8,10,3,'#572039');
  for(let i=-2;i<3;i++)rect(-7,i*3,14,1,'#ad4338');
  rect(-1,-2,2,5,'#fffbed');rect(-2,-1,4,3,'#fffbed');
  rect(0,10,1,6,'#fc8652');rect(-1,15,3,4,'#ffcb6c');ctx.restore();
 }
 function motes(){
  for(const f of foes){
   if(f.hp<=0||!project(...f.pos,mote))continue;
   const {x,y}=mote,scale=clamp(mote.k*.9,8,28),i=f.id;
   dot(x,y,scale*1.12,f.color,.18);
   if(!game.second)dot(x,y,scale*.33,f.color,.25,2+.18*sin(t*3+i));
   if(t-f.hurt<.12)dot(x,y,scale*.72,ivory,.27);
   for(let j=0;j<12;j++){
    const a=t*1.15+TAU*j/12,rad=scale*1.75;
    if(f===focus)dot(x+rad*cos(a),y+rad*sin(a),j%3?1:2,ivory,.83,j%3?0:1);
   }
  }
 }
 function roadInk(){
  for(const f of foes){
   if(f.hp<=0||!project(...f.pos,mote))continue;
   const {x,y}=mote,scale=clamp(mote.k*.9,8,28);
   if(game.second)paperLamp(x,y,scale*1.83,f.color);
   else{
    const palette=['','#7b58b3','#272545','#344777','rgb('+f.color+')','#fff6c6'];
    const unit=scale*.089;
    ctx.save();ctx.translate(x,y);ctx.rotate(.16*sin(3*t+f.id));ctx.scale(unit*(.82+.18*cos(t*7+f.id)),unit);
    for(const s of [-1,1])for(let v=0;v<moth.length;v++)for(let h=0;h<moth[v].length;h++){
     const id=Number(moth[v][h]);if(!id)continue;
     ctx.fillStyle=palette[id];ctx.fillRect(s*h-(s<0?1:0),v-7,1.15,1.15);
    }
    ctx.restore();
   }
   if(f===focus){
    const catchLight=locked?1-smooth(0,.24,t-focusAt):0;
    const d=scale*(1.8+.8*catchLight);
    ctx.save();ctx.translate(x,y);ctx.rotate(t*.45-.45*catchLight);
    ctx.strokeStyle=catchLight>.3?'#fff9db':'rgba(255,234,175,.8)';ctx.lineWidth=.95+1.1*catchLight;
    for(let i=0;i<4;i++){
     ctx.beginPath();ctx.arc(0,0,d,-.16,.16);ctx.stroke();ctx.rotate(TAU/4);
    }
    ctx.restore();
   }
  }
 }
 function border(){
  if(!section.card||age<-.8||ending)return;
  const k=clamp((age+.8)*1.6,0,1),dist=length3(P);
  const a=unit(P),v=V,u=U,r=clamp(dist*.32,4.35,10.6)*k;
  const color=game.maiden?(index===9?lilac:rubyColor):ice;
  if(game.maiden){
   const angles=index===7||index===10?2:0;
   const q=t*(index===10?-.43:.21);
   for(let j=0;j<angles;j++){
    const rim=j?pearl:index===9?lilac:rubyColor;
    const b=(j?-q:q)+.785*j;
    const pt=n=>add(add(add(origin,a,-1.75),u,r*.965*cos(b+n*TAU/4)),v,r*.965*sin(b+n*TAU/4));
    for(let h=0;h<4;h++){
     const p=pt(h),e=pt(h+1);
     light3(p,.109,ivory,k*.77,1);
     if(project(...p,mote)&&project(...e,trail)){
      ray(mote.x,mote.y,trail.x,trail.y,rim,k*.62);
      ray(trail.x,trail.y,mote.x,mote.y,rim,k*.62);
     }
    }
   }
  }
  const n=secondWind?160:128;
  for(let i=0;i<n;i++){
   const b=TAU*i/n+t*.24;
   const radius=r*(index===9?.85+.15*cos(7*b-t*2.7):1);
   const p=add(add(add(origin,a,-1.7),u,radius*cos(b)),v,radius*sin(b));
   if(p[1]<lake||!project(...p,mote))continue;
   const j=i%16;
   dot(mote.x,mote.y,j===0?2.5:j%4?.75:1.2,j?color:ivory,k*(j%4?.42:.65),j?0:1);
   const length=j===0?.175:j%4?.022:.074;
   if(project(...mix(p,add(origin,a,-1.7),length),trail))ray(mote.x,mote.y,trail.x,trail.y,color,k*.55);
  }
 }
 function veil(){
  if(sky.flash>0){
   ctx.fillStyle='rgba(255,234,197,'+sky.flash**2*.45+')';ctx.fillRect(0,0,W,H);
  }
  if(!game.road&&!ending&&age<0){
   const k=smooth(0,1.26,t-entered);
   for(let i=0;i<24;i++){
    const a=TAU*i/24+age*.9,r=16+42*(1-k);
    ctx.fillStyle='rgba(255,220,143,'+.7*(1-k)+')';ctx.fillRect(CX+r*cos(a),CY+r*sin(a),2,2);
   }
  }
  if((!locked||!joined||game.road)&&(!game.road||focus)&&!ending&&!project(...origin,mote)){
   // A bearing remains visible while the camera is turning back to the fight.
   const to=add(origin,cam,-1),a=Math.atan2(-scalar(to,up),scalar(to,right));
   const x=cos(a),y=sin(a),r=min(438/max(.001,abs(x)),182/max(.001,abs(y)));
   ctx.save();ctx.translate(CX+r*x,H/2+r*y);ctx.rotate(a);
   ctx.fillStyle='#ffe1a1';ctx.shadowColor='#521834';ctx.shadowBlur=7;
   ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-7);ctx.lineTo(-2,0);ctx.lineTo(-6,7);
   ctx.closePath();ctx.fill();ctx.restore();
  }
  if(t-game.lastHurt<2.3){
   ctx.save();ctx.translate(player.x,player.y);
   const k=1-smooth(1.75,2.3,t-game.lastHurt);
   ctx.strokeStyle='rgba(255,223,185,'+k*.9+')';ctx.lineWidth=1.5;ctx.rotate(t*2);
   for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(0,0,31+3*sin(t*6),0,.78);ctx.stroke();ctx.rotate(TAU/6)}
   ctx.restore();
  }
 }
 function landscape(){
  const speed=game.road?5:2;
  for(let i=0;i<116;i++){
   const x=cam[0]+160*(fract(rand(19*i+57)-cam[0]/160)-.5);
   const y=lake+1.5+24*rand(i+2)+2*sin(.61*t+i);
   const z=cam[2]+160*(fract(rand(27*i+21)+(game.travel-cam[2])/160)-.5);
   if(project(x,y,z,mote)){
    const r=clamp(.115*mote.k,.5,4);
    star(mote.x,mote.y,r,i%3?ivory:rose,.45+.35*sin(i+speed*t));
   }
  }
 }
 // Cross the current view even during free flight. The fragments home to the
 // projected pilot, so a turn or a dive never requires a camera cut.
 function fallingStar(a){
  if(a<0||a>fallTime+1.35)return;
  const gold=[255,157,42],at=q=>[855-284*q,29+123*q+116*q*q];
  for(let i=0;i<60;i++){
   const q=(a-i*.009)/fallTime;
   if(q<0||q>1)continue;
   const [x,y]=at(q),k=(1-i/60)**2*smooth(0,.18,q);
   dot(x,y,1+q*2.6, i<16?ivory:gold,k*.24);
   if(i%3===0){
    const spread=i*.46;
    star(x+spread*(rand(i+6)-.5),y+spread*(rand(i)-.5),.8+rand(i+5)*2,gold,k);
   }
  }
  const q=min(1,a/fallTime),[x,y]=at(q);
  const shine=smooth(0,.18,q)*smooth(fallTime+.35,fallTime,a);
  star(x,y,10+q*11,gold,.19*shine);
  dot(x,y,5+q*8,gold,.72*shine,64+1.5+a*1.9);
  const since=a-fallTime;
  if(since<0)return;
  for(let i=0;i<22;i++){
   const f=min(1,since/(.75+.6*rand(i+7))),angle=i*2.4;
   const r=sin(f*Math.PI)*(26+rand(i+11)*65),k=smooth(1,.68,f);
   const px=x+(player.x-x)*f*f+r*cos(angle),py=y+(player.y-y)*f*f+r*sin(angle)-46*sin(f*Math.PI);
   dot(px,py,i%4?1.5:3.6,i%3?gold:ivory,k,i%4?1:64+f*3+i*.2);
  }
 }
 function render(){
  camera();const world=add(origin,P);project(...world,player);
  np=nl=over.length=0;scene();landscape();border();
  if(game.second)fallingStar(t-starAt);
  sky.drawShots();
  const first=np,line=nl;
  wake();drawStardust();speedEffects(world);drawDuel();
  // Leave the player's shot direction legible without bleaching the enemy's gaps.
  if(!beam){
   for(let i=first;i<np;i+=7)for(let j=3;j<6;j++)points[i+j]*=.49;
   for(let i=line;i<nl;i+=7)for(let j=3;j<6;j++)lines[i+j]*=.53;
  }
  if(game.road)motes();
  else if(!ending||index!==2)mothQueen();
  draw();ctx.clearRect(0,0,W,H);
  if(beam&&hold)drawSight();
  if(game.road)roadInk();
  else if(!game.maiden){if(!ending)wingDetail()}
  else if(reimu==='手描き')shrineDetail();
  if(!game.road)ward();
  pilot();veil();display();
 }
 function vista(dt){
  titleClock+=dt;t=clock=titleClock;
  const q=t*.19;
  cam=[-17+1.35*sin(q),lake+5.8+.48*sin(q*.8),18+cos(q)];
  back=unit([.072+.021*sin(q),-.116+.014*sin(q),1]);
  right=unit(cross(Y,back));up=cross(back,right);
  F=554;np=nl=over.length=0;
  scene();landscape();
  for(let j=0;j<3;j++)for(let i=0;i<94;i++){
   const a=TAU*i/94+.14*q+.16*j;
   const r=127+j*28+12*sin(6*a+q);
   const x=688+r*cos(a),y=221+.66*r*sin(a)-.5*r*cos(a);
   const k=.12+.27*(.5+.5*cos(a*3+t*.68));
   if(i%11>8)continue;
   dot(x,y,j===1?1.62:1.23,j===1?rose:pearl,k,80+a+.41);
  }
  const x=758+sin(q*.57)*12,y=362+sin(q*4)*6;
  for(let j=0;j<245;j++){
   const s=fract(rand(j*2+23)+t*(.21+.12*rand(j*31+4))),w=rand(j+33)-.5;
   // From the broom toward the camera: spread, size and speed grow as the stars come nearer.
   const n=s*(.4+.6*s),fade=smooth(0,.06,s)*(1-s);
   const xx=x+50+230*n+150*n*w,yy=y+43+180*n-190*n*w+sin(5*s+q)*9*n;
   const c=j%4===0?ivory:ice;
   dot(xx,yy,(.5+rand(j+19)*1.1)*(.8+1.9*n),c,fade*.98,j%8===0?1:0);
   ray(xx,yy,xx+18*n,yy+14*n,c,.65*fade);
  }
  for(let i=0;i<14;i++){
   const s=fract(rand(i+42)+t*.046),xx=427+490*s,yy=389-213*s+67*sin(i+q*.76);
   dot(xx,yy,.91+1.1*rand(i+39),ice,.72,2+.23*sin(i+t*3));
  }
  draw();ctx.clearRect(0,0,W,H);
  rider(ctx,x,y,176,true);
 }
 function sparkHud(){
  const fill=chargeFraction(),refill=t-beamAt-beamEnd,left=cooldown-refill;
  const amount=hold?fill:refill<0?clamp(-refill/beamEnd,0,1):clamp(refill/cooldown,0,1);
  const ready=game.canFire&&!frozen&&left<=0;
  let warning=0,pulse=0;
  if(ready&&section.id==='dream')for(const s of sky.suns){
   if(!s.rainbow||s.deflected)continue;
   const flight=t-s.start-s.wait;
   if(flight>1.82)continue;
   warning=max(warning,smooth(0,.34,t-s.start));
   pulse=max(pulse,smooth(-.14,0,flight)*smooth(.22,0,flight),smooth(1.16,1.8,flight)*.8);
  }
  const mode=hold?'charge':refill<0?'beam':!ready?'off':warning?'guard':'ready';
  const panel=$('hp');
  if(panel.dataset.mode!==mode)panel.dataset.mode=mode;
  $('mana').firstElementChild.style.transform='scaleX('+amount+')';
  text('spellKey',hold?(warning?'離して迎撃':fill===1?'最大チャージ':'溜め　'+floor(fill*100)+'%'):refill<0?'照射中':
   left>0?left.toFixed(1)+' 秒':warning?'マスパで迎撃':'マスタースパーク');
  const still=reduceMotion.matches;
  drawFurnace(furnace,still?0:t,furnaceAngle,ready,warning,still?warning*.55:pulse,fill,beamPower(),amount);
 }
 function display(){
  const inTime=t-entered,outTime=t-ending,remaining=section.duration-max(0,age);
  const hpFrac=clamp(hp/(section.hp||1),0,1);
  const title=game.road||index===1||index===4;
  const final=index===route.length-1;
  if(points!==oldScore){text('score',scoreText(points));oldScore=points}
  if(lives!==oldLives){
   $('lives').innerHTML='✦'.repeat(lives)+'<i>'+'✧'.repeat(max(0,game.maxLives-lives))+'</i>';
   $('lives').setAttribute('aria-label','残り '+lives);oldLives=lives;
  }
  text('graze','かすり  '+grazes+(game.road?'　撃破  '+(cleared-checkpoint.cleared):''));
  if(!game.road){
   if(inTime>.14)$('wound').style.transition='';
   $('heart').style.transform=$('wound').style.transform='scaleX('+hpFrac+')';
   text('timer',String(max(0,Math.ceil(remaining))).padStart(2,'0'));
   $('timer').style.color=remaining<10?'#ff7977':'';
   text('spell',(section.card&&age>=0&&!failed&&!invoked?'✧  ':'')+section.name);
   alpha($('life'),ending?1-outTime*2:smooth(.18,1,inTime));
  }
  sparkHud();
  text('bearing',locked?'距離  '+length3(P).toFixed(0)+' m　高度  '+max(0,origin[1]+P[1]-lake).toFixed(0)+' m':'自由飛行　T で注目');
  text('pace2',Math.round(airspeed)+' m/s　　C/Q '+(t-blazeAt<blazeDuration?'ブレイジングスター':t-blazeAt<blazeInterval?(blazeInterval-t+blazeAt).toFixed(1)+'秒':'★')+'　 Esc 休止');
  alpha($('danger'),smooth(.63,0,t-game.lastHurt)*.86);
  const stopped=frozen?'時を止めています　　G で再開':'';
  text('message',stopped||(noteUntil>t?note:''));
  let titleText='',tag='',sub='',speaker='',words='',hint='',strength=1,marisaFace,reimuFace;
  if(ending){
   tag=game.road?'道中突破':!hp&&bonus?'決着':'時間切れ';
   titleText=game.road?section.name:section.card?section.name:names[section.zone];
   sub=report;strength=smooth(0,.19,outTime)*smooth(final&&!practice?farewellAt:1.78,final&&!practice?1.6:1.36,outTime);
   if(final&&!practice&&outTime>farewellAt){
    [,speaker,words,marisaFace,reimuFace]=farewell.find(([end])=>outTime<=end)||farewell.at(-1);
    hint=mobile?'':'Enter でスキップ';
   }
  }else if(age<0){
   tag=section.card?'SPELL CARD':game.road?index?'道中　後半':'STAGE　01':index===1?'MIDBOSS':index===4?'BOSS':'通常弾幕';
   titleText=section.card?section.name:index===0?'湖上の星詣で':title?names[section.zone]:section.name;
   sub=section.card?'被弾・マスパなしで撃破すると取得':index===0?'星明かりの湖':index===4?'楽園の素敵な巫女':'';
   strength=smooth(0,.32,inTime)*smooth(.24,-.46,age);
   if(index===4&&!practice){
    strength*=smooth(3.2,2.6,inTime);
    [,speaker,words,marisaFace,reimuFace]=greeting.find(([end])=>inTime<end)||greeting.at(-1);
    hint=mobile?'':'Enter でスキップ';
   }
  }else if(game.road){
   if(!index&&age<7.5)hint=mobile?'スティック　前後・旋回　　　画面をドラッグ　上下左右':'W A S D　前後・旋回　　Space Ctrl　上昇・下降　　Z 長押し ／ 左クリック　射撃';
   else if(!index&&age<13.4)hint=mobile?'射撃　長押しで連射　　　マスパ　短押しで即発射・長押しで溜め':'Shift　加速　　 X　短押しで即発射・長押しで溜め';
   else if(!index&&age<19&&!mobile)hint='C ／ Q　ブレイジングスター　　 方向キーで進路を指定';
   else if(!focus)hint='✧　撃破　✧';
  }else if(section.card&&age<3.2&&section.id!=='dream')hint='✧　スペル取得に挑戦中';
  else if(practice&&!mobile)hint=game.own?'R　この弾幕をやり直す':'R　この区間をやり直す';
  if(invoked||failed)if(hint.includes('挑戦中'))hint='';
  if(t-starAt>=fallTime&&t-starAt<fallTime+2.36){speaker='魔理沙';words='おっ、今のはでかいぞ。';hint=''}
  call.hidden=!titleText||strength<=0;
  if(!call.hidden){
   alpha(call,strength);call.style.transform='translateX('+(-2*(1-strength))+'cqw)';
   call.children[0].textContent=tag;call.children[1].textContent=titleText;call.children[2].textContent=sub;
  }
  const portrait=game.road?'':speaker;
  if(portrait){
   if(index===4&&inTime<.6)hud.style.setProperty('--entrance',smooth(0,.6,inTime));
   else if(hud.style.getPropertyValue('--entrance'))hud.style.removeProperty('--entrance');
   if(hud.dataset.speaker!==portrait||voice.lastElementChild.textContent!==words){
    hud.dataset.speaker=portrait;
    $('marisaPortrait').dataset.face=marisaFace;
    $('reimuPortrait').dataset.face=reimuFace;
   }
   drawPortraits(t,portrait,marisaFace,reimuFace);
  }else if(hud.hasAttribute('data-speaker'))delete hud.dataset.speaker;
  voice.hidden=!words;
  if(words){voice.firstElementChild.textContent=speaker;voice.lastElementChild.textContent=words}
  if(words&&hint)text('message',stopped||hint);
  text('guide',words?'':hint);
 }
 function setMenu(list){
  menu=list;selected=0;
  list.forEach((b,i)=>{
   b.classList.toggle('active',i===0);
   b.onpointerenter=()=>choose(i);b.onfocus=()=>choose(i);
  });
 }
 function choose(n){
  if(!menu.length)return;
  menu[selected].classList.remove('active');selected=(n+menu.length)%menu.length;
  menu[selected].classList.add('active');
 }
 function show(which,tag,heading,description,actions){
  mode=which;game.playing=false;keys.clear();endPointer();hold=null;laserTap=false;
  updateWind();music.silence();document.activeElement?.blur();
  $('cover').hidden=false;$('cover').classList.add('modal');
  $('splash').hidden=true;$('panel').hidden=false;$('cover').classList.remove('workshop');workshop.close();hud.hidden=true;
  text('panelTitle',heading);text('panelTag',tag);$('explain').innerHTML=description;
  menuEl.replaceChildren();menuEl.classList.toggle('many',actions.length>6);
  for(const [label,shortcut,fn] of actions){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   const id=document.createElement('small');id.textContent=mobile&&/^[A-Z]/.test(shortcut)?'':shortcut;b.append(id);
   b.onclick=fn;menuEl.append(b);
  }
  setMenu([...menuEl.children]);$('controls').hidden=which==='help';
  $('footerKeys').textContent=menuKeys;
 }
 function titleMenu(){
  mode='title';game.playing=false;game.own=null;music.silence();homeWorld();workshop.close();background=true;game.travel=game.red=game.eclipse=0;game.gates=2;
  $('cover').hidden=false;$('cover').classList.remove('modal','workshop');$('splash').hidden=false;
  $('panel').hidden=hud.hidden=true;$('controls').hidden=false;
  $('footerKeys').textContent=menuKeys;
  setMenu([...$('startMenu').children]);
  let record=0;try{record=Number(localStorage.getItem(scoreKey))}catch{}
  text('record',record?'HI SCORE　'+scoreText(record):'');
 }
 const workshop=createWorkshop({fly:flyOwn,leave:titleMenu,sound});
 function openWorkshop(given){
  titleMenu();mode='workshop';setMenu([]);
  $('cover').classList.add('workshop');workshop.open(given);
 }
 // 霊夢戦の二つ目の区間と同じ場所で、描いた弾幕だけを放つ。
 function flyOwn({name,steps}){
  workshop.close();
  game.own={name,steps:steps.filter(s=>s.dots.length),section:{zone:3,name,id:'own',hp:620,duration:60,card:true}};
  start(5,true);
 }
 function openGift(){
  const given=decodeDanmaku(location.hash.startsWith('#d=')?location.hash.slice(3):'');
  if(!given||!given.steps.some(s=>s.dots.length))return false;
  titleMenu();
  show('gift','弾幕工房',given.name,'<p>だれかが描いた弾幕が届きました。<br>この中を飛べます。描き足して、自分の弾幕にもできます。</p>',[
   ['この弾幕の中を飛ぶ','Z / ENTER',()=>flyOwn(given)],
   ['描き足す','',()=>openWorkshop(given)],
   ['タイトルへ','X / Esc',titleMenu]
  ]);
  return true;
 }
 const reselect=()=>game.own?openWorkshop():practiceMenu();
 function practiceMenu(){
  show('training','PRACTICE','区間練習','選んだ区間を繰り返せます。'+(mobile?'':'R でやり直し。'),[
   ...route.map((s,i)=>[(i+1).toString().padStart(2,'0')+'　'+s.name,parts[s.zone],()=>start(i,true)]),
   ['タイトルへ','X / Esc',titleMenu]
  ]);
 }
 function controls(){
  const prev=mode;
  if(prev==='help')return;
  previousMenu=()=>{if(prev==='title')titleMenu();else if(prev==='training')practiceMenu();else if(prev==='pause')pause();else finish(prev==='clear')};
  show('help','FLIGHT MANUAL','飛行の手引き',(mobile?`
   <table><tr><td>左のスティック</td><td>左右に旋回　／　上で前進、下で後退</td></tr>
   <tr><td>画面をドラッグ</td><td>上下左右に動く（上昇・下降はこちら）</td></tr>
   <tr><td>射撃</td><td>押している間、注目先へ連射</td></tr>
   <tr><td>マスパ</td><td>ボム・マスタースパーク　長押しで溜めて離す</td></tr></table>`:`
   <table><tr><td>W A S D</td><td>接近・左旋回・離脱・右旋回</td></tr>
   <tr><td>Space　／　Ctrl</td><td>上昇　／　下降</td></tr>
   <tr><td>← → ↑ ↓　／　Shift</td><td>左右に旋回・前進・後退　／　加速</td></tr>
   <tr><td>Z　／　左クリック</td><td>注目先へ連射　／　マウスで狙い撃ち</td></tr>
   <tr><td>C ／ Q</td><td>ブレイジングスター　3.5秒間無敵・視点固定・Wで貫通攻撃</td></tr>
   <tr><td>X ／ 中クリック</td><td>ボム・マスタースパーク　長押しで溜めて離す</td></tr>
   <tr><td>右ドラッグ　／　T</td><td>旋回・視点移動　／　注目の切替</td></tr>
   <tr><td>G　／　Esc</td><td>時を止めて飛行　／　一時停止</td></tr>
   <tr><td>M　／　F</td><td>音の切替　／　全画面（推奨。Ctrl + W でタブが閉じなくなる）</td></tr></table>`)+`
   <p>自機中央の白い点が当たり判定。かすりで加点。<br>
   マスタースパークは光に触れた弾を消します。<br>
   <b>スペル取得</b>　被弾・マスパなしで時間内に大技を撃破。<br>
   時間切れまでかわしても次に進めます。${game.maxLives>1?'中ボス後と道中後半の終わりに１回復。':'被弾は一度きり。当たったところから再挑戦できます。'}</p>`,[['戻る','X / Esc',previousMenu]]);
 }
 function pause(){
  if(mode==='play'){timeStop=frozen}
  show('pause','PAUSE　／　'+parts[section.zone],section.name,
   '残り '+lives+'　　かすり '+grazes+'　　スペル取得 '+won+(mobile?'':'<br>Z ／ 左クリック　射撃　　 X ／ 中クリック　マスパ'),[
    ['飛行を続ける','X / Esc',resume],['操作方法','',controls],
    [game.own?'この弾幕をやり直す':practice?'この区間をやり直す':bossRun?'霊夢戦をやり直す':'一面の最初から','',()=>start(session,practice)],
    [game.own?'弾幕を描き直す':practice?'区間を選び直す':'タイトルへ','',practice?reselect:titleMenu]
   ]);
 }
 function resume(){
  mode='play';game.playing=true;frozen=timeStop;$('cover').hidden=true;hud.hidden=false;
  $('controls').hidden=false;last=performance.now();wind?.audio.resume();
 }
 function finish(ok){
  const time=floor(elapsed/60)+' 分 '+String(floor(elapsed%60)).padStart(2,'0')+' 秒';
  const tag=game.own?'弾幕工房':practice?'PRACTICE':bossRun?'BOSS RUSH':'STAGE　01';
  const title=ok?game.own?'飛行終了':practice?'練習終了':bossRun?'霊夢戦突破':'一面クリア':'飛行失敗';
  const label=practice?section.name:ok?'湖上の星詣で':parts[section.zone]+'　'+section.name;
  const attempts=practice?'':'　　再挑戦 '+continues+' 回';
  const result='<p>'+label+'</p><p><b>SCORE　'+scoreText(points)+'</b>　　'+time+'</p><p>撃破 '+cleared+'　　かすり '+grazes+'　　被弾 '+misses+attempts+'<br>スペル取得 '+won+(practice?'':' ／ '+(bossRun?4:5))+'　　時間切れ '+ranOut+'</p>';
  const buttons=[];
  if(!ok&&!practice)buttons.push(['ここから再挑戦','残り '+game.maxLives+' で再開',()=>start(index,false,true)]);
  buttons.push([game.own?'もう一度飛ぶ':practice?'もう一度練習':bossRun?'霊夢戦をもう一度':'一面をもう一度','R',()=>start(session,practice)]);
  if(practice)buttons.push([game.own?'弾幕を描き直す':'区間を選び直す','P',reselect]);
  buttons.push(['タイトルへ','X / Esc',titleMenu]);
  show(ok?'clear':'over',tag+(ok?'　／　CLEAR':'　／　CONTINUE'),title,result,buttons);
 }
 function cycleAudio(){
  if(audible&&music.enabled)music.enabled=false;
  else if(audible)audible=false;
  else{audible=true;music.enabled=true}
  if(!music.enabled)music.silence();
  if(audible){startWind();sound('graze')}
  updateWind();audioLabel();tell($('audio').textContent);
 }
 function audioLabel(){text('audio',(mobile?'':'M　')+(!audible?'消音':music.enabled?'音楽・効果音':'効果音のみ'))}
 function skip(){
  if(ending&&index===route.length-1&&!practice){
   if(t-ending>farewellAt)nextSection();return;
  }
  if(age<0){
   starAt=Infinity;activeAt=t;age=0;
   if(arrival){
    const view=index===4?currentView():null,pilot=add(origin,P);
    origin=arrival.to;P=add(pilot,origin,-1);arrival=null;
    acquire(view,.72);
   }
  }
 }
 function keydown(e){
  const k=e.code;
  if(mode==='workshop'){workshop.keydown(e);return true}
  if(mode!=='play'&&e.target.tagName==='BUTTON'&&(k==='Enter'||k==='Space')&&e.target.matches(':focus-visible'))return true;
  if(k==='Tab'&&mode!=='play')return true;
  if(k.startsWith('Arrow')||k==='Space'||k==='Enter')e.preventDefault();
  if(e.repeat)return true;
  if(k==='KeyM'){cycleAudio();return true}
  if(k==='KeyF'){$('full').click();return true}
  if(mode==='play'){
   if(k==='Escape'){pause();return true}
   if(k==='Enter'){if(!frozen)skip();return true}
   if(k==='KeyR'&&practice){start(session,true);return true}
   if(k==='KeyG'){frozen=!frozen;endPointer();hold=null;laserTap=false;if(frozen)music.silence();return true}
   if(k==='KeyT'){if(!frozen)$('lock').click();return true}
   if((k==='KeyK'||k==='KeyX')&&!game.canFire)return true;
   return !['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyC','KeyZ','KeyX','KeyE','KeyJ','KeyK','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space','ControlLeft','ControlRight'].includes(k);
  }
  if(k==='ArrowUp'||k==='KeyW'||k==='ArrowDown'||k==='KeyS'){
   document.activeElement?.blur();choose(selected+(k==='ArrowUp'||k==='KeyW'?-1:1));sound('graze',selected);
  }else if(k==='KeyZ'||k==='Enter'||k==='Space')menu[selected]?.click();
  else if(k==='Escape'||k==='KeyX'){
   if(mode==='pause')resume();else if(mode==='help')previousMenu();else titleMenu();
  }else if(mode==='title'&&k==='KeyB')start(4);
  else if((mode==='title'||mode==='clear'||mode==='over')&&k==='KeyP')reselect();
  else if(mode==='title'&&k==='KeyO')openWorkshop();
  else if((mode==='clear'||mode==='over')&&k==='KeyR')start(session,practice);
  return true;
 }
 function frame(dt){
  if(game.playing){
   simulate(dt);
   if(game.playing){
    render();updateWind();
    if(wind&&audible&&!frozen&&!document.hidden)music.step(wind.audio,t);
   }
  }else if(background)vista(dt);
 }
 $('start').onclick=()=>start();
 $('bossStart').onclick=()=>start(4);
 $('training').onclick=practiceMenu;
 $('craft').onclick=()=>openWorkshop();
 addEventListener('hashchange',openGift);
 $('controls').onclick=controls;
 $('pause').onclick=pause;
 $('audio').onclick=cycleAudio;
 $('screen').onclick=()=>$('full').click();
 $('lab').onclick=()=>{location.hash='lab';location.reload()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&game.playing)pause()});
 Object.assign(game,{sky,foes,simulate,render,start,getState:()=>({mode,index,age,elapsed,hp,lives,grazes,points,misses,cleared,won,ranOut,ending,continues,practice,bossRun,furnaceAngle})});
 if(!openGift())titleMenu();
 audioLabel();
 return game;
}

// Black ceramic panels surround six lamps and a central crystal.
function drawFurnace(g,time,rimAngle,ready,warning,pulse,fill,power,amount){
 const open=max(warning,fill,power),heat=max(pulse,fill,power);
 const light=ready?.83+.17*sin(time*3):power;
 const gold='#ffe9ab',ice='#a8faff';
 function circle(r,color,width=0){
  g.beginPath();g.arc(0,0,r,0,TAU);
  if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
  else{g.fillStyle=color;g.fill()}
 }
 function glow(r,color,strength){
  const gradient=g.createRadialGradient(0,0,0,0,0,r);
  gradient.addColorStop(0,color);gradient.addColorStop(1,color+'00');
  g.globalAlpha=strength;circle(r,gradient);g.globalAlpha=1;
 }
 function flare(x,y,r,color){
  g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.15,y-r*.14);g.lineTo(x+r*.8,y);
  g.lineTo(x+r*.15,y+r*.14);g.lineTo(x,y+r);g.lineTo(x-r*.15,y+r*.14);
  g.lineTo(x-r*.8,y);g.lineTo(x-r*.15,y-r*.14);g.closePath();g.fillStyle=color;g.fill();
 }
 g.setTransform(1,0,0,1,160,160);g.clearRect(-160,-160,320,320);
 const aura=warning?'#ff9842':'#54cfff';
 glow(147+12*heat,aura,.35+.56*light);
 if(open){
  g.save();g.rotate(rimAngle);
  g.globalAlpha=.5*open+.45*heat;
  circle(119+heat*6,gold,2);circle(115+heat*6,ice,1);
  for(let i=0;i<16;i++){
   g.rotate(TAU/16);
   flare(0,119+heat*6,i%4?4:12,gold);
  }
  g.restore();
 }
 function finish(gradient,colors){
  colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
  return gradient;
 }
 const metal=finish(g.createConicGradient(.28,0,0),['#81482b','#ffe5a4','#b47132','#69352a','#e4974b',
  '#fff9cb','#bd7841','#523039','#f7b958','#fffae1','#b16531','#f9d68c','#81482b']);
 const brass=finish(g.createLinearGradient(-26,-100,18,-60),['#844f2f','#ffdc8e','#fff6c5','#a25927','#502232','#efad5b']);
 const enamel=finish(g.createLinearGradient(-25,-94,22,-68),['#17111d','#494052','#211d31','#0a0d1b','#292138']);
 const inset=finish(g.createLinearGradient(0,-92,0,-61),['#090718','#46354b','#171122','#060516']);
 circle(93,'#0b0711');circle(89,metal);circle(86,'#1d101c');
 circle(76,metal,6);circle(69,open?'#ffc76c':'#612d25',3);
 // Each shutter has a raised lip, a recessed enamel face and inlaid lines.
 function plate(top,bottom,color){
  g.beginPath();g.moveTo(-top*.402,-top);g.lineTo(top*.402,-top);
  g.lineTo(bottom*.402,-bottom);g.lineTo(-bottom*.402,-bottom);
  g.closePath();g.fillStyle=color;g.fill();
 }
 const trigrams=[7,3,5,1,0,4,2,6];
 g.save();g.rotate(rimAngle);
 for(const bits of trigrams){
  g.save();g.translate(0,-open*(6+5*heat));
  plate(101,56,'#0b0613');plate(99,58,brass);
  g.fillStyle='#582b20';g.fillRect(-36,-95,72,3);
  g.fillStyle='#ffecac';g.fillRect(-34,-98,68,1.4);
  g.scale(.91,1);plate(94,62,inset);
  g.scale(.9,1);plate(91,64,enamel);
  for(const side of [-1,1]){
   g.save();g.translate(side*30,-88);
   circle(3.4,'#100b18');circle(2.6,brass);circle(1.3,'#ffc56b');
   g.restore();
  }
  for(let row=0;row<3;row++){
   const w=23-row*2,y=-88+row*8;
   for(const side of [-1,1]){
    const gap=bits&(1<<row)?0:4,x=side<0?-w:gap;
    g.fillStyle='#030512';g.fillRect(x-1,y-1,w-gap+2,6.7);
    g.fillStyle=ready||power?warning?'#ffb034':'#68ceed':'#967351';g.fillRect(x,y,w-gap,4.4);
    g.fillStyle=ready||power?'#fffae5':'#efca8f';g.fillRect(x,y,w-gap,2.2);
   }
  }
  g.restore();g.rotate(TAU/8);
 }
 g.restore();
 circle(64,'#130b19');circle(62,metal);circle(57,'#5e311d');circle(55,metal,2);
 circle(53,'#0c091d');
 for(let j=0;j<48;j++){
  g.rotate(TAU/48);g.fillStyle=j%4?'#a36a38':'#ffe9a6';
  g.fillRect(-.75,-53,1.5,j%4?3:6);
 }
 const lamps=['#ff2852','#ff8416','#ffda29','#19efa8','#198cff','#c445ff'];
 for(let j=0;j<6;j++){
  const lit=ready||power||(amount<1&&amount>=(j+1)/6);
  const a=j*TAU/6+rimAngle*.6;
  g.save();g.translate(39*sin(a),-39*cos(a));
  circle(13,'#301523');circle(11.8,metal);circle(9.5,'#140b23');
  const jewel=lit?lamps[j]:'#485170';
  circle(8.6,finish(g.createRadialGradient(-3,-4,0,0,0,10),['#fffbdc',jewel,'#190d2d',jewel]));
  if(lit)glow(19,jewel,.39+heat*.24);
  g.translate(-3,-4);circle(2,'#fff4e1');
  g.restore();
 }
 circle(28,metal);circle(25,'#170d28');
 const gem=warning?'#ffad26':'#56c4ff';
 circle(23,finish(g.createRadialGradient(-5,-7,0,0,0,24),ready||power?
  ['#ffffff',gem,warning?'#ac3810':'#4330a3','#160e38',gem]:['#839aad','#292443','#0b0c1f','#796152']));
 for(let j=0;j<8;j++){
  g.rotate(TAU/8);g.fillStyle=j%2?'#fff8cd52':'#060b372e';
  g.beginPath();g.moveTo(0,-23);g.lineTo(16,-16);g.lineTo(5,-9);g.closePath();g.fill();
 }
 if(ready||power){
  g.globalCompositeOperation='lighter';
  glow(48+heat*41,warning?'#ff8021':'#4038b0',light*.64);
  glow(22+heat*22,'#69dfff',light*.82);
  g.save();g.rotate(rimAngle);
  flare(0,0,10+light*6+heat*24,'#fffdea');g.restore();
  if(open){
   g.globalAlpha=.35*open+.65*heat;
   g.save();g.scale(1,.085);glow(148,'#fff4b7',g.globalAlpha);g.restore();
   g.globalAlpha=1;
  }
  if(warning){
   g.globalAlpha=.18*warning+.62*heat;
   circle(109+heat*6,'#ffad51',1+heat*2);
   g.globalAlpha=1;
  }
  for(let j=0;j<12;j++){
   const a=j*2.4+rimAngle,r=111+19*sin(j*2.5+time*1.4);
   flare(cos(a)*r,sin(a)*r,(3+3*sin(j+time*3))*(1+heat),j%2?gold:ice);
  }
  g.globalCompositeOperation='source-over';
 }
}
