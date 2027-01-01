// The boulevard is projected from road coordinates in metres into a logical viewport, then rendered at display resolution.
const $=s=>document.getElementById(s), canvas=$('street'), ctx=canvas.getContext('2d',{alpha:false})
let landscape=false,c=ctx,W,H,horizon,F,X,sky,facades=[],scale,cos=Math.cos,sin=Math.sin,abs=Math.abs,round=Math.round,pi=Math.PI
const min=Math.min,max=Math.max,clamp=(v,a,b)=>min(b,max(a,v)), rnd=n=>{let t=sin(n*237.5+3.1)*23459;return t-Math.floor(t)}
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function line(x,y,a,b,k,w=1){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function poly(k,...p){c.fillStyle=k;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));c.closePath();c.fill()}
function disk(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
function grad(y,a,...k){let g=c.createLinearGradient(0,y,0,a);k.forEach((v,i)=>g.addColorStop(i/(k.length-1),v));return g}
function txt(t,x,y,size,color,font='Heavy',align='center'){c.font=size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,round(x),round(y))}
function surface(w,h,paint){let s=document.createElement('canvas');s.width=w;s.height=h;let prev=c;c=s.getContext('2d');c.imageSmoothingEnabled=false;paint();c=prev;return s}
function drawLogo(){
 const logo=$('logo');logo.width=660;logo.height=280;c=logo.getContext('2d');c.setTransform(2,0,0,2,0,0)
 c.save();c.transform(1,0,-.225,1,32,0);c.lineJoin='round'
 for(let i=0;i<4;i++)box(2+i*6,60+i*16,292-i*3,10,['#ffeb60','#ffc034','#fe5976','#f2378d'][i])
 for(let [s,y,size,x,width] of [['VOWEL',118,86,32,244],['GRAND THEFT',51,48,25,252]]){
 c.save();c.font=size+'px Heavy';c.scale(width/c.measureText(s).width,1);x=x*c.measureText(s).width/width;
 for(let [off,k,w] of [[9,'#160f2c',13],[6,'#f02b87',8],[0,'#130e2a',11],[0,'#130e2a',7]]){c.strokeStyle=k;c.lineWidth=w;c.strokeText(s,x,y+off)}
 c.fillStyle=s=='VOWEL'?grad(61,120,'#fff8aa','#ffde38','#ff9127'):'#fffcf0';c.fillText(s,x,y);c.restore()
 }c.restore();c=ctx
}
function makeSky(){
 let mid=W/2+40,R=min(H*.152,W*.2),y=horizon-H*.133
 sky=surface(W+80,horizon+3,()=>{
 box(0,0,W+80,horizon+4,grad(0,horizon,'#241653','#623185','#d6509b','#ff8267','#ffce71'))
 let halo=c.createRadialGradient(mid,y,0,mid,y,R*2.12);halo.addColorStop(0,'#ffd45aee');halo.addColorStop(1,'#ff685100');box(0,0,W+80,horizon,halo)
 for(let i=0;i<W*.19;i++){let x=rnd(2*i)*W+35,b=rnd(i+8)*horizon*.54;box(x,b,1,1,'#ffe6dbac');if(i%13==0){box(x-1,b,3,1,'#ffe1e3');box(x,b-2,1,5,'#ffe1e3')}}
 for(let i=0;i<58;i++){let x=rnd(i+67)*(W+150),b=round((.33+rnd(2*i+15)*.64)*horizon),w=8+rnd(i+349)*W*.17
 for(let j=0;j<4;j++)box(x-j*7,b+j*2,w*(1-j*.21),1+j%2,b>horizon*.5?'#ffbc8b78':'#ef78bb54')}
 let gold=grad(y-R,y+R,'#fffbc0','#ffe165','#ff9c42','#ff4677')
 for(let i=-round(R);i<R;i++){let a=Math.sqrt(max(0,R*R-i*i));if(i<-.13*R||(i+1000)%7>Math.floor(1+i/R*3))box(mid-a,y+i,2*a,1,gold)}
 for(let j=0;j<3;j++){
 let x=0,n=0
 while(x<W+80){let seed=17+j*64+n++,w=8+round(rnd(seed)*20),t=abs(x+w*.5-mid)/H
 let h=round(H*(.025+(.07+.23*min(1,t*3))*rnd(seed+700))*(1-j*.17)*(.36+.64*min(1,t*5)))
 let b=horizon-h,k=['#af5289','#773979','#382154'][j]
 box(x,b,w,h+4,k);if(rnd(seed+100)<.62){box(x+w*.2,b-5,w*.62,6,k);if(h>25){box(x+w/2,b-12,1,8,k);box(x+w/2,b-12,1,1,'#ffac7e')}}
 box(x+(x<mid?w-2:0),b,2,h,'#f5909260')
 for(let a=x+2;a<x+w-2;a+=4)for(let l=b+3;l<horizon;l+=5)if(rnd(a+l*54)>.55)box(a,l,2,2,rnd(a*l)>.4?'#ff9e898c':'#ffcf888c')
 x+=w+round(rnd(seed+50)*4)
 }}
 })
}
// Street-front textures. Neon tubes, striped awnings and lit windows recede with the walls.
const corners=[]
function blocks(){
 if(facades.length)return
 for(let i=0;i<9;i++){
 let h=[112,172,91,220,138,94,185,117,145][i],k=['#402153','#412768','#842d63','#292053'][i%4],neon=['#29f3ef','#ff4399','#ffad3c'][i%3]
 let front=surface(120,h,()=>{
 box(0,0,120,h,k);box(0,0,120,4,'#eb679a');box(0,5,120,3,'#221739')
 for(let a=10;a<h-48;a+=24){box(0,a+15,120,4,'#271840');for(let j=5;j<114;j+=13){box(j,a,10,14,'#24173e');if(rnd(j*a+i)>.33){box(j+1,a+2,8,10,['#ff9761','#bf539c','#ffcd85','#7e65b5'][round(rnd(j+a+i)*3)]);box(j,a+6,9,2,k)}}}
 box(0,h-49,120,49,'#1a1434');box(0,h-48,120,2,neon)

 for(let j=0;j<120;j+=8)box(j,h-31,8,5,j%16==0?neon:'#67265f')
 for(let j=4;j<119;j+=19){box(j,h-24,16,20,grad(h-24,h-4,'#452759',i%2?'#ff4782':'#268697'));box(j+1,h-22,14,1,neon);box(j+9,h-24,1,20,'#251538')
  // Glass highlights, counter trim and merchandise silhouettes.
  poly('#fff6c632',j+1,h-21,j+5,h-21,j+1,h-14)
  box(j,h-8,16,1,neon);box(j,h-5,16,2,'#271733')
  for(let l=1;l<13;l+=4)box(j+l,h-8-(l+i)%4,2,(l+i)%4,'#522458')
 }
 })
 facades.push(front)
 // The repeating corner windows and bulbs are static, even as the wall moves.
 corners.push(surface(220,150,()=>{
  c.scale(20,20);c.translate(0,7.5)
  for(let j=0;j<9;j++)for(let k=0;k<4;k++){
   const x=.24+j*1.2,y=-2.2-1.66*k
   c.fillStyle='#130f2e';c.fillRect(x,y,1,1.32)
   if(rnd(i*32+j+k*92)>.27){c.fillStyle=k?'#9c538b':'#ff8563';c.fillRect(x+.1,y+.11,.8,1.06)}
   c.fillStyle='#27193f';c.fillRect(x,y+.5,1,.13)
  }
  c.fillStyle='#38173f';c.fillRect(0,-3.4,11,.84)
  c.fillStyle=i%2?'#ff449b':'#41e5ed';c.fillRect(0,-3.5,11,.1)
  for(let j=0;j<19;j++)disk((j+.5)*.41,-3.04,.07,'#fff895')
 }))
 }}
function resize(){
 let a=portrait?{width:600,height:282}:canvas.getBoundingClientRect();scale=min(a.height/440,max(.95,a.width/350));scale=max(scale,.55)
 landscape=portrait||a.height<=570;W=round(a.width/scale);H=round(a.height/scale)
 // Keep all hit testing in logical space. Render glyphs, trails and silhouettes
 // at display resolution, with a pixel budget for large screens.
 const density=min(window.devicePixelRatio||1,3,Math.sqrt(2600000/(a.width*a.height)))
 canvas.width=round(a.width*density);canvas.height=round(a.height*density)
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 // Reserve a visible gap between the bumper and the upper tray on short Safari viewports.
 let trayTop=portrait?.71:$('console').getBoundingClientRect().top/a.height
 let bumper=clamp(trayTop-.045,.54,.699)
 horizon=round((.353+(bumper-.64)*.28)*H)
 F=(bumper*H-horizon)*8/4.2
 X=H*min(.818,W/H*.56);ctx.imageSmoothingEnabled=false
 makeSky();drawLogo();blocks()
}
function roadX(z){return .00095*z*z*sin(distance*.013+z*.009)*min(1,z/40)}
function proj(x,z,y=0){
 let f=1/(z+8);return {x:W/2+(x-car.x*.71+roadX(z))*X*f,y:horizon+(4.2-y)*F*f,s:F*f,z}
}
function strip(a,b,z,Z,k){
 let l=proj(a,z),r=proj(b,z),u=proj(a,Z),v=proj(b,Z)
 poly(k,l.x,l.y,r.x,r.y,v.x,v.y,u.x,u.y)
}
// All the curbs, lane markings and pavement share one set of depth samples.
// Paint each material in a single path, keeping edges at subpixel precision.
const roadRows=Array.from({length:53},()=>({x:0,y:0,w:0}))
const roadGrain=Array.from({length:130},(_,i)=>({
 z:rnd(i+19)*38+38,x:10.6*rnd(i+557)-5.3,length:.18+rnd(i+11)*1.3,light:i%3===0
}))
// Batch faint texture strokes by color and perspective, away from the hot path.
const grainBatches=Array.from({length:6},(_,i)=>({
 color:i<3?'#170e2c45':'#ff9c982f',width:[.6,.9,1.25][i%3],lines:[]
}))
function asphalt(){
 const offset=distance%38
 for(const batch of grainBatches)batch.lines.length=0
 for(const g of roadGrain){
  const z=(g.z-offset)%38-3,w=.022*F/(z+8)
  g.depth=z
  grainBatches[(g.light?3:0)+(w<.75?0:w<1.08?1:2)].lines.push(g)
 }
 for(const batch of grainBatches){
  if(!batch.lines.length)continue
  c.strokeStyle=batch.color;c.lineWidth=batch.width;c.beginPath()
  for(const g of batch.lines){
   const a=proj(g.x,g.depth),b=proj(g.x,g.depth+g.length)
   c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
  }
  c.stroke()
 }
}
function roadBand(l,r,color,first=0,period=0){
 c.fillStyle=color;c.beginPath()
 for(let side=-1;side<=1;side+=2){
  const a=l*side,b=r*side
  for(let i=first;i<52;i+=period||52){
   const end=period?i+1:52
   let p=roadRows[i]
   c.moveTo(p.x+a*p.w,p.y)
   for(let j=i+1;j<=end;j++){
    p=roadRows[j];c.lineTo(p.x+a*p.w,p.y)
   }
   for(let j=end;j>=i;j--){
    p=roadRows[j];c.lineTo(p.x+b*p.w,p.y)
   }
   c.closePath()
  }
 }
 c.fill()
}
function ground(){
 c.drawImage(sky,round(-40-car.x*3),0)
 box(0,horizon,W,H,grad(horizon,H,'#b76481','#60375f','#332445','#17152e'))
 box(0,horizon,W,round(4.2*F/105),'#46234e')
 const base=Math.floor(distance/2)-2
 for(let i=0;i<roadRows.length;i++){
  const z=max(-3.3,(base+i)*2-distance),p=roadRows[i],f=1/(z+8)
  p.w=X*f;p.x=W/2+(roadX(z)-car.x*.71)*p.w;p.y=horizon+4.2*F*f
 }
 const odd=(base+1)&1
 roadBand(5.6,10,'#9a547f')
 roadBand(5.6,10,'#b56988',odd,2)
 roadBand(5.6,5.88,'#e54778')
 roadBand(5.6,5.88,'#ffb59b',odd,2)
 roadBand(5.35,5.49,'#ffe5af')
 roadBand(5.1,5.24,'#ff6f87')
 roadBand(.115,.205,'#ffc65b')
 roadBand(2.66,2.79,'#ffe2c5',(3-base%3)%3,3)
 // Thin pavement joints are only visible on the near sidewalk.
 c.beginPath()
 for(let i=odd;i<12;i+=2){
  const p=roadRows[i]
  if(p.y>=H)continue
  for(let side=-1;side<=1;side+=2){
   c.moveTo(p.x+side*6*p.w,p.y);c.lineTo(p.x+side*9*p.w,p.y)
  }
 }
 c.lineWidth=.75;c.strokeStyle='#602b5d';c.stroke()
 asphalt()
}
function building(d,z,i,n){
 let f=facades[i],a=proj(d*8.35,z),b=proj(d*8.35,z+10),h=f.height/12
 if((a.x<0&&b.x<0)||(a.x>W&&b.x>W))return
 let t=a.y-a.s*h
 box(d>0?a.x:0,t,d>0?W-a.x:a.x,a.s*h,'#24173d');box(d>0?a.x:0,t,d>0?W-a.x:a.x,2,'#ff839a')
 if(z<23&&z>-5&&(d>0?W-a.x:a.x)>a.s*.65){
  const r=a.s
  c.save();c.translate(a.x,a.y);c.scale(d*r,r)
  c.drawImage(corners[i],0,-7.5,11,7.5)
  if((d>0?W-a.x:a.x)>11*r){
   c.fillStyle='#38173f';c.fillRect(11,-3.4,W/r,.84)
   c.fillStyle=i%2?'#ff449b':'#41e5ed';c.fillRect(11,-3.5,W/r,.1)
  }
  c.restore()
 }
 // Avoid submitting huge offscreen strips as the camera passes a storefront.
 const count=clamp(Math.ceil(abs(a.x-b.x)/2),2,96),px=canvas.width/W
 let prev=a
 for(let j=0;j<count;j++){
  const q=j===count-1?b:proj(d*8.35,z+(j+1)*10/count)
  const left=Math.floor(min(prev.x,q.x)*px)/px,right=Math.ceil(max(prev.x,q.x)*px)/px
  if(right>0&&left<W){
   c.drawImage(f,(d===1?count-j-1:j)*120/count,0,120/count,f.height,left,prev.y-h*prev.s,right-left+.2/px,prev.s*h+1)
  }
  prev=q
 }
 // Draw shop lettering as one crisp run across the face, without slicing glyphs.
 if(z<36&&abs(a.x-b.x)>14){
  const width=abs(a.x-b.x),mid=proj(d*8.35,z+4,38/12)
  c.save()
  c.translate((a.x+b.x)/2,mid.y)
  c.transform(1,d*F*(4.2-38/12)/(8.35*X),0,1,0,0)
  const name=facadeNames[i]
  const letterScale=min(mid.s*1.36,width/(name.length*.81))/32
  c.scale(letterScale,letterScale)
  streetText("shop"+d+"/"+n,name,0,0,32,['#29f3ef','#ff4399','#ffad3c'][i%3])
  c.restore()
 }
 if(i%3==1&&z<35){
 c.save();c.translate(a.x,a.y-3.4*a.s);c.scale(a.s/15,a.s/15)
 let off=d==1?-15:0;box(off-2,-54,19,60,'#1b1330');box(off,-52,15,56,i===4?'#4dfff3':'#f45392');box(off+1,-51,13,54,'#542056')
 streetText('upright'+d+'/'+n,({1:'MOTEL',4:'DINER',7:'DISCO'})[i],off+7,-45,10,'#fff192','Heavy',true);c.restore()
 }}
let trees=[]
function palm(d,z,i){
 let p=proj(6.95*d,z),r=p.s/13
 if(p.x<-60*r||p.x>W+60*r)return
 if(!trees[i%4])trees[i%4]=surface(98,156,()=>{
 c.save();c.translate(49,156)
 let y=-83-(i%4)*10
 poly('#241533',-4,0,3,0,1,-31,5,y,2,y,-4,-30)
 for(let j=-5;j>y;j-=6)box(j<-45?1:-3,j,3,2,'#834069')
 c.translate(3,y)
 for(let j=0;j<10;j++){
 let a=(j%5)*.55-1.42,len=33+9*sin(i+j*7),side=j<5?1:-1
 for(let l=0;l<1;l+=.045){
 let x=len*cos(a)*l*side,b=len*(sin(a)*l+.72*l*l)
 let w=sin(l*pi)*4+1
 box(x-w*.7,b-1,w*1.4+1,w,'#1f1437')
 if(l>.1)line(x,b,x+side*4,b+w*(1.5+rnd(j*50+l)),'#211336',1.65)
 }}
 c.restore()
 })
 c.save();c.translate(p.x,p.y);c.scale(i%2?1:-1,1);c.drawImage(trees[i%4],-49*r,-156*r,98*r,156*r);c.restore()
}
function lamp(d,z){
 let a=proj(d*5.98,z),r=a.s,b=proj(d*4.8,z,5.8)
 box(a.x-r*.055,b.y,.11*r+1,5.8*r,'#251732');line(a.x,b.y+.52*r,b.x,b.y,'#291635',max(1,r*.1))
 box(b.x-r*.44,b.y-r*.12,r*.88,r*.19,'#39224d');box(b.x-r*.36,b.y+.065*r,r*.7,r*.1,'#fff895')
 disk(b.x,b.y+.15*r,r*.48,'#ffd06b26')
 if(z<20){
  const pool=proj(4.82*d,z)
  c.fillStyle='#ffb05f1a';c.beginPath();c.ellipse(pool.x,pool.y,r*.95,r*.21,0,0,pi*2);c.fill()
  box(a.x-r*.11,a.y-.53*r,r*.22+1,.53*r,'#231833')
  box(a.x-r*.11,a.y-.48*r,r*.22+1,.09*r,'#f8a753')
 }
}
// Draw the street in ten-metre sections, back to front.
function stripes(z){
 for(let i=-5;i<=5;i++){
  strip(i*.95-.26,i*.95+.26,z,z+2.25,'#ffe0ca99')
 }
 strip(-5.5,5.5,z-.51,z-.32,'#fff2d57d')
}
function kiosk(d,z,variant,n){
 const p=proj(7.16*d,z),u=p.s/16
 if(p.x<-20*u||p.x>W+20*u)return
 c.save();c.translate(p.x,p.y);c.scale(u,u)
 const red=variant?'#ff396c':'#17d8bb',sun='#fff1b1',ink='#1b1335'
 box(-17,-2,36,3,'#37193499')
 for(let side of [-1,1]){
  disk(side*10,-3,4,ink);disk(side*10,-3,2,'#e3a78e')
  box(side*12,-34,2,22,ink)
 }
 box(-17,-18,34,13,ink);box(-16,-16,32,9,'#ffb233')
 box(-17,-19,34,3,sun);box(-3,-23,4,4,'#ff3951');box(-2,-25,2,2,sun)
 box(4,-23,5,4,'#fffe95');box(5,-24,3,1,red)
 box(-14,-24,9,6,'#ff7140');box(-14,-24,9,1,sun)
 box(-12,-27,4,3,'#ffe59f')
 streetText('stand'+d+'/'+n,variant?'HOT':'SODA',0,-11,9,ink,'Bar')
 poly(ink,-20,-31,-5,-42,6,-42,20,-31,20,-27,-20,-27)
 for(let i=0;i<7;i++){
  let x=-19+i*5.5,col=i%2?sun:red
  poly(col,x,-31,x*.25,-41,(x+5.5)*.25,-41,x+5.5,-31,x+5.5,-28,x,-28)
 }
 c.restore()
}
function walker(p,phase,style,face=1){
 const u=p.s/17
 if(p.x<-20*u||p.x>W+20*u)return
 const ink='#1b1231',skin=['#ffad71','#ffd090','#b9654a','#f19360'][style%4],
 jacket=['#ffd444','#3ee0dc','#ff4678','#9673fc','#fc8a32','#6ddc88'][style%6],
 hair=['#2a1631','#ffbf47','#89274c','#382148'][style%4]
 c.save();c.translate(p.x,p.y);c.scale(u*face,u)
 const stride=5*sin(phase),up=abs(1.4*cos(phase))
 box(-8,0,18,2,'#230f3655')
 for(let i of [-1,1]){
  let x=stride*i,lift=i*cos(phase)>0?0:2
  line(0,-12+up,x,-3-lift,ink,4);box(x-1,-3-lift,5,3,i>0?'#fff2c0':'#e87593')
 }
 c.translate(0,up)
 box(-4,-21,9,11,ink);box(-3,-21,7,9,jacket);box(3,-19,1,7,'#fff3ab')
 box(-3,-27,8,6,skin);box(-4,-30,9,5,hair);box(-4,-28,3,7,hair)
 if(style%3===0){
  box(-4,-31,8,4,jacket);box(-4,-28,12,2,ink)
 }else if(style%3===1){
  box(-6,-28,3,10,hair);box(-7,-23,2,5,hair)
 }else{box(-5,-29,10,3,hair);box(-5,-27,2,4,hair)}
 box(2,-25,2,2,ink);box(4,-24,2,2,skin)
 if(style%2===1){box(-6,-20,3,8,'#391a5d');box(-6,-18,2,3,'#ff7297')}
 line(-2,-19,-stride,-14,ink,3);box(-stride-1,-15,3,3,skin)
 box(-3,-20,3,4,jacket)
 c.restore()
}
function waterfront(d,z,n){
 // Rail and boardwalk on the pier.
 let far=proj(8.35*d,z+10),near=proj(8.35*d,z)
 let edge=d>0?W:0
 const g=grad(far.y-4*far.s,near.y,'#d47c9a','#8f62b8','#41378c')
 poly(g,edge,far.y,far.x,far.y,near.x,near.y,edge,near.y)
 for(let j=0;j<12;j++){
  let p=proj((9+rnd(n*55+j)*13)*d,z+10*rnd(n+j*41))
  box(p.x,p.y,round(p.s*.9),1,j%2?'#ffabac96':'#87f2f483')
 }
 for(let y of [.5,1.08]){
  let a=proj(d*8.12,z,y),b=proj(d*8.12,z+10,y)
  line(a.x,a.y,b.x,b.y,'#271941',max(1,a.s*.08))
  line(a.x,a.y-1,b.x,b.y-1,'#fc968e',1)
 }
 for(let i=0;i<4;i++){
  let p=proj(d*8.12,z+i*2.5)
  box(p.x,p.y-p.s*1.25,p.s*.12+1,p.s*1.25,'#2c1a4d')
 }
}
function wheel(d,z){
 const p=proj(15*d,z,7.9),r=p.s*6.6
 if(p.x+r<0||p.x-r>W||r<10)return
 c.save();c.translate(p.x,p.y)
 line(-r*.52,r*1.22,0,0,'#311957',max(r*.09,2))
 line(r*.52,r*1.22,0,0,'#311957',max(r*.09,2))
 for(let sz of [1,.89]){
  c.beginPath();c.arc(0,0,r*sz,0,pi*2);c.lineWidth=max(1,r*.034);c.strokeStyle='#3b1d5f';c.stroke()
  c.lineWidth=max(1,r*.014);c.strokeStyle=sz===1?'#fff5ae':'#ff50a5';c.stroke()
 }
 for(let n=0;n<14;n++){
  let a=clock*.18+n*pi/7,x=r*cos(a),y=r*sin(a)
  line(0,0,x,y,'#4f2c72',max(1,r*.02));disk(x*.6,y*.6,max(1,r*.025),'#ffe487')
  box(x-r*.106,y,r*.212,r*.138,'#231c42')
  box(x-r*.086,y+r*.024,r*.172,r*.075,n%2?'#5df6eb':'#ff6c8f')
 }
 disk(0,0,r*.12,'#34144e');disk(0,0,r*.07,'#fff084');c.restore()
}
function city(){
 ground()
 let anchor=Math.floor(distance/10)
 for(let n=anchor+9;n>=anchor-1;n--){
  let z=n*10-distance
  if(n%4===1&&z>-2)stripes(z)
  for(let d of [-1,1]){
   const pier=(n+(d>0?0:12))%24
   if(z>-7){
    if(pier>=5&&pier<12){
     waterfront(d,z,n)
     if(pier===9)wheel(d,z+6)
    }else building(d,z,((n+1000)*7+d*2+2+streetOffset)%9,n)
   }
   if(n%2===0&&z+5>-4)palm(d,z+5,n+100)
   if((n+d)%4===0&&z+4>-3)kiosk(d,z+4,(n+1)%8<4,n)
   if(n%2===0&&z+1>-4)lamp(d,z+1)
  }
 }
 // Sidewalk crowds walk at two different speeds in both directions.
 for(let d of [-1,1]){
  for(let lane=0;lane<2;lane++){
   let direction=(lane===0?1:-1)*d,travel=distance-direction*carTime*(1.13+lane*.15)
   let index=Math.floor(travel/12)
   for(let i=index+3;i>=index-1;i--){
    let id=i+500+lane*57+d*23,z=i*12-travel+lane*6+2.2+rnd(id)*2
    if(z<-3.6||z>33)continue
    let p=proj((lane===0?7.71:6.86)*d,z)
    walker(p,carTime*5+id,id,direction)
    if(id%4===0)walker(proj((lane===0?7.61:6.76)*d,z-.94),carTime*5+id+2,id+1,direction)
   }
  }
 }
}
function vehicle(p,paint,lean=0,hero=false,id=0){
 let [base,light,shade]=paint,k='#120e25',r=p.s*(hero?(landscape?3.48:2.88):2.4)/100
 c.save();c.translate(p.x,p.y);c.scale(r,r)
 if(!hero||!launched()){
 c.fillStyle='#0f0b20ac';c.beginPath();c.ellipse(0,0,59,6,0,0,pi*2);c.fill()
 if(hero){c.fillStyle='#29f9f781';c.beginPath();c.ellipse(0,-1,44,4,0,0,pi*2);c.fill()}
 }
 for(let d of [-1,1]){box(d*38-8,-18,16,19,k);box(d*38-6,-5,12,2,'#302339')}
 c.transform(1,0,lean*.18,1,0,-1)
 poly(k,-49,-9,-49,-25,-37,-32,-27,-46,26,-46,37,-32,49,-25,49,-9,42,-3,-42,-3)
 poly(base,-47,-10,-47,-25,-34,-31,-26,-44,25,-44,34,-31,47,-25,47,-10)
 poly(light,-38,-28,-25,-44,25,-44,35,-30,31,-30,22,-41,-23,-41,-33,-28)
 poly('#10142f',-32,-30,-23,-41,23,-41,32,-30)
 poly('#444071',-28,-32,-22,-40,21,-40,27,-32)
 poly('#b75794',-22,-40,-9,-40,-3,-32,-14,-32)
 poly('#7364a0',1,-40,7,-40,14,-32,8,-32)
 for(let y=-37;y<=-31;y+=3)box(-25,y,50,1,'#1c1438')
 for(let d of [-1,1]){
 c.save();c.scale(d,1);box(34,-34,10,5,k);box(35,-33,8,2,light);poly(light,32,-30,37,-30,46,-24,38,-24);box(44,-21,3,11,shade)
 c.restore()}
 box(-46,-24,92,2,light);box(-47,-21,94,11,k);box(-47,-11,94,3,shade);box(-43,-8,86,3,k)
 for(let d of [-1,1]){
 c.save();c.scale(d,1)
 box(14,-20,30,8,'#a01550');box(15,-20,28,5,'#ff385e');box(15,-19,27,2,'#ffb192')
 for(let j=20;j<42;j+=7)box(j,-20,2,8,k)
 box(37,-10,7,2,'#ff865b')
 box(24,-6,11,4,'#847997');box(25,-5,9,3,k)
 if(hero&&car.speed>6&&stage!=='dive'){let n=3+sin(clock*40)*2;poly('#ff752d',25,-3,34,-3,30,n+1);poly('#fff898',27,-3,32,-3,30,n-2)}
 c.restore()}
 box(-11,-16,22,9,k);box(-9,-15,18,7,'#ffe4a8');
 if(id==='card')txt('GTV',0,-12,7,k,'Bar')
 else streetText(hero?'player':'plate'+id,hero?'GTV':'NPC',0,-12,7,k,'Bar')
 if(hero){
 for(let d of [-1,1])box(d*32-2,-32,4,8,k)
 box(-48,-32,96,5,k);box(-48,-33,96,2,light);box(-47,-31,94,1,shade)
 // Roof-mounted shell cannon, with a recoil slide.
 box(-16,-46,32,5,k);box(-11,-51,22,7,'#343257');box(-10,-51,20,2,'#a1abcc')
 c.save();c.translate(0,-49);c.rotate(turret);c.translate(0,kick*6)
 box(-6,-17,12,17,k);box(-4,-15,8,13,'#ff982a');box(-3,-15,3,12,'#ffec82')
 box(-8,-21,16,9,k);box(-6,-20,12,5,'#606482');box(-6,-20,4,5,'#c6e3e4');box(-6,-15,12,2,'#ff9f34');box(-5,-22,10,3,k);c.restore()
 box(-8,-52,16,8,k);box(-6,-52,12,6,'#ffc133');box(-5,-52,10,2,'#fff69c')
 }
 c.restore()
}
function runner(p,phase){
 let r=p.s/16;c.save();c.translate(p.x,p.y);c.scale(r,r)
 for(let d of [-1,1]){let x=d*4*sin(phase);box(x-2,-10,4,10-abs(x), '#211636');box(x-2,-2-abs(x),5,2,'#fff3d9')}
 box(-5,-20,10,12,'#ef4864');box(-4,-27,8,7,'#f49862');box(-5,-29,10,6,'#241832');box(-5,-31,9,4,'#2ce5c3');box(-6,-29,13,2,'#86fbdd');c.restore()
}
// Billboard and hit-testing use the same geometry, including duplicate letters.
function socket(t){
 const {side,name}=t.shop,p=proj(side*9.1,t.z)
 const unit=min(1/scale,H/360,W/650)
 const pitch=min(clamp(p.s*2.45,29*unit,34*unit),W*.285*9/name.length/9)
 const x=p.x+side*(pitch*(name.length*.5-.24))
 const y=max(min(58/scale,H*.152)+pitch*.82,horizon-pitch*1.71)
 return {x:x+(t.slot-(name.length-1)/2)*pitch,y,r:pitch*.5,pitch,cx:x,s:p.s}
}
function marquee(t){
 const {name,letters,theme,side}=t.shop
 const {cx,y,pitch}=socket(t),w=name.length*15+8
 if(cx+w*pitch/30<0||cx-w*pitch/30>W)return
 const neon=['#ff4082','#41f9e5','#ffc338'][theme],ink='#1b102f'
 c.save();c.translate(cx,y);c.scale(pitch/15,pitch/15)
 const post=side*(-w/2+12)
 box(post-2,9,4,30,ink);box(post-1,10,1,28,'#935281')
 line(post,20,post+side*13,10,ink,2)
 box(-w/2-2,-12,w+4,27,ink)
 box(-w/2,-11,w,23,neon);box(-w/2+1,-10,w-2,21,'#411645')
 box(-w/2+2,-8,w-4,17,ink)
 for(let i=0;i<name.length*2;i++){
  const x=(i+.5-name.length)*7.5
  box(x-1,-10,2,1,'#ffedab');box(x-1,9,2,1,'#ffedab')
 }
 for(const l of letters){
  const x=(l.slot-(name.length-1)/2)*15
  if(!l.hit){
   box(x-7,-8,14,17,'#351536')
   txt(l.char,x,1,15,neon)
   txt(l.char,x,-.3,15,'#fff6bf')
  }else{
   txt(l.char,x,.2,15,'#4d3254')
   box(x-1,5,2,1,'#a15b79')
  }
 }
 c.restore()
}
function chicken(p,phase,face){
 const u=p.s/21,ink='#23132f',red='#ff3651',gold='#ffae28'
 c.save();c.translate(p.x,p.y);c.scale(u*face,u)
 box(-11,0,23,2,'#24133488')
 for(const d of [-1,1]){
  const x=d*round(4*sin(phase)),y=d*cos(phase)>0?-2:0
  line(d,-7,x,y-1,gold,2);box(x-1,y-2,5,2,gold)
 }
 c.translate(0,round(abs(sin(phase))*1.5)-1)
 box(-13,-15,5,8,ink);box(-15,-16,5,5,ink);box(-13,-14,4,4,'#ffdfb0')
 box(-10,-13,19,9,ink);box(-7,-8,14,6,ink)
 box(-9,-12,17,7,'#fff7dc');box(-6,-8,12,5,'#ffda98')
 box(2,-18,10,12,ink);box(3,-17,8,10,'#fff9e8')
 box(4,-21,3,5,red);box(7,-22,3,5,red);box(9,-19,3,3,red);box(10,-11,3,4,red)
 box(8,-15,2,3,ink);box(11,-13,5,2,gold);box(11,-11,3,1,'#df581d')
 const flap=round(2*sin(phase))
 box(-8,-11+flap,9,4,'#dd915d');box(-9,-13+flap,9,4,'#fff');box(-6,-10+flap,7,2,'#ffe3ac')
 c.restore()
}
// Rear view. The rider leans with the lane change. The jacket is the target.
function courier(t,p,a){
 const u=a.u,k='#140f29',sun='#ffdb52',coral='#ff405c',ice='#a1ffff'
 c.save();c.translate(p.x,p.y);c.scale(u,u)
 c.fillStyle='#160f2b93';c.beginPath();c.ellipse(0,0,19,3,0,0,pi*2);c.fill()
 if(t.v>18){
  for(let d of [-1,1]){
   poly('#ff637990',d*7,-7,d*10,-8,d*14,21)
   line(d*9,-7,d*12,11,ice,1)
  }
 }
 c.rotate(t.lean)
 box(-5,-14,10,15,k);box(-3,-11,6,9,'#49355b')
 for(let i=0;i<3;i++)box(-2,-10+i*3+round(t.age*42)%3,4,1,k)
 for(let d of [-1,1]){
  line(d*7,-25,d*12,-13,k,6)
  line(d*8,-23,d*12,-13,'#4d4d8e',3)
  box(d*12-3,-13,6,4,k);box(d*12-2,-12,5,1,ice)
  line(d*7,-18,d*9,-7,k,6);disk(d*9,-7,2.8,'#c0d9e4');disk(d*9,-7,1.6,k)
  line(d*15,-32,d*19,-40,k,1.7)
  box(d*19-3,-42,6,4,k);box(d*19-2,-41,4,2,ice)
  line(d*9,-37,d*16,-30,k,8);line(d*9,-37,d*16,-30,coral,5)
  box(d*16-3,-31,6,5,k)
 }
 poly(k,-12,-23,12,-23,7,-11,-7,-11)
 box(-9,-20,18,6,coral);box(-7,-19,14,2,'#ffedac')
 box(-6,-14,12,2,'#ffe2b1')
 // Glossy full-face helmet with a central racing stripe.
 disk(0,-51,11,k);disk(0,-52,9,coral)
 box(-3,-61,6,13,sun);box(-1,-61,2,12,'#fffcbe')
 box(-10,-54,20,7,k);box(-8,-53,16,4,'#4689b0')
 box(-7,-53,7,1,ice);box(5,-53,2,3,ice)
 box(-13,-46,26,24,k);box(-11,-44,22,20,'#ff9c36')
 box(-11,-44,22,18,sun);box(-10,-44,20,2,'#fffac1')
 txt(t.char,-2,-34,18,k)
 txt(POINTS[t.char],7,-29,7,k,'Bar')
 c.restore()
}
function skateboarder(p,phase,dir){
 const k='#1a1031',shirt='#5dffaf',skin='#d9875e'
 c.save();c.translate(p.x,p.y);c.scale(dir*p.s/18,p.s/18)
 box(-13,0,26,2,'#21123466')
 for(const x of [-7,7]){disk(x,-1,2,k);disk(x,-1,1,'#ffcc52')}
 box(-11,-5,22,3,k);box(-12,-5,24,1,'#f54889');box(11,-6,3,2,k)
 const kick=sin(phase*.52)
 line(0,-14,6,-7,k,4);line(-2,-14,-6-3*kick,-7,k,4)
 box(3,-8,7,3,'#f9e8ba');box(-8-3*kick,-8,6,3,'#f9e8ba')
 c.translate(0,round(abs(kick)*2))
 line(0,-19,10,-19+3*kick,k,3);disk(11,-19+3*kick,2,skin)
 poly(k,-6,-13,0,-24,7,-24,4,-12)
 poly(shirt,-5,-14,0,-23,6,-23,3,-14)
 line(0,-21,-9,-18-3*kick,shirt,3);disk(-10,-18-3*kick,2,skin)
 box(0,-30,9,7,skin);box(6,-28,2,2,k)
 box(-2,-33,10,6,k);box(-3,-33,11,4,'#ff5757');box(-1,-30,13,2,'#ffe175')
 c.restore()
}

function groceries(t){
 const p=proj(t.x,t.z),a=targetPos(t),u=a.u,d=Math.sign(t.cross),ink='#161432',chrome='#95f9ef'
 c.save();c.translate(p.x,p.y);c.scale(u,u)
 c.fillStyle='#20163472';c.beginPath();c.ellipse(0,0,27,2,0,0,pi*2);c.fill()
 for(let x of [-15,15]){
  disk(x,-3,4,ink);disk(x,-3,2,'#d3ffff')
  line(x,-3,x+1.9*cos(t.step*2),-3+1.9*sin(t.step*2),'#884085',1.1)
 }
 c.translate(0,-sin(t.step)*.72)
 for(const [col,w] of [[ink,5],[chrome,2]]){
  line(-31*d,-27,-24*d,-27,col,w);line(-24*d,-27,-15*d,-7,col,w)
  line(-15*d,-7,19*d,-7,col,w)
 }
 line(-33*d,-27,-25*d,-27,'#ff5575',4)
 poly(ink,-24,-24,24,-24,19,-9,-18,-9)
 poly('#315479',-22,-22,22,-22,17,-11,-17,-11)
 // Bag, fruit, and a baguette poke up above a chrome wire basket.
 box(-16,-27,13,13,'#ef9f45');box(-15,-27,3,12,'#ffd07c')
 line(-11,-21,-17,-34,'#ffcb63',5)
 for(let y of [-25,-29,-32])line(-16,y,-14,y-1,'#fd9253',1.5)
 disk(-2,-21,5,'#ff4862');disk(6,-20,5,'#fcab35')
 disk(13,-24,6,'#1ca878');disk(16,-27,4,'#91ef57')
 line(-1,-25,1,-28,'#98ec70',2)
 for(let x=-20;x<=20;x+=5)line(x,-22,x*.8,-10,chrome,1)
 for(let i=0;i<3;i++)line(-22+2*i,-21+5*i,22-2*i,-21+5*i,chrome,1)
 box(-24,-24,48,3,ink);box(-23,-23,46,1,'#fff6c4')
 for(const tile of t.cart)if(!tile.hit){
  const x=tile.slot?13:-13
  box(x-13,-47,26,26,ink);box(x-11,-45,22,22,'#ed7945')
  box(x-11,-45,22,20,'#fff2bd');box(x-11,-45,22,2,'#fffced')
  txt(tile.char==='*'?'★':tile.char,x-2,-35,17,ink)
  txt(POINTS[tile.char],x+7,-28,8,ink,'Bar')
 }
 c.restore()
}
function board(t){
 if(t.cart){
  if(!t.slot&&t.cart.some(l=>!l.hit))groceries(t)
  return
 }
 if(t.hit)return;let p=proj(t.x,t.z),a=targetPos(t),r=a.r
 if(t.type==='bike'){courier(t,p,a);return}
 if(t.type=='car') vehicle(p,t.paint,0,false,t.id)
 if(t.cross){
  const body={...p,s:a.body},dir=Math.sign(t.cross)
  if(t.type==='chicken')chicken(body,t.step,dir)
  else if(t.type==='skater')skateboarder(body,t.step,dir)
  else walker(body,t.step,t.id+3,dir)
 }else if(t.type==='runner')walker({...p,s:max(p.s,r*1.9)},clock*6+t.x,t.id+3,t.x>0?-1:1)
 if(r<2)return
 if(t.type=='sign'){box(a.x-r*1.23,a.y-r*.91,2.46*r,1.88*r,'#231333');box(a.x-r*1.15,a.y-r*.83,r*2.3,r*1.68,'#ef427a');box(a.x-r*1.07,a.y-r*.75,r*2.14,r*1.5,'#682159')}
 if(!t.cross&&t.type!='runner'){
 let y=p.y-(t.type=='car'?p.s*.85:0)
 box(a.x-r*.09,a.y,r*.18+1,y-a.y,'#211234');box(a.x-r*.05,a.y,r*.045,y-a.y,'#cba0aa')
 }
 let wild=t.char==='*',vowel='AEIOU'.includes(t.char)
 c.save();c.translate(a.x,a.y);c.scale(r/30,r/30)
 let k='#21132b'

 disk(0,2,31,k);disk(0,0,30,k);disk(0,0,27,'#fff6d6');disk(0,0,23,wild?'#1270a0':'#eb3059');disk(0,0,18,'#fff6df')
 c.rotate(sin(clock*2+t.id)*.048)
 box(-20,-20,41,42,k);box(-18,-18,37,38,wild?'#38c2e4':'#e48424');box(-18,-18,37,35,wild?'#7dfafa':vowel?'#ffda4e':'#ffefb3');box(-17,-18,35,2,'#fffadb')
 txt(wild?'★':t.char,-2,-2,28,k)
 box(6,6,12,11,wild?'#7dfafa':vowel?'#ffda4e':'#ffefb3')
 txt(POINTS[t.char],12,11,13,k,'Bar');c.restore()
}
