// One graph per game page. All sounds share the same mute and pause envelope.
let audio, mixer, on=true
try{on=localStorage.getItem('gtv-sound')!=='off'}catch{}
function buildMixer(context){
 const gain=(destination,level=0)=>{
  const g=context.createGain()
  g.gain.value=level;g.connect(destination)
  return g
 }
 const master=gain(context.destination),engine=gain(master),street=gain(master),air=gain(master)
 // A four-stroke four-cylinder engine has two firing pulses per revolution.
 // Upper partials keep the low note audible on a small phone speaker.
 const motor=context.createOscillator()
 const partials=new Float32Array([0,.92,.45,.27,.18,.22,.09,.045,.036])
 motor.setPeriodicWave(context.createPeriodicWave(new Float32Array(partials.length),partials))
 motor.frequency.value=32
 motor.connect(engine)
 const tremor=context.createOscillator(),sway=gain(motor.detune,12)
 tremor.frequency.value=4.35;tremor.connect(sway)
 tremor.start();motor.start()
 // Filtered airflow takes over on the bridge and softens into a low wash at splashdown.
 const wind=context.createBufferSource(),filter=context.createBiquadFilter()
 const noise=context.createBuffer(1,context.sampleRate*2,context.sampleRate)
 const channel=noise.getChannelData(0)
 for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
 wind.buffer=noise;wind.loop=true;filter.type='lowpass';filter.frequency.value=950
 wind.connect(filter);filter.connect(air);wind.start()
 // Never wait for a download to play or start the engine.
 fetch('city.mp3?v=9').then(response=>{
  if(!response.ok)throw Error('City sound unavailable')
  return response.arrayBuffer()
 }).then(bytes=>context.decodeAudioData(bytes)).then(buffer=>{
  const traffic=context.createBufferSource()
  traffic.buffer=buffer;traffic.loop=true
  const fade=gain(street)
  traffic.connect(fade);traffic.start()
  fade.gain.setTargetAtTime(1,context.currentTime,.28)
 }).catch(()=>{}) // Engine and tire noise still work offline.
 return {master,engine,motor,street,air,filter,active:false,last:-1,lastPulse:-Infinity}
}
function unlock(){
 if(!on)return
 try{
  if(!audio){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   audio=new Audio()
  }
  if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
  if(!mixer)mixer=buildMixer(audio)
  updateAudio()
 }catch{} // A disabled audio device must never block a tap.
}
function driveMix(speed,rate,phase,slow,held,charge){
 const road=phase==='road',jump=phase==='air',water=phase==='dive'
 const load=clamp(speed/16.2,0,1)*(.8+.2*rate)
 // Keep an audible idle even when the scenery is held for tapping a sign.
 const cruising=load*(held?.36:.7+.3*slow)
 const rpm=jump?2850:960+2180*cruising
 return {
  hz:rpm/30,
  motor:water?0:jump?.013:.016+cruising*.014,
  traffic:road?.16:phase==='bridge'?.042:0,
  air:water?.145*charge:jump?.14:phase==='bridge'?.094:.024+.054*cruising,
  cutoff:water?110+230*charge:jump?1720:480+670*cruising
 }
}
// Use the audio clock for the beat and actual tank level for urgency. Never
// queue future pulses that could outlive a refill, pause or bridge jump.
function fuelPulse(m,now){
 if(!m.active||launched()||remaining<=0||remaining>LOW_FUEL){
  m.lastPulse=-Infinity
  return
 }
 const urgency=1-remaining/LOW_FUEL
 if(now-m.lastPulse<1.2-.88*urgency)return
 m.lastPulse=now
 const pitch=440+360*urgency
 sound(pitch,pitch*.65,.14,.052+.024*urgency)
}
function updateAudio(){
 if(!mixer)return
 const m=mixer,now=audio.currentTime
 const active=on&&state==='run'&&!portrait&&!document.hidden&&!$('modal').open&&!$('challenge').open&&!$('crews').open
 if(active!==m.active){
  m.active=active;m.last=-1
  m.master.gain.setTargetAtTime(active?1:0,now,active?.026:.009)
 }
 fuelPulse(m,now)
 if(!active||now-m.last<.033)return
 m.last=now
 const mix=driveMix(car.speed,pace,stage,motion,signHold>0,clamp(remaining/DIVE,0,1))
 m.motor.frequency.setTargetAtTime(mix.hz,now,.105)
 m.engine.gain.setTargetAtTime(mix.motor,now,.09)
 m.street.gain.setTargetAtTime(mix.traffic,now,.36)
 m.air.gain.setTargetAtTime(mix.air,now,.19)
 m.filter.frequency.setTargetAtTime(mix.cutoff,now,.12)
}
function sound(f,end,dur,volume=.04,wave='triangle'){
 if(!mixer?.active||!on)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.type=wave;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+dur)
 g.gain.value=0;g.gain.linearRampToValueAtTime(volume,t+.003)
 g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(g);g.connect(mixer.master);o.start();o.stop(t+dur)
}
function soundIcon(){
 $('waves').setAttribute('d',on?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')
 $('sound').setAttribute('aria-label',on?'Mute audio':'Enable audio')
}
$('sound').onclick=()=>{
 on=!on;soundIcon()
 try{localStorage.setItem('gtv-sound',on?'on':'off')}catch{}
 if(on)unlock()
 updateAudio()
 sound(500,640,.1)
}
soundIcon()
