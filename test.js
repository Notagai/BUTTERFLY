const assert=require('node:assert/strict')
const {puzzle,paths,orders,holds,ids,launch,today,resetAt,sounds}=require('./engine.js')
// Cross-check the predicates against the words shown on screen.
function agrees([type,a,b,c],o){
 const x=o.indexOf(a),y=o.indexOf(b),z=o.indexOf(c)
 switch(type){
 case 'before':return y>x
 case 'next':return o[y-1]===a
 case 'between':return o.slice(Math.min(y,z)+1,Math.max(y,z)).includes(a)
 case 'at':return o[b]===a
 case 'adj':return o[x+1]===b||o[x-1]===b
 case 'half':return (b?o.slice(-2):o.slice(0,2)).includes(a)
 case 'gap':return o.slice(Math.min(x,y)+1,Math.max(x,y)).length===c-1
 case 'both':return Math.min(y,z)>x
 case 'later':return Math.max(y,z)<x
 default:throw Error(type)
 }
}
const cases=new Set()
assert.equal(orders.length,120)
assert.equal(new Set(orders.map(x=>x.join())).size,120)
for(let d=launch;d<launch+paths.length;d++){
 const b=puzzle(d)
 assert.equal(new Set(b.sequence).size,5)
 assert(b.sequence.every(x=>sounds[x]))
 assert.equal(new Set(b.witnesses).size,5)
 assert.equal(b.story.length,6)
 assert(b.story.every(Boolean))
 assert.notEqual(b.confirm,b.liar)
 assert.equal(b.clues.length,5)
 assert.equal(b.clues.filter(s=>!agrees(s,ids)).length,1)
 assert(!agrees(b.clues[b.liar],ids))
 cases.add(b.sequence.join())
 let near=new Set(),wins=[]
 for(const o of orders){
  const fails=[]
  b.clues.forEach((s,i)=>{
   const ok=agrees(s,o)
   assert.equal(holds(s,o),ok)
   if(!ok)fails.push(i)
  })
  assert(fails.length>=1)
  if(fails.length===1)wins.push(o)
  if(fails.length===2&&fails.includes(b.liar))near.add(fails.find(x=>x!==b.liar))
 }
 assert.deepEqual(wins,[ids])
 assert.equal(near.size,4)
 assert.notDeepEqual(b.start,ids)
 for(const i of ids)for(const j of ids){
  const drag=b.start.slice(),swap=b.start.slice()
  drag.splice(j,0,...drag.splice(i,1))
  ;[swap[i],swap[j]]=[swap[j],swap[i]]
  assert.notEqual(swap.join(),ids.join())
  assert.notEqual(drag.join(),ids.join())
 }
 assert.equal(today(resetAt(d)-1),d)
 assert.equal(today(resetAt(d)),d+1)
}
assert.equal(cases.size,paths.length)
assert.equal(today(Date.parse('2026-12-16T05:00:00Z')),launch)
assert.deepEqual(puzzle(launch),puzzle(launch))
console.log('PASS',cases.size,'distinct cases,',cases.size*120,'orders, one possible timeline and one liar per case')
