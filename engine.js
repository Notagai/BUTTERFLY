// All players use the same Toronto calendar day.
function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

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

const places=[
 {name:'Rooster',x:10,y:39,default:'The rooster wakes the driver.',choices:['Tickle his beak','Let him sleep'],effects:['The rooster crows early.','The rooster snoozes.'],target:'Cart leaves'},
 {name:'Cat',x:26,y:62,default:'A cat crosses the road.',choices:['Lure her away','Start a chase'],effects:['The cat clears the road.','The cat chases you in circles.'],target:'Cart passes'},
 {name:'Wheel',x:43,y:24,default:'The wheel tips a bucket of water.',choices:['Shake the branch','Blow in a leaf'],effects:['A falling apple tips the bucket early.','A leaf slows the wheel.'],target:'Water falls'},
 {name:'Dog',x:63,y:61,default:'A dog begs for a ride.',choices:['Lead him home','Play with him'],effects:['The dog runs home.','The dog dances around the horse.'],target:'Cart passes'},
 {name:'Bell',x:83,y:21,default:'The bell shakes a lantern loose.',choices:['Wake the bell ringer','Distract the bell ringer'],effects:['The bell rings early.','The bell ringer watches you fly.'],target:'Lantern falls'}
]
const zero=[0,0,0,0,0]
const plans=[]
for(let k=0;k<243;k++){
 const p=zero.map((_,i)=>Math.floor(k/3**i)%3)
 if(p.filter(Boolean).length<=3)plans.push(p)
}
function simulate(b,p){
 const delta=p.map((a,i)=>a?b.shifts[i][a-1]:0)
 const start=4+delta[0],cat=start+2,clear=cat+4+delta[1],pump=clear+2,water=b.water+delta[2]
 const dog=pump+2,leave=dog+4+delta[3],market=leave+2,fall=b.fall+delta[4]
 const wet=pump===water,caught=market===fall
 return {start,cat,clear,pump,water,dog,leave,market,fall,wet,caught,win:wet&&caught,end:Math.max(market,fall)+2}
}
function generate(seed){
 const r=random(seed),int=n=>Math.floor(r()*n)
 for(let k=0;k<2000;k++){
  const b={water:8+int(9),fall:15+int(11),shifts:zero.map(()=>[-1-int(4),1+int(4)])}
  if(b.water===12||b.fall===20||b.water===b.fall-8||b.water+b.shifts[2][1]+2>=b.fall+b.shifts[4][0])continue
  let winner=null
  for(const p of plans){
   if(!simulate(b,p).win)continue
   if(winner||p.filter(Boolean).length<3){winner=null;break}
   winner=p
  }
  if(winner)return b
 }
 return {water:11,fall:18,shifts:[[-4,3],[-1,4],[-3,3],[-2,4],[-1,1]]}
}

function puzzle(day){
 const n=day-launch
 return {...generate(Math.imul(470+n,473921)),edition:editions[(n%3+3)%3]}
}
function changes(p){return p.filter(Boolean).length}
function times(s){return [s.start,s.clear,s.water,s.leave,s.fall]}
function wagon(s,t){
 const track=[[0,52],[s.start,52],[s.cat,166],[s.clear,166],[s.pump,430],[s.dog,523],[s.leave,523],[s.market,830],[s.market+2,1120]]
 for(let i=1;i<track.length;i++){
  const [a,x]=track[i-1],[b,y]=track[i]
  if(t<=b&&b>a)return x+(y-x)*(t-a)/(b-a)
 }
 return t<=0?52:1120
}
function shownWagon(s,t){
 // Stop short of the flames if the market ignites before the cart arrives.
 const x=wagon(s,t)
 if(s.fall>=s.market||t<s.fall)return x
 return Math.min(x,Math.max(wagon(s,s.fall),585))
}
function compare(cart,event){
 const n=cart-event
 return n===0?'Right on time.':'Cart '+Math.abs(n)+'s too '+(n>0?'late.':'early.')
}
function moments(s,p){
 const basic=[s.start,s.clear,s.water,s.leave,s.fall]
 const text=i=>p[i]?places[i].effects[p[i]-1]:places[i].default
 return [
  {t:s.start,i:0,name:'Cart leaves',detail:text(0)},
  {t:s.clear,i:1,name:'Road clears',detail:text(1)},
  {t:Math.max(s.water,s.pump),i:2,name:s.wet?'Cart filled':'Water missed',detail:s.wet?'The tub catches the water.':compare(s.pump,s.water),ok:s.wet},
  {t:s.leave,i:3,name:'Dog steps aside',detail:text(3)},
  {t:Math.max(s.fall,s.market),i:4,name:s.win?'Fire prevented':s.caught?'Empty cart':'Lantern missed',detail:s.win?'The lantern lands in water.':s.caught?'Right place, but the tub was dry.':compare(s.market,s.fall),ok:s.win}
 ].sort((a,b)=>a.t-b.t)
}
if(typeof module!=='undefined')module.exports={plans,puzzle,simulate,changes,times,wagon,shownWagon,compare,moments,launch,today,resetAt}
