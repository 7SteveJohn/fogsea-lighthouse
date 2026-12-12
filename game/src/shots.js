/* Fixed seed, real legal move replays. No render-only values or screenshot overlays.
 * The routes include detours and backtracking, just like an actual voyage.
 * All four scenes use the same rules, reveal radius, counters, HUD and renderer.
 */
(function(root){
'use strict';
const seed=378;
const paths={
  "start": "DDDD",
  "cover": "DDDDDDRRLRRRUURRRRRRUUUURRRRDDLLDDDDRRRRLLDURRUDUUUURRUURRLRDDRRRRUD",
  "sprint": "DDDDDDRRRLRRUURRRRRRUUUURRRRDDLLDDDDRRRLDDUURRUUUURRUURRDDUDRRRRUDDDLLLLDDDDLLDDRRDDLLLLDDRRRRRRUURRDUL",
  "win": "DDDDDDRRRRUURRRRRRUUUURRRRDDLLDDDDRRDDLLDURRUULLUUDDRRRRUUUURRUURRDDRRRRUDDDLLLLDDDDLLDDRRDDLLLLDDRRRRRRUURRDDDD"
};
const seconds={start:3,cover:46,sprint:72,win:78};
const directions={R:[1,0],L:[-1,0],D:[0,1],U:[0,-1]};
function create(name,maze){const L=root.FogseaLogic,state=L.createState(maze);for(const step of paths[name]){if(!L.move(maze,state,...directions[step]))throw new Error('Invalid scene route: '+name);}state.elapsed=seconds[name];return state;}
root.FogseaShots={seed,has:name=>Object.hasOwn(paths,name),create};
})(globalThis);
