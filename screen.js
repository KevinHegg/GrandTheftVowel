// Native fullscreen where supported, standalone launch guidance on iPhone.
;(()=>{
 const button=$('full'),root=document.documentElement
 const current=()=>document.fullscreenElement||document.webkitFullscreenElement
 const standalone=()=>window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 function sync(){
  const active=!!current()
  button.setAttribute('aria-pressed',String(active))
  const label=active?'Exit full screen':'Full screen'
  button.setAttribute('aria-label',label);button.title=label
  $('expand').setAttribute('d',active?'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4':'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5')
  button.hidden=standalone()&&!active
 }
 function help(){
  if(portrait||$('modal').open)return
  let instructions=apple?'<h2>More room to play</h2><p>Launch the game from your Home Screen to play without Safari’s toolbars.</p><ol><li>In Safari, tap <strong>Share</strong> in the toolbar or page menu.</li><li>Choose <strong>Add to Home Screen</strong>.</li><li>Turn on <strong>Open as Web App</strong>, then tap <strong>Add</strong>.</li><li>Open the new game icon and turn your phone sideways.</li></ol>':'<h2>Full screen unavailable</h2><p>Open this game directly in your browser and allow full screen, or install it as a web app from your browser menu.</p>'
  $('modal').classList.add('install')
  openModal(instructions+'<button id="back" class="cta">BACK TO GAME</button>')
  $('back').onclick=closeModal
 }
 button.onclick=async()=>{
  try{
   if(current()){await (document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
   const enter=root.requestFullscreen||root.webkitRequestFullscreen
   if(!enter||(document.fullscreenEnabled??document.webkitFullscreenEnabled)===false){help();return}
   await enter.call(root)
  }catch{if(!current())help()}
 }
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,sync)
 for(const event of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(event,help)
 $('modal').addEventListener('close',()=>{if(!storedDialog)$('modal').classList.remove('install')})
 sync()
})()
