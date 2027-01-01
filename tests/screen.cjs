const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
async function check(mode){
 const listeners={},els={},$=id=>els[id]??={setAttribute(k,v){this[k]=v},classList:{add(){},remove(){}},addEventListener(k,f){listeners[k]=f}}
 let modal='',navigator={userAgent:'iPhone',standalone:mode==='standalone'}
 let document={documentElement:{},addEventListener(k,f){listeners[k]=f},fullscreenEnabled:mode!=='ios',exitFullscreen(){document.fullscreenElement=null;listeners.fullscreenchange()}}
 if(mode!=='ios')document.documentElement.requestFullscreen=()=>{if(mode==='denied')throw Error('not allowed');document.fullscreenElement=document.documentElement;listeners.fullscreenchange()}
 vm.runInNewContext(fs.readFileSync('screen.js','utf8'),{document,navigator,window:{navigator},matchMedia:()=>({matches:false}),$,portrait:false,storedDialog:false,openModal:s=>modal=s,closeModal:()=>modal=''})
 if(mode==='standalone'){assert.equal($('full').hidden,true);return}
 await $('full').onclick()
 if(mode==='native'){assert.equal($('full')['aria-pressed'],'true');await $('full').onclick();assert.equal($('full')['aria-pressed'],'false')}
 else{assert.ok(modal.includes('Open as Web App')&&modal.includes('Add to Home Screen'));$('back').onclick();assert.equal(modal,'')}
}
Promise.all(['ios','native','standalone','denied'].map(check)).then(()=>console.log('All four mocked fullscreen paths passed.'))
