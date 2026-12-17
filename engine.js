// All players use the same Toronto calendar day.
function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
const names=['Windmill','Clocktower','Star Dome','Bakery','Town Hall','Cottage']
const sites=[[197,131],[500,124],[822,130],[174,361],[500,344],[811,369]]
const launch=20803
const editions=[
 {art:'valley',title:'Sunset Valley'},
 {art:'winter',title:'Frostfall'},
 {art:'harvest',title:'Lantern Night'}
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

// A sign on roof i covers i and one other roof. All 20 triples are small
// enough to check directly. Dealing without replacement keeps boards distinct.
const triples=[]
for(let a=0;a<4;a++)for(let b=a+1;b<5;b++)for(let c=b+1;c<6;c++)triples.push([a,b,c])
function coverage(links,picks){
 const hits=names.map(()=>0)
 for(const i of picks){hits[i]++;hits[links[i]]++}
 const count=hits.filter(Boolean).length
 return {hits,count,win:count===6}
}
function boards(){
 const pool=[],links=[]
 function extend(i){
  if(i===6){
   const wins=triples.filter(picks=>coverage(links,picks).win)
   if(wins.length===1)pool.push({links:links.slice(),solution:wins[0]})
   return
  }
  for(let j=0;j<6;j++){
   if(i===j||links[j]===i||links.filter(k=>k===j).length>=2)continue
   links.push(j);extend(i+1);links.pop()
  }
 }
 extend(0)
 const rng=random(315785)
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor((i+1)*rng())
  ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 return pool
}
let deck
function puzzle(day){
 deck??=boards()
 const index=((day-launch)%deck.length+deck.length)%deck.length
 return {...deck[index],edition:editions[rotation(day,3,91356)]}
}
if(typeof module!=='undefined')module.exports={puzzle,boards,coverage,triples,today,resetAt,launch}
