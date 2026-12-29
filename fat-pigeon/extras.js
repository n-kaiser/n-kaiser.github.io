const utcDay=()=>Number(new Date().toISOString().slice(0,10).replaceAll('-',''))
const emptyStats=()=>({perfect:0,longest:0,skipped:0,runs:0,food:0,burgers:0,smashes:0,boosts:0,close:0,passes:0,maxDry:0,maxCombo:0,calories:0,coins:0,gas:0,score:0})
let profile={...emptyStats(),xp:0,gear:[0,0,0,0],collection:[],skin:0,owned:[],trail:0,trails:[],party:0,music:true,haptics:true,history:[],name:'BRU',daily:{},tasks:{},badges:[]}
try{Object.assign(profile,JSON.parse(localStorage.pigeon20||'{}'))}catch{}
let saving=true
function weekOf(day){
 const d=String(day),ms=Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6))
 return Math.floor((ms/86400000+3)/7)
}
function remember(run){
 const r=profile.records,week=weekOf(run.day)
 if(!r.day||r.day<run.day){r.day=run.day;r.today=0}
 if(r.day===run.day)r.today=Math.max(r.today,run.score)
 if(!r.week||r.week<week){r.week=week;r.weekly=0}
 if(r.week===week)r.weekly=Math.max(r.weekly,run.score)
 for(const field of ['clock','burgers','boosts','smashes'])r[field]=Math.max(r[field]||0,run[field]||0)
}
if(!profile.records){
 profile.records={}
 profile.history.forEach(remember)
 for(const [day,score] of Object.entries(profile.daily))remember({day:+day,score})
}
function save(){try{localStorage.pigeon20=JSON.stringify(profile)}catch{saving=false}}
const skins=['Bruno','Mafia','King','Astro','Ninja','Chicken','Duck','Rock','Golden','Sorbet','Emerald','Cosmic']
const unlocks=['Always ready','Score 25','Eat 100 burgers','Reach space','Skip 20 snacks in total','Finish 50 runs','500 coins','Smash 50 chimneys','Trigger 25 Chonks in total','Reach level 10','Reach level 30','Reach level 50']
function owned(i){if(i>=9)return level()>= [10,30,50][i-9];return [true,best>=25,profile.burgers>=100,best>=100,profile.skipped>=20,profile.runs>=50,profile.owned.includes(i),profile.smashes>=50,profile.legacyGold||profile.boosts>=25][i]}
const badges=[
 ['First flight','Finish one run',()=>profile.runs],
 ['Thread the needle','Get 5 close calls',()=>profile.close>=5],
 ['Feast','Eat 5 snacks in a row',()=>profile.maxCombo>=5],
 ['Wrecking crew','Smash 10 chimneys',()=>profile.smashes>=10],
 ['Double trouble','Two Chonks in one run',()=>profile.double],
 ['Space cadet','Score 100',()=>best>=100],
 ['Green cloud','Use emergency gas',()=>profile.gas],
 ['Early bird','Complete a daily task',()=>profile.dailyWins]
]
const quests=[['Eat 20 burgers','burgers',20],['Smash 10 chimneys','smashes',10],['Skip 15 snacks','skipped',15],['Two Chonks in one run','boosts',2],['Get 5 close calls','close',5],['Eat 12 snacks','food',12]]
function quest(day){return quests[day%quests.length]}
function finishRun(){
 if(game.demo||game.saved)return
 remember(game)
 game.saved=true;profile.gas+=game.gasUses;profile.runs++
 if(profile.party>0){game.party=true;profile.party--}
 const before=skins.map((_,i)=>owned(i))
 for(const field of ['perfect','skipped','food','coins','smashes','boosts','burgers','calories','passes','close'])profile[field]+=game[field]
 for(const field of ['longest','maxDry','maxCombo'])profile[field]=Math.max(profile[field],game[field])
 profile.double||=game.boosts>=2
 newBest=game.score>best;best=Math.max(best,game.score)
 try{localStorage.pigeonBest=best}catch{}
 const day=game.day, [_,key,limit]=quest(day)
 const old=profile.tasks[day]||0
 profile.tasks[day]=Math.min(limit,['maxDry','boosts'].includes(key)?Math.max(old,game[key]):old+game[key])
 const reward=old<limit&&profile.tasks[day]>=limit
 if(reward){profile.coins+=50;profile.dailyWins=(profile.dailyWins||0)+1}
 if(game.mode==='daily'){
  if(game.score>=(profile.daily[day]||0))
   profile.lastDaily={day,score:game.score,trailLog:game.trailLog.slice()}
  profile.daily[day]=Math.max(profile.daily[day]||0,game.score)
 }
 const oldLevel=level()
 game.xp=game.score*3+game.food*2+game.close+game.boosts*10
 profile.xp+=game.xp
 const levels=level()-oldLevel
 profile.coins+=levels*25
 game.payout=game.coins+levels*25+(reward?50:0)
 game.resultAge=0
 const unlocked=skins.filter((n,i)=>owned(i)&&!before[i])
 const earned=badges.filter(([n,,check])=>check()&&!profile.badges.includes(n))
 profile.badges=badges.filter(b=>b[2]()).map(b=>b[0])
 game.notices=[...(levels?["Level "+level()+" • +"+levels*25+" coins"]:[]),...unlocked.map(n=>n+' unlocked'),...(reward?['Daily task +50 coins']:[]),...earned.map(([n])=>'Badge • '+n)]
 game.noticeAge=0
 profile.history.unshift({score:game.score,mode:game.mode,day,name:profile.name,seed:game.seed})
 profile.history.length=Math.min(60,profile.history.length)
 insights.finish(game,newBest,reason)
 save()
}
const skinTones=Array.from({length:12},()=>[])
function colourForSkin(skin,v){
 return [null,[v*.6,v*.61,v*.75],[v*1.13,v*.72,v*.45],[v*.7,v*1.1,248],[v*.42,v*.44,v*.55],[v+44,v+44,v+34],[255,v+28,v*.3],[v*.83,v*.84,v*.9],[Math.min(255,153+v*.72),35+v*.83,Math.max(9,(v-153)*1.15)],[255,v*.62,v*.85],[v*.35,v+40,v*.78],[v*.82,v*.44,255]][skin]
}
function costume(skin,head){
 const k='#201735',w='#fff4ce',g='#ffbf25',b='#32679b',r='#f84863'
 const palette={k,w,g,b,r,t:cyan,l:'#b0b9d0',p:'#ae62db'}
 const art=[
 [],['..kkkkkkkk..','..kkkkkkkk..','..rrrrrrrr..','kkkkkkkkkkkk'],
 ['g....g....g','gg..ggg..gg','ggggggggggg','grgggtgggrg','kkkkkkkkkkk'],
 ['...lllllll...','..llwwtttll..','.llttbbbblll.','llbbbbbbbbbll'],
 ['rrrrrrrrrrrrr','rrrwwrrrrrrrr','kkrrrrrrrrrkk'],
 ['..rr..rr...','..rrr.rrr.r','.rrrrrrrrrr','rrrrrrrrrrr'],
 ['...ggg.....','..gggggg...','.ggwwggggg.'],
 ['...lllll..','..lwwllll.','.llllllbbl','llbbbllllb'],
 ['..ggg..ggg..','..gwg..gwg..','..gggggggg..','gggggggggggg']
 ]
 if(!skin)return
 const data=pen.getImageData(0,0,88,88)
 const rgb=data.data
 for(let j=0;j<rgb.length;j+=4)if(rgb[j+3]&&rgb[j+2]>rgb[j]&&rgb[j]>70){
  const v=rgb[j]
  const tones=skinTones[skin]
  const tone=tones[v]??=colourForSkin(skin,v)
  rgb.set(tone,j)
 }
 pen.save();pen.resetTransform();pen.putImageData(data,0,0);pen.restore()
 const {left,brim,small,y,weight}=head
 const collar=y+(small?8:12)+(gear(1)===4?4:0)
 if(skin===1){
  stamp(['kw..wk','kwwwwk','.krrk.','..rr..','.krrk.','.krrk.','..kk..'],left-5,collar,palette)
 }
 if(skin===4){
  stamp(['rr..........rr','.rrrr....rrrr.','..rrrrrrrrrr..','....rrwwrr....','......rr......'],left-9,collar-1,palette)
  stamp(['rrrrrr.','..rrrrr','rrrr...'],left-13,collar+1,palette)
 }
 if(skin>=9){
  const colors={...palette,m:'#34f5ad',d:'#0d7960',s:'#ff678c',v:'#5c36b2'}
  const emblem=[
   ['..krk..','.kwswk.','kwwsswk','ksssssk','.kgggk.','..kgk..','...k...'],
   ['..kkk..','.kwmmk.','kwmmmmd','.kmmdk.','..kdk..','...k...'],
   ['...kkk...','..kvvtk..','.kvllttwk','ttwwwttk.','ktttvvk..','..kkkk...']
  ][skin-9]
  const x=-Math.round(5+weight*1.35)
  stamp(emblem,x-2,Math.round(weight*.8)+(gear(1)===4?3:0),{...colors,o:'#b26436'})
  for(let i=0;i<3;i++)dot(x+6+i*3,Math.round(6+weight)+i%2*2,skin===9?[cyan,cream,g][i]:w,skin===9?2:1)
  if(!gear(0)){
   const crown=[
    ['......mm..','....rr....','...rsrr...','...rrrs...','..wwwwww..','.wwswwsw..','wwwwwwwwww','ss..sss..s','.s...ss...'],
    ['.....m.....','....mwm....','m...mwm...m','wm.mwmmd.mw','mwmwmmmdmwm','.mmmmmmdmd.','..ddddddd..'],
    ['.....g.....','..v..w..v..','.vwwvvvttv.','vwwvvvvvttv','tttvvvvtttt','..ttttttt..']
   ][skin-9]
   stamp(crown,left-6,brim+1-crown.length,colors)
  }
  return
 }
 if(skin===3){dot(-13,1,b,5,6);dot(-12,2,cyan,3,2)}
 if(skin===7){
  stamp(['lllkk','..llk','...kl'],-9,2,palette)
  stamp(['lkk','kl.','lkk'],8,7,palette)
 }
 if(skin===8){
  const x=-5-Math.round(weight*1.3),v=3+Math.round(weight*.65)
  stamp(['..w..','.whw.','wwwww','.whw.','..w..'],x-2,v-2,{w:'#fffbd6',h:'#ffffff'})
  dot(x+4,v+2,'#fff4aa',3);dot(x+7,v+3,'#fff4aa',2)
  dot(left-6,y-3,'#fff5ae',3)
 }
 if(gear(0))return
 if(skin===1){
  const hat=['....kk..kk....','...ksskkssk...','...khsssstk...','...khsssstk...','...krrrrrrk...','kkksrrrrrrskkk','kksssssssssskk']
  stamp(hat,left-8,brim-6,{k:'#211832',s:'#39334d',h:'#665977',t:'#2c243c',r:'#e54158'})
  if(!small)dot(left-10,brim,k,19)
  return
 }
 const hat=art[skin],x=left-Math.ceil(hat[0].length/2)
 if(skin===4)stamp(['rrrrrrr...','...rrrrrrr','rrrrr.....','..rrrrr...'],x-7,brim-1,palette)
 stamp(hat,x,brim-hat.length+1,palette)
 if(skin===6)stamp(['.bbb.','bwwwb','btttb','bbbbb'],x-1,brim-3,palette)
 if(skin===8)stamp(['...g...','..gwg..','.gwwwg.','..gwg..','...g...'],x+2,brim-6,palette)
}
const foodArt=[
 [],['kkkkkkkkkkkk','koyyyyyyyook','.krrrrrrrrk.','.kyyrryyyyk.','..kyyyyrrk..','..krryyyrk..','...kyyryk...','...kyyyyk...','....kyyk....','....kyyk....','.....kk.....'],
 ['...kkkkkk...','..kppwpppk..','.kprpppptpk.','kppppkkppwpk','kpwpkkkkpppk','kptpkkkkprpk','kppppkkppppk','koppwrpptp ok'.replace(' ',''),'.kooopp oook.'.replace(' ',''),'..kookoook..','...kkkkkk...'],
 ['....kkkk....','..kkggggkk..','.kggggggggk.','kggtggttgggk','kggggggggggk','.kddgggdddk.','..kkggggkk..','....kggk....','....kggk....','....kggk....','....kkkk....'],
 ['........kkg.','.......kggk.','......krrrk.','.....krwrrk.','.....krwrrk.','....krrrrk..','...krrrrk...','..krrrrk....','kkrrrkk.....','kkkkk.......'],
 [],['...w..w....','..w..w.....','...w..w....','kkkkkkkkkk.','kbbbbbbbbkk','kwwwwwwwkwk','kwrrrwwwkwk','kwwrwwwk kk'.replace(' ',''),'.kwwwwwk...','..kkkkk....']
]
function snack(g){
 const n=g.kind
 if(!n||n===5){
  if(n){oval(g.x,g.snack,23,23,'#ffdd4c99');shine(g.x+19,g.snack,2,gold)}
  burger(g.x,g.snack,1)
  if(n){box(g.x-13,g.snack-9,26,16,'#ffed2677');shine(g.x,g.snack,1)}
  return
 }
 pen.clearRect(-44,-44,88,88)
 stamp(foodArt[n],-6,-5,{k:ink,o:'#ee8826',w:cream,r:'#ee3457',p:'#ff85bc',t:cyan,g:'#89d54c',y:gold,d:'#387765',b:'#7e4142'})
 blit(g.x,g.snack,3)
}
const skies=[['#609cea','#91d5fa','#ffe2ac','#fff7b8'],['#6358b9','#aa7cde','#f598bf','#ffdb94'],['#090d35','#201567','#3049ab','#c442bd'],['#4774ae','#92c9f8','#cbf3ff','#fffaff'],['#37173c','#9d2950','#ff7535','#ffca50'],['#070825','#211046','#4f297f','#b744a7']]
function landscape(n,d){
 if(n===1){
  if(state==="home")return
  const x=390-(d*.06)%450,y=188+14*Math.sin(t)
  oval(x,y,16,20,'#ff755c',2);oval(x,y,7,20,cream)
  box(x-5,y+22,10,8,'#713552')
 }
 if(n===3||n===4){
  for(let i=0;i<72;i++)box((480+i*61+Math.sin(t+i)*9)%410,(i*79+(n===3?d:1e6-d)*.35)%700,3,4,n===3?'#ffffffbe':gold)
 }
 if(n===4){
  path('M70 600L218 362H262L385 600Z','#502039')
  path('M185 413L218 362H262L305 450L252 386L240 448L223 381Z','#ff6134')
  box(220,361,44,6,gold)
 }
 if(n===5){
  for(let i=0;i<120;i++)box((i*43+500000-d*.09)%400,i*83%690,2,2,cream)
  oval(289,236,54,54,'#d673bf');oval(279,227,45,45,'#fcacbc')
  oval(289,236,85,14,null,6,-.31)
  path('M0 662L80 626L160 658L252 565L400 649V700H0Z','#52377d')
 }
}
const particles=[]
let previousWorld=0,transition=0
const backdrop=document.createElement('canvas');backdrop.width=400;backdrop.height=740
let callout='',callTime=0,worldTime=0,shakeTime=0
function spray(x,y,col,count=6){
 for(let i=0;i<count;i++)particles.push({x,y,col,life:.5+Math.random()*.2,vx:-30-Math.random()*140,vy:Math.random()*130-65})
}
function tickFX(dt){
 for(let i=particles.length-1;i>=0;i--){
  const q=particles[i];q.life-=dt;q.x+=dt*q.vx;q.y+=dt*q.vy
  if(q.life<=0)particles.splice(i,1)
 }
 transition-=dt;callTime-=dt;worldTime-=dt;shakeTime-=dt
}
function banner(s){callout=s;callTime=.74}
function effects(){
 for(const q of particles)box(Math.floor(q.x),Math.floor(q.y),Math.ceil(q.life*9),Math.ceil(q.life*7),q.col)
 if(state!=='play')return
 if(worldTime>0&&!game.power)label(WORLDS[game.world],200,99,20,cream,5,330)
 if(callTime>0)label(callout,155,Math.max(150,game.y-game.radius-54+callTime*18),16,gold,5,274)
 if(game.size>=5.7&&!game.power)label('One more bite!',200,680,19,gold,5)
 if(game.size>=2.7&&!game.power&&!game.gas)label('Hold for gas',200,714,15,cream,4)
 if(game.record){shine(238,39,1,gold)}
 if(game.fast)spray(66,game.y,'#ff732a',1)
 if(game.world===3&&Math.sin(t*28)>.75)spray(74,game.y,cream,1)
 if(game.world===4&&Math.sin(t*28)>.75)spray(74,game.y,'#ff9332',1)
 if(game.world===5)shine(51,game.y+4,1,cyan)
}
