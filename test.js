const {pairsFor,puzzle,simulate,resolve,original,changes,plans,today,resetAt,launch}=require('./engine')
const assert=require('node:assert/strict')

// Independent feasibility test. Do not rely on delivery order or on the
// pruned search used by the generator.
function feasible(p,plan){
 const stock=[],needs=[],made=new Set()
 for(let i=0;i<6;i++){
  const t=p.options[i][plan[i]]
  if(!t.needs)stock.push(t.makes)
  else{needs.push(t.needs);made.add(t.makes)}
 }
 return p.goals.every(g=>made.has(g.ward))&&stock.sort().join()===needs.sort().join()
}
function verifyEvents(run){
 let cursor=0
 for(const e of run.events){
  assert.equal(e.start,cursor)
  assert(e.start<e.t&&e.t<e.end)
  assert(e.title&&!e.text.includes('undefined'))
  cursor=e.end
  if(e.kind==='spread'){
   assert.equal(run.parent[e.to],e.from)
   assert.equal(run.fire[e.to],e.t)
   assert(run.fire[e.from]<e.start)
  }
  if(e.kind==='supply'){
   assert.equal(run.tasks[e.from].makes,e.item)
   assert.equal(run.tasks[e.to].needs,e.item)
  }
 }
 assert(cursor<run.end)
 assert.equal(run.gifts.length,3)
 assert.equal(run.impacts.length,3)
 assert.equal(run.events.filter(e=>e.kind==='spread'||e.kind==='spark'&&e.from<0).length,run.win?0:6)
}
// Every daily solution must be reachable through pair selection alone,
 // even if a competing job would normally grab the supply first.
function checkPairs(p){
 const solved=resolve(p,p.solution)
 for(const order of [[0,1,2],[2,0,1],[1,2,0],[2,1,0],[1,0,2],[0,2,1]]){
  let plan=original
  for(const k of order){
   const maker=solved.keepers[k],helper=solved.deliveries[maker]
   const options=pairsFor(p,plan,k)
   for(const c of options){
    assert.equal(c.result.keepers[k],c.maker)
    assert.equal(c.result.deliveries[c.maker],c.helper)
   }
   plan=options.find(c=>c.maker===maker&&c.helper===helper).plan
  }
  assert.equal(plan.slice(0,6),p.solution)
  assert.equal(changes(plan),p.difficulty)
  assert(resolve(p,plan).win)
 }
}
const ids=new Set(),totals=[0,0,0]
let previous,count=0
for(let day=launch-30;day<=launch+1826;day++){
 const p=puzzle(day)
 checkPairs(p)
 assert.equal(today(resetAt(day)-1),day)
 assert.equal(today(resetAt(day)),day+1)
 assert.equal(new Set(p.goals.map(g=>g.to)).size,3)
 assert.equal(new Set(p.goals.map(g=>g.ward)).size,3)
 assert.equal(p.options.length,6)
 assert(p.options.every(row=>row.length===3&&new Set(row.map(t=>t.job)).size===3))
 if(previous){
  assert.notEqual(previous.edition.art,p.edition.art)
  assert.notEqual(previous.goals.map(g=>g.ward).sort().join(),p.goals.map(g=>g.ward).sort().join())
 }
 previous=p
 const id=JSON.stringify(p.options)
 assert(!ids.has(id))
 ids.add(id)
 const initial=simulate(p,original)
 verifyEvents(initial)
 assert(initial.fire.every(Number.isFinite))
 assert(initial.keepers.filter(k=>k>=0).length<=1)
 const wins=[]
 for(const plan of plans){
  if(day===launch)verifyEvents(simulate(p,plan))
  const r=resolve(p,plan)
  assert.equal(r.win,feasible(p,plan))
  if(r.win)wins.push(plan)
  count++
 }
 assert.deepEqual(wins,[p.solution])
 assert.equal(changes(p.solution),p.difficulty)
 assert(p.difficulty>=3&&p.difficulty<=5)
 totals[p.difficulty-3]++
 const saved=simulate(p,p.solution)
 verifyEvents(saved)
 assert(saved.fire.every(t=>t===Infinity))
 assert.equal(new Set(saved.deliveries.filter(i=>i>=0)).size,3)
 assert.equal(new Set(saved.keepers).size,3)
 if(day%30===0)assert.deepEqual(p,puzzle(day))
}
console.log({days:ids.size,plans:count,byChanges:totals})
