// Practice has its own actors and clock. No edits, hints or runs are recorded.
let preview=null
let lessonStage=-1,lessonStart=0,notice=''
const guideKey='bf-rescue-guide-1'
const inLesson=()=>lessonStage>=0
function firstVisit(){
 try{return !localStorage.getItem(guideKey)}catch{return true}
}
function practice(step=0){
 if(dialog.open)dialog.close()
 playing=false;pausedByMenu=false;hovered=-1
 lessonStage=step;lessonStart=performance.now()
 document.body.classList.add('learning')
 $('lesson').hidden=$('lessonBar').hidden=false
 $('skipLesson').textContent=step>=2?'Go to daily puzzle':'Skip practice'
 const scene=[
  ['The bakery is in danger','A spark is falling. If it lands on the roof, the whole village will burn.','Tap the Bakery','Choose the roof you want to save.'],
  ['Who can stop it?','A kite can catch the spark. Wren can build one, but needs paper from Pip.','Choose this pair','Tap the pair to give them both a job.'],
  ['Follow the rescue','Watch what the two neighbours do.','', ''],
  ['The bakery is safe!','Pip gave Wren paper. Wren made a kite. The kite caught the spark.','Play today’s puzzle','Now protect three roofs with six neighbours.']
 ][step]
 $('heading').textContent=scene[0];$('lead').textContent=scene[1]
 $('phase').textContent=step===3?'Practice complete':'Practice · One roof'
 $('status').textContent=scene[3]
 $('lesson').innerHTML=step===2?'<ol id="miniSteps"><li>Pip sends paper from the Clocktower.</li><li>Wren builds a kite at the Windmill.</li><li>The kite catches the spark!</li></ol>':
  `<button id="practiceNext" class="${step===1?'pair':'primary'}">${step===1?pairLabel(0,1,'Paper','Kite'):''}<strong>${scene[2]} ›</strong></button>`+
  (step===3?'<p>Each neighbour can do just one job. If you move someone to a new pair, their old roof may need help again.</p>':'')
 if($('practiceNext'))$('practiceNext').onclick=()=>step===3?exitPractice():practice(step+1)
 $('scroll').scrollTop=0
 buttons.forEach((b,i)=>{
  b.hidden=!(i===2||step>0&&i<2);b.disabled=i!==2||step!==0
  b.className='place demo'+(i===2&&step===0?' focusRoof':'')
  const label=i===2?(step===3?'✓ Safe':step?'Kite on its way':'Tap here'):i===0?'Pip · Paper':'Wren · Kite'
  b.innerHTML='<span class="sign"><b>'+names[i]+'</b><span class="recipe">'+(i===2&&step===1?'In danger':label)+'</span></span>'
  b.title=names[i]+' · '+label
 })
 drawLesson(lessonStart)
}
function exitPractice(){
 try{localStorage.setItem(guideKey,'seen')}catch{}
 lessonStage=-1;notice='';hovered=-1
 document.body.classList.remove('learning')
 $('lesson').hidden=$('lessonBar').hidden=true
 buttons.forEach(b=>{b.hidden=false;b.disabled=false})
 start()
}
function drawLesson(now){
 const t=(now-lessonStart)/1000,clock=reduced?0:now/1000
 g.clearRect(0,0,1000,564)
 ambient(p.edition.art,clock)
 g.fillStyle='#0b081959';g.fillRect(0,0,1000,564)
 const [x,y]=sites[2]
 if(lessonStage<2){
  const q=lessonStage===0&&!reduced?Math.min(1,t/1.6):1
  glow(x,y,109,'#ff592c');halo(2,'#ffb774',clock)
  const a=x+85*(1-q),b=y-234+160*q+6*Math.sin(clock*3)
  glow(a,b,65,'#ff6900');comet(Math.floor(clock*14)%5,a,b,3)
  if(lessonStage===1){token('Paper',...sites[0],27);token('Kite',...sites[1],27)}
 }else if(lessonStage===2){
  if(t>=8.5)return practice(3)
  const index=t<2.8?0:t<5.6?1:2
  const rows=$('miniSteps').children
  if(!rows[index].classList.contains('now')){
   Array.from(rows).forEach((b,j)=>b.classList.toggle('now',index===j))
   $('status').textContent=rows[index].textContent
   beep([440,550,740][index])
  }
  if(index<2){
   halo(index,'#ffdf89',clock);halo(index+1,'#94ffda',clock)
   route(index,index+1,index?'Kite':'Paper',Math.min(1,(t-index*2.8)/2.55),clock)
  }else{
   token('Kite',x,y,32)
   const q=Math.min(1,(t-5.6)/1.45)
   if(q<1)comet(Math.floor(clock*15)%5,x+125*(1-q),y-300*(1-q),3)
   else for(let j=0;j<15;j++){
    const a=j*TAU/15,r=Math.sqrt(t-7.05)*112
    sparkle((t-7.05)*5,x+Math.cos(a)*r,y+Math.sin(a)*r,2.7)
   }
  }
 }else{
  glow(x,y,107,'#57efd8');halo(2,'#95ffcf',clock);token('Kite',x,y,29)
  for(let j=0;j<6;j++)butterfly(x+Math.cos(j+clock)*100,y+Math.sin(j+clock)*64,clock+j,.85)
 }
}
function pairLabel(helper,maker,needs,ward,job){
 const use=job?job.toLowerCase():purpose[ward]
 return `<span class="pairRow">${icon(needs)}<span><b>${people[helper]}</b> at the ${names[helper]} sends ${material[needs]}.</span></span>
 <span class="pairRow">${icon(ward)}<span><b>${people[maker]}</b> at the ${names[maker]} uses it to ${use}.</span></span>`
}
function teams(k){
 if(record.win)return results()
 const {ward,to}=p.goals[k],plan=record.plan
 const before=resolve(p,plan)
 const losses=c=>before.keepers.filter((m,i)=>m>=0&&c.result.keepers[i]<0).length
 const choices=pairsFor(p,plan,k).sort((a,b)=>losses(a)-losses(b))
 const html=choices.map(({maker,helper,job,result,plan:next},index)=>{
  const lost=p.goals.filter((g,i)=>before.keepers[i]>=0&&result.keepers[i]<0).map(g=>names[g.to])
  const current=before.keepers[k]===maker&&before.deliveries[maker]===helper
  const warning=lost.length?'Leaves '+lost.join(' and ')+' unprotected.':null
  const note=current?'Current pair':warning?'Switch pair':'Choose this pair'
  return `<button class="pair" data-team="${index}" ${current?'disabled':''}>${pairLabel(helper,maker,job.needs,ward,job.job)}
  ${warning?'<small class="bad">'+warning+'</small>':''}<strong>${note}${current?'':' ›'}</strong></button>`
 }).join('')
 panel('Protect the '+names[to],icon(ward)+'Pick two neighbours',`<p>${actions[ward]}. Pick one pair. Each person can only do one job.</p>${html}
 <div class="row"><button id="manual">Change individual jobs</button><button id="visit">Visit ${names[to]}</button></div>`)
 dialog.querySelectorAll('[data-team]').forEach(b=>b.onclick=()=>{
  if(!fresh()||record.win)return
  const c=choices[+b.dataset.team]
  const lost=p.goals.filter((g,i)=>before.keepers[i]>=0&&c.result.keepers[i]<0)
  change(c.plan)
  preview={...c,to,start:performance.now()}
  const next=p.goals.find((g,i)=>c.result.keepers[i]<0)
  notice=names[to]+' is covered. '+(lost.length?'Check the '+lost.map(g=>names[g.to]).join(' and ')+'.':next?'Next, protect the '+names[next.to]+'.':'Press Run day to save the village!')
  hovered=-1;beep(620);dismiss()
 })
 $('manual').onclick=()=>overview()
 $('visit').onclick=()=>inspect(to)
}
