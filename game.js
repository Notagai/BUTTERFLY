const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
const stamp=d=>new Date(d*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})

const key=d=>'bf-wings-v1:'+d
let day,board,record,state,hover=-1,effect=null,sound=false,audio,last=0,message=''
const valid=arr=>Array.isArray(arr)&&arr.length<=3&&new Set(arr).size===arr.length&&arr.every(i=>Number.isInteger(i)&&i>=0&&i<6)
function read(d){
 try{
  const r=JSON.parse(localStorage.getItem(key(d)))
  if(r&&valid(r.picks)&&Array.isArray(r.history)&&r.history.every(valid)&&Number.isInteger(r.tries)&&Number.isInteger(r.hints))return r
 }catch{}
 return {picks:[],history:[],tries:0,hints:0,win:false}
}
function save(){
 try{localStorage.setItem(key(day),JSON.stringify(record))}catch{}
}
function won(d){
 if(d===day&&state.win)return true
 if(read(d).win)return true
 try{return ['bf-favours-v1:','bf-day:'].some(k=>JSON.parse(localStorage.getItem(k+d))?.win)}catch{return false}
}
function streak(){
 let d=day-(won(day)?0:1),n=0
 while(d>=launch&&won(d--))n++
 return n
}
function beep(f,d=.14){
 if(!sound)return
 const o=audio.createOscillator(),v=audio.createGain()
 o.connect(v);v.connect(audio.destination);o.type='triangle';o.frequency.value=f
 v.gain.setValueAtTime(.13,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d)
 o.start();o.stop(audio.currentTime+d)
}
$('sound').onclick=()=>{
 audio??=new AudioContext();audio.resume();sound=!sound
 $('sound').textContent=sound?'♫ ✓':'♫';$('sound').title=sound?'Sound on':'Sound off'
 $('sound').setAttribute('aria-pressed',sound);beep(660)
}
function boom(){
 if(!sound)return
 const buf=audio.createBuffer(1,audio.sampleRate*.8,audio.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,4)
 const s=audio.createBufferSource(),lp=audio.createBiquadFilter(),gain=audio.createGain()
 s.buffer=buf;lp.frequency.value=600;gain.gain.value=.42
 lp.frequency.exponentialRampToValueAtTime(70,audio.currentTime+.6)
 s.connect(lp);lp.connect(gain);gain.connect(audio.destination);s.start();beep(65,.7)
}
const full=$('full')
if(!document.fullscreenEnabled)full.hidden=true
full.onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{full.title='Use your browser’s full screen command'}
}
document.addEventListener('fullscreenchange',()=>{
 full.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')
 full.title=full.getAttribute('aria-label')+' (F)'
})

function show(title,body){
 $('panel').innerHTML='<h2 id="title">'+title+'</h2>'+body
 dialog.showModal()
}
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('stats').onclick=()=>show('Your record','<p>'+streak()+' day streak</p><p>Today · '+summary()+'</p><p>Scores stay in this browser. A new puzzle arrives at midnight in Toronto.</p>')
$('help').onclick=()=>{
 const a=0,b=board.links[a]
 show('Protect all six roofs',`<p>Three butterflies can stop the sparks. Tap a building to place one.</p><p>For example, tap <b>${names[a]}</b> to protect both <b>${names[a]}</b> and <b>${names[b]}</b>.</p>
 <p>Choose three signs that use every building name once. Tap a butterfly again to take it back. The third placement checks your answer automatically.</p>`)
}
const buttons=names.map((name,i)=>{
 const b=document.createElement('button')
 b.className='place';b.style.left=sites[i][0]/10+'%';b.style.top=i<3?'47%':'89%'
 b.onclick=()=>pick(i)
 b.onpointerenter=e=>{if(e.pointerType==='mouse')preview(i)}
 b.onfocus=()=>preview(i)
 b.onpointerleave=b.onblur=()=>preview(-1)
 $('map').append(b)
 return b
})
function preview(i){
 hover=i
 showStatus()
 drawVillage(board,record,state,hover,effect,performance.now())
}
const pair=i=>names[i]+' + '+names[board.links[i]]
function summary(){
 const n=record.tries,h=record.hints
 return n+(n===1?' try':' tries')+' · '+h+(h===1?' hint':' hints')
}
function showStatus(){
 const i=hover,full=record.picks.length===3
 let text=message
 if(state.win)text='All six roofs are safe. See you tomorrow!'
 else if(i>=0&&record.picks.includes(i))text='Tap to remove the butterfly at the '+names[i]+'.'
 else if(full&&!message.startsWith('Take back'))text='Tap a butterfly to move it, or choose Undo.'
 else if(i>=0){
  const overlap=[i,board.links[i]].filter(k=>state.hits[k])
  text=overlap.length?names[overlap[0]]+' is already covered.':'Protect '+pair(i)+' with one butterfly.'
 }
 $('status').textContent=text||(record.picks.length?'Choose the next pair.':'Tap three signs. Use each building name once.')
}
function update(){
 const full=record.picks.length===3
 $('phase').textContent=state.count+' / 6 roofs protected'
 $('headline').textContent=state.win?'Village saved!':full?'Try another pair':'Save all six roofs'
 $('lead').textContent=state.win?'Three butterflies caught every spark.':full?'Some roofs overlap. Tap a gold sign to take its butterfly back.':'Tap 3 buildings. Each butterfly protects both roofs on its sign.'
 buttons.forEach((b,i)=>{
  const on=record.picks.includes(i),n=state.hits[i]
  b.className='place'+(on?' chosen':'')+(n===1?' safe':n>1?' extra':full?' missed':'')
  b.setAttribute('aria-pressed',on)
  b.setAttribute('aria-label',pair(i)+(on?', butterfly placed':'')+(n>1?', covered '+n+' times':n?', protected':', unprotected'))
  b.innerHTML=`<span class="sign"><b>${names[i]}</b><span>+ ${names[board.links[i]]}</span>${n||full?'<em>'+(n>1?n+'×':n?'✓':'!')+'</em>':''}</span>`
 })
 $('slots').innerHTML=[0,1,2].map(j=>{
  const i=record.picks[j]
  if(i===undefined)return '<div class="slot empty"><span>'+(j+1)+'</span>'+(j===record.picks.length?'Tap a building…':'—')+'</div>'
  const over=[i,board.links[i]].some(a=>state.hits[a]>1)
  return `<button class="slot ${over?'over':''}" aria-label="${state.win?'Protected':'Remove'} ${pair(i)}" ${state.win?'disabled':''} data-from="${i}"><span>${j+1}</span><b>${pair(i)}</b><i>${state.win?'✓':'×'}</i></button>`
 }).join('')
 for(const b of $('slots').querySelectorAll('button'))b.onclick=()=>pick(+b.dataset.from)
 const missed=names.filter((_,i)=>!state.hits[i])
 const repeated=names.filter((_,i)=>state.hits[i]>1)
 $('feedback').textContent=state.win?summary():full?'Missed: '+missed.join(', ')+'.':repeated.length?'Covered twice: '+repeated.join(', ')+'.':record.picks.length?'Find two more names that haven’t been used.':'Use each building name once.'
 $('feedback').classList.toggle('warn',!!repeated.length)
 $('undo').disabled=!record.history.length
 $('reset').disabled=!record.picks.length
 for(const id of ['undo','reset','hint'])$(id).hidden=state.win
 $('share').hidden=$('replay').hidden=!state.win
 $('tries').textContent=record.tries+(record.tries===1?' try':' tries')
 showStatus()
 drawVillage(board,record,state,hover,effect,performance.now())
}
function start(){
 if(dialog.open)dialog.close()
 day=today();board=puzzle(day);record=read(day)
 state=coverage(board.links,record.picks);record.win=state.win
 effect=null;message='';hover=-1
 $('date').textContent='Daily #'+(day-launch+1)+' · '+stamp(day)+' · '+board.edition.title
 $('scenery').src=board.edition.art+'.jpg'
 $('share').textContent='Share result'
 update()
}
function animate(from){
 const fx=effect={from,start:performance.now(),final:record.picks.length===3}
 if(!fx.final)return
 if(state.win)[523,659,784,1046].forEach((f,i)=>setTimeout(()=>{if(effect===fx)beep(f,.3)},i*145+420))
 else setTimeout(()=>{if(effect===fx)boom()},960)
}
function commit(picks,from=-1,undo=false){
 if(day!==today())return start()
 if(state.win)return
 if(!undo)record.history=record.history.slice(-40).concat([record.picks])
 record.picks=picks;state=coverage(board.links,picks)
 if(picks.length===3&&!undo)record.tries++
 record.win=state.win;hover=-1
 if(from>=0){
  const extra=[from,board.links[from]].find(i=>state.hits[i]>1)
  message=extra===undefined?pair(from)+' protected.':names[extra]+' is covered twice. Try a different pair.'
  beep(350+picks.length*90);animate(from)
 }else{
  effect=null
  message=picks.length?'Choose the next pair.':''
 }
 save();update()
}
function pick(i){
 if(state.win)return
 if(record.picks.includes(i))return commit(record.picks.filter(x=>x!==i))
 if(record.picks.length===3){
  $('status').textContent='Remove a butterfly first. Tap a gold sign or press Undo.'
  return
 }
 commit([...record.picks,i],i)
}
$('undo').onclick=()=>{if(record.history.length)commit(record.history.pop(),-1,true)}
$('reset').onclick=()=>commit([])
$('hint').onclick=()=>{
 if(state.win)return
 const bad=record.picks.find(i=>!board.solution.includes(i))
 const next=board.solution.find(i=>!record.picks.includes(i))
 hover=-1;record.hints++;save()
 message=bad!==undefined?'Take back the butterfly at the '+names[bad]+'.':'Try the '+names[next]+'. It also protects the '+names[board.links[next]]+'.'
 showStatus()
}
$('share').onclick=async()=>{
 const text='Butterfly #'+(day-launch+1)+' · 6/6 roofs saved\n'+summary()+'\nhttps://notagai.github.io/BUTTERFLY/'
 try{await navigator.clipboard.writeText(text);$('share').textContent='Copied!'}catch{show('Your result','<p>'+text.replaceAll('\n','<br>')+'</p>')}
}
$('replay').onclick=()=>{animate(-1);update()}
function countdown(){
 if(day!==today())start()
 const s=Math.max(0,Math.ceil((resetAt(day)-Date.now())/1000))
 $('next').textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function frame(now){
 if(!reduced&&!dialog.open&&now-last>=(effect&&now-effect.start<3100?16:42)){
  drawVillage(board,record,state,hover,effect,now);last=now
 }
 requestAnimationFrame(frame)
}
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
 if(e.key.toLowerCase()==='f'&&!full.hidden)full.click()
 if(e.key.toLowerCase()==='z'&&!state.win)$('undo').click()
})
window.addEventListener('storage',e=>{if(e.key===key(day)||!e.key)start()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)countdown()})
start();countdown();setInterval(countdown,1000);requestAnimationFrame(frame)
