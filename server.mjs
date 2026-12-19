import http from 'node:http'
import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,createHash} from 'node:crypto'
import {init,act,check} from './web/core.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dir=process.env.DATA||'data',port=+(process.env.PORT||3000),pin=process.env.AYASI_PIN||randomBytes(6).toString('hex'),clients=new Set()
fs.mkdirSync(dir,{recursive:true})
const db=new DatabaseSync(dir+'/studio.db')
db.exec('PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS log(rev INTEGER PRIMARY KEY,cmd TEXT, body TEXT, tm INTEGER)')
const get=r=>db.prepare('SELECT * FROM log WHERE rev=?').get(r)
let last=db.prepare('SELECT * FROM log ORDER BY rev DESC LIMIT 1').get()
if(!last){db.prepare('INSERT INTO log VALUES(0,?,?,?)').run('init',JSON.stringify(init()),Date.now());last=get(0)}
let rev=last.rev,state=JSON.parse(last.body),undo=[],redo=[]
function packet(){return JSON.stringify({state,rev,now:Date.now(),log:db.prepare('SELECT rev,cmd,tm FROM log ORDER BY rev DESC LIMIT 12').all()})}
function push(res){res.write('data: '+packet()+'\n\n')}
setInterval(()=>{for(let c of clients)c.write(': beat\n\n')},10000).unref()
const app=http.createServer(async(req,res)=>{
 const p=req.url.split('?')[0]
 function reply(code,m,type='application/json'){res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(m)}
 try{
 if(req.method==='POST'){
 if(req.headers['x-pin']!==pin||req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return reply(403,'"PIN"')
 let chunks=[],n=0
 for await(let b of req){n+=b.length;check(n<=1500000,'Max 1.5 MB');chunks.push(b)}
 let buf=Buffer.concat(chunks)
 if(p==='/photo'){check(buf.subarray(0,8).toString('hex')==='89504e470d0a1a0a','PNG');let id=createHash('sha256').update(buf).digest('hex');fs.writeFileSync(dir+'/'+id+'.png',buf);return reply(200,JSON.stringify(id))}
 if(p==='/ocr'){let response=await fetch('http://127.0.0.1:14337/MLBB.json',{redirect:'error',signal:AbortSignal.timeout(1500)});check(response.ok);return reply(200,JSON.stringify(await response.json()))}
 check(p==='/action')
 let a=JSON.parse(buf)
 if(a.rev!==rev)return reply(409,'"Reload • revision conflict"')
 let next,u=[...undo],d=[...redo]
 if(a.cmd==='undo'||a.cmd==='redo'||a.cmd==='restore'){
 let target=a.cmd==='undo'?u.pop():a.cmd==='redo'?d.pop():a.index
 check(Number.isInteger(target)&&target>=0&&target<=rev,'No revision')
 next=JSON.parse(get(target).body)
 if(a.cmd==='undo')d.push(rev);else{u.push(rev);if(a.cmd==='restore')d=[]}
 }else{next=act(structuredClone(state),a);u.push(rev);d=[]}
 let body=JSON.stringify(next);check(body.length<6000000,'Archive full')
 db.prepare('INSERT INTO log VALUES(?,?,?,?)').run(rev+1,a.cmd,body,Date.now())
 state=next;rev++;undo=u;redo=d
 reply(200,packet());for(let c of clients)push(c);return
 }
 if(p==='/events'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'});clients.add(res);res.on('close',()=>clients.delete(res));push(res);return}
 if(p==='/state')return reply(200,packet())
 if(p==='/backup'&&req.headers['x-pin']===pin){db.exec("VACUUM INTO '"+(dir+'/backup-'+Date.now()+'.db').replaceAll("'","''")+"'");return reply(200,'"OK"')}
 let pic=/^\/photo\/[a-f0-9]{64}$/.test(p)
 let file=pic?dir+'/'+p.slice(7)+'.png':'web'+(p==='/'?'/index.html':p)
 if(!(pic||/^\/(media\/\d+\.(png|ogg)|[a-z]+\.(html|mjs|css|json))?$/.test(p))||!fs.existsSync(file))return reply(404,'"Missing"')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws://127.0.0.1:4455; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'")
 res.setHeader('Content-Type',({html:'text/html; charset=utf-8',mjs:'text/javascript',json:'application/json',css:'text/css',png:'image/png',ogg:'audio/ogg'})[file.split('.').pop()])
 res.setHeader('Cache-Control',pic||p.startsWith('/media/')?'max-age=86400':'no-store')
 fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
 }catch(e){if(!res.headersSent)reply(400,JSON.stringify(e.message))}
})
app.listen(port,process.env.LAN==='1'?'0.0.0.0':'127.0.0.1',()=>console.log('AYASI  http://127.0.0.1:'+port+'   PIN = '+pin))
