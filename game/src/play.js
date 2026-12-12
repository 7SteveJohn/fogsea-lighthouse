/* Input, clock and persistence. Classic local scripts keep file:// play usable. */
(function(root){
'use strict';
const L=root.FogseaLogic,R=root.FogseaRender,canvas=document.getElementById('game'),params=new URLSearchParams(location.search);
const requestedSeed=params.get('seed');
let seed=requestedSeed!==null&&Number.isFinite(Number(requestedSeed))?Number(requestedSeed)>>>0:378;
let maze,state,best=null,frozen=false,last=performance.now(),held=new Map(),nextMove=0,messageUntil=0,lastDirection=null;
try{const value=localStorage.getItem('fogsea.best');if(value!==null&&Number.isFinite(+value)&&+value>=0&&+value<90)best=+value;}catch{}
const view={seed,best,px:1,py:1,hover:null,bump:0,message:''};
function newSeed(){const values=new Uint32Array(1);try{crypto.getRandomValues(values);return values[0]===seed?(seed+1)>>>0:values[0];}catch{return (Date.now()^Math.floor(Math.random()*0xffffffff))>>>0;}}
function restart(s){seed=s>>>0;maze=L.generate(seed);state=L.createState(maze);frozen=false;held.clear();lastDirection=null;view.seed=seed;view.px=state.x;view.py=state.y;view.message='寻回三枚灯芯，然后向金色灯塔前进。';messageUntil=performance.now()+5500;view.best=best;last=performance.now();const url=new URL(location.href);url.searchParams.delete('shot');url.searchParams.set('seed',seed);try{history.replaceState(null,'',url);}catch{}canvas.focus();}
function finish(){if(state.status==='won'){if(best===null||state.elapsed<best){best=state.elapsed;try{localStorage.setItem('fogsea.best',String(best));}catch{}}view.best=best;}document.getElementById('a11y').textContent=state.status==='won'?'灯塔已点亮. The lighthouse is lit.':'Time is up. Retry the same chart or start a new sea.';}
function movement(dx,dy){const previous=state.cores.size;if(!L.move(maze,state,dx,dy)){view.bump=1;return false;}lastDirection=[dx,dy];if(state.cores.size>previous){view.message=state.cores.size===3?'三枚灯芯已集齐 · THE BEACON IS READY':`灯芯已寻回 · LAMP-CORE ${state.cores.size} / 3`;messageUntil=performance.now()+2400;document.getElementById('a11y').textContent=view.message;}if(state.x===maze.exit.x&&state.y===maze.exit.y&&state.cores.size<3){view.message='灯塔需要三枚灯芯 · FIND ALL THREE CORES';messageUntil=performance.now()+2200;}if(state.status!=='playing')finish();return true;}
const keys={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]};
addEventListener('keydown',e=>{if(!keys[e.key])return;e.preventDefault();if(e.repeat)return;if(frozen){frozen=false;last=performance.now();}held.set(e.key,keys[e.key]);movement(...keys[e.key]);nextMove=performance.now()+155;});
addEventListener('keyup',e=>held.delete(e.key));addEventListener('blur',()=>held.clear());document.addEventListener('visibilitychange',()=>{held.clear();last=performance.now();});
function mouse(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*800/r.height};}
canvas.addEventListener('pointermove',e=>{view.hover=mouse(e);canvas.style.cursor=R.buttons().some(b=>view.hover.x>=b.x&&view.hover.x<=b.x+b.w&&view.hover.y>=b.y&&view.hover.y<=b.y+b.h)?'pointer':'crosshair';});canvas.addEventListener('pointerleave',()=>view.hover=null);
canvas.addEventListener('pointerdown',e=>{const p=mouse(e);for(let b of R.buttons())if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){restart(b.action==='new'?newSeed():seed);break;}canvas.focus();});document.getElementById('same').onclick=()=>restart(seed);document.getElementById('new').onclick=()=>restart(newSeed());
maze=L.generate(seed);state=L.createState(maze);const shot=params.get('shot');if(root.FogseaShots&&root.FogseaShots.has(shot)){seed=root.FogseaShots.seed;maze=L.generate(seed);state=root.FogseaShots.create(shot,maze);frozen=true;view.seed=seed;view.best=shot==='win'?state.elapsed:null;}else{view.message='三枚灯芯，一座灯塔。WASD / 方向键开始航行。';messageUntil=last+5500;}
view.px=state.x;view.py=state.y;
function frame(now){const dt=Math.min(.25,(now-last)/1000);last=now;if(!frozen&&!document.hidden){const old=state.status;L.tick(state,dt);if(old!==state.status)finish();if(held.size&&now>=nextMove){const desired=Array.from(held.values()).at(-1);if(!movement(...desired)&&lastDirection&&(desired[0]!==lastDirection[0]||desired[1]!==lastDirection[1]))movement(...lastDirection);nextMove=now+95;}}
view.px+=(state.x-view.px)*Math.min(1,dt*26);view.py+=(state.y-view.py)*Math.min(1,dt*26);view.bump=Math.max(0,view.bump-dt*5);if(now>messageUntil)view.message='';R.draw(maze,state,view,frozen?0:now/1000);root.__shotReady=true;requestAnimationFrame(frame);}
// Read-only debug access is useful to smoke-test genuine live state through CDP.
root.FogseaGame={get state(){return state;},get maze(){return maze;},get seed(){return seed;},restart};
canvas.focus();requestAnimationFrame(frame);
})(globalThis);
