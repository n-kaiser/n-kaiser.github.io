// No advertising SDK, media, delays or remote execution. Only local counters.
const insights=(()=>{
 const token='phc_w7cR7vFLnPCPK2eUWJv2HYywYEBfRrMeU9m7AG3NcuiQ' // Public PostHog EU project token, never a personal API key.
 const cloud=/^phc_[a-zA-Z0-9_-]{12,}$/.test(token)
 const defaults={analytics:true,shadow:true,shop:true,challenges:true,minDeaths:5,minSeconds:180,protectedRounds:10}
 let flags={...defaults}
 function configure(raw){
  const valid={...defaults}
  for(const [key,base] of Object.entries(defaults)){
   const value=raw?.[key]
   if(typeof base==='boolean'&&typeof value==='boolean')valid[key]=value
   if(typeof base==='number'&&Number.isSafeInteger(value)&&value>=base&&value<=86400)valid[key]=value
  }
  flags=valid
 }
 function read(k,base){try{return JSON.parse(localStorage[k]||'null')??base}catch{return base}}
 function write(k,v){try{localStorage[k]=JSON.stringify(v);return true}catch{return false}}
 function clear(k){try{delete localStorage[k]}catch{}}
 function uid(){
  try{return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')}catch{return ''}
 }
 const native=!!window.webkit?.messageHandlers?.pigeon
 const consentKey=cloud?'fpEU22':'fpLocal22',key=cloud?'fpQueue22':'fpEvents22'
 let consent=read(consentKey,null),events=consent===true?read(key,[]):[]
 let log=consent===true?read('fpLog22',[]):[]
 let user=consent===true?read(consentKey+'ID',''):'',session='',last=0,busy=false,controller,revision=0
 const counter=read('fpShadow22',{deaths:0,ticks:0})
 let cid='',opened=false,readyToSend=false
 function allow(){return consent===true&&!!user&&flags.analytics}
 function setConsent(on){
  revision++;readyToSend=false;controller?.abort();busy=false
  session='';last=0;consent=on;events=[];log=[];clear('fpLog22');clear('fpSession22');clear(key);clear(consentKey+'ID')
  user=on?uid():''
  if(on&&(!user||!write(consentKey+'ID',user)))consent=false
  write(consentKey,consent)
  if(consent){sync();emit('opt_in',{prior:profile.runs});if(challenge)openedLink(params)}
 }
 function emit(type,info={}){
  if(!allow())return
  const now=Date.now()
  if(!session||now-last>=1800000){
   const prior=read('fpSession22',{})
   session=prior.id&&prior.user===user&&now-prior.at>=0&&now-prior.at<1800000?prior.id:uid()
  }
  write('fpSession22',{id:session,user,at:now})
  last=now
  events.push({id:uid(),user,session,at:now,type,version:'22.6',platform:native?'ios':'web',
   screen:typeof innerWidth==='undefined'?'unknown':innerWidth<380?'small':innerWidth<450?'medium':'large',...info})
  log.push(events.at(-1))
  if(log.length>1200)log.shift()
  write('fpLog22',log)
  if(events.length>(cloud?500:4000))events.shift()
  write(key,events)
  if(cloud)setTimeout(flush,100)
 }
 async function flush(){
  if(!readyToSend||!allow()||busy||!events.length||!cloud)return
  const batch=events.slice(0,40),rev=revision
  busy=true
  controller=new AbortController()
  const signal=controller.signal,timer=setTimeout(()=>{if(rev===revision)controller.abort()},12000)
  try{
   const result=await fetch('https://eu.i.posthog.com/batch/',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({api_key:token,batch:batch.map(({user,type,at,...data})=>({
     event:'fp_'+type,timestamp:new Date(at).toISOString(),properties:{...data,distinct_id:user,$geoip_disable:true,$process_person_profile:false,$insert_id:data.id,fp:{user,type,at,...data}}
    }))})})
   if(!result.ok||rev!==revision)return
   const sent=new Set(batch.map(e=>e.id))
   events=events.filter(e=>!sent.has(e.id));write(key,events)
   if(events.length)setTimeout(flush,300)
  }catch{}finally{clearTimeout(timer);if(rev===revision)busy=false}
 }
 async function sync(){
  if(!consent||typeof fetch==='undefined')return
  const rev=revision
  try{
   const url=native?'https://n-kaiser.github.io/fat-pigeon/flags.json':location.protocol==='https:'||location.protocol==='http:'?'flags.json':'https://n-kaiser.github.io/fat-pigeon/flags.json'
   if(!url)return
   const r=await fetch(url,{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer'})
   if(!r.ok)return
   const data=await r.json()
   if(rev===revision){configure(data);readyToSend=true;if(!flags.analytics){events=[];clear(key)}else if(cloud)flush()}
  }catch{}
 }
 function openedLink(p){
  const value=p.get('cid')
  cid=/^[a-f0-9]{32}$/.test(value||'')?value:''
  if(!opened&&allow()&&flags.challenges){emit('link_open',{cid});opened=true}
 }
 function link(p){opened=false;openedLink(p)}
 function invite(){
  if(!allow()||!flags.challenges)return ''
  const id=uid()
  if(flags.challenges)emit('invite',{cid:id,parent:game.target!=null?cid:''})
  return id?'&cid='+id:''
 }
 function mode(g){return g.target!=null?'challenge':g.mode}
 function start(g){
  if(g.demo||g.measured)return
  g.measured=true
  if(!allow())return
  g.flightID=uid();g.slots=[0,0,0];g.caught=[0,0,0]
  emit('start',{flight:g.flightID,mode:mode(g),round:profile.runs+1,skin:skins[profile.skin],
   cid:g.target!=null&&flags.challenges?cid:''})
 }
 function checkpoint(g){
  if(!g||g.demo||!g.measured)return
  counter.ticks+=Math.max(0,g.ticks-(g.shadowTicks||0))
  g.shadowTicks=g.ticks;write('fpShadow22',counter)
 }
 function finish(g,record,why){
  if(g.demo||g.counted)return
  g.counted=true;g.isRecord=record
  checkpoint(g);counter.deaths++;write('fpShadow22',counter)
  if(!g.flightID)return
  const hit=g.gates.find(x=>!x.pass&&x.clearance<0)
  const death=why.includes('pavement')?'floor':why.includes('high')?'ceiling':g.energy<=0?'hunger':g.y<(hit?.y??370)?'upper':'lower'
  emit('end',{flight:g.flightID,mode:mode(g),round:profile.runs,score:g.score,seconds:g.ticks*STEP,
   death,record,world:g.world,level:level(),chonk:g.boosts,first:g.firstChonk??null,gas:g.gasUses,
   food:g.food,burgers:g.burgers,earned:g.payout,balance:profile.coins,skin:skins[profile.skin],gear:profile.gear.join('-'),
   slots:g.slots||[0,0,0],caught:g.caught||[0,0,0],won:g.target!=null&&g.score>g.target,
   cid:g.target!=null&&flags.challenges?cid:''})
 }
 function retry(g,tap){
  if(g.demo||!g.counted||g.retried)return
  g.retried=true
  const seconds=counter.ticks*STEP
  const block=!tap?'keyboard':!flags.shadow?'disabled':mode(g)!=='classic'?mode(g):g.isRecord?'record':
   profile.runs<=flags.protectedRounds?'onboarding':counter.deaths<flags.minDeaths?'deaths':seconds<flags.minSeconds?'time':'eligible'
  emit('retry',{flight:g.flightID,block,seconds,deaths:counter.deaths,round:profile.runs,record:g.isRecord,mode:mode(g)})
  if(block==='eligible'){counter.deaths=counter.ticks=0;write('fpShadow22',counter)}
  return block
 }
 function shop(type,item,cost=0){if(flags.shop)emit(type,{item,cost,balance:profile.coins,round:profile.runs})}
 function exportData(){
  const json=JSON.stringify(log)
  if(!nativeCall('analyticsExport',json))download(new Blob([json],{type:'application/json'}),'Fat-Pigeon-events.json')
 }
 function init(){
  if(challenge)link(params)
  if(consent)sync()
  window.addEventListener?.('online',()=>{if(consent)sync()})
  window.addEventListener?.('pagehide',()=>checkpoint(game))
  window.addEventListener?.('storage',e=>{
   if(e.key===consentKey&&e.newValue!=='true'){revision++;controller?.abort();consent=false;events=[];log=[];user='';busy=false}
  })
  window.addEventListener?.('error',()=>emit('error',{area:'runtime'}))
 }
 return {init,emit,start,finish,retry,checkpoint,shop,link,invite,exportData,setConsent,configure,
  get consent(){return consent},get cloud(){return cloud},get count(){return log.length}}
})()
