// One beat is a third of a block. A tie costs the yielding driver one beat.
function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function simulate(routes,who=-1,hold=0){
 const cars=routes.map((r,i)=>({...r,start:r.start+(i===who?hold:0),waits:[]}))
 const events=[]
 for(let t=0;t<25;t++){
  const at={}
  cars.forEach((c,i)=>{
   let step=t-c.start-c.waits.length
   if(step<2||step>c.length-2||(step-2)%3)return
   let k=((c.rev?c.length-step:step)-2)/3
   let x=i<3?k:i-3,y=i<3?i:k,key=y*4+x
   if(at[key]===undefined){at[key]=i;return}
   let j=at[key],stop=(x+y)%2?i:j
   cars[stop].waits.push(t)
   events.push({t,x,y,a:j,b:i,stop})
  })
 }
 return {cars,events,end:Math.max(...cars.map(c=>c.start+c.length+c.waits.length))+1}
}
// For a clean trip there can be no first tie. Compare free-flow arrival
// times at every crossing; only a driver in the first tie can fix it.
// A shuffled deck of seven ensures each driver gets equal play. Only the
// front of the deck can swap, so yesterday never depends on a later draw.
function deck(week){
 const rnd=random(Math.imul(week,0x846ca68b)^0x62e4bf79)
 let ids=[0,1,2,3,4,5,6]
 for(let i=6;i>0;i--){
  let j=Math.floor(rnd()*(i+1))
  ;[ids[i],ids[j]]=[ids[j],ids[i]]
 }
 return ids
}
function puzzle(day){
 // Deterministic rerolls for identical route sets found by the calendar audit.
 const salt=[21459,21953,22301,22588].includes(day)?1:0
 const week=Math.floor(day/7),order=deck(week)
 if(order[0]===deck(week-1)[6])[order[0],order[1]]=[order[1],order[0]]
 const target=order[day-week*7]
 const rng=random(Math.imul(day,2747636419)^Math.imul(salt,0x7feb352d))
 let limit=target>=3||rng()<.33?2:3
 const preferred=1+Math.floor(rng()*limit)
 
 // Ease the timing preference first, then shorten the hold menu. Never
 // relax the uniqueness or chain requirements.
 for(let n=0;;n++){
  if(n===14000)limit=2
  const starts=[],rev=[]
  for(let i=0;i<7;i++){rev.push(rng()<.5);starts.push(Math.floor(rng()*7))}
  let hits=0,blocked=0,other=0,bad=false
  for(let a=0;a<3&&!bad;a++)for(let b=3;b<7;b++){
   let diff=starts[a]+3*(rev[a]?6-b:b-3)-starts[b]-3*(rev[b]?2-a:a)
   if(a!==target&&b!==target){if(!diff){bad=true;break}continue}
   if(!diff){hits++;other=a===target?b:a}
   let h=a===target?-diff:diff
   if(h>0&&h<=limit)blocked|=1<<h
  }
  if(bad||!hits)continue
  let left=((2<<limit)-2)&~blocked
  if(!left||(left&(left-1)))continue
  if(n<9000&&left!==(1<<preferred))continue
  const routes=starts.map((start,i)=>({length:i<3?13:10,rev:rev[i],start}))
  if(hits===1&&Array.from({length:limit},(_,h)=>simulate(routes,other,h+1)).some(r=>!r.events.length))continue
  const base=simulate(routes)
  if(base.events.length<2)continue
  if(!base.events.some((e,i)=>base.events.slice(0,i).some(p=>p.stop===e.a||p.stop===e.b)))continue
  return {routes,base,limit,solution:[target,Math.log2(left)]}
 }

}
if(typeof module!=='undefined')module.exports={puzzle,simulate,random}
