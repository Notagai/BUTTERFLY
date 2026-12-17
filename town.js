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

// Tiny hand-drawn silhouettes. Digits select a shade from the icon palette.
const icons={
 dog:['#733e29','#b46131','#eea75b','#ffe3a8',
 '................ ....11111111.... ..112333333211.. .12213344331221. 1222133443312221 1221233333321221 1212314334132121 1113311331133111 .12333444433321. .12344111144321. ..124411114421.. ...1244114421... ....11166111.... ......1661...... .......11....... ................'],
 cat:['#603026','#bd5726','#ed8c34','#ffdb91',
 '................ .11..........11. .131........131. .13411111111431. .13433233233431. .13333233233331. .13233333333231. .12351533515321. .13351533515331. 1113344664433111 .13444411444431. 1114411441144111 ...1244444421... ....11111111.... ................ ................'],
 horse:['#492428','#854335','#bd7144','#ffe1a0',
 '...11....11..... ...131..13111... ...132113322211. ...133333332221. ...3313333312211 ..13451333331221 ..13311333333121 .133333333333121 .144333331333311 144443331133331. 14144331.133331. 1444431..123331. .11111...123331. .........122331. .........111111. ................'],
 glass:['#28607a','#5096af','#8cd7e8','#f5ffff',
 '................ ..111111111111.. ..143333333421.. ..144333334321.. ...1433334321... ...1443343321... ....14343321.... ....14433221.... .....143321..... ......1441...... .......131...... .......131...... ......14421..... ....114444211... ...11111111111.. ................'],
 whistle:['#25475e','#597990','#94bec8','#ffffff',
 '................ ................ ..........11111. ........1133341. ....11113333111. ...144415511.... ..1433321331.... .14322233111.... .14321123321.... .13321123321.... .12332233321.... ..123333321..... ...1222221...... ....11111....... ................ ................'],
 bell:['#793d27','#d57a28','#ffbe33','#fff59b',
 '.......11....... ......1441...... .....113311..... ....14333321.... ...1433333321... ...1433333321... ...1433333321... ...1433333321... ..143333333321.. ..133333333321.. .11222222222211. .14444443333321. .11111111111111. ......1221...... .......11....... ................'],
 door:['#552b21','#974631','#c67340','#ffce66',
 '...1111111111... ..133333333331.. ..131111111131.. ..131233323131.. ..131233323131.. ..131111111131.. ..131333333131.. ..131333341131.. ..131333344131.. ..131333333131.. ..131111111131.. ..131233323131.. ..131233323131.. ..131111111131.. .11111111111111. ................'],
 owl:['#412739','#714038','#bd8252','#ffe2a1',
 '................ ..11........11.. ..131111111131.. ..133333333331.. .12311133111321. .12144411444121. .12141411414121. .12144433444121. ..121113311121.. ..122344443221.. ..123443344321.. ..123434434321.. ...1234444321... ....11111111.... .....33..33..... ................'],
 drum:['#582333','#ac3c32','#e65432','#ffdd7a',
 '..1.........1... .141.......141.. ..141.....141... ...141...141.... ...1111111111... .11444444444411. 1445555555555441 1444444444444441 1343333433333431 1234334343334321 1233433343343321 1233433334433321 .11444444444411. ...1111111111... ................ ................'],
 horn:['#74301e','#ca6a23','#ffb835','#fff5a3',
 '................ ............11.. ...........141.. ..........1431.. .........14331.. .11....1143331.. .1411114333331.. .1433333333321.. .1111122333221.. ...131.1312221.. ...131.131.121.. ...1311131..11.. ....13331....... .....111........ ................ ................']
}
const iconCache={}
function stampArt(name){
 if(iconCache[name])return iconCache[name]
 const c=document.createElement('canvas')
 c.width=c.height=16
 const ctx=c.getContext('2d')
 function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 if(icons[name]){
  const [a,b,d,e,rows]=icons[name]
  const colors=[null,a,b,d,e,'#fff9cf','#f77974']
  rows.split(' ').forEach((s,y)=>[...s].forEach((v,x)=>{if(+v)box(x,y,1,1,colors[v])}))
 }else{
  const i=people.indexOf(name)
  const hair=['#9b422d','#55332d','#372837','#653829','#ced9cc','#bf652a','#392836','#929596','#45202a','#301e29'][i]
  const coat=['#4da99c','#638cc3','#ad6463','#759855','#9967a0','#5da598','#d4604c','#4b7b95','#d38d41','#536cb2'][i]
  const skin=['#ffd198','#c17a51','#8f5236','#e8a46d','#ffcb99'][i%5]
  const black='#1c1928',shade='#763c3a'
  box(3,3,10,11,hair);box(4,2,8,4,hair);box(2,6,12,4,hair)
  box(4,6,8,6,skin);box(5,11,6,2,skin)
  box(3,8,10,2,skin);box(5,5,6,2,skin)
  if(i%2===0){box(2,5,2,8,hair);box(12,5,2,8,hair);box(10,4,2,3,hair);box(4,4,4,2,hair)}
  if(i===1||i===5||i===9){
   box(3,2,10,4,coat);box(5,1,6,1,coat);box(2,5,12,1,'#ffc375')
  }else if(i===3||i===7){box(4,10,8,3,hair);box(5,13,6,1,hair);box(6,10,4,1,skin)}
  else {box(5,1,5,2,hair);box(3,3,4,1,'#ffd584');box(10,5,2,2,hair)}
  if(i===0||i===4||i===7){
   box(4,7,8,1,black);box(4,8,3,2,black);box(9,8,3,2,black)
   box(5,8,1,1,'#a7dada');box(10,8,1,1,'#a7dada')
  }else{box(5,7,1,2,black);box(10,7,1,2,black);box(4,9,2,1,'#d4755c');box(10,9,2,1,'#d4755c')}
  box(7,10,2,1,shade);box(3,13,10,3,coat);box(2,14,12,2,coat)
  box(6,13,4,1,'#ffe4b5');box(7,14,2,2,black)
 }
 return iconCache[name]=c
}
function art(name){
 const c=stampArt(name)
 return '<img alt="" class="pixel" src="'+(c.url??=c.toDataURL())+'">'
}

function drawScene(b,step,t,age){
 const clock=reduced?0:t/1000
 g.clearRect(0,0,1000,564)
 ambient(b.edition.art,clock)
 const [,place,kind]=b.disaster,[x,y]=sites[place]
 const focus=step>=0&&step<5
 g.save()
 if(focus){
  const name=b.sequence[step],spot=sites[sounds[name][1]]
  const [a,h]=spot,q=reduced?1:Math.min(1,age*1.7)
  const [u,v]=step?sites[sounds[b.sequence[step-1]][1]]:[494,260]
  g.fillStyle='#17152f59';g.fillRect(0,0,1000,564)
  glow(a,h,167,'#ffc35f')
  dot(a,h,66,'#281d32');dot(a,h,62,'#ffe3a5');dot(a,h,57,'#ffefd1')
  g.imageSmoothingEnabled=false
  g.drawImage(stampArt(name),a-44,h-44,88,88)
  butterfly(u+(a-u)*q,v+(h-v)*q-62-65*Math.sin(q*Math.PI),clock,1.2)
 }else{
  g.fillStyle='#29102f30';g.fillRect(0,0,1000,564)
  if(kind==='fire'){
   glow(x,y,210,'#ff5b15')
   g.save();g.translate(x,y)
   if(step===5&&age<1.38&&!reduced)burst(age,87)
   else{
    flames(Math.floor(clock*10)%18,0,-7,3.8)
    flames((Math.floor(clock*10)+7)%18,66,18,2)
   }
   g.restore()
   for(let i=0;i<52;i++){
    let p=(clock*.33+i*.61)%1
    g.fillStyle=i%3?'#ffce49':'#ff7139'
    g.fillRect(x+Math.cos(i*9+p*3)*p*110,y-p*265,5,5)
   }
  }else if(kind==='dark'){
   g.fillStyle='#060724bc';g.fillRect(0,0,1000,564)
   glow(494,224,150,'#5667a1')
   for(let i=0;i<5;i++)sparkle((clock*8+i)%8,494+88*Math.cos(8*i),218+46*Math.sin(8*i),2)
  }else{
   for(let j=0;j<66;j++){
    let v=330+j*4
    g.fillStyle=['#367d9db0','#3da1b9ad','#265987c0'][j%3]
    g.fillRect(0,v+6*Math.sin(clock+j),1000,7)
    g.fillStyle='#bde4ed';g.fillRect((clock*70+j*431)%1110-80,v+6*Math.cos(j+clock),j%4*16+4,4)
   }
  }
  butterfly(645+74*Math.sin(clock*.44),168+43*Math.cos(clock*.68),clock,1.15)
 }
 g.restore()
}
