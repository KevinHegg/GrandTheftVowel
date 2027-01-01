// The transformed letter centers double as touch targets on the painted scenery.
// Reuse the same entry for each physical bulb as the camera passes a sign.
const lettering=new Map(),letterMetrics=new Map()
let paintFrame=0
function streetText(key,name,x,y,size,color,font='Heavy',vertical=false){
 c.save()
 c.textBaseline='middle';c.textAlign='center'
 const m=c.getTransform(),sx=W/canvas.width,sy=H/canvas.height
 // Lay out a label once. Motion only changes its origin and scale.
 const keyName=font+':'+name
 let metrics=letterMetrics.get(keyName)
 if(!metrics){
  c.font='100px '+font
  const widths=[...name].map(l=>c.measureText(l).width/100)
  metrics={widths,total:widths.reduce((sum,w)=>sum+w,0)}
  letterMetrics.set(keyName,metrics)
 }
 c.font=size+'px '+font
 const unit=size*Math.hypot(m.a*sx,m.b*sy),h=size*Math.hypot(m.c*sx,m.d*sy)
 let left=x-metrics.total*size/2
 for(let i=0;i<name.length;i++){
  const width=metrics.widths[i]
  const dx=vertical?x:left+width*size/2,dy=vertical?y+i*size:y
  left+=width*size
  const id=key+'-'+i
  let t=lettering.get(id)
  if(name[i]===' ')continue
  if(!t||t.char!==name[i]){
   t={painted:true,char:name[i],type:'letter',z:9,x:0,v:0,vx:0,hit:false}
   lettering.set(id,t)
  }
  t.frame=paintFrame
  const p=t.point??={}
  p.x=(m.a*dx+m.c*dy+m.e)*sx;p.y=(m.b*dx+m.d*dy+m.f)*sy
  p.r=max(3,h*.52);p.width=width*unit;p.height=p.s=h
  c.fillStyle=t.hit?'#27123688':color;c.fillText(name[i],dx,dy)
 }
 c.restore()
}
function signUnderFinger(a){
 let match,dist=Infinity
 for(const t of lettering.values()){
  if(t.frame!==paintFrame||!visible(t)||shots.some(s=>s.t===t))continue
  const p=t.point
  if(abs(a.x-p.x)>max(11/scale,p.width*.7)||abs(a.y-p.y)>max(13/scale,p.height*.77))continue
  const d=Math.hypot(a.x-p.x,a.y-p.y)/clamp(p.height,8,26)
  if(d<=dist){match=t;dist=d}
 }
 return match
}

// Physical JUMP bulbs stay with the player from the gantry through the flight.
function jumpPos(t){
 const approach=clamp(1-(FINISH-distance)/60,0,1)
 const pitch=min(H*.105,W*.056,(30+10*approach)/scale)
 const y=H*(.25-.058*approach)
 return {x:W/2+(t.slot-1.5)*pitch,y,r:pitch*.47,pitch,s:pitch}
}
function drawJump(){
 const {y,pitch}=jumpPos(jumpLetters[0])
 c.save();c.translate(W/2,y);c.scale(pitch/36,pitch/36)
 if(stage==='bridge'){
  for(const d of [-1,1]){
   box(58*d-2,-51,4,35,'#35182e');box(58*d-1,-51,1,35,'#ef8652')
  }
 }
 box(-80,-23,160,49,'#1d1231');box(-78,-21,156,44,'#ff8055')
 box(-76,-19,152,40,'#371634')
 for(let j=0;j<19;j++)for(const dy of [-20,22])disk(j*8-72,dy,1.6,'#fff5ac')
 for(const l of jumpLetters){
  const x=(l.slot-1.5)*36
  box(x-16,-16,32,34,l.hit?'#170e25':'#ffac34')
  box(x-16,-16,32,31,l.hit?'#231634':'#ffe477')
  txt(l.char,x-1,-1,25,l.hit?'#6e4755':'#291632')
  if(!l.hit)txt(POINTS[l.char],x+11,10,10,'#411c32','Bar')
 }
 c.restore()
}
const cleared={word:null,bin:null}
function clearTray(which){
 if(drag||portrait||state==='end'||$('modal').open)return
 const row=which==='word'?chosen:rack,save=cleared[which]
 if(row.some(Boolean)){
  const tiles=row.slice(),air=launched()
  row.fill(null)
  const points=tiles.filter(Boolean).reduce((sum,t)=>sum+worth(t),0)
  const added=max(0,min(points,air?5-extra:CAP-remaining))
  remaining+=added
  if(air)extra+=added
  cleared[which]={tiles,added,air,until:performance.now()+2400}
  toast(added?'+'+Number(added.toFixed(1))+(air?' SEC':' FUEL'):!points?'BLANKS CLEARED':air?'TIME BONUS USED':'TANK FULL',950)
  sound(480,180,.11)
 }else if(save&&performance.now()<save.until){
  if(save.air!==launched()||remaining<=save.added)return
  remaining-=save.added
  if(save.air)extra-=save.added
  row.splice(0,row.length,...save.tiles);cleared[which]=null
  toast('CLEAR UNDONE',700)
  sound(240,580,.12)
 }else return
 start();focusWord();showRack();hud()
}
function clearLabel(which,row){
 const b=$(which==='word'?'clearWord':'clearBin')
 const occupied=row.some(Boolean)
 if(occupied)cleared[which]=null
 const undo=cleared[which]!==null
 b.disabled=!undo&&!occupied
 b.classList.toggle('undo',undo)
 b.setAttribute('aria-label',(undo?'Undo clear ':'Clear ')+(which==='word'?'word row':'letter bin'))
 $(which+'Action').textContent=undo?'UNDO':'CLEAR'
}
function expireUndo(now){
 for(const which of ['word','bin'])if(cleared[which]&&(now>=cleared[which].until||remaining<=cleared[which].added)){
  cleared[which]=null;clearLabel(which,which==='word'?chosen:rack)
 }
}
$('clearWord').onclick=()=>clearTray('word')
$('clearBin').onclick=()=>clearTray('bin')
