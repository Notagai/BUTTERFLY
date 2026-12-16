const canvas=document.querySelector('#town'),ctx=canvas.getContext('2d')
const paper=document.createElement('canvas')
paper.width=480;paper.height=282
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
function home(x,y,w,type){
 const [dark,mid,light]=pick([['#994035','#df5e40','#ff9360'],['#285668','#43869a','#7bc2bd'],['#9e5032','#ed933e','#ffce65'],['#554764','#86608b','#cb93aa']])
 box(x+3,y+4,w,35,shadow);box(x,y,w,35,ink);box(x+2,y+2,w-4,31,'#ffdaa0')
 box(x+2,y+29,w-4,4,'#bd7360')
 for(let i=x+4;i<x+w-9;i+=10){
 box(i,y+21,8,8,ink);box(i+1,y+22,6,5,'#64959d');box(i+1,y+22,2,4,'#bce1ce');box(i-1,y+29,10,1,milk)}
 let d=x+Math.floor(w/2)-4
 box(d,y+22,8,12,ink);box(d+2,y+23,4,9,dark);box(d+5,y+28,1,1,milk);box(d-2,y+34,12,2,'#e8ceaa')
 box(x-2,y-2,w+4,22,ink);box(x,y,w,18,dark)
 for(let j=0;j<16;j+=4){
 box(x,y+j,w,3,mid);box(x,y+j,w,1,light)
 for(let i=j%8;i<w;i+=8)box(x+i,y+j,1,3,dark)}
 box(x+4,y-5,6,10,ink);box(x+5,y-4,4,7,'#ae6851');box(x+3,y-6,8,2,milk)
 if(type){
 for(let i=0;i<w;i+=4){box(x+i,y+16,4,6,i%8?milk:mid);box(x+i,y+21,4,2,i%8?'#d6bb93':dark)}
 box(d-10,y+5,28,11,ink);box(d-9,y+6,26,9,milk);label(type,d+4,y+14,dark,8)}
}
function garden(x,y,w,h,k){
 let cx=x+Math.floor(w/2),cy=y+Math.floor(h/2)
 box(x,y,w,h,'#99c86b')
 for(let i=0;i<w*h/35;i++){
 let u=x+Math.floor(rng()*(w-3)),v=y+Math.floor(rng()*(h-3))
 box(u,v,2,1,pick(['#71ab61','#bada71','#83bc64',milk,'#ef8c52']));box(u+1,v+1,1,1,'#70ab60')}
 if(k===1){
 for(let [r,c] of [[19,'#69985c'],[17,'#ffe0a1'],[15,'#288493'],[13,'#62cbd0']]){
 disk(cx-9,cy,r,c);disk(cx+8,cy-2,r-1,c)}
 for(let i=0;i<10;i++)box(cx+Math.floor(rng()*32)-16,cy+Math.floor(rng()*16)-8,4,1,'#adf0d9')
 for(let d of [-7,6]){box(cx+d-3,cy+d/2,6,3,milk);box(cx+d+1,cy+d/2-2,3,3,milk);box(cx+d+4,cy+d/2,2,1,'#e37b39')}
 }else if(k===2){
 box(cx-22,cy-14,44,28,ink);box(cx-21,cy-13,42,26,'#db855c')
 box(cx-19,cy-11,38,22,milk);box(cx-18,cy-10,36,20,'#4a9a87')
 disk(cx,cy,6,milk);disk(cx,cy,5,'#4a9a87');box(cx,cy-11,1,22,milk)
 for(let s of [-1,1]){box(cx+s*15-3,cy-5,7,10,milk);box(cx+s*15-2,cy-4,5,8,'#db855c')}
 }else if(k===3){
 box(x,cy-3,w,6,'#efd398');box(cx-3,y,6,h,'#efd398')
 for(let [r,c] of [[15,'#9b8662'],[14,milk],[12,'#549395'],[10,'#72d1da'],[6,'#337b8d'],[4,milk]])disk(cx,cy,r,c)
 for(let s of [-1,1]){box(cx+s*24-6,cy-13,13,6,ink);box(cx+s*24-5,cy-12,11,2,'#ef8653');box(cx+s*24-5,cy-9,11,1,'#ffc075')}
 }else{
 box(cx-4,cy,8,Math.ceil(h/2),'#efd398')
 home(cx-20,cy-16,40,pick(['CAFE','POST','BOOK','MART','BAKE','', '', '']))}
 for(let s of [-1,1]){
 let tx=cx+s*(Math.floor(w/2)-9)
 tree(tx,y+12,8);if(rng()<.65)tree(tx-s*3,cy+2,7);tree(tx,y+h-9,8)}
}
function town(day){
 g=paper.getContext('2d');rng=random(day)
 box(0,0,480,282,road)
 for(let x=0;x<480;x+=10)for(let y of [60,141,222])box(x,y,5,1,'#eac58a')
 for(let y=0;y<282;y+=10)for(let x of [96,192,288,384])box(x,y,1,5,'#eac58a')
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
 let x=i?96*i+11:0,y=j?81*j-10:0,w=i===0?85:i===4?85:74,h=j===0?49:j===3?49:59
 box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,'#ac9680');box(x+1,y+1,w-2,h-4,'#f5d7a4')
 for(let a=6;a<w;a+=8)box(x+a,y+1,1,h-3,'#dcbf97')
 for(let a=6;a<h;a+=8)box(x+1,y+a,w-2,1,'#dcbf97')
 garden(x+5,y+5,w-10,h-10,(i+5*j+day)%7)
 }
 for(let x of [96,192,288,384])for(let y of [60,141,222]){
 box(x-10,y-10,21,21,road)
 for(let a=-7;a<9;a+=4)for(let s of [-1,1]){
 box(x+s*14-1,y+a,3,2,'#eee1c8');box(x+a,y+s*14-1,2,3,'#eee1c8')}
 for(let s of [-1,1]){box(x+s*13-2,y+s*13-2,5,5,ink);box(x+s*13-1,y+s*13-1,3,3,'#ffda71')}
 }
 g=ctx
}