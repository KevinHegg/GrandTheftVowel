'use strict';
const teal=['#19c6ca','#92fff0','#087891'],paints=[['#fa3860','#ff9978','#af1c51'],['#ffb027','#fff580','#d35a23'],['#a165fc','#f091ff','#65329d']]
const car={},held=new Map(),keyset=new Set(),pool='AAABCCDDEEEFGHHIIJKLLMNNNOOPQRRRSSTTTUUVWXYZ**'
let nextCross,nextShop,booms=[],state,remaining,distance,clock=0,carTime,score,best=0,log,rack,chosen,deck,targets,shots,fx,streak,aim,aiming,turret,kick,serial,spawn,ammo,cool,reload,shake,flash,messageUntil=0
try{best=Number(localStorage.getItem('gtv-best-v1'))||0}catch{}
const paces=[['Scenic',.32],['Cruise',.5],['Fast',1]]
const [scenicName,scenicPace]=paces[0]
let pace=scenicPace
try{const saved=Number(localStorage.getItem('gtv-road-pace'));if(paces.some(p=>p[1]===saved))pace=saved}catch{}
// Slow road time, fuel use and ambient animation while the player works on tiles.
// Pointer tracking, steering and the cannon stay responsive.
const SPELL_SECONDS=4, SPELL_RATE=.25
let spelling=0,motion=1,signHold=0
function worldRate(){return pace*motion}
function steadySign(t){
 focusWord()
 // Keep small adjacent letters under the same fingertips during a quick sequence.
 if(!drive&&stage==='road'&&(t.shop||t.painted||t.cart))signHold=.92
}
function focusWord(){
 spelling=SPELL_SECONDS
 $('focusMode').hidden=false
 $('focusBar').style.transform='scaleX(1)'
}
function exitWord(){
 signHold=0;spelling=0
 $('focusMode').hidden=true
}
function advancePace(dt){
 signHold=max(0,signHold-dt)
 if(spelling>0&&!drag){
  spelling=max(0,spelling-dt)
  if(!spelling)exitWord()
 }
 const target=signHold>0 ? .16 : spelling ? SPELL_RATE : 1
 motion+=(target-motion)*(1-Math.exp(-dt*(spelling?19:8)))
 if(abs(motion-target)<.0001)motion=target
}

function toast(t,ms=1400){$('message').textContent=t;messageUntil=performance.now()+ms}
function target(x,z,type,char,y,id=++serial){
 return {id,x,z,type,char,y,hit:false,v:type=='car'?6.5+rnd(id)*2.7:type=='runner'?2.6:0,paint:paints[id%3],bob:0,vx:0}
}
// Randomize each district once per run. Never change a sign while it is in view.
const openers='BAT SUN LIP RUG NET JET CAT DOG MIX BOX PIG RUN FOX VAN WIN SKY BUS HAT LOG GEM FAN FUN JAM RED CUP TOP BUG MAP'.split(' ')
let opening,shops,facadeNames,streetOffset,nextBike,bikeSide,rareLetters
// Keep daily draws independent of the player’s bin, speed and collection order.
let dailyDay='',routeRandom=Math.random,dailyDecks,freePace=pace,drops=[]
function seeded(day,stream){
 // Mix the calendar date before the first draw so adjacent days vary too.
 let n=Number(day.replaceAll('-',''))+stream*100000000
 for(let i=0;i<6;i++)n=(Math.imul(1664525,n)+1013904223)>>>0
 return ()=>{
  n=(Math.imul(1664525,n)+1013904223)>>>0
  return n/4294967296
 }
}
function randomItem(items){return items[Math.floor(routeRandom()*items.length)]}
function shuffled(items){
 const result=[...items]
 for(let n=result.length-1;n>0;n--){
  const j=Math.floor(routeRandom()*(n+1))
  ;[result[n],result[j]]=[result[j],result[n]]
 }
 return result
}
function cityMix(){
 opening=randomItem(dailyDay?openers:openers.filter(w=>w!==opening))
 shops=shuffled(['PIZZA','SURF','TAXI','DRUMS','VINYL','MOTEL','DISCO','TACOS','CRAFT','ARCADE','HOT DOGS','SKATE','BOWL','CAFE','COMICS'])
 shops.splice(1,0,'JAZZ CLUB')
 facadeNames=shuffled(['ARCADE','MOTEL','PIZZA','CLUB','DINER','TURBO','HOTEL','DISCO','TACOS'])
 streetOffset=Math.floor(routeRandom()*9)
 nextBike=32;bikeSide=randomItem([-1,1]);rareLetters=shuffled('QJZXK')
}
function reset(day=dailyDay){
 acc=0;previous=performance.now()
 if(!dailyDay)freePace=pace
 dailyDay=day
 runTeam=day?crewStore.active:null
 pace=day ? scenicPace : freePace
 routeRandom=day?seeded(day,0):Math.random
 dailyDecks=day?[1,2,3].map(i=>({draw:seeded(day,i),bag:[]})):null
 drops=[]
 $('crewMode').textContent=day?'DAILY':'CREWS'
 $('crewOpen').classList.toggle('daily',!!day)
 resetHarbor()
 lettering.clear();cleared.bin=cleared.word=null
 $('shade').hidden=true;$('modal').classList.remove('results','lightsOut')
 exitWord();motion=1;state='ready';remaining=CAP;bombReady=true;distance=0;carTime=0;score=0;log=[];clock=0
 Object.assign(car,{x:0,vx:0,speed:0,lean:0,steer:0})
 rack=Array(BIN).fill(null);chosen=Array(WORD).fill(null);deck=[];serial=0;spawn=29
 cityMix()
 const [a,b,d]=shuffled(opening)
 targets=[target(-2.45,3.6,'car',a,2.55,0),target(6.3,8,'sign',b,4.45),crossing(0,11.1,d),target(-6.3,16,'sign',randomItem([...'NRSTLEACD*'].filter(ch=>!opening.includes(ch))),6.55)]
 targets[2].x=2.85
 nextCross=1;nextShop=0
 streetLife()
 booms=[];shots=[];fx=[];streak=[];aim=aiming=null;turret=kick=cool=shake=flash=0;ammo=6;reload=0
 clearInput();toast('',0);showRack();hud();$('hint').textContent='DRAG TO STEER\nTAP TO FIRE'
}
function start(){if(state==='ready'){if(dailyDay&&dailyDay!==easternDay())reset(easternDay());state='run';$('hint').textContent=''}unlock()}
const CAP=60, LOW_FUEL=12, BIN=6, WORD=9
let drag=null,drive=null,bombReady=true,portrait=false,storedDialog=false,cardIndex=0
const narrow=window.matchMedia('(orientation: portrait)')
function hud(){
 const level=Math.ceil(remaining)
 $('fuel').textContent=level
 $('gas').style.width=min(100,100*remaining/(launched()?FLIGHT+DIVE:CAP))+'%'
 $('fuel').parentElement.classList.toggle('timer',launched())
 $('fuel').parentElement.classList.toggle('battery',stage==='dive')
 $('fuel').parentElement.classList.toggle('low',level<=(launched()?4:LOW_FUEL))
 $('score').textContent=String(score).padStart(4,'0')
 $('bomb').classList.toggle('spent',!bombReady)
 $('bomb').setAttribute('aria-label',bombReady?'Bomb, collect up to three letters':'Bomb empty, bank a word to reload')
 if($('ammo').dataset.count!=ammo){$('ammo').dataset.count=ammo;$('ammo').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<ammo?'':'empty')+'"></i>').join('')}
}
// Match only the letters at their current positions. A star never gets a permanent assignment.
const byLength=Array.from({length:WORD+1},()=>[])
for(const entry of words)if(entry.length<=WORD)byLength[entry.length].push(entry)
let previousPattern=null,previousMatch=''
function resolve(pattern){
 if(pattern.length<3||pattern.length>WORD)return ''
 if(!pattern.includes('*'))return words.has(pattern)?pattern:''
 if(previousPattern===pattern)return previousMatch
 previousPattern=pattern;previousMatch=''
 candidates:for(const entry of byLength[pattern.length]){
  for(let i=0;i<pattern.length;i++){
   if(pattern[i]!=='*'&&pattern[i]!==entry[i])continue candidates
  }
  previousMatch=entry;break
 }
 return previousMatch
}
function worth(t){return POINTS[t.ch]*(t.double?2:1)}
const lengthBonus=[0,0,0,0,0,0,2,3,5,8]
// Each occupied run is a single candidate. Gaps belong to the player.
function nextWord(){
 return firstWord(chosen)||firstWord(rack)
}
function firstWord(row){
 let i=0
 while(i<row.length){
  if(!row[i]){i++;continue}
  const first=i
  let pattern='',pts=0
  while(i<row.length&&row[i]){
   const tile=row[i++]
   pattern+=tile.ch;pts+=worth(tile)
  }
  const word=resolve(pattern)
  if(word)return {row,first,end:i,word,pts:pts+lengthBonus[pattern.length]}
 }
 return null
}
function fillRow(el,tiles,active){
 el.replaceChildren()
 for(let i=0;i<tiles.length;i++){
  let t=tiles[i],b=document.createElement(t?'button':'div')
  b.className='tile'+(!t?' blank':(t.ch==='*'?' wild':'')+(t.double?' stolen':''))
  if(t){
   const ready=active?.row===tiles&&i>=active.first&&i<active.end
   if(ready)b.classList.add('bankable')
   b.innerHTML=t.ch.replace('*','★')+'<small>'+worth(t)+'</small>'
   b.setAttribute('aria-label',(t.ch==='*'?'Wildcard':t.ch)+' worth '+worth(t)+', slot '+(i+1)+(ready?', bank '+active.word:'')+(tiles===rack?', move to word':', return to bin'))
   b.onpointerdown=e=>dragTile(e,t,b,tiles,el)
   b.onclick=e=>{if(!e.detail)pick(t)}
  }
  el.append(b)
 }
}
const slides=new Set()
function finishSlides(){
 for(const anim of slides)anim.finishSlide()
}
function freeSlots(){return rack.filter(t=>t===null).length}
function showRack(){
 finishSlides()
 $('console').classList.remove('burn')
 clearLabel('word',chosen);clearLabel('bin',rack)
 const active=nextWord()
 fillRow($('builder'),chosen,active);fillRow($('rack'),rack,active)
 const count=BIN-freeSlots()
 $('capacity').textContent='BIN '+count+'/'+BIN
 $('capacity').classList.toggle('full',count===BIN)
 $('tip').textContent=active?.row===rack?'BANK FROM BIN':count===BIN?'BIN FULL\nMOVE OR FLICK':count?'TAP TO MOVE\n'+(launched()?(extra>=5?'FLICK TO DROP':'FLICK FOR TIME'):'FLICK FOR FUEL'):launched()?'TAP A LETTER':'SHOOT OR RAM\nA LETTER'
 const match=active?.word||'',bank=$('bank')
 bank.disabled=!match
 bank.classList.toggle('long',match.length>7)
 bank.classList.toggle('ready',!!match)
 bank.innerHTML=match?'<span>BANK <b>+'+active.pts+'</b></span><small>'+match+'</small>':'BANK'
 bank.setAttribute('aria-label',match?'Bank '+match+' for '+active.pts+' points from '+(active.row===rack?'bin':'word row'):'Bank unavailable')
}
// Keep the visual transition separate from the logical move. A second tap can
// follow immediately and cancels any remaining animation cleanly.
function takePositions(){
 const positions=new Map()
 for(const [row,tiles] of [[$('rack'),rack],[$('builder'),chosen]]){
  tiles.forEach((t,i)=>{
   if(!t)return
   const b=row.children[i]
   if(b?.animate)positions.set(t,b.getBoundingClientRect())
  })
 }
 return positions
}
function showMove(before){
 showRack()
 if(!before.size||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(const [row,tiles] of [[$('rack'),rack],[$('builder'),chosen]]){
  tiles.forEach((t,i)=>{
   if(!t)return
   const old=before.get(t)
   if(!old)return
   const b=row.children[i],now=b.getBoundingClientRect()
   const dx=old.left-now.left,dy=old.top-now.top
   if(Math.hypot(dx,dy)<2)return
   // Animate a non-interactive copy so rapid taps always hit the new slot.
   const copy=b.cloneNode(true)
   copy.setAttribute('aria-hidden','true');copy.tabIndex=-1
   Object.assign(copy.style,{position:'fixed',pointerEvents:'none',left:now.left+'px',top:now.top+'px',zIndex:dy?12:11})
   document.body.append(copy)
   b.style.opacity='0'
   const anim=copy.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],
                            {duration:122,easing:'cubic-bezier(.18,.75,.35,1)'})
   anim.onfinish=anim.oncancel=anim.finishSlide=()=>{
    b.style.opacity='';copy.remove();slides.delete(anim)
   }
   slides.add(anim)
  })
 }
}
function fuelRoom(t){
 return max(0,min(worth(t),launched()?5-extra:CAP-remaining))
}
function fuelTile(t,tiles,b){
 const added=fuelRoom(t),before=takePositions()
 if(b?.animate&&added>0&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const token=b.cloneNode(true),origin=b.getBoundingClientRect(),tank=$('gas').parentElement.getBoundingClientRect()
  token.classList.remove('dragging')
  token.setAttribute('aria-hidden','true');token.tabIndex=-1
  Object.assign(token.style,{position:'fixed',pointerEvents:'none',left:origin.left+'px',top:origin.top+'px',transform:'none',zIndex:13})
  $('scene').append(token)
  const dx=tank.left+tank.width/2-origin.left-origin.width/2
  const dy=tank.top+tank.height/2-origin.top-origin.height/2
  const move=token.animate([{transform:'scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.24)',opacity:.4}],{duration:190,easing:'ease-out'})
  move.onfinish=move.oncancel=()=>token.remove()
 }
 if(launched())extra+=added
 remaining+=added
 tiles[tiles.indexOf(t)]=null
 toast(added>0?'+'+Number(added.toFixed(1))+(launched()?' SEC':' FUEL'):worth(t)?(launched()?'TIME BONUS USED':'TANK FULL'):'BLANK DISCARDED',950)
 if(!chosen.some(Boolean))exitWord()
 sound(190,720,.19);hud();showMove(before)
}
function rowFor(tiles){return tiles===rack?$('rack'):$('builder')}
function dragTile(e,t,b,tiles,el){
 if(drag||portrait||state==='end')return
 finishSlides()
 e.preventDefault();unlock()
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,b,t,tiles}
 b.setPointerCapture(e.pointerId)
 if(state==='run')focusWord()
 const bin=tiles===rack,other=bin?chosen:rack,dst=rowFor(other)
 const from=el.getBoundingClientRect(),to=dst.getBoundingClientRect()
 const upper=bin?to:from,lower=bin?from:to
 const mid=(upper.bottom+lower.top)/2,center=(from.top+from.bottom)/2
 const slop=clamp((from.bottom-from.top)*.45,17,20),pitch=from.width/el.children.length
 const origin=tiles.indexOf(t)
 let highlighted,preview=''
 function action(ev){
  const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y,x=ev.clientX,y=ev.clientY
  // A touch near a tile's edge must not turn a slight slip into a reorder.
  if(Math.hypot(dx,dy)<=slop)return {kind:drag.moved?'cancel':'tap'}
  const outward=bin?dy:-dy
  const cross=outward < -slop&&(bin?min(y,center+dy)<mid:max(y,center+dy)>mid)
  // Use the displaced tile centre as well as the fingertip, so a low grip
  // doesn't require dragging into the system gesture area below the bin.
  const offTop=min(y,center+dy)<upper.top-2
  const offBottom=max(y,center+dy)>lower.bottom+2
  // A release inside the other tray always wins over the offset tile centre.
  const overRow=cross&&y>=to.top&&y<=to.bottom
  const vertical=!overRow&&abs(dy)>slop+3&&(dy<0?offTop:offBottom)
  const side=abs(dx)>.7*pitch&&(x<upper.left-10||x>upper.right+10)
  if(vertical||side)return {kind:'fuel'}
  if(cross){
   if(x<upper.left-10||x>upper.right+10)return {kind:'cancel'}
   // A downward swipe from the right end of WORD can land over Bank.
   // Return to the first gap instead of swapping with the last BIN tile.
   const index=x>to.right+10?other.indexOf(null):clamp(Math.floor((x-to.left)*other.length/to.width),0,other.length-1)
   if(index<0)return {kind:'full'}
   return {kind:'transfer',row:dst,index}
  }
  const index=clamp(origin+round(dx/pitch),0,tiles.length-1)
  if(index===origin||outward>abs(dx))return {kind:'cancel'}
  return {kind:'sort',row:el,index}
 }
 b.onpointermove=ev=>{
  if(drag?.id!==ev.pointerId)return
  const {kind,row,index}=action(ev)
  if(kind==='tap')return
  if(!drag.moved){
   drag.moved=true
   b.classList.add('dragging')
  }
  const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y
  b.style.transform='translate3d('+dx+'px,'+dy+'px,0)'
  // The tile tracks every event. Repaint hints only on a change of destination.
  const key=kind+index
  if(key===preview)return
  preview=key
  const fuel=kind==='fuel',amount=Number(fuelRoom(t).toFixed(1))
  const label=amount?'RELEASE FOR +'+amount+(launched()?' SEC':' FUEL'):'RELEASE TO DROP'
  const swap=row&&(row===el?tiles:other)[index]
  const hint={fuel:label,transfer:swap?'SWAP TILES':bin?'ADD TO WORD':'RETURN TO BIN',sort:swap?'SWAP TILES':'MOVE TILE',full:'ROW FULL',cancel:'CANCEL'}
  $('tip').textContent=hint[kind]
  b.style.outline=fuel?'3px solid #62ffb4':kind==='full'?'3px solid #ff817d':'none'
  highlighted?.classList.remove('drop')
  highlighted=row?.children[index]
  highlighted?.classList.add('drop')
  $('console').dataset.flick=label
  $('console').classList.toggle('burn',fuel)
  if(fuel)sound(530,720,.07,.028)
 }
 b.onpointercancel=b.onlostpointercapture=ev=>{if(drag?.id===ev.pointerId){drag=null;showRack()}}
 b.onpointerup=ev=>{
  if(drag?.id!==ev.pointerId)return
  const {kind,index}=action(ev)
  drag=null
  if(kind==='fuel'){start();fuelTile(t,tiles,b)}
  else if(kind==='sort'){
   const before=takePositions()
   tiles[origin]=tiles[index];tiles[index]=t
   if(chosen.some(Boolean)){start();focusWord()}
   sound(240,320,.08);showMove(before)
  }else if(kind==='tap'||kind==='transfer')pick(t,index)
  else{
   if(kind==='full')toast('BIN FULL · FLICK A TILE')
   showRack()
  }
 }
}
function pick(t,index){
 if(!t||portrait||drag||state==='end')return
 const bin=rack.includes(t),from=bin?rack:chosen,to=bin?chosen:rack
 const origin=from.indexOf(t)
 if(origin<0)return
 // A tap fills the leftmost gap. Only a targeted drag can swap tiles.
 const dest=index??to.indexOf(null)
 if(dest<0||dest>=to.length){
  toast(bin?'WORD FULL · BANK OR FLICK':'BIN FULL · FLICK A TILE');showRack();return
 }
 const before=takePositions()
 start()
 from[origin]=to[dest];to[dest]=t
 if(chosen.some(Boolean))focusWord()
 else exitWord()
 sound(300,440,.11);showMove(before)
}
$('bank').onclick=()=>{
 if(state==='end'||portrait||drag)return
 const active=nextWord()
 if(!active)return
 const {row,first,end,word,pts}=active
 exitWord();start()
 score+=pts;log.push({word,pts});toast(word+'  +'+pts+' PTS'+(!bombReady?' · BOMB READY':''))
 row.fill(null,first,end)
 bombReady=true;sound(410,1320,.32,.08);showRack();hud()
}
$('bomb').onclick=()=>{
 if(portrait||drag||state==='end')return
 if(!bombReady){toast('BANK A WORD TO RELOAD');return}
 const room=freeSlots()
 if(!room){toast('BIN FULL · MOVE OR FLICK A TILE');return}
 let victims=targets.filter(visible).sort((a,b)=>a.z-b.z).slice(0,min(3,room))
 if(!victims.length){toast('NO TARGETS IN RANGE');return}
 start();exitWord();bombReady=false
 for(let t of victims)collect(t)
 shake=1.35;flash=.88;hud();toast('BOMB · '+victims.length+(victims.length===1?' LETTER':' LETTERS'),850)
}
function openModal(html){
 clearInput();$('modal').innerHTML=html;$('modal').showModal();updateAudio()
}
function closeModal(){$('modal').close();previous=performance.now();acc=0}
function pause(){
 if($('modal').open||$('crews').open||state==='end')return
 const speedButtons=dailyDay?'<strong>Daily Heist · '+scenicName+'</strong>':paces.map(([name,rate])=>'<button aria-pressed="'+(rate===pace)+'">'+name+'</button>').join('')
 openModal(`<section class="pausePanel">
  <div class="pauseTop">
   <h2>${state==='ready'?'How to play':'Paused'}</h2>
   <div class="speeds" role="group" aria-label="Driving speed">${speedButtons}</div>
  </div>
  <dl>
   <dt>Drive</dt><dd>Drag to steer. Pull down to brake.</dd>
   <dt>Shoot</dt><dd>Tap targets or catch falling letters.</dd>
   <dt>Spell</dt><dd>Tap to switch rows. Drag to swap tiles.</dd>
   <dt>Bank</dt><dd>Score the highlighted word in either row.</dd>
   <dt>Fuel</dt><dd>Flick a tile out or clear a row.</dd>
   <dt>Jump</dt><dd>Grab letters and bank before lights out.</dd>
  </dl>
  <div class="actions">
   <button class="cta" id="resume">${state==='ready'?'DRIVE':'RESUME'}</button>
   <button id="retry" class="alt">Restart run</button>
  </div>
 </section>`)
 const controls=document.querySelectorAll('.speeds button')
 controls.forEach((button,i)=>button.onclick=()=>{
  pace=paces[i][1]
  try{localStorage.setItem('gtv-road-pace',String(pace))}catch{}
  controls.forEach((item,n)=>item.setAttribute('aria-pressed',String(i===n)))
 })
 $('resume').onclick=()=>{closeModal();start()};$('retry').onclick=()=>{closeModal();reset()}
}
$('pause').onclick=pause
$('modal').oncancel=e=>{e.preventDefault();if(state!=='end')closeModal()}
document.onvisibilitychange=()=>{if(document.hidden&&state==='run'&&!portrait)pause();updateAudio()}
function finish(){
 exitWord();state='end';remaining=0;hud();best=max(best,score);try{localStorage.setItem('gtv-best-v1',best)}catch{}
 if(stage==='dive')$('shade').hidden=false
 showResults()
 if(dailyDay)postDaily(dailyDay,score)
}
// A shop sign is one panel with a separate, persistent socket for each bulb.
function streetLife(){
 while(24+nextShop*32<BRIDGE-12&&24+nextShop*32-distance<38){
  const i=nextShop++,side=i%2?-1:1,z=24+i*32-distance
  const shop={name:shops[i%shops.length],side,letters:[],theme:i%3}
  for(const [slot,ch] of [...shop.name].entries()){
   if(ch===' ')continue
   const t=target(side*10,z,'marquee',ch,8,100000+i*10+shop.letters.length)
   t.shop=shop;t.slot=slot
   shop.letters.push(t);targets.push(t)
  }
 }
 while(11.1+nextCross*40<BRIDGE-8&&11.1+nextCross*40-distance<38){
  const n=nextCross++
  const z=11.1+n*40-distance
  if(n%4===2){
   const cart=[0,1].map(slot=>{
    const t=crossing(n,z,drawLetter(1))
    t.type='cart';t.slot=slot;t.startZ=22;t.cross=n===2?4.7:-4.7
    t.x=-Math.sign(t.cross)*6.45
    return t
   })
   for(const t of cart)t.cart=cart
   targets.push(...cart)
  }else targets.push(crossing(n,z,drawLetter(1)))
  if(n%2===1){
   const skater=crossing(n,z+3.6,drawLetter(1))
   skater.x*=-1;skater.cross=-Math.sign(skater.x)*5.9
   skater.startZ=23;skater.type='skater'
   targets.push(skater)
  }
 }
}
function crossing(n,z,ch){
 const side=[1,-1,-1,1][n%4],bird=n%2===0
 const t=target(side*6.18,z,bird?'chicken':'runner',ch,1.55,50000+n)
 t.v=0;t.cross=-side*(bird?4.9:3.65);t.startZ=[24,31,15,19,30,35][n%6]
 t.step=0
 return t
}
function targetPos(t){
 if(t.jump)return jumpPos(t)
 if(t.painted)return t.point
 if(t.float)return floatPos(t)
 if(t.shop)return socket(t)
 if(t.cart){
  const p=proj(t.x,t.z),u=clamp(p.s/18,1.34,2.45)
  return {x:p.x+(t.slot?13:-13)*u,y:p.y-(34+sin(t.step)*.72)*u,r:12.5*u,u,s:p.s}
 }
 if(t.type==='bike'){
  const p=proj(t.x,t.z),u=clamp(p.s/19,1.18,2.3)
  return {x:p.x+t.lean*u*34,y:p.y-34*u,r:13*u,u,s:p.s}
 }
 let p=proj(t.x,t.z,t.y+t.bob)
 const base=min(22/scale,29)
 p.r=clamp(p.s*1.25,base,H*.103)
 if(t.cross){
  const foot=proj(t.x,t.z)
  p.body=max(p.s,p.r*(t.type==='chicken'?1.25:.95))
  p.y=foot.y-(t.type==='chicken'?p.body*1.08:p.body*1.87)-p.r*.92+t.bob*12
 }
 return p
}
function visible(t){
 if(t.jump)return !t.hit&&(stage==='air'||stage==='bridge'&&distance>=FINISH-58)
 if(t.painted)return !t.hit&&t.frame===paintFrame&&t.point.x>0&&t.point.x<W&&t.point.y>0&&t.point.y<H
 if(t.float)return !t.hit&&t.age>=0&&targets.includes(t)&&floatPos(t).y>H*.195
 if(t.hit||t.z<=-3.8||t.z>=(t.shop?32:t.cross?33:37))return false
 let p=targetPos(t)
 return p.x>-p.r*.6&&p.x<W+p.r*.6&&p.y>-p.r*.6&&p.y<H
}
function nearest(a){
 let list=targets.filter(t=>visible(t)&&!shots.some(s=>s.t===t))
 if(!a)return list.sort((u,v)=>u.z-v.z)[0]
 let best,dist=1
 const incidental=signUnderFinger(a)
 for(const t of list){
  const p=targetPos(t)
  let d=Math.hypot(a.x-p.x,a.y-p.y)/max(40/scale,p.r*1.48)
  if(t.shop||t.jump){
   const dx=abs(a.x-p.x),dy=abs(a.y-p.y)
   if(dx>p.pitch*.5||dy>max(22/scale,p.pitch*.76))continue
   d=.46*Math.hypot(dx,dy)/p.pitch
  }else if(t.cart){
   if(abs(a.x-p.x)>p.r*1.08)continue
   d*=.57
  }else if(t.type==='bike'){
   if(abs(a.x-p.x)<p.r*1.2&&abs(a.y-p.y)<p.u*27)d*=.39
  }else if(t.cross||t.type==='car'){
   const foot=proj(t.x,t.z)
   if(a.y>p.y&&a.y<=foot.y+6/scale)d=min(d,.19+abs(a.x-foot.x)/max(p.r*1.65,36/scale))
  }
  if(d<dist){best=t;dist=d}
 }
 // Don't let the invisible aim assist around a car or sign steal a direct letter tap.
 if(incidental&&best){
  const p=targetPos(best)
  if(Math.hypot(p.x-a.x,p.y-a.y)<p.r*.96)return best
 }
 return incidental||best
}
function burst(x,y,color,n=14){
 for(let j=0;j<n;j++){let a=2*pi*rnd(clock+j),v=25+105*rnd(j+clock+1);fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v-38,life:.48,color:j%3?color:'#fffbcb'})}
}
function knockLoose(t){
 if(t.hit)return
 const p=targetPos(t)
 t.hit=true
 const lane=[0,-1,1,-2,2,-3,3].find(n=>!drops.some(d=>d.lane===n))??0
 drops.push({x:p.x/W,y:p.y/H,lane,age:0,ch:t.char,double:t.type==='bike'||'AEIOU'.includes(t.char)})
 burst(p.x,p.y,'#ffdf6d')
}
function dropPos(d){
 const r=clamp(24/scale,22,37),rise=1-(1-min(1,d.age/.32))**3
 const fall=clamp((d.age-.67)/2.28,0,1)
 const x=d.x*W*(1-rise)+(W/2+d.lane*r*2.4)*rise
 const y=d.y*H*(1-rise)+H*.39*rise+H*.28*fall**2
 return {x,y,r}
}
function dropAt(a){
 return drops.find(d=>{
  const p=dropPos(d)
  return max(abs(a.x-p.x),abs(a.y-p.y))<=p.r*1.15
 })
}
// All pickups, including bombs and midair shots, use the same landing slot.
function receiveTile(ch,double,point){
 const slot=rack.indexOf(null)
 if(slot<0){toast('BIN FULL · MOVE OR FLICK A TILE',950);return false}
 rack[slot]={ch,double}
 if(!drag){showRack();fly(point,slot)}
 return true
}
function catchDrop(d){
 const i=drops.indexOf(d)
 if(i<0)return
 if(!receiveTile(d.ch,d.double,dropPos(d)))return
 drops.splice(i,1)
 sound(540,1080,.14)
}
function paintDrops(){
 for(const d of drops){
  const {x,y,r}=dropPos(d)
  c.save();c.translate(x,y);c.scale(r/24,r/24)
  c.globalAlpha=clamp((2.95-d.age)*4,0,1)
  box(-26,-26,52,55,'#180f2e')
  box(-24,-24,48,50,d.double?'#ec6e37':'#15968a')
  box(-24,-24,48,46,d.double?'#ffdf6f':'#86ffe4')
  box(-22,-23,44,2,'#fffbd7')
  txt(d.ch==='*'?'★':d.ch,-3,-3,30,'#251639')
  txt(worth(d),16,14,12,'#251639','Bar')
  if(d.double){box(-16,-35,32,15,'#321539');txt('×2',0,-28,12,'#ffe371')}
  c.restore()
 }
}
function collect(t){
 if(t.hit)return
 const p=targetPos(t)
 if(!receiveTile(t.char,false,p))return
 t.hit=true;burst(p.x,p.y,t.shop?'#50ffec':'#ffb532',t.shop?13:22)
 let origin=proj(t.x,t.z)
 if(!t.painted&&!t.jump&&!t.shop&&!t.float&&(!t.cart||t.cart.every(l=>l.hit)))booms.push({x:p.x,y:t.type==='car'?origin.y-origin.s*.65:p.y,r:max(22,p.r),age:0,type:t.type,paint:t.paint})
 if(t.float||t.painted||t.jump||t.cart){sound(420,1220,.15,.09);shake=max(shake,.16)}
 else{shake=max(shake,.58);sound(128,25,.3,.14,'sawtooth');sound(540,1060,.18,.08)}
}
function fly(p,index){
 let tile=$('rack').children[index],dest=tile.getBoundingClientRect(),clone=tile.cloneNode(true)
 clone.classList.add('flying');clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;$('scene').append(clone)
 let x=p.x*scale,y=p.y*scale,dx=dest.x+dest.width*.5,dy=dest.y+dest.height*.5
 let anim=clone.animate([{transform:'translate('+x+'px,'+y+'px) scale(.5)'},{transform:'translate('+x+'px,'+(y-42)+'px) scale(1.28) rotate(12deg)',offset:.3},{transform:'translate('+dx+'px,'+dy+'px) scale(.76)'}],{duration:430,easing:'ease-in'})
 anim.onfinish=()=>clone.remove()
}
function detonation(b){
 let t=b.age,x=b.x,y=b.y,r=b.r
 c.save();c.translate(x,y)
 if(t<.28){
 let R=r*(.72+3.4*t)
 c.globalAlpha=1-t/.28;c.strokeStyle='#ffeb9a';c.lineWidth=2;c.beginPath();c.arc(0,0,R*1.42,0,pi*2);c.stroke()
 for(let j=0;j<3;j++){
 let a=[];for(let i=0;i<24;i++){let l=R*(i%2===0?1.36:.75)*(1-j*.26);a.push(l*sin(i*pi/12),l*cos(i*pi/12))}
 poly(['#e43340','#ffb223','#fffed4'][j],...a)
 }
 }
 for(let j=0;j<11;j++){
 let a=j*2.4,v=r*(1.6+2*rnd(j)),dx=cos(a)*t*v,dy=(sin(a)-.6)*t*v
 c.globalAlpha=max(0,1-t*1.52)
 disk(dx,dy,r*(.22+.42*t),j%2?'#402a53':'#f87243')
 if(j<6){
 c.save();c.translate(dx*1.65,dy*1.8+3.1*t*t*r);c.rotate(a+8*t)
 if(b.type==='car'&&j<2){disk(0,0,r*.22,'#100d22');disk(0,0,r*.1,'#a8aac7')}
 else box(-r*.2,0,r*.45,r*.17,b.type==='car'?b.paint[j%3]:j%2?'#ff3d80':'#ffe991')
 c.restore()
 }
 }
 if(b.type==='runner'){
 c.globalAlpha=clamp((.76-t)*5,0,1)
 c.translate(3*r*t*(x<W/2?-1:1),r*(-11*t+14*t*t));c.rotate(t*11);runner({x:0,y:r*.8,s:r},t*22)
 }
 c.restore()
}
function muzzle(){if(launched())return harborMuzzle();return proj(car.x,0,landscape?1.8:1.45)}
function shoot(a,lock){
 if(!ammo||state!=='run'||portrait)return
 if(!freeSlots()){toast('BIN FULL · MOVE OR FLICK A TILE',1100);return}
 let t=lock&&(lock.painted||visible(lock))&&!shots.some(s=>s.t===lock)?lock:nearest(a),p=t?targetPos(t):a||{x:W/2,y:horizon},m=muzzle()
 const onSign=t&&(t.shop||t.painted||t.jump||t.cart)
 if(cool>0&&!onSign)return
 if(onSign)steadySign(t)
 let z=t?t.z:18,duration=onSign?.115:clamp(Math.hypot(z+2,t?t.x-car.x:4)/105,.105,.36)
 let launchY=landscape?1.8:1.45
 // Lead current linear motion. The shell inherits the firing vehicle's velocity.
 let x=t&&!onSign?t.x+t.vx*duration*worldRate():car.x*.71+(p.x-W/2)*(8+z)/X-roadX(z)
 let y=4.2-(p.y-horizon)*(8+z)/F
 let vz=z/duration+(t?t.v-car.speed:0)*worldRate()
 let shot={origin:car.x,launch:launchY,x:car.x,y:launchY,z:0,vx:(x-car.x)/duration,vy:(y-launchY)/duration+4.905*duration,vz,duration,elapsed:0,fromSpeed:car.speed,t}
 turret=Math.atan2(p.x-m.x,max(1,m.y-p.y));shots.push(shot);kick=1
 ammo--;reload=.62;cool=.117;hud();sound(740,80,.135,.1,'triangle')
}
function coord(e){let r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
function clearInput(){
 drive=null;held.clear();keyset.clear();aim=aiming=null
 if(drag){drag=null;showRack()}
 for(let b of document.querySelectorAll('.down'))b.classList.remove('down')
}
canvas.onpointerdown=e=>{
 if(portrait||state==='end')return
 e.preventDefault();start();exitWord();canvas.setPointerCapture(e.pointerId)
 const at=coord(e),drop=dropAt(at),lock=drop?null:nearest(at)
 if(lock?.painted||lock?.shop||lock?.jump||lock?.cart)steadySign(lock)
 held.set(e.pointerId,{x:e.clientX,y:e.clientY,lock,drop,base:car.x,target:car.x,brake:0,moved:false})
}
canvas.onpointermove=e=>{
 let hand=held.get(e.pointerId);if(!hand)return
 let dx=e.clientX-hand.x,dy=e.clientY-hand.y
 if(!hand.moved&&Math.hypot(dx,dy)<=(hand.lock||hand.drop?19:14))return
 if(!hand.moved)exitWord()
 hand.moved=true
 if(drive&&drive!==hand)return
 drive=hand
 hand.target=clamp(hand.base+dx*4.7/clamp(innerWidth*.138,70,150),-5.25,5.25)
 hand.brake=clamp((dy-5)/clamp(innerHeight*.22,47,105),0,1)
}
canvas.onpointerup=e=>{
 let hand=held.get(e.pointerId);if(!hand)return
 unlock()
 if(!hand.moved&&hand.drop)catchDrop(hand.drop)
 else if(!hand.moved)shoot(coord({clientX:hand.x,clientY:hand.y}),hand.lock)
 held.delete(e.pointerId);if(drive===hand)drive=null
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(held.get(e.pointerId)===drive)drive=null
 held.delete(e.pointerId)
}
let trigger=$('fire')
trigger.onpointerdown=e=>{
 if(aiming||portrait)return
 e.preventDefault();start();exitWord();trigger.setPointerCapture(e.pointerId)
 aiming={...coord(e),id:e.pointerId};aim=null;trigger.classList.add('down')
}
trigger.onpointermove=e=>{
 if(aiming?.id!==e.pointerId)return
 let p=coord(e)
 if(Math.hypot(p.x-aiming.x,p.y-aiming.y)>4)aim={x:clamp(W/2+(p.x-aiming.x)*W/(p.x>aiming.x?65:180),0,W),y:clamp(horizon+H*.15+(p.y-aiming.y)*H/300,0,H*.87)}
}
trigger.onpointerup=e=>{if(aiming?.id!==e.pointerId)return;unlock();shoot(aim);aim=aiming=null;trigger.classList.remove('down')}
trigger.onpointercancel=trigger.onlostpointercapture=e=>{if(aiming?.id===e.pointerId){aim=aiming=null;trigger.classList.remove('down')}}
window.onkeydown=e=>{
 if(e.repeat||$('modal').open||$('challenge').open||$('crews').open)return
 let k=e.key.toLowerCase()
 if(portrait){if(k==='arrowleft'||k==='arrowright')card(k==='arrowleft'?-1:1);return}
 if(k==='escape'||k==='p')pause()
 if(['a','d','s','arrowdown','arrowleft','arrowright',' '].includes(k)){e.preventDefault();start();exitWord();keyset.add(k);if(k===' ')shoot(null)}
 if(k==='b')$('bomb').click()
 if(k==='enter'){e.preventDefault();$('bank').click()}
 if(k==='backspace')pick(chosen.filter(Boolean).pop())
 if(+k>0&&rack[k-1])pick(rack[k-1])
}
window.onkeyup=e=>keyset.delete(e.key.toLowerCase())
window.onblur=()=>{clearInput();showRack()}
document.oncontextmenu=e=>e.preventDefault()
function drawLetter(stream=0){
 if(dailyDay){
  const source=dailyDecks[stream]
  if(!source.bag.length)source.bag=[...pool]
  return source.bag.splice(Math.floor(source.draw()*source.bag.length),1)[0]
 }
 if(!deck.length)deck=[...pool]
 // If the player is stuck, prefer a vowel already in the draw bag.
 const vowel=ch=>'AEIOU*'.includes(ch)
 const heldTiles=rack.concat(chosen).filter(Boolean)
 const dry=heldTiles.length>=3&&!heldTiles.some(t=>vowel(t.ch))&&
  !targets.some(t=>!t.hit&&vowel(t.char)&&(visible(t)||t.z<45))
 const choices=dry?deck.map((ch,i)=>vowel(ch)?i:-1).filter(i=>i>=0):[]
 const index=choices.length?choices[Math.floor(routeRandom()*choices.length)]:Math.floor(routeRandom()*deck.length)
 return deck.splice(index,1)[0]
}
function populate(){
 streetLife()
 // The courier passes on an outside lane, then eases off so you can catch up.
 if(distance>=nextBike&&nextBike<BRIDGE-42){
  const bike=target(bikeSide*4.25,-3.6,'bike',rareLetters.pop(),1.8,30000+nextBike)
  Object.assign(bike,{side:bikeSide,age:0,lean:0,v:29})
  targets.push(bike);nextBike+=76;bikeSide*=-1
  sound(105,380,.42,.055,'sawtooth')
 }
 while(spawn<distance+54&&spawn<FINISH-12){
 let id=++serial,side=id%4<2?1:-1,type=id%3===0&&spawn<BRIDGE-36?'car':'sign'
 let lane=side*(rnd(id+14)<.52?2.22:3.89)
 targets.push(target(type==='car'?lane:side*6,spawn-distance,type,drawLetter(),type==='sign'?(id%2?3.45:4.8):2.45,id))
 spawn+=11+rnd(id+9)*4
 }
}
// Compact in place, preserving draw order and references to active targets.
function retain(list,keep){
 let write=0
 for(let i=0;i<list.length;i++){
  const item=list[i]
  if(keep(item))list[write++]=item
 }
 if(write!==list.length)list.length=write
}
const liveShot=s=>!s.done,liveParticle=p=>p.life>0
const liveMark=s=>s.z>-3.25,liveDrop=d=>d.age<2.95,liveBoom=b=>b.age<.76
function physics(dt){
 if(state!=='run'||portrait||$('modal').open||$('crews').open)return
 advancePace(dt)
 if(drops.length){for(const d of drops)d.age+=dt*motion;retain(drops,liveDrop)}
 if(!launched()){
  remaining-=dt*motion
  if(remaining<.000001){finish();return}
 }
 cool=max(0,cool-dt);kick=max(0,kick-dt*6);shake=max(0,shake-dt*10);flash=max(0,flash-dt*3)
 if(ammo<6&&(reload-=dt)<=0){ammo++;reload=.34;hud()}
 let steering=Number(keyset.has('d')||keyset.has('arrowright'))-Number(keyset.has('a')||keyset.has('arrowleft'))
 let h=dt,travel=dt*worldRate();carTime+=travel
 const u=car,limit=5.25
 const desired=steering?steering*limit:(drive?.target??0)
 const brake=keyset.has('s')||keyset.has('arrowdown')?1:(drive?.brake||0)
 const goal=(16.2-abs(u.vx)*.18)*(1-.82*brake)
 u.speed+=(goal-u.speed)*(1-Math.exp(-h*(goal<u.speed?6:2.7)))
 // Damped lateral tracking gives direct thumb placement with a softer return spring.
 const rate=drive||steering?12:6
 let force=clamp((desired-u.x)*rate*rate-2*rate*u.vx,-55,55)
 u.vx=clamp(u.vx+force*h,-10,10);u.x+=u.vx*h
 u.lean+=((u.vx/10+force*.007)-u.lean)*(1-Math.exp(-h*9))
 if(abs(u.x)>limit){u.x=Math.sign(u.x)*limit;u.vx*=-.32}
 if(launched()){
  advanceHarbor(dt*motion)
  if(state==='end')return
 }else{
 distance+=u.speed*travel
 // Emit marks by distance, so slow motion never stacks hundreds in one spot.
 if(abs(force)>23&&u.speed>7&&(!streak.length||streak[streak.length-1].z<=-.10)){
  streak.push({x:u.x-.92,z:0},{x:u.x+.92,z:0})
 }
 for(let s of streak)s.z-=travel*u.speed
 if(streak.length)retain(streak,liveMark)
 // Keep active targets in their original order while advancing them.
 let kept=0
 for(let i=0;i<targets.length;i++){
 const t=targets[i]
 if(t.type==='bike'){
  t.age+=travel
  const passing=clamp((t.age-.74)/.73,0,1)
  t.v=29-21*passing*passing*(3-2*passing)
  const lane=t.side*(3.28+.97*cos(min(pi,t.age*1.85)))
  t.vx=(lane-t.x)/max(.00001,travel)
  t.lean=clamp(t.vx*.095,-.2,.2);t.x=lane
 }
 // The gantry stays in screen space until splashdown.
 if(!t.jump)t.z+=(t.v-u.speed)*travel
 if(t.z<=-5||t.z>=75)continue
 if(i!==kept)targets[kept]=t
 kept++
 if(t.jump||t.shop)continue
 if(t.cross){
  if(t.z<t.startZ&&(!t.hit||t.cart)){
   t.vx+=(t.cross-t.vx)*(1-Math.exp(-travel*10))
   t.x+=t.vx*travel;t.step+=abs(t.vx)*travel*(t.type==='chicken'?4.5:2.65)
   if(t.x*Math.sign(t.cross)>7.8)t.hit=true
  }
 }else if(t.type!=='bike'){t.x+=t.vx*h;t.vx*=Math.exp(-2*h)}
 t.bob=.075*sin(carTime*3+t.id)
 let width=t.type==='car'?1.91:t.type==='runner'?1.73:1.62
 if(!t.hit&&!t.crashed&&abs(t.z)<(t.type==='car'?1.45:1.04)&&abs(t.x-u.x)<width){
  let d=Math.sign(t.x-u.x)||Math.sign(t.x)||1
  knockLoose(t);t.crashed=true
  if(t.cart){
   const other=t.cart[1-t.slot]
   knockLoose(other)
  }
  u.vx=-d*(t.type==='car'?3.6:1.8)
  u.speed*=t.type==='car'?.76:.91;shake=.95;sound(125,44,.2,.07,'square')
  const impact=proj(t.x,t.z);burst(impact.x,impact.y,'#ffd644')
 }
 }
 if(targets.length!==kept)targets.length=kept
 populate()
 if(distance>=FINISH)takeOff()
 else if(stage==='road'&&distance>=BRIDGE){
  stage='bridge';targets.push(...jumpLetters);toast('JUMP IN 80 M · MAKE ROOM FOR LETTERS',1650)
 }
 }
 for(let s of shots){
 s.elapsed+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt-4.905*dt*dt;s.vy-=9.81*dt;s.z+=s.vz*dt+(s.fromSpeed-u.speed)*travel
 let t=s.t
 // Correct the lead for braking, a change of time scale and crosswalk motion.
 // The correction grows smoothly to meet the moving letter at impact.
 if(t&&!t.hit&&!t.float){
  const p=targetPos(t),k=clamp(s.elapsed/s.duration,0,1)
  const z=t.z*k,ax=car.x*.71+(p.x-W/2)*(8+t.z)/X-roadX(t.z),ay=4.2-(p.y-horizon)*(8+t.z)/F
  s.x=s.origin+(ax-s.origin)*k;s.z=z
  s.y=s.launch+(ay-s.launch)*k+4.905*s.duration*s.duration*k*(1-k)
 }
 if(s.elapsed+dt*.5>=s.duration){
 if(t&&!t.hit&&t.z>-4.5&&(t.painted||t.jump||targets.includes(t)))collect(t)
 else{let p=proj(s.x,s.z,s.y);burst(p.x,p.y,'#ffe088',5)}
 s.done=true
 }}
 if(shots.length)retain(shots,liveShot)
 if(booms.length){for(const b of booms)b.age+=dt;retain(booms,liveBoom)}
 if(!kick){
  const m=muzzle(),tx=aim?aim.x:W/2,ty=aim?aim.y:horizon
  turret+=(Math.atan2(tx-m.x,max(1,m.y-ty))-turret)*(1-Math.exp(-dt*13))
 }
 for(let p of fx){p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*230;p.life-=dt}
 if(fx.length)retain(fx,liveParticle)
}
const renderList=[],backToFront=(a,b)=>b.z-a.z
function render(){
 paintFrame++
 c.save();if(shake)c.translate(round(2*shake*sin(clock*111)),round(2*shake*cos(clock*97)))
 updateRoute()
 if(launched())paintHarbor()
 else{
 if(stage==='bridge')paintBridge()
 else city()
 for(let s of streak){let a=proj(s.x,s.z),b=proj(s.x,s.z+.15);line(a.x,a.y,b.x,b.y,'#130f24a0',a.s*.17)}
 renderList.length=0
 for(const t of targets){
  if(t.jump||t.z<=-3.8||t.z>=(t.shop?32:t.cross?33:37))continue
  if((t.shop||t.cart) ? t.slot : t.hit)continue
  renderList.push(t)
 }
 renderList.sort(backToFront)
 for(const t of renderList){
  if(t.shop)marquee(t)
  else board(t)
 }
 let player=proj(car.x,0);player.y+=sin(carTime*23)*.5*car.speed/16
 vehicle(player,teal,car.lean,true)
 if(drive?.brake>.12||keyset.has('s')||keyset.has('arrowdown')){
  let r=player.s*(landscape?3.48:2.88)/100
  for(let side of [-1,1]){let x=player.x+side*28*r;disk(x,player.y-17*r,13*r,'#ff24366a');box(x-14*r,player.y-19*r,28*r,4*r,'#ffeff0')}
 }
 }
 if(jumpLetters.some(visible))drawJump()
 for(let b of booms)detonation(b)
 for(let s of shots){
 let p=proj(s.x,s.z,s.y),m=muzzle()
 if(launched()){
  let k=min(1,s.elapsed/s.duration),dest=s.t?targetPos(s.t):p
  p={x:m.x+(dest.x-m.x)*k,y:m.y+(dest.y-m.y)*k-60*k*(1-k)}
 }
 line(m.x,m.y,p.x,p.y,'#ffac4844',1.5)
 line(.3*m.x+.7*p.x,.3*m.y+.7*p.y,p.x,p.y,'#ffb32f',3)
 disk(p.x,p.y,5,'#ff5f2f');disk(p.x,p.y,3,'#fffacb')
 }
 if(kick>.5){let a=muzzle();disk(a.x+sin(turret)*12,a.y-cos(turret)*12,(kick-.5)*14,'#ffbd35');disk(a.x+sin(turret)*12,a.y-cos(turret)*12,(kick-.5)*9,'#fff4b5')}
 if(aim){let t=nearest(aim),a=t?targetPos(t):aim,m=muzzle();c.setLineDash([4,4]);line(m.x,m.y,a.x,a.y,'#fff8cd',1.6);c.setLineDash([]);c.strokeStyle=t?'#52ffcf':'#fffceb';c.lineWidth=2;c.beginPath();c.arc(a.x,a.y,(t?a.r:11)+3,0,2*pi);c.stroke()}
 for(let p of fx)box(p.x,p.y,4*p.life+.8,4*p.life+.8,p.color)
 paintDrops()
 if(flash){c.globalAlpha=flash*.23;box(0,0,W,H,stage==='dive'?'#92faff':'#ff733c')}
 c.restore()
 dimBoard()
}
const cards=[
 ['Steer & brake','Drag to steer, pull down to brake and release to recenter. Open Pause to choose Scenic, Cruise or Fast.'],
 ['Shoot or ram','Tap to shoot. Ram a target to pop its letter into the middle. Tap it as it falls to keep it. Rammed vowels are worth double.'],
 ['Grocery run','Tap each of the two letters in a runaway cart. Ram the basket, then tap either or both falling letters.'],
 ['Catch a bike','Motorcycles carry rare letters. Tap for normal points or steer into the bike to double the value of its tile.'],
 ['Steal the signs','Tap individual letters on shops, food carts and the JUMP sign. Each hit slows time so you can take the next letter.'],
 ['Aim the cannon','Tap the gold button to hit the nearest target. Drag it to aim, then release. Ammo refills automatically.'],
 ['Build a word','Both rows keep their gaps. Pickups fill BIN from the left. Tap to fill the first gap in the other row. Drag to place or swap tiles.'],
 ['Slow motion','Moving tiles slows the road and fuel use to a quarter of your chosen pace. Keep arranging to extend it. Drive or bank to return to speed.'],
 ['Wildcards','★ stands for one letter in its current spot and scores zero. Bank turns green and shows a matching word and its points.'],
 ['Fill your tank','At '+LOW_FUEL+' seconds the gauge pulses, even on mute. Flick a tile out or clear a row for one second per point, up to 60. Undo reverses a clear.'],
 ['Bank your points','Bank checks WORD first, then BIN, from left to right. Leave gaps between words. Tap once per highlighted word. Try shooting JAZZ in order!'],
 ['Drop a bomb','The pink bomb grabs up to three nearby letters. It only fills empty bin spaces. Bank a word to reload.'],
 ['Jump the bridge','Reach 400 m before the tank runs dry. Tap the flying letters. Your score, tiles and slow motion carry over.'],
 ['Fish for letters','Pop bubbles in the headlights. Flick tiles for up to five extra seconds. Bank your words before the battery dies!'],
 ['Daily Heist','Tap Crews to start a crew or open a friend’s invite. Everyone gets the same letters. A new route opens daily. Only your highest score counts.'],
 ['Full screen','Tap the expand icon beside Sound. On iPhone, use Safari’s Share menu, choose Add to Home Screen, then enable Open as Web App.']
]
function card(delta=0){
 cardIndex=(cardIndex+delta+cards.length)%cards.length
 $('number').textContent=(cardIndex+1)+' / '+cards.length
 $('cardName').textContent=cards[cardIndex][0];$('lesson').textContent=cards[cardIndex][1]
 $('dots').innerHTML=cards.map((_,i)=>'<i class="'+(i===cardIndex?'current':'')+'"></i>').join('')
 if(delta)$('card').animate([{opacity:.3,transform:'translateX('+delta*30+'px)'},{opacity:1,transform:'none'}],{duration:180})
}
$('prev').onclick=()=>card(-1);$('next').onclick=()=>card(1)
let swipe=null
$('guide').onpointerdown=e=>{
 if(e.target.closest('button'))return
 swipe={x:e.clientX,id:e.pointerId};$('guide').setPointerCapture(e.pointerId)
}
$('guide').onpointerup=e=>{
 if(swipe?.id!==e.pointerId)return
 let dx=e.clientX-swipe.x;swipe=null;if(abs(dx)>28)card(dx<0?1:-1)
}
$('guide').onpointercancel=()=>{swipe=null}
// A Home Screen launch can resume an old page. Only offer reload before a run.
$('refresh').onclick=()=>{
 if(!portrait||state!=='ready')return
 const url=new URL(location.href)
 url.searchParams.delete('v')
 url.searchParams.set('refresh',Date.now())
 location.replace(url.href)
}
// Keep the same 120 Hz collision clock on every display. Round to the nearest
// tick so small timestamp errors at 60 Hz do not alternate one and three steps.
// Spread catch-up over several frames after a stall instead of one large jump.
const STEP=1/120,MAX_STEPS=6
let previous=performance.now(),acc=0,lastSecond=-1
function advanceFrame(dt){
 if(state!=='run'){clock+=dt;acc=0;return}
 acc=min(acc+dt,.25)
 // On subsequent frames repay at most one extra tick at a time.
 const steps=min(MAX_STEPS,round(dt/STEP)+1,round(acc/STEP))
 for(let i=0;i<steps;i++){
  clock+=STEP*motion
  physics(STEP)
  if(state!=='run'){acc=0;return}
 }
 acc-=steps*STEP
}
function layout(){
 const next=narrow.matches
 if(next!==portrait){clearInput();previous=performance.now();acc=0;toast('',0)}
 portrait=next
 if(portrait&&$('modal').open){storedDialog=true;$('modal').close()}
 $('portrait').hidden=!portrait
 $('game').inert=portrait
 $('game').style.visibility=portrait?'hidden':''
 if(!portrait){
  const tray=$('console'),footer=tray.parentElement
  const gap=$('bomb').getBoundingClientRect().left-(innerWidth+tray.offsetWidth)/2
  const drift=max(0,Math.ceil(15-gap))
  footer.style.setProperty('--drift',drift+'px')
  footer.classList.toggle('tight',tray.getBoundingClientRect().left-parseFloat(getComputedStyle(footer).paddingLeft)<87)
 }
 resize();render()
 if(portrait){
  $('cover').getContext('2d').drawImage($('logo'),0,0,330,140)
  $('mini').getContext('2d').drawImage(canvas,0,0,600,282)
  $('refresh').hidden=state!=='ready'
  $('status').textContent=state==='ready'&&dailyDay?'DAILY HEIST':state==='run'?'GAME PAUSED':state==='end'?(stage==='dive'?'BATTERY EMPTY':'OUT OF FUEL'):'READY TO ROLL'
  $('resumeText').textContent=state==='run'?'Rotate back to resume your run.':state==='end'?'Rotate to see your score.':'Rotate your phone to start playing.'
 }else if(storedDialog&&!$('crews').open){storedDialog=false;$('modal').showModal()}
 updateAudio()
}
function frame(now){
 let dt=clamp((now-previous)/1000,0,.25);previous=now
 if(!document.hidden&&!portrait&&!narrow.matches&&!$('modal').open&&!$('challenge').open&&!$('crews').open&&state!=='end'){
  advanceFrame(dt)
  if(spelling)$('focusBar').style.transform='scaleX('+(spelling/SPELL_SECONDS)+')'
  if(lastSecond!==Math.ceil(remaining)){lastSecond=Math.ceil(remaining);hud()}
  expireUndo(now)
  if(now>messageUntil&&$('message').textContent)$('message').textContent=''
  render()
 }else acc=0
 updateAudio()
 requestAnimationFrame(frame)
}
card();reset();layout();showChallenge();initCrews()
window.addEventListener('resize',layout)
narrow.addEventListener('change',layout)
Promise.all([document.fonts.load('16px Heavy'),document.fonts.load('16px Bar')]).then(()=>{letterMetrics.clear();layout()})
requestAnimationFrame(frame)
