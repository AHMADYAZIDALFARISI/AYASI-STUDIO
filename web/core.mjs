import {cup,result} from './cup.mjs'
export const sequence=['Ab Ab Ab P QQ PP Q bA bA Q PP Q','Ab Ab P QQ PP Q bA Q PP Q'].map(x=>x.replaceAll('Ab','A b').replaceAll('bA','b A'))
export const sides=c=>'AP'.includes(c)?0:1, ban=c=>'Ab'.includes(c),flat=s=>s.rules.order.replaceAll(' ','')
export function turn(s){
 let i=0
 for(let g of s.rules.order.split(' ')){i+=g.length;if(i>s.slots.length)return [g[0],i-s.slots.length]}
 return ['-',0]
}
export const init=()=>({teams:['AURORA','RAVEN'].map((name,i)=>({name,id:String(i),logo:'',score:0,coach:'',bench:'',players:['EXP','Jungle','Mid','Gold','Roam'].map(lane=>({lane,name:lane,photo:'',kda:'',item:''}))})),rules:{order:sequence[0],ban:60,pick:60,adjust:30,bo:3,global:'off',except:[]},slots:[],games:[],archive:[],bank:[],schedule:[],stats:{},graph:[],scene:'Draft',theme:{blue:'#33c7ff',red:'#ff546b',accent:'#e7c580',x:0,y:0,scale:100,fx:'Balanced',transition:'Wipe',voice:50,impact:30,clock:20,scene:20},left:60,end:0,event:'',at:0,mvp:0})
export function check(ok,msg='Invalid action'){if(!ok)throw Error(msg)}
export function reason(s,id,index=s.slots.length){
 let n=s.slots.indexOf(id),f=flat(s)
 if(n>=0&&n!==index)return (ban(f[n])?'BAN ':'PICK ')+s.teams[sides(f[n])].name
 let r=s.rules,team=s.teams[sides(f[index]||'P')]
 if(!ban(f[index]||'P')&&!r.except.includes(id)&&s.games.some(g=>g.teams.some(t=>(r.global==='both'||r.global==='own'&&team.id===t.id)&&t.picks.includes(id))))return 'GLOBAL BAN'
 return ''
}
export function validate(s){
 let r=s.rules,f=flat(s)
 check(/^(A|b|PP?|QQ?)( (A|b|PP?|QQ?))*$/.test(r.order)&&f.length<=30&&['P','Q'].every(c=>f.split(c).length===6)&&f.split('A').length===f.split('b').length,'Order')
 check([r.ban,r.pick,r.adjust,r.bo].every(x=>Number.isInteger(x)&&x>0&&x<=600)&&r.bo%2===1&&['off','show','own','both'].includes(r.global)&&Array.isArray(r.except))
 check(s.teams.length===2&&s.teams[0].id!==s.teams[1].id&&s.slots.length<=f.length)
 s.slots.forEach((id,i)=>{check(Number.isInteger(id)&&id>=0&&id<133);let why=reason(s,id,i);check(!why,why)})
}
function reset(s){if(s.originalOrder){s.rules.order=s.originalOrder;delete s.originalOrder}Object.assign(s,{slots:[],end:0,left:s.rules.ban,stats:{},graph:[],event:'',mvp:0});s.left=ban(turn(s)[0])?s.rules.ban:s.rules.pick
 for(let t of s.teams)for(let p of t.players)p.item=p.kda=''}
export function act(original,a,now=Date.now()){
 let s=structuredClone(original);
 let r=s.rules,[c,left]=turn(s),f=flat(s),i=a.index,live=s.end>now
 const time=()=>turn(s)[0]==='-'?r.adjust:ban(turn(s)[0])?r.ban:r.pick
 switch(a.cmd){
 case 'rules':check(!s.slots.length&&!s.games.length);s.rules={order:a.order.trim(),ban:a.ban,pick:a.pick,adjust:a.adjust,bo:a.bo,global:a.global,except:a.except};validate(s);reset(s);break
 case 'lock':check(left&&(!s.end||live),'Pause / reset timer');check(!s.teams.some(t=>t.score>r.bo/2),"Series ended");s.slots.push(a.id);if(left===1){s.left=time();s.end=live?now+1000*s.left:0}break
 case 'correct':check(Number.isInteger(i)&&i>=0&&i<s.slots.length);s.slots[i]=a.id;break
 case 'swap':{let {a:x,b:y}=a;check(!left&&Number.isInteger(x)&&Number.isInteger(y)&&f[x]&&f[x]===f[y]&&!ban(f[x])&&x!==y);[s.slots[x],s.slots[y]]=[s.slots[y],s.slots[x]];break}
 case 'timer':if(a.mode==='reset'){s.left=time();s.end=0}else if(live){s.left=Math.ceil((s.end-now)/1000);s.end=0}else{s.end=now+1000*(s.end||!s.left?time():s.left)}break
 case 'logos':{let [x,y]=s.teams;check(x.logo!==y.logo,'Identical logos');[x.logo,y.logo]=[y.logo,x.logo];break}
 case 'sides':check(!s.slots.length||!left,'Swap before draft / adjustment');s.teams.reverse();if(!left){s.originalOrder??=r.order;s.rules.order=r.order.replace(/[AbPQ]/g,x=>'bAQP'['AbPQ'.indexOf(x)])}for(let key of ['killscore','gold','turret','lord','turtle']){let x=key+1,y=key+2;[s.stats[x],s.stats[y]]=[s.stats[y],s.stats[x]]}s.mvp=(s.mvp+5)%10;s.graph=s.graph.map(x=>-x);break
 case 'teams':check(a.teams.length===2);a.teams.forEach((t,j)=>{
 check(t.players.every(p=>p&&['name','lane','item','kda'].every(k=>typeof p[k]==='string'&&p[k].length<=150))&&['bench','coach'].every(k=>typeof t[k]==='string'&&t[k].length<=200))
 check(typeof t.name==='string'&&t.name.trim()&&t.name.length<=40&&t.players.length===5&&typeof t.id==='string'&&/^[0-9-]{1,60}$/.test(t.id))
 check(!s.games.length&&!s.slots.length||s.teams[j].id===t.id)
 for(let m of [t.logo,...t.players.map(p=>p.photo)])check(!m||/^[a-f0-9]{64}$/.test(m))
 t.score=s.teams[j].score;s.bank=s.bank.filter(b=>b.id!==t.id);s.bank.push(structuredClone(t))
 });s.teams=a.teams;break
 case 'stats':for(let [k,v] of Object.entries(a.stats)){check(k==='timer'?/^\d{1,3}:[0-5]\d$/.test(v):/^(killscore|gold|turret|lord|turtle)[12]$/.test(k)&&Number.isInteger(v)&&v>=0&&v<=(k.startsWith('gold')?500000:999));s.stats[k]=v}
 if('gold1'in a.stats||'gold2'in a.stats)s.graph.push((s.stats.gold1||0)-(s.stats.gold2||0));s.graph=s.graph.slice(-300);break
 case 'scene':check(['Intro','Draft','Lineup','Live','Victory','MVP','Schedule','History','Clear'].includes(a.scene));s.scene=a.scene;break
 case 'mvp':check(Number.isInteger(i)&&i>=0&&i<10);s.mvp=i;break
 case 'notify':s.event=String(a.text).slice(0,70);s.at=now;break
 case 'cup':s.cup=cup(s.bank,a.mode);break
 case 'result':result(s.cup,i,a.id);break
 case 'schedule':check(Array.isArray(a.rows)&&a.rows.length<=200&&a.rows.every(x=>typeof x==='string'&&x.length<=200));s.schedule=a.rows;break
 case 'transition':check(['Intro','Draft','Lineup','Live','Victory','MVP','Schedule','History','Clear'].includes(a.scene)&&['Fade','Slide','Wipe','Stinger','None'].includes(a.value));s.transitions??={};s.transitions[a.scene]=a.value;break
 case 'theme':for(let [k,v] of Object.entries(a.theme)){check(Object.hasOwn(init().theme,k));check(['blue','red','accent'].includes(k)?/^#[a-f0-9]{6}$/i.test(v):k==='fx'?['Performance','Balanced','Cinematic','Auto'].includes(v):k==='transition'?['Fade','Slide','Wipe','Stinger','None'].includes(v):Number.isFinite(v)&&v>=(['x','y'].includes(k)?-100:k==='scale'?30:0)&&v<=(k==='scale'?150:100));s.theme[k]=v}break
 case 'finish':check(!left&&[0,1].includes(a.side)&&!s.teams.some(t=>t.score>r.bo/2));s.teams[a.side].score++
 s.games.push({winner:s.teams[a.side].name,teams:s.teams.map((t,j)=>({...structuredClone(t),picks:s.slots.filter((_,n)=>f[n]==='PQ'[j])})),slots:[...s.slots],order:r.order,stats:{...s.stats},mvp:s.mvp});reset(s);s.scene='Victory';break
 case 'reset':reset(s);s.scene='Draft';break
 case 'series':if(s.games.length)s.archive.push(s.games);s.games=[];s.teams.forEach(t=>t.score=0);reset(s);s.scene='Draft';break
 default:throw Error('Unknown')
 }
 validate(s);return Object.assign(original,s)
}
