// DOM contract smoke test, no graphical browser or layout assertions.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {init,act} from './web/core.mjs'
const nodes=new Map()
class Element {
 constructor(){this.style={setProperty(){}};this.classList={toggle(){}};this.value='';this.selectedIndex=0}
 set innerHTML(x){this.html=x;this.insertAdjacentHTML('',x)}
 get innerHTML(){return this.html||''}
 insertAdjacentHTML(_,x){for(let [,id] of x.matchAll(/ id="([^"]+)"/g))nodes.set('#'+id,new Element())}
 append(){}
 querySelectorAll(){return []}
 getContext(){return {beginPath(){},moveTo(){},stroke(){},lineTo(){}}}
}
new Element().innerHTML=fs.readFileSync('web/index.html','utf8')
for(let k of ['article','canvas','nav','.grid'])nodes.set(k,new Element())
let source
Object.assign(globalThis,{document:{querySelector:k=>nodes.get(k),querySelectorAll:()=>[],createElement:()=>new Element()},fetch:async()=>({json:async()=>JSON.parse(fs.readFileSync('web/names.json'))}),EventSource:class {constructor(){source=this}},localStorage:{},location:{origin:'http://localhost'},setInterval(){}})
await import('./web/app.mjs')
let s=init(),rev=0
function draw(){source.onmessage({data:JSON.stringify({state:s,now:Date.now(),rev:++rev,log:[]})})}
draw()
assert.equal(nodes.get('.grid').innerHTML.match(/data-id=/g).length,133)
act(s,{cmd:'lock',id:88});draw();assert.match(nodes.get('.grid').innerHTML,/data-id="88" disabled/)
for(let i=1;i<20;i++)act(s,{cmd:'lock',id:i})
act(s,{cmd:'teams',teams:structuredClone(s.teams)})
act(s,{cmd:'cup',mode:'Group'});draw()
for(let i=0;i<8;i++)nodes.get('#tab'+i).onclick()
for(let scene of ['Intro','Draft','Lineup','Live','Victory','MVP','Schedule','History','Clear']){
 act(s,{cmd:'scene',scene});draw();assert.ok(!nodes.get('#preview').innerHTML.includes('undefined'))
}
console.log('8 panel and 9 scene markup smoke checks passed')
