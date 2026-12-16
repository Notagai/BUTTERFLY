const $=id=>document.getElementById(id),letters='ABCDEFG',dialog=document.querySelector('dialog')
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000)
const stamp=d=>new Date(d*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
let day,p,run,time,playing,who,hold,edit,record,rate=1,sound=false,audio,hints=0,positions=[],announce='',won=false
function read(d){try{return JSON.parse(localStorage.getItem('butterfly1:'+d))||{tries:[]}}catch{return {tries:[]}}}
function save(){try{localStorage.setItem('butterfly1:'+day,JSON.stringify(record))}catch{}}
function beep(freq,dur=.12){
 if(!sound)return
 let o=audio.createOscillator(),v=audio.createGain()
 o.connect(v);v.connect(audio.destination);o.type='triangle';o.frequency.value=freq
 v.gain.setValueAtTime(.15,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur)
 o.start();o.stop(audio.currentTime+dur)
}
$('sound').onclick=()=>{audio??=new AudioContext();audio.resume();sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off';beep(700)}
function openPanel(html){playing=false;$('content').innerHTML=html;$('play').textContent='▶';if(!dialog.open)dialog.showModal()}
$('close').onclick=()=>dialog.close()
function start(d){
 day=d;p=puzzle(d);town(d);record=read(d);hints=0;who=-1;hold=1
 $('date').textContent=(d===today()?'Daily':'Archive')+' / '+stamp(d)
 $('cars').innerHTML='';$('holds').innerHTML=''
 p.routes.forEach((r,i)=>{
 let b=document.createElement('button')
 b.textContent=letters[i]+(i<3?r.rev?'←':'→':r.rev?'↑':'↓')
 b.style.background=colors[i];b.style.padding='3px 5px'
 b.title='Departs at '+r.start+'s';b.onclick=()=>select(i);$('cars').append(b)})
 for(let i=1;i<=p.limit;i++){
 let b=document.createElement('button');b.textContent='+'+i+'s';b.onclick=()=>{hold=i;update();beep(420+i*80)};$('holds').append(b)}
 update();loadRun(false,!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function select(i){who=i;update();draw();beep(390+i*45)}
function update(){
 for(let [i,b] of [...$('cars').children].entries())b.setAttribute('aria-pressed',who===i)
 for(let [i,b] of [...$('holds').children].entries())b.setAttribute('aria-pressed',hold===i+1)
 $('go').disabled=who<0
 $('go').textContent=who<0?'Run change ▶':(record.tries.includes(who+':'+hold)?'Replay ':'Run ')+letters[who]+' +'+hold+'s ▶'
 $('score').textContent=(record.win?'✓ Solved · ':'')+record.tries.length+ (record.tries.length===1?' try':' tries')
 $('hint').textContent=record.win?'Results':'Get a hint'
}
let compare=false
function loadRun(changed,auto=true,dual=false){
 compare=dual
 $('scenes').classList.toggle('compare',dual)
 edit=changed?letters[who]+' +'+hold+'s':'Original'
 run=changed?simulate(p.routes,who,hold):p.base
 $('after').textContent=edit
 if(dual)run.end=Math.max(run.end,p.base.end)
 time=0;playing=auto;won=false
 $('time').max=run.end
 $('marks').innerHTML=(dual?p.base:run).events.map(e=>'<i style="left:'+100*e.t/run.end+'%"></i>').join('')
 Array.from($('marks').children).forEach((mark,i)=>{
 let event=(dual?p.base:run).events[i]
 mark.title=jam(event);mark.onclick=()=>jump(event)
 })
 announce='';draw()
}
$('go').onclick=()=>{
 if(who<0)return
 let key=who+':'+hold
 if(!record.win&&!record.tries.includes(key))record.tries.push(key)
 save();update();loadRun(true);beep(540)
}
$('original').onclick=()=>loadRun(false)
$('time').oninput=e=>{playing=false;time=+e.target.value;draw()}
$('play').onclick=()=>{if(time>=run.end)time=0;playing=!playing;draw()}
$('back').onclick=()=>{time=0;playing=false;draw()}
$('speed').onclick=()=>{rate=rate===1?2:rate===2?.5:1;$('speed').textContent=rate+'×'}
function jam(e){return letters[e.a]+' + '+letters[e.b]+' at '+e.t+'s · '+letters[e.stop]+' waits 1s'}
function jump(e){dialog.close();playing=false;time=e.t;draw()}
function crossingTable(){
 let html='<table><caption>Scheduled crossing times (s)</caption><tr><th></th>'
 for(let x=0;x<4;x++)html+='<th style="background:'+colors[x+3]+'">'+letters[x+3]+'</th>'
 for(let y=0;y<3;y++){
 html+='</tr><tr><th style="background:'+colors[y]+'">'+letters[y]+'</th>'
 for(let x=0;x<4;x++){
 let a=run.cars[y],b=run.cars[x+3]
 let h=a.start+2+3*(a.rev?3-x:x),v=b.start+2+3*(b.rev?2-y:y)
 html+='<td '+(h===v?'style="background:#ffb296"':'')+'>'+h+'/'+v+'</td>'
 }}
 return html+'</tr></table><p>Row driver / column driver, before any waits. Matching times are highlighted. A wait shifts every later crossing for that driver.</p>'
}
$('report').onclick=()=>{
 openPanel('<h2>'+edit+'</h2><p>Tap a jam to inspect it.</p>'+run.events.map((e,i)=>'<button data-i="'+i+'">'+jam(e)+'</button>').join('')+'<p>Departures in seconds</p>'+run.cars.map((c,i)=>letters[i]+' '+c.start+'s').join(' · ')+crossingTable())
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>jump(run.events[b.dataset.i]))
}
$('help').onclick=()=>openPanel('<h2>Morning rush</h2><p>Seven drivers cross town in straight lines. When two reach the same crossing at the same second, one waits a second. That can cause another jam down the road.</p><p>1. Watch the original trip. Red marks on the timeline show jams. Pause, drag or use the jam log.</p><p>2. Pick one driver and delay their departure by the selected number of seconds. Each run starts from the original schedule.</p><p>3. Finish with zero jams. Only one change works. Replaying a change is free.</p><p>A fresh town schedule arrives at local midnight.</p>')
$('hint').onclick=()=>{
 if(record.win)return results()
 let e=p.base.events[0]
 hints=Math.min(3,hints+1);record.hinted=true;save()
 openPanel('<h2>Hint '+hints+' / 3</h2><p>'+['Start with the earliest jam. Changing anyone who arrives later cannot prevent it.','The first jam is between '+letters[e.a]+' and '+letters[e.b]+'. Test what happens one crossing farther along.','Delay '+letters[p.solution[0]]+'. Check the other roads for new conflicts as you shift its start.'][hints-1]+'</p><button id="inspect">See first jam</button>')
 $('inspect').onclick=()=>{loadRun(false,false);jump(e)}
}
$('past').onclick=()=>{
 let t=today()
 openPanel('<h2>Archive</h2><p>Today and the last 30 days. ✓ marks a solve.</p><div id="archive"></div>')
 for(let i=0;i<=30;i++){
 let d=t-i,b=document.createElement('button')
 b.textContent=(read(d).win?'✓ ':'')+(i?stamp(d).split(',')[0]:'Today')
 b.onclick=()=>{dialog.close();start(d)};$('archive').append(b)}
}
function results(){
 let count=record.tries.length
 let msg='Butterfly · '+stamp(day)+' · '+p.base.events.length+' jams → 0 in '+count+(count===1?' try':' tries')+(record.hinted?' (hint)':'')
 openPanel('<h2>All clear!</h2><p>'+msg+'</p><p>'+letters[p.solution[0]]+' left '+p.solution[1]+'s later. All seven drivers made it across town without stopping.</p><button class="primary" id="copy">Share score</button><button id="again">Compare trips</button><button id="another">Play another day</button><p id="share"></p>')
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(msg+' '+location.origin);$('share').textContent='Copied!'}catch{$('share').textContent=msg}}
 $('again').onclick=()=>{dialog.close();[who,hold]=p.solution;update();loadRun(true,true,true);won=true}
 $('another').onclick=$('past').onclick
}
function car(c,i){
 let u=time-c.start
 for(let t of c.waits){
 let delta=time-t
 if(delta>=1)u--
 else if(delta>=0)u-=.72+.28*delta
 else if(delta> -1)u-=.72*(1+delta)
 }
 let pos=Math.max(0,u)
 // Clear the center of the junction before the next driver enters.
 let cross=2+Math.round((pos-2)/3)*3,offset=pos-cross
 if(Math.abs(offset)<1)pos=cross+Math.sign(offset)*(1-(1-Math.abs(offset))**1.65)
 if(c.rev)pos=c.length-pos
 let x=i<3?32+32*pos:(i-2)*96,y=i<3?60+i*81:6+27*pos
 if(i>=3)y=Math.max(11,Math.min(270,y))
 x=Math.round(x);y=Math.round(y);positions[i]=[x,y]
 g.save();g.translate(x,y)
 if(i>=3)g.rotate(Math.PI/2)
 if(c.rev)g.rotate(Math.PI)
 if(i===who){box(-12,-9,24,18,milk);box(-11,-8,22,16,'#ef5236')}
 box(-10,-6,20,13,ink);box(-8,-7,15,15,ink);box(-9,-5,18,11,colors[i])
 box(-8,-5,15,1,milk);box(4,-4,3,9,ink);box(5,-3,1,6,'#7fa6b4')
 box(-8,-3,2,7,ink);box(8,-4,2,2,milk);box(8,3,2,2,milk)
 g.restore()
 box(x-4,y-5,9,11,colors[i])
 label(letters[i],x,y+4,ink,10)
 if(u>=c.length){disk(x+6,y-5,4,ink);label('✓',x+6,y-2,'#9ffc91',8)}
}
canvas.onclick=e=>{
 let b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*480/b.width,y=(e.clientY-b.top)*282/b.height
 let distances=positions.map(([a,b])=>Math.hypot(a-x,b-y)),m=Math.min(...distances)
 if(m<19)select(distances.indexOf(m))
}
function scene(trip){
 g.drawImage(paper,0,0)
 for(let i=0;i<4;i++){
 let t=time*.65+i*4
 let x=48+i*111+17*Math.sin(t),y=24+(i%4)*78+8*Math.sin(t*2.5)
 let w=Math.sin(t*11)>0?3:1
 box(x-w-1,y-2,w*2+3,5,ink)
 for(let side of [-1,1])box(x+(side===1?1:-w),y-2,w,3,i%2?'#ff993d':'#fff6a5')
 }
 trip.cars.forEach(car)
 let active=trip.events.filter(e=>time>=e.t-.18&&time<e.t+.88)
 for(let e of active){
 let x=96*(e.x+1),y=60+81*e.y
 disk(x+12,y-13,8,ink);disk(x+12,y-13,7,'#d83824');label('!',x+12,y-9,milk,12)}
 return active
}
function draw(){
 if(compare){g=$('ghost').getContext('2d');scene(p.base);g=ctx}
 let active=scene(run)
 let done=time>=run.end
 let message=edit+' · '+(active.length?active.map(jam).join(' / '):done?(run.events.length?run.events.length+(run.events.length===1?' jam':' jams')+' · '+(run===p.base?'Inspect the jam log or try a delay.':run.events.length<p.base.events.length?'Closer! Check the jam log.':'Try another departure.'):'All clear!'):'Jams: '+run.events.filter(e=>e.t<=time).length)
 if(compare)message='Original: '+p.base.events.filter(e=>e.t<=time).length+' jams · Changed: 0 jams'
 if(message!==announce){$('status').textContent=announce=message;if(active.length&&playing)beep(165)}
 $('play').textContent=playing?'Ⅱ':'▶';$('time').value=time;$('clock').textContent=time.toFixed(1)+'s'
 if(done&&!run.events.length&&!won){
 won=true;record.win=true;save();update();[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.35),i*110));results()}
}
let last=performance.now(),idle=false
function frame(now){
 if(playing){
 time=Math.min(run.end,time+Math.min(now-last,80)*rate/650)
 if(time>=run.end)playing=false
 }
 last=now
 if(!idle||playing||time>=run.end&&!won&&!run.events.length)draw()
 idle=!playing
 requestAnimationFrame(frame)
}
let calendar=today()
setInterval(()=>{if(calendar!==today()){
 calendar=today()
 $('past').textContent='New day!'
}},15000)
start(calendar);requestAnimationFrame(frame)