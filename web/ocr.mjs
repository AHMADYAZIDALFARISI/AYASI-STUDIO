// The automatic lane accepts repeated, monotone observations only.
export function stable(row,previous,current){
 const result={}
 for(let k of ['killscore','turret','lord','turtle','gold'])for(let i of [1,2]){
  let key=k+i,raw=String(row[key]??'').trim()
  if(previous[key]!==row[key])continue
  if(k==='gold'&&/^\d+(\.\d+)?k$/i.test(raw))raw=String(Math.round(parseFloat(raw)*1000))
  if(!/^\d+$/.test(raw))continue
  let n=Number(raw),old=current[key]
  if(n>(k==='gold'?500000:k==='killscore'?200:30))continue
  if(old!=null&&(n<=old||n-old>(k==='gold'?3000:2)))continue
  result[key]=n
 }
 return result
}
