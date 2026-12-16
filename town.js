const canvas=document.querySelector('#town'),ctx=canvas.getContext('2d')
const paper=document.createElement('canvas')
paper.width=640;paper.height=384
let g=paper.getContext('2d'),rng
const ink='#253342',milk='#fff1cf',shadow='#56856a',road='#526171'
const colors=['#fc715d','#ffbc49','#58caf0','#ce99fc','#68e0ab','#ff91bc','#f7ec84']
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function label(s,x,y,c=ink,size=9){
 g.fillStyle=c;g.font='bold '+size+'px monospace';g.textAlign='center';g.fillText(s,Math.round(x),Math.round(y))
}
function disk(x,y,r,c){
 for(let i=-r;i<=r;i++){let d=Math.round(Math.sqrt(r*r-i*i));box(x-d,y+i,2*d+1,1,c)}
}
function pick(a){return a[Math.floor(rng()*a.length)]}
function tree(x,y,r=9){
 let [a,b,c]=pick([['#286456','#44965d','#93c957'],['#31644f','#74a948','#c3d95c'],['#256053','#379779','#6ec674'],['#974c38','#e78038','#ffbf48']])
 disk(x+3,y+2,r,shadow);box(x-2,y-4,5,12,ink);box(x,y,2,7,'#ac6d46')
 for(let [dx,dy,s] of [[-3,0,r-2],[3,0,r-2],[0,-4,r-2]]){
 disk(x+dx,y+dy,s+1,ink);disk(x+dx,y+dy,s,a)}
 disk(x,y-3,r-1,a);disk(x-1,y-5,r-2,b);disk(x-3,y-7,r-5,c)
 for(let i=0;i<6;i++)box(x+pick([-5,-2,2,4]),y-pick([1,3,6]),2,2,pick([a,b,c]))
}
function poly(c,...p){
 g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 g.closePath();g.fillStyle=c;g.fill()
}
function line(c,w,...p){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 g.stroke()
}
function oval(x,y,w,h,c){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()
}
function field(day){
 g=paper.getContext('2d');rng=random(day)
 let sky=g.createLinearGradient(0,0,0,80)
 sky.addColorStop(0,'#66b6ce');sky.addColorStop(1,'#ffe5a4');box(0,0,640,100,sky)
 disk(521,34,23,'#fff3b8')
 for(let i=0;i<13;i++){
 let x=rng()*640,y=rng()*35+10
 for(let k=0;k<6;k++)oval(x+k*9,y,13,2+rng()*6,'#fff1cc')
 }
 for(let i=0;i<3;i++)for(let x=-80;x<720;x+=55){
 let y=12+18*i+rng()*30
 poly(['#819fa9','#618e8c','#477f71'][i],x-86,100,x-16,y+9,x,y,x+24,y+12,x+90,100)
 if(!i)poly('#f6eacf',x-26,y+17,x,y,x+24,y+12,x+6,y+9,x+2,y+13,x-8,y+8)
 }
 box(0,86,640,310,'#aaca68')
 for(let i=0;i<120;i++){
 let x=rng()*640,y=72+rng()*22
 poly(pick(['#396d5d','#538854','#608e56']),x-10,y+5,x,y-17,x+10,y+5)
 }
 for(let i=0;i<2500;i++){
 let x=rng()*640,y=93+rng()*292
 box(x,y,2+rng()*4,1,pick(['#88bb5e','#c2d970','#84af55','#dadf87']))
 if(i%8===0){box(x,y,1,3,'#589450');box(x,y-1,2,2,pick([milk,'#ffc540','#f48349']))}
 }
 // Meadow stream with exposed banks and glints.
 let bend=[686,67,605,95,551,120,605,163,555,221,620,267,542,335,397,400]
 for(let [c,w] of [['#7ca459',63],['#b27f4b',55],['#ffe094',48],['#348797',43],['#62c4c5',36]])line(c,w,...bend)
 for(let i=0;i<bend.length-2;i+=2)for(let j=0;j<15;j++){
 let u=rng();box(bend[i]*(1-u)+bend[i+2]*u+rng()*20-10,bend[i+1]*(1-u)+bend[i+3]*u,6,1,'#abebd6')}
 let paths=[[0,235,114,185,280,128,445,175,595,219],[114,185,282,241,458,289,545,335,640,369],[157,315,282,241,445,175],[280,128,208,164,114,185,43,248,157,315,304,385],[458,289,367,343,282,384]]
 for(let [c,w] of [['#8fa950',18],['#edbf76',14],['#f5d78f',11]])for(let p of paths)line(c,w,...p)
 for(let [x,y] of [[564,213],[547,335]]){
 g.save();g.translate(x,y);g.rotate(.44)
 box(-31,-11,62,22,ink)
 for(let k=-30;k<30;k+=5)box(k,-10,4,19,'#ce8754')
 for(let k of [-10,8]){box(-31,k,62,2,'#693f31');for(let a=-30;a<=30;a+=15)box(a,k-5,3,7,'#85543a')}
 g.restore()}
 for(let [x,y] of [[16,110],[353,166],[338,283],[65,294],[407,341]]){
 g.save();g.translate(x,y);g.transform(1,.4,-.8,.42,0,0)
 box(-22,-20,55,44,'#946642')
 for(let j=-19;j<24;j+=6)for(let k=-20;k<31;k+=4)box(k,j,3,4,pick(['#ffc64a','#ffd561','#e7903a']))
 g.restore()}
 for(let [x,y] of [[50,164],[216,285],[390,234],[77,343],[340,105],[470,328]]){
 for(let k=0;k<5;k++){let a=x+k*9,b=y+k*4
 box(a,b-8,3,10,'#895435');box(a,b-9,3,2,milk)
 if(k<4)line('#b07a47',2,a,b-4,a+9,b)}
 }
 for(let i=0;i<180;i++){
 let x=rng()*640,y=96+rng()*310
 if(x>525&&x<618||sites.some(([u,v])=>Math.abs(x-u)<59&&y>v-70&&y<v+33))continue
 if(x<51||x>612||y>365||y<112||rng()<.24)tree(Math.round(x),Math.round(y),pick([8,10,12,15]))}
 for(let x=570;x<652;x+=8){
 let y=85+Math.sin(x*.13)*6
 poly('#285c52',x-11,y+6,x,y-23,x+11,y+6)
 poly('#468453',x-9,y,x,y-24,x+2,y)
 }
 for(let [x,y] of sites){oval(x+7,y,50,15,'#85a952');oval(x,y,44,13,'#dfb869');oval(x,y,41,11,'#f7d68d')}
 g=ctx
}
const roofs=[['#298496','#60b3b0','#205666'],['#bb4431','#f78041','#843737'],['#c44330','#ff8051','#883639'],['#324e87','#5e91bd','#273959'],['#724972','#ba74a1','#533661'],['#36806b','#6bc591','#225761']]
function house(i,t){
 let [mid,light,dark]=roofs[i],w=[17,20,27,33,24,25][i],h=[45,31,24,30,25,22][i]
 // Two lit faces and a pitched, tiled roof in oblique projection.
 let a=-w,b=w*.25,d=w
 poly(ink,a-2,-h-4,b,-h+4,d+2,-h-5,d+2,-4,b,6,a-2,-5)
 poly('#ffdf9c',a,-h,b,-h+7,b,4,a,-6)
 poly('#cb905d',b,-h+7,d,-h,d,-5,b,4)
 for(let j=0;j<3;j++){
 let x=a+4+j*(b-a-10)/2,y=-14+(x-a)*.29
 box(x,y-6,6,10,ink);box(x+1,y-5,4,7,'#79b7b6');box(x+1,y-4,1,5,milk)
 box(x-1,y+3,8,2,'#b66242')}
 box(-9,-12,9,15,ink);box(-7,-10,5,12,'#9e593d');box(-4,-5,1,2,milk)
 for(let j=0;j<2;j++)box(b+3+j*(d-b)/2,-15-j*4,4,7,ink)
 poly(ink,a-6,-h,b+1,-h+11,d+5,-h+1,d*.6,-h-19,a*.55,-h-28)
 poly(mid,a-4,-h+0,b,-h+8,d*.6,-h-17,a*.55,-h-25)
 poly(dark,b,-h+8,d+3,-h,d*.6,-h-17)
 for(let j=0;j<5;j++){
 let k=j/5;line(light,1.5,a-3+(a*.55-a+3)*k,-h-1-24*k,b+(d*.6-b)*k,-h+7-24*k)}
 line(ink,2,a*.55,-h-27,d*.6,-h-19,b,-h+9)
 if(i===0){
 disk(-6,-31,10,ink);disk(-6,-31,8,milk);line(ink,2,-6,-37,-6,-31,-2,-29)
 box(-4,-82,2,14,ink);poly('#e84d29',-2,-82,11,-79,-2,-75)}
 if(i===1){
 g.save();g.translate(-5,-33);g.rotate(t*.65)
 for(let j=0;j<4;j++){g.rotate(Math.PI/2);box(-1,-35,3,36,ink);box(0,-35,8,24,ink);box(1,-34,6,22,milk);for(let y=-32;y<-11;y+=5)box(1,y,6,1,'#bd875b')}
 disk(0,0,4,ink);disk(0,0,2,'#f68d39');g.restore()}
 if(i===2||i===5){
 box(-13,-h-30,8,16,ink);box(-12,-h-29,6,13,'#ae5238');box(-15,-h-32,12,4,'#713f32')
 for(let k=0;k<3;k++){let q=(t*6+k*6)%18;oval(-9+q*.5,-h-34-q,2+q*.24,2+q*.16,'#fff4d7ac')}
 if(i===2)for(let j=0;j<8;j++)box(-29+j*5,-24+j,5,6,j%2?milk:'#ec5c3c')}
 if(i===3){box(-9,-65,16,19,ink);box(-7,-64,12,17,'#ffcd77');box(-4,-62,6,10,ink);poly(ink,-14,-65,-1,-80,12,-65);poly(mid,-11,-66,-1,-77,8,-66);disk(-1,-80,2,'#ffcb47')}
 if(i===4){disk(0,-39,23,ink);disk(0,-39,21,mid);disk(-5,-44,14,light)
 line(ink,11,1,-42,23,-61);line('#fac050',7,1,-42,23,-61);line(ink,5,17,-66,28,-55);box(-23,-34,47,5,dark)}
}
function blast(age,seed){
 let rand=random(seed+97)
 if(age<.85){
 g.strokeStyle='#fff6a3';g.lineWidth=4*(1-age);g.beginPath();g.ellipse(0,-12,age*99,age*44,0,0,7);g.stroke()
 for(let j=0;j<19;j++){let a=rand()*6.28,l=(35+rand()*74)*age
 line(j%2?'#ffde49':'#fff5cd',2,Math.cos(a)*l,-20+Math.sin(a)*l,Math.cos(a)*(l+9),-20+Math.sin(a)*(l+9))}
 }
 for(let j=0;j<16;j++){
 let a=rand()*6.28,q=(age+rand()*1.6)%1.6,r=(6+rand()*11)*(1-q*.4)
 let x=Math.cos(a)*(14+q*11),y=-12-46*q+Math.sin(a)*10
 oval(x,y,r,r,'#43364b');oval(x-2,y-3,r*.85,r*.8,'#655264')
 }
 for(let j=0;j<23;j++){
 let q=(age+rand()*2)%2
 let x=(rand()-.5)*64+q*17
 box(x,-q*61,2,3,j%2?'#ffce40':'#ff7629')
 }
 for(let j=0;j<14;j++){
 let q=(age+rand())%1,x=rand()*44-22,y=-6-q*32,r=10*(1-q)+3
 oval(x,y,r,r*1.5,'#df3723');oval(x,y+2,r*.8,r,'#ff9823');oval(x,y+5,r*.53,r*.72,'#ffe85c')}
 if(age<1.05){
 let size=Math.sin(Math.PI*age/1.05)
 for(let k=0;k<9;k++){
 let x=Math.cos(k*.7)*31*size,y=-28+Math.sin(k*.7)*26*size-age*21
 for(let [r,c] of [[28,'#a02f33'],[24,'#fd5a22'],[19,'#ffb320'],[12,'#fff5ad']])oval(x,y,r*size,r*size,c)}
 oval(0,-35,36*size,38*size,'#fff3a0')}
}