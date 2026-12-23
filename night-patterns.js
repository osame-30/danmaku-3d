// The flight camera never owns a bullet. Each volley keeps its launch basis.
function nightSky(game){
 const waves=[],suns=[],ashes=[],marks=[];
 const ruby=[255,37,83],gold=[255,183,54],violet=[159,88,255],frost=[80,218,255];
 const jewels=[ruby,gold,[255,232,81],[36,255,148],[43,200,255],[114,98,255],[255,94,213]];
 let next=0,beat=0,flash=0,late=false;
 const position=()=>add(origin,P);
 function basis(a){
  const u=unit(cross(abs(a[1])<.96?Y:X,a));
  return {a,u,v:cross(a,u)};
 }
 function aim(source,lead=0){
  const p=position(),r=length3(P),side=add(mul(U,vel[0]),V,vel[1]);
  const speed=length3(side),angle=min(1.62,lead*speed/max(10,r));
  const target=!game.broken&&locked&&joined&&speed>.1&&lead ?
   add(add(origin,N,r*cos(angle)),side,r*sin(angle)/speed):p;
  const delta=add(target,source,-1);
  return basis(length3(delta)>.01?unit(delta):N);
 }
 const world=(base,b,x,y,z)=>[0,1,2].map(i=>base[i]+b.u[i]*x+b.v[i]*y+b.a[i]*z);
 function wave(source,lead=0,life=5.2,axes=aim(source,lead)){
  const d=length3(add(position(),source,-1));
  const w={...axes,source,start:t,life,speed:clamp(d/2.13,6.8,22),dots:[]};
  waves.push(w);return w;
 }
 function shot(w,x,y,z,c,r=.12,icon=0,spin=0,angle=0){
  w.dots.push({x,y,z,c,r,icon,spin,angle,near:false,spent:false,old:null});
 }
 function ring(w,n,spread,z,off,color,r,icon=0,twist=0){
  for(let i=0;i<n;i++){
   const a=TAU*i/n+off;
   shot(w,spread*cos(a),spread*sin(a),z,color,r,icon,twist,a);
  }
 }
 function streak(w,n,step,bend,slope,c,speed=1,r=.108,icon=20){
  for(let j=-n;j<=n;j++){
   const a=bend+.25*sin(j*.31);
   shot(w,j*step*cos(a),j*step*sin(a)+slope,speed-.003*j*j,c,r,icon,0,bend+1.57);
  }
 }
 // Read the early rings and fans from the original flight trial, at stage speed.
 function seals(id,k){
  sealWave({id},k,t);
  const model=blooms.pop(),w=wave(model.source,0,5.65,game.broken?aim(model.source):model);
  w.speed=clamp(length3(P)/2.5,6,16);
  w.tag=id;
  if(id===2)mark(w.source,w,1.45,.9,ruby,1);
  for(const d of model.dots)shot(w,d.x,d.y,d.z,d.c,d.s,80,d.twist,d.angle);
  return w;
 }
 function mark(pos,axes,size,life,c,icon=0){
  marks.push({pos,...basis(axes.a),size,life,c,icon,start:t});
 }
 function burst(pos,c,size=1,count=28,shards=false){
  for(let i=0;i<count;i++){
   const a=TAU*rand(i+pos[1]),y=rand(i*43+11)*2-1,r=sqrt(1-y*y);
   ashes.push({pos,c:i%4?c:ivory,d:mul([cos(a)*r,y,r*sin(a)],size*(1.2+rand(i)*3.4)),
    start:t,size:clamp(.12*size,.07,.19),shards,life:(shards?.5:1)*(.4+.51*rand(i+35))});
  }
 }
 // 放った星の衝撃波。広がる波が届いた弾と玉を、星に変えて吹き飛ばす。
 let swept=0;
 function sweep(p,range){
  for(const w of waves)for(const d of w.dots){
   if(d.spent||!d.old)continue;
   const x=d.old[0]-p[0],y=d.old[1]-p[1],z=d.old[2]-p[2];
   if(x*x+y*y+z*z>range*range)continue;
   d.spent=true;
   if(swept++%2===0)ashes.push({pos:d.old,c:d.c,d:mul(unit([x,y,z]),8+7*rand(swept)),size:.24,start:t,life:.5+rand(swept)*.6});
  }
  for(let i=suns.length-1;i>=0;i--)if(length3(add(suns[i].pos,p,-1))<range){burst(suns[i].pos,suns[i].c,.8,16);suns.splice(i,1)}
 }
 function clear(strength=1){
  const stride=max(1,Math.ceil(waves.reduce((s,w)=>s+w.dots.length,0)/310));
  let j=0;
  for(const w of waves)for(const d of w.dots){
   if(!d.old||d.spent||j++%stride)continue;
   if(project(...d.old,mote))ashes.push({pos:d.old,c:d.c,d:[sin(j*9),2*rand(j+2),cos(j*2)],size:.1,start:t,life:.32+rand(j)*.62});
  }
  for(const s of suns)burst(s.pos,s.c,1,22);
  waves.length=suns.length=marks.length=0;
  next=beat=0;flash=strength;
 }
 function reset(){
  clear(0);ashes.length=0;
 }
 function roadShot(foe){
  const i=foe.volley++,east=foe.id%2===0?1:-1,k=game.group;
  const w=wave(foe.pos,i%2?1.25:0,5.35);
  const a=foe.id*1.53+i*.8;
  w.speed*=.87;
  if(!game.second){
   if(k===0){
    ring(w,22,.36,1,a,foe.color,.14,0,.19*east);
    if(i||foe.id===1)shot(w,0,0,1.05,ivory,.15,1);
   }else if(k===1){
    for(let j=0;j<2;j++)streak(w,8,.095,a*.4,j*.16, j?frost:foe.color,1-.09*j,.132,0);
   }else if(k===2){
    for(let j=0;j<4;j++){
     const v=j*TAU/4+a;
     for(let h=0;h<9;h++){
      const r=.085+.097*h,b=v+.07*h;
      shot(w,r*cos(b),r*sin(b),1-.01*h,h===8?ivory:foe.color,.117,h===8?1:0,.44*east);
     }
    }
   }else{
    for(let j=0;j<2;j++)ring(w,30,.25+.32*j,1-.14*j,a+j*.09,j?foe.color:ivory,.13,0,-east*.26);
    if(i%2===0)streak(w,2,.105,a,0,frost,1.2,.13,0);
   }
  }else if(k===0||k===3){
   for(let j=-2;j<=2;j++){
    const mid=a+j*TAU/5;
    for(let u=-3;u<=3;u++){
     const r=.29+.014*u*u,b=mid+u*.105;
     shot(w,r*cos(b),r*sin(b),1-u*u*.013,foe.id%2?pearl:vermilion,.136,80,east*.21,b);
    }
   }
   if(k===3||i%2)streak(w,4,.085,a,0,gold,1.17,.127);
  }else if(k===1){
   for(let u=-1;u<=1;u++)streak(w,7,.095,.36*east,u*.205,u?foe.color:gold,1-.057*u,.119,20);
  }else{
   for(let j=0;j<3;j++)ring(w,30,.12+.17*j,1.1-.075*j,a,j%2?pearl:ruby,.115,80,.34*east);
  }
 }
 function butterfly(k){
  const w=wave(origin,k%3===2?1.5:0,5.85),sign=k%2?-1:1;
  w.speed*=.86;
  const a=k*.48;
  for(let j=0;j<6;j++){
   const b=j*TAU/6+a;
   for(let h=0;h<11;h++){
    const m=h/10,r=.085+.87*m,phi=b+sin(m*Math.PI)*.48;
    shot(w,r*cos(phi),r*sin(phi),1.17-m*.36,mix(frost,j%2?violet:mint,m),.135,h===10?1:0,sign*.36);
   }
  }
  if(k%2)streak(w,5,.093,a,0,ivory,1.22,.12,0);
  return .83;
 }
 function wings(k){
  const side=k%2?1:-1,b=aim(origin,k%4===1?1.4:0),q=floor(k/2);
  const source=world(origin,b,side*3.3,sin(q)*1.55,0);
  const w=wave(source,0,6.3,b);
  w.speed*=.89;
  const a=side*.19+q*.44;
  for(let row=0;row<3;row++)for(let j=0;j<60;j++){
   const x=j*TAU/60,y=cos(x);
   const h=(.43+.41*y)*side*(1-row*.18),v=.65*sin(x)*(.72+.28*y+sin(x)*.19)*(1-row*.17);
   shot(w,h*cos(a)-v*sin(a),v*cos(a)+h*sin(a),.89+row*.125+.1*y,
    mix(row===2?ivory:frost,side===1?plum:mint,.45+.43*y),j%5?.124:.164,j%5?0:1,-.15*side);
  }
  if(k%2)ring(wave(origin,1.8),21,.16,1.26,a,ivory,.118,0,.22);
  return k%2?1.41:.14;
 }
 function redWhite(k){
  const j=k%6;
  seals(0,j);
  if(j===0||j===3){
   const w=wave(origin,j?1.58:0);
   for(let h=0;h<3;h++)streak(w,3,.105,.4*k,.12*(h-1),h===1?gold:rose,1.09-h*.065,.114,0);
  }
  return j===5?1.45:.694;
 }
 function fans(k){
  const j=k%8;
  seals(2,j);
  if(j===3||j===7){
   const w=wave(origin,1.75);
   for(let m=0;m<2;m++)ring(w,26+m*8,.13+m*.18,1.27-m*.14,k,m?ruby:ivory,.115,0,-.26);
  }
  return j===7?1.25:.54;
 }
 function needles(k){
  const sign=k%2?1:-1,axis=k*.19,b=aim(origin,k%4===1?1.85:0);
  const w=wave(world(origin,b,cos(axis)*sign*3.5,sign*2.5*sin(axis),0),0,4.65);
  for(let j=0;j<3;j++)streak(w,10,.102,-.65*sign,(j-1)*.17,j===1?ivory:vermilion,1.42-j*.11,.129,132);
  if(k%4===3){
   const extra=wave(origin);
   for(let j=0;j<2;j++)ring(extra,60,.34+j*.31,1.11-j*.16,.25,j?pearl:ruby,.12,80,.19*sign);
  }
  return k%4===3?1.23:.48;
 }
 function constellation(k){
  const w=seals(1,k);
  w.speed*=.91;w.lock=late?.62:.88;
  // Interlace the inner spokes into a second star, then unfold the tips.
  for(const d of w.dots){
   const r=hypot(d.x,d.y);
   const a=Math.atan2(d.y,d.x)+(d.c===pearl?1:-1)*.22*(1-smooth(.18,1.24,r));
   d.x=r*cos(a);d.y=r*sin(a);
  }
  if(late&&k%3===1)ripple(k,pearl);
  mark(w.source,w,5.6,1.65,k%2?pearl:vermilion,2);
  const v=wave(origin,k%2?1.54:0);
  for(let h=0;h<8;h++){
   const a=h*TAU/8+.23*k;
   for(let j=0;j<5;j++){
    const r=.046*(j+1);
    shot(v,r*cos(a),r*sin(a),.82-.017*j,j%2?ivory:ruby,.12,0,.65);

   }
  }
  return 1.98;
 }
 // Three unbroken rows ripple around the boss at different speeds and elevations.
 function ripple(k,c,bright=false){
  const b=aim(origin),w=wave(origin,0,4.55,b),phase=.74*k;
  const count=bright?108:84;
  w.speed=clamp(length3(P)/1.92,6,27);
  for(let row=-1;row<=1;row++)for(let j=0;j<count;j++){
   const a=TAU*(j+row*.4)/count;
   const pitch=.09*row+.105*sin(3*a+phase);
   const r=1-.06*row;
   shot(w,r*cos(pitch)*sin(a),r*sin(pitch),r*cos(pitch)*cos(a),row?c:ivory,row?.122:.141,
    row?80:0,0,a+.3);
  }
 }
 function launch(k,rainbow){
  const count=rainbow?7:4,b=aim(origin),base=origin;
  if(late&&k%2)ripple(k,rainbow?lilac:vermilion);
  for(let j=0;j<count;j++){
   const a=TAU*(j/count+k*.137);
   const c=rainbow?jewels[j]:j%2?pearl:vermilion;
   suns.push({pos:base,from:base,b,start:t,a,c,j,rainbow,side:(k+j)%2?1:-1,
    lag:rainbow?.03+Math.random()*.047:0,
    drift:rainbow?(Math.random()-.5)*.095:0,
    wait:rainbow?1.12+j*.29:1.04+j*.43,hist:[]});
  }
  const w=wave(origin);
  ring(w,64,.85,.84,k,rainbow?lilac:ruby,.12,80,.24);
  return rainbow?4.56:4.05;
 }
 function inBeam(x,y,z,power){
  const dx=x-beam.from[0],dy=y-beam.from[1],dz=z-beam.from[2];
  const dist=dx*beam.axis[0]+dy*beam.axis[1]+dz*beam.axis[2];
  return dist>0&&dist<125*smooth(0,.29,t-beamAt)
    &&dx*dx+dy*dy+dz*dz-dist*dist<beamRadiusAt(dist,power)**2;
 }
 function trailSun(s){
  if(!s.hist.length||t-s.hist.at(-1).t>.03)s.hist.push({pos:s.pos,t});
  if(s.hist.length>20)s.hist.shift();
 }
 function updateSuns(dt){
  for(let i=suns.length-1;i>=0;i--){
   const s=suns[i],age=t-s.start,after=age-s.wait;
   const {j,c,side,b,rainbow}=s;
   if(s.deflected){
    const f=min(1,(t-s.deflected)/.16);
    s.pos=add(s.from,s.kick,f*(2-f));
    if(f>=1){
     burst(s.pos,c,.68,20,true);suns.splice(i,1);
    }else trailSun(s);
    continue;
   }
   if(after<0){
    const a=s.a+age*(rainbow?1.74:1.24);
    const r=(rainbow?8-4.5*smooth(.1,s.wait,age):7.8)*smooth(0,.86,age);
    s.pos=world(s.from,b,r*cos(a),r*.8*sin(a),2.6*sin(a*2)*smooth(0,.86,age));
    s.pos[1]=max(lake+1.7,s.pos[1]);
   }else{
    if(!s.dir){
     s.from=s.pos;
     s.dir=aim(s.from,rainbow?0:j%3===1?1.6:j%3===2?.7:0);
     s.range=clamp(length3(add(position(),s.from,-1)),6,46);
     game.sound('launch',j);
     const w=wave(s.from,0,5.55,s.dir);
     if(!rainbow){
      for(let row=0;row<2;row++)ring(w,24,.26+row*.19,1-row*.12,s.a,c,.135,80,side*.33);
     }else ring(w,16,.23,1.1,s.a,c,.127,0,side*.44);
    }
    const duration=rainbow?1.82:2.09,f=after/duration;
    const u=sin(Math.PI*min(1,f))*(rainbow?smooth(.95,.56,f):1);
    if(game.broken)s.committed=true;
    if(rainbow&&!s.committed&&dt>0){
     // Predict the final approach once per orb, then let the pilot break away.
     const remaining=duration-after;
     const velocity=mul(add(pilot,previous,-1),1/dt);
     const axis=mul(s.dir.a,s.range),closing=add(mul(axis,2/duration),velocity,-1);
     // Measure tracking error across the approach, even on a shallow crossing.
     const lateral=unit(cross(closing,velocity)),across=unit(cross(lateral,closing));
     const offset=add(mul(across,-s.lag),lateral,s.drift);
     const target=add(add(pilot,velocity,min(.11,remaining)),offset,length3(velocity));
     const change=add(add(target,s.from,-1),axis,-1);
     const next=add(axis,change,min(1,dt*28/max(.001,length3(change))));
     s.range=length3(next);
     const a=unit(next),u=unit(cross(s.dir.v,a));
     s.dir={a,u,v:cross(a,u)};
     s.committed=remaining<=.11;
    }
    const angle=rainbow?f*TAU*side+s.a:s.a;
    const x=rainbow?4.6*cos(angle):side*min(4,.16*s.range);
    s.pos=world(s.from,s.dir,u*x,(rainbow?4.6:2.2)*u*sin(angle),s.range*(rainbow?f*f:f));
    if(!s.exploded&&f>=(rainbow?.63:.56)){
     s.exploded=true;
     const w=wave(s.pos,0,4.2,s.dir);
     w.speed=clamp(s.range/2.2,6.4,16);
     const n=rainbow?5:6;
     for(let m=0;m<n;m++)for(let h=0;h<6;h++){
      const r=.12+h*.136,a=m*TAU/n+side*.17*h+s.a;
      shot(w,r*cos(a),r*sin(a),.9-h*.069,c,.132,rainbow?(h===5?1:0):80,side*.38,a);
     }
     burst(s.pos,c,.62,12);
    }
    if(f>1.38||s.pos[1]<lake){suns.splice(i,1);continue}
   }
   if(beam&&beamPower()>.24&&inBeam(...s.pos,beamPower())){
    if(rainbow){
     const outward=add(mul(beam.u,cos(s.a)),beam.v,sin(s.a));
     s.deflected=t;s.from=s.pos;s.hist.length=0;
     s.kick=add(mul(outward,2.25),beam.axis,.85);
    }else{burst(s.pos,c,.7,12);suns.splice(i,1)}
    continue;
   }
   if(after>.1&&danger(s.pos,s.old,.44,s,true)){suns.splice(i,1);continue}
   s.old=s.pos;
   trailSun(s);
  }
 }
 function mirror(k){
  const sign=k%2?-1:1,b=aim(origin,k%3===1?1.7:0);
  const w=wave(origin,0,6.65,b);
  const offset=.61*(.64+.38*sin(k*.8));
  if(late&&k%3===0)ripple(k,sign===1?ruby:pearl,true);
  // Two complementary, tilted seals catch up after hanging in the air.
  w.lock=k%2?.27:.94;
  // Ten evenly spaced cards per petal on both six-petal seals.
  for(const h of [-1,1])for(let row=0;row<3;row++)for(let i=0;i<60;i++){
   const a=TAU*i/60;
   const r=.38+.119*row+.077*cos(a*6+.3*row);
   const x=cos(a)*r+h*offset,y=sin(a)*r;
   const phi=sign*(late?1.19:.58);
   shot(w,x*cos(phi)-y*sin(phi),x*sin(phi)+y*cos(phi),1.2-row*.064+h*.36*y,
    h>0?vermilion:pearl,.13,80,h*sign*.31,a+phi);
  }
  mark(origin,b,6.7,1.8,k%2?vermilion:pearl,2);
  if(k%3===2){
   const v=wave(origin,1.15);
   for(let j=0;j<10;j++){
    const a=j*TAU/10+k*.5;
    for(let m=0;m<14;m++){
     const q=a+.065*m;
     shot(v,.057*m*cos(q),.057*m*sin(q),1.2-.018*m,jewels[j%7],.132,m===13?1:0,-.24);
    }
   }
  }
  return k%3===2?2.3:1.58;
 }
 // 弾幕工房で描いた形。矢を順に放つ。
 function own(k){
  const {steps}=game.own,s=steps[k%steps.length],lead=s.aim===1||s.aim===2&&k%2?1.4:0;
  const w=wave(origin,lead,[5.2,5.9,4.6][s.change]);
  w.speed*=paceOf(s);
  if(s.change)Object.assign(w,{own:s,lead:lead/2,phase:0});
  for(const d of danmakuShots(s,k))shot(w,d.x,d.y,d.z,d.c,d.r,d.icon,d.spin,d.angle);
  return gapOf(s);
 }
 // 工房の「途中で」。止まる、狙い直して再加速する、はじける。変わる瞬間に一度ずつ通る。
 function change(w,age){
  const s=w.own,still=holding(s,age),from=w.speed*bendAt/paceOf(s);
  if(w.phase===0&&age>=bendAt/paceOf(s)){
   w.phase=1;
   if(s.change===1)for(const d of w.dots){d.hue=d.c;d.c=chill(d.c)}
   else{
    w.from=from;game.sound('launch',beat%7);
    w.dots=w.dots.flatMap((d,i)=>{
     if(d.spent||!d.old)return [];
     if(i%4===0)burst(d.old,d.c,.5,5);
     return shards(i).map(kick=>({...d,kick,r:d.r*.86,near:false,old:[...d.old]}));
    });
   }
  }
  if(w.phase===1&&s.change===1&&!still){
   w.phase=2;w.from=from;game.sound('launch',beat%7);
   for(const d of w.dots)d.c=d.hue;
   // 隊列の中心が、再加速した瞬間の自機へ届くようにずらす。そのあとは追わない。
   const range=length3(add(position(),w.source,-1)),goal=mul(aim(w.source,w.lead).a,range),along=scalar(goal,w.a);
   if(along>from+2){
    const side=add(goal,w.a,-along),size=length3(side);
    w.shift=mul(side,min(1/(along-from),.6/max(.001,size)));
   }
  }
  return reach(s,age)/paceOf(s);
 }
 const score={own,butterfly,wings,redWhite,duality:k=>launch(k,false),fans,constellation,needles,dream:k=>launch(k,true),mirror};
 function cast(id,age,progress){
  if(age<next)return;
  late=progress>.51;
  const interval=score[id](beat++);
  next+=interval*(late?.94:1);
  game.sound('cast',beat);
 }
 function counter(){
  const w=wave(origin,0,4.95);
  for(let h=-1;h<=1;h++)streak(w,9,.12,.25,.14*h,h===0?ivory:rose,1.13+h*.06,.123,0);
 }
 let pilot,previous;
 function danger(p,q,r,d,large=false){
  const dx=p[0]-pilot[0],dy=p[1]-pilot[1],dz=p[2]-pilot[2];
  if(dx*dx+dy*dy+dz*dz>42)return false;
  const gap=q?closest(add(q,previous,-1),[dx,dy,dz]):hypot(dx,dy,dz);
  if(t-game.lastHurt<game.guard)return gap<1.21+r;
  if(gap<r+.065){
   game.hurt(q?add(p,q,-1):null);return true;
  }
  if(!d.near&&gap<(large?1.16:.74)){
   d.near=true;game.graze();
  }
  return false;
 }
 function step(before,now,dt){
  pilot=now;previous=before;flash=max(0,flash-dt*1.75);
  updateSuns(dt);
  const power=beam?beamPower():0;
  for(let i=waves.length-1;i>=0;i--){
   const w=waves[i],{source,u,v,a}=w,age=t-w.start;
   if(age>w.life){waves.splice(i,1);continue}
   const pause=w.lock?min(w.lock,max(0,age-.63)):0;
   const f=w.own?change(w,age):age-pause,r=w.speed*f,past=w.from?max(0,r-w.from):0;
   w.fade=smooth(0,.24,age)*smooth(w.life,w.life-.96,age);
   for(const d of w.dots){
    if(d.spent)continue;
    const angle=d.spin*f,co=cos(angle),si=sin(angle);
    let h=(d.x*co-d.y*si)*r,k=(d.x*si+d.y*co)*r,l=d.z*r;
    if(d.kick){h+=d.kick[0]*past;k+=d.kick[1]*past;l+=d.kick[2]*past}
    let x=source[0]+u[0]*h+v[0]*k+a[0]*l,y=source[1]+u[1]*h+v[1]*k+a[1]*l,z=source[2]+u[2]*h+v[2]*k+a[2]*l;
    if(w.shift){x+=w.shift[0]*past;y+=w.shift[1]*past;z+=w.shift[2]*past}
    d.spinAngle=angle+d.angle;
    if(y<lake-.12){d.old=null;continue}
    if(power>.24&&inBeam(x,y,z,power)){d.spent=true;continue}
    const dx=abs(x-now[0]),dy=abs(y-now[1]),dz=abs(z-now[2]);
    if(dx<6.5&&dy<6.5&&dz<6.5&&age>.22&&w.fade>.33&&danger([x,y,z],d.old,d.r,d)){
     d.spent=true;continue;
    }
    if(!d.old)d.old=[x,y,z];else{d.old[0]=x;d.old[1]=y;d.old[2]=z}
   }
  }
  for(const list of [ashes,marks])for(let i=list.length-1;i>=0;i--)if(t-list[i].start>list[i].life)list.splice(i,1);
 }
 function drawShots(){
  for(const w of waves){
   const {source,u,v,fade}=w,age=t-w.start;
   const reveal=.6+.4*smooth(.16,1.25,age);
   const ux=scalar(u,right),uy=scalar(u,up),vx=scalar(v,right),vy=scalar(v,up);
   for(const d of w.dots){
    if(d.spent||!d.old)continue;
    const [x,y,z]=d.old;
    if(!project(x,y,z,mote))continue;
    const dist=(x-pilot[0])**2+(y-pilot[1])**2+(z-pilot[2])**2;
    const near=smooth(20,0,dist);
    const card=d.icon===80;
    const size=clamp(mote.k*d.r*(card?reveal:1),card?1.16:.94,card?10:14);
    let icon=d.icon;
    if(icon>1){
     const ca=cos(d.spinAngle),sa=sin(d.spinAngle);
     icon+=Math.atan2(ux*ca+vx*sa,uy*ca+vy*sa);
    }
    const bright=card?(d.c===pearl?.6:.89):.79;
    const light=fade*(bright+near*.23);
    dot(mote.x,mote.y,size,d.c,light,icon);
    if(near)dot(mote.x,mote.y,size*1.57,d.c,.18*near);
    if(project(x+(source[0]-x)*.032,y+(source[1]-y)*.032,z+(source[2]-z)*.032,trail))
     ray(mote.x,mote.y,trail.x,trail.y,d.c,light*(card?.26:.47));
    if(mote.k>player.k&&hypot(mote.x-player.x,mote.y-player.y)<55)over.push([mote.x,mote.y,size,d.c,fade]);
   }
  }
  for(const s of suns){
   const age=t-s.start;
   // Use the foreground pass so the beam's white core can't wash out a parry.
   if(s.deflected){
    for(const h of s.hist){
     const fade=smooth(.21,0,t-h.t);
     if(fade&&project(...h.pos,trail))over.push([trail.x,trail.y,5*fade,s.c,.65*fade]);
    }
    if(project(...s.pos,mote))over.push([mote.x,mote.y,clamp(mote.k*.36,7,15),s.c,1]);
    continue;
   }
   for(let j=0;j<s.hist.length;j++){
    const h=s.hist[j],k=j/s.hist.length;
    if(j<s.hist.length-2)light3(h.pos,.158*k,s.c,.113*k);
    if(j&&project(...h.pos,mote)&&project(...s.hist[j-1].pos,trail))ray(mote.x,mote.y,trail.x,trail.y,s.c,k);
   }
   if(!project(...s.pos,mote))continue;
   const size=clamp(mote.k*.23,2.7,16)*smooth(0,.38,age);
   dot(mote.x,mote.y,size*2.74,s.c,.12);
   dot(mote.x,mote.y,size*(s.rainbow?1.48:1),s.c,s.rainbow?.86:.96,s.rainbow?120:100+(age*2.6)%TAU);
   for(let j=0;j<12;j++){
    const a=j*TAU/12+t*2,r=size*(3.1+1.75*smooth(s.wait,s.wait-.58,age));
    dot(mote.x+r*cos(a),mote.y+r*sin(a),size*(j%3?.114:.225),j%3?s.c:ivory,.78,j%3?0:1);
   }
  }
  for(const v of marks){
   const age=(t-v.start)/v.life,r=v.size*(.5+smooth(0,.92,age)),f=smooth(1,.48,age);
   if(v.icon===1)light3(v.pos,.246,v.c,f,100+age*3);
   const n=v.icon===2?64:24;
   for(let j=0;j<n;j++){
    const a=j*TAU/n+age*.82;
    const h=v.icon===2?r/max(abs(cos(a)),abs(sin(a))):r;
    light3(world(v.pos,v,h*cos(a),h*sin(a),0),j%8?.055:.113,j%8?v.c:ivory,.83*f,j%8?0:1);
   }
  }
  for(const s of ashes){
   const f=(t-s.start)/s.life,q=1-(1-f)**3;
   const p=add(s.pos,s.d,q);
   if(project(...p,mote)){
    const r=clamp(s.size*mote.k,.8,5.4);
    star(mote.x,mote.y,r,s.c,.95*(1-f*f));
    const tail=s.shards?max(0,q-.38*(1-f)):q-.17*(1-f);
    if(project(...add(s.pos,s.d,tail),trail)){
     ray(mote.x,mote.y,trail.x,trail.y,s.c,.82*(1-f));
     if(s.shards)over.push([mote.x,mote.y,(r+1)*(1-f),s.c,1-f*f,trail.x,trail.y]);
    }
   }
  }
 }
 return {cast,sweep,charge:age=>smooth(.47,.02,next-age)*.8,step,drawShots,roadShot,clear,reset,burst,counter,waves,suns,get flash(){return flash}};
}

