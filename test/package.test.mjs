import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync,mkdtempSync,mkdirSync,readFileSync,readdirSync,rmSync,statSync,writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const repo=fileURLToPath(new URL('..',import.meta.url));
test('real packager preserves output mount point and writes identical bytes on consecutive runs',()=>{
 const dir=mkdtempSync(join(tmpdir(),'fogsea-pack-test-'));
 try{
  for(const file of ['main.ts','vendor','game'])cpSync(join(repo,file),join(dir,file),{recursive:true});
  mkdirSync(join(dir,'screenshots'));
  // Technical image fixture, never placed in the entry's screenshot directory.
  writeFileSync(join(dir,'screenshots','fixture.png'),Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a7LsAAAAASUVORK5CYII=','base64'));
  const out=join(dir,'output');mkdirSync(out);const inode=statSync(out).ino;writeFileSync(join(out,'stale.txt'),'stale');
  function run(){const result=spawnSync(process.execPath,[join(dir,'main.ts')],{env:{...process.env,MAKEFUN_OUTPUT_DIR:out},encoding:'utf8'});assert.equal(result.status,0,result.stderr);assert.equal(statSync(out).ino,inode);}
  function snapshot(path){return readdirSync(path,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(e=>e.isDirectory()?snapshot(join(path,e.name)).map(([p,b])=>[e.name+'/'+p,b]):[[e.name,readFileSync(join(path,e.name)).toString('base64')]]);}
  run();const first=snapshot(out);assert.ok(!first.some(([p])=>p==='stale.txt'));run();assert.deepEqual(snapshot(out),first);assert.ok(first.some(([p])=>p==='dossier.json'));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
