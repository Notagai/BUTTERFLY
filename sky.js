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
function wing(x,y,f,s=1,blue=false,surface=pen,colors=null){
 const brush=surface
 const pixel=(x,y,w,h,c)=>{brush.fillStyle=c;brush.fillRect(Math.floor(x),Math.floor(y),w,h)}
 const rows=['11110000','12331100','13222210','12342321','01234321','00122221','00013221','00123221','01233210','01222100','00111000']
 const pal=colors||[null,'#331d47',blue?'#4b92eb':'#ff6b44',blue?'#76fafa':'#ffbd53','#fff9c5']
 const width=[1,.76,.34,.22,.43,.82][Math.floor(f*8)%6]
 brush.save();brush.translate(Math.floor(x),Math.floor(y));brush.scale(s,s)
 for(let side of [-1,1]){
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(+c)pixel(Math.round((8-i)*side*width),j-5,1,1,pal[+c])}))
  pixel(side,-5,1,2,pal[1]);pixel(2*side,-6,1,1,pal[1])
 }
 pixel(0,-3,1,7,pal[1])
 brush.restore()
}
function aerial(t){
 const w=screenCanvas.width,h=screenCanvas.height,u=Math.min(1,height)
 const grad=pen.createLinearGradient(0,0,0,h)
 const stops=[
  [[68,165,208],[166,226,235],[255,196,116]],
  [[48,96,186],[154,202,248],[255,224,182]],
  [[120,58,116],[255,155,66],[255,230,118]],
  [[14,11,58],[66,47,125],[241,119,149]],
  [[4,5,24],[13,14,53],[46,49,114]]
 ]
 const k0=Math.min(3,Math.floor(u*4)),p=u*4-k0
 const blend=(a,b,v=u)=>'rgb('+a.map((n,i)=>Math.round(n+(b[i]-n)*v)).join(',')+')'
 ;[0,.54,1].forEach((pos,i)=>grad.addColorStop(pos,blend(stops[k0][i],stops[k0+1][i],p)))
 pen.fillStyle=grad;pen.fillRect(0,0,w,h)
 const sunX=.79*w,sunY=h*(.18+1.18*u*u)
 for(let i=-15;i<=15;i++){
  const n=Math.round(Math.sqrt(225-i*i))
  pixel(sunX-n,sunY+i,n*2,1,i>6?'#ffe193':'#fff4bb')
 }
 let seed=81273
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<240;j++){
  let x=rand()*w,y=(rand()*h+u*h*.28)%h
  pen.globalAlpha=Math.max(0,(u-.32)/.68)*(.7+.3*Math.sin(j+t*2))
  pixel(x,y,1,1,'#fffade')
  if(j%9===0){pixel(x-1,y,3,1,'#fff7d8');pixel(x,y-1,1,3,'#fff7d8')}
 }
 pen.globalAlpha=1
 if(height>1){
  pen.save()
  const glow=Math.min(1,(height-1)*4),secret=height>=1.5
  pen.globalCompositeOperation='lighter'
  for(let j=0;j<9;j++){
   const x=w*(.5+.48*Math.cos(j*4)),y=h*(.5+.44*Math.sin(j*4+t*.05))
   const halo=pen.createRadialGradient(x,y,0,x,y,w*.22)
   halo.addColorStop(0,secret?'#ee8739':j%2?'#702493':'#1b6079')
   halo.addColorStop(1,'transparent')
   pen.globalAlpha=.52*glow;pen.fillStyle=halo;pen.fillRect(0,0,w,h)
  }
  for(let x=0;x<w;x+=2){
   const y=h*(.18+.085*Math.sin(x*.032+t*.5)+.032*Math.sin(x*.086-t))
   for(let i=0;i<10;i++){
    pen.globalAlpha=glow*(10-i)*.038
    pixel(x,y-i*4,2,4,secret?'#ffbb63':i<4?'#40ffd1':'#ac63ff')
   }
  }
  if(secret){
   for(let side of [-1,1])for(let j=0;j<160;j++){
    const a=j*Math.PI/80,r=2*Math.exp(Math.cos(a))-4*Math.cos(4*a)-2*Math.sin(a/12)**5
    pen.globalAlpha=.64+.34*Math.sin(t*2+j*.4)
    pixel(w*(.5+side*.415)+r*Math.sin(a)*w*.011,h*.45-r*Math.cos(a)*h*.045,j%8?1:2,j%8?1:2,'#ffe598')
   }
  }
  pen.restore()
 }
 if(u>.58){
  const rise=(u-.58)/.42-Math.max(0,height-1)*.68
  const cx=w*.125,cy=h*(.17-.35*(1-rise)),r=Math.min(19,Math.floor(w*.063))
  const ring=(a,b)=>{for(let i=a;i<b;i++){
   const x=i/(r*1.65),y=Math.sqrt(Math.max(0,1-x*x))*r*.27
   pixel(cx+i,cy-i*.32+(a<0?-y:y),2,2,'#ffd790')
  }}
  ring(-Math.floor(r*1.65),Math.ceil(r*1.65))
  for(let i=-r;i<=r;i++){
   const m=Math.round(Math.sqrt(r*r-i*i))
   pixel(cx-m,cy+i,2*m+1,1,i>r*.35?'#934f98':i>0?'#e27b93':i<-r*.5?'#ffdaac':'#ff9d80')
  }
  ring(0,Math.ceil(r*1.65))
  for(let i=-Math.floor(r*1.65);i<0;i++)
   pixel(cx+i,cy-i*.32+Math.sqrt(1-(i/(r*1.65))**2)*r*.27,2,2,'#fff2c2')
  for(let x=0;x<w;x+=2){
   const y=Math.round(h*(1.22-.47*rise+.52*(x/w-.5)**2))
   ;['#333888','#315abc','#4baaf5','#b7ffff','#51c9ff','#236aca','#183b94','#142864'].forEach((c,i)=>pixel(x,y+[-12,-8,-4,-1,1,4,10,22][i],2,h,c))
   if(Math.sin(x*.06)+Math.sin(x*.17)>0)pixel(x,y+6+Math.sin(x*.09)*2,2,2,'#86dbfc')
  }
 }
 for(let j=0;j<13;j++){
  const a=(rand()*(w+135)+t*(1+j%3)*.85)%(w+135)-70,b=rand()*h*.75+h*1.65*u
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
   let y=Math.floor(h*(.72+k*.057+1.18*u)+v*(1-k*.13))
   if(k>=2&&rand()<.19){
    let l=5+rand()*12
    for(let q=0;q<5;q++)pixel(i-q,y-l+q*l/5,2*q+1,Math.ceil(l/5)+1,rows[k])
   }
   pixel(i,y,2,h,rows[k])
  }
 }
 for(let j=0;j<w/2;j++){
  const x=rand()*w,y=h-rand()*h*.088+u*h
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
  height=reduced?goal:Math.abs(goal-height)<.002?goal:height+(goal-height)*.085
  if(!document.hidden)aerial(reduced?0:now/1000)
 }
 requestAnimationFrame(fly)
}
size();addEventListener('resize',size);requestAnimationFrame(fly)
