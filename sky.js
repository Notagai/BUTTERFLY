// A low-resolution sky that rises from a flower meadow into the stars.
const screenCanvas=document.getElementById('sky'),pen=screenCanvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let height=0,goal=0,previous=-1000
const logo=document.getElementById('wordmark'),ctx=logo.getContext('2d')
const alphabet={
 B:'11110 10001 10001 11110 10001 10001 11110',
 U:'10001 10001 10001 10001 10001 10001 01110',
 T:'11111 00100 00100 00100 00100 00100 00100',
 E:'11111 10000 10000 11110 10000 10000 11111',
 R:'11110 10001 10001 11110 10100 10010 10001',
 F:'11111 10000 10000 11110 10000 10000 10000',
 L:'10000 10000 10000 10000 10000 10000 11111',
 Y:'10001 10001 01010 00100 00100 00100 00100'
}
for(const [color,dy,stroke] of [['#241937',7,5],['#773757',5,3],['#301e45',0,4],['#ffbd66',1,0],['#fffae0',-1,0]]){
 ctx.fillStyle=color
 ;[...'BUTTERFLY'].forEach((char,i)=>alphabet[char].split(' ').forEach((row,y)=>[...row].forEach((v,x)=>{
  if(v==='1')ctx.fillRect(10+i*62+x*10-stroke,6+y*8+dy-stroke,12+stroke*2,9+stroke*2)
 })))
}
const pixel=(x,y,w,h,c)=>{pen.fillStyle=c;pen.fillRect(Math.floor(x),Math.floor(y),w,h)}
function wing(x,y,f,s=1,blue=false){
 const rows=['11110000','12331100','13222210','12342321','01234321','00122221','00013221','00123221','01233210','01222100','00111000']
 const pal=[null,'#331d47',blue?'#4b92eb':'#ff6b44',blue?'#76fafa':'#ffbd53','#fff9c5']
 const width=[1,.76,.34,.22,.43,.82][Math.floor(f*8)%6]
 pen.save();pen.translate(Math.floor(x),Math.floor(y));pen.scale(s,s)
 for(let side of [-1,1]){
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(+c)pixel(Math.round((8-i)*side*width),j-5,1,1,pal[+c])}))
  pixel(side,-5,1,2,pal[1]);pixel(2*side,-6,1,1,pal[1])
 }
 pixel(0,-3,1,7,pal[1])
 pen.restore()
}
function aerial(t){
 const w=screenCanvas.width,h=screenCanvas.height,u=height
 const grad=pen.createLinearGradient(0,0,0,h)
 const blend=(a,b)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*u)).join(',')+')'
 grad.addColorStop(0,blend([68,165,208],[25,17,65]))
 grad.addColorStop(.54,blend([166,226,235],[73,57,131]))
 grad.addColorStop(1,blend([255,196,116],[227,117,148]))
 pen.fillStyle=grad;pen.fillRect(0,0,w,h)
 const sunX=.79*w,sunY=h*(.18+.53*u)
 for(let i=-15;i<=15;i++){
  const n=Math.round(Math.sqrt(225-i*i))
  pixel(sunX-n,sunY+i,n*2,1,i>6?'#ffe193':'#fff4bb')
 }
 let seed=81273
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<130;j++){
  let x=rand()*w,y=rand()*h
  pen.globalAlpha=u*(.7+.3*Math.sin(j+t*2))
  pixel(x,y,1,1,'#fffade')
  if(j%9===0){pixel(x-1,y,3,1,'#fff7d8');pixel(x,y-1,1,3,'#fff7d8')}
 }
 pen.globalAlpha=1
 for(let j=0;j<13;j++){
  const a=(rand()*(w+135)+t*(1+j%3)*.85)%(w+135)-70,b=rand()*h*.75+u*65
  for(let z=0;z<6;z++){
   let x=a+rand()*55,hh=Math.floor(rand()*6)*2+2
   pixel(x,b-hh,22,hh,blend([252,244,219],[156,123,182]))
   pixel(x-2,b,26,3,blend([234,218,209],[127,94,163]))
  }
 }
 const rows=['#87afb9','#568b9e','#396976','#274553','#193445']
 for(let k=0;k<5;k++){
  for(let i=0;i<w;i+=2){
   let v=6*Math.sin(i*.074+k)+10*Math.sin(i*.032+k*3)+4*Math.sin(i*.147)
   let y=Math.floor(h*(.72+k*.057+.42*u)+v*(1-k*.13))
   if(k>=2&&rand()<.19){
    let l=5+rand()*12
    for(let q=0;q<5;q++)pixel(i-q,y-l+q*l/5,2*q+1,Math.ceil(l/5)+1,rows[k])
   }
   pixel(i,y,2,h,rows[k])
  }
 }
 for(let j=0;j<w/2;j++){
  const x=rand()*w,y=h-rand()*h*.088+u*64
  pixel(x,y,1,20,'#183741')
  if(j%3===0){pixel(x-1,y,3,3,j%2?'#ffb259':'#f98578');pixel(x,y+1,1,1,'#fff7ce')}
 }
 for(let j=0;j<14;j++){
  const x=(rand()*w+t*(1+j%3))%w,y=rand()*h
  pixel(x,y+Math.sin(t+j)*3,1,1,'#fffad6')
 }
 for(let j=0;j<4;j++){
  const x=w*[.095,.87,.17,.955][j]+8*Math.sin(t*.52+j*12)
  const y=h*([.4,.29,.79,.7][j]-.18*u)+Math.cos(t*1.17+j*10)*6
  wing(x,y,t+j,.9,j===2)
 }
}
function size(){
 const s=Math.max(2,Math.round(innerWidth/430))
 screenCanvas.width=Math.round(innerWidth/s);screenCanvas.height=Math.round(innerHeight/s)
 aerial(0)
}
function fly(now){
 if(now-previous>=65){
  previous=now
  height=reduced?goal:height+(goal-height)*.12
  if(!document.hidden)aerial(reduced?0:now/1000)
 }
 requestAnimationFrame(fly)
}
size();addEventListener('resize',size);requestAnimationFrame(fly)
