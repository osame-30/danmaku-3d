// 弾幕工房。平面に描いた形を、本編の中を飛べる3D弾幕にする。
// 作品は短い文字列（URL の #d= の後ろ）だけで表す。中身は数と名前で、プログラムは含まない。
const inks=[[255,37,83],[255,183,54],[255,232,81],[36,255,148],[43,200,255],[114,98,255],[255,94,213],[255,243,214]];
// [項目, 表示, 最小, 最大, 初期値, 選択肢の名前]。並び順は共有URLの並びなので、変えると古いURLが読めなくなる。
// 版1のURLには最後の「途中で」がない。どの矢も「そのまま」なら、今も版1で書く。
const dials=[
 ['copies','並べる数',1,12,6],['mirror','鏡うつし',0,1,0,['なし','あり']],
 ['color','色',0,8,4,['紅','橙','黄','緑','空','藍','桃','白','虹']],
 ['kind','弾',0,3,0,['丸','星','札','針']],
 ['depth','立体',0,5,1,['平ら','つぼみ','さかずき','さざ波','描いた順','天球']],
 ['size','大きさ',1,10,6],['rows','重ね',1,4,1],['spin','回転',-5,5,1],['turn','ずらし',0,9,2],
 ['speed','速さ',1,9,5],['gap','間',1,9,4],['aim','狙い',0,2,0,['正面','先回り','交互']],
 ['change','途中で',0,2,0,['そのまま','止まる','はじける']]
];
const dialsOf=version=>version===1?dials.slice(0,-1):dials;
const maxSteps=4,maxDots=96,shareLimit=1400;
const gapOf=s=>.3+.25*s.gap,paceOf=s=>.55+.09*s.speed;
// 「途中で」変わる所。速さ1の弾が自機に届くまでが約2.13なので、道のりの半分弱。
const bendAt=.96,holdFor=.75;
// 放って age 秒後までに進む道のり。本編と見本で同じ式を使う。
function reach(s,age){
 const pace=paceOf(s),q=pace*age;
 if(!s.change||q<bendAt)return q;
 return bendAt+(s.change===2?.78*(q-bendAt):1.7*pace*max(0,age-bendAt/pace-holdFor));
}
const holding=(s,age)=>s.change===1&&age>=bendAt/paceOf(s)&&age<bendAt/paceOf(s)+holdFor;
const chill=c=>mix(c,[214,240,255],.72);
// はじけた弾の散る向き。正四面体の頂点を、弾ごとに回して使う。
const shards=i=>[0,1,2,3].map(j=>{
 const a=i*2.4+j*TAU/3;
 return j===3?[0,0,-.27]:[.255*cos(a),.255*sin(a),.09];
});
const blankStep=()=>({...Object.fromEntries(dials.map(d=>[d[0],d[4]])),dots:[]});
const cleanName=s=>[...String(s).replace(/[<>&"'`\p{C}]/gu,'').trim()].slice(0,16).join('')||'名もなき弾幕';

function encodeDanmaku({name,steps}){
 const version=steps.some(s=>s.change)?2:1,bytes=[version,steps.length];
 for(const s of steps){
  for(const [key,,low] of dialsOf(version))bytes.push(s[key]-low);
  bytes.push(s.dots.length);
  for(const [x,y] of s.dots)bytes.push(x+50,y+50);
 }
 bytes.push(...new TextEncoder().encode(name));
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
// 知らない人から届く文字列を読む唯一の入口。範囲外の値は丸め、壊れたものは null。
function decodeDanmaku(code){
 if(typeof code!=='string'||!code||code.length>shareLimit||/[^\w-]/.test(code))return null;
 try{
  const bytes=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  let i=0;
  const take=()=>{if(i>=bytes.length)throw Error('short');return bytes[i++]};
  const version=take();
  if(version!==1&&version!==2)return null;
  const count=take(),steps=[];
  if(count<1||count>maxSteps)return null;
  for(let n=0;n<count;n++){
   const s=blankStep();
   for(const [key,,low,high] of dialsOf(version))s[key]=min(high,low+take());
   const dots=take();
   if(dots>maxDots)return null;
   for(let j=0;j<dots;j++)s.dots.push([min(100,take())-50,min(100,take())-50]);
   steps.push(s);
  }
  return {name:cleanName(new TextDecoder().decode(bytes.slice(i))),steps};
 }catch{return null}
}

// k 回目に放つ弾。x, y は自機から見た左右と上下、z は自機へ向かう速さ。
function danmakuShots(s,k){
 const out=[],sides=s.mirror+1,arms=s.copies*sides*s.rows;
 // 画面が埋まらず、スマホでも動く数に抑える。どの枝からも同じ点を間引くので、対称は崩れない。
 const n=min(s.dots.length,max(1,floor(min(320,480*gapOf(s))/(s.change===2?3:1)/arms)));
 const scale=.16+.105*s.size,twist=k*s.turn*.11;
 for(let j=0;j<n;j++){
  const i=floor(j*s.dots.length/n),[px,py]=s.dots[i],r0=hypot(px,py)/50,a0=Math.atan2(py,px),f=i/max(1,s.dots.length-1);
  const c=s.color===8?inks[floor(f*6.99)]:inks[s.color];
  for(let row=0;row<s.rows;row++)for(let side=0;side<sides;side++)for(let m=0;m<s.copies;m++){
   const a=(side?Math.PI-a0:a0)+m*TAU/s.copies+twist,r=r0*scale*(1-.2*row);
   let x=r*cos(a),y=r*sin(a),z=1;
   if(s.depth===1)z=1.28-.42*r0;
   else if(s.depth===2)z=.82+.42*r0;
   else if(s.depth===3)z=1+.17*sin(3*a+k*.9);
   else if(s.depth===4)z=1.36-.62*f;
   else if(s.depth===5){
    const q=min(Math.PI,r*2.5);
    x=sin(q)*cos(a);y=sin(q)*sin(a);z=cos(q);
   }
   const back=1-.11*row;
   out.push({x:x*(s.depth===5?back:1),y:y*(s.depth===5?back:1),z:z*back,
    c:row%2?mix(c,[255,250,235],.55):c,r:s.kind===3?.12:.135,icon:[0,1,80,20][s.kind],spin:s.spin*.13,angle:a});
  }
 }
 return out;
}

const shapes={
 花:f=>{const a=f*TAU,r=44*abs(cos(2.5*a));return [r*cos(a),r*sin(a)]},
 星:f=>{const q=f*10,i=floor(q),p=n=>{const r=n%2?18:45,a=n*TAU/10+TAU/4;return [r*cos(a),r*sin(a)]};return mix(p(i),p(i+1),q-i)},
 ハート:f=>{const a=f*TAU;return [2.6*16*sin(a)**3,2.6*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))+4]},
 渦:f=>{const a=f*TAU*1.6,r=6+41*f;return [r*cos(a),r*sin(a)]},
 蝶:f=>{const a=f*TAU,r=11.5*(Math.E**sin(a)-2*cos(4*a)+sin((2*a-Math.PI)/24)**5);return [r*cos(a),r*sin(a)-8]},
 月:f=>{const out=f<.6,q=out?f/.6:1-(f-.6)/.4,a=.9+q*(TAU-1.8);return out?[43*cos(a),43*sin(a)]:[11+33*cos(a)*.98,34*sin(a)]}
};
const shapeDots=(name,n)=>Array.from({length:n},(_,i)=>shapes[name](i/n).map(v=>Math.round(clamp(v,-50,50))));
function surprise(){
 const pick=list=>list[floor(Math.random()*list.length)],from=(a,b)=>a+floor(Math.random()*(b-a+1));
 const names=Object.keys(shapes),first=pick(names),second=pick(names.filter(n=>n!==first)),hue=from(0,6);
 return {name:pick(['夢','星','月','水','花','幻'])+'符「'+pick(['宵','銀河','湖上','夜明け','万華','流れ'])+'の'+first+'」',steps:[
  {...blankStep(),dots:shapeDots(first,from(26,44)),copies:pick([1,3,4,5,6]),mirror:from(0,1),color:pick([hue,hue,8]),kind:from(0,2),depth:from(0,4),size:from(6,10),rows:from(1,2),spin:pick([-3,-2,-1,1,2,3]),turn:from(1,6),speed:from(4,6),gap:from(3,5)},
  {...blankStep(),dots:shapeDots(second,from(18,32)),copies:pick([2,3,5,6,8]),color:(hue+from(2,5))%7,kind:from(0,3),depth:from(1,5),size:from(4,9),spin:pick([-3,-2,2,3]),turn:from(2,8),speed:from(4,7),gap:from(4,6),aim:from(0,2),change:from(0,2)}
 ]};
}
const firstDanmaku=()=>({name:'星符「はじめての花」',steps:[
 {...blankStep(),dots:shapeDots('星',30),copies:5,color:4,kind:1,size:8},
 {...blankStep(),dots:shapeDots('花',40),copies:2,color:6,depth:2,size:9,rows:2,spin:-2,turn:4,gap:5}]});

function createWorkshop({fly,leave,sound}){
 const draftKey='hoshiwatari.workshop.draft.v1',recentKey='hoshiwatari.workshop.recent.v1';
 const load=(key,other)=>{try{return JSON.parse(localStorage.getItem(key))??other}catch{return other}};
 const save=(key,x)=>{try{localStorage.setItem(key,JSON.stringify(x))}catch{}};
 const root=document.createElement('div');root.id='workshop';root.hidden=true;
 root.innerHTML=`<header><h2>弾幕工房</h2><input id="wsName" maxlength="24" aria-label="弾幕の名前" autocomplete="off" spellcheck="false"><button data-do="leave">タイトルへ</button></header>
 <div id="wsDraw"><canvas id="wsPad" width="720" height="720" aria-label="弾の形を描く場所"></canvas><p id="wsHint">ここに指やマウスで描く</p>
  <div class="wsRow" id="wsShapes"></div><div class="wsRow"><button data-do="undo">元に戻す</button><button data-do="wipe">形を消す</button><button data-do="surprise">おまかせ</button></div></div>
 <div id="wsTune"><div class="wsRow" id="wsSteps" role="group" aria-label="放つ順番"></div><div id="wsDials"></div></div>
 <div id="wsSide"><canvas id="wsView" width="640" height="440" aria-label="弾幕の見本"></canvas><p id="wsCount"></p>
  <button data-do="fly" class="wsFly">この弾幕の中を飛ぶ</button><button data-do="share">友だちに渡すリンク</button><p id="wsNote" role="status"></p>
  <div id="wsRecent" class="wsRow"></div></div>`;
 $('cover').append(root);
 const pad=$('wsPad'),g=pad.getContext('2d'),view=$('wsView').getContext('2d');
 let work=decodeDanmaku(load(draftKey,''))||firstDanmaku(),at=0,now=encodeDanmaku(work),stroke=null,raf=0,flight=[],next=0,fired=0,begun=0;
 const past=[],step=()=>work.steps[at];
 let recent=[load(recentKey,[])].flat().filter(decodeDanmaku).slice(0,6);
 const glow=new Map();
 function bead(q,x,y,r,c,k){
  const key=c.map(Math.round).join();
  if(!glow.has(key)){
   const s=document.createElement('canvas');s.width=s.height=64;const p=s.getContext('2d'),m=p.createRadialGradient(32,32,0,32,32,32);
   m.addColorStop(0,'#fff');m.addColorStop(.2,'#fff');m.addColorStop(.34,`rgba(${key},1)`);m.addColorStop(.5,`rgba(${key},.32)`);m.addColorStop(1,`rgba(${key},0)`);
   p.fillStyle=m;p.fillRect(0,0,64,64);glow.set(key,s);
  }
  q.globalAlpha=k;q.drawImage(glow.get(key),x-r,y-r,r*2,r*2);
 }
 function drawPad(){
  const s=step(),c=s.color===8?null:inks[s.color];
  g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,720,720);
  g.strokeStyle='#9fb7ff30';g.lineWidth=2;
  for(const r of [112,224,336]){g.beginPath();g.arc(360,360,r,0,TAU);g.stroke()}
  for(let m=0;m<s.copies;m++){const a=m*TAU/s.copies-TAU/4;g.beginPath();g.moveTo(360,360);g.lineTo(360+336*cos(a),360+336*sin(a));g.stroke()}
  g.globalCompositeOperation='lighter';
  s.dots.forEach(([x,y],i)=>{
   const color=c||inks[floor(i/max(1,s.dots.length-1)*6.99)];
   for(let side=s.mirror;side>=0;side--)for(let m=s.copies-1;m>=0;m--){
    const a=m*TAU/s.copies,px=side?-x:x,own=!m&&!side;
    bead(g,360+6.7*(px*cos(a)-y*sin(a)),360-6.7*(px*sin(a)+y*cos(a)),own?25:17,color,own?1:.38);
   }
  });
  $('wsHint').hidden=!!s.dots.length||!!stroke;
 }
 // 正面の2Dから斜めの3Dへ、視点がゆっくり回る見本。弾の式は本編と同じ。
 function drawView(ms){
  const time=ms/1000,steps=work.steps.filter(s=>s.dots.length),q=view;
  if(!begun){begun=time;next=time;fired=0;flight=[]}
  if(steps.length&&time>=next){
   const s=steps[fired%steps.length];
   flight.push({start:time,s,shots:danmakuShots(s,fired)});fired++;next=time+gapOf(s);
  }
  const lifeOf=w=>w.s.change===1?4:3.1;
  flight=flight.filter(w=>time-w.start<lifeOf(w));
  q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,640,440);q.globalCompositeOperation='lighter';
  const turn=1.12*smooth(.1,.9,.5-.5*cos((time-begun)*.55)),tilt=.2*turn;
  const put=(x,y,z)=>{
   z-=13;const u=x*cos(turn)-z*sin(turn),w=x*sin(turn)+z*cos(turn),v=y*cos(tilt)-w*sin(tilt),depth=40-(y*sin(tilt)+w*cos(tilt));
   return depth<4?null:[320+430*u/depth,220-430*v/depth,430/depth];
  };
  const boss=put(0,0,0);bead(q,boss[0],boss[1],boss[2]*1.5,[255,94,120],.9);
  for(const w of flight){
   const age=time-w.start,far=reach(w.s,age),f=far/paceOf(w.s),r=11.3*far,end=lifeOf(w),k=smooth(0,.2,age)*smooth(end,end-.7,age);
   const split=w.s.change===2&&far>bendAt,still=holding(w.s,age),out=11.3*(far-bendAt);
   for(const [i,d] of w.shots.entries()){
    const a=d.spin*f,x=(d.x*cos(a)-d.y*sin(a))*r,y=(d.x*sin(a)+d.y*cos(a))*r;
    for(const e of split?shards(i):[[0,0,0]]){
     const p=put(x+e[0]*out,y+e[1]*out,d.z*r+e[2]*out);
     if(p)bead(q,p[0],p[1],clamp(p[2]*(split?.5:.66),3.4,20),still?chill(d.c):d.c,k);
    }
   }
  }
 }
 function loop(ms){if(root.hidden)return;drawView(ms);raf=requestAnimationFrame(loop)}
 function commit(){
  const code=encodeDanmaku(work);
  if(code!==now){past.push(now);if(past.length>80)past.shift();now=code;save(draftKey,now)}
 }
 function refresh(){
  at=min(at,work.steps.length-1);begun=0;
  const s=step(),shots=danmakuShots(s,0).length;
  if(document.activeElement!==$('wsName'))$('wsName').value=work.name;
  $('wsSteps').replaceChildren(...work.steps.map((_,i)=>button(['一','二','三','四'][i]+'の矢',()=>{at=i;refresh()},i===at)));
  if(work.steps.length<maxSteps)$('wsSteps').append(button('＋',()=>{work.steps.push({...blankStep(),color:(s.color+3)%7});at=work.steps.length-1;commit();refresh()},false,'矢を足す'));
  if(work.steps.length>1)$('wsSteps').append(button('−',()=>{work.steps.splice(at,1);commit();refresh()},false,'この矢を外す'));
  for(const [key,,,,,names] of dials){
   if(names)root.querySelectorAll(`[data-dial=${key}] button`).forEach((b,i)=>b.setAttribute('aria-pressed',i===s[key]));
   else{const row=root.querySelector(`[data-dial=${key}]`);row.querySelector('input').value=s[key];row.querySelector('output').textContent=s[key]}
  }
  $('wsCount').textContent=s.dots.length?`この矢の弾　${shots}${s.change===2?`　→　${shots*4}`:''}`:'まだ形がありません';
  root.querySelector('[data-do=undo]').disabled=!past.length;
  root.querySelectorAll('[data-do=fly],[data-do=share]').forEach(b=>b.disabled=!work.steps.some(s=>s.dots.length));
  $('wsRecent').replaceChildren(...recent.map(code=>{
   const d=decodeDanmaku(code);
   return button(d.name,()=>{work=d;at=0;commit();refresh()});
  }));
  drawPad();
 }
 function button(label,fn,on,title){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;
  if(on!==undefined)b.setAttribute('aria-pressed',on);
  if(title){b.title=title;b.setAttribute('aria-label',title)}
  return b;
 }
 const note=x=>{$('wsNote').textContent=x};
 function remember(){
  commit();recent=[now,...recent.filter(c=>c!==now)].slice(0,6);save(recentKey,recent);
 }
 for(const [key,label,low,high,,names] of dials){
  const row=document.createElement('div');row.dataset.dial=key;
  if(names){
   row.className='wsPick';row.setAttribute('role','group');row.setAttribute('aria-label',label);
   const title=document.createElement('span');title.textContent=label;row.append(title);
   names.forEach((x,i)=>{
    const b=button(key==='color'?'':x,()=>{step()[key]=low+i;commit();refresh()},false,key==='color'?x:undefined);
    if(key==='color')b.style.setProperty('--ink',i===8?'conic-gradient(#ff2553,#ffe851,#24ff94,#2bc8ff,#7262ff,#ff5ed5,#ff2553)':`rgb(${inks[i]})`);
    row.append(b);
   });
  }else{
   row.innerHTML=`<label><span>${label}</span><input type="range" min="${low}" max="${high}" step="1"><output></output></label>`;
   const input=row.querySelector('input');
   input.oninput=()=>{step()[key]=Number(input.value);refresh()};input.onchange=commit;
  }
  $('wsDials').append(row);
 }
 for(const name of Object.keys(shapes))$('wsShapes').append(button(name,()=>{step().dots=shapeDots(name,32);commit();refresh()}));
 const point=e=>{const b=pad.getBoundingClientRect();return [(e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2].map(v=>clamp(v*53.7,-50,50))};
 function plot(p){
  const s=step();
  if(s.dots.length>=maxDots){note('この矢はいっぱいです。「＋」で次の矢を足せます');return}
  s.dots.push(p.map(Math.round));sound('graze',s.dots.length%12);
 }
 pad.onpointerdown=e=>{
  if(e.button>0||stroke)return;
  pad.setPointerCapture(e.pointerId);stroke=point(e);note('');plot(stroke);drawPad();
 };
 pad.onpointermove=e=>{
  if(!stroke||!pad.hasPointerCapture(e.pointerId))return;
  // 速く動かしても、弾の間隔はそろえる。
  for(const ev of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){
   const p=point(ev);let gap=hypot(p[0]-stroke[0],p[1]-stroke[1]);
   while(gap>=4&&step().dots.length<maxDots){stroke=mix(stroke,p,4/gap);plot(stroke);gap=hypot(p[0]-stroke[0],p[1]-stroke[1])}
  }
  drawPad();
 };
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=()=>{if(stroke){stroke=null;commit();refresh()}};
 $('wsName').onchange=()=>{work.name=cleanName($('wsName').value);$('wsName').value=work.name;commit()};
 const act={
  leave,
  undo(){if(past.length){now=past.pop();work=decodeDanmaku(now);save(draftKey,now);refresh()}},
  wipe(){step().dots=[];commit();refresh()},
  surprise(){work=surprise();at=0;commit();refresh()},
  fly(){remember();fly(work)},
  async share(){
   remember();refresh();
   const url=(location.protocol==='file:'?'https://osame-30.github.io/danmaku-3d/':location.href.split('#')[0])+'#d='+now;
   try{
    if(mobile&&navigator.share)await navigator.share({title:work.name+'　｜　星渡り',url});
    else{await navigator.clipboard.writeText(url);note('リンクをコピーしました。開いた人は、すぐこの中を飛べます')}
   }catch(e){if(e.name!=='AbortError')prompt('このリンクを渡してください',url)}
  }
 };
 root.addEventListener('click',e=>{
  e.stopPropagation();
  const name=e.target.closest('[data-do]')?.dataset.do;
  if(name){if(name!=='share')note('');act[name]()}
 });
 return {
  open(given){
   if(given){work=given;at=0;commit()}
   root.hidden=false;note('');refresh();cancelAnimationFrame(raf);loop(performance.now());
  },
  close(){root.hidden=true;stroke=null;document.activeElement?.blur()},
  keydown(e){
   if(e.target.tagName==='INPUT'&&e.target.type==='text'){if(e.code==='Enter'&&!e.isComposing||e.code==='Escape')e.target.blur();return}
   if(e.code==='Escape')leave();
   if((e.code==='Backspace'||e.code==='KeyZ')&&!e.repeat)act.undo();
  }
 };
}
