// All players use the same Toronto calendar day.
function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
const names=['Clocktower','Windmill','Bakery','Town Hall','Star Dome','Cottage']
const sites=[[500,124],[197,131],[174,361],[500,344],[822,130],[811,369]]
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

// One job per resident. Morning jobs give one parcel to the village.
// Afternoon jobs need a parcel and protect one roof at dusk.
const people=['Pip','Wren','Bea','Otis','Nova','Fern']
const wards={
 Kite:'Catch the spark on a kite string',
 Lantern:'Draw the spark into a lantern',
 Music:'Sing the spark to sleep',
 Birds:'Guide the spark away with birds',
 Fan:'Blow the spark back into the sky',
 Mirror:'Reflect the spark into the stars'
}
const actions={
 Kite:'Fly a kite to catch the spark',Lantern:'Trap the spark in a lantern',
 Music:'Play a tune to put the spark to sleep',Birds:'Call birds to carry the spark away',
 Fan:'Blow the spark away with a fan',Mirror:'Bounce the spark away with a mirror'
}
const purpose={Kite:'fly a kite',Lantern:'light a lantern',Music:'play a tune',Birds:'call the birds',Fan:'make a fan',Mirror:'make a mirror'}
const outcomes={Kite:'The kite catches the spark.',Lantern:'The lantern traps the spark.',Music:'The tune puts the spark to sleep.',Birds:'The birds carry the spark away.',Fan:'The fan blows the spark away.',Mirror:'The mirror reflects the spark.'}
const material={Metal:'a metal part',Seeds:'a handful of seeds',Glass:'a piece of glass',Ribbon:'a ribbon',Paper:'a sheet of paper'}
const supply=(makes,job)=>({makes,job})
const craft=(needs,makes,job)=>({needs,makes,job})
const jobs=[
 [
  supply('Metal','Spare a clock gear'),supply('Ribbon','Untie the bell pull'),supply('Glass','Replace a clock pane'),supply('Paper','Tear off a calendar page'),
  craft('Metal','Music','Ring the little bells'),craft('Ribbon','Kite','Fly the rooftop kite'),craft('Seeds','Birds','Feed the tower pigeons'),
  craft('Glass','Lantern','Light the clock face'),craft('Metal','Mirror','Polish the clock dial'),craft('Paper','Fan','Fold a paper fan')
 ],[
  supply('Seeds','Share a bag of seeds'),supply('Paper','Press pulp into paper'),supply('Ribbon','Trim a sail streamer'),supply('Metal','Salvage a spare cog'),
  craft('Ribbon','Fan','Rig the mill sails'),craft('Paper','Kite','Make a wind kite'),craft('Seeds','Birds','Call the field larks'),
  craft('Glass','Mirror','Angle the loft window'),craft('Metal','Music','Hang wind chimes'),craft('Paper','Lantern','Fold a sky lantern')
 ],[
  supply('Paper','Save the bread wrappers'),supply('Seeds','Save the poppy seeds'),supply('Ribbon','Untie the cake boxes'),supply('Glass','Empty a honey jar'),
  craft('Seeds','Birds','Bake for the sparrows'),craft('Paper','Fan','Pleat the pastry liners'),craft('Glass','Lantern','Light a jar candle'),
  craft('Ribbon','Kite','Tie a tail on a kite'),craft('Metal','Mirror','Buff a serving tray'),craft('Glass','Music','Play a tune on glass jars')
 ],[
  supply('Paper','Collect old posters'),supply('Ribbon','Take down the bunting'),supply('Metal','Lend a medal'),supply('Seeds','Open the granary'),
  craft('Metal','Music','Ring the parade bells'),craft('Paper','Lantern','Make a parade lantern'),craft('Ribbon','Birds','Call the festival doves'),
  craft('Glass','Mirror','Set up the hall mirror'),craft('Paper','Kite','Fold a festival kite'),craft('Metal','Fan','Crank the stage fan')
 ],[
  supply('Glass','Lend a spare lens'),supply('Metal','Dismantle an old compass'),supply('Paper','Share a star chart'),supply('Seeds','Empty the bird feeder'),
  craft('Glass','Mirror','Aim the telescope mirror'),craft('Paper','Kite','Build a comet kite'),craft('Metal','Birds','Lure the magpies'),
  craft('Glass','Music','Tune the crystal chimes'),craft('Ribbon','Fan','Spin the weather vane'),craft('Paper','Lantern','Fold a glowing star')
 ],[
  supply('Ribbon','Unpick a hair bow'),supply('Seeds','Gather sunflower seeds'),supply('Glass','Lend a jam jar'),supply('Metal','Spare a metal button'),
  craft('Ribbon','Kite','Sew a swallow kite'),craft('Seeds','Birds','Feed the finches'),craft('Paper','Lantern','Make a garden lantern'),
  craft('Metal','Mirror','Polish a hand mirror'),craft('Paper','Fan','Fold a garden fan'),craft('Glass','Music','Play the glass harp')
 ]
]
const original='000000'
const plans=Array.from({length:729},(_,i)=>i.toString(3).padStart(6,'0'))
const selected=(p,plan)=>p.options.map((row,i)=>row[plan[i]])
const changes=plan=>plan.slice(0,6).replaceAll('0','').length

// Older saves contain only the six job digits. Optional pairs after ":" are
// helper and maker indices in roof order. Reserve them before auto-delivery.
function pairedPlan(digits,links){
 return digits.slice(0,6)+(links.some(s=>s!=='--')?':'+links.join(''):'')
}
function pairSlots(plan){
 return plan.slice(7).match(/../g)||['--','--','--']
}
function editJob(plan,i,j){
 if(+plan[i]===j)return plan
 return pairedPlan(plan.slice(0,i)+j+plan.slice(i+1,6),pairSlots(plan).map(s=>s.includes(i)?'--':s))
}
function resolve(p,plan){
 const tasks=selected(p,plan)
 const used=new Set(),deliveries=tasks.map(()=>-1),keepers=p.goals.map(()=>-1)
 if(plan.length>6)pairSlots(plan).forEach((pair,k)=>{
  if(pair==='--')return
  const [h,m]=[...pair].map(Number)
  if(tasks[m]?.makes!==p.goals[k].ward||tasks[h]?.makes!==tasks[m].needs||used.has(h))return
  used.add(h);deliveries[m]=h;keepers[k]=m
 })
 tasks.forEach((task,i)=>{
  if(!task.needs||deliveries[i]>=0)return
  const source=tasks.findIndex((other,j)=>other.makes===task.needs&&!used.has(j))
  if(source!==-1){used.add(source);deliveries[i]=source}
 })
 p.goals.forEach(({ward},k)=>{
  if(keepers[k]<0)keepers[k]=tasks.findIndex((task,i)=>task.makes===ward&&deliveries[i]>=0)
 })
 return {tasks,deliveries,keepers,win:keepers.every(k=>k>=0)}
}
// A pair is a shortcut for two ordinary job edits. Preview the actual
// assignment including any jobs that already claim the same material.
function pairsFor(p,plan,k){
 const ward=p.goals[k].ward,choices=[]
 p.options.forEach((row,maker)=>row.forEach((job,j)=>{
  if(job.makes!==ward)return
  p.options.forEach((stock,helper)=>{
   if(maker===helper)return
   const h=stock.findIndex(t=>t.makes===job.needs)
   if(h<0)return
   const digits=[...plan.slice(0,6)];digits[maker]=j;digits[helper]=h
   const links=pairSlots(plan).map(pair=>pair.includes(maker)||pair.includes(helper)?'--':pair)
   links[k]=''+helper+maker
   const next=pairedPlan(digits.join(''),links)
   choices.push({maker,helper,job,plan:next,result:resolve(p,next)})
  })
 }))
 return choices
}
function simulate(p,plan=original){
 const r=resolve(p,plan),events=[]
 let clock=0
 function add(kind,from,to,item,title,text,duration=3.8){
  const e={kind,from,to,item,title,text,start:clock,t:clock+duration*.67,end:clock+duration}
  events.push(e);clock=e.end
  return e
 }
 const {tasks,deliveries,keepers}=r
 tasks.forEach(({needs,makes},i)=>{
  if(!needs)return
  const source=deliveries[i]
  if(source>=0){
   add('supply',source,i,needs,names[source]+' → '+names[i],
    people[source]+' sends '+material[needs]+' so '+people[i]+' can '+purpose[makes]+'.')
  }else{
   const taken=tasks.findIndex(t=>t.makes===needs)
   add('short',-1,i,needs,names[i]+' needs '+needs,
    (taken<0?'Nobody supplies '+needs:needs+' went to the '+names[deliveries.indexOf(taken)])+'. '+people[i]+' can’t '+purpose[makes]+'.')
  }
 })
 const gifts=p.goals.map(({ward,to},i)=>{
  const from=keepers[i],maker=tasks.findIndex(t=>t.makes===ward)
  if(from<0)return add('missing',-1,to,ward,'No '+ward+' for the '+names[to],
    maker<0?'Nobody is going to '+purpose[ward]+'.':names[maker]+' didn’t get '+tasks[maker].needs+' to make '+ward+'.')
  return add('gift',from,to,ward,ward+' for the '+names[to],
   people[from]+' uses '+material[tasks[from].needs]+' to '+tasks[from].job.toLowerCase()+' at the '+names[to]+'.')
 })
 const fire=sites.map(()=>Infinity),parent=sites.map(()=>-1)
 const impacts=p.goals.map(({ward,to},i)=>{
  const from=keepers[i]
  const e=add('spark',from,to,ward,names[to]+(from<0?' catches fire':' avoids the spark'),
   from<0?'Without '+ward+', the spark ignites the roof.':outcomes[ward],3.6)
  e.ward=ward
  if(from<0)fire[to]=e.t
  return e
 })
 const first=impacts.find(e=>e.from<0)
 // Propagate from the earliest reachable neighbour. Give each hop its own beat.
 const arrival=fire.slice(),order=[]
 if(first){
  for(let step=0;step<sites.length;step++){
   let best=Infinity,source,target
   sites.forEach(([x,y],i)=>sites.forEach(([u,v],j)=>{
    if(Number.isFinite(arrival[j]))return
    const d=Math.hypot(x-u,(y-v)*1.35)
    if(d<=365&&arrival[i]+d<best){source=i;target=j;best=arrival[i]+d}
   }))
   if(source===undefined)break
   arrival[target]=best;parent[target]=source;order.push(target)
  }
  for(const to of order){
   const from=parent[to]
   fire[to]=add('spread',from,to,null,names[from]+' → '+names[to],
    'Embers from the '+names[from]+' set the '+names[to]+' alight.',2.7).t
  }
 }
 return {...r,plan,impacts,fire,parent,first,events,gifts,end:Math.round((clock+1.6)*100)/100}
}
// Winning plans need exactly three different crafts and three supplies.
// Prune partial plans as soon as a craft repeats or a fourth parcel appears.
function solutions(options){
 const wins=[],made=new Set(),balance={}
 function visit(i,plan,parcels){
  if(wins.length>1)return
  if(i===6){
   if(Object.values(balance).every(n=>n===0))wins.push(plan)
   return
  }
  options[i].forEach(({needs,makes},j)=>{
   if(needs?made.has(makes):parcels===3)return
   const item=needs||makes,delta=needs?-1:1
   if(needs)made.add(makes)
   balance[item]=(balance[item]||0)+delta
   visit(i+1,plan+j,parcels+(needs?0:1))
   balance[item]-=delta
   if(needs)made.delete(makes)
  })
 }
 visit(0,'',0)
 return wins
}
function puzzle(day){
 const rng=random(Math.imul(day,0x91e10da5))
 const edition=editions[rotation(day,3,91356)]
 function shuffle(a){
  for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[j],a[i]]=[a[i],a[j]]}
  return a
 }
 const keys=Object.keys(wards)
 const sets=keys.flatMap((a,i)=>keys.slice(i+1).flatMap((b,j)=>keys.slice(i+j+2).map(c=>[a,b,c])))
 const needs=shuffle(sets[rotation(day,sets.length,98175)])
 const targets=shuffle([0,1,2,3,4,5])
 const goals=needs.map((ward,i)=>({ward,to:targets[i]}))
 const difficulty=3+Math.floor(rng()*3)
 for(let attempt=0;;attempt++){
  const crafts=jobs.map(pool=>shuffle(pool.filter(t=>needs.includes(t.makes))).slice(0,rng()<.42?1:2))
  const requests=crafts.flat()
  if(needs.some(w=>requests.filter(t=>t.makes===w).length<2))continue
  const options=jobs.map((pool,i)=>{
   const stock=pool.filter(t=>!t.needs&&(attempt>100||requests.some(s=>!crafts[i].includes(s)&&s.needs===t.makes)))
   return shuffle([...crafts[i],...shuffle(stock).slice(0,3-crafts[i].length)])
  })
  if(options.some(row=>row.length<3))continue
  const all=options.flat()
  if(all.some(t=>t.needs&&!options.some(row=>!row.includes(t)&&row.some(s=>s.makes===t.needs))))continue
  const wins=solutions(options)
  if(wins.length!==1)continue
  // Keep the logic intact while varying which errands need to change.
  const changed=shuffle([0,1,2,3,4,5]).slice(0,difficulty)
  const solution=options.map((row,i)=>{
   const correct=+wins[0][i],slot=changed.includes(i)?1+Math.floor(rng()*2):0
   ;[row[correct],row[slot]]=[row[slot],row[correct]]
   return slot
  }).join('')
  const p={edition,goals,options,solution,difficulty}
  if(resolve(p,original).keepers.filter(k=>k>=0).length>1)continue
  return p
 }
}
if(typeof module!=='undefined')module.exports={pairsFor,puzzle,simulate,resolve,plans,original,changes,random,today,resetAt,rotation,launch,names,wards}
