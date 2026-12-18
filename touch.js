// スマホ横持ち用の操作。公開版だけのファイルで、sync.mjs では上書きされない。
if(mobile){
 document.body.insertAdjacentHTML('beforeend',`<style>
html,body{touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#pad,#turn{display:none}
body:not(.lab):has(#cover[hidden]):not(:has(#hud[data-speaker])) #pad{display:block}
#stick,#pad button{position:fixed;touch-action:none;border-radius:50%;padding:0;border:1.5px solid #ffffff4d;background:#ffffff0f;color:#ffffff80;
 font:500 12px/1.3 "Yu Gothic UI","Hiragino Sans",sans-serif;text-shadow:0 0 4px #000a;box-shadow:0 0 5px #0003,inset 0 0 5px #0003}
#pad button.on{background:#ffffff2e;border-color:#ffffff8c;color:#ffffffc7}
#stick{--size:clamp(116px,36vmin,180px);width:var(--size);height:var(--size);left:max(22px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom))}
#stick span{position:absolute;inset:7px auto auto 0;width:100%;text-align:center;pointer-events:none}
#stick span+span{inset:auto auto 7px 0}
#knob{position:absolute;inset:29%;border-radius:50%;border:1.5px solid #ffffff59;background:#ffffff1f;pointer-events:none}
#pad button{--size:clamp(70px,21vmin,104px);width:var(--size);height:var(--size)}
#pad #fire{right:max(22px,env(safe-area-inset-right));bottom:max(22px,env(safe-area-inset-bottom))}
#pad #spark{right:calc(max(22px,env(safe-area-inset-right)) + var(--size)*1.02);bottom:calc(max(22px,env(safe-area-inset-bottom)) + var(--size)*.62)}
/* 親指で隠れる情報を上へ移す */
#hp{top:17%;bottom:auto!important}
#navInfo{top:17%;bottom:auto!important}
#pace2,#startMenu button:not(#lab) small{display:none}
#guide{font-size:1.6cqw!important}
#night #pause::after{content:"";position:absolute;inset:-14px}
@media(orientation:portrait){
 #turn{display:grid;place-content:center;position:fixed;inset:0;z-index:9;background:#020310;color:#ffdda2;text-align:center;font-size:17px;line-height:2;letter-spacing:.08em}
}
</style>
<div id="pad"><div id="stick"><span>上昇</span><span>後退</span><i id="knob"></i></div>
<button id="spark" type="button">マスパ</button><button id="fire" type="button">射撃</button></div>
<div id="turn">スマホを横向きにしてください</div>`);

 const stick=$('stick'),knob=$('knob'),fire=$('fire'),spark=$('spark');
 // スティックの向きと、押したことにするキー。下降は画面のドラッグでできる。
 const ways=[[1,0,'KeyD'],[-1,0,'KeyA'],[0,-1,'ArrowUp'],[0,1,'KeyS']];
 const tilt=(x,y)=>{
  const r=Math.hypot(x,y),k=r>1?1/r:1;
  for(const [dx,dy,code] of ways)r>.24&&(x*dx+y*dy)/r>.38?keys.add(code):keys.delete(code);
  knob.style.transform=r?`translate(${x*k*70}%,${y*k*70}%)`:'';
 };
 const grab=(node,down,up)=>{
  node.onpointerdown=e=>{node.setPointerCapture(e.pointerId);node.classList.add('on');down(e)};
  node.onpointerup=()=>up(true);
  node.onlostpointercapture=()=>{node.classList.remove('on');up(false)};
 };
 const follow=e=>{
  const b=stick.getBoundingClientRect(),r=b.width/2;
  tilt((e.clientX-b.left-r)/r,(e.clientY-b.top-r)/r);
 };
 grab(stick,follow,()=>tilt(0,0));
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))follow(e)};
 grab(fire,()=>{keys.add('PointerStar');if(!frozen)laserTap=true},()=>keys.delete('PointerStar'));
 // 短く押すとすぐ発射、長押しで溜めて離すと発射。
 grab(spark,()=>{if(stage?.playing&&stage.canFire)beginCast('touch')},released=>{
  if(released&&stage?.playing)releaseCast('touch');
  else if(hold?.source==='touch')hold=null;
 });
 document.addEventListener('contextmenu',e=>e.preventDefault());

 matchMedia('(orientation:portrait)').addEventListener('change',e=>{if(e.matches&&stage?.playing)$('pause').click()});
 // 操作ボタンは main の外にあるので、ページ全体を全画面にする。iPhone の Safari は全画面に対応していない。
 $('full').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch{}
 };
}
