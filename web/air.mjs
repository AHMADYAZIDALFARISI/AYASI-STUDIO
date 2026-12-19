import {turn,flat,ban,sides} from './core.mjs'
export const names=await (await fetch('/names.json')).json()
export const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export const seconds=(s,now)=>s.end?Math.max(0,Math.ceil((s.end-now)/1000)):s.left
export function ticker(el,s,now){let n=seconds(s,now);for(let x of el.querySelectorAll('.time')){x.textContent=n;x.classList.toggle('red',n<=10)}}
export function render(el,s,now,old){
 let [c,count]=turn(s),f=flat(s),t=s.theme,g=s.games.at(-1),v=s.scene,m=s.stats
 for(let k of ['blue','red','accent'])el.style.setProperty('--'+k,t[k])
 el.className='stage '+(t.fx==='Auto'?(navigator.hardwareConcurrency<=8?'Performance':'Balanced'):t.fx)
 let logo=x=>x.logo?'<img class="logo" src="/photo/'+x.logo+'">':'<b class="logo">'+esc(x.name.slice(0,2))+'</b>'
 let sidesHtml=fn=>s.teams.map((x,j)=>'<div class="side s'+j+'">'+fn(x,j)+'</div>').join('')
 let team=(x,j)=>'<div class="stripe">'+logo(x)+'<strong>'+esc(x.name)+'</strong><b>'+x.score+'</b></div>'
 let title='<div class="eyebrow">AYASI &nbsp; / &nbsp; BEST OF '+s.rules.bo+' &nbsp; • &nbsp; GAME '+(s.games.length+1)+'</div>'
 let html='',card=(id,i,label,sub='')=>'<div class="portrait '+(i===s.slots.length?'active ':'')+(old&&id!=null&&old.slots[i]!==id?'reveal':'')+'">'+(id==null?'<em>'+esc(label)+'</em>':'<img src="/media/'+id+'.png"><span>'+esc(names[id])+'<small>'+esc(label)+'</small>'+esc(sub)+'</span>')+'</div>'
 if(v==='Intro')html=title+'<div class="duel">'+sidesHtml((x,j)=>logo(x)+'<h1>'+esc(x.name)+'</h1>'+x.players.map(p=>esc(p.name)).join(' · '))+'</div>'
 if(v==='Draft'||v==='Lineup'){
 html='<div class="board '+v+'">'+title+'<div class="row">'+sidesHtml((x,j)=>{
 let picks='',bans='',n=0
 Array.from(f).forEach((ch,i)=>{if(sides(ch)!==j)return
 let p=x.players[n]
 if(ban(ch))bans+=card(s.slots[i],i,'×')
 else{picks+=card(s.slots[i],i,p.name,v==='Lineup'?p.lane:'');n++}})
 return team(x,j)+'<div class="bans">'+bans+'</div><div class="picks">'+picks+'</div>'
 })+'</div><div class="badge">'+(count?(sides(c)?'RED':'BLUE')+' '+(ban(c)?'BAN':'PICK'):'ADJUST')+' <b class="time"></b></div></div>'
 }
 if(v==='Live'){
 let delta=(m.gold1||0)-(m.gold2||0)
 html='<div class="hud">'+sidesHtml((x,j)=>team(x,j)+'<div class="numbers">'+['killscore','gold','turret','turtle','lord'].map((k,i)=>['K','G','TWR','TUR','L'][i]+' '+(m[k+(j+1)]??'–')).join('　')+'</div>')+'<center>'+esc(m.timer||'00:00')+'　Δ '+delta+'</center></div>'
 }
 if(v==='Victory')html='<div class="champ"><small>VICTORY　 /　 GAME '+s.games.length+'</small><h1>'+esc(g?.winner||'—')+'</h1>'+s.teams.map(x=>esc(x.name)+'　'+x.score).join('　:　')+'</div>'
 if(v==='MVP'){
 let num=s.slots.length?s.mvp:g?.mvp??s.mvp,j=Math.floor(num/5),x=(!s.slots.length&&g?g.teams:s.teams)[j],p=x.players[num%5],id=(!s.slots.length&&g?x.picks:s.slots.filter((_,i)=>f[i]==='PQ'[j]))[num%5]
 html='<div class="champ">'+(p.photo||id!=null?'<img class="star" src="'+(p.photo?'/photo/'+p.photo:'/media/'+id+'.png')+'">':'')+'MVP　/　'+esc(x.name)+'<h1>'+esc(p.name)+'</h1>'+esc(names[id])+'　'+esc(p.kda)+'<p>'+esc(p.item)+'</p></div>'
 }
 if(['History','Schedule'].includes(v))html='<div class="champ">'+v.toUpperCase()+'<hr>'+(v==='Schedule'?s.schedule.slice(0,8).map(x=>esc(x)):s.games.slice(-7).map((x,i)=>'G'+(i+1)+'　'+x.teams.map(y=>y.picks.map(id=>esc(names[id])).join(' · ')).join('　/　'))).join('<br>')+'</div>'
 if(v==='Schedule'&&s.cup){let u=s.cup,n=id=>esc(u.teams.find(x=>x.id===id)?.name);html='<div class="champ">'+u.mode.toUpperCase()+' / R'+u.round+'<hr>'+(u.champion?'★ '+n(u.champion):u.pairs.slice(0,8).map(p=>p.map(n).join('　VS　')).join('<br>'))+'</div>'}
 if(old&&old.teams[0].logo!==s.teams[0].logo&&old.teams[0].logo===s.teams[1].logo)el.className+=' exchanged'
 let trans=old&&old.scene!==v?(s.transitions?.[v]||t.transition):'None'
 el.innerHTML='<div class="canvas '+trans+'" style="translate:'+t.x+'% '+t.y+'%;scale:'+t.scale/100+'">'+html+'</div>'+(s.event&&now-s.at<3200&&v!=='Clear'?'<div class="notice" style="animation-delay:-'+Math.max(0,now-s.at)+'ms">'+esc(s.event)+'</div>':'')
 ticker(el,s,now)
}
document.addEventListener?.('error',e=>{if(e.target.tagName==='IMG')e.target.style.visibility='hidden'},true)
let screen=document.querySelector('#screen')
if(screen){
 let s,offset=0,last=-1,audio,voice
 function beep(vol,hz){if(!vol)return;audio??=new AudioContext();let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=hz;o.connect(g);g.connect(audio.destination);g.gain.value=vol/500;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.24);o.start();o.stop(audio.currentTime+.25)}
 new EventSource('/events').onmessage=e=>{
 let p=JSON.parse(e.data),old=p.rev===last+1?s:null;last=p.rev;s=p.state;offset=p.now-Date.now()
 render(screen,s,p.now,old)
 if(old&&s.scene!==old.scene)beep(s.theme.scene,320)
 if(old&&s.scene==='Draft'&&s.slots.length===old.slots.length+1){
 beep(s.theme.impact,150);if(!ban(flat(s)[s.slots.length-1])&&s.theme.voice){voice?.pause();voice=new Audio('/media/'+s.slots.at(-1)+'.ogg');voice.volume=s.theme.voice/100;voice.play().catch(()=>{})}}
 }
 let prev
 setInterval(()=>{if(s){let n=seconds(s,Date.now()+offset);ticker(screen,s,Date.now()+offset);if(n!==prev&&n<=5&&s.end&&s.scene==='Draft')beep(s.theme.clock,750);prev=n}},150)
}
