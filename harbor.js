// The road ends at the lip of the ramp. After that, the meter counts down
// in game seconds. The same time scale drives targets, fish and the car.
const BRIDGE=320, FINISH=400, FLIGHT=7, DIVE=13
let jumpLetters,stage,stageTime,extra,launchScore,depth,fishCount,swimmers
function launched(){return stage==='air'||stage==='dive'}
function resetHarbor(){
 jumpLetters=[...'JUMP'].map((char,slot)=>({...target(0,9,'jump',char,0,60000+slot),jump:true,slot}))
 stage='road';stageTime=extra=launchScore=depth=fishCount=0;swimmers=[]
}
function updateRoute(){
 const label=stage==='air'?'AIRBORNE':stage==='dive'?'DIVE':Math.ceil(FINISH-distance)+' M'
 const el=$('route')
 if(el.textContent!==label)el.textContent=label
 if(el.dataset.stage!==stage)el.dataset.stage=stage
}
function floating(ch,i,kind){
 const t=target(0,8+i*.3,kind,ch,0)
 t.float=true;t.age=0;t.index=i
 targets.push(t)
 return t
}
function takeOff(){
 distance=FINISH;stage='air';stageTime=0;launchScore=score
 remaining=FLIGHT+DIVE
 cleared.word=cleared.bin=null
 shots=shots.filter(s=>s.t?.jump);targets=[...jumpLetters];streak=[];booms=[]
 // Two arcs with a gap for the player's silhouette. Seed both common letters and a wild.
 const spread=shuffled([ ...shuffled('AEIOU').slice(0,3), ...shuffled('BCDFGHKLMNPRSTVWY').slice(0,6),'*'])
 spread.forEach((ch,i)=>floating(ch,i,'sky'))
 ammo=6;cool=0;hud();if(!drag)showRack()
 toast('');sound(120,760,.65,.09);shake=.52
}
function dive(){
 stage='dive';stageTime=0;hud();flash=.96;shake=1.2
 // Any unclaimed letters that hit the water remain in bubbles briefly.
 targets=targets.filter(t=>!t.jump)
 for(const t of targets){
  const p=floatPos(t)
  t.type='bubble';t.bx=p.x/W;t.by=p.y/H;t.age=0;t.rise=.14
 }
 sound(280,28,.55,.17,'sawtooth');sound(95,52,.88,.16)
}
const swimming=f=>stageTime-f.start<5.65
function inWater(t){
 if(t.hit)return false
 if(floatPos(t).y>H*.17)return true
 for(const s of shots)if(s.t===t)return true
 return false
}
function advanceHarbor(dt){
 // Touch down just before the scorecard so the last beat is visible.
 if(stage==='dive')depth=min(1,depth+(1-depth)*dt/max(dt,remaining-1.15))
 stageTime+=dt;remaining=max(0,remaining-dt)
 for(const t of targets)if(t.float)t.age+=dt
 if(stage==='air'&&stageTime>=FLIGHT)dive()
 if(stage==='dive'){
  if(stageTime>=fishCount*2.65){
   const i=fishCount++
   swimmers.push({i,dir:i%2?-1:1,start:stageTime,y:[.48,.52,.40,.49][i%4],puffs:0})
  }
  for(const f of swimmers){
   const age=stageTime-f.start
   if(f.puffs<2&&age>=.91+f.puffs*.81){
    const mouth=fishPos(f)
    const t=floating(drawLetter(2),f.i*2+f.puffs,'bubble')
    t.bx=mouth.x/W+f.dir*.044;t.by=mouth.y/H-.018;t.rise=.078
    ++f.puffs;sound(300+f.puffs*60,850,.17,.065)
   }
  }
  retain(swimmers,swimming);retain(targets,inWater)
  if(remaining<.00001){depth=1;finish()}
 }
}
function fishPos(f){
 const age=stageTime-f.start,u=age/5.5
 return {x:W*(f.dir>0?-.09+1.18*u:1.09-1.18*u),y:H*(f.y+.023*sin(age*3+f.i))}
}
function floatPos(t){
 let r=min(H*.062,W*.037,28/scale)
 if(t.type==='sky'){
  const i=t.index,j=i%5,right=i>=5,u=clamp(t.age/FLIGHT,0,1)
  const open=1-Math.pow(1-clamp(t.age/.86,0,1),3)
  let x=.5+(right?1:-1)*(.12+.066*j)*(.3+.7*open)
  let y=.29+.19*(j%2)+.03*sin(2.7*t.age+i)+.038*(j-2)**2/4
  return {x:x*W,y:H*(.48+(y-.48)*open+.058*u*u),r:r*(.3+.7*open),s:r}
 }
 const age=t.age
 return {x:W*(t.bx+.018*sin(3*age+t.index)*min(1,2*age)),y:H*(t.by-t.rise*age),r:r*min(1,.22+age*3.5),s:r}
}
function flyingCar(){
 const p=proj(car.x,0),u=clamp(stageTime/FLIGHT,0,1)
 const base=p.y/H
 // Keep the rotating car clear of the letter trays even on short screens.
 const y=stage==='air'?base-4*u*(1-u)*.173:base-.055*sin(depth*pi)
 return {x:W/2+car.x*W*.018,y:H*y,s:p.s*(stage==='air'?1-.18*sin(pi*u):.87),tilt:stage==='air'?.095*sin(u*2*pi)+car.lean*.1:.16*sin(stageTime*1.6)*(1-depth)}
}
function harborMuzzle(){
 const p=flyingCar()
 return {x:p.x,y:p.y-p.s*1.85}
}
function bay(waterline){
 c.drawImage(sky,round(-40-car.x*3),0,W+80,waterline+2)
 box(0,waterline,W,H-waterline,grad(waterline,H,'#ff9a7c','#a44a94','#55458d','#193967','#11224d'))
 for(let i=0;i<116;i++){
  let z=rnd(i+214),y=waterline+(H-waterline)*z*z
  let x=(rnd(i+543)*W+sin(clock*1.7+i)*6+clock*4)%W
  box(x,y,(.008+.05*z)*W,1+z*2,i%3?'#ffbd9e61':'#58297b86')
 }
 for(let i=0;i<44;i++){
  let t=i/44,w=(.009+.045*t)*W
  box(W/2+w*(sin(i*3.4+clock*2)*.88-.5),waterline+H*t*.28,w,1+t*2,'#ffe19399')
 }
 for(const d of [-1,1]){
  for(let i=0;i<4;i++){
   const x=W/2+d*(W*(.33+.062*i)+sin(clock*.66+i)*4),y=waterline+H*(.012+i*.025)
   const s=H*(.018+i*.009)
   poly('#291d51',x-s,y,x+s,y,x+.55*s,y+s*.36,x-s*.72,y+s*.36)
   poly(i%2?'#ffde99':'#ffe5df',x-s*.62,y-2,x,y-s*1.6,x,y-2)
   poly('#ff657b',x+s*.8,y-2,x+s*.1,y-s*1.38,x+s*.1,y-2)
  }
 }
}
function paintBridge(){
 bay(horizon)
 const end=FINISH-distance,near=-5.1
 strip(-5.9,5.9,near,end,grad(horizon,H,'#a76287','#452b57','#1f1933'))
 for(let d of [-1,1]){
  strip(5.19*d,5.44*d,near,end,'#ffd578')
  strip(5.44*d,5.85*d,near,end,'#eb457d')
  strip(.09*d,.19*d,near,end,'#ffc15a')
 }
 for(let i=0;i<=22;i++){
  const z=end-i*4
  if(z<near)break
  for(const d of [-1,1]){
   if(z>near+1.6)strip(2.7*d,2.84*d,z-1.45,z,'#ffdfca')
   const rail=proj(d*5.64,z,1.06),foot=proj(d*5.64,z)
   line(foot.x,foot.y,rail.x,rail.y,'#381735',max(2,rail.s*.2))
   if(i){
    const q=proj(d*5.64,z+4,1.06)
    line(q.x,q.y,rail.x,rail.y,'#341635',max(2,rail.s*.28))
    line(q.x,q.y-1,rail.x,rail.y-1,'#ffa263',max(1,rail.s*.095))
   }
   const cable=dz=>proj(d*5.92,end-dz,2+10.4*((dz%34-17)/17)**2)
   const top=cable(i*4)
   line(rail.x,rail.y,top.x,top.y,'#ea637e',max(.8,rail.s*.067))
   if(i){
    const q=cable(i*4-4)
    line(q.x,q.y,top.x,top.y,'#56203e',max(2,rail.s*.24))
    line(q.x,q.y-1,top.x,top.y-1,'#ff9772',max(1,rail.s*.11))
   }
   disk(rail.x,rail.y,max(1.5,rail.s*.13),'#fff4ae')
  }
 }
 for(let i=0;i<5;i++){
  let z=end-2-i*3
  if(z<-2)break
  for(const d of [-1,1]){
   let a=proj(0,z),b=proj(d*2.1,z-1.2),e=proj(d*2.1,z-1.83),f=proj(0,z-.62)
   poly(i%2?'#fff59b':'#ff914c',a.x,a.y,b.x,b.y,e.x,e.y,f.x,f.y)
  }
 }
 for(let z=end;z>near;z-=34){
  const a=proj(-6,z),b=proj(6,z),s=a.s
  for(const p of [a,b]){
   box(p.x-.55*s,p.y-13*s,1.1*s,13*s,'#5b213b')
   box(p.x-.46*s,p.y-13*s,.75*s,13*s,'#ed4b55')
   box(p.x-.44*s,p.y-13*s,.13*s,13*s,'#ffb55e')
   box(p.x-.68*s,p.y-13*s,1.36*s,.5*s,'#ff8466')
   disk(p.x,p.y-13.23*s,max(1.7,s*.18),'#fff4ac')
  }
  for(let k of [8.6,11.6]){
   box(a.x,a.y-k*s,b.x-a.x,s*.68,'#ae344d')
   box(a.x,a.y-k*s,b.x-a.x,s*.17,'#ffa164')
  }

 }
}
function fish(p,dir,size,phase,variant,small=false){
 const ink=small?'#09567fa8':'#102042'
 const [body,light,fin]=[['#ff7c36','#ffdc57','#f1425f'],['#18d9c9','#acff99','#1874aa'],['#f45892','#ffa575','#ac3881']][variant%3]
 c.save();c.translate(p.x,p.y);c.scale(dir*size,size)
 const wag=sin(phase)*3
 poly(ink,-12,0,-24+wag,-10,-23+wag,1,-24+wag,10)
 poly(ink,-12,-6,-2,-12,8,-10,14,-5,17,1,12,6,6,9,-7,8,-15,2)
 if(!small){
  poly(fin,-14,0,-22+wag,-7,-21+wag,1,-22+wag,7)
  poly(ink,-9,-9,-4,-16,6,-14,8,-8);poly(fin,-7,-9,-3,-14,4,-13,6,-8)
  poly(body,-14,0,-9,-6,-1,-10,7,-8,13,-4,15,1,11,5,5,7,-6,6)
  poly(light,-12,0,13,0,12,4,5,7,-6,6)
  for(let i of [-5,2])poly('#fff7cf',i-2,-6,i+1,-8,i,0,i+1,6,i-2,6,i-3,1)
  poly(fin,-5,1,1,1,-4,5+sin(phase)*2,-8,4)
  disk(9,-3,4,ink);disk(9,-3,3,'#fff7ce');disk(10,-3,1.7,ink)
  disk(15,1,1.2+.7*cos(phase),'#7b1e4d')
 }
 c.restore()
}
function seabed(floor){
 const drift=clock*1.1
 for(let layer=0;layer<2;layer++){
  let y=floor-layer*H*.014,ink=layer?'#12416b':'#0a6282'
  for(let i=0;i<22;i++){
   const x=i*W/21,h=(.04+rnd(23*i+layer)*.11)*H
   poly(ink,x-W*.067,y,x-W*.025,y-h*.81,x+W*.013,y-h,x+W*.055,y)
  }
 }
 for(let side of [-1,1])for(let j=0;j<12;j++){
  const x=W/2+side*W*(.245+.024*j),h=H*(.09+.19*rnd(227+j+side))
  const k=['#198e97','#31c2a0','#ff657b','#fc9e74'][j%4]
  let a=x,b=floor
  for(let i=1;i<=6;i++){
   const u=i/6,q=x+h*.095*sin(i*.92+drift+j*.6)*u,y=floor-h*u
   line(a,b,q,y,k,H*(.019-.011*u))
   if(i%2){
    const d=i===3?1:-1
    poly(k,q,y,q+d*h*.22,y-h*.18,q+d*h*.18,y,q,y+h*.1)
   }
   a=q;b=y
  }
 }
 box(0,floor-2,W,H,grad(floor,H,'#f6b27c','#765780','#20234f'))
 for(let j=0;j<80;j++)box(rnd(j+19)*W,floor+rnd(j+93)*H*.17,2+rnd(j)*11,2,'#58326480')
}
function ocean(){
 const t=stageTime
 box(0,0,W,H,grad(0,H,'#239cca','#056397','#0a3269','#10143c'))
 for(let i=0;i<9;i++){
  const a=W*(i*.16-.1+.02*sin(t*.45+i)),w=W*(.018+rnd(i+74)*.05)
  poly(grad(0,H,'#8cffe955','#50baff00'),a,0,a+w,0,a+w*3-W*.09,H,a-W*.22,H)
 }
 for(let j=0;j<5;j++){
  for(let i=0;i<5;i++){
   const x=(rnd(j+92)*W+t*W*.037+W*i*.035)%(W+170)-60
   const y=(rnd(j+78)*H+H*.4-140*depth+i%2*11+H)%H
   fish({x,y},1,H*.0011,t*5+i,j,true)
  }
 }
 for(let j=0;j<124;j++){
  let x=W*rnd(j+87)+6*sin(j+t),y=H*(1-((rnd(j+22)+t*.037+depth*.4)%1))
  let r=1+3*rnd(j+102)
  if(j%5)disk(x,y,r*.38,'#bcfff76a')
  else{c.strokeStyle='#82e5ff8c';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,pi*2);c.stroke()}
 }
 const floor=proj(0,0).y+H*.005+H*.83*(1-depth)
 if(floor<H*1.42)seabed(floor)
 for(const f of swimmers)fish(fishPos(f),f.dir,min(H/160,W/376),t*9+f.i,f.i)
 if(t<1.16){
  const level=H*(.58-t*.68)
  for(let i=0;i<36;i++){
   const x=W*(i/35),y=level+H*.052*sin(i*1.03+t*11)
   disk(x,y,H*.054,'#91f9ffcc');disk(x,y-H*.024,H*.042,'#e1faffcc')
  }
 }
}
function glowLetter(t){
 const p=floatPos(t),r=p.r
 if(t.hit||r<1)return
 const sea=stage==='dive',wild=t.char==='*',k=wild?'#8efeff':'#ffdf5d'
 c.save();c.translate(p.x,p.y)
 if(sea){
  c.globalAlpha=clamp((p.y/H-.17)/.065,0,1)
  const g=c.createRadialGradient(-r*.27,-r*.35,r*.08,0,0,r)
  g.addColorStop(0,'#147cabd9');g.addColorStop(.75,'#07366acc');g.addColorStop(1,'#64efffe0')
  disk(0,0,r+1,'#95f8ff');disk(0,0,r,g)
  disk(-r*.52,-r*.62,r*.13,'#f2ffff');disk(-r*.75,-r*.34,r*.056,'#e2fcff')
 }else{
  c.rotate(.1*sin(t.age*2+t.index))
  disk(0,0,r*1.2,'#ffcf5145')
  disk(0,1,r,'#311840');disk(0,-1,r*.92,k);disk(0,-1,r*.8,'#40204c')
 }
 txt(wild?'★':t.char,-r*.06,-r*.04,r*.97,wild?k:'#fffacc')
 txt(POINTS[t.char],r*.46,r*.50,r*.42,'#fff','Bar')
 c.restore()
}
function paintHarbor(){
 const u=clamp(stageTime/FLIGHT,0,1),p=flyingCar()
 if(stage==='air'){
  bay(H*(.36+.22*sin(pi*u)-.17*u*u))
  if(stageTime<.65){
   let y=proj(0,0).y+H*stageTime*.72
   poly('#422657',0,H,W,H,W*.86,y,W*.14,y)
   box(W*.14,y,W*.72,6,'#ffb13d')
  }
  for(let i=0;i<64;i++){
   const k=(rnd(i)+stageTime*.76)%1,a=i*2.4
   const x=W*.5+W*cos(a)*(.21+k*.55),y=H*.405+H*sin(a)*(.23+k*.7)
   line(x,y,x+cos(a)*k*43,y+sin(a)*k*22,'#fffbd571',1.6)
  }
 }else ocean()
 if(stage==='dive'&&depth>.90){
  c.save();c.globalAlpha=(depth-.9)*8
  c.fillStyle='#1f183c';c.beginPath();c.ellipse(p.x,proj(0,0).y+H*.005+H*.83*(1-depth),p.s*1.68,p.s*.22,0,0,pi*2);c.fill()
  c.restore()
 }
 if(stage==='dive')headlights(p,batteryPower())
 c.save();c.translate(p.x,p.y);c.rotate(p.tilt)
 vehicle({x:0,y:0,s:p.s},teal,car.lean*.4,true)
 c.restore()
 if(stage==='dive'){
  if(stageTime<.85){
   const v=stageTime/.85
   c.save();c.globalAlpha=1-v
   for(let i=0;i<72;i++){
    let a=(i%2?1:-1)*(.13+rnd(i+40)*.84),speed=.26+rnd(i+17)*.72
    disk(p.x+H*a*(.12+speed*v*.56),p.y+H*(v*v*.44-speed*.73*v),H*(.004+.021*rnd(i+8)),i%3?'#acfffa':'#ffffff')
   }
   c.restore()
  }
  for(let i=0;i<17;i++){
   const k=(rnd(i)+stageTime*.68)%1
   disk(p.x+(i%2?1:-1)*p.s*(1.1+.34*sin(i+stageTime*4)),p.y-H*k*.33,1+3*k,'#d1fffc80')
  }
 }
 for(const t of targets)if(t.float)glowLetter(t)
}

// The battery follows the game clock. Tile focus and pause affect the beams too.
function batteryPower(){
 if(stage!=='dive')return 1
 const charge=clamp(remaining/DIVE,0,1)
 const flutter=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:
  .44*Math.exp(-(((remaining-1.35)/.12)**2))+.66*Math.exp(-(((remaining-.43)/.11)**2))
 return clamp(Math.pow(charge,.72)*(1-flutter),0,1)
}
function headlights(p,power){
 // Two forward beams spread from the front corners towards the bubble field.
 c.save();c.globalCompositeOperation='screen'
 for(const d of [-1,1]){
  c.save();c.translate(p.x+d*p.s*1.04,p.y-p.s*.82)
  c.rotate(d*.78+p.tilt*.55)
  const len=H*.9
  const g=grad(0,-len,'#fffee6ce','#9ff9ff76','#51d6ff00')
  c.globalAlpha=power*.76
  for(let i=0;i<6;i++){
   let width=len*(.28+i*.092)
   c.globalAlpha=power*.16
   poly(g,-5,0,-width,-len,width,-len,5,0)
  }
  c.restore()
  const x=p.x+d*p.s*1.36,y=p.y-p.s*.91
  const halo=c.createRadialGradient(x,y,0,x,y,p.s*.94)
  halo.addColorStop(0,'#ffffdc');halo.addColorStop(.28,'#c5ffffaf');halo.addColorStop(1,'#8fffff00')
  c.globalAlpha=power;disk(x,y,p.s*.94,halo)
 }
 c.restore()
}
function dimBoard(){
 const shade=$('shade')
 if(stage!=='dive'){if(!shade.hidden)shade.hidden=true;return}
 if(shade.hidden)shade.hidden=false
 const power=batteryPower(),p=flyingCar()
 // Use a small, smooth light mask in front of the whole playfield, including the trays.
 const width=640,height=round(width*H/W)
 if(shade.width!==width||shade.height!==height){shade.width=width;shade.height=height}
 const l=shade.getContext('2d')
 l.setTransform(width/W,0,0,height/H,0,0);l.clearRect(0,0,W,H)
 l.fillStyle='#010419';l.globalAlpha=remaining<=0?1:.91-.52*power
 l.fillRect(0,0,W,H)
 if(remaining<=0)return
 l.globalCompositeOperation='destination-out'
 function light(x,y,rx,ry,angle,intensity){
  l.save();l.translate(x,y);l.rotate(angle);l.scale(rx,ry)
  const g=l.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'#000');g.addColorStop(.54,'#000b');g.addColorStop(1,'#0000')
  l.globalAlpha=intensity; l.fillStyle=g;l.fillRect(-1,-1,2,2);l.restore()
 }
 for(const d of [-1,1]){
  light(p.x+d*W*.19,p.y-H*.22,W*.4,H*.23,-d*.43, power)
  light(p.x+d*W*.15,p.y+H*.21,W*.34,H*.35,d*.16,power*.92)
 }
 light(p.x,p.y,W*.18,H*.26,0,.87*power)
 // The battery and pause button remain readable up to the last instant.
 light(W*.715,H*.075,W*.42,H*.17,0,.74)
 l.globalCompositeOperation='source-over';l.globalAlpha=1
}
