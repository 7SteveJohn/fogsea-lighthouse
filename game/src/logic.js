/* Pure maze rules shared by the browser game and node tests. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FogseaLogic = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const W = 27, H = 19, LIMIT = 90;
  const DIRS = [[0,-1,'up'],[1,0,'right'],[0,1,'down'],[-1,0,'left']];
  function rng(seed) { let s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const key = (x,y) => y * W + x;
  function generate(seed) {
    const random = rng(seed), cells = Array(W * H).fill(0);
    const open = (x,y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && (x & 1) && (y & 1);
    const start = {x:1,y:1}, stack = [start]; cells[key(1,1)] = 1;
    while (stack.length) {
      const p = stack[stack.length-1], choices = DIRS.map(([dx,dy])=>({x:p.x+dx*2,y:p.y+dy*2,dx,dy})).filter(n=>open(n.x,n.y)&&!cells[key(n.x,n.y)]);
      if (!choices.length) { stack.pop(); continue; }
      const n=choices[Math.floor(random()*choices.length)]; cells[key(p.x+n.dx,p.y+n.dy)]=1; cells[key(n.x,n.y)]=1; stack.push({x:n.x,y:n.y});
    }
    // A handful of chart cuts make route choices more interesting while preserving connectivity.
    for (let i=0;i<9;i++) { const x=2+Math.floor(random()*(W-4)), y=2+Math.floor(random()*(H-4)); if (!cells[key(x,y)] && ((x&1)!==(y&1))) cells[key(x,y)]=1; }
    const maze={width:W,height:H,cells,start,exit:{x:W-2,y:H-2},cores:[]};
    const distances=bfs(maze,start).dist;
    const candidates=[]; for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) if(cells[key(x,y)]&&distances[key(x,y)]>8&&!(x===maze.exit.x&&y===maze.exit.y)) candidates.push({x,y,d:distances[key(x,y)]});
    candidates.sort((a,b)=>a.d-b.d);
    for(const fraction of [.27,.53,.76]) { const c=candidates[Math.min(candidates.length-1,Math.floor(candidates.length*fraction))]; maze.cores.push({x:c.x,y:c.y}); }
    return maze;
  }
  function bfs(maze, from) { const dist=Array(maze.cells.length).fill(-1), prev=Array(maze.cells.length).fill(-1), q=[key(from.x,from.y)]; dist[q[0]]=0; for(let i=0;i<q.length;i++){const at=q[i],x=at%W,y=Math.floor(at/W);for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy,n=key(nx,ny);if(nx>=0&&ny>=0&&nx<W&&ny<H&&maze.cells[n]&&dist[n]<0){dist[n]=dist[at]+1;prev[n]=at;q.push(n);}}}return {dist,prev}; }
  function route(maze,from,to) { const {dist,prev}=bfs(maze,from), end=key(to.x,to.y); if(dist[end]<0)return null; const out=[];for(let p=end;p!==key(from.x,from.y);p=prev[p])out.push({x:p%W,y:Math.floor(p/W)});return out.reverse(); }
  function createState(maze) { const state={x:maze.start.x,y:maze.start.y,trail:[{x:maze.start.x,y:maze.start.y}],explored:new Set(),cores:new Set(),steps:0,elapsed:0,status:'playing'}; reveal(maze,state);return state; }
  function reveal(maze,state) { // Soundings follow corridors, so the chart always stays connected.
    const origin=key(state.x,state.y), queue=[[origin,0]], seen=new Set([origin]);
    for(let i=0;i<queue.length;i++){const [at,d]=queue[i];state.explored.add(at);if(d===16)continue;const x=at%W,y=Math.floor(at/W);for(const [dx,dy] of DIRS){const n=key(x+dx,y+dy);if(maze.cells[n]&&!seen.has(n)){seen.add(n);queue.push([n,d+1]);}}}
  }
  function move(maze,state,dx,dy) { if(state.status!=='playing'||Math.abs(dx)+Math.abs(dy)!==1)return false;const x=state.x+dx,y=state.y+dy;if(x<0||y<0||x>=W||y>=H||!maze.cells[key(x,y)])return false;state.x=x;state.y=y;state.steps++;state.trail.push({x,y});reveal(maze,state);maze.cores.forEach((c,i)=>{if(c.x===x&&c.y===y)state.cores.add(i);});if(x===maze.exit.x&&y===maze.exit.y&&state.cores.size===maze.cores.length)state.status='won';return true; }
  function tick(state,seconds) { if(state.status!=='playing')return;state.elapsed=Math.min(LIMIT,state.elapsed+seconds);if(state.elapsed>=LIMIT)state.status='lost'; }
  function exploredPercent(maze,state) { return Math.floor(state.explored.size/maze.cells.filter(Boolean).length*100); }
  return {W,H,LIMIT,DIRS,key,rng,generate,bfs,route,createState,move,tick,exploredPercent};
});
