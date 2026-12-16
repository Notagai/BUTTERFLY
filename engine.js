// All players use the same Toronto calendar day.
function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
const names=['Clocktower','Windmill','Bakery','Town Hall','Star Dome','Cottage']
const sites=[[500,124],[197,131],[174,361],[500,344],[822,130],[811,369]]
const launch=20803
const editions=[
 {art:'valley',title:'Sunset Valley',shifts:[-1,1,2]},
 {art:'winter',title:'Frostfall',shifts:[-2,-1,1]},
 {art:'harvest',title:'Lantern Night',shifts:[-2,1,2]}
]
const dateFormat=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Toronto'})
function today(ms=Date.now()){
 let parts=Object.fromEntries(dateFormat.formatToParts(ms).map(p=>[p.type,p.value]))
 return Date.UTC(+parts.year,+parts.month-1,+parts.day)/86400000
}
function resetAt(d){
 // Midnight is 04:00 UTC during daylight time and 05:00 otherwise.
 let early=(d+1)*86400000+4*3600000
 return today(early)>d?early:early+3600000
}
function rotation(day,count,seed){
 const group=Math.floor((day-launch)/count)
 function deck(g){
  const r=random(Math.imul(g,0x7feb352d)^seed),ids=Array.from({length:count},(_,i)=>i)
  for(let i=count-1;i>0;i--){let j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  return ids
 }
 const a=deck(group)
 if(a[0]===deck(group-1)[count-1])[a[0],a[1]]=[a[1],a[0]]
 return a[day-launch-group*count]
}
function simulate(routes,who=-1,shift=0){
 const sparks=routes.map(r=>({...r,t:r.t+(r.from===who?shift:0)})).sort((a,b)=>a.t-b.t)
 const conflicts=[]
 for(let i=0;i<sparks.length;i++)for(let j=i+1;j<sparks.length;j++){
  let a=sparks[i],b=sparks[j]
  if(a.to===b.to&&a.t===b.t)conflicts.push({t:a.t,to:a.to,a:a.from,b:b.from})
 }
 const fire=sites.map(()=>Infinity),parent=sites.map(()=>-1)
 for(let c of conflicts)fire[c.to]=Math.min(fire[c.to],c.t)
 // The shock wave crosses the meadow at a fixed speed.
 for(let step=0;step<6;step++)sites.forEach(([x,y],i)=>sites.forEach(([u,v],j)=>{
  let d=Math.hypot(x-u,(y-v)*1.35)
  if(d>365||i===j)return
  let arrival=fire[i]+d/265
  if(arrival<fire[j]){fire[j]=arrival;parent[j]=i}
 }))
 return {sparks,conflicts,fire,parent,end:conflicts.length?Math.max(...fire)+2:Math.max(...sparks.map(r=>r.t))+1}
}
function puzzle(day){
 let rng=random(Math.imul(day,0x91e10da5))
 const edition=editions[rotation(day,3,91356)]
 const shifts=edition.shifts
 const origin=rotation(day,6,228390)
 function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.floor(rng()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
 for(;;){
  let ring=shuffle([0,1,2,3,4,5]),offsets=shuffle([1,2,3,4,5]).slice(0,3),routes=[]
  ring.forEach((from,i)=>{
   let times=shuffle([4,5,6,7,8,9,10,11,12])
   offsets.forEach((o,k)=>routes.push({from,to:ring[(i+o)%6],t:times[k]}))
  })
  let at=routes.filter(s=>s.to===origin)
  if(!at.some((a,i)=>at.slice(i+1).some(b=>a.t===b.t)))continue
  let base=simulate(routes)
  if(base.conflicts[0]?.to!==origin)continue
  if(!base.conflicts.length||base.conflicts.length>2||base.conflicts[0].t<6)continue
  if(base.conflicts.length===2&&base.conflicts[0].to===base.conflicts[1].to)continue
  let wins=[]
  let first=base.conflicts[0]
  for(let i of [first.a,first.b])for(let h of shifts){
   if(!simulate(routes,i,h).conflicts.length)wins.push([i,h])
  }
  if(wins.length===1)return {routes,base,edition,solution:wins[0]}
 }
}
if(typeof module!=='undefined')module.exports={puzzle,simulate,random,today,resetAt,rotation}
