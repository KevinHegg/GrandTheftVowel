const playLink='https://kevinhegg.github.io/GrandTheftVowel/'
function runSummary(){
 const top=log.reduce((a,b)=>!a||b.pts>a.pts?b:a,null)
 const outcome=stage==='dive'?'On the ocean floor':'Out of fuel'
 const wordCount=log.length+' word'+(log.length===1?'':'s')
 const text='I scored '+score+' points in Grand Theft Vowel! '+wordCount+' in '+Math.floor(distance)+' m.'+
  (top?' Best word: '+top.word+' (+'+top.pts+').':'')+' Can you beat me?'
 return {top,outcome,wordCount,text,score,best,meters:Math.floor(distance),dive:stage==='dive'}
}
// Produce a self-contained score image before the user taps Share. Safari needs
// the share call itself to happen synchronously during that tap.
function makePostcard(data,ready){
 const card=document.createElement('canvas')
 if(!card.toBlob)return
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
  txt('CAN YOU BEAT ME?',540,955,42,'#ff81ac')
  txt(playLink,540,1022,37,'#fffde9','Bar')
 }finally{c=prev}
 card.toBlob(blob=>{if(blob)ready(blob)},'image/png')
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
  '<div class="runActions"><button id="shareScore"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/></svg>SHARE SCORE</button><button id="again" autofocus>PLAY AGAIN</button></div>'+
  '<div id="shareStatus" role="status"></div></div>')
 $('again').onclick=()=>{closeModal();reset()}
 if($('logo').toDataURL)m.style.setProperty('--brand','url('+$('logo').toDataURL()+')')
 const status=$('shareStatus'),btn=$('shareScore')
 let picture
 makePostcard(data,blob=>{
  if(typeof File!=='undefined')picture=new File([blob],'Grand-Theft-Vowel-'+data.score+'.png',{type:'image/png'})
 })
 btn.onclick=async()=>{
  const message=data.text+' '+playLink
  if(navigator.share){
   try{
    const payload={title:'Grand Theft Vowel',text:data.text,url:playLink}
    if(picture&&navigator.canShare?.({...payload,files:[picture]}))payload.files=[picture]
    await navigator.share(payload)
    return
   }catch(err){if(err.name==='AbortError')return}
  }
  try{
   await navigator.clipboard.writeText(message)
   status.textContent='Score and game link copied'
  }catch{
   status.innerHTML='<input aria-label="Score and game link" readonly>'
   const field=status.firstChild;field.value=message;field.select()
  }
 }
}
