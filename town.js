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
 Song:'<path fill="#f9ad74" d="M10 9L26 4V21H23V11L13 14V25H10Z"/><ellipse cx="8" cy="25" rx="5" ry="3.5"/><ellipse cx="21" cy="21" rx="5" ry="3.5"/>',
 Kite:'<path fill="none" d="M15 22Q25 26 17 30M20 27l5 1"/><path fill="#ef8261" d="M5 9L18 2L28 12L15 24Z"/><path d="M18 2L15 24L28 12Z"/><path fill="none" d="M5 9L28 12"/>',
 Lantern:'<path fill="none" d="M12 6Q16-1 20 6M16 25v5"/><path fill="#e66b4e" d="M9 6H23L27 15L23 24H9L5 15Z"/><path d="M12 6H20L22 15L20 24H12L10 15ZM8 5H24V8H8ZM8 23H24V26H8Z"/>',
 Flock:'<path fill="#fff2cc" d="M2 26L9 19Q4 15 4 4L17 14Q21 6 26 12L31 14L26 16Q23 25 11 23L6 28Z"/><path fill="#85c7dc" d="M17 18Q9 9 1 12Q5 22 17 18Z"/><circle cx="23" cy="13" r="1" fill="#28213a"/>',
 Mirror:'<path d="M17 18L8 30L4 27L14 15Z"/><ellipse cx="19" cy="13" rx="10" ry="11"/><ellipse fill="#90dbe0" cx="19" cy="13" rx="7" ry="8"/><path fill="#fff" stroke="none" d="M14 14L20 6H23L15 17Z"/>',
 Fan:'<path fill="#fc9276" d="M16 28L1 13Q16-5 31 13Z"/><path d="M16 28L7 8L12 6ZM16 28L20 6L25 8Z"/><circle cx="16" cy="26" r="3"/>',
 Paper:'<path fill="#fff1c4" d="M6 3H21L27 10V29H6Z"/><path d="M21 3V10H27M10 14H22M10 18H22M10 22H18"/>',
 Brass:'<path d="M13 2H19L20 6L24 8L28 7L31 13L27 16V19L30 23L26 27L21 25L19 30H13L11 25L6 27L2 23L5 18L4 15L1 13L4 7L9 8L12 6Z"/><circle cx="16" cy="16" r="6" fill="#9a5035"/>',
 Glass:'<path fill="#86dded" d="M8 4H23L30 13L16 29L2 13Z"/><path fill="none" d="M8 4L11 13L16 29L21 13L23 4M2 13H30"/><path fill="#fff" stroke="none" d="M11 12L16 5L21 12Z"/>',
 Ribbon:'<path fill="#ff8d91" d="M14 14L5 29L11 27L14 30L16 18L20 30L23 26L28 28L18 14ZM16 13Q-1-4 3 17Q5 21 16 15Q31 23 29 9Q28 2 16 13Z"/><circle cx="16" cy="14" r="4"/>',
 Grain:'<path d="M16 30V11M16 14Q9 10 16 2Q23 10 16 14M16 20Q5 19 5 9Q16 11 16 20M16 20Q27 19 27 9Q16 11 16 20M16 28Q5 27 5 18Q16 19 16 28M16 28Q27 27 27 18Q16 19 16 28"/>'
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
 g.save();g.translate(x,y);g.rotate(.26*Math.sin(t*4))
 g.scale(size,size)
 for(let sign of [1,-1]){
  g.save();g.scale(sign*(.22+.78*Math.abs(Math.sin(t*10))),1)
  for(let [a,b,c,d,e] of [[6,-5,9,5,-.8],[5,4,6,4,.72]]){
   g.fillStyle='#ff9841';g.strokeStyle='#612f37';g.lineWidth=1.6
   g.beginPath();g.ellipse(a,b,c,d,e,0,TAU);g.fill();g.stroke()
   dot(a*1.4,b,1.8,'#fff1ab')
  }
  g.restore()
 }
 ray(0,-4,0,6,2,'#341b2b');g.restore()
}
function courier(from,to,key,q,clock){
 if(q<0||q>1)return
 const [x,y]=sites[from],[u,v]=sites[to],h=from===to?32:Math.min(85,Math.hypot(x-u,y-v)*.18)
 const path=t=>[x+(u-x)*t,y+(v-y)*t-4*h*t*(1-t)]
 for(let j=0;j<32*q;j++){
  const a=j/32
  dot(...path(a),2.5,'#523045');dot(...path(a),1.7,'#ffefaf')
 }
 const [a,b]=path(q)
 glow(a,b,43,'#ffd578')
 token(key,a,b,19)
 butterfly(a,b-26,clock,1.05)
}
function spark(event,time){
 const [x,y]=sites[event.to],age=time-event.t
 if(age< -1.65)return
 if(age<0){
  for(let i=25;i>=0;i--){
   const t=-(age-i*.013)/1.65,a=x+(x<500?1:-1)*180*t,b=y-(y+60)*t
   if(i){dot(a,b,(1-i/26)*10,i<10?'#ffc042':'#ff6125');continue}
   glow(a,b,54,'#ff6807');dot(a,b,12,'#ff591c');star(a,b,24,'#ffe798');dot(a,b,7,'white')
  }
 }else if(event.from>=0&&age<1.8){
  const q=age/1.8
  g.save();g.globalAlpha=1-q
  glow(x,y,85,'#76ffd0')
  for(let i=0;i<20;i++){
   const a=i*TAU/20,s=(i%2?120:85)*Math.sqrt(q)
   star(x+Math.cos(a)*s,y+Math.sin(a)*s*.76,7-i%4,i%2?'#ffe5a1':'#adffef')
  }
  g.restore()
 }
}
function burst(age,seed){
 let r=random(Math.imul(5317,seed))
 g.save()
 // Rolling smoke and an expanding ring of debris.
 for(let j=0;j<27;j++){
 let q=(age+r()*.97)%1.6,dx=(r()-.5)*116+q*18,y=35-q*72
 g.globalAlpha=.85*Math.min(1,age*5)*(1-q/1.65)
 dot(dx,y,15+r()*23,'#2e1e33')}
 g.globalAlpha=1
 if(age<1.35){
 let k=age/1.35
 g.strokeStyle='rgba(255,228,133,'+(1-k)+')';g.lineWidth=6*(1-k)
 g.beginPath();g.ellipse(0,23,172*Math.sqrt(k),91*Math.sqrt(k),0,0,TAU);g.stroke()
 for(let j=0;j<43;j++){
 let a=r()*TAU,s=70+r()*166,x=Math.cos(a)*s*k,y=Math.sin(a)*s*k-62*k+83*k*k
 g.globalAlpha=1-k;ray(x,y,x*.88,y*.88,1+r()*3,'#ffcf4d');dot(x,y,1+r()*2,'#fffdd9')}
 }
 g.globalAlpha=1
 glow(0,14,128,'#e23106')
 for(let j=0;j<34;j++){
 let q=(age*1.27+r())%1,x=(r()-.5)*100+Math.sin(j+age*6)*8,y=45-q*90,size=4+(1-q)*(9+r()*16)
 g.globalAlpha=1-q*q
 dot(x,y,size,'#d93e0b');dot(x,y+4,size*.75,'#ff9922');dot(x,y+6,size*.47,'#ffe672')}
 if(age<1.1){
 let k=age/1.1,m=Math.sin(Math.PI*Math.sqrt(k))
 g.globalAlpha=1-k*k
 for(let j=0;j<13;j++){
 let x=Math.cos(j*2.4)*55*m,y=Math.sin(j*2.4)*38*m-36*k
 dot(x,y,35*m,'#f04b0b');dot(x,y,29*m,'#ffac1e');dot(x,y,20*m,'#fff5b0')}
 glow(0,-15,185*m+.1,'#ffdb6c');dot(0,-12,43*m,'#fffcea')}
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
 const age=trip.first?time-trip.first.t:-1
 const clock=reduced?0:now*.001
 ambient(art,clock)
 if(time===0){
  butterfly(350+46*Math.sin(clock*.53),265+28*Math.cos(clock*.85)+7*Math.sin(clock*3),clock,.92)
  butterfly(661+33*Math.cos(clock*.6),145+24*Math.sin(clock*.9),clock+.86,.68)
  trace(trip,site,clock)
  return
 }
 g.fillStyle=age>=0?'#10091f75':'#110d263d'
 g.fillRect(0,0,1000,564)
 trip.deliveries.forEach((from,i)=>{
  if(from>=0)courier(from,i,trip.tasks[i].needs,(time-.35-i*.29)/1.85,time)
 })
 trip.impacts.forEach((e,i)=>{
  if(e.from>=0){
   const q=(time-3.7-i*.37)/1.5
   if(q<1)courier(e.from,e.to,e.ward,q,time)
   else if(time<trip.fire[e.to]){
    const [x,y]=sites[e.to]
    glow(x,y,62,'#3affbd');token(e.ward,x,y,22)
   }
  }else if(time>3.7&&time<e.t){
   const [x,y]=sites[e.to]
   glow(x,y,43,'#fe542d');dot(x,y,16,'#a83824')
   g.font='bold 23px Georgia';g.textAlign='center';g.fillStyle='#fff4ce';g.fillText('!',x,y+8)
  }
  if(trip.fire[e.to]>=e.t)spark(e,time)
 })
 if(trip.win&&time>8.4){
  for(let j=0;j<18;j++){
   const t=time-8.4,x=(j*127)%1000,y=580-t*(70+j*11)
   butterfly(x+40*Math.sin(t*3+j),y,t+j,.6+(j%5)*.17)
  }
 }
 if(age<0)return
 g.save()
 trip.parent.forEach((j,i)=>{
 if(j<0||time<trip.fire[j]||time>=trip.fire[i])return
 let [x,y]=sites[j],[a,b]=sites[i],q=(time-trip.fire[j])/(trip.fire[i]-trip.fire[j])
 let px=x+(a-x)*q,py=y+(b-y)*q
 ray(x,y,px,py,8,'#ff5517');ray(x,y,px,py,3,'#fff084');glow(px,py,38,'#ff8200');star(px,py,19,'#fffdc2')})
 trip.fire.forEach((f,i)=>{
 if(time<f)return
 g.save();g.translate(...sites[i]);burst(time-f,i+321);g.restore()})
 g.restore()
}

