import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url),L=require('../game/src/logic.js');require('../game/src/shots.js');
test('all scenes render the real HUD and result card without browser-only dependencies',()=>{
 const labels=[],gradient={addColorStop(){}};
 const context=new Proxy({}, {get(_,key){if(key==='fillText')return s=>labels.push(String(s));if(key==='measureText')return s=>({width:String(s).length*7});if(key==='createLinearGradient')return ()=>gradient;return ()=>{};},set(){return true;}});
 globalThis.document={getElementById:()=>({getContext:()=>context})};require('../game/src/render.js');
 for(const shot of ['start','cover','sprint','win']){labels.length=0;const m=L.generate(FogseaShots.seed),s=FogseaShots.create(shot,m);FogseaRender.draw(m,s,{seed:FogseaShots.seed,best:shot==='win'?s.elapsed:null,px:s.x,py:s.y,bump:0,hover:null,message:''},0);assert.ok(labels.includes(FogseaRender.time(s.elapsed)));assert.ok(labels.includes(`${L.exploredPercent(m,s)}%`));assert.ok(labels.includes(`${s.cores.size} / 3`));assert.ok(FogseaRender.buttons().length>=2);if(shot==='win')assert.ok(labels.includes('THE LIGHTHOUSE IS LIT'));}
 delete globalThis.document;
});
