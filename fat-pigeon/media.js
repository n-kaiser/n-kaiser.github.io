function nativeCall(kind,value){
 const bridge=window.webkit?.messageHandlers?.pigeon
 if(!bridge)return false
 bridge.postMessage({kind,value})
 return true
}
let nativeTrack=null
const tracks={}
let startedAt=0,offsets={sky:0,rush:0}
let current='',source=null,loadingAudio=false
async function wake(){
 if(window.webkit?.messageHandlers?.pigeon)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')await audio.resume()
  if(loadingAudio)return
  loadingAudio=true
  await Promise.all(['sky','rush','effects'].map(async name=>{
   const bytes=Uint8Array.from(atob(SOUNDS[name]),ch=>ch.charCodeAt(0))
   tracks[name]=await audio.decodeAudioData(bytes.buffer)
  }))
  music()
 }catch{loadingAudio=false}
}
function sample(name,start,duration,volume=1,rate=1){
 if(!sound||nativeCall("sample",{name,gain:volume})||!audio||!tracks.effects)return
 const src=audio.createBufferSource(),gain=audio.createGain(),at=audio.currentTime
 src.buffer=tracks.effects;src.playbackRate.value=rate;src.connect(gain).connect(audio.destination)
 gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.012)
 gain.gain.setValueAtTime(volume,at+duration/rate*.72);gain.gain.linearRampToValueAtTime(0,at+duration/rate)
 src.start(at,start,duration)
}
function music(){
 const next=state==='play'&&!ready&&!countdown&&profile.music?(game.power?'rush':'sky'):''
 if(window.webkit?.messageHandlers?.pigeon){
  const command=['play','pause'].includes(state)?next:'reset'
  if(nativeTrack!==command){nativeCall('music',command);nativeTrack=command}
  return
 }
 if(next===current){
  if(state==='home'&&(offsets.sky||offsets.rush))offsets={sky:0,rush:0}
  return
 }
 if(source){
  offsets[current]=(offsets[current]+audio.currentTime-startedAt)%tracks[current].duration
  source.stop();source=null
 }
 if(state!=='play'&&state!=='pause')offsets={sky:0,rush:0}
 if(!game.power)offsets.rush=0
 current=''
 if(!tracks[next])return
 source=audio.createBufferSource()
 const gain=audio.createGain();gain.gain.value=.19
 source.buffer=tracks[next];source.loop=true;source.connect(gain).connect(audio.destination);startedAt=audio.currentTime;source.start(startedAt,offsets[next]);current=next
}
function vibrate(n){if(profile.haptics&&!nativeCall("haptic",n))try{navigator.vibrate?.(n)}catch{}}
function flapFX(){
 spray(81,game.y,cream,5)
 sample('wing',1.06,.21,.32,1.65)
 beep(260,470,.075)
}
function gameEvent(event){
 if(event==='extend'){
  sample('extend',1.03,.48,.9);spray(132,game.y-34,gold,18);banner('+0.25s!')
 }
 if(event==='heavy')beep(145,52,.34)
 if(event==='power'){sample('cry',4.48,.5,.74);vibrate(50);shakeTime=.18}
 if(event==='smash'){sample('smash',5,.69,.68);vibrate(22);shakeTime=.14;shakeBurst()}
 if(event==='hungry'){sample('growl',2.1,.88,1.4);banner('Hungry!')}
 if(event==='shrink'){beep(940,98,.32);if(game.demo){reason='Demo complete';state='over';crashAge=2}}
 if(event==='eat'){
  const name=FOODS[game.lastFood]
  banner(name+(game.combo>=2?' x'+game.combo:'')+(game.combo%3===0?' +'+Math.min(4,Math.floor(game.combo/3))+' coins':''))
  sample('bite',1.03,.57,.82);spray(125,game.y,gold,12)
 }
 if(event==='gulp')beep(175,550,.18)
 if(event==='world'){worldTime=1.5;transition=.7;previousWorld=Math.max(0,game.world-1)}
 if(event==='perfect'){
  beep(700+100*(game.streak%3),1400,.15)
  spray(91,game.y+18,gold,10)
  banner(game.streak%3===0?'Perfect combo! +2':'Perfect! +1 coin')
 }
 if(event==='point'||event==='close'){
  beep(820,990);spray(100,game.y-10,cyan)
  banner(event==='close'?'Risky! +2':'+1')
  if(event==='close'){vibrate(16);beep(660,1400,.17)}
 }
}
function shakeBurst(){spray(148,game.y,pink,14)}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
// The fragment travels with the challenge, never in the leaderboard request.
let ghost=null
function replayCode(actions){
 let previous=0,bytes=''
 for(const a of actions){
  const tick=Math.floor(a/2)
  let n=(tick-previous)*2+a%2
  previous=tick
  while(n>=128){bytes+=String.fromCharCode(128|(n&127));n>>>=7}
  bytes+=String.fromCharCode(n)
 }
 return bytes?'~'+btoa(bytes).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''):''
}
function unpackReplay(code){
 if(!code||code.length>24000)return null
 if(/^[0-9a-z]+(\.[0-9a-z]+)*$/.test(code))return code.split('.').map(s=>parseInt(s,36))
 if(!/^~[A-Za-z0-9_-]+$/.test(code))return null
 try{
  const bytes=atob(code.slice(1).replaceAll('-','+').replaceAll('_','/'))
  let n=0,shift=0
  const steps=[]
  for(const ch of bytes){
   const b=ch.charCodeAt(0)
   n|=(b&127)<<shift
   if(b&128){shift+=7;if(shift>14)return null}
   else{steps.push(n);shift=n=0}
  }
  return shift?null:steps
 }catch{return null}
}
function readGhost(seed,code=params.get('ghost')){
 if(code==='none')return {flight:new Flight(seeded(seed)),actions:[],index:0}
 const steps=unpackReplay(code)
 if(!steps||steps.length>4000)return null
 let tick=0
 const actions=[]
 for(const n of steps){
  if(!Number.isSafeInteger(n)||n>144001)return null
  tick+=Math.floor(n/2)
  if(tick>72000)return null
  actions.push(tick*2+n%2)
 }
 return {flight:new Flight(seeded(seed)),actions,index:0}
}
function stepGhost(){
 if(!ghost)return
 const g=ghost.flight
 while(ghost.index<ghost.actions.length&&Math.floor(ghost.actions[ghost.index]/2)===g.ticks){
  if(!g.input(ghost.actions[ghost.index++]%2)){ghost=null;return}
 }
 if(g.tick(STEP,()=>{})||g.ticks>72000)ghost=null
}
function drawGhost(){
 if(!ghost)return
 const g=ghost.flight
 const x=Math.round(101+g.distance-game.distance)
 if(x< -40||x>440)return
 c.save();c.globalAlpha=.4
 pigeon(x,g.y,g.power?1.45:.99,0,g.size,g.bite,!!g.power)
 c.globalAlpha=.85
 label('Ghost '+g.score,x,g.y-g.radius-26,13,cyan,3,100)
 c.restore()
}
function dailyText(run){
 const d=String(run.day)
 const snacks=run.trailLog.map(n=>['🍔','🍕','🍩','🥦','🌶️','🌟','☕'][n]).join('')
 return 'Fat Pigeon '+d.slice(6)+'.'+d.slice(4,6)+'. '+snacks+'💥 '+run.score+(run.score===1?' point':' points')
}
async function copyText(text,message){
 if(nativeCall("copy",text)){note(message);return}
 try{await navigator.clipboard.writeText(text);note(message)}
 catch{window.prompt('Copy this text',text)}
}
function copyDaily(run){insights.emit('daily_copy');return copyText(dailyText(run),'Daily result copied')}
function challengeText(run){
 const fragment='#seed='+run.seed+'&beat='+run.score+'&ghost='+(replayCode(run.actions)||'none')+(run.legacyPickup?'':'&v=2')
 const link='https://n-kaiser.github.io/fat-pigeon/'+fragment
 return 'I scored '+run.score+' in Fat Pigeon. Race my ghost! '+link
}

async function shareChallenge(){
 const text=challengeText(game)+insights.invite()
 if(nativeCall("challenge",text))return
 try{
  if(navigator.share)await navigator.share({text})
  else await copyText(text,'Challenge copied')
 }catch(error){if(error.name!=='AbortError')note('Sharing unavailable')}
}

function resultImage(){
 const image=document.createElement('canvas')
 image.width=800;image.height=1480
 const screen=c
 try{
  c=image.getContext('2d')
  c.scale(2,2);c.imageSmoothingEnabled=false
  c.lineJoin=c.lineCap='round';c.textAlign='center';c.textBaseline='middle'
  c.drawImage(grid,0,0,400,740)
  label('Fat Pigeon',200,34,31,gold,6)
  recap(true)
  const day=String(game.day)
  const mode=game.mode==='daily'?'Daily • '+day.slice(6)+'.'+day.slice(4,6)+'.':game.target!=null?'Challenge':'Classic'
  stepBox(78,644,244,41,ink)
  label(mode,200,665,19,cream)
  return image
 }finally{c=screen}
}
async function shareResult(){
 insights.emit('image_request')
 try{
  // Build the PNG synchronously to preserve the tap for the native share sheet.
  const data=resultImage().toDataURL('image/png').split(',')[1]
  if(nativeCall('image',data))return
  const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
  const file=new File([bytes],'Fat-Pigeon-'+game.score+'.png',{type:'image/png'})
  try{
   if(navigator.share&&navigator.canShare?.({files:[file]})){
    await navigator.share({files:[file]})
    return
   }
  }catch(error){if(error.name==='AbortError')return}
  download(file,file.name)
  note('PNG download started')
 }catch{note('Image export unavailable')}
}
