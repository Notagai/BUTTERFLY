const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let board,day,record,s,base,p,t=0,playing=false,speed=2,ghost=false,seen=0,travel=null,last=0,lastUI='',lastFrame=0,historyStack=[],sound=false,audio
const key=d=>'bf:lantern:'+d
const format=n=>'0:'+String(Math.floor(n)).padStart(2,'0')
function read(d){
 try{
  const r=JSON.parse(localStorage.getItem(key(d)))
  if(r&&Array.isArray(r.plan)&&plans.some(a=>String(a)===String(r.plan))&&r.plan.every(Number.isInteger)&&r.plan.length===5&&Number.isInteger(r.runs))return r
 }catch{}
 return {plan:zero.slice(),runs:0,hints:0,won:false}
}
function save(){try{localStorage.setItem(key(day),JSON.stringify(record))}catch{}}
function won(d){
 if(read(d).won)return true
 try{
  const old=JSON.parse(localStorage.getItem('bf-echo:'+d))
  return old?.sent?.some(o=>o.join()==='0,1,2,3,4')||['bf-wings-v1:','bf-favours-v1:','bf-day:'].some(k=>JSON.parse(localStorage.getItem(k+d))?.win)
 }catch{return false}
}
function streak(){
 let n=0,d=day-(record.won||won(day)?0:1)
 while(d>=launch&&won(d--))n++
 return n
}
function show(title,body){
 playing=false;travel=null
 $('panel').innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 sync()
}
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('stats').onclick=()=>show('Village records','<p>'+streak()+' day streak</p><p>'+record.runs+' alternate endings watched · '+record.hints+' hints used</p><p>A new village timeline arrives at midnight in Toronto. Progress stays in this browser.</p>')
$('help').onclick=()=>show('Turn back time','<p>Catch the water in the cart, then catch the lantern before it hits the market. Each catch must happen in the same second.</p><p>Tap a name in the village to change an event. The rooster, cat and dog affect the cart. The wheel controls the water. The bell knocks the lantern loose.</p><p>Change up to three events at once. You can replace or undo them freely. Drag the clock to rewind. Ghost shows where the original cart was.</p>')
const full=$('full')
if(!document.fullscreenEnabled)full.hidden=true
full.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()}catch{full.title='Use your browser’s full screen command'}
}
document.addEventListener('fullscreenchange',()=>{
 full.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')
 full.title=full.getAttribute('aria-label')+' (F)'
})
$('sound').onclick=()=>{
 try{
  audio??=new AudioContext();audio.resume();sound=!sound
  $('mute').setAttribute('d',sound?'M17 8q4 4 0 8m3-11q7 7 0 14':'m17 10 5 5m0-5-5 5')
  $('sound').title=sound?'Turn sound off':'Turn sound on'
  $('sound').setAttribute('aria-pressed',sound)
  if(sound)play('bell')
 }catch{$('sound').hidden=true}
}
function play(id){
 if(!sound)return
 function tone(f,end,d,delay=0,type='sine',v=.12){
  let o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime+delay
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(a);a.connect(audio.destination);o.start(t);o.stop(t+d)
 }
 switch(id){
  case 'bell':for(const f of [660,1320,1810])tone(f,f,1,0,'sine',.08);break
  case 'whistle':tone(1720,2140,.48);tone(2100,1960,.24,.13);break
  case 'horn':tone(205,219,.65,0,'sawtooth',.065);tone(305,329,.6);break
  case 'dog':for(const t of [0,.24]){tone(380,82,.23,t,'sawtooth',.065);tone(233,125,.28,t)}break
  case 'cat':tone(460,815,.25,0,'triangle');tone(811,307,.54,.115,'triangle');break
  case 'horse':for(let i=0;i<6;i++)tone(820-58*i,1090-115*i,.19,i*.085,'triangle');break
  case 'glass':for(let i=0;i<12;i++)tone(790+i*198,830+i*179,.32,(i*7%13)*.022,'sine',.042);break
  case 'owl':tone(490,423,.55);tone(435,365,.61,.41);break
  case 'door':tone(111,46,.3,0,'triangle',.35);tone(347,78,.09,0,'sawtooth',.065);break
  case 'drum':tone(170,46,.56,0,'sine',.42);tone(340,40,.16,0,'triangle',.12);break
  default:tone(156,31,.9,0,'triangle',.29)
 }
}

const names=places.map(x=>x.name)
const spots=places.map(({x,y,name},i)=>{
 const b=document.createElement('button')
 b.style.left=x+'%';b.style.top=y+'%';b.className='spot';b.onclick=()=>edit(i)
 $('spots').append(b)
 return b
})
function edit(i){
 if(today()!==day)return start()
 travel=null;playing=false
 const a=places[i],current=p[i],blocked=changes(p)>=3&&!current
 const currentTime=times(s)[i],origin=current?board.shifts[i][current-1]:0
 const desc=[a.default,...a.effects]
 const choices=[0,1,2].map(j=>{
  const n=j?board.shifts[i][j-1]:0,time=currentTime+n-origin
  const duration=n===0?'Original':Math.abs(n)+'s '+(n>0?'later':'earlier')
  return '<button class="choice" data-id="'+j+'" aria-pressed="'+(j===current)+'" '+(blocked&&j?'disabled':'')+'><b>'+(j?a.choices[j-1]:'Leave it alone')+'</b><strong>'+duration+'</strong><span>'+desc[j]+' '+a.target+' at '+format(time)+'.</span></button>'
 }).join('')
 show(a.name,'<p>'+(blocked?'All three changes are in use. Undo one or restore a gold name first.':i<2?'This changes when the cart reaches both the water and the lantern.':i===2?'Only the water changes.':i===3?'This shifts the cart at the market.':'Only the lantern changes.')+'</p>'+choices)
 for(let b of $('panel').querySelectorAll('.choice'))b.onclick=()=>{
  dialog.close()
  const n=+b.dataset.id
  if(p[i]===n)return
  let next=p.slice();next[i]=n
  change(next,i)
 }
}
function updatePlan(){
 s=simulate(board,p)
 $('duration').textContent=format(s.end)
 $('seek').max=s.end
 $('limit').textContent=changes(p)+' / 3 changes'
 $('undo').disabled=!historyStack.length
 $('reset').disabled=!changes(p)
 spots.forEach((b,i)=>{
  const n=p[i]?board.shifts[i][p[i]-1]:0
  b.classList.toggle('changed',!!n)
  b.textContent=names[i]+(n?' '+(n>0?'+':'')+n+'s':'')
  b.title='Change the '+names[i].toLowerCase()
 })
 $('ticks').innerHTML=times(s).map((v,i)=>'<i style="left:'+v/s.end*100+'%" class="'+(p[i]?'marked':'')+'"></i>').join('')
 lastUI=''
}
function change(next,i,undo=false){
 if(today()!==day)return start()
 if(changes(next)>3)return
 if(!undo)historyStack.push(p.slice())
 let before=s,old=t
 p=next;record.plan=p;record.viewed=false;save()
 updatePlan()
 const jump=i<0?0:Math.max(0,Math.min(times(before)[i],times(s)[i])-(i===2?2.5:1.6))
 seen=jump
 seekTo(jump,true,before,old)
}
function seekTo(target,resume=false,from=s,old=t){
 playing=false
 const duration=reduced?0:Math.min(1250,Math.abs(old-target)*110)
 if(duration>60){
  travel={from,start:performance.now(),duration,old,target,resume}
 }else{
  t=target;travel=null;playing=resume;observe()
 }
 sync();paint()
}
function observe(){
 seen=Math.max(seen,t)
 if(t>=s.end-.01){
  t=s.end;playing=false
  if(!record.viewed){
   if(changes(p))record.runs++
   record.viewed=true
   if(s.win){record.won=true;record.solution=p.slice()}
   save()
  }
 }
}
function report(){
 const result=t===s.end
 const initial=!changes(p)&&result
 $('title').textContent=result&&s.win?'Market saved!':'Save the market'
 $('prompt').textContent=travel?(travel.old>travel.target?'Turning back time…':'Moving forward…'):initial?'Rewind, then tap a name in the village to change what happens.':
 result&&s.win?'The water puts out the flame. The market stays open.':
 result&&!s.wet?'The tub was dry. Match the cart and water first.':
 result?'The tub is full. Now match the cart and lantern.':
 changes(p)===3?'Three changes made. Tap a gold name to revise one.':
 'Tap a name in the village to change that moment.'
 $('action').textContent=result&&s.win?'Share this rescue':initial?'↶  Rewind the fire':result?'↶  Rewind again':playing?'Watch the ending':'▶  Play from here'
 $('action').disabled=!!travel
 $('play').textContent=playing?'Ⅱ Pause':result?'▶ Replay':'▶ Play'
 const entries=moments(s,p)
 let active=entries.filter(e=>e.t<=t).at(-1)
 $('chain').innerHTML=entries.map(e=>{
  let done=seen>=e.t,mark=e.i===2||e.i===4
  const i=e.i,a=places[i]
  let name=mark?(i===2?'Water drop':'Falling lantern'):a.name
  let text=e.detail
  if(mark){
   const at=i===2?s.water:s.fall
   const when=i===2?s.pump:s.market
   name=(i===2?'Water ':'Lantern ')+format(at)+(done?' · Cart '+format(when):'')
   text=done?(e.ok?e.name+'!':e.detail):i===2?'Catch the water.':'Catch the lantern.'
  }
  return '<button data-actor="'+i+'" class="event '+(e===active?'now ':'')+(done&&mark?e.ok?'good':'bad':'')+'"><span class="clock">'+(mark?done?e.ok?'✓':'!':'•':format(e.t))+'</span><span><b>'+name+'</b><small>'+text+'</small></span><em>›</em></button>'
 }).join('')
 for(const b of $('chain').children)b.onclick=()=>edit(+b.dataset.actor)
}
function sync(){
 const sig=[...moments(s,p).map(e=>t>=e.t?2:seen>=e.t?1:0),playing,!!travel,t===s.end].join()
 if(sig!==lastUI){lastUI=sig;report()}
 $('time').textContent=format(t)
 $('seek').value=t
 $('rail').style.setProperty('--progress',100*t/s.end+'%')
}
function paint(){
 if(travel){
  const z=travel
  drawWorld(z.from,p,z.old+(z.target-z.old)*Math.max(0,Math.min(1,(performance.now()-z.start)/z.duration)),base,ghost,z.old>z.target)
 }else drawWorld(s,p,t,base,ghost,false,t===s.end&& !playing?performance.now()/1000:0)
}
function frame(now){
 const elapsed=Math.min(.12,(now-last)/1000);last=now
 if(!dialog.open&&!document.hidden){
  if(travel){
   const z=travel,q=Math.min(1,Math.max(0,(now-z.start)/z.duration))
   t=Math.min(s.end,z.old+(z.target-z.old)*q)
   if(q===1){t=z.target;travel=null;playing=z.resume;observe()}
  }else if(playing){
   const prev=t
   t=Math.min(s.end,t+elapsed*speed)
   if(sound){
    for(const [k,id] of [[s.start,'whistle'],[s.clear,'cat'],[s.water,'glass'],[s.leave,'dog'],[s.fall-1,'bell'],[s.fall,s.win?'bell':'boom']]){
     if(prev<k&&t>=k)play(id)
    }
   }
   observe()
  }
  if(now-lastFrame>30){sync();paint();lastFrame=now}
 }
 requestAnimationFrame(frame)
}
function toggle(){
 if(travel){travel=null;playing=false}
 else if(t>=s.end)seekTo(0,true)
 else playing=!playing
 sync()
}
$('play').onclick=toggle
$('back').onclick=()=>seekTo(0)
$('end').onclick=()=>{travel=null;t=Math.max(0,s.fall-1.45);playing=true;observe();sync()}
$('seek').oninput=e=>{travel=null;playing=false;t=+e.target.value;observe();sync();paint()}
$('speed').onclick=()=>{speed=speed===2?4:speed===4?1:2;$('speed').textContent=speed+'×'}
$('ghost').onclick=()=>{ghost=!ghost;$('ghost').setAttribute('aria-pressed',ghost);paint()}
$('reset').onclick=()=>change(zero.slice(),-1)
$('undo').onclick=()=>{if(historyStack.length)change(historyStack.pop(),-1,true)}
$('hint').onclick=()=>{
 const sol=plans.find(a=>simulate(board,a).win)
 const i=p.findIndex((n,i)=>n!==sol[i]&&n!==0)
 const k=i<0?sol.findIndex((n,i)=>n!==p[i]):i
 if(k<0)return show('One more look','<p>Watch the ending to see your rescue.</p>')
 const a=places[k]
 record.hints++;save()
 show('A small nudge','<p>Try the '+a.name.toLowerCase()+'. '+(sol[k]?a.choices[sol[k]-1]+' to make this happen '+(sol[k]===1?'earlier.':'later.'):'Leave it alone this time.')+'</p><button class="primary" id="go">Visit '+a.name+'</button>')
 $('go').onclick=()=>edit(k)
}
$('action').onclick=async()=>{
 if(t===s.end&&s.win){
  const text='Butterfly #'+(day-launch+1)+' · Market saved!\n'+changes(p)+' changes · '+record.hints+' hints\nhttps://notagai.github.io/BUTTERFLY/'
  try{await navigator.clipboard.writeText(text);$('action').textContent='Copied!'}catch{show('Rescue report','<p>'+text.replaceAll('\n','<br>')+'</p>')}
 }else if(t===s.end)seekTo(0)
 else if(playing)$('end').click()
 else toggle()
}
function start(){
 if(dialog.open)dialog.close()
 day=today();board=puzzle(day);record=read(day);p=record.plan.slice()
 base=simulate(board,zero);historyStack=[];playing=false;travel=null
 sky.src=board.edition.art+'.jpg'
 const date=new Date(day*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
 $('date').textContent='Day '+(day-launch+1)+' · '+date
 $('chapter').textContent=board.edition.title+' · The falling lantern'
 updatePlan()
 t=record.viewed||!changes(p)?s.end:0
 seen=t
 sync();paint()
}
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
 if(e.key.toLowerCase()==='f'&&!full.hidden)full.click()
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
 if(e.key.toLowerCase()==='z')$('undo').click()
})
window.addEventListener('storage',e=>{if(e.key===key(day)||!e.key)start()})
function rollover(){if(day!==today())start()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollover()})
start();setInterval(rollover,1000);requestAnimationFrame(frame)
