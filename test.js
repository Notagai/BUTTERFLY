const assert=require('node:assert/strict')
const {plans,puzzle,simulate,changes,times,wagon,shownWagon,compare,moments,launch,today,resetAt}=require('./engine.js')
assert.equal(plans.length,131)
assert.equal(new Set(plans.map(String)).size,131)
let visited=new Set(),solutions=new Set(),checked=0
for(let day=launch;day<launch+1096;day++){
 const b=puzzle(day),winners=[]
 visited.add(JSON.stringify(b))
 assert.deepEqual(b,puzzle(day))
 for(const p of plans){
  let s=simulate(b,p)
  const shifts=p.map((a,i)=>a?b.shifts[i][a-1]:0)
  const wet=12+shifts[0]+shifts[1]===b.water+shifts[2]
  const caught=20+shifts[0]+shifts[1]+shifts[3]===b.fall+shifts[4]
  assert.equal(s.wet,wet)
  assert.equal(s.caught,caught)
  assert.equal(s.win,wet&&caught)
  assert.equal(wagon(s,s.pump),430)
  assert.equal(wagon(s,s.market),830)
  assert.equal(wagon(s,s.water)===430,s.wet)
  assert.equal(shownWagon(s,s.fall)===830,s.caught)
  if(s.fall<s.market)assert(shownWagon(s,s.end)<830)
  assert.equal(s.end>Math.max(...times(s)),true)
  assert.equal(moments(s,p).length,5)
  if(s.win)winners.push(p)
  checked++
 }
 assert.equal(winners.length,1)
 assert.equal(changes(winners[0]),3)
 solutions.add(winners[0].join(''))
 assert.equal(today(resetAt(day)-1),day)
 assert.equal(today(resetAt(day)),day+1)
}
assert(visited.size>1000)
assert.equal(today(Date.parse('2026-12-16T05:00:00Z')),launch)
console.log('PASS',checked,'plans,',visited.size,'distinct days,',solutions.size,'winning combinations')
