const {puzzle,simulate,shifts}=require('./engine')
const assert=require('node:assert/strict')
const set=new Set(),totals=Array(6).fill(0)
let moves=0
for(let day=20773;day<=22629;day++){
 let p=puzzle(day),wins=[]
 let id=JSON.stringify(p.routes)
 assert(!set.has(id))
 set.add(id)
 assert(p.base.fire.every(Number.isFinite))
 for(let i=0;i<6;i++)for(let h of shifts){
  let r=simulate(p.routes,i,h)
  assert(Number.isFinite(r.end))
  if(!r.conflicts.length)wins.push([i,h])
  moves++
 }
 assert.deepEqual(wins,[p.solution])
 totals[p.solution[0]]++
}
console.log({unique:set.size,moves,totals})