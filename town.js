// The illustrated background stays still. Every projectile, wave and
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
function projectile(s,t,trip){
 let u=(t-s.t+2)/2
 if(u<0||u>1||trip.fire[s.from]<=s.t-2||t>trip.fire[s.to])return
 let [x,y]=sites[s.from],[a,b]=sites[s.to]
 let danger=trip.conflicts.some(c=>c.t===s.t&&c.to===s.to)
 let h=Math.min(96,Math.hypot(a-x,b-y)*.16)
 let color=danger?'#ff3c12':'#37daff'
 g.save()
 for(let k=17;k>=0;k--){
 let q=u-k*.008;if(q<0)continue
 let px=x+(a-x)*q,py=y+(b-y)*q-h*4*q*(1-q)
 g.globalAlpha=(1-k/18)**1.4
 if(k){dot(px,py,(danger?6:3)*(1-k/18),color);continue}
 glow(px,py,danger?42:23,color)
 dot(px,py,danger?12:6,danger?'#ab1c09':'#154375')
 dot(px,py,danger?10:5,color)
 star(px,py,danger?21:9,'#fff6b4');dot(px,py,danger?5:3,'white')
 }
 g.restore()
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
function render(trip,time,art,now){
 g.clearRect(0,0,1000,564)
 let f=trip.conflicts[0],age=f?time-f.t:-1
 ambient(art,reduced?0:now*.001)
 if(time>0&&time<trip.end){
 g.fillStyle='rgba(13,8,32,'+(age<0?.22:.42)+')';g.fillRect(0,0,1000,563)}
 trip.sparks.forEach(s=>projectile(s,time,trip))
 if(age<0)return
 let fade=Math.min(1,Math.max(0,(trip.end-time)*1.35))
 g.save();g.globalAlpha=fade
 trip.parent.forEach((j,i)=>{
 if(j<0||time<trip.fire[j]||time>=trip.fire[i])return
 let [x,y]=sites[j],[a,b]=sites[i],q=(time-trip.fire[j])/(trip.fire[i]-trip.fire[j])
 let px=x+(a-x)*q,py=y+(b-y)*q
 ray(x,y,px,py,8,'#ff5517');ray(x,y,px,py,3,'#fff084');glow(px,py,38,'#ff8200');star(px,py,19,'#fffdc2')})
 trip.fire.forEach((f,i)=>{
 if(time<f||!fade)return
 g.save();g.translate(...sites[i]);burst(time-f,i+321);g.restore()})
 g.restore()
}
