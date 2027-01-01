const fs=require('fs'), assert=require('node:assert/strict')
const page=fs.readFileSync('index.html','utf8')
const version=page.match(/id="version">v([0-9.]+)</)[1]
assert.ok(page.includes('game.js?v='+version+'"'))
const location={href:'https://example.org/GrandTheftVowel/?v=6',replace(url){this.href=url}}
// Exercise pace restoration with the same startup code the browser runs.
const startup=fs.readFileSync('game.js','utf8').split('// Slow road time')[0]
function initialSpeed(saved){
 const localStorage={getItem:key=>key==='gtv-road-pace'?saved:null}
 return eval(startup+'\npace')
}
assert.equal(initialSpeed(null),.32)
assert.equal(initialSpeed('invalid'),.32)
assert.equal(initialSpeed('0.5'),.5)
assert.equal(initialSpeed('1'),1)
let ui={}, navigator={}
assert.match(fs.readFileSync('index.html','utf8'),/<canvas id="shade"/)
function mock(){return {style:{},dataset:{},children:[],parentElement:{classList:{toggle(){}}},setAttribute(){},append(t){this.children.push(t)},replaceChildren(){this.children=[]},classList:{toggle(){},remove(){},names:new Set(),add(name){this.names.add(name)}},getContext(){return {}},showModal(){this.open=true},close(){this.open=false},setPointerCapture(){},getBoundingClientRect(){return{x:0,y:0,left:0,top:0,width:844,height:390}},offsetHeight:42,offsetWidth:47}}
let document={getElementById:id=>ui[id]??=mock(),querySelectorAll:()=>[],createElement:mock},window={matchMedia:()=>({matches:false})},innerWidth=844,innerHeight=390
eval(['words','art','harbor','letters','results','sound','crews','game'].map(n=>fs.readFileSync(''+n+'.js','utf8').split('card();reset();layout()')[0]).join('\n')+`
$('builder').getBoundingClientRect=()=>({left:80,top:10,bottom:52,right:530,width:450})
$('rack').getBoundingClientRect=()=>({left:80,top:60,bottom:102,right:330,width:250})
fly=()=>{};on=false;W=844;H=390;F=245;X=346;horizon=150;scale=1
function run(t){for(let i=0;i<Math.round(120*t);i++)physics(1/120)}
function input(x,y,id=1){return {clientX:x,clientY:y,pointerId:id,preventDefault(){}}}
reset();assert.equal(pace,.32)
pause()
assert.ok($('modal').innerHTML.includes('<button aria-pressed="true">Scenic</button>'))
$('resume').onclick();assert.equal(state,'run')
pause();assert.ok($('modal').innerHTML.includes('RESUME'))
$('retry').onclick();assert.equal(state,'ready');assert.equal(pace,.32)
pace=1
reset(easternDay());assert.equal(pace,.32)
pause();assert.ok($('modal').innerHTML.includes('Daily Heist · Scenic'))
assert.ok(!$('modal').innerHTML.includes('aria-pressed'));closeModal()
reset('');assert.equal(pace,1)
pace=.32
reset('');assert.equal(pace,.32)
portrait=true;$('refresh').onclick()
assert.ok(location.href.startsWith('https://example.org/GrandTheftVowel/?refresh='))
location.href='unchanged';start();$('refresh').onclick()
assert.equal(location.href,'unchanged');portrait=false
function tapDrop(d){
 assert.ok(d)
 const p=dropPos(d),e=input(p.x,p.y,9)
 canvas.onpointerdown(e);canvas.onpointerup(e)
}
const word=()=>nextWord()?.word||'',value=()=>nextWord()?.pts,check=()=>!!nextWord()
function setWord(pattern){
 chosen=[...pattern.padEnd(WORD,'.')].map(ch=>ch==='.'?null:{ch})
 showRack()
}
const slots=()=>chosen.map(t=>t?.ch||'.').join('')
const reserve=(pattern='')=>[...pattern.padEnd(BIN,'.')].map(ch=>ch==='.'?null:{ch})
const binSlots=()=>rack.map(t=>t?.ch||'.').join('')
function withTiles(){reset();rack=reserve('RA');showRack()}
for(let i=0;i<30;i++){
 const last=opening
 reset()
 assert.notEqual(last,opening)
 assert.equal(rack.filter(Boolean).length+chosen.filter(Boolean).length,0)
 assert.ok(words.has(opening))
 assert.equal(targets.slice(0,3).map(t=>t.char).sort().join(''),[...opening].sort().join(''))
}
start();$('bomb').onclick();assert.equal(rack.filter(Boolean).length,3);assert.equal(bombReady,false)
let letters=()=>rack.filter(Boolean).map(t=>t.ch).join('')
assert.equal([...letters()].sort().join(''),[...opening].sort().join(''))
rack=reserve('RAT');showRack()
for(let i=0;i<3;i++)pick(rack[i])
assert.equal(word(),'RAT');assert.equal(check(),true);$('bank').onclick();assert.equal(score,3);assert.ok(bombReady)
run(2);let prev=remaining;portrait=true;run(7);assert.equal(prev,remaining);portrait=false
for(let [type,x] of [['car',2.2],['sign',6],['runner',6.62]]){
 reset();start();targets=[target(x,23,type,'U',1.4)];spawn=nextBike=nextCross=nextShop=500
 canvas.onpointerdown(input(200,150));canvas.onpointermove(input(type==='car'?255:350,150))
 for(let i=0;i<Math.ceil(37/pace)&&!drops.length;i++)run(.1)
 run(.4);assert.equal(rack.filter(Boolean).length,0);tapDrop(drops[0]);assert.equal(rack[0].ch,'U');assert.equal(worth(rack[0]),6);assert.equal(ammo,6)
 canvas.onpointermove(input(350,250));run(1);assert.ok(car.speed<4)
 canvas.onpointerup(input(350,250));run(1.5);assert.ok(Math.abs(car.x)<.05&&car.speed>15.7);assert.equal(shots.length,0)
}
withTiles();start();targets=[];nextCross=nextShop=999;spawn=900;remaining=25
let flick=(b,dy)=>{b.onpointerdown(input(100,80));b.onpointerup(input(100,80+dy))}
flick($('rack').children[0],-100);assert.equal(remaining,26);assert.equal(letters(),'A')
pick(rack[1]);flick($('builder').children[0],60);assert.equal(remaining,27);assert.equal(chosen.filter(Boolean).length,0)
rack=reserve('Z');remaining=58;fuelTile(rack[0],rack);assert.equal(remaining,60)
rack=reserve('R');pick(rack[0]);rack=reserve('ABCDEF');pick(chosen[0]);assert.equal(chosen.filter(Boolean).length,1);assert.equal(letters(),'ABCDEF')
rack[5]=null;pick(chosen[0]);assert.equal(letters(),'ABCDER')
chosen=[...'BUTTERFLY'].map(ch=>({ch}));pick(rack[0]);assert.equal(word(),'BUTTERFLY');assert.equal(letters(),'ABCDER')
let t=target(0,1,'sign','Z',2);collect(t);assert.equal(letters(),'ABCDER');assert.ok(!t.hit)
run(70);assert.equal(state,'end')
$('again').onclick();assert.equal(letters(),'');assert.equal(remaining,60)
assert.equal(words.size,105233)
assert.equal(resolve('C*T'),'CAT')
assert.equal(resolve('EL*PHANT'),'ELEPHANT')
assert.equal(resolve('B*TT*RFLY'),'BUTTERFLY')
assert.equal(resolve('ZZ*ZZZZZZ'),'')
assert.equal(resolve('ZZ*'),'')
assert.equal(resolve('**'),'')
assert.equal(resolve('**********'),'')
reset();rack=reserve('C*T');showRack();assert.equal($('bank').disabled,false);assert.equal(word(),'CAT');assert.equal(value(),4)
pick(rack[0]);pick(rack[1]);assert.ok(!$('modal').open);assert.ok($('bank').disabled)
pick(rack[2]);assert.equal(chosen[1].ch,'*');assert.equal(word(),'CAT');assert.ok(!$('bank').disabled);assert.equal(value(),4)
assert.ok($('bank').innerHTML.includes('CAT'));assert.ok($('bank').innerHTML.includes('+4'))
run(2);assert.ok(motion<.26);assert.ok(remaining>59.4&&remaining<59.6)
$('bank').onclick();assert.equal(score,4);assert.equal(log[0].word,'CAT');assert.ok($('bank').disabled)
run(.8);assert.ok(motion>.995)
withTiles();start();targets=[];nextCross=nextShop=999;spawn=999;pick(rack[0]);run(3.5);pick(rack[1]);run(3.5);assert.equal(motion,.25)
run(1.6);assert.ok(motion>.999)
pick(chosen[0]);run(.3);assert.ok(motion<.26);canvas.onpointerdown(input(30,40));run(1.1);assert.ok(motion>.999)
withTiles();let b=$('rack').children[0];b.onpointerdown(input(102,80));b.onpointerup(input(105,30));assert.equal(chosen[0].ch,'R')
b=$('builder').children[0];b.onpointerdown(input(102,30));b.onpointerup(input(195,80));assert.equal(binSlots(),'.AR...')
for(let raw of ['ELEPHANT','BUTTERFLY','C*T','R*CE','B*TT*RFLY','ZZ*ZZZZZZ']){
 setWord(raw)
 const ok=raw!=='ZZ*ZZZZZZ'
 assert.equal(check(),ok);assert.equal($('bank').disabled,!ok)
 if(ok)assert.equal(value(),chosen.filter(Boolean).reduce((n,t)=>n+POINTS[t.ch],0)+(raw.length===8?5:raw.length===9?8:0))
}
console.log('Passed automatic slow motion, fuel, transfers, wildcard positions, Bank disabled state, dictionary, length bonus.')
for(let rate of [.32,.5,1]){reset();pace=rate;start();targets=[];nextCross=nextShop=999;spawn=2000;run(10);assert.ok(Math.abs(distance-rate*156)<1);assert.ok(Math.abs(remaining-50)<.01);console.log(rate,distance)};console.log('Passed bomb, full bin, full word, bank/reload, portrait freeze, three drag collisions, speed, brake, release, both flicks, fuel cap, end/replay.')

for(const rate of [.32,.5,1]){
 reset();pace=rate;start()
 // Put the same marquee in the camera for the duplicate letter test.
 targets=targets.filter(t=>!t.shop);shops[0]='PIZZA';nextShop=0;streetLife()
 const zz=targets.filter(t=>t.shop&&t.char==='Z')
 assert.equal(zz.length,2)
 for(let z of zz){
  let a=targetPos(z)
  assert.equal(nearest(a),z)
  shoot(a);run(.39);assert.ok(z.hit)
 }
 assert.equal(rack.filter(t=>t?.ch==='Z').length,2)
 assert.equal(targets.filter(t=>t.shop&&!t.hit).length,3)
 reset();start()
 const bird=targets.find(t=>t.type==='chicken'),foot=proj(bird.x,bird.z)
 assert.equal(nearest({...foot,y:foot.y-7}),bird)
 shoot(targetPos(bird));run(.23)
 assert.ok(bird.hit);assert.equal(letters(),bird.char)
 reset();start();run(1.2/rate)
 let pedestrian=targets.find(t=>t.type==='runner')
 assert.ok(pedestrian)
 run(.9/rate)
 assert.ok(pedestrian.x>-6)
 assert.ok(Math.abs(pedestrian.z+distance-51.1)<.0001)
 let a=targetPos(pedestrian)
 assert.equal(nearest(a),pedestrian)
 shoot(a);run(.5)
 assert.ok(pedestrian.hit)
 reset();targets[2].char='O';start();run(1.08/rate);assert.ok(drops.some(t=>t.double&&t.ch==='O'))
 reset();start();run(45)
 assert.ok(targets.length<42)
}
console.log('Passed moving chicken, crossing pedestrian, separate Zs, collision, scrolling and cleanup at every pace.')

assert.equal(BIN,6)
for(const rate of [.32,.5,1]){
 reset();start();pace=rate
 assert.equal($('rack').children.length,6)
 assert.equal($('capacity').textContent,'BIN 0/6')
 let steps=0
 while(stage==='road'&&steps++<100){
  run(1)
  if(remaining<30&&rack.filter(Boolean).length)fuelTile(rack[0],rack)
  if(remaining<25&&rack.filter(Boolean).length<BIN)collect(target(2,2,'sign','Z',2))
 }
 assert.equal(stage,'bridge');assert.ok(distance>=BRIDGE&&distance<FINISH)
 while(stage==='bridge'&&steps++<180){
  run(.25)
  if(remaining<10&&rack.filter(Boolean).length)fuelTile(rack[0],rack)
  if(remaining<10&&rack.filter(Boolean).length<BIN)collect(target(2,2,'sign','Z',2))
 }
 assert.equal(stage,'air')
 assert.equal(targets.filter(t=>t.float).length,10)
 rack=reserve();setWord('');run(1)
 let saved=remaining;portrait=true;run(2);assert.equal(remaining,saved);portrait=false
 const t=targets.filter(t=>t.float)[3];shoot(floatPos(t));run(.3);assert.ok(t.hit)
 assert.equal(rack[0].ch,t.char);pick(rack[0]);run(1);assert.ok(motion<.26)
 exitWord();run(6);assert.equal(stage,'dive')
 run(2);let bubble=targets.find(t=>t.type==='bubble'&&t.age<2&&visible(t))
 assert.ok(bubble);shoot(floatPos(bubble));run(.3);assert.ok(bubble.hit)
 rack=reserve('Z');let old=remaining;fuelTile(rack[0],rack);assert.equal(remaining,old+5)
 rack=reserve('Z');fuelTile(rack[0],rack);assert.equal(remaining,old+5)
 setWord('FISH');$('bank').onclick();assert.ok(score>0)
 run(20);assert.equal(state,'end');assert.equal(depth,1);assert.ok($('modal').innerHTML.includes('ocean floor'))
 $('again').onclick();assert.equal(state,'ready');assert.equal(stage,'road');assert.equal(remaining,CAP)
}
console.log('Passed six slots, bridge approach, midair shots, portrait freeze, slow motion, fish bubbles, time cap, underwater banking, ocean floor and restart.')

withTiles();start();assert.equal(pool.match(/[AEIOU]/g).length,12)
setWord('CAT');remaining=32;let savedFuel=remaining
clearTray('word');assert.equal(chosen.filter(Boolean).length,0);assert.equal(letters(),'RA')
clearTray('bin');assert.equal(letters(),'');assert.equal(remaining,savedFuel+7)
clearTray('word');assert.equal(word(),'CAT');assert.equal(letters(),'')
clearTray('bin');assert.equal(letters(),'RA');assert.equal(remaining,savedFuel)
clearTray('bin');expireUndo(performance.now()+2500);clearTray('bin');assert.equal(letters(),'')
reset();start();distance=31;targets=[];streetLife()
let jazz=targets.filter(t=>t.shop?.name==='JAZZ CLUB')
assert.equal(jazz.map(t=>t.char).join(''),'JAZZCLUB')
for(let t of jazz.slice(0,4))shoot(targetPos(t))
run(.24);assert.equal(letters(),'JAZZ')
assert.equal(slots(),'.........');assert.equal(nextWord().row,rack)
assert.equal(word(),'JAZZ');assert.ok($('bank').innerHTML.includes('+32'))
$('bank').onclick();assert.equal(score,32);assert.equal(binSlots(),'......')
assert.equal($('capacity').textContent,'BIN 0/6');assert.ok($('bank').disabled)
assert.ok(runSummary().text.includes('JAZZ'));assert.equal(runSummary().top.pts,32)
reset();start();pace=.5
while(distance<FINISH-.1&&state==='run')physics(1/120)
assert.equal(stage,'bridge')
assert.ok(jumpLetters.every(l=>visible(l)&&targets.includes(l)))
rack=reserve();showRack()
shoot(jumpPos(jumpLetters[0]));run(.25)
assert.equal(stage,'air');assert.equal(letters(),'J')
for(const l of jumpLetters.slice(1))shoot(jumpPos(l))
run(.2);assert.equal(letters(),'JUMP');assert.ok(jumpLetters.every(l=>l.hit))
for(let i=0;i<4;i++)pick(rack[i])
assert.equal(word(),'JUMP');$('bank').onclick();assert.ok(score>0)
run(9);assert.equal(stage,'dive');let initial=remaining;portrait=true;run(3);assert.equal(initial,remaining);portrait=false
const bright=batteryPower()
run(9);assert.ok(batteryPower()<bright*.5)
run(6);assert.equal(batteryPower(),0);assert.equal(remaining,0);assert.ok($('modal').innerHTML.includes('SHARE SCORE'))
assert.ok(playLink.includes('kevinhegg.github.io/GrandTheftVowel/'))
let sent,copy
navigator.share=async data=>{sent=data}
showResults()
$('shareScore').onclick()
assert.deepEqual(Object.keys(sent),['url'])
assert.equal(sharedRun(sent.url).top.word,'JUMP')
assert.equal(sharedRun(sent.url).score,score)
assert.equal(sharedRun(sent.url).meters,400)
assert.equal(sharedRun(playLink),null)
assert.equal(sharedRun(playLink+'?score=3&words=1&m=12&best=%3Cscript%3E&pts=3'),null)
assert.equal(sharedRun(playLink+'?score=0&words=0&m=32').score,0)
navigator.share=null
navigator.clipboard={writeText:async s=>{copy=s}}
$('shareScore').onclick()
assert.equal(copy,sent.url)
console.log('Passed empty starts, independent clear and undo, rapid JAZZ, JUMP across takeoff and single scorecard URL.')
closeModal()
for(const side of [-1,1])for(const tap of [true,false]){
 reset();pace=.5;start();bikeSide=side;spawn=nextShop=nextCross=999;targets=[]
 run(5.6)
 const bike=targets.find(t=>t.type==='bike')
 assert.ok(bike&&visible(bike))
 if(tap)shoot(targetPos(bike))
 else{
  canvas.onpointerdown(input(422,205))
  canvas.onpointermove(input(422+side*57,205))
 }
 run(4)
 assert.ok(bike.hit);if(!tap)tapDrop(drops[0])
 assert.equal(rack[0].ch,bike.char)
 assert.equal(worth(rack[0]),POINTS[bike.char]*(tap?1:2))
}
console.log('Passed motorcycle taps and double-value steering catches in both lanes.')

for(const action of ['shoot','ram','one-space']){
 reset();pace=.5;start();targets=[];spawn=nextShop=nextBike=999;nextCross=2
 distance=69;car.speed=16.2;streetLife()
 const cart=targets.filter(t=>t.cart)
 assert.equal(cart.length,2)
 cart[0].char='W';cart[1].char='E'
 run(1.3)
 if(action==='shoot'){
  const start=distance
  for(const t of [cart[1],cart[0]]){
   const p=targetPos(t)
   canvas.onpointerdown(input(p.x,p.y));canvas.onpointerup(input(p.x,p.y));run(.62)
  }
  assert.ok(distance>start&&distance<start+4);assert.equal(letters(),'EW')
  run(1);assert.ok(distance>start)
 }else{
  if(action==='one-space')rack=reserve('TRAIL')
  run(1.6)
  assert.equal(drops.length,2)
  assert.equal(letters(),action==='ram'?'':'TRAIL')
  tapDrop(drops[1]);tapDrop(drops[0])
  assert.equal(letters(),action==='ram'?'EW':'TRAILE')
  run(4);assert.equal(drops.length,0)
 }
}
reset();start();targets=[];spawn=nextCross=nextShop=999
canvas.width=W;canvas.height=H
Object.assign(c,{save(){},restore(){},fillText(){},measureText(){return {width:70}},getTransform(){return {a:2,b:0,c:0,d:2,e:150,f:132}}})
streetText('cart-label','HOT',0,0,10,'white')
const marker=distance
for(let x of [136,150,164]){
 canvas.onpointerdown(input(x,132));canvas.onpointerup(input(x,132));run(.6)
}
assert.equal(letters(),'HOT');assert.ok(distance>marker&&distance<marker+5)
reset();start();rack=reserve('RACING');remaining=54
knockLoose(target(0,0,'car','I',1));run(.4)
assert.equal(dropPos(drops[0]).x,W/2)
tapDrop(drops[0]);assert.equal(drops.length,1)
clearTray('bin');assert.equal(remaining,60);tapDrop(drops[0]);assert.equal(letters(),'I')
clearTray('bin');assert.equal(remaining,60);clearTray('bin');assert.equal(remaining,60)
takeOff();rack=reserve('Z');clearTray('bin');assert.equal(extra,5);clearTray('bin');assert.equal(extra,0)
function dailySample(day,alt){
 reset(day)
 const signature=[opening,...shops,...facadeNames,...targets.map(t=>t.char),...rareLetters]
 if(alt)rack=reserve('RRR')
 for(let i=0;i<35;i++){
  if(alt)drawLetter(1)
  signature.push(drawLetter())
 }
 takeOff()
 return signature.concat(targets.map(t=>t.char),Array.from({length:14},()=>drawLetter(2)))
}
const sample=dailySample('2027-01-01',false)
assert.deepEqual(sample,dailySample('2027-01-01',true))
assert.notDeepEqual(sample,dailySample('2027-01-02',true))
assert.equal(pace,.32)
reset('')
// Compare actual spawns with and without braking, steering, changing the bin
// and using focus mode. Each stream must match from the first shop to the fish.
function routeTrace(alternate){
 reset(easternDay());start()
 const seen=new Set(),trace={opening,facadeNames,shops,bikes:[],crossings:[],road:[],sky:[],fish:[]}
 let seconds=0
 while(state==='run'&&seconds++<500){
  if(!launched())remaining=50
  if(alternate){
   drive={target:seconds%2?3.5:0,brake:seconds%3?.35:0}
   rack=reserve(seconds%3?'TRK':'')
   if(seconds%21===0)focusWord()
  }
  for(let i=0;i<10&&state==='run';i++){
   run(.1)
   for(const t of targets){
    if(seen.has(t))continue
    seen.add(t)
    if(t.shop||t.jump)continue
    const group=t.float?(t.type==='sky'?'sky':'fish'):t.cross?'crossings':t.type==='bike'?'bikes':'road'
    trace[group].push(t.char)
   }
  }
 }
 assert.equal(state,'end')
 assert.equal(stage,'dive')
 assert.ok(trace.fish.length>=9&&trace.bikes.length>=3&&trace.sky.length===10)
 closeModal()
 return trace
}
assert.deepEqual(routeTrace(false),routeTrace(true))
reset('')
console.log('Passed daily full-route equivalence under different steering, braking, tile and slow-motion inputs.')
console.log('Passed independent daily decks, reruns, day changes, full-bin drops, fuel and time caps.')
console.log('Passed two grocery cart targets, full and partial catches, and rapid HOT taps.')
function gestureRow(tiles,index,x,y,dx,dy,back=false){
 const tile=rowFor(tiles).children[index]
 tile.onpointerdown(input(x,y))
 tile.onpointermove(input(x+dx,y+dy))
 if(back)tile.onpointermove(input(x,y))
 tile.onpointerup(input(x+(back?0:dx),y+(back?0:dy)))
}
withTiles();remaining=22
gestureRow(rack,0,122,94,14,10)
assert.equal(letters(),'A');assert.equal(word(),'')
assert.equal(chosen[0].ch,'R')
gestureRow(chosen,0,85,12,-11,-14)
assert.equal(letters(),'RA');assert.equal(remaining,22)
gestureRow(rack,0,115,81,45,0)
assert.equal(letters(),'AR')
gestureRow(rack,1,145,80,-41,-47)
assert.equal(binSlots(),'A.....');assert.equal(chosen[0].ch,'R')
gestureRow(chosen,0,100,30,50,50)
assert.equal(letters(),'AR')
gestureRow(rack,0,100,80,4,28,true)
assert.equal(letters(),'AR');assert.equal(remaining,22)
gestureRow(rack,0,100,80,4,28)
assert.equal(letters(),'R');assert.equal(remaining,23)
gestureRow(rack,1,145,80,-90,1)
assert.equal(letters(),'');assert.equal(remaining,24)
withTiles();remaining=23
gestureRow(rack,0,100,80,0,-75)
assert.equal(remaining,24);assert.equal(letters(),'A')
chosen=[...'BUTTERFLY'].map(ch=>({ch}));showRack()
pick(rack[1])
assert.equal(letters(),'A');assert.equal(word(),'BUTTERFLY')
gestureRow(rack,1,145,80,-45,-49)
assert.equal(letters(),'B');assert.equal(slots(),'AUTTERFLY')
gestureRow(rack,1,145,80,-45,-49)
assert.equal(letters(),'A');assert.equal(slots(),'BUTTERFLY')
gestureRow(chosen,0,100,30,6,-30)
assert.equal(remaining,29);assert.equal(chosen.filter(Boolean).length,8)
const dragged=$('rack').children[1];dragged.onpointerdown(input(100,80));dragged.onpointermove(input(100,-30));dragged.onpointercancel(input(100,-30))
assert.equal(remaining,29);assert.equal(letters(),'A')
reset();let mark=targetPos(targets[0])
canvas.onpointerdown(input(mark.x,mark.y))
canvas.onpointermove(input(mark.x+14,mark.y+11))
assert.equal(drive,null)
canvas.onpointerup(input(mark.x+14,mark.y+11))
run(.22);assert.equal(letters(),targets[0].char)
console.log('Passed tap drift on both trays and road, cross-row placement, sort, fuel gestures, full row and cancellation.')
withTiles();remaining=22
gestureRow(rack,0,100,100,0,-88)
assert.equal(chosen[0].ch,'R');assert.equal(remaining,22)
gestureRow(chosen,0,100,13,90,85)
assert.equal(binSlots(),'.AR...');assert.equal(remaining,22)
// Drop into any open slot, fill the leftmost space by tapping, and preserve gaps.
reset();rack=reserve('CATDOG');showRack()
for(const [origin,i] of [1,2,3,6,7,8].entries()){
 const x=101+origin*42
 gestureRow(rack,origin,x,81,105+i*50-x,-50)
}
assert.equal(slots(),'.CAT..DOG')
assert.deepEqual(nextWord(),{row:chosen,first:1,end:4,word:'CAT',pts:5})
assert.ok($('bank').innerHTML.includes('CAT'))
$('bank').onclick()
assert.equal(score,5);assert.equal(slots(),'......DOG');assert.ok($('bank').innerHTML.includes('DOG'))
$('bank').onclick()
assert.equal(slots(),'.........');assert.equal(score,5+POINTS.D+POINTS.O+POINTS.G)
assert.deepEqual(log.map(x=>x.word),['CAT','DOG']);assert.ok($('bank').disabled)
reset();setWord('Q.CAT.DOG')
$('bank').onclick();assert.equal(slots(),'Q.....DOG')
$('bank').onclick();assert.equal(slots(),'Q........')
setWord('CATDOG');assert.ok($('bank').disabled)
setWord('QCAT..DOG');assert.equal(word(),'DOG')
$('bank').onclick();assert.equal(slots(),'QCAT.....');assert.ok($('bank').disabled)
setWord('CA...T...');assert.ok($('bank').disabled)
gestureRow(chosen,5,355,30,-150,0)
assert.equal(slots(),'CAT......');assert.equal(word(),'CAT')
gestureRow(chosen,0,105,30,400,0)
assert.equal(slots(),'.AT.....C');assert.ok($('bank').disabled)
gestureRow(chosen,8,505,30,-300,0)
assert.equal(slots(),'.AC.....T')
pick(chosen[1]);assert.equal(slots(),'..C.....T');assert.equal(letters(),'A')
pick(rack[0]);assert.equal(slots(),'A.C.....T')
pick(chosen[2]);pick(rack[0]);assert.equal(slots(),'AC......T')
remaining=20;clearTray('word');assert.equal(remaining,25);assert.equal(slots(),'.........')
clearTray('word');assert.equal(remaining,20);assert.equal(slots(),'AC......T')
fuelTile(chosen[1],chosen);assert.equal(remaining,23);assert.equal(slots(),'A.......T')
window.onkeydown({key:'Backspace'});assert.equal(slots(),'A........');assert.equal(letters(),'T')
setWord('X...C*T.Z');chosen[4].double=true;showRack()
assert.equal(word(),'CAT');assert.equal(value(),7)
$('bank').onclick();assert.equal(slots(),'X.......Z')
setWord('Z.ELEPHAN');assert.ok($('bank').disabled)
setWord('Z..PLANET');assert.equal(value(),[...'PLANET'].reduce((a,b)=>a+POINTS[b],2))
$('bank').onclick();assert.equal(slots(),'Z........');assert.ok($('bank').disabled)
console.log('Passed fixed slots, selective banking, gaps, swaps, independent wildcards, bonuses, fuel and undo.')
// Only the active row glows, even when both have valid words in the same slots.
const green=id=>$(id).children.map(b=>b.classList.names.has('bankable')?'Y':'.').join('')
reset();rack=reserve('DOG..Z');setWord('CAT..HAT.')
assert.equal(green('builder'),'YYY......');assert.equal(green('rack'),'......')
assert.equal(word(),'CAT');$('bank').onclick()
assert.equal(word(),'HAT');assert.equal(binSlots(),'DOG..Z')
assert.equal(green('builder'),'.....YYY.');assert.equal(green('rack'),'......')
$('bank').onclick()
assert.equal(word(),'DOG');assert.equal(green('rack'),'YYY...');assert.equal(green('builder'),'.........')
bombReady=false
$('bank').onclick();assert.ok(bombReady);assert.equal(binSlots(),'.....Z')
assert.deepEqual(log.map(e=>e.word),['CAT','HAT','DOG']);assert.ok($('bank').disabled)
$('bank').onclick();assert.equal(log.length,3)
reset();rack=reserve('X.C*T.');rack[2].double=true;setWord('QCAT....Z')
assert.equal(word(),'CAT');assert.equal(value(),7)
assert.equal(green('rack'),'..YYY.');$('bank').onclick()
assert.equal(score,7);assert.equal(slots(),'QCAT....Z');assert.equal(binSlots(),'X.....')
rack=reserve('CA..T.');showRack();assert.ok($('bank').disabled)
rack=reserve('QCAT..');showRack();assert.ok($('bank').disabled)
rack=reserve('PLANET');showRack()
assert.equal(value(),[...'PLANET'].reduce((a,b)=>a+POINTS[b],2))
assert.equal(green('rack'),'YYYYYY');$('bank').onclick();assert.equal(binSlots(),'......')
assert.equal(slots(),'QCAT....Z')
console.log('Passed WORD priority, left-to-right banking, direct BIN scores, highlights, wildcard, double points and six-letter bonus.')
// Fixed BIN positions survive transfers, shots, fuel, clearing and banking.
reset();rack=reserve('ABCDEF');showRack()
pick(rack[1]);pick(rack[4]);assert.equal(binSlots(),'A.CD.F')
assert.equal($('capacity').textContent,'BIN 4/6')
const landings=[],oldFly=fly
fly=(_,index)=>landings.push(index)
collect(target(1,8,'sign','J',2))
assert.equal(binSlots(),'AJCD.F')
knockLoose({...target(0,0,'bike','Z',2),lean:0});run(.4);tapDrop(drops[0])
assert.equal(binSlots(),'AJCDZF');assert.equal(worth(rack[4]),20)
assert.deepEqual(landings,[1,4])
assert.equal($('capacity').textContent,'BIN 6/6')
pick(chosen[0]);assert.equal(binSlots(),'AJCDZF')
gestureRow(chosen,0,105,31,122,50)
assert.equal(slots(),'DE.......');assert.equal(binSlots(),'AJCBZF')
fuelTile(rack[1],rack);fuelTile(rack[4],rack)
assert.equal(binSlots(),'A.CB.F')
remaining=20;clearTray('bin');assert.equal(binSlots(),'......');assert.equal(remaining,33)
clearTray('bin');assert.equal(binSlots(),'A.CB.F');assert.equal(remaining,20)
targets=[...'XYZ'].map((ch,i)=>target(0,4+i,'sign',ch,2))
$('bomb').onclick()
assert.equal(binSlots(),'AXCBYF')
assert.ok(!targets[2].hit);assert.deepEqual(landings,[1,4,1,4])
fly=oldFly
pick(rack[3]);pick(rack[0]);pick(chosen[0]);assert.equal(binSlots(),'DXC.YF')
gestureRow(rack,5,310,80,-83,0);assert.equal(binSlots(),'DXCFY.')
gestureRow(rack,0,100,80,208,0);assert.equal(binSlots(),'.XCFYD')
window.onkeydown({key:'1'});assert.equal(binSlots(),'.XCFYD')
window.onkeydown({key:'3'});assert.equal(binSlots(),'.X.FYD')
setWord('CAT');$('bank').onclick();assert.equal(binSlots(),'.X.FYD')
assert.equal($('capacity').textContent,'BIN 4/6')
console.log('Passed fixed BIN gaps, pickup landing order, taps, targeted swaps, keyboard, fuel, undo and bomb capacity.')
const cruise=driveMix(16.2,.5,'road',1,false,56)
const brake=driveMix(3,.5,'road',1,false,56)
const hold=driveMix(16.2,.5,'road',.25,true,56)
assert.ok(cruise.hz>brake.hz&&hold.motor>0&&hold.hz<cruise.hz&&hold.traffic>0)
assert.equal(driveMix(16,.5,'dive',1,false,.5).motor,0)
assert.equal(driveMix(16,.5,'air',1,false,.5).traffic,0)
console.log('Passed throttle, braking, idle and sound transitions.')
// The same inputs must traverse the same route at different refresh rates.
function simulateFrames(hz,jitter=0){
 reset(easternDay());start()
 const path=[]
 for(let second=0;second<12;second++){
  if(second===1)drive={target:3,brake:.15}
  if(second===3)drive=null
  if(second===4)focusWord()
  if(second===9)drive={target:-3,brake:.5}
  if(second===11)drive=null
  for(let i=0;i<hz;i++){
   const last=clock
   advanceFrame(1/hz+(i%2?jitter:-jitter))
   if(hz===120||hz===60)assert.ok(clock>last)
  }
  path.push([distance,car.x,car.speed,remaining,clock,motion,targets.map(t=>t.char).join('')])
 }
 return path
}
const smooth=simulateFrames(60)
for(const hz of [30,60,90,120])assert.deepEqual(simulateFrames(hz,.00035),smooth)
reset(easternDay());start()
advanceFrame(.2)
assert.ok(clock>0&&clock<=.05001)
for(let j=0;j<30;j++)advanceFrame(1/60)
assert.ok(Math.abs(clock-.7)<.00001)
const beforePause=distance
pause();assert.ok($('modal').open);run(5);assert.equal(distance,beforePause)
$('resume').onclick();assert.equal(acc,0)
advanceFrame(1/60);assert.ok(clock<.72)
advanceFrame(.25)
reset('');assert.equal(acc,0)
start();drive={target:5,brake:0}
for(let i=0;i<1200;i++){
 if(i%50===0){drive.target*=-1;focusWord()}
 physics(STEP)
 assert.ok(streak.length<=66)
}
reset()
console.log('Passed daily steering, braking and slow motion at 30/60/90/120 Hz, jitter, stall recovery, pause and reset.')
// Check both outputs against a controlled clock, even with audio unavailable.
reset();start()
const pulses=[],flashes=[],originalSound=sound
let beatTime=0,lit=false
$('fuel').parentElement.animate=(frames,options)=>{
 assert.ok(options.duration<320)
 flashes.push({time:beatTime,peak:frames[0]})
 lit=true
 return {cancel(){lit=false}}
}
sound=(hz,end,duration,volume)=>pulses.push({hz,volume})
const param={setTargetAtTime(){}},channel={gain:param,frequency:param}
mixer={master:channel,motor:channel,engine:channel,street:channel,air:channel,filter:channel,active:false,last:-1}
audio={currentTime:0};on=true
function checkPulse(dt,level,expected,visual=expected){
 beatTime+=dt
 if(audio)audio.currentTime+=dt
 remaining=level;updateAudio(beatTime*1000)
 assert.equal(pulses.length,expected)
 assert.equal(flashes.length,visual)
}
checkPulse(0,12.01,0)
checkPulse(.1,12,1)
checkPulse(.99,11,1)
checkPulse(.2,11,2)
stage='bridge'
checkPulse(.5,6,2)
checkPulse(.3,6,3)
checkPulse(.41,1,4)
assert.ok(pulses[0].hz<pulses[2].hz&&pulses[2].hz<pulses[3].hz)
assert.ok(pulses[0].volume<pulses[3].volume)
checkPulse(0,1,4)
checkPulse(2,15,4);assert.equal(lit,false)
checkPulse(.01,12,5)
checkPulse(5,2,6)
checkPulse(0,2,6)
on=false;checkPulse(2,2,6,7)
on=true;checkPulse(.1,2,6,7) // Unmuting between beats must not retrigger either one.
portrait=true;checkPulse(2,2,6,7);assert.equal(lit,false)
portrait=false;$('modal').open=true;checkPulse(2,2,6,7)
$('modal').open=false;$('crews').open=true;checkPulse(2,2,6,7)
$('crews').open=false;document.hidden=true;checkPulse(2,2,6,7)
document.hidden=false;checkPulse(.1,2,7,8)
stage='air';checkPulse(2,9,7,8);assert.equal(lit,false)
stage='dive';checkPulse(2,3,7,8)
stage='road';checkPulse(2,0,7,8)
state='end';checkPulse(2,1,7,8)
state='run';audio=mixer=undefined;on=false
checkPulse(.1,12,7,9)
checkPulse(.6,11,7,9)
checkPulse(.6,11,7,10)
assert.ok(flashes[9].peak.transform)
reduceMotion.matches=true
checkPulse(.45,1,7,11)
assert.equal(flashes[10].peak.transform,undefined)
assert.ok(flashes[10].peak.backgroundColor)
checkPulse(0,14,7,11);assert.equal(lit,false)
sound=originalSound;mixer=audio=undefined;on=false
console.log('Passed synchronized gauge and sound, silent startup, reduced motion, refill, stall, pause, portrait, takeoff and game over.')
`)
