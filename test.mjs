import {init,act,sequence} from './web/core.mjs'
import assert from 'node:assert/strict'
let start=performance.now()
for(let i=0;i<120;i++){
 let s=init(),run=(cmd,p={})=>act(s,{cmd,...p}),six=i%2
 run('rules',{...s.rules,order:sequence[six]})
 let order=s.rules.order.split(' '),p=0
 for(let phase of order){
 for(let j=0;j<phase.length;j++){
 let id=(p+i)%133
 if(p)assert.throws(()=>run('lock',{id:(p+i-1)%133}))
 run('lock',{id}); p++
 }}
 assert.equal(s.slots.length,six?16:20)
 assert.throws(()=>run('correct',{index:0,id:s.slots[1]}))
 assert.throws(()=>run('lock',{id:100}))
 let a=order.join('').indexOf('P'),b=order.join('').indexOf('Q')
 assert.throws(()=>run('swap',{a,b}))
 run('finish',{side:0});assert.equal(s.teams[0].score,1)
}
console.log('120 drafts + duplicate, correction, cross-team, finish OK',performance.now()-start,'ms')
for(let order of sequence)for(let [a,b] of [['A','P'],['P','P'],['P','Q'],['A','b'],['P','b'],['Q','Q']]){
 let s=init();act(s,{cmd:'rules',...s.rules,order});let f=order.replaceAll(' ','');let i=f.indexOf(a),j=f.indexOf(b,i+1)
 assert.ok(j>i)
 for(let k=0;k<j;k++)act(s,{cmd:'lock',id:k===i?88:k})
 let before=JSON.stringify(s);assert.throws(()=>act(s,{cmd:'lock',id:88}));assert.equal(JSON.stringify(s),before)
}
for(let mode of ['own','both']){
 let s=init();s.rules.global=mode
 for(let i=0;i<20;i++)act(s,{cmd:'lock',id:i})
 act(s,{cmd:'finish',side:0});act(s,{cmd:'sides'})
 for(let i=0;i<6;i++)act(s,{cmd:'lock',id:i})
 assert.throws(()=>act(s,{cmd:'lock',id:7}))
 if(mode==='both')assert.throws(()=>act(s,{cmd:'lock',id:6}));else act(s,{cmd:'lock',id:6})
}
let s=init();act(s,{cmd:'timer'},10);assert.throws(()=>act(s,{cmd:'lock',id:88},60011));assert.equal(s.slots.length,0)
console.log('12 specific duplicate scenarios + fearless own/both + timer expiry passed')
import {cup,result} from './web/cup.mjs'
for(let count=2;count<=32;count++)for(let mode of ['Group','Single','Double']){
 let c=cup(Array.from({length:count},(_,id)=>({id:String(id),name:String(id)})),mode)
 while(c.pairs.length){result(c,0,c.pairs[0][c.results.length%2]);assert.ok(c.results.length<=500)}
 assert.ok(c.champion)
 if(mode==='Group')assert.equal(new Set(c.results.map(x=>x.pair.sort().join(','))).size,count*(count-1)/2)
 else assert.ok(c.teams.every(t=>t.id===c.champion||t.l===(mode==='Double'?2:1)))
}
console.log('93 tournament simulations passed')
import {stable} from './web/ocr.mjs'
let row={killscore1:2,killscore2:9,gold1:'11.2K',gold2:'9O00',turret2:-1}
assert.deepEqual(stable(row,row,{killscore2:1,gold1:9000}),{killscore1:2,gold1:11200})
assert.deepEqual(stable(row,{},{}),{})
console.log('OCR validation passed')
