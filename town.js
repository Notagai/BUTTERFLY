// The illustrated background stays still. Every delivery, wave and
// particle is drawn from the simulation clock, including while scrubbing.
const canvas=document.getElementById('town'),g=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const TAU=2*Math.PI
g.setTransform(1.5,0,0,1.5,0,0)
function dot(x,y,r,c){
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
}
function glow(x,y,r,c){
 let a=g.createRadialGradient(x,y,0,x,y,r)
 a.addColorStop(0,c);a.addColorStop(1,'transparent')
 g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
}
function ray(x,y,u,v,w,c){
 g.lineCap='round';g.strokeStyle=c;g.lineWidth=w
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function star(x,y,r,c){
 g.fillStyle=c;g.beginPath()
 for(let i=0;i<8;i++){
 let a=i*Math.PI/4,s=i%2?r*.22:r
 g.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)}
 g.fill()
}
function ambient(art,t){
 let r=random(4237)
 g.save()
 for(let j=0;j<75;j++){
 let x=r()*1000,y=r()*565,v=r(),a=t*(.55+v)+j
 if(art==='winter'){
 g.globalAlpha=.38+v*.53;dot(x+12*Math.sin(a), (y+t*(21+v*31))%565,1+v*1.5,'#effaff')
 }else if(art==='harvest'){
 g.globalAlpha=.85
 g.save();g.translate(x+21*Math.sin(a),(y+t*(8+v*27))%567);g.rotate(a);g.scale(.5+Math.cos(a)*.3,1);dot(0,0,3,j%2?'#ffae2c':'#fff7b5');g.restore()
 }else{
 g.globalAlpha=(Math.sin(a*2)+1)*.47
 let u=x+7*Math.sin(a),b=y+13*Math.cos(a)
 glow(u,b,9,'#ffca30');dot(u,b,1.7,'#ffffd9')}
 }
 g.globalCompositeOperation='lighter'
 for(let [x,y] of [[502,199],[197,202],[824,204],[487,370],[795,396],[181,415],[292,381],[694,384],[287,201],[598,207]]){
 g.globalAlpha=.24+.1*Math.sin(t*4+x)
 glow(x,y,30,'#ffac38')}
 g.restore()
}
// These little signs appear in the job book and travel across the map.
const glyphs={
 Music:'<path fill="#f9ad74" d="M10 9L26 4V21H23V11L13 14V25H10Z"/><ellipse cx="8" cy="25" rx="5" ry="3.5"/><ellipse cx="21" cy="21" rx="5" ry="3.5"/>',
 Kite:'<path fill="none" d="M15 22Q25 26 17 30M20 27l5 1"/><path fill="#ef8261" d="M5 9L18 2L28 12L15 24Z"/><path d="M18 2L15 24L28 12Z"/><path fill="none" d="M5 9L28 12"/>',
 Lantern:'<path fill="none" d="M12 6Q16-1 20 6M16 25v5"/><path fill="#e66b4e" d="M9 6H23L27 15L23 24H9L5 15Z"/><path d="M12 6H20L22 15L20 24H12L10 15ZM8 5H24V8H8ZM8 23H24V26H8Z"/>',
 Birds:'<path fill="#fff2cc" d="M2 26L9 19Q4 15 4 4L17 14Q21 6 26 12L31 14L26 16Q23 25 11 23L6 28Z"/><path fill="#85c7dc" d="M17 18Q9 9 1 12Q5 22 17 18Z"/><circle cx="23" cy="13" r="1" fill="#28213a"/>',
 Mirror:'<path d="M17 18L8 30L4 27L14 15Z"/><ellipse cx="19" cy="13" rx="10" ry="11"/><ellipse fill="#90dbe0" cx="19" cy="13" rx="7" ry="8"/><path fill="#fff" stroke="none" d="M14 14L20 6H23L15 17Z"/>',
 Fan:'<path fill="#fc9276" d="M16 28L1 13Q16-5 31 13Z"/><path d="M16 28L7 8L12 6ZM16 28L20 6L25 8Z"/><circle cx="16" cy="26" r="3"/>',
 Paper:'<path fill="#fff1c4" d="M6 3H21L27 10V29H6Z"/><path d="M21 3V10H27M10 14H22M10 18H22M10 22H18"/>',
 Metal:'<path d="M13 2H19L20 6L24 8L28 7L31 13L27 16V19L30 23L26 27L21 25L19 30H13L11 25L6 27L2 23L5 18L4 15L1 13L4 7L9 8L12 6Z"/><circle cx="16" cy="16" r="6" fill="#9a5035"/>',
 Glass:'<path fill="#86dded" d="M8 4H23L30 13L16 29L2 13Z"/><path fill="none" d="M8 4L11 13L16 29L21 13L23 4M2 13H30"/><path fill="#fff" stroke="none" d="M11 12L16 5L21 12Z"/>',
 Ribbon:'<path fill="#ff8d91" d="M14 14L5 29L11 27L14 30L16 18L20 30L23 26L28 28L18 14ZM16 13Q-1-4 3 17Q5 21 16 15Q31 23 29 9Q28 2 16 13Z"/><circle cx="16" cy="14" r="4"/>',
 Seeds:'<path d="M16 30V11M16 14Q9 10 16 2Q23 10 16 14M16 20Q5 19 5 9Q16 11 16 20M16 20Q27 19 27 9Q16 11 16 20M16 28Q5 27 5 18Q16 19 16 28M16 28Q27 27 27 18Q16 19 16 28"/>'
}
function icon(key){
 return '<svg class="icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 32 32" stroke="#593044" stroke-width="1.4" fill="#ffcd69" stroke-linejoin="round">'+glyphs[key]+'</svg>'
}
const stamps={}
for(const key of Object.keys(glyphs)){
 const img=new Image()
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon(key))
 stamps[key]=img
}
function token(key,x,y,r){
 dot(x,y,r+2,'#ffdf91');dot(x,y,r,'#241932')
 const img=stamps[key]
 if(img.naturalWidth)g.drawImage(img,x-r*.85,y-r*.85,r*1.7,r*1.7)
}
function butterfly(x,y,t,size){
 flap(Math.floor(t*12)%6,x,y,2.1*size)
}
function route(from,to,item,q,clock,hot=false){
 const [x,y]=sites[from],[u,v]=sites[to]
 // Bend cross-row paths into the lanes between building labels.
 const across=Math.abs(y-v)>140,bend=across?(Math.abs(x-u)<90?(x>650?-141:141):0):0
 const point=t=>{
  const q=across&&Math.abs(x-u)>90?(y>v?1-(1-t)**2:t*t):t
  return [x+(u-x)*q+bend*4*t*(1-t)+(from===to?Math.sin(t*6.28)*64:0),
   y+(v-y)*t-(across?0:Math.min(90,48+Math.abs(u-x)*.07))*4*t*(1-t)]
 }
 const n=Math.max(18,Math.ceil(Math.hypot(x-u,y-v)/14))
 for(let j=0;j<=n;j++){
  const a=j/n,[px,py]=point(a)
  dot(px,py,4.3,'#301934');dot(px,py,2.6,hot?'#ff8651':a<=q?'#ffe58c':'#fff4ea')
 }
 const [px,py]=point(q)
 if(hot){
  glow(px,py,60,'#fc4403');comet(Math.floor(clock*14)%5,px,py,2.6)
 }else{
  glow(px,py,58,'#ffd578');token(item,px,py,27)
  butterfly(px,py-34,clock,1.25)
 }
}
function burst(age,seed){
 const r=random(seed*7919),q=Math.min(1,age/1.34)
 if(reduced){flames(5,0,0,3);return}
 if(age>.26){
  g.save();g.globalAlpha=Math.min(1,(age-.26)*2)
  flames((Math.floor(age*12)+seed)%18,0,-5,3.4);g.restore()
 }
 if(q<1){
  glow(0,0,210*(1-q)+20,'#ff6b17')
  const ring=200*Math.sqrt(q)
  g.save();g.globalAlpha=1-q
  for(let i=0;i<112;i++){
   const a=i/112*TAU
   g.fillStyle='#ffeaa5';g.fillRect(Math.round(Math.cos(a)*ring),Math.round(Math.sin(a)*ring*.67),7,5)
  }
  for(let i=0;i<40;i++){
   const a=r()*TAU,d=80+r()*205,s=Math.sqrt(q)*d
   const x=Math.cos(a)*s,y=Math.sin(a)*s*.85-100*q+164*q*q
   g.fillStyle=i%2?light:ember;g.fillRect(Math.round(x),Math.round(y),8,8)
   g.fillStyle=whiteHot;g.fillRect(Math.round(x),Math.round(y),4,4)
  }
  g.restore();blast(q*26,0,0,3.55)
 }
}
function halo(i,colour,clock){
 const [x,y]=sites[i]
 g.save();g.translate(x,y)
 const r=51+3*Math.sin(clock*4)
 for(const w of [7,3]){
  g.strokeStyle=w===7?'#251628':colour;g.lineWidth=w
  g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()
 }
 g.restore()
}
function trace(trip,site,clock){
 if(site<0)return
 trip.deliveries.forEach((source,recipient)=>{
  if(source<0||(source!==site&&recipient!==site))return
  const [x,y]=sites[source],[u,v]=sites[recipient]
  const arc=Math.min(84,Math.hypot(x-u,y-v)*.19)
  const point=q=>[x+(u-x)*q,y+(v-y)*q-arc*4*q*(1-q)]
  for(let i=0;i<=28;i++){
   const pos=point(i/28)
   dot(...pos,3,'#482632');dot(...pos,1.8,'#ffdc86')
  }
  const q=reduced?.5:.1+.8*(clock*.46%1)
  const [a,b]=point(q)
  token(trip.tasks[source].makes,a,b,18)
  butterfly(a,b-24,clock,.9)
 })
}
function render(trip,time,art,now,site=-1){
 g.clearRect(0,0,1000,564)
 const clock=reduced?0:now*.001
 ambient(art,clock)
 if(time===0){
  butterfly(350+46*Math.sin(clock*.53),265+28*Math.cos(clock*.85)+7*Math.sin(clock*3),clock,.92)
  butterfly(661+33*Math.cos(clock*.6),145+24*Math.sin(clock*.9),clock+.86,.78)
  if(preview&&!reduced){
   const t=(now-preview.start)/1500
   if(t<1)route(preview.helper,preview.maker,preview.job.needs,Math.max(0,t),clock)
   else if(t<2)route(preview.maker,preview.to,preview.job.makes,t-1,clock)
   else preview=null
  }else trace(trip,site,clock)
  return
 }
 const e=trip.events.findLast(step=>time>=step.start)
 if(!e)return
 const q=Math.min(1,(time-e.start)/(e.t-e.start)),age=time-e.t
 const [x,y]=sites[e.to]
 g.fillStyle=e.kind==='spread'?'#10091f88':e.kind==='spark'?'#25133e75':'#20152855'
 g.fillRect(0,0,1000,564)
 trip.gifts.forEach(gift=>{
  if(time<gift.t||time>=trip.fire[gift.to])return
  const [u,v]=sites[gift.to]
  if(gift.from>=0){
   glow(u,v,64,'#4ef7cb');token(gift.item,u,v,25)
  }else{
   dot(u,v,25,'#ffe7a6');dot(u,v,22,'#a82e31')
   g.font='bold 32px Georgia';g.textAlign='center';g.fillStyle='#fff4ce';g.fillText('!',u,v+11)
  }
 })
 trip.fire.forEach((f,i)=>{
  if(time<f)return
  g.save();g.translate(...sites[i]);burst(time-f,i+321);g.restore()
 })
 if(time<e.end){
  const bad=e.kind==='missing'||e.kind==='short'||e.kind==='spread'||(e.kind==='spark'&&e.from<0)
  if(time<trip.fire[e.to])halo(e.to,bad?'#ff9166':'#8fffe1',time)
  if(e.kind==='supply'||e.kind==='gift'){
   halo(e.from,'#ffd47b',time)
   if(q<1||e.kind==='supply')route(e.from,e.to,e.item,q,time)
  }else if(e.kind==='spread'&&q<1)route(e.from,e.to,null,q,time,true)
  else if(e.kind==='short'||e.kind==='missing'){
   token(e.kind==='short'?e.item:trip.gifts.find(a=>a.to===e.to).item,x,y,27)
   ray(x-22,y+22,x+22,y-22,8,'#4b1a28');ray(x-22,y+22,x+22,y-22,4,'#ff8058')
  }else if(e.kind==='spark'){
   if(age<0){
    for(let j=18;j>=0;j--){
     const a=Math.max(0,q-j*.012),px=x+(x>500?-1:1)*(1-a)*230,py=-44+(y+44)*a*a
     if(j){
      g.fillStyle=j%2?'#fff3a9':'#ff6605';g.fillRect(Math.round(px),Math.round(py),12-j*.55,12-j*.55)
     }else{glow(px,py,63,'#ff8314');comet(Math.floor(time*12)%5,px,py,3)}
    }
   }else if(e.from>=0){
    for(let i=0;i<15;i++){
     const a=i/15*TAU,s=(i%2?135:90)*Math.sqrt(age)
     sparkle(Math.floor(age*7+i%2),x+Math.cos(a)*s,y+Math.sin(a)*s*.77,2.7)
    }
   }
  }
 }
 if(trip.win&&time>trip.impacts[2].t){
  for(let j=0;j<18;j++){
   const t=time-trip.impacts[2].t
   butterfly((j*127)%1000+40*Math.sin(t*3+j),580-t*(60+j*10),t+j,.65+(j%5)*.18)
  }
 }
}
