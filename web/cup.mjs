// A match is a pair of stable roster IDs. Reseed by losses after every round.
export function cup(teams,mode) {
 if(teams.length<2||teams.length>32||!['Group','Single','Double'].includes(mode))throw Error('2–32 teams')
 let c={mode,teams:teams.map(({id,name})=>({id,name,w:0,l:0,bye:0})),round:0,pairs:[],results:[],champion:''}
 return next(c)
}
function next(c){
 c.round++
 if(c.mode==='Group'){
  let order=c.teams.map(t=>t.id)
  if(order.length%2)order.push(null)
  if(c.round>=order.length){c.champion=[...c.teams].sort((a,b)=>b.w-a.w)[0].id;return c}
  for(let i=1;i<c.round;i++)order.splice(1,0,order.pop())
  for(let i=0;i<order.length/2;i++)if(order[i]!=null&&order.at(-1-i)!=null)c.pairs.push([order[i],order.at(-1-i)])
 }else{
  let active=c.teams.filter(t=>t.l<(c.mode==='Double'?2:1)).sort((a,b)=>a.l-b.l||b.bye-a.bye)
  if(active.length===1){c.champion=active[0].id;return c}
  if(active.length%2){let i=active.findIndex(t=>t.bye===Math.min(...active.map(x=>x.bye)));active.splice(i,1)[0].bye++}
  for(let i=0;i<active.length;i+=2)c.pairs.push([active[i].id,active[i+1].id])
 }
 return c
}
export function result(c,index,id){
 let pair=c.pairs[index]
 if(!Number.isInteger(index)||!pair||!pair.includes(id))throw Error('Match?')
 for(let t of c.teams)if(pair.includes(t.id))t[t.id===id?'w':'l']++
 c.results.push({round:c.round,pair,id})
 c.pairs.splice(index,1)
 return c.pairs.length?c:next(c)
}
