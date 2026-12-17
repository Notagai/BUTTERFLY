const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
const key=d=>'bf-echo:'+d
const label=(i)=>sounds[board.sequence[i]][0]
const num=['first','second','third','fourth','last']
let board,day,record,selected=-1,historyStack=[],drag=null,step=-1,stepTime=0,playing=false
let audio,sound=false,lastFrame=-100
function valid(arr){return Array.isArray(arr)&&arr.length===5&&ids.every(i=>arr.includes(i))}
function read(d){
 try{
  const r=JSON.parse(localStorage.getItem(key(d)))
  if(r&&valid(r.order)&&Array.isArray(r.sent)&&r.sent.length<=3&&r.sent.every(valid))return r
 }catch{}
}
function save(){if(day!==today())return start();try{localStorage.setItem(key(day),JSON.stringify(record))}catch{}}
function solved(r){return !!r?.sent.some(o=>o.join('')==='01234')}
function finished(){return solved(record)||record.sent.length>=3}
function streak(){
 function win(d){
  const r=d===day?record:read(d)
  if(solved(r))return true
  try{return ['bf-wings-v1:','bf-favours-v1:','bf-day:'].some(k=>JSON.parse(localStorage.getItem(k+d))?.win)}catch{return false}
 }
 let d=day-(win(day)?0:1),n=0
 while(d>=launch&&win(d--))n++
 return n
}
function show(title,body){
 $('panel').innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+body
 dialog.showModal()
}
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('stats').onclick=()=>show('Your record','<p>'+streak()+' day streak</p><p>Today · '+(solved(record)?'Solved':finished()?'Revealed':'In progress')+' · '+record.sent.length+'/3 tries used</p><p>New case at midnight in Toronto. Results stay in this browser.</p>')
$('help').onclick=()=>show('How to play','<p>All five sounds happened once. Four witnesses told the truth. One gave a false statement.</p><p>Arrange the sounds so exactly four statements are true. You don’t have to name the liar.</p><p>Drag to move a card, or select two to swap. You get three different guesses. A hint clears one witness.</p><p>“Between” can have gaps. “Right before” means nothing came in between. Sound is optional.</p>')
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
  if(sound)play(step>=0&&step<5?board.sequence[step]:'bell')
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
function phrase([type,a,b,c]){
 const n=i=>'<b>'+label(i).toLowerCase()+'</b>'
 switch(type){
  case 'before':return 'The '+n(a)+' came before the '+n(b)+'.'
  case 'next':return 'The '+n(a)+' came right before the '+n(b)+'.'
  case 'gap':return (c===2?'Exactly one sound came':'Exactly two sounds came')+' between the '+n(a)+' and the '+n(b)+'.'
  case 'adj':return 'The '+n(a)+' and the '+n(b)+' were back to back, in some order.'
  case 'at':return 'The '+n(a)+' was the '+num[b]+' sound.'
  case 'half':return 'The '+n(a)+' was one of the '+(b?'last':'first')+' two sounds.'
  case 'between':return 'The '+n(a)+' came between the '+n(b)+' and the '+n(c)+'.'
  case 'both':case 'later':return 'The '+n(a)+' came '+(type==='both'?'before':'after')+' both the '+n(b)+' and the '+n(c)+'.'
 }
}
function notes(){
 const done=finished()
 $('rule').textContent=done?board.witnesses[board.liar]+' lied':'One is lying'
 $('statements').innerHTML=board.clues.map((s,i)=>{
  const tag=done&&board.liar===i?'lie':record.hint&&i===board.confirm?'true':''
  const name=board.witnesses[i]
  return '<div class="witness '+tag+'">'+art(name)+'<strong>'+name+(tag?'<small>'+tag+'</small>':'')+'</strong><p>'+phrase(s)+'</p></div>'
 }).join('')
}
function message(s=''){
 $('status').textContent=s
}
function render(s=''){
 notes()
 const done=finished(),win=solved(record)
 $('hint').hidden=done||record.hint
 $('undo').hidden=done
 $('undo').disabled=!historyStack.length
 $('share').hidden=!done
 $('title').textContent=done?(win?'Case solved':'Case closed'):'Your timeline'
 $('lead').textContent=done?(win?'You found the only possible order.':'Out of tries. Here’s what happened.'):'Put the five sounds in order so four witnesses are right.'
 $('arrange').textContent=done?explain():'Drag a sound or tap two to swap.'
 $('list').className=done?'ended':''
 $('list').innerHTML=(done?ids:record.order).map((id,i)=>{
  const name=board.sequence[id]
  return '<li><span class="number">'+(i+1)+'</span><button class="card" data-index="'+i+'" aria-label="'+num[i]+' sound, '+label(id)+'">'+art(name)+'<span><b>'+label(id)+'</b>'+(done?'<small>'+board.story[i]+'</small>':'')+'</span>'+(done?'':'<i></i>')+'</button></li>'
 }).join('')
 $('check').disabled=false
 $('check').textContent=done?(playing?'Pause':'Replay'):'Check order  ·  '+(3-record.sent.length)+(record.sent.length===2?' try left':' tries left')
 if(!done){
  $('check').disabled=record.sent.some(o=>o.join()===record.order.join())
  message(s||($('check').disabled?'Already tried. Change the order.':record.hint?board.witnesses[board.confirm]+' is telling the truth.':''))
 }else message(board.story[5])
 select(-1)
 if(done)markStep()
}
function explain(){
 const pos=i=>label(i)+' was '+num[i]
 const parts=subjects(board.clues[board.liar]).map(pos)
 return board.witnesses[board.liar]+' lied. '+parts.join('. ')+'.'
}
function select(i){
 selected=i
 Array.from($('list').querySelectorAll('.card')).forEach((b,j)=>{
  b.classList.toggle('picked',i===j)
  if(!finished())b.setAttribute('aria-pressed',i===j)
 })
 if(!finished())$('arrange').textContent=i<0?'Drag a sound or tap two to swap.':'Tap another sound to swap with '+label(record.order[i])+'.'
}
function move(a,b,insert){
 if(finished()||a===b)return
 historyStack.push(record.order.slice())
 const o=record.order
 if(insert)o.splice(b,0,...o.splice(a,1))
 else [o[a],o[b]]=[o[b],o[a]]
 save();render()
}
function cardAt(node){return node?.closest?.('.card')}
const list=$('list')
list.addEventListener('click',e=>{
 const btn=cardAt(e.target)
 if(!btn||drag||today()!==day)return
 const i=+btn.dataset.index
 if(finished()){seek(i,false);return}
 play(board.sequence[record.order[i]])
 if(selected<0||selected===i)select(selected===i?-1:i)
 else{
  move(selected,i,false)
  if(e.detail===0)list.querySelectorAll('button')[i].focus()
 }
})
list.onpointerdown=e=>{
 const b=cardAt(e.target)
 if(e.pointerType==='touch'&&e.target.tagName!=='I')return
 if(!b||finished()||e.button!==0||!e.isPrimary)return
 drag={b,x:e.clientX,y:e.clientY,a:+b.dataset.index,id:e.pointerId}
}
window.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {b,x,y}=drag,dy=e.clientY-y
 if(!drag.moved&&Math.abs(dy)<7)return
 if(!drag.moved){
  b.setPointerCapture(e.pointerId);drag.moved=true;select(-1)
  b.classList.add('moving')
  drag.centers=Array.from(list.children,li=>{const r=li.getBoundingClientRect();return r.top+r.height/2})
 }
 b.style.transform='translateY('+dy+'px)'
 const p=drag.centers[drag.a]+dy,dist=drag.centers.map(c=>Math.abs(p-c))
 drag.to=dist.indexOf(Math.min(...dist))
 Array.from(list.children).forEach((li,i)=>li.classList.toggle('target',i===drag.to&&i!==drag.a))
})
function drop(e){
 if(!drag||e&&drag.id!==e.pointerId)return
 const {b,moved,a,to}=drag;drag=null
 if(!moved)return
 b.style.transform='';b.classList.remove('moving')
 for(const li of list.children)li.classList.remove('target')
 if(e?.type==='pointerup'){
  if(a!==to)move(a,to,true)
  else render()
 }
}
window.addEventListener('pointerup',drop)
window.addEventListener('pointercancel',drop)
window.addEventListener('blur',()=>drop())
$('undo').onclick=()=>{
 if(finished()||!historyStack.length)return
 record.order=historyStack.pop();save();render()
}
$('hint').onclick=()=>{
 if(finished())return
 record.hint=true;save();render()
}
$('check').onclick=()=>{
 if(day!==today())return start()
 if(finished()){
  if(playing)seek(step,false)
  else seek(step>=0&&step<5?step:0,true)
  return
 }
 if(record.sent.some(o=>o.join()===record.order.join()))return
 record.sent.push(record.order.slice());historyStack=[];save()
 if(finished()){render();seek(0,true)}
 else render('More than one statement fails. Try again.')
}
function markStep(){
 const spot=step>=0&&step<5?sounds[board.sequence[step]][1]:board.disaster[1]
 $('caption').classList.toggle('right',spot===3)
 Array.from(list.children).forEach((li,i)=>li.classList.toggle('current',i===step))
 if(finished())$('check').textContent=playing?'Pause':step>=0&&step<5?'Play from here':'Replay'
 $('where').textContent=step>=0&&step<5?'What happened  /  '+(step+1)+' of 5':board.edition.title+'  /  '+(finished()?'Aftermath':'Daily mystery')
 $('headline').textContent=step>=0&&step<5?label(step):board.disaster[0]
}
function seek(i,run){
 step=i;playing=run&&i<5;stepTime=performance.now()
 markStep();play(i<5?board.sequence[i]:'end')
 drawScene(board,step,stepTime,0)
}
$('share').onclick=async()=>{
 const result='Butterfly #'+(day-launch+1)+' · '+board.disaster[0]+'\n'+(solved(record)?record.sent.length:'X')+'/3'+(record.hint?' · Hint used':'')+'\nhttps://notagai.github.io/BUTTERFLY/'
 try{await navigator.clipboard.writeText(result);$('share').textContent='Copied!'}catch{show('Your result','<p>'+result.replaceAll('\n','<br>')+'</p>')}
}
function start(){
 if(dialog.open)dialog.close()
 drop();historyStack=[];selected=-1
 day=today();board=puzzle(day)
 record=read(day)||{order:board.start.slice(),sent:[],hint:false}
 step=-1;playing=false
 $('share').textContent='Share'
 const stamp=new Date(day*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
 $('date').textContent='Case '+String(day-launch+1).padStart(3,'0')+' · '+stamp
 $('scenery').src=board.edition.art+'.jpg'
 render();markStep();drawScene(board,-1,performance.now(),0)
}
function frame(now){
 if(!dialog.open&&!document.hidden){
  const age=(now-stepTime)/1000
  if(playing&&age>=3.3)seek(step+1,true)
  else if(!reduced&&now-lastFrame>=42){drawScene(board,step,now,age);lastFrame=now}
 }
 requestAnimationFrame(frame)
}
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 if(e.key==='Escape')select(-1)
 if(e.key.toLowerCase()==='f'&&!full.hidden)full.click()
 if(e.key.toLowerCase()==='z'&&!finished())$('undo').click()
})
window.addEventListener('storage',e=>{if(!e.key||e.key===key(day))start()})
function rollover(){if(day!==today())start()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollover()})
start();setInterval(rollover,1000);requestAnimationFrame(frame)
