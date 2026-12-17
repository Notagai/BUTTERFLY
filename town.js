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


// The street is cached at a low native resolution. Moving actors are
// sampled at the requested time, so dragging backwards needs no physics reset.
let backplate=null
const sky=new Image()
sky.onload=()=>{backplate=null}
const brown='#402232',oak='#975032',gold='#ffbc53',straw='#ffe096',slate='#2c253b',teal='#2f9282'
const floorY=535
function block(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function beam(x,y,u,v,w,c){
 ray(x,y,u,v,w+5,brown);ray(x,y,u,v,w,c)
 ray(x-1,y-2,u-1,v-2,Math.max(1,w*.2),'#ffd47a87')
}
function bush(x,y,z,r){
 for(let j=0;j<30;j++){
  const a=r()*6.28,d=r()*z,xx=x+d*Math.cos(a),yy=y+d*.72*Math.sin(a)
  block(xx,yy,10,11,['#142d37','#2e4d3a','#577636','#91a742'][Math.floor(r()*4)])
  if(j%4===0){block(xx,yy,6,7,j%3?'#ffab54':'#e46352');block(xx+2,yy,3,4,straw)}
 }
}
function scenery(){
 const r=random(31272)
 block(0,0,1000,620,'#674156')
 if(sky.naturalWidth)g.drawImage(sky,0,0,1000,510)
 block(0,0,1000,472,'#30143122')
 for(let i=0;i<45;i++)bush(i*25,452+r()*20,22,r)
 block(0,463,1000,165,'#936144')
 for(let y=465;y<618;y+=12){
  for(let x=-30;x<1010;){
   const w=r()*29+10
   block(x,y,w-2,10,['#ae7650','#bb8152','#ce9363','#d8a36d','#a8694b'][Math.floor(r()*5)])
   block(x+1,y,w-5,2,'#fac99573')
   x+=w
  }
 }
 for(let y of [506,534])block(0,y,1000,6,'#5530313a')
 // Wooden water chute and race
 for(const x of [292,355]){
  beam(x,210,x,461,22,oak)
  for(let q=0;q<4;q++)block(x+q*3-8,224+r()*130,2,70,'#391c3066')
 }
 beam(289,435,383,229,9,oak)
 beam(358,279,425,208,12,oak)
 beam(244,185,426,214,27,oak)
 beam(238,172,430,203,8,'#d48540')
 for(let k=0;k<8;k++)block(249+k*23,181+k*3.7,4,19,brown)
 block(417,202,29,25,brown);block(421,203,21,24,'#c06e35')
 block(423,204,6,24,gold);block(414,221,35,8,slate);block(419,221,21,4,straw)
 for(let j=0;j<5;j++)bush(278+j*25,454,20,r)
 // Bell tower with carved roof, lantern hook and tiny market awning
 for(const x of [727,934]){
  beam(x,82,x,463,21,oak)
  beam(x,185,830,74,13,oak)
  block(x-14,393,29,70,brown);block(x-11,393,7,55,oak)
  for(let j=0;j<4;j++)block(x-14,386+j*5,30,3,gold)
 }
 beam(700,75,958,75,27,oak)
 for(let j=0;j<6;j++){
  let l=26*j
  block(808-l,7+j*11,44+2*l,15,brown)
  block(810-l,7+j*11,40+2*l,10,j%2?'#9e3e31':'#c65c39')
  for(let x=815-l;x<842+l;x+=21)block(x,9+j*11,7,3,'#f49646')
 }
 for(let j=0;j<3;j++){
  const x=890+j*38
  block(x,360,37,106,brown);block(x+5,361,4,101,'#cc7353')
 }
 for(let i=0;i<9;i++){
  const x=871+i*16,c=i%2?'#e95837':'#fff0bf'
  block(x,317,16,43,c);dot(x+8,360,8,c);block(x,343,16,8,'#4b20242e')
 }
 block(864,418,139,49,brown);block(866,420,133,34,oak)
 for(let j=0;j<16;j++)dot(884+r()*124,410+r()*7,8,j%2?'#c23b32':'#fb9231')
 for(let x of [0,36,87,700,738,978])bush(x,459,28,r)
 for(let x of [11,78,128,185]){
  beam(x,370,x,464,12,'#af6937')
 }
 for(let y of [396,436])beam(-2,y,190,y,12,oak)
 // Festival bunting
 for(let k=0;k<2;k++){
  const a=k?938:4,b=k?1103:718
  const pos=p=>[a+(b-a)*p,48+42*Math.sin(p*Math.PI)]
  for(let j=0;j<32;j++){
   let [x,y]=pos(j/32),[u,v]=pos((j+1)/32)
   ray(x,y,u,v,3,brown)
   if(j%2===0)for(let m=0;m<7;m++)block(x+m*1.5,y+4*m,21-3*m,4,['#e96737','#e9b747','#318f91'][j%3])
  }
 }
 for(let i=0;i<53;i++)bush(i*21,612+r()*20,25+r()*18,r)
}
function backdrop(){
 if(!backplate){
  backplate=document.createElement('canvas')
  backplate.width=500;backplate.height=310
  g.save();g.setTransform(.5,0,0,.5,0,0);scenery();g.restore()
  backplate.getContext('2d').drawImage(canvas,0,0,500,310,0,0,500,310)
 }
 g.imageSmoothingEnabled=false;g.drawImage(backplate,0,0,1000,620)
}
function wheel(x,y,r,q,mill=false){
 g.save();g.translate(x,y);g.rotate(q)
 if(mill)dot(0,0,r,'#32233a88')
 g.strokeStyle=brown;g.lineWidth=mill?20:8;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()
 g.lineWidth=mill?11:3;g.strokeStyle='#c67438';g.stroke()
 for(let k=0;k<(mill?12:8);k++){
  g.rotate(TAU/(mill?12:8))
  block(-2,0,5,r,oak)
  if(mill){
   block(-11,r-4,21,20,brown)
   block(-9,r-3,17,16,'#bd6632');block(-9,r-3,3,16,'#f1ac55')
  }
 }
 dot(0,0,mill?19:7,brown);dot(0,0,mill?12:4,gold)
 g.restore()
}
function sprite(rows,x,y,s,pal,flip=false){
 g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1)
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{
  if(+v)block((i-row.length/2)*s,(j-rows.length)*s,s,s,pal[+v-1])
 }))
 g.restore()
}
const rooster=['00000001110','00000015551','11010014441','13131014146','01311114410','11314444510','01334444100','00133341000','00011110000','00006060000','00066066000']
const kitty=['11000011001','12111121001','12222221012','12122121121','12344321121','01222222210','00122222210','00121112100','00110001100']
const puppy=['000111100000','001322310001','012222331012','013212231121','001244222221','011444322221','013433222221','001111121121','000012100121','000011100111']
const pony=['00000000000100100','00000000001211210','00000000013322210','00000000133224210','00000000133222221','00000001332222121','00000013222622441','00111113222615551','01322232222601110','13222222222610000','13122222222610000','13122222222100000','13112222111000000','31001111000000000']
function drawCart(x,t,wet,ghost=false){
 g.save();g.translate(Math.round(x),floorY)
 if(ghost)g.globalAlpha=.35
 const m=x*.059
 g.fillStyle='#42253177';g.beginPath();g.ellipse(48,-1,113,10,0,0,TAU);g.fill()
 for(let k=0;k<4;k++){
  let xx=87+(k%2)*33+(k<2?0:6),f=Math.sin(m+(k%2)*3.14+(k<2?0:3.14))
  ray(xx,-24,xx+7*f,-4+Math.min(0,f*5),8,k<2?'#482231':'#94432c')
  block(xx+f*7-5,-7+Math.min(0,f*5),11,6,brown)
 }
 sprite(pony,103,-16+Math.sin(m*2)*1.2,5,[brown,'#b85d31','#4d2633','#f4cb8c','#f0b091','#faad3c'])
 beam(-47,-30,108,-30,7,'#ae5c33')
 block(-43,-76,88,50,brown);block(-39,-71,80,41,'#b8602c')
 for(let k=0;k<8;k++)block(-37+k*10,-70,5,39,'#e68c3d')
 block(-45,-74,92,7,'#643034');block(-43,-43,88,6,'#5e3035')
 block(-41,-77,84,7,brown)
 if(wet){
  block(-39,-78,80,9,'#40d4ed')
  for(let i=0;i<5;i++)block(-39+i*16,-81+Math.sin(t*4+i)*2,16,5,'#affaff')
  for(let j=0;j<8;j++)block(-6+j*.75,-65+j*3,12-j*1.3,5,'#a0fcff')
 }
 // Driver
 block(47,-79,24,50,brown);block(49,-76,19,33,'#327e80');block(62,-69,21,8,straw)
 block(46,-99,26,25,brown);block(51,-96,19,18,'#ffc58b');block(65,-92,4,4,brown)
 block(43,-101,35,8,'#ffb448');block(48,-110,20,10,'#d9742b')
 for(let u of [-26,30])wheel(u,-16,15,m)
 g.restore()
}

function drawWorld(s,p,t,base,showGhost,rewinding=false,idle=0){
 backdrop()
 g.save()
 const dt=t-s.fall,wt=t-s.water,clock=reduced?0:t+idle
 const x=shownWagon(s,t)
 wheel(331,285,67,wt*.54,true)
 // A leaf rides a paddle or a falling apple tips the channel.
 if(p[2]===1&&wt>=-2.3&&wt<-.86){
  let a=(wt+2.3)/1.44,u=336+30*a,v=105+90*a*a
  block(u-9,v-9,20,19,brown);block(u-7,v-8,15,15,'#ee4138')
  block(u-5,v-6,5,4,straw);block(u-1,v-15,4,8,brown);block(u+2,v-15,9,5,'#9db745')
 }
 if(p[2]===2&&wt>=-6&&wt<.6){
  g.save();g.translate(331,285);g.rotate(wt*.54);block(-10,60,23,19,'#2c5939');block(-7,62,20,12,'#a7d752');block(-13,64,20,4,'#f1d865');g.restore()
 }
 // Bell and lantern
 const ring=Math.max(0,dt+1.4)
 g.save();g.translate(830,176);g.rotate(Math.sin(ring*9)*.48*Math.exp(-ring));block(-4,-92,8,95,brown)
 dot(0,45,11,brown);dot(0,44,7,gold)
 dot(0,14,24,brown);dot(0,14,20,'#ec8b28')
 block(-25,12,50,27,brown);block(-21,12,42,23,'#d17023');block(-15,3,8,29,straw)
 block(-32,33,64,10,brown);block(-29,34,58,5,gold)
 g.restore()
 if(p[4]){
  const bob=dt<-1.5?0:Math.sin((dt+1.5)*5)*5
  block(748,225,48,8,brown);block(763,192,23,33,slate);block(767,194,14,29,teal)
  block(762,171,24,23,brown);block(769,173,16,17,'#ffcc8e')
  block(778,179,4,4,brown);block(757,168,34,8,'#a53631')
  ray(786,203,805,191+bob,6,'#ffcc8e')
  ray(811,213,804,190+bob,3,brown)
 }
 if(dt<0){
  const a=Math.max(0,1+dt),yy=285+172*a*a
  if(a===0)ray(830,222,830,yy-21,3,brown)
  glow(830,yy,76,'#ff891b')
  block(811,yy-25,38,50,brown);block(815,yy-19,30,38,'#fc632b');block(820,yy-15,20,28,'#fff6ad')
  block(807,yy-25,46,7,gold);block(807,yy+19,46,6,gold)
  flames(Math.floor(clock*10)%18,830,yy-7,.48)
 }
 // Characters move off the road at the same instant the driver passes them.
 const jump=(a,d)=>Math.sin(Math.max(0,Math.min(1,a/d))*Math.PI)
 let catRun=Math.max(0,Math.min(1,t-s.clear+1)),dogRun=Math.max(0,Math.min(1,t-s.leave+1))
 sprite(rooster,98,378-jump(t-s.start+.45,1)*29,6,[brown,'#905335','#1d726b','#fff6ca','#ed4932',gold])
 sprite(kitty,266-catRun*63,520-catRun*74-jump(t-s.clear+1,1)*30-(p[1]===2&&t>=s.cat&&t<s.clear?Math.abs(Math.sin(t*4))*16:0),5,[brown,'#ff9636','#703332','#ffdfaa'],catRun>.5)
 sprite(puppy,630+dogRun*47,520-dogRun*76-jump(t-s.leave+1,1)*25-(p[3]===2&&t>=s.dog&&t<s.leave?Math.abs(Math.sin(t*4))*17:0),5,[brown,'#ac5b2b','#653136','#ffca79'],dogRun>.5)
 if(showGhost&&Math.abs(shownWagon(base,t)-x)>5)drawCart(shownWagon(base,t),t,false,true)
 drawCart(x,t,s.wet&&wt>=0&&(!s.win||dt<.28))
 if(wt>=-1&&wt<.46){
  const r=random(44)
  for(let i=0;i<75;i++){
   const a=wt+1-r()*.21
   if(a<0||a>1.04)continue
   block(410+40*r(),228+220*a*a,4+r()*5,10+r()*17,['#2c70ad','#40ccea','#b3fdff'][i%3])
  }
 }
 if(wt>=0&&wt<1.3||s.win&&dt>=0&&dt<1.6){
  const last=s.win&&dt>=0,age=last?dt:wt,r=random(32),u=last?830:430,v=last||s.wet?455:530
  for(let i=0;i<50;i++){
   let a=(r()-.5)*230,b=110+r()*142,y=v-b*age+190*age*age
   if(y<=536)block(u+a*age,y,6,9,i%2?'#59ddea':'#d5fcff')
  }
 }
 if(dt>=0){
  if(s.win){
   for(let i=0;i<16;i++){
    let a=i/16*TAU
    sparkle((dt*8+i)%8,830+Math.cos(a)*Math.min(196,dt*160),396+Math.sin(a)*Math.min(175,dt*160)-dt*53,2.3)
   }
  }else{
   g.save();g.translate(830,469);burst(dt>1.4?dt+idle:dt,64);g.restore()
   for(let i=1;i<4;i++)if(dt>i*.36){
    let xx=835+i*45,yy=452-i*34
    glow(xx,yy,110,'#ff5b19')
    flames((Math.floor(clock*11)+i*3)%18,xx,yy,2.6)
   }
  }
 }
 if(dt>=0&&s.win){
  const phase=dt+idle
  for(let j=0;j<22;j++){
   let a=phase*(.5+(j%4)*.13)+j*1.52,spread=Math.min(1,dt*1.2)
   butterfly(810+spread*(Math.sin(a)*230-j*22),420-spread*(160+140*Math.cos(a*1.43)),phase+j,.44+(j%3)*.1)
  }
 }
 const points=[[98,320],[260,461],[430,235],[633,450],[830,195]]
 let visit=times(s).map((a,i)=>({i,dist:Math.abs(t-a+.65)})).filter(v=>p[v.i]&&v.dist<1.5).sort((a,b)=>a.dist-b.dist)[0]
 let [u,v]=visit?points[visit.i]:[540+82*Math.sin(clock*.58),198+64*Math.cos(clock*.73)]
 if(visit){u-=19;v-=26+15*Math.cos(clock*3);if(visit.i===2&&p[2]===1){u=344;v=162}glow(u,v,55,'#ffae3e')}
 butterfly(u,v,clock,1.16)
 if(rewinding){
  block(0,0,1000,620,'#3d5bac40')
  for(let j=0;j<35;j++)block((j*137+t*220)%1090-90,(j*107)%620,74,2,'#ffeddc70')
 }
 g.restore()
}
