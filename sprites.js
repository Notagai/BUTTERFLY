// Small, indexed-colour animation strips. Draw at native pixel resolution once,
// then select frames by simulation time so a rewind never changes an effect.
function strip(w,h,n,paint){
 const atlas=document.createElement('canvas')
 atlas.width=w*n;atlas.height=h
 const c=atlas.getContext('2d')
 for(let f=0;f<n;f++){
  c.save();c.translate(f*w,0);c.beginPath();c.rect(0,0,w,h);c.clip()
  const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),a,b)}
  function blob(x,y,r,color,ratio=1){
   if(r<=0)return
   const height=Math.floor(r*ratio)
   for(let i=-height;i<=height;i++){
    const half=Math.floor(Math.sqrt(Math.max(0,r*r-i*i/(ratio*ratio))))
    box(x-half,y+i,half*2+1,1,color)
   }
  }
  paint(f,box,blob)
  c.restore()
 }
 return (frame,x,y,scale)=>{
  const j=Math.max(0,Math.min(n-1,Math.floor(frame)))
  g.save();g.imageSmoothingEnabled=false
  g.drawImage(atlas,j*w,0,w,h,Math.round(x-w*scale/2),Math.round(y-h*scale/2),w*scale,h*scale)
  g.restore()
 }
}
const ink='#321930',ember='#c02e38',fireOrange='#ff6a1a',light='#ffd947',whiteHot='#fffbd6'
const flap=strip(19,15,6,(f,box)=>{
 const rows=['01110000','12221100','12342210','12233221','01222221','00122111','00111221','01232221','01222110','00111000']
 const colors=[null,ink,'#ff8840','#ffe394','#fff9df']
 const k=[1,.76,.42,.18,.42,.76][f]
 for(const d of [-1,1]){
  rows.forEach((row,y)=>[...row].forEach((v,i)=>{
   if(+v)box(9+d*(1+(7-i)*k),y+2-(1-k)*2,1,1,colors[v])
  }))
  box(9+d,3,1,2,ink);box(9+2*d,2,1,1,ink)
 }
 box(9,5,1,7,ink);box(8,5,3,2,ink)
})
const comet=strip(17,27,5,(f,box,blob)=>{
 const rng=random(7331+f*8043)
 for(let i=0;i<9;i++){
  let x=3+i*1.4,h=4+Math.round(rng()*10)
  box(x,18-h,2,h,ember);box(x,21-h,2,h,fireOrange)
 }
 blob(8,18,8,ink);blob(8,17,7,ember);blob(8,17,6,fireOrange)
 blob(8,18,5,light);blob(8,19,3,whiteHot);box(7,11,2,10,whiteHot)
})
const blast=strip(96,96,26,(f,box,blob)=>{
 const rng=random(8292),q=f/25,s=Math.sin(Math.min(1,q*1.6)*Math.PI/2)
 const clouds=[]
 for(let j=0;j<14;j++){
  const a=j*2.4,r=(16+rng()*15)*s
  const x=48+Math.cos(a)*r,y=52+Math.sin(a)*r*.78-q*14
  const radius=(10+rng()*9)*Math.min(1,.3+q*5)*Math.pow(1-q,.53)
  clouds.push([x,y,radius,rng()*.22])
 }
 for(let i=0;i<22;i++){
  const angle=i*2.4,len=(15+32*rng())*Math.sqrt(q)
  for(let j=0;j<8;j++){
   const r=len-j*1.3
   if(r>0&&q<.55)box(48+r*Math.cos(angle),50+r*Math.sin(angle),2,2,j<2?whiteHot:fireOrange)
  }
 }
 for(let layer=0;layer<5;layer++){
  for(const [x,y,r,t] of clouds){
   const dark=q+t>.68
   const colors=dark?[ink,'#583046','#89434c','#d45839','#ffaf47']:[ink,ember,fireOrange,light,whiteHot]
   blob(x,y-layer*.8,r*(1-layer*.18)-Math.max(0,q+t-.55)*layer*5,colors[layer])
  }
 }
 blob(48,51-q*10,29*s*(1-q),fireOrange)
 blob(48,50-q*10,25*s*(1-q*1.45),light)
 blob(48,50,20*(1-q*1.9),whiteHot)
 if(f<5)for(let d=-1;d<=1;d+=2)for(let i=0;i<45;i++){
  const w=Math.round(7*(1-i/45)*(1-f/6))
  box(48+i*d,48-w,1,w*2,whiteHot);box(48-w,48+i*d,w*2,1,whiteHot)
 }
})
const flames=strip(54,68,18,(f,box,blob)=>{
 const rng=random(668)
 for(let j=0;j<14;j++){
  const q=(f/18+j*.387)%1,x=9+30*rng()+q*7,y=46-42*q
  blob(x,y,3+q*6,'#382437');blob(x-1,y-2,2+q*5,j%2?'#644154':'#553549')
 }
 for(let j=0;j<9;j++){
  const q=(f/18+j*.43)%1,x=7+j*5,y=55-q*26
  for(let i=0;i<4;i++){
   const size=7-i*1.45
   for(let k=0;k<18;k++){
    const a=k/18
    blob(x+Math.sin(a*5+q*6+j)*a*4,58-(58-y+10)*a+i*4,size*(1-a*.95),[ink,ember,fireOrange,light][i])
   }
  }
  box(x+Math.sin(q*6)*3,y-15,1,2,light)
 }
})
const sparkle=strip(17,17,8,(f,box,blob)=>{
 const s=Math.sin((f+1)*Math.PI/9)
 for(let i=-8;i<=8;i++){
  const w=Math.round((1-Math.abs(i)/8)**3*6*s)
  if(Math.abs(i)<s*9){box(8-w,8+i,w*2+1,1,'#57efd8');box(8+i,8-w,1,w*2+1,'#57efd8')}
 }
 blob(8,8,2*s,whiteHot)
})
