const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const controls={},store=new Map(),requests=[]
const context={
 $:id=>controls[id]??={textContent:'',children:[],classList:{add(){}},setAttribute(){},
  replaceChildren(){this.children=[]},append(item){this.children.push(item)}},
 document:{createElement:()=>context.$(Symbol())},localStorage:{
  getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)
 },
 setTimeout,clearTimeout,AbortController,crypto,playLink:'https://example.com/',navigator:{
  share:async({url})=>{context.invite=url}
 }
}
const id='a'.repeat(32),key='b'.repeat(32)
const day='2027-01-01'
const data={name:'Crew',today:day,nick:'B',rows:[
 {nick:'A',daily:50,weekly:50,alltime:55},{nick:'B',daily:50,weekly:80,alltime:90},
 {nick:'C',daily:0,weekly:0,alltime:100},{nick:'D',daily:null,weekly:null,alltime:null}
]}
context.fetch=async (url,options)=>{
 assert.equal(options.credentials,'omit')
 requests.push(JSON.parse(options.body))
 if(context.offline)throw Error('offline')
 return Response.json(data)
}
Object.assign(context,{id,key,day,data})
vm.createContext(context)
const run=s=>vm.runInContext(s,context)
run(fs.readFileSync('crews.js','utf8'))
async function test(){
 run('crewStore.active=runTeam=id;crewStore.teams[id]={key};crewData=data;drawRanks()')
 const rows=()=>controls.standings.children.map(li=>li.children.map(v=>v.textContent))
 assert.deepEqual(rows().map(r=>r[0]),[1,1,3,'–'])
 assert.deepEqual(rows()[2],[3,'C','0 pts'])
 run("range='weekly';drawRanks()")
 assert.equal(rows()[0][1],'B  (you)')
 run("range='alltime';drawRanks()")
 assert.equal(rows()[0][1],'C')
 await run('shareCrew()')
 assert.equal(run('inviteId(invite)'),id)
 assert.ok(!context.invite.includes(key))
 context.offline=true
 await run('postDaily(day,50)')
 await run('postDaily(day,25)')
 assert.equal(controls.runBoard.textContent,'RETRY SAVE')
 assert.equal(JSON.parse(store.get('gtv-crews-v1')).teams[id].pending.score,50)
 context.offline=false
 await run('syncTeam(id)')
 assert.deepEqual(requests.at(-1),{action:'score',id,key,day,score:50})
 assert.equal(run('crewStore.teams[id].pending'),undefined)
 await run('postDaily(day,50)')
 assert.equal(controls.runBoard.textContent,'RANK #1')
 const events={}
 context.window={addEventListener(name,fn){events[name]=fn}}
 context.location={hash:'',pathname:'/game',search:'?v=10'}
 context.history={replaceState(){context.location.hash=''}}
 run('openCrews=code=>{crewStore.active=code};initCrews()')
 context.location.hash='#crew='+key
 events.hashchange()
 assert.equal(run('crewStore.active'),key)
 assert.equal(context.location.hash,'')
 console.log('Passed invite privacy, ties, unplayed vs zero, timespans, offline retry and highest-score retention.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
