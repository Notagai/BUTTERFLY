// All players use the same Toronto calendar day.
function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
const sites=[[197,143],[500,138],[822,150],[174,379],[500,354],[811,380]]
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


function shuffle(a,r){
 a=a.slice()
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function permutations(a){
 return a.length?a.flatMap(x=>permutations(a.filter(y=>y!==x)).map(rest=>[x,...rest])):[[]]
}
const ids=[0,1,2,3,4],orders=permutations(ids)
function holds([type,a,b,c],order){
 const x=order.indexOf(a),y=order.indexOf(b),z=order.indexOf(c)
 switch(type){
  case 'next':return x+1===y
  case 'gap':return Math.abs(x-y)===c
  case 'adj':return Math.abs(x-y)===1
  case 'before':return x<y
  case 'at':return x===b
  case 'half':return b===0?x<2:x>2
  case 'between':return (x-y)*(x-z)<0
  case 'both':return x<y&&x<z
  case 'later':return x>y&&x>z
 }
}
function statements(){
 const all=[]
 for(const a of ids){
  for(const b of ids){
   all.push(['at',a,b])
   if(b<2)all.push(['half',a,b])
   if(a===b)continue
   all.push(['next',a,b],['before',a,b])
   if(a<b)all.push(['adj',a,b],['gap',a,b,2],['gap',a,b,3])
   for(const c of ids)if(c!==a&&c>b)for(const t of ['between','both','later'])all.push([t,a,b,c])
  }
 }
 return all.map(s=>({s,yes:orders.map(o=>holds(s,o))}))
}
// A single drag preserves the relative order of the other four sounds.
// A single swap leaves at least three sounds in their original places.
const starts=orders.filter(o=>o.filter((x,i)=>x===i).length<3&&
 ids.every(id=>o.filter(x=>x!==id).join('')!==ids.filter(x=>x!==id).join('')))
const library=statements(),truths=library.filter(t=>t.yes[0]),lies=library.filter(t=>!t.yes[0])
function subjects([t,a,b,c]){
 return ['at','half'].includes(t)?[a]:['between','both','later'].includes(t)?[a,b,c]:[a,b]
}
// Work in chronological indices. A lie must fail in every order that
// satisfies any three of the four true statements.
function generate(r){
 for(let pass=0;pass<3000;pass++){
  const t=shuffle(truths,r).slice(0,4)
  if(new Set(t.map(x=>x.s[0])).size<3)continue
  const mentions=t.flatMap(x=>subjects(x.s))
  if(new Set(mentions).size<5||mentions.length>9)continue
  let near=[],mask=0,unique=true
  for(let i=1;i<120;i++){
   let failed=0
   for(let j=0;j<4;j++)if(!t[j].yes[i])failed|=1<<j
   if(!failed){unique=false;break}
   if((failed&(failed-1))===0){near.push(i);mask|=failed}
  }
  if(!unique||mask!==15||near.length<7)continue
  for(const l of shuffle(lies,r)){
   if(near.some(i=>l.yes[i]))continue
   const set=[...t,l],types=set.map(x=>x.s[0])
   if(types.filter(x=>x==='at').length>1||new Set(types).size<4)continue
   if(set.filter(x=>subjects(x.s).length===3).length>1)continue
   if(set.filter(x=>subjects(x.s).length===1).length>2)continue
   if(set.filter(x=>x.s[0]==='next').length>1)continue
   if(t.some(x=>!x.yes.some((v,i)=>v&&l.yes[i])))continue
   if(new Set(set.map(x=>subjects(x.s).sort().join(''))).size!==5)continue
   if(ids.some(i=>set.filter(x=>subjects(x.s).includes(i)).length>3))continue
   return shuffle(set.map(x=>x.s),r)
  }
 }
 return shuffle([['next',3,4],['between',1,0,4],['half',1,0],['gap',4,2,2],['at',0,2]],r)
}
// Each sound has an opening, possible reactions and a final consequence.
// Only paths with a written transition for every step are playable.
const sounds={
 bell:['Bell',1,'A butterfly tickled the bell ringer’s nose. He sneezed and yanked the rope.'],
 dog:['Dog',5,'A butterfly landed on a sleeping dog’s nose. He woke up barking.'],
 glass:['Glass',3,'The baker reached for a butterfly on the sill and knocked a glass to the floor.'],
 door:['Door',4,'A child rushed out after a butterfly. The heavy door slammed behind her.'],
 horse:['Horse',0,'A butterfly brushed the mare’s eye. She reared with a whinny.'],
 horn:['Horn',2,'A butterfly settled on a brass horn. Its owner blew a note to shoo it away.'],
 drum:['Drum',4,'A drummer tried to catch a butterfly under his hat. He hit the drum instead.'],
 owl:['Owl',2,'A butterfly fluttered into the rafters and woke a very vocal owl.'],
 whistle:['Whistle',0,'A butterfly startled the referee. He blew his whistle mid-game.'],
 cat:['Cat',3,'A butterfly slipped through the bakery window. The cat pounced and yowled.']
}
const responses={
 bell:{
 dog:'The dog mistook the chime for his dinner bell and barked.',
 door:'Hearing the bell, the mayor dashed out and slammed the door.',
 horse:'The deep clang startled the mare. She whinnied.',
 owl:'The ringing shook the owl awake. It hooted in protest.',
 drum:'The drummer took the bell as his cue and struck the drum.',
 glass:'The baker jumped at the clang and dropped a glass.'},
 dog:{
 cat:'The barking dog chased the cat onto a fence. She hissed and yowled.',
 horse:'The dog ran barking at the mare’s heels. She whinnied.',
 door:'The mayor slammed the door to keep the barking dog outside.',
 whistle:'The dog’s owner blew a whistle to call him back.',
 owl:'The barking woke an owl in the eaves. It hooted.',
 glass:'The baker flinched at the barking. A glass slid off the tray.'},
 glass:{
 cat:'The shattering glass sent the cat scrambling away with a yowl.',
 dog:'The dog heard glass breaking and barked at the window.',
 door:'A neighbour heard the crash and slammed the door on the way out.',
 whistle:'A guard heard the glass break and blew a warning whistle.',
 horn:'Hearing the crash, the lookout sounded the alarm horn.',
 horse:'The mare heard the crash through an open window and whinnied.'},
 door:{
 bell:'The slamming door shook a loose shop bell. It rang out.',
 glass:'The impact shook a glass off a narrow shelf.',
 owl:'The slam woke the owl above the doorway. It hooted.',
 cat:'The slam startled the cat on the step. She yowled.',
 drum:'The door struck a drum leaning against the wall.',
 dog:'The dog heard the door slam and barked at the empty step.'},
 horse:{
 bell:'The mare tugged her reins, catching the rope of a market bell.',
 glass:'The mare bumped a stall and sent a glass crashing to the cobbles.',
 cat:'The cat dodged a hoof and yowled from under a cart.',
 whistle:'A guard saw the loose mare and blew a whistle to clear the road.',
 horn:'The mare veered into the parade. A musician sounded a warning on his horn.',
 drum:'The mare kicked a parade drum. A deep boom echoed across the square.'},
 horn:{
 door:'The mayor slammed the door to shut out the blaring horn.',
 dog:'The dog barked back at the horn.',
 drum:'The drummer mistook the horn for the start of the march.',
 horse:'The horn startled the mare. She whinnied and backed into the street.',
 bell:'The bell ringer mistook the horn for an alarm and rang the bell.',
 owl:'The horn woke an owl in the tower. It hooted twice.'},
 drum:{
 horse:'The mare heard the booming drum and whinnied.',
 dog:'The dog barked at the sudden thump.',
 glass:'The drumbeat made a glass wobble off a table.',
 owl:'The boom woke an owl in the roof. It hooted.',
 horn:'The horn player heard the beat and joined in.',
 cat:'The thump startled the cat under the stage. She yowled.'},
 owl:{
 whistle:'A child tried to copy the hoot with a whistle.',
 cat:'The cat heard the owl and yowled up at the roof.',
 dog:'The dog barked into the branches at the hooting owl.',
 bell:'The owl swooped down and landed on a hanging bell. It chimed.',
 glass:'The owl swept past a windowsill and tipped a glass off the edge.',
 door:'A startled guard slammed the door on the swooping owl.'},
 whistle:{
 dog:'The dog barked at the familiar whistle.',
 horse:'The mare heard the whistle and whinnied for her rider.',
 drum:'A drummer mistook the whistle for his cue and struck the drum.',
 door:'The mayor heard the whistle and slammed the door on the way outside.',
 horn:'The lookout answered the whistle with a blast of his horn.',
 bell:'The bell ringer took the whistle for a signal and pulled the rope.'},
 cat:{
 glass:'The cat leapt to a counter and knocked a glass to the floor.',
 dog:'The dog heard the cat and started barking.',
 horse:'The cat darted under the mare, who reared and whinnied.',
 bell:'The cat tangled her paws in a shop bell cord. It rang.',
 drum:'The cat jumped onto a parade drum with a hollow thud.',
 door:'The baker slammed the door to keep the cat out of the kitchen.'}
}
const disasters={
 bakery:['The bakery fire',3,'fire'], tower:['The tower fire',1,'fire'], mill:['The mill fire',0,'fire'],
 dark:['The great blackout',4,'dark'], dome:['The observatory fire',2,'fire'], flood:['The village flood',5,'flood']
}
const endings={
 bell:[['dark','The bell ringer pulled too hard. A loose beam fell across the power line.'],['tower','The swinging bell knocked a lantern onto the wooden stairs.']],
 dog:[['bakery','The baker turned to quiet the dog. A towel slipped onto the hot stove.'],['flood','The gatekeeper left to quiet the dog. The canal overflowed into the lane.']],
 glass:[['bakery','The baker swept up the shards and forgot a pan on the stove. It caught fire.'],['dark','A startled electrician dropped a tool into the generator. The lights went out.']],
 door:[['tower','The slam knocked a lamp off its hook. The tower curtains caught fire.'],['dark','The slamming door hit the main power switch. The village went dark.']],
 horse:[['flood','The runaway mare pulled a post out of the riverbank. The floodgate swung open.'],['mill','The mare overturned a lantern cart beside the mill. The dry hay caught fire.']],
 horn:[['dome','The astronomer spun around at the sound. Her lamp fell onto the star charts.'],['dark','A crane operator looked up at the horn. The load swung into the power line.']],
 drum:[['tower','A tower guard jumped at the boom and dropped his lamp on the stairs.'],['mill','The miller startled at the boom. His lantern fell into the straw.']],
 owl:[['dark','The owl landed on a rotten power pole. It snapped under the extra weight.'],['dome','The owl flew into the observatory. Its wing tipped a candle onto the charts.']],
 whistle:[['flood','The canal keeper mistook the whistle for the signal to open the floodgate.'],['mill','The miller ran to the whistle, leaving a candle to burn down to the table.']],
 cat:[['bakery','The cat knocked a candle into a basket of paper bags. The bakery caught fire.'],['flood','The cat landed on the gate lever. Water rushed down the lane.']]
}
function stories(){
 const paths=[]
 function walk(path){
  const last=path.at(-1)
  if(path.length===5){paths.push(path);return}
  for(const b of Object.keys(responses[last]))if(!path.includes(b))walk([...path,b])
 }
 for(const a of Object.keys(sounds))walk([a])
 return shuffle(paths,random(47319))
}
const paths=stories()
const people=['Mira','Finn','Ada','Theo','Nell','Pip','Iris','Otis','June','Sol']
function puzzle(d){
 const n=d-launch,r=random(Math.imul(n,93199)+43217)
 const sequence=paths[((n%paths.length)+paths.length)%paths.length]
 const [end,ending]=endings[sequence[4]][Math.floor(r()*2)]
 const clues=generate(r).map(s=>{
  const [t,a,b,c]=s
  if(['adj','gap'].includes(t)&&r()<.5)return [t,b,a,c]
  if(['between','later','both'].includes(t)&&r()<.5)return [t,a,c,b]
  return s
 })
 const liar=clues.findIndex(s=>!holds(s,ids))
 const witnesses=shuffle(people,r).slice(0,5)
 const confirm=shuffle(ids.filter(i=>i!==liar),r)[0]
 const start=shuffle(starts,r)[0]
 const story=sequence.map((x,i)=>i?responses[sequence[i-1]][x]:sounds[x][2]).concat(ending)
 return {sequence,clues,liar,witnesses,confirm,start,story,disaster:disasters[end],edition:editions[rotation(d,3,91356)]}
}
if(typeof module!=='undefined')module.exports={puzzle,paths,orders,holds,ids,launch,today,resetAt,sounds}
