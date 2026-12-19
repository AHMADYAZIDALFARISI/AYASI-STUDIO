import {stable} from './ocr.mjs'
import {flat,turn,sequence,reason,ban,sides} from './core.mjs'
import {names,esc,render,ticker} from './air.mjs'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],art=$('article'),view=$('#preview'),val=id=>$('#'+id).value
let en=localStorage.en==='1',L=(a,b)=>en?b:a,tab=0,s,rev=-1,offset=0,sel=-1,edit=-1,first=-1,timer,busy=false,logs=[],dirty=false,base=0,online=false
function toast(m,undo=false){let el=$('#toast');el.textContent=m+' ';if(undo){let b=document.createElement('button');b.textContent='↶ Undo';b.onclick=()=>send('undo');el.append(b)}clearTimeout(timer);timer=setTimeout(()=>el.textContent='',4500)}
function pin(){let p=prompt('PIN • AYASI Terminal');if(p)sessionStorage.pin=p.trim();return p}
async function post(path,body){
 if(!sessionStorage.pin&&!pin())throw Error('PIN')
 let r=await fetch('/'+path,{method:'POST',headers:{'x-pin':sessionStorage.pin},body}),v=await r.json()
 if(r.status===403)delete sessionStorage.pin
 if(!r.ok)throw Error(v)
 return v
}
async function send(cmd,data={},message){
 if(busy)return toast('Busy • retry')
 if(dirty&&base!==rev){toast('Conflict • reload');return}
 busy=true
 try{let p=await post('action',JSON.stringify({...data,cmd,rev}));dirty=false;sel=edit=first=-1;receive(p,true);toast(message||'✓ '+cmd,['logos','sides'].includes(cmd))}
 catch(e){toast('⚠ '+e.message)}
 finally{busy=false}
}
function receive(p,force=false){
 if(p.rev<rev||p.rev===rev&&!force)return
 let old=s;s=p.state;if(s.scene!=='Live'){auto=false;observed={}}rev=p.rev;logs=p.log;offset=p.now-Date.now()
 render(view,s,p.now,old);if(!dirty||force){sel=edit=first=-1;draw()}else toast('Revision '+rev+' • reload')
}
let source=new EventSource('/events')
source.onopen=()=>{online=true;$('#status').textContent='● SERVER'}
source.onerror=()=>{online=false;$('#status').textContent='○ OFFLINE'}
source.onmessage=e=>receive(JSON.parse(e.data))
setInterval(()=>{if(s){ticker(document,s,Date.now()+offset);if(tab===0&&$('#play')&&s.end&&s.end<=Date.now()+offset)$('#play').textContent='▶ Restart'}},150)
$('#pin').onclick=pin;$('#lang').onclick=()=>{localStorage.en=en?'0':'1';location.reload()}
$('#undo').onclick=()=>send('undo');$('#redo').onclick=()=>send('redo')
let button=(id,title,cl='')=>'<button id="'+id+'" class="'+cl+'">'+title+'</button>',input=(id,label,v='',type='text')=>'<label>'+esc(label)+'<input type="'+type+'" id="'+id+'" value="'+esc(v)+'"></label>',opts=(arr,v)=>arr.map((x,i)=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join(''),click=(id,fn)=>$('#'+id).onclick=fn
const roleList=['Tank','Fighter','Assassin','Mage','Marksman','Support'],sets=['9 15 16 18 25 33 40 43 44 47 51 61 65 71 80 88 88 113 114 131','2 4 5 7 8 10 12 13 14 16 26 27 32 34 41 42 48 56 57 60 63 70 74 75 77 84 85 89 99 101 105 108 109 110 111 112 121 122 124 128 130','0 19 37 49 52 53 55 62 68 73 79 93 95 106 115 121','3 11 23 24 30 36 38 45 52 53 64 72 81 82 83 92 96 98 100 107 115 116 117 118 120 125 126 127 129 132','17 20 21 28 29 46 50 58 59 69 72 76 78 87 90 91 94 97 102 104 119 123','6 22 31 35 39 66 67 86 88 103']
function draw(){
 base=rev;$('#lang').textContent=en?'ID':'EN'
 let tabs=['Draft',L('Tim','Teams'),L('Aturan','Rules'),'Live + OCR',L('Turnamen','Tournament'),L('Tema & audio','Theme & audio'),'OBS',L('Riwayat','History')]
 $('nav').innerHTML=tabs.map((x,i)=>button('tab'+i,x,i===tab?'sel':'')).join('')
 tabs.forEach((x,i)=>click('tab'+i,()=>{dirty=false;tab=i;edit=sel=first=-1;draw()}))
 let scenes=['Intro','Draft','Lineup','Live','Victory','MVP','Schedule','History','Clear']
 $('#scenes').innerHTML='<div class="bar">'+scenes.map(x=>button('go'+x,x,s.scene===x?'sel':'')).join('')+'</div><hr><small>OBS BROWSER SOURCE　•　1920 × 1080</small><p><a style="color:var(--blue)" href="/air.html" target="_blank">'+location.origin+'/air.html</a></p>'
 scenes.forEach(x=>click('go'+x,()=>{if(!dirty)send('scene',{scene:x});else toast('Save first')}))
 $('#monitor').innerHTML='<small>LOG　/　REV '+rev+'</small>'+logs.slice(0,4).map(x=>'<p>'+new Date(x.tm).toLocaleTimeString()+'　'+esc(x.cmd)+'</p>').join('')
 art.oninput=()=>{if(tab!==0&&tab!==6)dirty=true}
 ;[draft,teams,rules,live,tournament,theme,obs,historyPanel][tab]()
}
function draft(){
 let [c,num]=turn(s),f=flat(s),done=!num
 art.innerHTML='<div class="bar"><h2>'+(done?'ADJUST':esc(s.teams[sides(c)].name)+' / '+(ban(c)?'BAN':'PICK')+' × '+num)+'</h2><h2 class="time"></h2>'+button('play',s.end>Date.now()+offset?'Ⅱ Pause':'▶ Start')+button('resetTime','↺')+button('switch',L('Tukar tim','Swap sides'))+'</div><div class="bar">'+Array.from(f).map((ch,i)=>button('slot'+i,(ban(ch)?'B ':'P ')+esc(names[s.slots[i]]||'·'),'slot s'+sides(ch)+(edit===i||i===s.slots.length?' sel':''))).join('')+'</div><hr><div class="bar">'+input('search','/','', 'search')+'<select id="roles" aria-label="Role">'+opts(['All',...roleList])+'</select>'+button('lock',L('Kunci','Lock'),'cta')+button('correct',edit>=0?'Cancel':'Correction')+(done?button('swap','Swap pick'):'')+'</div><p id="choice"></p><div class="grid"></div><hr>'+button('reset',L('Reset draft','Reset draft'))+' '+button('series',L('Seri baru','New series'))+(done?s.teams.map((x,j)=>button('win'+j,'Win · '+esc(x.name))).join(''):'')
 ticker(art,s,Date.now()+offset)
 let swapping=false
 if(edit>=0)$('#swap')?.setAttribute('disabled','')
 Array.from(f).forEach((ch,i)=>{let b=$('#slot'+i);b.disabled=i>=s.slots.length;b.onclick=()=>{
 if(swapping){if(first<0){first=i;b.classList.add('sel')}else send('swap',{a:first,b:i});return}
 edit=i;sel=-1;draft()
 }})
 if(done){click('swap',()=>{swapping=true;first=-1;sel=-1;choice();all('.hero').forEach(b=>b.disabled=true);toast('Pick 1 → Pick 2')});s.teams.forEach((x,side)=>click('win'+side,()=>confirm(x.name+' WIN?')&&send('finish',{side})))}
 click('play',()=>send('timer'));click('resetTime',()=>send('timer',{mode:'reset'}))
 click('switch',()=>confirm('⇄ '+s.teams.map(t=>t.name).join(' / ')+'?')&&send('sides',{},L('Tim ditukar','Teams swapped')))
 for(let id of ['reset','series'])click(id,()=>confirm(id+'?')&&send(id))
 click('correct',()=>{if(edit<0)return toast(L('Klik slot terisi','Select a filled slot'));edit=sel=-1;draft()})
 function grid(){
 let q=val('search').toLowerCase(),r=$('#roles').selectedIndex-1
 $('.grid').innerHTML=names.map((x,id)=>{
 if(!x.toLowerCase().includes(q)||r>=0&&!sets[r].split(' ').includes(String(id)))return ''
 let why=reason(s,id,edit>=0?edit:s.slots.length)
 return '<button class="hero '+(id===sel?'sel':'')+'" data-id="'+id+'" '+(why||done&&edit<0?'disabled':'')+'><img loading="lazy" src="/media/'+id+'.png">'+esc(x)+(why?'<small>'+esc(why)+'</small>':'')+'</button>'
 }).join('')
 all('.hero').forEach(b=>b.onclick=()=>{sel=+b.dataset.id;all('.hero.sel').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');choice()})
 }
 function choice(){$('#choice').textContent=(edit>=0?'Correction #'+(edit+1)+' • ':'')+(names[sel]||L('Pilih hero untuk preview, lalu kunci','Select hero, then lock'));$('#lock').disabled=sel<0;if(sel>=0){let img=document.createElement('img');img.src='/media/'+sel+'.png';img.className='thumb';$('#choice').prepend(img)}}
 $('#search').oninput=$('#roles').onchange=()=>{sel=-1;choice();grid()};grid();choice()
 click('lock',()=>send(edit>=0?'correct':'lock',{id:sel,index:edit}))
}
document.onkeydown=e=>{if(tab!==0||!s)return;if(e.key==='/'){e.preventDefault();$('#search').focus()}if(e.key==='Enter'&&document.activeElement===$('#search')){e.preventDefault();if(sel<0)$('.hero:not(:disabled)')?.click();else $('#lock').click()}}
function teams(){
 let ts=structuredClone(s.teams)
 function readTeams(){ts.forEach((t,j)=>{for(let k of ['name','coach','bench'])t[k]=val(k+j);t.players.forEach((p,i)=>{for(let k of ['name','lane','item','kda'])p[k]=val(k+j+i)})})}
 function paint(){
 art.innerHTML='<div class="bar">'+button('save',L('Simpan tim','Save teams'),'cta')+button('logos',L('Tukar logo','Swap logos'))+'</div>'+ts.map((t,j)=>'<section><select id="db'+j+'"><option>Roster</option>'+opts(s.bank.map(x=>x.name))+'</select>'+button('new'+j,'+ ID')+input('name'+j,L('Nama','Team'),t.name)+input('coach'+j,'Coach',t.coach)+input('bench'+j,'Bench',t.bench)+'<p>'+(t.logo?'<img class="thumb" src="/photo/'+t.logo+'">':'')+input('logo'+j,'Logo','','file')+'</p>'+t.players.map((p,i)=>'<div>'+['name','lane','kda','item'].map(k=>input(k+j+i,k,p[k])).join('')+input('photo'+j+i,'Photo','','file')+'</div>').join('')+'</section>').join('')
 ts.forEach((t,j)=>{$('#db'+j).onchange=e=>{if(e.target.selectedIndex){readTeams();ts[j]=structuredClone(s.bank[e.target.selectedIndex-1]);dirty=true;paint()}};click('new'+j,()=>{dirty=true;t.id=Date.now()+'-'+j;toast('ID '+t.id)})})
 click('logos',()=>{if(dirty)return toast('Save first');if(confirm('⇄ Logo?'))send('logos',{},L('Logo berhasil ditukar','Logos swapped'))})
 click('save',async()=>{try{
 for(let [j,t] of ts.entries()){
 for(let k of ['name','coach','bench'])t[k]=val(k+j)
 t.logo=await upload('logo'+j,t.logo)
 for(let [i,p] of t.players.entries()){for(let k of ['name','lane','item','kda'])p[k]=val(k+j+i);p.photo=await upload('photo'+j+i,p.photo)}
 }await send('teams',{teams:ts})
 }catch(e){toast(e.message)}})
 }paint()
}
async function upload(id,old){let file=$('#'+id).files[0];if(!file)return old
 let img=await createImageBitmap(file),cv=document.createElement('canvas');cv.width=cv.height=320;let r=320/Math.max(img.width,img.height);cv.getContext('2d').drawImage(img,(320-img.width*r)/2,(320-img.height*r)/2,img.width*r,img.height*r);return post('photo',await new Promise(ok=>cv.toBlob(ok)))}
function rules(){
 let r=s.rules
 art.innerHTML='<h2>'+L('Aturan seri','Series rules')+'</h2>'+button('ten','10 Ban')+button('six','6 Ban')+'<p>A / b = blue / red ban　•　P / Q = blue / red pick</p><textarea id="order">'+esc(r.order)+'</textarea>'+['ban','pick','adjust','bo'].map(k=>input(k,k,r[k],'number')).join('')+'<p>Fearless <select id="global">'+opts(['off','show','own','both'],r.global)+'</select></p>'+input('except',L('Pengecualian (pisah koma)','Exceptions (comma)'),r.except.map(x=>names[x]).join(','))+button('save','Save','cta')
 click('ten',()=>$('#order').value=sequence[0]);click('six',()=>$('#order').value=sequence[1])
 click('save',()=>{let except=val('except').split(',').filter(Boolean).map(x=>names.findIndex(y=>y.toLowerCase()===x.trim().toLowerCase()));if(except.includes(-1))return toast('Hero?');send('rules',{order:val('order'),ban:+val('ban'),pick:+val('pick'),adjust:+val('adjust'),bo:+val('bo'),global:val('global'),except})})
}
let auto=false,observed={},pending=false
setInterval(async()=>{
 if(!auto||pending||dirty||busy||!online||s.scene!=='Live')return
 pending=true
 let version=rev
 try{
  let row=await post('ocr','')
  if(auto&&!dirty&&version===rev&&s.scene==='Live'){
   let stats=stable(row,observed,s.stats);observed=row
   if(Object.keys(stats).length)await send('stats',{stats})
  }
 }catch{auto=false;observed={};toast('OCR offline • manual');if(tab===3&&!dirty)draw()}
 finally{pending=false}
},1500)
function live(){
 let keys=['killscore','gold','turret','turtle','lord']
 art.innerHTML='<h2>Live • ScoreSight</h2>'+s.teams.map((x,j)=>'<section>'+esc(x.name)+'<br>'+keys.map(k=>input(k+(j+1),k,s.stats[k+(j+1)]??0,'number')).join('')+'</section>').join('')+input('gameclock','Game time',s.stats.timer||'00:00')+button('ocr','Read OCR')+button('auto',auto?'■ Stop OCR':'Auto OCR')+button('apply','Apply','cta')+'<hr>'+input('message','Notification','First Blood')+button('show','Show')+'<hr><select id="best">'+opts(s.teams.flatMap(t=>t.players.map(p=>t.name+' / '+p.name)))+'</select>'+button('bestBtn','Set MVP')+'<p>Gold Δ</p><canvas width="560" height="130" style="max-width:100%"></canvas>'
 click('auto',()=>{if(!auto&&!confirm('Live • Auto OCR?'))return;auto=!auto;observed={};$('#auto').textContent=auto?'■ Stop OCR':'Auto OCR'})
 $('#best').selectedIndex=s.mvp;click('bestBtn',()=>send('mvp',{index:$('#best').selectedIndex}))
 click('show',()=>send('notify',{text:val('message')}))
 let ctx=$('canvas').getContext('2d'),peak=Math.max(...s.graph.map(Math.abs),1)
 ctx.strokeStyle='#49c9fc';ctx.beginPath();ctx.moveTo(0,65);s.graph.forEach((n,i)=>ctx.lineTo((i+1)*550/s.graph.length,65-60*n/peak));ctx.stroke()
 click('ocr',async()=>{try{let data=await post('ocr','');let changed=0
 for(let k of keys)for(let j of [1,2]){
 let key=k+j,v=String(data[key]??'').trim()
 if(k==='gold'&&/^\d+(\.\d+)?k$/i.test(v))v=String(Math.round(parseFloat(v)*1000))
 if(/^\d+$/.test(v)&&+v<=(k==='gold'?500000:999)){ $('#'+key).value=v;changed++}}
 if(/^\d{1,3}:[0-5]\d$/.test(data.timer))$('#gameclock').value=data.timer
 dirty=true;toast(changed+' fields • verify → Apply')
 }catch(e){toast('OCR offline • manual')}})
 click('apply',()=>{auto=false;observed={};let stats={timer:val('gameclock')};for(let k of keys)for(let i of [1,2])stats[k+i]=+val(k+i);send('stats',{stats})})
}
function tournament(){
 art.innerHTML='<h2>'+L('Jadwal','Schedule')+'</h2><textarea rows="9" id="rows" placeholder="19.30   A vs B">'+esc(s.schedule.join('\n'))+'</textarea>'+button('schedule','Save','cta')+button('round','Round robin')+button('elim','Playoff')+'<h3>Standings · Game wins</h3>'
 let panel=document.createElement('section');art.append(panel)
 let c=s.cup, modes=['Group','Single','Double']
 panel.innerHTML=modes.map(x=>button('cup'+x,x)).join(' ')
 function team(id){return esc(c.teams.find(t=>t.id===id)?.name)}
 if(c){
 panel.innerHTML+='<h3>'+c.mode+' / R'+c.round+'</h3>'+c.pairs.map((pair,i)=>'<p>'+pair.map((id,j)=>button('match'+i+'_'+j,team(id))).join(' vs ')+'</p>').join('')+(c.champion?'★ '+team(c.champion):'')+'<hr>'+[...c.teams].sort((a,b)=>b.w-a.w).map(t=>esc(t.name)+'　'+t.w+' W / '+t.l+' L').join('<br>')
 c.pairs.forEach((pair,index)=>pair.forEach((id,j)=>click('match'+index+'_'+j,()=>confirm('Win → '+team(id)+'?')&&send('result',{index,id}))))
 }
 modes.forEach(mode=>click('cup'+mode,()=>confirm('New '+mode+'?')&&send('cup',{mode})))
 let wins=new Map()
 for(let g of [...s.archive.flat(),...s.games])wins.set(g.winner,(wins.get(g.winner)||0)+1)
 art.insertAdjacentHTML('beforeend',[...wins].sort((a,b)=>b[1]-a[1]).map(([name,n])=>'<p>'+esc(name)+'　'+n+'</p>').join(''))
 click('schedule',()=>send('schedule',{rows:val('rows').split('\n').filter(Boolean)}))
 for(let k of ['round','elim'])click(k,()=>{let arr=s.bank.map(t=>t.name);if(arr.length<2)return toast('Save teams first')
 let out=[];for(let i=0;i<arr.length;i+=k==='round'?1:2)for(let j=i+1;j<(k==='round'?arr.length:i+2);j++)out.push(arr[i]+' vs '+(arr[j]||'BYE'))
 $('#rows').value=out.join('\n');dirty=true})
}
function theme(){
 let t={...s.theme},colors=['blue','red','accent'],nums=['x','y','scale','voice','impact','clock','scene']
 art.innerHTML='<h2>Studio / Design</h2>'+['Ocean','Gold','Classic','Neon','Mono'].map((x,i)=>button('preset'+i,x)).join(' ')+'<section>'+colors.map(k=>input(k,k,t[k],'color')).join('')+'<p>FX <select id="fx">'+opts(['Performance','Balanced','Cinematic','Auto'],t.fx)+'</select>　Transition <select id="transition">'+opts(['Fade','Slide','Wipe','Stinger','None'],t.transition)+'</select></p>'+nums.map(k=>input(k,k,t[k],'number')).join('')+'</section><p>'+L('Geser preview untuk mengatur posisi','Drag preview to position')+'</p>'+button('save','Apply','cta')+button('export','Export JSON')+input('import','Import JSON','','file')
 art.insertAdjacentHTML('beforeend','<hr>'+button('transitionNow','Transition → '+s.scene))
 click('transitionNow',()=>send('transition',{scene:s.scene,value:val('transition')}))
 function read(){for(let k of [...colors,...nums,'fx','transition'])t[k]=nums.includes(k)?+val(k):val(k);render(view,{...s,theme:t},Date.now(),s);dirty=true}
 art.oninput=read
 ;['33c7ff ff546b e7c580','d6b266 a5aab4 ffe9a0','378afa fd4242 ccd0d5','802cff 01ffc2 83fff2','cccccc 777777 ffffff'].forEach((x,i)=>click('preset'+i,()=>{x.split(' ').forEach((v,j)=>$('#'+colors[j]).value='#'+v);read()}))
 view.onpointerdown=e=>{if(tab!==5)return;view.setPointerCapture(e.pointerId);let a=e.clientX,b=e.clientY,x=t.x,y=t.y;view.onpointermove=p=>{if(!view.hasPointerCapture(e.pointerId)||tab!==5)return;$('#x').value=Math.round(x+(p.clientX-a)*100/view.clientWidth);$('#y').value=Math.round(y+(p.clientY-b)*100/view.clientHeight);read()}}
 click('save',()=>send('theme',{theme:t}));click('export',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(t)]));a.download='ayasi.json';a.click()})
 $('#import').onchange=async e=>{try{let v=JSON.parse(await e.target.files[0].text());for(let k of Object.keys(t))if(k in v)$('#'+k).value=v[k];read()}catch{toast('Invalid JSON')}}
}
function historyPanel(){
 art.innerHTML=button('backup','Backup SQLite')+'<h3>Revisions</h3>'+logs.map(x=>'<p>'+button('rev'+x.rev,'↶ '+x.rev)+'　'+esc(x.cmd)+'　'+new Date(x.tm).toLocaleString()+'</p>').join('')+'<h3>Global ban / series</h3>'+s.games.map(g=>g.teams.map(t=>esc(t.name)+'　'+t.picks.map(id=>esc(names[id])).join(' • ')).join('<br>')).join('<hr>')
 logs.forEach(x=>click('rev'+x.rev,()=>confirm('Restore #'+x.rev+'?')&&send('restore',{index:x.rev})))
 click('backup',async()=>{if(!sessionStorage.pin&&!pin())return;let r=await fetch('/backup',{headers:{'x-pin':sessionStorage.pin}});toast(r.ok?'Backup → data/':'PIN?')})
}
let socket
function obs(){
 art.innerHTML='<h2>OBS WebSocket 5</h2>'+input('password','127.0.0.1 • 4455','','password')+button('connect','Connect')+'<p id="obsState"></p><select id="sc"></select>'+button('program','Program')+button('pv','Studio preview')+button('items','Sources')+button('refresh','Status')+'<section id="sources"></section>'
 let state=$('#obsState'),sc=$('#sc'),box=$('#sources')
 click('connect',()=>{
 socket?.close();let ws=socket=new WebSocket('ws://127.0.0.1:4455'),pwd=val('password');$('#password').value=''
 let sendWS=(op,d)=>ws.send(JSON.stringify({op,d})),request=(requestType,requestData={})=>sendWS(6,{requestType,requestId:String(Math.random()),requestData})
 let digest=async str=>btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str)))))
 ws.onclose=()=>{if(ws===socket)state.textContent='Disconnected'}
 ws.onmessage=async e=>{
 let {op,d}=JSON.parse(e.data)
 if(op===0){let a=d.authentication;try{sendWS(1,{rpcVersion:1,eventSubscriptions:0,authentication:a?await digest(await digest(pwd+a.salt)+a.challenge):undefined})}catch{state.textContent='Use localhost'}pwd=''}
 if(op===2){state.textContent='Connected';request('GetSceneList');request('GetStreamStatus')}
 if(op!==7)return
 if(!d.requestStatus.result){toast(d.requestStatus.comment||'OBS error');return}
 let x=d.responseData||{}
 if(x.scenes){sc.innerHTML=opts(x.scenes.map(y=>y.sceneName),x.currentProgramSceneName);box.textContent=''}
 if('outputActive'in x)state.textContent=x.outputActive?'● Streaming':'Connected • idle'
 if(x.sceneItems){box.textContent='';let sceneName=sc.value;for(let y of x.sceneItems){let b=document.createElement('button');b.textContent=(y.sceneItemEnabled?'✓ ':'○ ')+y.sourceName;b.onclick=()=>{request('SetSceneItemEnabled',{sceneName,sceneItemId:y.sceneItemId,sceneItemEnabled:!y.sceneItemEnabled});request('GetSceneItemList',{sceneName})};box.append(b)}}
 }
 click('program',()=>confirm('Program → '+sc.value+'?')&&request('SetCurrentProgramScene',{sceneName:sc.value}));click('pv',()=>request('SetCurrentPreviewScene',{sceneName:sc.value}));click('items',()=>request('GetSceneItemList',{sceneName:sc.value}));click('refresh',()=>{request('GetStreamStatus');request('GetSceneList')});sc.onchange=()=>box.textContent=''
 })
}
