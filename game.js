const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
const stamp=d=>new Date(d*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const key=d=>'bf-favours-v1:'+d
const records=new Map()
let p,day,record,run,time,playing,autoReport,rate=1,sound=false,audio,last=performance.now(),lastRender=-100,pausedByMenu=false

function read(d){
 try{
  const item=JSON.parse(localStorage.getItem(key(d)))
  if(item&&/^[012]{6}$/.test(item.plan)&&Array.isArray(item.tries)&&Array.isArray(item.history))return item
 }catch{}
 return records.get(d)||{plan:original,tries:[],history:[],win:false,hints:0}
}
function save(){
 records.set(day,record)
 try{localStorage.setItem(key(day),JSON.stringify(record))}catch{}
}
function past(d){
 const r=read(d)
 if(!r.tries.length&&d<day){
  try{return JSON.parse(localStorage.getItem('bf-day:'+d))||r}catch{}
 }
 return r
}
function streak(){
 let d=day-(record.win?0:1),n=0
 while(d>=launch&&past(d--).win)n++
 return n
}
function fresh(){
 if(day!==today()||JSON.stringify(record)!==JSON.stringify(read(day))){start();return false}
 return true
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
function panel(label,title,html,wide=false){
 if(!dialog.open)pausedByMenu=playing
 playing=false
 dialog.className=wide?'wide':''
 $('panel').innerHTML=`<div class="kicker">${label}</div><h2 id="title" tabindex="-1">${title}</h2>${html}`
 if(!dialog.open)dialog.showModal()
 $('title').focus({preventScroll:true});dialog.scrollTop=0;refresh()
}
function dismiss(resume=false){
 if(resume&&pausedByMenu)playing=true
 pausedByMenu=false;dialog.close();refresh()
}
$('close').onclick=()=>dismiss(true)
dialog.oncancel=e=>{e.preventDefault();dismiss(true)}
dialog.onclick=e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(true)
}
let hovered=-1
function focusSite(i){
 hovered=i
 if(!playing&&!time)refresh()
}
const buttons=sites.map(([x,y],i)=>{
 const b=document.createElement('button')
 b.onpointerenter=e=>{if(e.pointerType==='mouse')focusSite(i)}
 b.onfocus=()=>focusSite(i)
 b.onpointerleave=b.onblur=()=>focusSite(-1)
 b.style.left=x/10+'%';b.style.top=y<200?'46%':'84%'
 b.onclick=()=>inspect(i)
 $('map').append(b);return b
})
function recipe(t){
 return `<span class="recipe">${t.needs?t.needs+' <i>→</i> ':''}${t.makes}</span>`
}
function describe(t){
 return t.needs?`Needs ${t.needs} to make <b>${t.makes}</b>`:`Supplies <b>${t.makes}</b> in the morning`
}
function optionsFor(item,except=-1){
 return p.options.flatMap((row,i)=>i===except?[]:row.flatMap((t,j)=>t.makes===item?[{i,j,t}]:[]))
}
function links(list){
 return list.map(({i,j,t})=>`<button class="line" data-site="${i}">${icon(t.makes)}${names[i]}<span>${+record.plan[i]===j?'✓ ':''}${recipe(t)} ›</span></button>`).join('')
}
function connect(){
 for(const b of dialog.querySelectorAll('[data-site]'))b.onclick=()=>inspect(+b.dataset.site)
}
function goal(i){
 const {ward,to}=p.goals[i]
 panel('Dusk · '+names[to],icon(ward)+ward,`<p>${wards[ward]} above the ${names[to]}. One of these villagers can help if someone else supplies the material.</p>
 <h3>Who can help</h3>${links(optionsFor(ward))}
 <p class="detail">A check means this job is selected. Tap a building for its supplies and other jobs.</p>`)
 connect()
}
function inspect(i){
 if(record.win)return results()
 const current=+record.plan[i],task=p.options[i][current]
 const choices=p.options[i].map((t,j)=>`<button class="choice" aria-pressed="${current===j}">
 ${icon(t.makes)}<span><strong>${t.job}</strong><small>${describe(t)}</small></span>
 <em>${current===j?'✓':j===0?'Original':''}</em></button>`).join('')
 const related=task.needs?optionsFor(task.needs,i):p.options.flatMap((row,k)=>k===i?[]:row.flatMap((t,j)=>t.needs===task.makes?[{i:k,j,t}]:[]))
 panel('One job for '+people[i],names[i],`<p>Choose one job. A morning supply can help just one other villager.</p>${choices}
 <h3>${task.needs?'Who can supply '+task.needs:'Who can use '+task.makes}</h3>
 ${links(related)||'<p class="detail">Nobody needs this today.</p>'}
 <p class="detail">✓ Selected job · Changes are free until you run the day.</p>`)
 dialog.querySelectorAll('.choice').forEach((b,j)=>b.onclick=()=>{
  if(j===current)return dismiss(true)
  choose(i,j)
 })
 connect()
}
function choose(i,j,book=false){
 if(!fresh()||record.win)return
 const plan=record.plan.slice(0,i)+j+record.plan.slice(i+1)
 if(plan===record.plan)return
 change(plan)
 beep(392+55*i)
  if(book){
   const scroll=dialog.scrollTop
   overview(activeSupply());dialog.scrollTop=scroll
   $('cell'+i+j).focus({preventScroll:true})
  }
 else dismiss()
}
function change(plan,undo=false){
 if(!undo)record.history=record.history.slice(-59).concat(record.plan)
 record.plan=plan
 save();pausedByMenu=false;load(plan)
}
function undo(){
 if(fresh()&&record.history.length&&!record.win)change(record.history.pop(),true)
}
$('undo').onclick=undo
function activeSupply(){
 return dialog.querySelector('[data-supply][aria-pressed=true]')?.dataset.supply
}
function overview(tracked){
 if(record.win)return results()
 const tasks=selected(p,record.plan)
 const materials=[...new Set(p.options.flat().filter(t=>t.needs).map(t=>t.needs))].sort()
 const ledger=materials.map(item=>{
  const have=tasks.filter(t=>t.makes===item).length,need=tasks.filter(t=>t.needs===item).length
  const label=have<need?'Short '+(need-have):have>need?(have-need)+' spare':need?'Matched':'Unused'
  return `<button data-supply="${item}" aria-pressed="false" title="Show all jobs using or supplying ${item}">${icon(item)}<span>${item}<small class="${have<need?'bad':have===need&&need?'ok':''}">${label}</small></span></button>`
 }).join('')
 const grid=p.options.map((row,i)=>`<button class="site" data-site="${i}">${names[i]}</button>`+
  row.map((t,j)=>`<button id="cell${i}${j}" title="${t.job}" aria-label="${names[i]}, ${t.job}, ${t.needs?t.needs+' to ':''}${t.makes}"
  aria-pressed="${j===+record.plan[i]}" class="${j===+record.plan[i]?'picked':''}">${recipe(t)}</button>`).join('')).join('')
 panel('Village planner · '+changes(record.plan)+' changed','All jobs',`<p>Make <b>${p.goals.map(g=>g.ward).join(' · ')}</b>. Pick one job per row. Each arrow uses one matching supply from another row.</p>
 <div class="materials">${ledger}</div>
 <p class="detail" id="tracking" role="status">Tap a supply to trace its jobs. The first column is the original day.</p>
 <div class="grid">${grid}</div>
 <div class="row"><button class="primary" id="done">Back to town</button>
 <button id="revert" ${record.history.length?'':'disabled'}>Undo</button><button id="reset" ${record.plan===original?'disabled':''}>Reset jobs</button></div>`,true)
 p.options.forEach((row,i)=>row.forEach((t,j)=>$('cell'+i+j).onclick=()=>choose(i,j,true)))
 const tags=[...dialog.querySelectorAll('[data-supply]')]
 function track(item){
  tags.forEach(b=>b.setAttribute('aria-pressed',b.dataset.supply===item))
  const sources=[],users=[]
  p.options.forEach((row,i)=>row.forEach((task,j)=>{
   const match=item&&(task.makes===item||task.needs===item)
   $('cell'+i+j).classList.toggle('match',!!match)
   if(match&&task===tasks[i])(task.needs?users:sources).push(names[i])
  }))
  if(item)$('tracking').textContent=item+' from '+(sources.join(', ')||'no one')+' → '+(users.join(', ')||'no requests')+'.'
 }
 const prompt=$('tracking').textContent
 tags.forEach(b=>b.onclick=()=>{
  const wasOn=b.getAttribute('aria-pressed')==='true'
  track(wasOn?null:b.dataset.supply)
  if(wasOn)$('tracking').textContent=prompt
 })
 if(tracked&&materials.includes(tracked))track(tracked)
 $('done').onclick=()=>dismiss(true)
 $('revert').onclick=()=>{undo();overview(activeSupply())}
 $('reset').onclick=()=>{if(fresh()){change(original);overview(activeSupply())}}
 connect()
}
$('plan').onclick=overview
function hint(){
 const current=resolve(p,record.plan)
 const mismatch=current.tasks.findIndex((t,i)=>t.needs&&current.deliveries[i]<0)
 const missing=p.goals.find((g,i)=>current.keepers[i]<0)
 let clue='Every roof has a helper and every helper has supplies. Try running the day.'
 if(mismatch>=0){
  const t=current.tasks[mismatch]
  clue=`${people[mismatch]} at the ${names[mismatch]} needs <b>${t.needs}</b> for the ${t.makes}. Check ${optionsFor(t.needs,mismatch).map(o=>names[o.i]).join(' or ')}. One supply can’t serve two jobs.`
 }else if(missing){
  clue=`The ${names[missing.to]} still needs a <b>${missing.ward}</b>. Tap its symbol above the village to see who can help.`
 }
 panel('Free clue','Follow the supplies',`<p>${clue}</p><p>There are six villagers. You need <b>three suppliers</b> and <b>three different rescues</b>.</p><div class="row"><button id="book">All jobs</button>${missing?'<button id="reveal">Reveal one job</button>':''}</div>`)
 $('book').onclick=overview
 if(missing)$('reveal').onclick=()=>{
  if(!fresh())return
  const i=[...record.plan].findIndex((c,k)=>c!==p.solution[k])
  const t=p.options[i][p.solution[i]]
  record.hints++;save()
  panel('One job revealed',names[i],`<p>Have ${people[i]} <b>${t.job.toLowerCase()}</b>.</p><p>${describe(t)}.</p><button class="primary" data-site="${i}">Visit ${names[i]}</button>`)
  connect()
 }
}

function start(){
 day=today();record=read(day);p=puzzle(day)
 if(dialog.open)dialog.close()
 pausedByMenu=false
 $('scenery').src=p.edition.art+'.jpg'
 $('date').textContent=`Daily #${day-launch+1} · ${stamp(day)} · ${p.edition.title}`
 $('goals').innerHTML=p.goals.map(({ward,to})=>`<button title="${wards[ward]}">${icon(ward)}<b>${ward}</b><i>→</i><span>${names[to]}</span></button>`).join('')
 ;[...$('goals').children].forEach((b,i)=>b.onclick=()=>goal(i))
 load(record.plan);countdown()
}
function pending(){
 return run.plan!==original&&!record.tries.includes(run.plan)
}
function load(plan,auto=false,report=false){
 run=simulate(p,plan)
 time=0;playing=auto;autoReport=report
 $('time').max=run.end
 $('time').disabled=pending()
 $('marker').hidden=!run.first||pending()||autoReport
 if(run.first)$('marker').style.left=`calc(${run.first.t*100/run.end}% - 5px)`
 buttons.forEach((b,i)=>{
  const t=run.tasks[i]
  b.title=people[i]+' · '+t.job
  b.className='place'+(plan[i]!=='0'?' chosen':'')
  b.innerHTML=`<span class="sign"><b>${names[i]}</b>${recipe(t)}</span>`
 })
 const n=record.tries.length
 $('undo').disabled=!record.history.length||record.win
 $('plan').textContent=record.win&&!autoReport?'Solution':'All jobs'
 $('streak').textContent=streak()+' day streak'
 const count=changes(plan)
 $('tries').textContent=(autoReport?'Testing plan':record.win?'✓ Solved':count+(count===1?' job':' jobs')+' changed')+' · '+n+(n===1?' run':' runs')
 refresh()
}
function caption(){
 if(time>=run.end)return run.win?'All three sparks caught. The village is safe.':`${run.keepers.filter(i=>i>=0).length}/3 caught. The ${names[run.first.to]} needed a ${run.first.ward}.`
 if(time===0&&!playing){
  if(record.win)return run.win?'Town saved. Replay your plan or share your score.':'Watching the original day. Your solution is saved.'
  if(hovered>=0&&!dialog.open){
   const task=run.tasks[hovered]
   const other=task.needs?run.deliveries[hovered]:run.deliveries.indexOf(hovered)
   const note=other<0?(task.needs?'Needs '+task.needs:'Spare '+task.makes):
    (task.needs?task.needs+' from ':task.makes+' to ')+names[other]
   return people[hovered]+' · '+task.job+' · '+note
  }
  if(run.plan===original)return 'Tap a building to change a job. Each arrow needs a supply from another building.'
  if(!pending())return 'You’ve tried these jobs. Replay for free or change the plan.'
  return 'One supply per arrow. Make all three gifts before dusk.'
 }
 if(time<3.7){
  const i=run.deliveries.findLastIndex((from,i)=>from>=0&&time>.35+i*.29)
  return i<0?'Morning · The villagers gather supplies.':`Morning · ${people[run.deliveries[i]]} sends ${run.tasks[i].needs} to ${people[i]} at the ${names[i]}.`
 }
 if(time<6.5){
  const i=run.tasks.findIndex((t,k)=>t.needs&&run.deliveries[k]<0)
  return i<0?'Afternoon · The villagers take their gifts to the rooftops.':`Afternoon · No ${run.tasks[i].needs} left for ${people[i]} at the ${names[i]}.`
 }
 const e=run.impacts.findLast(e=>time>=e.t)
 const spread=run.fire.map((t,i)=>({t,i})).filter(({t,i})=>run.parent[i]>=0&&time>=t&&t>e.t).sort((a,b)=>b.t-a.t)[0]
 if(spread)return `Dusk · Fire spreads from the ${names[run.parent[spread.i]]} to the ${names[spread.i]}.`
 return e.from<0?`Dusk · Without a ${e.ward}, the ${names[e.to]} takes a hit.`:`Dusk · ${people[e.from]} protects the ${names[e.to]} with a ${e.ward}.`
}
function refresh(){
 const status=caption()
 if($('status').textContent!==status)$('status').textContent=status
 buttons.forEach((b,i)=>b.classList.toggle('hit',time>=run.fire[i]))
 run.impacts.forEach((e,i)=>{
  $('goals').children[i].className=time<e.t?'':e.from<0?'miss':'caught'
 })
 $('action').textContent=autoReport?'Skip':record.win?'Results':time>=run.end?'Report':'Hint'
 $('play').textContent=playing?'Ⅱ Pause':time>=run.end?'↻ Replay':time>0?'▶ Resume':pending()?'▶ Run day':run.plan===original?'▶ Watch day':'▶ Replay'
 $('time').value=time;$('clock').textContent=time.toFixed(1)+'s'
 render(run,time,p.edition.art,performance.now(),dialog.open?-1:hovered)
}
function settle(){
 playing=false
 const report=autoReport
 autoReport=false
 if(report){
  const plan=run.plan
  load(plan)
  time=run.end
 }
 refresh()
 if(report){
  if(run.win)[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.36),i*120))
  if(run.win)results()
  else reportDay()
 }
}
$('play').onclick=()=>{
 if(!fresh())return
 if(pending()){
  record.tries.push(run.plan);record.win=run.win
  save();load(run.plan,true,true);beep(490)
 }else{
  if(time>=run.end)time=0
  playing=!playing;refresh()
 }
}
$('time').oninput=e=>{
 if(pending())return
 playing=false;time=+e.target.value
 if(time>=run.end)settle()
 else refresh()
}
$('back').onclick=()=>{playing=false;time=0;refresh()}
$('speed').onclick=()=>{rate=rate===1?2:rate===2?.5:1;$('speed').textContent=rate+'×'}
$('help').onclick=()=>panel('One puzzle a day','Save the village',`<p>Three sparks will fall at dusk. Each roof at the top needs a different gift. Miss one and the fire spreads.</p>
 <p><b>Tap a building.</b> Give each of the six villagers one job. A single word like <b>Paper</b> means they supply that item in the morning.</p>
 <p><b>Paper → Kite</b> means they use one Paper to make a Kite. You’ll need someone else supplying Paper. Two jobs using Paper need two suppliers.</p>
 <p><b>All jobs</b> lets you plan the whole day. The villagers deliver everything automatically, so you can make changes in any order.</p>
 <p><b>Run day</b> tests the plan. Retries are unlimited. Only different plans count toward your score. Watch the original and replay for free.</p>
 <button id="got" class="primary">Got it</button>`)
$('panel').addEventListener('click',e=>{if(e.target.id==='got')dismiss(true)})
$('stats').onclick=()=>{
 let tally=0,played=0
 for(let d=launch;d<=day;d++){
  const r=past(d)
  if(r.tries.length)played++
  if(r.win)tally++
 }
 panel('Your record on this browser',streak()+' day streak',`<p>${tally} saved · ${played} played</p><h3>Today’s plans</h3>`+
  (record.tries.map((plan,k)=>{
   const r=resolve(p,plan)
   return `<button class="line" data-attempt="${k}">Run ${k+1} · ${changes(plan)} changed<span>${r.keepers.filter(i=>i>=0).length}/3 caught ›</span></button>`
  }).join('')||'<p>No plans tested yet.</p>')+
  '<p class="detail">Select a plan to review it. The daily puzzle changes at midnight in Toronto.</p>')
 dialog.querySelectorAll('[data-attempt]').forEach(b=>b.onclick=()=>reportDay(record.tries[+b.dataset.attempt]))
}
function reportDay(plan=run.plan){
 const review=simulate(p,plan)
 const rows=review.impacts.map(({from,ward,to},k)=>{
  const supplier=review.deliveries[from]
  const i=review.tasks.findIndex(t=>t.makes===ward)
  const missed=i<0?'No one made a '+ward:names[i]+' needed '+review.tasks[i].needs
  return `<button class="choice" data-goal="${k}">${icon(ward)}<span><strong>${names[to]} · ${ward}</strong>
   <small>${from<0?missed:names[supplier]+' sent '+review.tasks[from].needs+' to '+names[from]}</small></span>
   <em class="${from<0?'bad':'ok'}">${from<0?'Miss':'Caught'}</em></button>`
 }).join('')
 const restore=!record.win&&record.plan!==plan
 panel(plan===original?'Original day':'Run '+(record.tries.indexOf(plan)+1),review.keepers.filter(i=>i>=0).length+' of 3 caught',`${rows}
 <p>${review.win?'All three gifts arrived in time.':'The first spark got through at the '+names[review.first.to]+'. Tap a gift to find a helper.'}</p>
 <div class="row">${restore?'<button class="primary" id="restore">Restore these jobs</button>':''}
 <button id="edit">${record.win?'Results':'All jobs'}</button>${record.win?'':'<button id="clue">Hint</button>'}</div>`)
 dialog.querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>goal(+b.dataset.goal))
 $('edit').onclick=overview
 if($('clue'))$('clue').onclick=hint
 if(restore)$('restore').onclick=()=>{if(fresh()){change(plan);dismiss()}}
}
$('action').onclick=()=>{
 if(autoReport){time=run.end;settle()}
 else if(record.win)results()
 else if(time>=run.end)reportDay()
 else hint()
}
function results(){
 const n=record.tries.length
 const msg=`Butterfly #${day-launch+1} · ${p.edition.title}\n🦋 ${n} run${n===1?'':'s'} · ${changes(record.plan)} changes · ${record.hints} jobs revealed\nhttps://notagai.github.io/BUTTERFLY/`
 const solved=resolve(p,record.plan)
 const list=solved.keepers.map((i,k)=>{
  const source=solved.deliveries[i]
  return `<div class="line">${icon(p.goals[k].ward)}<div><b>${names[source]} → ${names[i]}</b><br>${solved.tasks[i].needs} became a ${solved.tasks[i].makes} for the ${names[p.goals[k].to]}.</div></div>`
 }).join('')
 panel('Daily #'+(day-launch+1)+' · '+p.edition.title,'Town saved!',`<p>${changes(record.plan)} jobs changed · ${n} run${n===1?'':'s'} · ${record.hints} revealed</p>${list}
 <div class="row"><button id="share" class="primary">Share score</button><button id="solution">Watch fix</button><button id="original">Original</button></div>
 <p id="copied" class="detail">New puzzle at midnight Toronto time.</p>`)
 $('share').onclick=async()=>{
  const target=$('copied')
  try{await navigator.clipboard.writeText(msg);target.textContent='Score copied. No spoilers.'}catch{target.textContent=msg}
 }
 $('solution').onclick=()=>{dismiss();load(record.plan,true)}
 $('original').onclick=()=>{dismiss();load(original,true)}
}
function countdown(){
 if(day!==today())return start()
 const s=Math.max(0,Math.ceil((resetAt(day)-Date.now())/1000))
 $('next').textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function frame(now){
 if(playing){
  const old=time;time=Math.min(run.end,time+Math.min(now-last,100)*rate/850)
  if(run.fire.some(t=>old<t&&time>=t))beep(76,.7)
  run.impacts.forEach((e,i)=>{if(e.from>=0&&old<e.t&&time>=e.t)beep([392,494,587][i],.34)})
  if(time>=run.end)settle()
  else refresh()
 }else if(!reduced&&!dialog.open&&now-lastRender>=42){
  render(run,time,p.edition.art,now,hovered);lastRender=now
 }
 last=now;requestAnimationFrame(frame)
}
window.addEventListener('storage',e=>{if(e.key===key(day)||!e.key)start()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)countdown()})
start();setInterval(countdown,1000);requestAnimationFrame(frame)
