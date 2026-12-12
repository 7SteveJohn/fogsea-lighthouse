import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
function boot(search){
 const listeners={},elements={},paint=[],gradient={addColorStop(){}};let frame,now=1000;
 const context=new Proxy({},{get(_,k){if(k==='measureText')return s=>({width:String(s).length*7});if(k==='createLinearGradient')return ()=>gradient;if(k==='fillText')return s=>paint.push(s);return ()=>{};},set(){return true;}});
 const canvas={getContext:()=>context,focus(){},style:{},addEventListener:(k,fn)=>listeners[k]=fn,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:800})};
 const sandbox={console,URL,URLSearchParams,Uint32Array,performance:{now:()=>now},location:{search,href:'file:///game/index.html'+search},history:{replaceState(){}},crypto:{getRandomValues(a){a[0]=98765;}},requestAnimationFrame:fn=>frame=fn,addEventListener:(k,fn)=>listeners[k]=fn,document:{hidden:false,addEventListener(){},getElementById:id=>id==='game'?canvas:(elements[id]??={})}};
 Object.defineProperty(sandbox,'localStorage',{get(){throw new Error('Storage blocked on file origin');}});
 vm.createContext(sandbox);for(let name of ['logic','shots','render','play'])vm.runInContext(readFileSync(new URL(`../game/src/${name}.js`,import.meta.url),'utf8'),sandbox,{filename:name+'.js'});
 return {sandbox,listeners,elements,paint,advance(ms=16){now+=ms;frame(now);}};
}
test('offline browser runtime tolerates blocked storage, renders every shot and resumes keyboard play',()=>{
 for(let shot of ['start','cover','sprint','win']){
  const b=boot('?shot='+shot);b.advance();assert.equal(b.sandbox.__shotReady,true);const s=b.sandbox.FogseaGame.state,elapsed=s.elapsed;b.advance(2000);assert.equal(s.elapsed,elapsed);assert.ok(b.paint.includes('FOGSEA LIGHTHOUSE'));
  if(shot==='start'){const m=b.sandbox.FogseaGame.maze,L=b.sandbox.FogseaLogic,p=L.route(m,s,m.cores[0])[0],key=p.x>s.x?'ArrowRight':p.x<s.x?'ArrowLeft':p.y>s.y?'ArrowDown':'ArrowUp';b.listeners.keydown({key,preventDefault(){},repeat:false});assert.equal(s.steps,5);b.advance(32);assert.ok(s.elapsed>elapsed);}
  b.elements.same.onclick();assert.equal(b.sandbox.FogseaGame.state.steps,0);assert.equal(b.sandbox.FogseaGame.seed,378);b.elements.new.onclick();assert.equal(b.sandbox.FogseaGame.seed,98765);
 }
});
