const $=id=>document.getElementById(id)
const api='https://butterfly-scores-notagai.vercel.app/api/run'
const dialog=document.querySelector('dialog')
const keys='butterfly-flight-v1'
const values=[1,3,3,2,1,4,2,4,1,8,5,1,3,1,1,3,10,1,1,1,1,4,4,8,4,10]
let token,session,offset=0,waiting=false,locking=false,retryAt=0,audio,muted=true
async function init(){
 try{
  token=localStorage.getItem(keys)
  if(!token||!/^[0-9a-f]{32}$/.test(token)){
   token=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
   localStorage.setItem(keys,token)
  }
 }catch{$('notice').textContent='Allow browser storage to save your attempt.';return}
 await setupAccount()
 sync('state')
}
async function call(action,extra={}){
 const practice=extra.practice??(session?.practice&&action!=='board'?session.day:0)
 const fields=practice?{practice,prior:action==='start'?[]:(session?.words||[]).map(r=>r[0]),until:session?.until}:{}
 const accessToken=practice?null:await identity()
 const res=await fetch(api,{method:'POST',credentials:'omit',cache:'no-store',body:JSON.stringify({action,token,accessToken,day:session?.day,...fields,...extra}),signal:AbortSignal.timeout(8500)})
 if(res.status===401){$('account').disabled=false;throw Error('Sign in again')}
 if(!res.ok)throw Error('offline')
 const data=await res.json()
 if(!data.state||!data.now)throw Error('Invalid score response')
 offset=data.now-Date.now()
 return data
}
const now=()=>Date.now()+offset
function ping(ok){
 if(muted||!audio)return
 for(const [i,f] of (ok?[523,659,784]:[220,165]).entries()){
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.08
  o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(audio.destination)
  g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.27)
  o.start(t);o.stop(t+.3)
 }
}
function show(title,html){
 $('title').textContent=title;$('content').innerHTML=html
 if(!dialog.open)dialog.showModal()
}
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>{if(session?.state==='playing')$('word').focus()}
$('help').onclick=()=>show('How to play','<p>Find a single word that matches every clue. For “It has pages”, “It tells a story” and “You can borrow it”, try <b>book</b> or <b>novel</b>.</p><p>Every accepted word scores points, adds one clue and refreshes the 30-second clock. Use a new word every time. Answer the seventh clue set or run out of time to finish.</p><p>Each letter earns 2 points. D and G add 1 each, B C M P add 2, F H V W Y add 3, K adds 4, J X add 7 and Q Z add 9. Each distinct letter new to your run adds 2 more.</p><p>Every clue your word fits beyond the first three adds 4, even before that clue appears. The preview excludes clue and Birdwing bonuses.</p><p>Swallowtail starts at 22, Blue Morpho at 30 and Emperor at 38. One word that fits all seven with the highest base letter score becomes Birdwing (+12). Ties are settled once per day for everyone. Common plurals count as the same word and score in the listed form.</p><p>Answers come from curated lists. A reasonable answer can be missing. Try another with no guess penalty.</p><p>One daily run per account, or per browser for guests. The timer keeps going if you leave. Your username and total appear publicly. Guests use generated names.</p>')
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('sound').onclick=()=>{
 try{audio??=new AudioContext();audio.resume();muted=!muted;$('sound').setAttribute('aria-pressed',!muted)
 $('mute').setAttribute('d',muted?'m17 10 5 5m0-5-5 5':'M17 8q4 4 0 8m3-11q7 7 0 14');ping(true)}catch{$('sound').hidden=true}
}
function table(d){
 const rows=d.rows.map(r=>'<div class="entry '+(r.me?'me':'')+'"><span>#'+r.rank+'</span><span>'+r.name.replace(/[^a-z0-9_ ]/gi,'')+(r.me?' (you)':'')+'</span><b>'+r.score+'</b></div>').join('')
 return '<div class="heading">Daily leaderboard <span>'+d.total+' runs</span></div><div class="rows">'+(rows||'<p>No finished runs yet.</p>')+'</div>'
}
$('board').onclick=async()=>{
 if(session?.state==='playing')return
 show('Standings','<p>Loading…</p>')
 try{
  let r=await call('board')
  $('content').innerHTML=table(r)+'<p class="fine">Ranked by total points · Ties share a rank</p>'
 }catch{$('content').textContent='Scores unavailable. Try again.'}
}
function chips(data){
 return data.words.map(([w,p])=>'<span>'+w+' <b>+'+p+'</b></span>').join('')
}
function draw(d,previous){
 const active=d.state==='playing'
 if(dialog.open&&d.state!==previous?.state)dialog.close()
 session=d
 $('calendar').disabled=false
 $('calendar').hidden=active
 $('today').hidden=!d.practice
 $('archiveTools').hidden=active&&!d.practice
 $('next').hidden=!!d.practice
 $('share').hidden=!!d.practice
 $('board').hidden=!!d.practice
 document.body.className=d.state
 goal=Math.max(0,Math.min(1.5,(d.score||0)/100))
 $('day').textContent='FLIGHT #'+String(d.number).padStart(3,'0')+' · '+new Date(d.day*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).toUpperCase()
 if(d.state!=='ready'){
  const zone=['MEADOW','CLOUDS','SUNSET','TWILIGHT','ORBIT','AURORA','STAR GARDEN'][Math.floor(goal*4)]
  $('day').textContent=zone+' · '+Math.round(goal*100)+' KM'
 }
 if(d.practice)$('day').textContent='PRACTICE · '+shortDate(d.day)
 $('intro').hidden=d.state!=='ready';$('results').hidden=d.state!=='over';$('game').hidden=!active
 $('account').disabled=$('board').disabled=$('help').disabled=active
 if(d.state==='ready'){
  $('start').textContent='Play today'
  $('notice').textContent=''+d.name
 }else if(active){
  const n=d.clues.length
  $('progress').textContent=n+' / 7 CLUES'
  $('total').textContent=d.score+' PTS'
  $('question').textContent='One '+(n===3?'':'new ')+'word for all '+n+' clues'
  const changed=previous?.state!==d.state||previous?.words?.length!==d.words.length
  if(changed){
   $('clues').innerHTML=d.clues.map((text,i)=>'<li class="'+(i===n-1&&n>3?'fresh':'')+'"><span>0'+(i+1)+'</span>'+text+'</li>').join('')
   $('used').innerHTML=chips(d)
   $('word').value=''
   if(previous?.state==='playing'){ping(true);celebrate()}
  }
  $('message').textContent=d.error||''
  if(d.error){ping(false);$('word').select()}
  $('word').focus({preventScroll:true})
  preview();clock()
 }else{
  if(previous?.state==='playing'){ping(d.words.length===5);celebrate()}
  $('outcome').textContent=d.words.length===5?'ALL 7 CLUES · FLIGHT COMPLETE':'TIME’S UP · FLIGHT COMPLETE'
  $('score').textContent=d.score+' points'
  $('scored').innerHTML=chips(d)
  $('table').innerHTML=d.practice?'<p>Practice · '+shortDate(d.day)+' · Unranked</p>':table(d)
  $('refresh').textContent=d.practice?'Play again':'Refresh'
  clock()
 }
 reviewWord(d,previous)
}
async function sync(action,extra={}){
 if(waiting)return
 waiting=true
 $('start').disabled=true;$('send').disabled=true
 if(action==='start')$('start').textContent='Taking off…'
 const prev=session
 try{
  const data=await call(action,extra)
  locking=false;retryAt=0
  draw(data,action==='start'?null:prev)
 }catch{
  if(extra.practice){show('Puzzle calendar','<p>Couldn’t load this flight. Close and try again.</p>');return}
  retryAt=Date.now()+3000
  if(!session||session.state==='ready'){
   $('start').textContent='Reconnect'
   $('notice').textContent='Couldn’t reach scores. Tap to retry.'
  }else if(session.state==='playing')$('message').textContent='Reconnecting… The clock keeps running.'
  else $('refresh').textContent='Retry'
 }finally{
  waiting=false;$('start').disabled=false;$('send').disabled=locking
 }
}
function preview(){
 const w=$('word').value.toLowerCase().trim()
 const score=/^[a-z]+$/.test(w)?[...w].reduce((n,c)=>n+values[c.charCodeAt(0)-97]+1,0):0
 const old=(session?.words||[]).map(r=>r[0]).join('')
 const fresh=[...new Set(w)].filter(c=>!old.includes(c)).length
 $('send').textContent=score?'+'+(score+2*fresh)+' est.':'Enter'
}
$('word').oninput=()=>{$('message').textContent='';preview()}
$('answer').onsubmit=e=>{
 e.preventDefault()
 if(!session||session.state!=='playing'||waiting||locking||now()<session.until-30000||now()>=session.until)return
 const word=$('word').value.trim()
 if(!/^[a-z]{2,30}$/i.test(word)){$('message').textContent='Enter a single word.';return}
 sync('guess',{word,step:session.words.length})
}
$('start').onclick=()=>sync(!session||retryAt?'state':'start')
$('refresh').onclick=()=>sync(session?.practice?'start':'state')
$('share').onclick=async()=>{
 let text='BUTTERFLY #'+session.number+' · '+session.score+' points\n'+session.words.map(([,points])=>'+'+points).join('  ')+'\nhttps://notagai.github.io/BUTTERFLY/'
 try{await navigator.clipboard.writeText(text);$('share').textContent='Copied!';setTimeout(()=>$('share').textContent='Share score',1800)}
 catch{show('Your score','<p>'+text.replaceAll('\n','<br>')+'</p>')}
}
function clock(){
 if(!session)return
 const left=session.next-now()
 if(left<=0&&!waiting&&Date.now()>retryAt){sync('state');return}
 if(session.state==='playing'){
  const ms=Math.max(0,session.until-now())
  $('timer').textContent=Math.min(30,Math.ceil(ms/1000))+'s'
  $('bar').style.width=Math.min(100,ms/300)+'%'
  $('game').classList.toggle('urgent',ms<=7000)
  if(ms===0){
   locking=true;$('send').disabled=true
   if(!waiting&&Date.now()>=retryAt)sync('state')
  }else if(retryAt&&Date.now()>=retryAt&&!waiting)sync('state')
 }
 if(session.state==='over'){
  const sec=Math.max(0,Math.ceil(left/1000))
  $('next').textContent='Next flight in '+[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':')
 }
}
addEventListener('visibilitychange',()=>{if(!document.hidden&&session&&!waiting)sync('state')})
setInterval(clock,90);init()

function celebrate(){
 if(reduced)return
 const target=$('game').hidden?$('score'):$('total')
 target.animate([{transform:'scale(1)'},{transform:'scale(1.18)',color:'#fff'},{transform:'scale(1)'}],{duration:400})
 const b=target.getBoundingClientRect()
 for(let i=0;i<14;i++){
  const bit=document.createElement('i')
  bit.className='spark'
  bit.style.left=b.left+b.width/2+'px';bit.style.top=b.top+b.height/2+'px'
  bit.style.background=['#ffcc77','#7ef8dc','#fff4d1'][i%3]
  document.body.append(bit)
  const angle=i*Math.PI/7
  bit.animate([{opacity:1},{transform:'translate('+Math.cos(angle)*65+'px,'+Math.sin(angle)*50+'px)',opacity:0}],{duration:410+i*14,easing:'ease-out'}).onfinish=()=>bit.remove()
 }
}

function reviewWord(d,previous){
 const card=$('review')
 card.hidden=d.state==='ready'
 if(card.hidden)return
 const [word,points,info]=d.words.at(-1)||['',0]
 if(previous?.state===d.state&&previous.words?.length===d.words.length)return
 const tiers=[
  ['Monarch','Common','#ff8147','#ffc576'],
  ['Swallowtail','Uncommon','#20b894','#89ffcb'],
  ['Blue Morpho','Rare','#457bea','#84eaff'],
  ['Emperor','Epic','#ab69ed','#ffb9ef'],
  ['Birdwing','Legendary','#efa126','#fff996']
 ]
 const rank=info?.bird?4:[22,30,38].filter(n=>points>=n).length
 const [species,rarity,base,light]=tiers[rank]
 card.style.setProperty('--accent',word?light:'#82edda')
 $('species').textContent=word?species:'Field notes'
 $('rarity').textContent=word?rarity:'Word score'
 const receipt=$('receipt')
 receipt.replaceChildren()
 function row(label,value){
  const line=document.createElement('div'),amount=document.createElement('b')
  amount.textContent=value
  line.append(label,amount);receipt.append(line)
 }
 if(word){
  row(word,'+'+points+' pts')
  const rare=[...word].filter(c=>values[c.charCodeAt(0)-97]>1)
  const bonus=rare.reduce((n,c)=>n+values[c.charCodeAt(0)-97]-1,0)
  row(word.length+' letters × 2','+'+word.length*2)
  if(rare.length)row('Rare · '+rare.join('').toUpperCase(),'+'+bonus)
  if(info){
   row('New · '+(info.fresh.toUpperCase()||'none'),'+'+info.fresh.length*2)
   row('Fits '+(3+info.depth)+' of 7 clues','+'+info.depth*4)
   if(info.bird)row('Daily Birdwing','+12')
  }
 }else{
  row('Each letter','+2')
  row('Rare letters','+0–9')
  row('New letters','+2 each')
  row('Clues past 3','+4 each')
  row('Daily Birdwing','+12')
 }
 const canvas=$('specimen'),brush=canvas.getContext('2d')
 const start=performance.now()
 cancelAnimationFrame(card.frame)
 function flap(time){
  const t=reduced?1:Math.min(1,(time-start)/1250)
  brush.clearRect(0,0,55,32)
  wing(27,16+Math.round(9*(1-t)**3),t*1.5,2,false,brush,[null,'#0e102a',base,light,'#ffffdc'])
  for(let i=0;i<8+rank*2;i++){
   const a=i*2.4,r=6+Math.sqrt(t)*(16+i%4)
   brush.fillStyle=i%2?light:'#fffadb'
   brush.fillRect(Math.round(27+Math.cos(a)*r),Math.round(16+Math.sin(a)*r*.65),1,1)
  }
  if(t<1)card.frame=requestAnimationFrame(flap)
 }
 flap(start)
 if(previous?.state==='playing'&&d.words.length>previous.words.length){
  if(!reduced)flightScene(species,rarity,word,points,rank,base,light)
 }
 if(!reduced&&word)receipt.animate([{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:340})
}

const utcDate=day=>new Date(day*86400000)
const shortDate=day=>utcDate(day).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'}).toUpperCase()
$('today').onclick=()=>location.reload()
$('calendar').onclick=()=>{
 if(waiting||!session||session.state==='playing')return
 const today=session.calendarDay||session.day
 let html='<p class="archiveNote">Replay the past 30 days for practice. Your daily score stays separate.</p>'
 for(let date=today-30;date<=today;date++){
  const dt=utcDate(date)
  if(date===today-30||dt.getUTCDate()===1){
   if(date!==today-30)html+='</div>'
   html+='<h3>'+dt.toLocaleDateString('en-US',{timeZone:'UTC',month:'long',year:'numeric'})+'</h3><div class="dates">'
   html+=['Su','Mo','Tu','We','Th','Fr','Sa'].map(s=>'<span>'+s+'</span>').join('')+'<i></i>'.repeat(dt.getUTCDay())
  }
  html+='<button data-day="'+date+'" aria-label="'+shortDate(date)+(date===today?' today':' practice')+'" '+(date===today?'class="go"':'')+'>'+dt.getUTCDate()+'</button>'
 }
 show('Puzzle calendar',html+'</div><p class="archiveNote">Gold marks today. Pick a past date to start the 30-second clock. Dates before launch are bonus puzzles.</p>')
 $('content').querySelectorAll('[data-day]').forEach(btn=>btn.onclick=()=>{
  const date=Number(btn.dataset.day)
  dialog.close()
  if(date===today){if(session.practice)location.reload();return}
  sync('start',{practice:date})
 })
}

function flightScene(species,rarity,word,points,rank,base,light){
 const c=$('veil'),g=c.getContext('2d'),start=performance.now()
 const W=c.width=Math.round(innerWidth/2),H=c.height=Math.round(innerHeight/2)
 const size=Math.min(W/76,H/85,5),dark='#191737'
 const clamp=x=>Math.min(1,Math.max(0,x))
 const ease=x=>clamp(x)**2*(3-2*clamp(x))
 const dot=(x,y,r,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),r,r)}
 const pos=t=>{
  const enter=ease(t/.36),exit=ease((t-.72)/.28)
  return [W*(.5-.6*(1-enter)+.64*exit)+Math.sin(t*14)*W*.09*(1-enter+exit),
    H*(.36+.5*(1-enter)-.49*exit)+Math.sin(t*15)*H*.025]
 }
 function butterfly(t,x,y){
  const amplitude=1-ease((t-.28)/.15)+ease((t-.65)/.22)
  const phase=t*48,span=.94-amplitude*(.37+.34*Math.cos(phase))+.055*Math.cos(t*21)
  const z=size*(.36+.64*ease(t/.36)-.8*ease((t-.7)/.3))
  g.save();g.translate(x,y);g.rotate(-.14*Math.sin(t*12)+amplitude*.65);g.scale(z,z)
  for(const side of [-1,1]){
   g.save();g.scale(side*span,1)
   g.transform(1,.15*Math.sin(phase)*amplitude,0,1,0,0)
   for(let j=-11;j<=11;j++){
    const upper=j<2,edge=upper?Math.round(13+rank*.65-((j+7)**2)*.135):Math.round(10-(j-6)**2*.26)
    const inner=upper?Math.max(1,-j-3):Math.max(1,j-6)
    for(let i=inner;i<=edge;i++){
     const vein=upper?(i-j*2)%8===0:(i+j)%6===0
     const rim=i>=edge-2||j===-11||j===11||i===inner
     const spot=i===edge-1&&j%3===0
     const eye=(i-6)**2+(j-6)**2
     let ink=spot?'#fff7ca':rim||vein?dark:i+Math.floor(t*30)%20===12?'#fff':i<6?light:base
     if(rank>0&&eye<=5)ink=eye<=1?light:dark
     dot(i,j,1,ink)
    }
   }
   if(rank===1||rank===4)for(let k=0;k<6;k++)dot(6+k/2,9+k,1,k===5?light:dark)
   g.restore()
   for(let i=0;i<5;i++)dot(side*(1+i*.54),-5-i,1,dark)
  }
  dot(-1,-5,3,9,dark);dot(0,4,1,4,dark);dot(0,-4,1,3,light)
  g.restore()
 }
 function frame(ms){
  const t=clamp((ms-start)/2200)
  if(t>=1){finish();return}
  g.clearRect(0,0,W,H)
  const alpha=ease(t/.12)*(1-ease((t-.84)/.16))
  g.globalAlpha=alpha*.38;dot(0,0,Math.max(W,H),'#0a1035')
  const [x,y]=pos(t)
  const glow=g.createRadialGradient(x,y,0,x,y,size*26)
  glow.addColorStop(0,light);glow.addColorStop(1,'transparent')
  g.globalAlpha=alpha*.68;g.fillStyle=glow;g.fillRect(0,0,W,H)
  for(let i=0;i<42+rank*14;i++){
   const age=(t*3+i*.618)%1,a=i*2.4+t*2
   const [px,py]=pos(Math.max(0,t-age*.24))
   const radius=size*age*(10+i%25)
   g.globalAlpha=(1-age)*alpha
   dot(px+Math.cos(a)*radius,py+Math.sin(a)*radius+age*10,1+i%3,i%2?light:'#fffce1')
  }
  g.globalAlpha=1;butterfly(t,x,y)
  g.globalAlpha=ease((t-.15)/.14)*(1-ease((t-.73)/.15))
  g.textAlign='center';g.lineWidth=3;g.lineJoin='round';g.strokeStyle=dark
  function caption(str,y,px,color){
   g.font=px+'px "Jersey 10",monospace'
   g.strokeText(str,W/2,y,W*.9);g.fillStyle=color;g.fillText(str,W/2,y,W*.9)
  }
  const unit=Math.min(W/13,H/13,27)
  caption(species.toUpperCase(),H*.66,unit*1.45,'#fffce4')
  caption(rarity.toUpperCase(),H*.75,unit,light)
  caption(word+'  +'+points+' pts',H*.85,unit,'#ffffff')
  requestAnimationFrame(frame)
 }
 function finish(){c.hidden=true;document.body.classList.remove('soaring')}
 c.hidden=false;document.body.classList.add('soaring')
 requestAnimationFrame(frame)
}
