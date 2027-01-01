// A crew link identifies the group. Only this browser knows its player key.
const crewAPI='https://grand-theft-vowel-crews.krvn.chatgpt.site/crew'
const crewDialog=$('crews')
const easternDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
const newId=()=>crypto.randomUUID().replaceAll('-','')
const inviteId=s=>/(?:^|#)crew=([0-9a-f]{32})$/.exec(s.trim())?.[1]
let crewStore={active:'',teams:{}},range='daily',crewData,viewId=0,runTeam
try{const saved=JSON.parse(localStorage.getItem('gtv-crews-v1'));if(saved?.teams)crewStore=saved}catch{}
function saveTeams(){
 try{localStorage.setItem('gtv-crews-v1',JSON.stringify(crewStore));return true}catch{return false}
}
function noteCrew(text=''){$('crewNotice').textContent=text}
async function crewRequest(action,id,data={}){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),9000)
 let result,response
 try{
  response=await fetch(crewAPI,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal,
   body:JSON.stringify({action,id,...data})})
  result=await response.json()
 }catch{throw new Error('Can’t reach the crew board. Check your connection and retry.')}
 finally{clearTimeout(timer)}
 if(!response.ok)throw Object.assign(new Error(result.error||'Please retry.'),{status:response.status})
 return result
}
function crewView(title,label,section){
 viewId++
 $('crewTitle').textContent=title
 $('crewLabel').textContent=label
 for(const id of ['crewList','crewIntro','crewBoard'])$(id).hidden=id!==section
 $('switchCrew').hidden=section==='crewList'||(dailyDay&&state==='run')
 $('switchCrew').textContent=Object.keys(crewStore.teams).length?'My crews':'Have an invite?'
 $('solo').hidden=section==='crewList'
 $('solo').textContent=dailyDay?'Free drive':state==='run'?'Resume':'Play solo'
 $('inviteLink').hidden=true
 noteCrew()
 crewDialog.scrollTop=0
 return viewId
}
function enterCrew(id='',name=''){
 const joining=!!id,token=crewView(joining?name:'Daily Heist',joining?'CREW INVITE':'GRAND THEFT VOWEL','crewIntro')
 $('groupLabel').hidden=$('groupName').disabled=joining
 $('createCrew').textContent=joining?'JOIN CREW':'CREATE CREW'
 $('groupName').value=''
 $('nickName').value=''
 const key=newId(),code=id||newId()
 $('createCrew').disabled=false
 $('crewForm').onsubmit=async e=>{
  e.preventDefault()
  const nick=$('nickName').value.trim()
  if(!saveTeams()){noteCrew('Enable browser storage to remember your nickname.');return}
  $('createCrew').disabled=true;noteCrew('Connecting…')
  try{
   const data=await crewRequest(joining?'join':'create',code,{nick,key,name:$('groupName').value.trim()})
   crewStore.teams[code]={name:data.name,nick:data.nick,key}
   if(viewId===token){crewStore.active=code;showBoard(data)}
   if(!saveTeams())noteCrew('Your browser could not save this nickname.')
  }catch(error){if(viewId===token)noteCrew(error.message)}
  finally{$('createCrew').disabled=false}
 }
}
function listCrews(){
 crewView('My crews','DAILY HEIST','crewList')
 $('myTeams').replaceChildren()
 for(const [id,team] of Object.entries(crewStore.teams)){
  const b=document.createElement('button')
  b.textContent=team.name+' · '+team.nick
  b.onclick=()=>loadCrew(id)
  $('myTeams').append(b)
 }
 $('linkField').value=''
}
async function loadCrew(id){
 if(!id){enterCrew();return}
 const team=crewStore.teams[id]
 const token=crewView(team?.name||'Crew invite','DAILY HEIST','')
 noteCrew('Loading scores…')
 try{
  const data=team?await syncTeam(id):await crewRequest('preview',id)
  if(token!==viewId)return
  if(!team){enterCrew(id,data.name);return}
  crewStore.active=id;saveTeams();showBoard(data)
 }catch(err){
  if(token!==viewId)return
  noteCrew(err.message+' ')
  const btn=document.createElement('button')
  btn.textContent='Retry';btn.onclick=()=>loadCrew(id);$('crewNotice').append(btn)
 }
}
function showBoard(data){
 crewData=data
 if(state==='ready'&&dailyDay&&runTeam!==crewStore.active)reset('')
 if(state==='end'&&dailyDay&&runTeam===crewStore.active)$('runBoard').textContent='CREWS'
 const date=new Date(data.today+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'})
 crewView(data.name,'DAILY HEIST  /  '+date.toUpperCase(),'crewBoard')
 const active=dailyDay&&state==='run'&&runTeam===crewStore.active
 $('startDaily').textContent=active?'RESUME HEIST':state==='run'?'REPLACE RUN WITH DAILY':'PLAY DAILY HEIST'
 $('startDaily').onclick=()=>{
  if(active){crewDialog.close();return}
  if(data.today!==easternDay()){noteCrew('Refresh scores for the new day or check your device clock.');return}
  beginRoute(data.today)
 }
 drawRanks()
}
function drawRanks(){
 for(const b of $('period').children)b.setAttribute('aria-pressed',String(b.dataset.range===range))
 const scores=$('standings')
 scores.replaceChildren()
 const rows=crewData.rows.slice().sort((a,b)=>(b[range]??-1)-(a[range]??-1))
 let rank=0
 rows.forEach((row,i)=>{
  const li=document.createElement('li'),mine=row.nick===crewData.nick
  const n=row[range]
  if(!i||n!==rows[i-1][range])rank=i+1
  if(mine)li.className='mine'
  if(rank===1&&n!=null)li.classList.add('leader')
  for(const text of [n==null?'–':rank,row.nick+(mine?'  (you)':''),n==null?'No run':n+' pts']){
   const b=document.createElement('span');b.textContent=text;li.append(b)
  }
  scores.append(li)
 })
 $('crewDetails').textContent=({daily:'Same letters for everyone. Best run wins. Resets at midnight Eastern.',weekly:'Best daily score since Monday at midnight Eastern.',alltime:'Highest Daily Heist score each driver has posted.'})[range]
}
async function shareCrew(){
 const url=playLink+'?v=12#crew='+crewStore.active
 if(navigator.share)try{await navigator.share({url});return}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);noteCrew('Invite link copied.')}
 catch{
  const field=$('inviteLink')
  field.hidden=false;field.value=url;field.select()
  noteCrew('Copy this link to invite friends.')
 }
}
function openCrews(id=crewStore.active){
 clearInput()
 if(!crewDialog.open)crewDialog.showModal()
 updateAudio();range='daily'
 loadCrew(id)
}
function beginRoute(day){
 crewDialog.close()
 if($('modal').open)closeModal()
 storedDialog=false
 reset(day);layout()
 if(!portrait)start()
}
async function syncTeam(id){
 const team=crewStore.teams[id],{key,pending}=team
 if(!pending)return crewRequest('board',id,{key})
 try{
  const data=await crewRequest('score',id,{key,...pending})
  if(team.pending===pending){delete team.pending;saveTeams()}
  return data
 }catch(err){
  if(err.status===410&&team.pending===pending){delete team.pending;saveTeams()}
  throw err
 }
}
async function postDaily(day,points){
 const id=runTeam,team=crewStore.teams[id]
 if(!team)return
 const status=$('runBoard')
 status.textContent='SAVING…'
 if(team.pending?.day!==day||points>team.pending.score)team.pending={day,score:points}
 saveTeams()
 try{
  const data=await syncTeam(id)
  const mine=data.rows.find(r=>r.nick===data.nick)
  status.textContent=data.today===day?'RANK #'+(1+data.rows.filter(r=>r.daily>mine.daily).length):'CREWS'
 }catch(err){
  status.textContent=err.status===410?'EXPIRED':'RETRY SAVE'
 }
}
function initCrews(){
 $('crewOpen').onclick=$('portraitCrew').onclick=()=>openCrews()
 $('crewClose').onclick=()=>crewDialog.close()
 crewDialog.onclose=()=>{
  // An invite opened mid-run must not change the destination of that run.
  if(dailyDay&&state==='run'&&runTeam!==crewStore.active){
   crewStore.active=runTeam;saveTeams()
  }
  viewId++;previous=performance.now();acc=0
  if(!portrait&&storedDialog)layout()
  updateAudio()
 }
 $('refreshBoard').onclick=()=>loadCrew(crewStore.active)
 $('invite').onclick=shareCrew
 $('switchCrew').onclick=listCrews
 $('newCrew').onclick=()=>enterCrew()
 $('solo').onclick=()=>{
  if(dailyDay&&state==='run'&&$('solo').textContent!=='End run & drive free'){
   $('solo').textContent='End run & drive free';return
  }
  if(dailyDay||state==='end')beginRoute('')
  else crewDialog.close()
 }
 $('useLink').onsubmit=e=>{
  e.preventDefault()
  const id=inviteId($('linkField').value)
  if(id)loadCrew(id);else noteCrew('Paste the full link from your friend.')
 }
 for(const b of $('period').children)b.onclick=()=>{range=b.dataset.range;drawRanks()}
 function followInvite(){
  const id=inviteId(location.hash)
  if(!id&&location.hash!=='#crews')return
  history.replaceState(null,'',location.pathname+location.search)
  openCrews(id)
 }
 // An invite opened in the current tab can change only the fragment.
 window.addEventListener('hashchange',followInvite)
 followInvite()
}
