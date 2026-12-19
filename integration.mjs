import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
const DATA=fs.mkdtempSync(path.join(os.tmpdir(),'ayasi-')),PORT='39827',root='http://127.0.0.1:'+PORT
let child
async function start(){
 child=spawn(process.execPath,['server.mjs'],{env:{...process.env,DATA,PORT,AYASI_PIN:'test',LAN:'0'},stdio:['ignore','pipe','inherit']})
 await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>{if(child.exitCode)throw Error('Startup failed')})])
}
async function stop(){let ended=once(child,'exit');child.kill();await ended}
let rev=0
async function post(cmd,data={},status=200,pin='test',version=rev){
 let r=await fetch(root+'/action',{method:'POST',headers:{'x-pin':pin},body:JSON.stringify({rev:version,cmd,...data})})
 let p=await r.json();if(status)assert.equal(r.status,status,JSON.stringify(p).slice(0,100))
 if(r.ok)rev=p.rev
 return {status:r.status,...p}
}
try{
 await start()
 for(let p of ['/','/air.html','/app.mjs','/air.mjs','/core.mjs','/style.css','/names.json'])assert.equal((await fetch(root+p)).status,200)
 let reader=(await fetch(root+'/events')).body.getReader();await reader.read()
 await post('lock',{id:88},403,'other')
 let pair=await Promise.all([post('lock',{id:88},0),post('lock',{id:88},0)])
 assert.deepEqual(pair.map(p=>p.status).sort(),[200,409]);assert.match(new TextDecoder().decode((await reader.read()).value),/"rev":1/);await reader.cancel()
 await post('lock',{id:88},400);await post('lock',{id:133},400)
 let p=await post('lock',{id:1});assert.deepEqual(p.state.slots,[88,1])
 await post('correct',{index:1,id:88},400)
 let teams=p.state.teams;teams[0].logo='a'.repeat(64);teams[1].logo='b'.repeat(64)
 await post('teams',{teams});p=await post('logos');assert.equal(p.state.teams[0].logo,teams[1].logo)
 p=await post('undo');assert.deepEqual(p.state.teams,teams);await post('redo')
 assert.equal((await fetch(root+'/backup',{headers:{'x-pin':'test'}})).status,200)
 await stop();await start();p=await (await fetch(root+'/state')).json();assert.equal(p.rev,rev);assert.equal(p.state.teams[0].logo,teams[1].logo)
 let times=[]
 for(let i=0;i<100;i++){let t=performance.now();await post('stats',{stats:{gold1:1000+i}});times.push(performance.now()-t)}
 console.log('HTTP / PIN / SSE / conflict / duplicate / swap / undo / redo / backup / restart passed. Loopback HTTP 100 writes p95',times.sort((a,b)=>a-b)[94].toFixed(2),'ms')
}finally{if(child?.exitCode===null&&!child.killed)await stop();fs.rmSync(DATA,{recursive:true,force:true})}
