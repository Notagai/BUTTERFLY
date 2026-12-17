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
function butterfly(x,y,t,size){
 flap(Math.floor(t*12)%6,x,y,2.1*size)
}
function route(from,to,q,clock){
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
  dot(px,py,4.3,'#301934');dot(px,py,2.6,a<=q?'#ffe58c':'#fff4ea')
 }
 const [px,py]=point(q)
 glow(px,py,44,'#ffd578')
 butterfly(px,py,clock,1.48)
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

function drawVillage(board,record,state,hover,effect,now){
 const clock=reduced?0:now/1000
 g.clearRect(0,0,1000,564)
 ambient(board.edition.art,clock)
 const age=effect?(now-effect.start)/1000:100
 const show=effect&&effect.final&&age<3&&!reduced
 if(show&&!state.win){
  g.fillStyle='rgba(35,13,45,'+Math.min(.32,age*.3,(3-age)*.45)+')'
  g.fillRect(0,0,1000,564)
 }
 if(hover>=0&&!state.win&&!record.picks.includes(hover)&&record.picks.length<3){
  const target=board.links[hover]
  for(const i of [hover,target])halo(i,state.hits[i]?'#ffa677':'#ffe894',clock)
  route(hover,target,reduced?.55:(clock*.54)%1,clock)
 }
 for(const i of record.picks){
  const moving=effect?.from===i&&age<.74&&!reduced
  if(moving||hover===i)route(i,board.links[i],moving?age/.74:reduced?.45:(clock*.48)%1,clock)
  const [x,y]=sites[i]
  glow(x,y,57,'#ffd355')
  butterfly(x,y+5*Math.sin(clock*3+i),clock+i,1.62)
 }
 sites.forEach(([x,y],i)=>{
  if(state.hits[i]){
   const color=state.hits[i]>1?'#ff9968':'#88ffdc'
   halo(i,color,clock)
   if(!record.picks.includes(i)){
    dot(x,y,24,'#1d2832')
    ray(x-10,y,x-3,y+8,6,color);ray(x-3,y+8,x+12,y-10,6,color)
   }
  }
  if(!show)return
  const t=age-.92-i*.105
  if(!state.hits[i]){
   if(t<0){
    const q=1+Math.max(-1,t/.8)
    comet(Math.floor(clock*14)%5,x+75*(1-q),-60+(y+60)*q*q,3)
   }else{
    g.save();g.translate(x,y);g.globalAlpha=Math.min(1,(3-age)*2)
    burst(t,321+i);g.restore()
   }
  }else if(t>0&&t<1){
   for(let j=0;j<9;j++){
    const a=j*TAU/9,r=Math.sqrt(t)*94
    sparkle(t*7,x+Math.cos(a)*r,y+Math.sin(a)*r,2.3)
   }
  }
 })
 if(show&&state.win)for(let i=0;i<19;i++){
  butterfly((i*137)%1000+Math.sin(i+clock*2)*32,600-age*(150+i*9),i+clock,.9)
 }
 if(record.picks.length===0&&hover<0)butterfly(350+46*Math.sin(clock*.53),270+29*Math.cos(clock),clock,1.15)
}
