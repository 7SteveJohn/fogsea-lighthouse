import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// This loads the very same classic script that index.html runs, with no copied rules.
const L = require('../game/src/logic.js');
function walk(maze,state,to){for(const p of L.route(maze,state,to))assert.equal(L.move(maze,state,p.x-state.x,p.y-state.y),true);}
test('seeded maze is stable, and every passage, exit and core is reachable for 200 seeds',()=>{
 for(let seed=1;seed<=200;seed++){
  const m=L.generate(seed),b=L.bfs(m,m.start);
  assert.deepEqual(m,L.generate(seed));assert.equal(m.cores.length,3);assert.equal(new Set(m.cores.map(c=>L.key(c.x,c.y))).size,3);
  for(let c of [...m.cores,m.exit])assert.ok(b.dist[L.key(c.x,c.y)]>=0);
  m.cells.forEach((v,i)=>{if(v)assert.ok(b.dist[i]>=0);});
 }
});
test('movement respects walls, boundaries and cardinal steps without counting collisions',()=>{
 const m=L.generate(264),s=L.createState(m),before=structuredClone(s);
 assert.equal(L.move(m,s,-1,0),false);assert.equal(L.move(m,s,0,-1),false);assert.equal(L.move(m,s,1,1),false);assert.deepEqual(s,before);
 const p=L.route(m,s,m.cores[0])[0];assert.equal(L.move(m,s,p.x-s.x,p.y-s.y),true);assert.equal(s.steps,1);
});
test('cores collect once, and exit stays locked until all three are collected',()=>{
 const m=L.generate(264),s=L.createState(m);walk(m,s,m.cores[0]);assert.equal(s.cores.size,1);walk(m,s,m.start);walk(m,s,m.cores[0]);assert.equal(s.cores.size,1);
 // A state standing next to the exit still goes through real move and collection rules.
 const exit=L.key(m.exit.x,m.exit.y),neighbor=L.DIRS.map(([dx,dy])=>({x:m.exit.x+dx,y:m.exit.y+dy})).find(p=>m.cells[L.key(p.x,p.y)]);
 const locked=L.createState(m);Object.assign(locked,neighbor);assert.ok(L.move(m,locked,m.exit.x-neighbor.x,m.exit.y-neighbor.y));assert.equal(locked.status,'playing');assert.equal(L.key(locked.x,locked.y),exit);
 const winner=L.createState(m);for(let c of m.cores)walk(m,winner,c);walk(m,winner,m.exit);assert.equal(winner.status,'won');assert.equal(winner.cores.size,3);const steps=winner.steps;assert.equal(L.move(m,winner,-1,0),false);L.tick(winner,50);assert.equal(winner.steps,steps);assert.equal(winner.elapsed,0);
});
test('90 seconds ends a run and freezes movement',()=>{const m=L.generate(1),s=L.createState(m);L.tick(s,89.9);assert.equal(s.status,'playing');L.tick(s,.2);assert.equal(s.elapsed,90);assert.equal(s.status,'lost');assert.equal(L.move(m,s,0,1),false);L.tick(s,100);assert.equal(s.elapsed,90);});
test('exploration is permanent, connected and accounts only for actual corridor cells',()=>{
 const m=L.generate(264),s=L.createState(m),initial=new Set(s.explored);walk(m,s,m.cores[0]);for(let id of initial)assert.ok(s.explored.has(id));assert.equal(L.exploredPercent(m,s),Math.floor(s.explored.size/m.cells.filter(Boolean).length*100));
 const queue=[s.explored.values().next().value],seen=new Set(queue);for(let i=0;i<queue.length;i++){const id=queue[i];assert.ok(m.cells[id]);for(let [dx,dy]of L.DIRS){const n=L.key(id%L.W+dx,Math.floor(id/L.W)+dy);if(s.explored.has(n)&&!seen.has(n)){seen.add(n);queue.push(n);}}}assert.equal(seen.size,s.explored.size);
 s.explored=new Set(m.cells.flatMap((v,i)=>v?[i]:[]));assert.equal(L.exploredPercent(m,s),100);
});
test('screenshot states replay legal connected routes and derive every requested HUD value',()=>{
 require('../game/src/shots.js');const S=globalThis.FogseaShots;
 const expected={start:[3,4,0,8,'playing'],cover:[46,68,2,61,'playing'],sprint:[72,103,3,82,'playing'],win:[78,112,3,86,'won']};
 for(const [name,want] of Object.entries(expected)){
  const m=L.generate(S.seed),s=S.create(name,m);assert.deepEqual([s.elapsed,s.steps,s.cores.size,L.exploredPercent(m,s),s.status],want);
  assert.equal(s.trail.length,s.steps+1);for(let i=1;i<s.trail.length;i++){const a=s.trail[i-1],b=s.trail[i];assert.equal(Math.abs(a.x-b.x)+Math.abs(a.y-b.y),1);assert.ok(m.cells[L.key(b.x,b.y)]);}
  const seen=new Set([L.key(m.start.x,m.start.y)]),q=[...seen];for(let i=0;i<q.length;i++)for(const [dx,dy]of L.DIRS){const at=q[i],n=L.key(at%L.W+dx,Math.floor(at/L.W)+dy);if(s.explored.has(n)&&!seen.has(n)){seen.add(n);q.push(n);}}assert.equal(seen.size,s.explored.size);
 }
});
