// Pixel-scale interpretation of the supplied にがもん式霊夢. Local Y runs from bow to boots.
function makeShrinePixel(gl,program){
 const paint=program(`
  layout(location=0) in vec3 p;
  layout(location=1) in vec3 color;
  uniform mat3 view;
  out vec3 tint;
  void main(){
   vec3 q=view*vec3(p.x,27.-p.y,p.z);
   gl_Position=vec4(q.xy/32.,-q.z/54.,1.);
   tint=color;
  }`,`
  in vec3 tint;
  out vec4 result;
  uniform float flash;
  void main(){result=vec4(tint+vec3(.28,.19,.06)*flash,1.);}
 `);
 const view=gl.getUniformLocation(paint,'view'),flash=gl.getUniformLocation(paint,'flash');
 const vao=gl.createVertexArray(),buffer=gl.createBuffer(),data=new Float32Array(6*32000);
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 gl.bindVertexArray(null);
 let n=0;
 const red=0xe62844,scarlet=0xff4851,wine=0x8c193a,pink=0xff9187,cream=0xfff5de,
  white=0xfffaff,silk=0xe1daef,shadow=0x997fa6,hair=0x42243a,dark=0x2a172e,
  shine=0x925369,skin=0xffd7ae,gold=0xffca34;
 function vertex(p,c,k){
  data[n++]=p[0];data[n++]=p[1];data[n++]=p[2];
  data[n++]=(c>>16)*k/255;data[n++]=((c>>8)&255)*k/255;data[n++]=(c&255)*k/255;
 }
 function quad(a,b,c,d,color,k=1){
  vertex(a,color,k);vertex(b,color,k);vertex(c,color,k);
  vertex(c,color,k);vertex(d,color,k);vertex(a,color,k);
 }
 // Elliptic cross sections joined by colored bands. Caps have a zero radius.
 function bands(rows,count=12){
  let last;
  for(const [x,y,z,w,h,color] of rows){
   const ring=[];
   for(let i=0;i<count;i++){
    const a=TAU*i/count;
    ring.push([x+sin(a)*w,y,z+cos(a)*h]);
   }
   if(last)for(let i=0;i<count;i++){
    const j=(i+1)%count,light=cos(TAU*(i+.5)/count+.55);
    quad(last[i],last[j],ring[j],ring[i],color,light<-.32?.69:light<.36?.88:1);
   }
   last=ring;
  }
 }
 function oval(x,y,z,w,h,d,c){
  bands([[x,y-h,z,0,0],[x,y-h*.64,z,w*.81,d*.81,c],[x,y,z,w,d,c],
         [x,y+h*.65,z,w*.8,d*.8,c],[x,y+h,z,0,0,c]],10);
 }
 function rotate(start,x,y,z,roll,pitch,yaw){
  const cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
  for(let i=start;i<n;i+=6){
   const a=data[i]-x,b=data[i+1]-y,c=data[i+2]-z;
   const u=a*cy+c*sy,v=c*cy-a*sy,h=b*cp-v*sp;
   data[i]=x+u*cr-h*sr;data[i+1]=y+u*sr+h*cr;data[i+2]=z+b*sp+v*cp;
  }
 }
 function head(wave,wind,run,guard){
  const start=n;
  // Face, round hair cap, then separate pointed locks framing the eyes.
  // Fuller cheeks, with a curved taper and a narrow shadow under the chin.
  bands([[0,6,1,0,0],[0,10,1,6.7,6,skin],[0,14,1,7.8,7.2,skin],
   [0,16,1.2,7.55,7.05,skin],[0,17.6,1.45,6.8,6.54,skin],
   [0,18.95,1.8,5.45,5.87,skin],[0,19.87,2.1,3.56,4.78,skin],
   [0,20.45,2.4,1.9,3.92,0xf6a181],[0,21.1,2.4,0,0,0x813749]],24);
  bands([[0,4.3,-.6,0,0],[0,4.9,-.6,3.6,3.5,hair],[0,6.2,-.6,6.35,6,hair],
   [0,8.5,-.6,8.44,7.8,0x58304a],[0,11,-.6,9.5,8.4,hair],[0,14,-1,9.7,8.1,hair],
   [0,17,-1.6,8.85,7,dark],[0,19.3,-2,6.75,5.4,dark],[0,20,-2,0,0,dark]],24);
  // Each eye is built into the curved face so the far eye disappears on a turn.
  for(const s of [-1,1]){
   const x=s*3.05;
   oval(x,15.76,7.7,1.62,2.32,1.12,dark);
   oval(x,16.82,8.36,1.01,.93,.51,0xa5344c);
   oval(x-.45,14.98,8.65,.59,.65,.37,white);
   oval(s*5.06,17.66,5.9,1.08,.47,.52,pink);
   oval(s*4.02,14.2,7.38,1.29,.52,.54,dark);
   const sway=wind*1.4+.55*wave;
   bands([[s*5,8,3,0,0],[s*7.25,12,4,1.75,2.35,hair],[s*7.95,15,4.15,1.57,1.68,hair],
    [s*7.45,18.8,4.35,1.16,1.45,dark],[s*7.28,19.6,4.35,1.42,1.58,cream],
    [s*7.4,21.4,4.36,1.65,1.72,red],[s*7.6,22.2,4.3,1.62,1.72,white],
    [s*8.1+sway*.46,23.8,4.6,1.36,1.54,hair],
    [s*9.6+sway,26,4.3-run*2,0,0,dark]],8);
  }
  oval(0,18.98,7.62,.79,.31,.36,wine);
  for(const [x,z,tip,dx] of [[-5.2,5.3,15,-1],[-2.8,6.6,13.35,-1.9],[0,7.45,14.6,-1],[2.5,6.9,13.05,1],[5.3,5.3,15.2,1.45]]){
   const y=8.7+.075*x*x;
   bands([[x*.68,6.1,z-3,0,0],[x,y,z-.23,2.52,1.62,hair],[x,y+.7,z,2.22,1.62,shine],
    [x,y+1.85,z+.22,2.14,1.4,hair],[x+dx,tip,z+.98,0,0,dark]],8);
  }
  // The red bow has folded lobes, pale picot edging, and two free tails.
  for(const s of [-1,1]){
   const base=n;
   for(const [f,g,c] of [[0,.58,red],[.58,.8,scarlet],[.8,.89,cream],[.89,1,red]]){
    function bowPoint(q,h,z){
     return [s*(1+12*q),6.2-1.4*q+h*(1.3+q*3.55),-4+q*2+z*(1+q)];
    }
    for(const z of [-1,1])for(const h of [-1,1]){
     quad(bowPoint(f,h,0),bowPoint(g,h,0),bowPoint(g,0,z),bowPoint(f,0,z),c,h===1?.74:1);
    }
   }
   quad([s*13,.0,-2],[s*13,4.8,0],[s*13,9.7,-2],[s*13,4.8,-4],wine);
   rotate(base,s*2,6,-4,s*.065*wave+wind*.12,.09*wave,s*.07*wave);
   const tip=s*(14+1.4*wave)-wind*4;
   bands([[s*4,7,-4,0,0],[s*8,11,-6,1.8,.9,red],[s*12,14,-7,2.4,1,red],
    [tip,17+wave*s,-8-run*5,2.5,.8,scarlet],[tip,18+wave*s,-8-run*5,2.3,.74,cream],
    [tip+s,19+wave*s,-8-run*5,0,0,wine]],8);
  }
  oval(0,5.85,-3.6,3.25,2.7,3.1,red);
  rotate(start,0,19,0,-.055*wave-.14*look,.16*run-.19*guard+.07*wave,look);
 }
 function skirt(wave,wind,run){
  let last;
  for(const [y,r,c] of [[28,4.3,red],[32,7,red],[37,12,red],[39,13,red],[40,13.45,cream],
                           [41,14,wine],[42,13.8,white],[43,13.4,silk],[42,0,shadow]]){
   const ring=[],f=(y-28)/15;
   for(let i=0;i<48;i++){
    const a=i*TAU/48,pleat=cos(a*12);
    const width=r*(1+.065*f*pleat);
    const hem=f*f*(1.03*sin(3*a+t*4)+.48*pleat+1.75*wind*sin(a)+run*2*cos(a));
    ring.push([width*sin(a)-wind*4*f*f,y+hem,cos(a)*width*.82-run*4*f*f]);
   }
   if(last)for(let i=0;i<48;i++){
    const j=(i+1)%48,angle=(i+.5)*TAU/48;
    const shade=cos(angle+.52)+.49*sin(12*angle);
    const dye=c===red?(shade<-.6?wine:shade<.25?0xc52042:shade>.98?scarlet:red):c;
    quad(last[i],last[j],ring[j],ring[i],dye,shade<-.28?.82:1);
   }
   last=ring;
  }
 }
 function sleeve(s,wave,run,cast,reach,guard){
  const start=n;
  const reachOut=s*leg.sign>0?reach:0;
  // Bell sleeves have a hanging lower edge independent of the hand.
  const x=s*(19.2-guard*7-run*2),y=30+wave*1.7-cast*12-reachOut*10-guard*6-s*lean*3;
  const z=3+guard*11+reachOut*11-run*7;
  let last;
  for(const [k,r,c] of [[0,1.9,skin],[.17,1.4,skin],[.21,2.22,red],[.67,4.3,white],
      [.76,4.86,red],[.88,5.5,silk],[.95,5.9,red],[1,6,white],[1,0,shadow]]){
   const ring=[];
   for(let i=0;i<12;i++){
    const a=i*TAU/12,down=(sin(a)+1)*.5;
    ring.push([s*4.6*(1-k)+x*k-sleeveLag*2*k*down,23.5+(y-23.5)*k+r*(.6+sin(a)),
      z*k+r*cos(a)*.64-down*run*3*k]);
   }
   if(last)for(let i=0;i<12;i++){
    const j=(i+1)%12;
    quad(last[i],last[j],ring[j],ring[i],c,sin((i+.5)*TAU/12)>.38?.78:1);
   }
   last=ring;
  }
  oval(x+s*1.12,y+.25,z+1,1.7,1.38,1.66,skin);
  rotate(start,s*4,23,0,s*.05*wave,-.11*sleeveLag,0);
 }
 return function draw(){
  n=0;
  const age=t-turnAt,wave=sin(t*3.18),cast=gathering(),guard=brace;
  const reach=smooth(0,.23,age)*smooth(.82,.33,age);
  const speed=length3(enemyVelocity),run=smooth(2,31,speed);
  const forward=clamp((enemyVelocity[0]*sin(heading)+enemyVelocity[2]*cos(heading))/29,-1,1);
  const slide=clamp((enemyVelocity[0]*cos(heading)-enemyVelocity[2]*sin(heading))/24,-1,1);
  for(const s of [-1,1]){
   const tuck=(s>0?.24:.79)+.1*sin(t*3+s)+.24*run;
   const x=s*(3.1+guard*1.5)-sleeveLag*3;
   const ankle=53-tuck*5,z=-tuck*6-forward*6+guard*s*4;
   bands([[s*3.2,35,1,2,2],[s*3.1,42,1+2*tuck,2,2,skin],
    [x,ankle-3,z+1,1.46,1.53,skin],[x,ankle-2,z,1.72,1.64,white],[x,ankle,z,1.6,1.6,silk]],10);
   oval(x,ankle+1,z+1,1.98,1.82,3,dark);
   oval(x,ankle+.55,z+2.6,1.55,.64,1.36,0x854052);
   sleeve(s,wave,run,cast,reach,guard);
   for(let i=0;i<3;i++){
    const dx=s*(2+i*2.55),tip=dx*1.6-ribbonLag*6+wave;
    bands([[dx,12,-3,2.6,2],[dx,18,-5,3.4,2.85,hair],[dx*1.28,24,-6-run*3,3.23,2,dark],
      [tip,32-1.6*i+wave*s,-8-run*7,0,0,hair]],8);
   }
  }
  bands([[0,19,0,2.2,2],[0,22,0,5.6,3.2,white],[0,25,0,5.3,4.1,red],
    [0,28,0,4,3.4,red],[0,29,0,4.7,3.5,wine],[0,30,0,5.1,3.9,cream]]);
  skirt(wave,ribbonLag,forward);
  for(const s of [-1,1])quad([0,22,4],[s*4,21,3.5],[s*4.8,24,3.5],[s*.3,23,4.6],white);
  quad([0,21.7,4.9],[1.6,23.6,5],[.5,27.3,5.1],[-1.4,25,5],gold);
  head(wave,ribbonLag,forward,guard);
  rotate(0,0,27,0,.34*slide+.042*wave+.07*look,-.54*forward+.27*guard+.06*wave,heading);
  gl.useProgram(paint);gl.bindVertexArray(vao);
  gl.uniformMatrix3fv(view,false,[right[0],up[0],back[0],right[1],up[1],back[1],right[2],up[2],back[2]]);
  gl.uniform1f(flash,smooth(.095,0,t-lastImpact));
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW,0,n);
  gl.drawArrays(gl.TRIANGLES,0,n/6);
  gl.bindVertexArray(null);
 };
}

function shrineTile(gl,program){
 // Render the animated mesh at 4x and resolve coverage before reducing the palette.
 const frame=gl.createFramebuffer(),sprite=gl.createTexture(),depth=gl.createRenderbuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
 gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,sprite);
 gl.texStorage2D(gl.TEXTURE_2D,3,gl.RGBA8,256,256);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,sprite,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,256,256);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
 const print=program(`
  uniform vec3 tile;
  
  out vec2 uv;
  void main(){
   uv=vec2(gl_VertexID&1,gl_VertexID>>1);
   vec2 q=(uv-.5)*tile.z;
   gl_Position=vec4((tile.xy+q)/vec2(480.,270.)-1.,0.,1.);
  }`,`
  uniform sampler2D cells;
  uniform vec4 tone;
  in vec2 uv;
  out vec4 result;
  vec4 cell(vec2 step){return textureLod(cells,uv+step/64.,2.);}
  void main(){
   vec4 c=cell(vec2(0));
   float edge=max(max(cell(vec2(1,0)).a,cell(vec2(-1,0)).a),
                  max(cell(vec2(0,1)).a,cell(vec2(0,-1)).a));
   float coverage=smoothstep(.14,.68,max(edge,c.a));
   if(coverage<.01)discard;
   vec3 rgb=floor(c.rgb/max(c.a,.01)*12.+.5)/12.;
   rgb=mix(vec3(.16,.075,.18),rgb,smoothstep(.24,.74,c.a));
   rgb=mix(vec3(dot(rgb,vec3(.213,.715,.072))),rgb,tone.x)*tone.y;
   rgb=clamp((rgb-.5)*tone.z+.5,0.,1.);
   result=vec4(mix(rgb,1.-rgb,tone.w),coverage);
  }`);
 const tile=gl.getUniformLocation(print,'tile'),tone=gl.getUniformLocation(print,'tone');
 gl.useProgram(print);gl.uniform1i(gl.getUniformLocation(print,'cells'),5);
 const pixelRig=makeShrinePixel(gl,program);
 return function drawTile(){
  if(!project(...origin,boss))return;
  const height=shrineHeight(boss.k);
   gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,256,256);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
   pixelRig();
   gl.disable(gl.DEPTH_TEST);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);
   gl.activeTexture(gl.TEXTURE5);gl.generateMipmap(gl.TEXTURE_2D);
   gl.useProgram(print);
   const lift=height*(.026*sin(3.18*t)+.036*gathering());
   gl.uniform3f(tile,boss.x,H-boss.y+lift,height*64/55);
   gl.uniform4fv(tone,(stage?.flare||calm).tone);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);
 }
}
