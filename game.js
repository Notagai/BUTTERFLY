const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
const stamp=d=>new Date(d*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const delta=n=>(n>0?'+':'−')+Math.abs(n)+'s'
const maxTries=3,records=new Map()
let day,p,run,time,playing,who,hold,record,rate=1,sound=false,audio,last=performance.now(),lastRender=-100,phase='',pausedByMenu=false
function read(d){
 try{
 let item=localStorage.getItem('bf-day:'+d)
 if(item)return JSON.parse(item)
 if(d===launch&&JSON.parse(localStorage.getItem('valley2:'+d))?.win)return {tries:['4:1'],win:true,legacy:true}
 }catch{}
 return records.get(d)||{tries:[],win:false}
}
function save(){
 records.set(day,record)
 try{localStorage.setItem('bf-day:'+day,JSON.stringify(record))}catch{}
}
function finished(){return record.win||record.tries.length>=maxTries}
function streak(){
 let d=day-(record.win?0:1),s=0
 if(!record.win&&finished())return 0
 while(read(d--).win)s++
 return s
}
function beep(f,d=.14){
 if(!sound)return
 let o=audio.createOscillator(),v=audio.createGain()
 o.connect(v);v.connect(audio.destination);o.type='triangle';o.frequency.value=f
 v.gain.setValueAtTime(.15,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d)
 o.start();o.stop(audio.currentTime+d)
}
$('sound').onclick=()=>{
 audio??=new AudioContext();audio.resume();sound=!sound
 $('sound').textContent=sound?'♫ ✓':'♫';$('sound').title=sound?'Sound on':'Sound off'
 $('sound').setAttribute('aria-pressed',sound);beep(660)
}
function panel(html){
 if(!dialog.open)pausedByMenu=playing
 playing=false;$('panel').innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;refresh()
}
function dismiss(resume=false){
 if(resume&&pausedByMenu)playing=true
 pausedByMenu=false;dialog.close();refresh()
}
$('close').onclick=()=>dismiss(true)
dialog.oncancel=e=>{e.preventDefault();dismiss(true)}
const buttons=sites.map(([x,y],i)=>{
 let b=document.createElement('button')
 b.className='place';b.style.left=x/10+'%';b.style.top=y<200?'45.5%':'82%'
 b.onclick=()=>inspect(i);b.innerHTML='<span>'+names[i]+'</span>'
 $('map').append(b);return b
})
function inspect(i){
 if(finished())return results()
 let incoming=p.base.conflicts.filter(c=>c.to===i)
 let rows=p.base.sparks.filter(s=>s.from===i).map(s=>{
 let others=p.base.sparks.filter(o=>o.to===s.to&&o.from!==i)
 return '<div class="depart '+(others.some(o=>o.t===s.t)?'hot':'')+'"><span>'+names[s.to]+'</span><span>'+s.t+'s</span><span>'+others.map(o=>o.t+'s').join(', ')+'</span></div>'
 }).join('')
 panel('<div class="kicker">Set one clock</div><h2>'+names[i]+'</h2>'+
 (incoming.length?'<p><b>'+incoming.map(c=>names[c.a]+' and '+names[c.b]+' send sparks here at '+c.t+'s.').join(' ')+'</b></p>':'')+
 '<p>Shift all three times in the middle column. Avoid both times on the right in each row.</p><div class="depart detail"><span>Destination</span><span>Ours</span><span>Others</span></div>'+rows+
 '<p class="detail">Red rows show clashes in the original schedule.</p><div class="choices" id="choices"></div><div class="detail">'+attemptText()+' · Each new choice costs one try.</div>')
 for(let s of p.edition.shifts){
 let b=document.createElement('button'),key=i+':'+s
 b.textContent=delta(s)
 if(record.tries.includes(key)){b.className='tried';b.disabled=true;b.textContent+=' ×'}
 b.onclick=()=>attempt(i,s)
 $('choices').append(b)}
}
function attempt(i,s){
 if(day!==today()){start();return}
 record=read(day)
 if(finished())return results()
 let key=i+':'+s
 if(record.tries.includes(key))return inspect(i)
 record.tries.push(key)
 record.win=simulate(p.routes,i,s).conflicts.length===0
 save();dismiss();load(i,s,true,'attempt');beep(670)
}
function attemptText(){
 let n=maxTries-record.tries.length
 return n+' '+(n===1?'try':'tries')+' left'
}
function stats(){
 let n=streak()
 $('streak').textContent=n+' day streak'
 $('stats').textContent=n?'Streak '+n:'Stats'
 $('tries').textContent=finished()?(record.win?'✓ Solved today':'Today complete'):'◆ '.repeat(maxTries-record.tries.length)+'◇ '.repeat(record.tries.length)+'  '+attemptText()
}
function start(){
 day=today();record=read(day);p=puzzle(day)
 if(dialog.open)dismiss()
 $('scenery').src=p.edition.art+'.jpg'
 $('date').textContent='Daily #'+(day-launch+1)+' · '+stamp(day)+' · '+p.edition.title
 $('lead').textContent='Two sparks landing together can destroy the town. Change one clock to save it.'
 if(finished()&&record.win)load(...p.solution,false,'settled')
 else load(-1,0,false,finished()?'settled':'original')
 countdown()
}
function load(i,s,auto,mode){
 who=i;hold=s;run=i<0?p.base:simulate(p.routes,i,s)
 phase=mode;time=0;playing=auto;$('time').max=run.end
 let first=run.conflicts[0]
 $('marker').hidden=!first
 if(first)$('marker').style.left='calc('+first.t*100/run.end+'% - 5px)'
 buttons.forEach((b,k)=>{
 b.firstChild.textContent=names[k]+(k===i?' '+delta(s):'')
 b.className='place'+(k===i?' chosen':'')})
 stats();refresh()
}
function refresh(){
 let first=run.conflicts[0],done=time>=run.end
 let show=first&&time>=first.t
 let status=show?names[first.a]+' and '+names[first.b]+' hit the '+names[first.to]+' together at '+first.t+'s.':
 playing?(first?'Follow the orange sparks to the first blast.':'Checking all 18 arrivals…'):
 who>=0?names[who]+' shifted by '+delta(hold)+'.':'Watch the disaster, then tap a building to inspect its clock.'
 if(finished()&&!playing&&(phase==='settled'||done))status=record.win?'Town saved. Your result is locked in for today.':'All three tries used. See how to save the town.'
 if($('status').textContent!==status)$('status').textContent=status
 buttons.forEach((b,k)=>b.classList.toggle('hit',!!show&&first.to===k))
 $('action').textContent=finished()?'Results':who>=0?'Original':'Hint'
 $('play').textContent=playing?'Ⅱ Pause':done?'▶ Replay':time?'▶ Resume':'▶ Watch'
 $('time').value=time;$('clock').textContent=time.toFixed(1)+'s'
 render(run,time,p.edition.art,performance.now())
}
function settle(){
 playing=false
 if(phase==='attempt'&&finished()){
 phase='settled'
 if(record.win)[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.36),i*120))
 results()
 }else if(phase==='attempt')phase='review'
 refresh()
}
$('time').oninput=e=>{playing=false;time=+e.target.value;if(time>=run.end)settle();else refresh()}
$('back').onclick=()=>{playing=false;time=0;refresh()}
$('play').onclick=()=>{if(time>=run.end)time=0;playing=!playing;refresh()}
$('speed').onclick=()=>{rate=rate===1?2:rate===2?.5:1;$('speed').textContent=rate+'×'}
$('help').onclick=()=>panel('<div class="kicker">One puzzle per day</div><h2>Save the town</h2><p>Every building sends out three sparks. If two hit the same roof at the same second, the blast spreads.</p><p><b>Watch</b> the orange sparks. Find the two buildings that sent them. You can rewind as often as you like.</p><p><b>Tap a sender.</b> Shift its three arrival times by the same amount. Each time must avoid both other arrivals in its row. Only one move works.</p><p>You get three tries. Each starts from the original schedule. A new puzzle arrives at midnight in Toronto.</p>')
$('stats').onclick=()=>{
 let tally=0,played=0
 for(let d=launch;d<=day;d++){
 let r=read(d);if(r.tries.length)played++;if(r.win)tally++}
 panel('<div class="kicker">Your record on this browser</div><h2>'+streak()+' day streak</h2><p>'+tally+' saved · '+played+' played</p><p>Today’s attempts</p>'+
 (record.tries.map(k=>{let [i,h]=k.split(':').map(Number);return '<div class="depart"><span>'+names[i]+'</span><span>'+delta(h)+'</span><span>'+(simulate(p.routes,i,h).conflicts.length?'Clash':'Saved')+'</span></div>'}).join('')||'<p class="detail">No changes yet. Inspect as many buildings as you like.</p>')+
 '<p class="detail">Today’s puzzle closes at midnight Toronto time.</p>')
}
$('action').onclick=()=>{
 if(finished())return results()
 if(who>=0)return load(-1,0,false,'original')
 let c=p.base.conflicts[0]
 panel('<div class="kicker">Free clue</div><h2>Trace the sparks</h2><p>The first blast starts at the '+names[c.to]+' at '+c.t+'s. One of the two senders must change its clock.</p><div class="row" id="senders"></div>')
 for(let i of [c.a,c.b]){
 let b=document.createElement('button');b.textContent=names[i];b.onclick=()=>inspect(i);$('senders').append(b)}
}
function results(){
 let [i,h]=p.solution,n=record.tries.length
 let msg='Butterfly #'+(day-launch+1)+' · '+p.edition.title+' · '+(record.win?n:'X')+'/3\n'+'🟧'.repeat(record.win?n-1:n)+(record.win?'🦋':'')+'⬜'.repeat(3-n)+'\n'+location.origin
 panel('<div class="kicker">Daily #'+(day-launch+1)+' · '+p.edition.title+'</div><h2>'+(record.win?'Town saved!':'Out of time')+'</h2><p>'+(record.win?'Solved in '+n+(n===1?' try':' tries')+'. ':'')+'Moving the <b>'+names[i]+' clock by '+delta(h)+'</b> separates every pair of sparks.</p><div class="row"><button id="share" class="primary">Share score</button><button id="solution">Watch fix</button><button id="original">Original</button></div><p id="copied" class="detail">New puzzle at midnight Toronto time.</p>')
 $('share').onclick=async()=>{try{await navigator.clipboard.writeText(msg);$('copied').textContent='Score copied. No spoilers.'}catch{$('copied').textContent=msg}}
 $('solution').onclick=()=>{dismiss();load(i,h,true,'review')}
 $('original').onclick=()=>{dismiss();load(-1,0,true,'review')}
}
function countdown(){
 if(day!==today())return start()
 let s=Math.max(0,Math.ceil((resetAt(day)-Date.now())/1000))
 $('next').textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function frame(now){
 if(playing){
 let old=time;time=Math.min(run.end,time+Math.min(now-last,100)*rate/715)
 if(run.fire.some(t=>old<t&&time>=t))beep(76,.7)
 if(time>=run.end)settle();else refresh()
 }else if(!reduced&&!dialog.open&&now-lastRender>=42){
 render(run,time,p.edition.art,now);lastRender=now
 }
 last=now;requestAnimationFrame(frame)
}
window.addEventListener('storage',e=>{if(e.key==='bf-day:'+day)start()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)countdown()})
start();setInterval(countdown,1000);requestAnimationFrame(frame)
