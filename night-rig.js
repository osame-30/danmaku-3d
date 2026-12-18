// Lake breeze. Coordinates are in the original 1536 x 1024 illustration.
function portraitRig(hud){
 hud.style.setProperty('--illustration','url("'+nightPortraitURL+'")');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const image=new Image();
 image.src=nightPortraitURL;
 let paint;
 image.decode().then(()=>{
  const gl=$('portraitArt').getContext('webgl2',{alpha:true,antialias:true,depth:false});
  if(gl)paint=makePortraitRenderer(gl,image);
 }).catch(e=>console.warn('Static portraits:',e));
 return (time,speaker,left,right)=>{
  const moving=!!paint&&!reduce.matches;
  hud.classList.toggle('moving',moving);
  if(moving)paint(time,speaker==='魔理沙',left,right);
 };
}

function makePortraitRenderer(gl,image){
 // A second texture layer lets the hanging ornaments move over the fabric.
 const sheet=document.createElement('canvas');
 sheet.width=2176;sheet.height=2048;
 const ink=sheet.getContext('2d');
 ink.drawImage(image,0,0);
 const points=[],triangles=[];
 function mesh(x,y,width,height,layer){
  const first=points.length/3,cols=Math.ceil(width/12),rows=Math.ceil(height/12);
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const a=first+j*(cols+1)+i,b=a+cols+1;
   points.push(x+width*i/cols,y+height*j/rows,layer);
   if(i<cols&&j<rows)triangles.push(a,b,a+1,b,b+1,a+1);
  }
 }
 // Leave the portrait boundaries in the clear gutter, on opposite sides of x=776.
 mesh(0,0,775,1024,0);mesh(777,0,759,1024,0);
 function separate(layer,box,path,color){
  const shape=new Path2D(path);
  ink.save();ink.translate(0,1024);ink.clip(shape);ink.drawImage(image,0,0);ink.restore();
  ink.fillStyle=color;ink.fill(shape);
  mesh(...box,layer);
 }
 separate(1,[330,594,130,162],
  'M340 613 Q342 599 395 621 Q453 594 453 611 L452 653 Q445 669 435 663 L424 658 Q451 695 408 720 Q419 715 400 722 Q400 750 426 737 Q414 754 394 743 Q382 737 380 719 Q360 725 352 709 Q364 723 378 706 C357 701 361 673 381 661 Q355 673 350 644Z','#261d2b');
 separate(2,[1100,631,125,144],
  'M1143 651 Q1163 635 1182 652 Q1204 683 1219 747 Q1205 759 1190 760 L1186 734 L1162 747 L1163 762 Q1157 770 1110 766 Q1113 709 1143 651Z','#751926');
 separate(3,[902,677,87,196],
  'M977 703 Q961 743 938 789 Q930 811 929 836 Q938 858 949 866 L950 827 L968 791 Q975 753 977 703Z','#dfbdbe');
 const program=gl.createProgram();
 function shader(type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);
  gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s);
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 vertex;
 uniform float time,focus;
 uniform vec4 swing;
 out vec2 uv;
 out float shade,light;
 flat out int side;
 // Rotate each joint in depth about its attachment, bending more toward the tip.
 void bend(inout vec3 p,vec2 pin,float angle,float twist,float w){
  vec2 d=p.xy-pin;
  float a=angle*w,b=twist*w;
  d.x*=cos(b);
  p.z+=d.x*sin(b);
  p.xy=pin+mat2(cos(a),sin(a),-sin(a),cos(a))*d;
  light+=.16*b;
 }
 float region(vec2 center,vec2 radius){
  return 1.-smoothstep(.08,1.,length((vertex.xy-center)/radius));
 }
 void main(){
  vec3 p=vec3(vertex.xy,0.);
  int part=int(vertex.z);
  bool left=vertex.x<776.;
  side=left?0:1;
  uv=vertex.xy+vec2(0,part==0?0:1024);
  light=1.;
  float weight=left?focus:1.-focus;
  shade=.57+.43*weight;
  float phase=left?time*1.94:time*1.67+1.5;
  float breath=sin(phase)+.18*sin(2.*phase-.8);
  float hair=swing.y,cloth=swing.z,tail=swing.w;
  // Local pivots keep the face, hat brim, ribbon knots and hands stable.
  if(left){
   bend(p,vec2(218,525),.082*tail,.14*hair,region(vec2(44,679),vec2(179,201)));
   bend(p,vec2(532,332),-.060*hair,.12*tail,region(vec2(709,433),vec2(147,146)));
   bend(p,vec2(312,230),.055*cloth,.12*hair,region(vec2(30,365),vec2(255,206)));
   bend(p,vec2(360,210),.040*cloth,-.16*cloth,region(vec2(518,44),vec2(164,173)));
   bend(p,vec2(136,68),.046*tail,.08*tail,region(vec2(31,233),vec2(95,211)));
   bend(p,vec2(380,882),-.04*cloth,.08*cloth,region(vec2(139,980),vec2(210,143)));
   if(part==1)bend(p,vec2(398,630),-.135*tail,.27*cloth,smoothstep(0.,85.,length(p.xy-vec2(398,630))));
  }else{
   bend(p,vec2(1019,431),-.078*hair,.14*tail,region(vec2(833,560),vec2(186,205)));
   bend(p,vec2(1350,446),-.060*tail,-.16*hair,region(vec2(1486,659),vec2(135,235)));
   bend(p,vec2(1210,196),.052*cloth,.14*cloth,region(vec2(1005,76),vec2(196,179)));
   bend(p,vec2(1225,200),-.045*hair,-.12*cloth,region(vec2(1411,120),vec2(216,196)));
   bend(p,vec2(1007,247),.105*tail,.19*hair,region(vec2(843,330),vec2(160,121)));
   bend(p,vec2(1394,336),-.082*cloth,-.19*tail,region(vec2(1535,461),vec2(134,173)));
   bend(p,vec2(1350,724),-.087*hair,.12*cloth,region(vec2(1450,843),vec2(115,114)));
   bend(p,vec2(961,713),-.076*tail,.09*cloth,region(vec2(865,820),vec2(65,102)));
   if(part==2)bend(p,vec2(1162,648),-.083*cloth,.29*hair,smoothstep(0.,119.,p.y-645.));
   if(part==3)bend(p,vec2(975,700),-.084*tail,.24*tail,smoothstep(0.,125.,p.y-700.));
  }
  vec2 neck=left?vec2(431,537):vec2(1157,542);
  float top=1.-smoothstep(510.,858.,vertex.y);
  float nod=.008*breath+.009*swing.x+(weight-.5)*.013;
  bend(p,neck,left?nod:-nod,.036*cos(phase*.64),top);
  p.y-=(4.1*breath+1.8*swing.x)*top;
  p.z+=breath*6.*top;
  vec2 base=vec2(left?388.:1156.,1024.);
  p.xy=neck+(p.xy-neck)*(3000./(3000.-p.z));
  p.xy=base+(p.xy-base)*mix(.98,1.,weight);
  p.y+=12.*(1.-weight);
  vec2 screen=vec2(1024./.47,1024.*.5625/.47);
  p.xy+=vec2(left?screen.x*.016:screen.x*.984-1536.,screen.y-1024.);
  gl_Position=vec4(p.xy/screen*vec2(2,-2)+vec2(-1,1),0,1);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 uniform sampler2D art;
 uniform vec2 faces;
 uniform float time;
 in vec2 uv;
 in float shade,light;
 flat in int side;
 out vec4 color;
 vec4 paint(vec2 xy){return texture(art,xy/vec2(2176,2048));}
 void main(){
  vec2 p=clamp(uv,vec2(.5),vec2(1535.5,2047.5));
  vec4 c=paint(p);
  float row=faces[side];
  vec2 d=p-vec2(side==0?480.:1152.,408.);
  if(row>=0.&&length(d)<160.){
   vec4 face=paint(d+vec2(1696.+320.*float(side),160.+320.*row));
   c=mix(c,face,1.-smoothstep(123.,160.,length(d)));
  }
  // Use just the closed eyelids of the smile tile for a short blink.
  float blink=side==0?mod(time+1.38,4.07):mod(time+2.55,3.63);
  if(blink<.126&&row<2.&&!(side==0&&row==1.)){
   vec2 eyes=vec2(d.x,d.y+(side==0?.21*d.x+3.:-.21*d.x+8.));
   if(abs(eyes.x)<110.&&abs(eyes.y)<47.){
    vec4 closed=paint(d+vec2(1696.+320.*float(side),800.));
    c=mix(c,closed,1.-smoothstep(30.,47.,abs(eyes.y)));
   }
  }
  if(side==0){
   float r=length(p-vec2(618,536));
   c.rgb+=vec3(.1,.066,.022)*(.55+.45*sin(3.8*time))*(1.-smoothstep(15.,110.,r))*c.a;
  }
  c.rgb=mix(vec3(dot(c.rgb,vec3(.3,.6,.1))),c.rgb,mix(.37,1.,shade))*light*shade;
  color=c;
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
 const tex=gl.TEXTURE_2D;
 gl.bindTexture(tex,gl.createTexture());
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);
 gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.generateMipmap(tex);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const uniform=n=>gl.getUniformLocation(program,n);
 const time=uniform('time'),swing=uniform('swing'),faces=uniform('faces'),focus=uniform('focus');
 const rows={normal:-1,smirk:0,curious:0,wink:1,pout:1,laugh:2};
 // The light strands follow a gust first, then the heavier cloth and loose ends.
 const angles=new Float32Array(4),speed=new Float32Array(4),freq=[6,9,5.4,6.8];
 let last=-1,active=0;
 return (now,left,m,r)=>{
  const dt=now-last;
  if(last<0||dt<0||dt>.3){angles.fill(0);speed.fill(0);active=+left}
  else{
   const n=max(1,Math.ceil(dt*120)),step=dt/n;
   for(let j=1;j<=n;j++){
    const s=last+j*step,wind=.69*sin(2.36*s)+.28*sin(3.73*s+.7)+.23*sin(.87*s);
    active+=(+left-active)*(1-exp(-step*14));
    for(let i=0;i<4;i++){
     const target=i===0?.35*wind:i===1?wind:i===2?.62*wind+.38*angles[1]:angles[1];
     speed[i]+=step*freq[i]*(freq[i]*(target-angles[i])-1.24*speed[i]);
     angles[i]+=speed[i]*step;
    }
   }
  }
  last=now;
  gl.uniform1f(time,now);gl.uniform4fv(swing,angles);gl.uniform1f(focus,active);
  gl.uniform2f(faces,rows[m],rows[r]);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
 };
}
