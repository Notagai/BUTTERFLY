const assert=require('node:assert/strict')
const {puzzle,coverage,today,resetAt,launch,boards}=require('./engine.js')
const seen=new Set(),pool=boards()
assert.equal(pool.length,3840)
let tested=0
for(let index=0;index<pool.length;index++){
 const day=launch+index
 const {links,solution}=puzzle(day)
 assert.deepEqual(links,pool[index].links)
 assert(!seen.has(links.join('')))
 seen.add(links.join(''))
 links.forEach((to,i)=>{
  assert(Number.isInteger(to)&&to>=0&&to<6)
  assert(to!==i&&links[to]!==i)
  assert(links.filter(j=>j===i).length<=2)
 })
 let wins=[]
 for(let bits=0;bits<64;bits++){
  const picks=links.map((_,i)=>i).filter(i=>bits&(1<<i))
  if(picks.length!==3)continue
  const count=new Set(picks.flatMap(i=>[i,links[i]])).size
  const actual=coverage(links,picks)
  assert.equal(actual.count,count)
  assert.equal(actual.win,count===6)
  if(count===6)wins.push(picks)
  tested++
 }
 assert.deepEqual(wins,[solution])
 for(const a of solution)for(const b of solution)if(a!==b){
  const c=solution.find(i=>i!==a&&i!==b)
  assert.equal(coverage(links,[a]).count,2)
  assert.equal(coverage(links,[a,b]).count,4)
  assert(coverage(links,[a,b,c]).win)
 }
 assert.equal(today(resetAt(day)-1),day)
 assert.equal(today(resetAt(day)),day+1)
}
assert.equal(tested,76800)
assert.equal(today(Date.parse('2026-12-16T05:00:00Z')),launch)
assert.equal(today(Date.parse('2027-07-03T04:00:00Z')),Date.UTC(2027,6,3)/86400000)
console.log('PASS',seen.size,'unique boards,',tested,'triples, all winning orders and Toronto midnights')
