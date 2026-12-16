const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000)
const stamp=d=>new Date(d*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})

let day,p,run,time,playing,who,hold,record,rate=1,sound=false,audio,won=false,last=performance.now()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function read(d){try{return JSON.parse(localStorage.getItem('valley2:'+d))||{tries:[]}}catch{return {tries:[]}}}
function save(){try{localStorage.setItem('valley2:'+day,JSON.stringify(record))}catch{}}
function beep(freq,dur=.12){
 if(!sound)return
 let o=audio.createOscillator(),v=audio.createGain()
 o.connect(v);v.connect(audio.destination);o.type='triangle';o.frequency.value=freq
 v.gain.setValueAtTime(.15,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur)
 o.start();o.stop(audio.currentTime+dur)
}
$('sound').onclick=()=>{audio??=new AudioContext();audio.resume();sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off';beep(700)}

function panel(html){
 playing=false;$('play').textContent='▶';$('panel').innerHTML=html
 if(!dialog.open)dialog.showModal()
}
$('close').onclick=()=>dialog.close()
const buttons=sites.map(([x,y],i)=>{
 let b=document.createElement('button')
 b.className='place';b.style.left=x/6.4+'%';b.style.top=(y+8)/3.84+'%'
 b.onclick=()=>inspect(i);b.textContent=names[i]
 $('map').append(b);return b
})
function hit(e){
 let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*384/r.height
 return sites.findIndex(([a,b])=>Math.abs(a-x)<48&&y>b-84&&y<b+19)
}
canvas.onpointermove=e=>canvas.style.cursor=hit(e)<0?'default':'pointer'
canvas.onclick=e=>{let i=hit(e);if(i>=0)inspect(i)}
const delta=n=>(n>0?'+':'−')+Math.abs(n)+'s'
function inspect(i){
 let incoming=p.base.conflicts.filter(c=>c.to===i)
 let rows=p.base.sparks.filter(s=>s.from===i).map(s=>{
 let others=p.base.sparks.filter(o=>o.to===s.to&&o.from!==i)
 return '<div class="depart '+(others.some(o=>o.t===s.t)?'hot':'')+'"><span>'+names[s.to]+'</span><span>'+s.t+'s</span><span>'+others.map(o=>o.t+'s').join(', ')+'</span></div>'
 }).join('')
 panel('<h2>'+names[i]+'</h2>'+(incoming.length?'<p class="hot">'+incoming.map(c=>names[c.a]+' and '+names[c.b]+' both arrive here at '+c.t+'s.').join(' ')+'</p>':'')+
 '<p>Original deliveries from this building</p><div class="depart"><span>Roof</span><span>Ours</span><span>Others</span></div>'+rows+
 '<p>Shift all three arrivals. Avoid matching either of the other times at each roof.</p><div id="choices"></div><p>Each change starts from the original day.</p>')
 for(let s of shifts){
 let b=document.createElement('button'),key=i+':'+s
 b.textContent=delta(s)
 if(record.tries.includes(key)){b.className='tried';b.textContent+=' ↺'}
 b.onclick=()=>{
 dialog.close();if(!record.win&&!record.tries.includes(key))record.tries.push(key)
 save();load(i,s,true);beep(680)
 }
 $('choices').append(b)}
}
function start(d){
 day=d;record=read(day);p=puzzle(day);field(day)
 $('date').textContent=(day===today()?'Daily':'Archive')+' · '+stamp(day)
 load(-1,0,!reduced)
}
function load(i,h,auto){
 who=i;hold=h;run=who<0?p.base:simulate(p.routes,i,h)
 time=0;playing=auto;won=false;$('time').max=run.end
 draw()
}
$('undo').onclick=()=>load(-1,0,true)
$('time').oninput=e=>{playing=false;time=+e.target.value;draw()}
$('back').onclick=()=>{playing=false;time=0;draw()}
$('play').onclick=()=>{if(time>=run.end)time=0;playing=!playing;draw()}
$('speed').onclick=()=>{rate=rate===1?2:rate===2?.5:1;$('speed').textContent=rate+'×'}
$('help').onclick=()=>panel('<h2>Save the valley</h2><p>Each building sends three magic sparks to other rooftops. Two arriving at the same second cause an explosion that spreads through the valley.</p><p>Follow the first pair of sparks back to their senders. Tap either sender to see its deliveries. Red rows mark a clash.</p><p>Move one clock earlier or later. All three of its delivery times shift together. There is exactly one fix each day.</p><p>Drag the timeline to rewind. Original resets all changes.</p>'+(record.win?'<button id="review">Show result</button>':''))
$('panel').onclick=e=>{if(e.target.id==='review')results()}
$('past').onclick=()=>{
 panel('<h2>Archive</h2><p>Today and the last 30 days</p><div id="archive"></div>')
 for(let i=0;i<=30;i++){
 let d=today()-i,b=document.createElement('button')
 b.textContent=(read(d).win?'✓ ':'')+(i?stamp(d).split(',')[0]:'Today')
 b.onclick=()=>{dialog.close();start(d)};$('archive').append(b)}
}
function results(){
 let n=record.tries.length
 let msg='Butterfly · '+stamp(day)+' · Valley saved in '+n+(n===1?' try':' tries')
 panel('<h2>Valley saved!</h2><p>'+msg+'</p><p>'+names[p.solution[0]]+' shifted by '+delta(p.solution[1])+'. All 18 sparks reached their roofs safely.</p><button id="share">Share score</button> <button id="more">Another day</button>')
 $('share').onclick=async()=>{try{await navigator.clipboard.writeText(msg+' '+location.origin);$('share').textContent='Copied!'}catch{$('share').textContent=msg}}
 $('more').onclick=$('past').onclick
}
function spark(s){
 let u=(time-s.t+2)/2
 if(u<0||u>1||run.fire[s.from]<=s.t-2||time>run.fire[s.to])return
 let [x,y]=sites[s.from],[a,b]=sites[s.to]
 let hot=run.conflicts.some(c=>c.t===s.t&&c.to===s.to)
 for(let k=10;k>=0;k--){
 let q=u-k*.009;if(q<0)continue
 let px=Math.round(x+(a-x)*q),py=Math.round(y+(b-y)*q-40-48*4*q*(1-q))
 disk(px,py,k?2:6,hot?'#e53b28':'#237894')
 disk(px,py,k?1:4,hot?'#ffba26':'#61f8fa')
 if(!k)disk(px,py,2,milk)}
}
function draw(){
 let first=run.conflicts[0],done=time>=run.end
 let broken=run.fire.filter(f=>time>=f).length
 ctx.save()
 if(!reduced&&run.fire.some(f=>time>=f&&time<f+.38)){
 ctx.translate(320,192);ctx.scale(1.025,1.025);ctx.translate(-320+Math.round(Math.sin(time*78)*3),-192+Math.round(Math.cos(time*65)*3))}
 ctx.drawImage(paper,0,0)
 for(let i=0;i<6;i++){
 let [x,y]=sites[i],u=time-run.fire[i]
 ctx.save();ctx.translate(x,y)
 if(u<0)house(i,time)
 else{oval(0,0,38,13,'#704336');for(let j=-3;j<=3;j++)box(j*8,-8,7,7+Math.abs(j),'#423446')}
 ctx.restore()
 buttons[i].className='place'+(u>=0?' hit':'')+(who===i?' chosen':'')
 let title=names[i]+(who===i?' '+delta(hold):'')
 if(buttons[i].textContent!==title)buttons[i].textContent=title
 }
 if(broken){
 ctx.fillStyle='rgba(47,21,59,'+Math.min(.43,(time-first.t)*.2)+')';ctx.fillRect(0,0,640,384)
 }
 run.sparks.forEach(spark)
 run.parent.forEach((j,i)=>{
 if(j<0||time<run.fire[j]||time>=run.fire[i])return
 let [x,y]=sites[j],[a,b]=sites[i],q=(time-run.fire[j])/(run.fire[i]-run.fire[j])
 let px=x+(a-x)*q,py=y+(b-y)*q
 line('#d54a26',7,x,y,px,py);line('#ffcb46',4,x,y,px,py);oval(px,py,8,8,'#fffdd1')})
 run.fire.forEach((f,i)=>{
 if(time<f)return
 ctx.save();ctx.translate(...sites[i]);blast(time-f,i+day);ctx.restore()})
 ctx.restore()
 let title=who<0?'Original':names[who]+' '+delta(hold)
 let msg=first?(broken?names[first.a]+' + '+names[first.b]+' → '+names[first.to]+' at '+first.t+'s. '+broken+'/6 hit.':'Watch for two orange sparks landing together.'):(done?'Valley saved!':'No clashes so far…')
 let status=title+' · '+msg
 if($('status').textContent!==status)$('status').textContent=status
 $('time').value=time;$('clock').textContent=time.toFixed(1)+'s';$('play').textContent=playing?'Ⅱ':'▶'
 if(done&&!first&&!won){
 won=true;record.win=true;save();[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.3),i*100));results()}
}
function frame(now){
 if(playing){
 let old=time;time=Math.min(run.end,time+Math.min(now-last,100)*rate/790)
 if(run.fire.some(t=>old<t&&time>=t))beep(80,.65)
 if(time>=run.end)playing=false
 draw()
 }
 last=now;requestAnimationFrame(frame)
}
start(today());requestAnimationFrame(frame)
let calendar=today()
setInterval(()=>{if(calendar!==today()){calendar=today();$('past').textContent='New day!'}},15000)