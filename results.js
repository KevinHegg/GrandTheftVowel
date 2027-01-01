const playLink='https://kevinhegg.github.io/GrandTheftVowel/'
function runSummary(){
 const top=log.reduce((a,b)=>!a||b.pts>a.pts?b:a,null)
 const outcome=stage==='dive'?'On the ocean floor':'Out of fuel'
 const wordCount=log.length+' word'+(log.length===1?'':'s')
 const text='I scored '+score+' points in Grand Theft Vowel! '+wordCount+' in '+Math.floor(distance)+' m.'+
  (top?' Best word: '+top.word+' (+'+top.pts+').':'')+' Can you beat me?'
 return {top,outcome,count:log.length,wordCount,text,score,best,meters:Math.floor(distance),dive:stage==='dive'}
}
// A single transferable URL. Shared runs are unverified and never affect local records.
function scoreLink(data){
 const u=new URL(playLink)
 u.searchParams.set('score',data.score)
 u.searchParams.set('words',data.count)
 u.searchParams.set('m',data.meters)
 if(data.top){
  u.searchParams.set('best',data.top.word)
  u.searchParams.set('pts',data.top.pts)
 }
 return u.href
}
function sharedRun(href){
 const q=new URL(href).searchParams
 const read=(key,max)=>{
  const s=q.get(key)
  return /^\d{1,5}$/.test(s)&&+s<=max?+s:null
 }
 const score=read('score',99999),count=read('words',999),meters=read('m',FINISH)
 if([score,count,meters].includes(null))return null
 const word=q.get('best'),pts=read('pts',score)
 let top=null
 if(count){
  if(!words.has(word)||pts===null)return null
  top={word,pts}
 }else if(score)return null
 return {score,count,meters,top,dive:meters===FINISH,wordCount:count+(count===1?' word':' words')}
}
function showChallenge(){
 const run=sharedRun(location.href)
 if(!run)return
 const invite=$('challenge'),card=$('sharedCard')
 card.setAttribute('aria-label',run.score+' points, '+run.wordCount+', '+run.meters+' meters.'+(run.top?' Best word '+run.top.word+', '+run.top.pts+' points.':''))
 const paint=()=>makePostcard(run,card)
 paint()
 invite.showModal()
 document.fonts.ready.then(()=>{if(invite.open)paint()})
 invite.onclose=()=>{
  const url=new URL(location.href)
  for(const key of ['score','words','m','best','pts'])url.searchParams.delete(key)
  history.replaceState(null,'',url.href)
 }
 $('playChallenge').onclick=()=>invite.close()
}
function makePostcard(data,card){
 card.width=1080;card.height=1080
 const prev=c
 try{
  c=card.getContext('2d')
  box(0,0,1080,1080,grad(0,1080,'#281448','#573577','#ee5779','#ffbe52'))
  for(let i=0;i<180;i++)disk(1080*rnd(i+22),360*rnd(i+6),1+rnd(i)*2,'#fff8b2ce')
  disk(540,442,265,grad(177,690,'#fff4a9','#ff8e4d'))
  for(let i=0;i<9;i++)box(270,390+i*34,540,3+i,'#ec6573')
  for(let i=0;i<36;i++){
   const x=i*31,h=50+Math.abs(i-18)*rnd(i+7)*17
   box(x,530-h,33,h+1,'#26173f')
   for(let j=530-h+9;j<530;j+=14)if(rnd(i+j)>.4)box(x+6,j,15,5,'#ff955b')
  }
  box(0,520,1080,560,grad(520,1080,'#242046','#12132d'))
  box(0,518,1080,6,'#57fce4')
  c.drawImage($('logo'),310,24,460,195)
  c.save();c.translate(540,506);c.scale(2.85,2.85)
  // Rear-view roadster graphic, isolated from the real car and its state.
  vehicle({x:0,y:0,s:42},teal,0,false,'card')
  c.restore()
  txt(data.score+' PTS',540,650,147,'#ffe177')
  txt(data.wordCount.toUpperCase()+'    /    '+data.meters+' M',540,769,54,'#ffffff','Bar')
  if(data.top)txt('BEST WORD   '+data.top.word+'   +'+data.top.pts,540,858,47,'#70f6d5','Bar')
  if(data.dive){
   fish({x:103,y:815},1,3.4,0,0)
   fish({x:975,y:815},-1,3.4,0,1)
  }
  txt('CAN YOU BEAT ME?',540,967,57,'#ff81ac')

 }finally{c=prev}

}
function showResults(){
 const data=runSummary(),m=$('modal')
 m.classList.add('results')
 m.classList.toggle('lightsOut',data.dive)
 const rows=log.slice().sort((a,b)=>b.pts-a.pts).map(w=>'<li><span>'+w.word+'</span><b>+'+w.pts+'</b></li>').join('')
 openModal('<div class="runCard"><section class="total"><div class="brand"></div>'+
  '<h2>'+data.outcome+'</h2><div class="bigScore">'+score+' <small>PTS</small></div>'+
  '<div class="best">Personal best <b>'+best+'</b></div></section>'+
  '<section class="recap"><div class="recapTop"><b>'+data.wordCount+'</b><span>'+data.meters+' m</span></div>'+
  (rows?'<ol aria-label="Words by score">'+rows+'</ol>':'<div class="emptyRun">Bank a word of three or more letters to score.</div>')+
  '<div class="runNote">'+(data.dive?'Bridge cleared · +'+(score-launchScore)+' after takeoff':'Jump at '+FINISH+' m')+'</div></section>'+
  '<div class="runActions"><button id="shareScore"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/></svg>SHARE SCORE</button><button id="runBoard">CREWS</button><button id="again" autofocus>PLAY AGAIN</button></div>'+
  '<div id="shareStatus" role="status"></div></div>')
 $('runBoard').onclick=()=>openCrews()
 $('again').onclick=()=>{closeModal();reset(dailyDay?easternDay():'')}
 if($('logo').toDataURL)m.style.setProperty('--brand','url('+$('logo').toDataURL()+')')
 const status=$('shareStatus'),btn=$('shareScore')
 const message=scoreLink(data)
 btn.onclick=async()=>{
  if(navigator.share){
   try{
    await navigator.share({url:message})
    return
   }catch(err){if(err.name==='AbortError')return}
  }
  try{
   await navigator.clipboard.writeText(message)
   status.textContent='Scorecard link copied'
  }catch{
   status.innerHTML='<input aria-label="Scorecard link" readonly>'
   const field=status.firstChild;field.value=message;field.select()
  }
 }
}
