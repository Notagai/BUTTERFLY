const {simulate,puzzle}=require('./engine')
const assert=require('node:assert/strict')
const seen=new Set(),totals=Array(7).fill(0)
let max=0,previous=-1,attempts=0,chains=0
// 30 archive dates, launch day and the following five years.
for(let d=20773;d<=22629;d++){
 const t=performance.now(),p=puzzle(d)
 max=Math.max(max,performance.now()-t)
 const id=JSON.stringify(p.routes)
 assert(!seen.has(id),d+' duplicate')
 seen.add(id)
 assert.notEqual(p.solution[0],previous)
 previous=p.solution[0]
 const wins=[]
 for(let i=0;i<7;i++)for(let j=1;j<=p.limit;j++){
  attempts++
  if(!simulate(p.routes,i,j).events.length)wins.push([i,j])
 }
 assert.deepEqual(wins,[p.solution])
 const events=p.base.events
 assert(events.length>=2)
 assert(events.some((e,i)=>events.slice(0,i).some(q=>q.stop===e.a||q.stop===e.b)))
 chains++
 totals[p.solution[0]]++
}
assert(Math.max(...totals)-Math.min(...totals)<=2)
console.log({unique:seen.size,totals,chains,attempts,max})
