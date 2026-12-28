let page='',buttons=[],selected=profile.skin,toast='',until=0,historyTab=false
const params=new URLSearchParams(location.search||String(location.hash||'').slice(1))
let challenge=Number(params.get('seed'))>>>0,target=Number(params.get('beat'))>>>0
function note(s){toast=s;until=performance.now()+2000}
function toastUI(){
 if(performance.now()<until){
  const y=state==="over"&&!page?580:680
  panel(44,y,312,36,ink);label(toast,200,y+19,15,cream,0,290)
 }
}
function action(x,y,w,h,fn){buttons.push({x,y,w,h,fn})}
function chip(x,y,w,text,fn,active=false,h=38){
 panel(x,y,w,h,active?'#ffbf48':'#533679')
 label(text,x+w/2,y+h/2+1,16,active?ink:cream,0,w-12)
 action(x-2,y-2,w+4,h+7,fn)
}
let firstPrivacy=false
function openPage(name){
 firstPrivacy=name==='Privacy'&&page!=='Settings'
 if(['Pigeon shop','Trail shop','Wardrobe'].includes(name))insights.shop('shop',name)
 menuSince=performance.now();page=name;if(name==='Pigeon shop')preview=profile.gear[category];buttons=[];if(page==='Wardrobe')selected=profile.skin
 historyTab=false
}
function home(){
 title();panel(16,15,118,36,'#352859');trophy(33,33);label('Best '+best,86,34,15,cream,0,80)
 panel(146,15,104,36,'#754377');action(140,8,114,50,()=>openPage('Pigeon shop'))
 oval(165,33,9,10,gold,2);box(163,28,3,10,'#ffeaa2');label(profile.coins,200,34,15,cream,0,47);label('+',235,34,18,gold)
 for(const [x,y,k] of [[37,89,2],[337,268,2],[294,393,2],[362,126,1],[80,270,1]])shine(x,y,k)
 chip(264,15,65,'Help',()=>openPage('Guide'),false,36)
 chip(82,407,236,'Lv '+level()+' • '+ranks.filter(([l])=>level()>=l).at(-1)[1],()=>openPage('Levels'),false,36)
 label(challenge?'Beat '+target+' points':'Tap to flap',200,474,19,cream,5)
 primary(challenge?'Challenge':'Play',522)
 action(65,490,270,66,()=>start('classic'))
 chip(29,570,184,'Daily challenge',()=>openPage('Daily'))
 if(challenge&&location.protocol==='https:'&&/iPhone|iPad|iPod/.test(navigator.userAgent)){
  chip(225,570,146,'Open in app',()=>{location.href='fatpigeon://challenge?'+String(location.hash.slice(1)||location.search.slice(1))},true)
 }
 else chip(225,570,146,'Try Chonk',()=>start('demo'))
 const tabs=['Pigeon shop','Awards','Stats','Personal Records','Settings']
 const names=['Shop','Awards','Stats','Records','Setup']
 const glyphs=[
 ['1100011','1110111','1111111','0111110','0111110','0111110','0111110'],
 ['0011100','0111110','0111110','0011100','0010100','0110110','1100011'],
 ['0000011','0000011','0011011','0011011','1011011','1011011','1011011'],
 ['0011100','0011100','0011100','1111100','1111111','1111111','1111111'],
 ['0011100','1111111','1100011','1100011','1100011','1111111','0011100']]
 for(let i=0;i<5;i++){
  const x=18+74*i;panel(x,632,66,61,'#382658')
  icon(glyphs[i],x+23,643,i===1?gold:cyan)
  label(names[i],x+33,680,12,cream,0,59)
  action(x,627,70,74,()=>openPage(tabs[i]))
 }
 if(!saving)label('Storage unavailable',200,718,13,cream,4)
}
function listRow(y,l,r,col=gold){
 stepBox(36,y,328,37,'#241a41')
 label(l,144,y+21,14,cream,0,201);label(r,301,y+21,15,col,0,106)
}
function menu(){
 scene();box(0,0,400,740,'#1f113ac9')
 panel(17,51,366,635,'#3a285d')
 label(page,200,94,25,gold,0,329)
 chip(106,619,188,firstPrivacy?'Not now':'Back',()=>openPage(page==='Trail shop'?'Pigeon shop':page==='Privacy'&&!firstPrivacy?'Settings':''))
 if(page==='Pigeon shop'){shop()}else if(page==='Levels'){levelsPage()}else if(page==='Trail shop'){trailMenu()}else if(page==='Wardrobe'){
  const i=selected
  chip(97,113,206,'Shop • '+profile.coins+' coins',()=>openPage('Pigeon shop'),false,32)
  stepBox(43,164,314,230,'#9867bd')
  for(let k=0;k<12;k++)shine(65+k*67%274,182+k*83%193,1,k%2?gold:cream)
  pigeon(204,290,2,0,4.3)
  chip(53,411,62,'-',()=>selected=(selected+skins.length-1)%skins.length)
  chip(285,411,62,'+',()=>selected=(selected+1)%skins.length)
  label(skins[i],200,432,20,cream)
  label((i+1)+' of '+skins.length,200,477,14,cyan)
  label(owned(i)?'Unlocked':unlocks[i],200,510,16,cream,0,304)
  chip(82,543,236,profile.skin===i?'Equipped':owned(i)?'Equip':i===6?'Buy for 500':'Locked',()=>{
   if(!owned(i)){
    if(i!==6||profile.coins<500)return note(unlocks[i])
    profile.coins-=500;profile.owned.push(i);insights.shop('buy',skins[i],500)
   }
   profile.skin=i;insights.shop('equip',skins[i]);save();note(skins[i]+' equipped')
  },owned(i)||i===6&&profile.coins>=500)
 }else if(page==='Awards'){
  badges.forEach(([name,how,check],i)=>{
   const y=130+i*58;stepBox(37,y,326,52,'#251c40')
   if(check())trophy(60,y+26);else box(55,y+20,10,10,'#735d91')
   label(name,209,y+16,15,check()?gold:cream)
   label(how,209,y+37,13,'#d7b6fd',0,252)
  })
 }else if(page==='Stats'){
  ;[['Best',best],['Flights',profile.runs],['Snacks',profile.food],['Burgers',profile.burgers],['Chimneys',profile.smashes],['Chonks',profile.boosts],['Close calls',profile.close],['Best combo',profile.maxCombo],['Daily tasks',profile.dailyWins||0],['Perfects',profile.perfect],['Perfect streak',profile.longest],['Calories',profile.calories]].forEach(([a,b],i)=>listRow(116+i*41,a,b))
 }else if(page==='Settings'){
  ;[['Music','music'],['Sound effects','sound'],['Vibration','haptics']].forEach(([name,key],i)=>{
   const on=key==='sound'?sound:profile[key]
   chip(46,157+70*i,308,name+' '+(on?'ON':'OFF'),()=>{
    if(key==='sound')act('mute')
    else {profile[key]=!profile[key];save();if(key==='haptics')vibrate(50)}
   },on)
  })
  label('Pilot initials',200,414,16,cream)
  for(let i=0;i<3;i++)chip(85+i*80,442,68,profile.name[i],()=>{
   const chars=profile.name.split('')
   chars[i]=String.fromCharCode(65+(chars[i].charCodeAt(0)-64)%26)
   profile.name=chars.join('');save()
  })
  label('Tap a letter to change it',200,514,13,cream)
  chip(46,552,308,'Privacy • Analytics '+(insights.consent?'ON':'OFF'),()=>openPage('Privacy'))
 }else if(page==='Privacy'){
  const active=insights.consent,remote=insights.cloud
  label(remote?'PostHog EU':'On this device',200,147,20,cyan)
  const details=['Help improve game balance','Random install and session IDs','Flights, scores, shop and shares','Device class, errors and version',
   remote?'Send events to PostHog EU':'Local event log only',
   'No names or replay inputs','Ad timing is simulated locally','No ads. Change in Setup.',
   'Turning off clears local events',remote?'Sent events remain on server':'Export only when you choose']
  details.forEach((line,i)=>label(line,200,190+i*24,14,cream,0,308))
  chip(44,439,149,'Allow',()=>{if(!active)insights.setConsent(true);if(firstPrivacy)openPage('')},!!active)
  chip(207,439,149,active?'Turn off':'Decline',()=>{insights.setConsent(false);if(firstPrivacy)openPage('')},active===false)
  label(active?'Analytics on':'Analytics off',200,509,16,gold)
  if(active)chip(55,545,290,'Export '+insights.count+' events',()=>insights.exportData())
 }else if(page==='Daily'){
  const d=utcDay(),[name,,goal]=quest(d),n=profile.tasks[d]||0
  label(new Date().toISOString().slice(0,10)+' UTC',200,144,16,cyan)
  trophy(200,199)
  label('Same route for everyone',200,246,16,cream)
  if(profile.lastDaily?.day===d&&profile.lastDaily.score===profile.daily[d])chip(55,579,290,'Copy daily best',()=>copyDaily(profile.lastDaily),false,30)
  listRow(276,'Daily best',profile.daily[d]||0)
  label('Bonus in any run',200,358,14,cyan)
  label(name,200,395,16,cream,0,310)
  stepBox(65,419,270,15,ink);box(68,422,264*n/goal,9,gold)
  label(n+' of '+goal+'   +50 coins'+(n>=goal?' earned':''),200,462,15,gold)
  chip(64,524,272,'Start daily run',()=>start('daily'),true)
 }else if(page==='Guide'){
  ;['Tap or press Space to flap','Aim your face at snacks','No energy? Game over!','Hold at high weight for gas','Chonk burgers add 0.25s','Center pass earns a coin','3 perfect passes +1 point','Close call +1 point','Snack streaks add weight'].forEach((s,i)=>label(s,200,119+i*19,16,cream,0,319))
  FOODS.forEach((s,i)=>{
   const y=296+i*43
   snack({kind:i,x:59,snack:y+14})
   label(s,158,y+14,16,gold,0,122);label(['Energy','Light snack','Big gain','Slim down','Speed','Chonk now','Fast wings'][i],288,y+14,16,cream,0,122)
  })
 }else if(page==='Personal Records'){
  chip(41,129,151,'Best flights',()=>historyTab=false,!historyTab)
  chip(208,129,151,'Recent',()=>historyTab=true,historyTab)
  if(historyTab){
   profile.history.slice(0,10).forEach((r,i)=>listRow(182+i*41,String(r.day).slice(6)+'.'+String(r.day).slice(4,6)+' • '+r.mode,r.score))
   if(!profile.history.length)label('Your first flight awaits',200,344,17,cream)
  }else{
   const day=utcDay(),r=profile.records
   const seconds=Math.floor(r.clock||0)
   ;[['All-time score',best],['Today',r.day===day?r.today:0],['This week',r.week===weekOf(day)?r.weekly:0],
     ['Longest flight',Math.floor(seconds/60)+'m '+seconds%60+'s'],['Most burgers',r.burgers||0],
     ['Most Chonks',r.boosts||0],['Most chimneys smashed',r.smashes||0],['Perfect streak',profile.longest]]
    .forEach(([name,value],i)=>listRow(188+i*47,name,value,i<3?gold:cyan))
   label('Weeks start Monday • UTC',200,581,13,cream,0,316)
  }
 }
}
function resultExtras(){
 if(state!=='over'||game.demo)return
 return recap()

}

// Cosmetics are local only and never enter the replay or collision engine.
const trails=[['Classic',0],['Stardust',150],['Hearts',300],['Frost',450],['Rainbow',750]]
function trailFX(id,x,y,k){
 if(!id)return
 const colors=['#ff7196','#ffad58','#fff08d','#49eab4','#61c9ff','#cca2ff']
 for(let j=0;j<9;j++){
  const f=(t*1.45+j/9)%1
  const u=Math.round(x-f*87*k),v=Math.round(y+Math.sin(j*7+t*6)*f*17*k)
  const size=Math.max(1,Math.round((1-f)*2*k))
  if(id===1)shine(u,v,size,j%2?gold:cream)
  if(id===2)icon(['01010','11111','11111','01110','00100'],u,v,j%2?'#ff487e':'#ffb3e0',size)
  if(id===3){shine(u,v,size,cyan);box(u-1,v-1,3,3,cream)}
  if(id===4)for(let i=0;i<6;i++)box(u,y+i*3-9+Math.round(Math.sin(t*7+f*4)*4),Math.ceil(k*10),3,colors[i])
 }
}
function fireworks(age){
 for(let b=0;b<5;b++){
  const f=(age-b*.13)*1.7
  if(f<0||f>=1)continue
  for(let j=0;j<22;j++){
   const a=j*2*Math.PI/22
   const x=68+b*66+Math.cos(a)*f*92,y=154+(b*153)%407+Math.sin(a)*f*92+f*f*42
   box(x,y,Math.ceil(6*(1-f)),5,[gold,cyan,pink,cream][(j+b)%4])
  }
 }
}
function trailMenu(){
 label(profile.coins+' coins',200,132,18,gold)
 label('Permanent flight trails',200,167,15,cream)
 trails.forEach(([name,price],i)=>{
  const y=191+i*58,has=i===0||profile.trails.includes(i)
  stepBox(35,y,330,52,ink)
  if(i)trailFX(i,103,y+25,.65)
  else{for(let n=0;n<3;n++)box(60+n*8,y+16+n*8,20,3,cream)}
  label(name,160,y+26,14,cream)
  chip(220,y+7,132,profile.trail===i?'Active':has?'Equip':'Buy '+price,()=>{
   if(!has){
    if(profile.coins<price)return note('Need '+(price-profile.coins)+' more coins')
    profile.coins-=price;profile.trails.push(i);insights.shop('buy','Trail '+name,price)
   }
   profile.trail=i;insights.shop('equip','Trail '+name);save();note(name+' equipped')
  },profile.trail===i)
 })
 label('Crash fireworks • '+profile.party+' left',200,508,15,cream)
 chip(64,530,272,'5 flights for 25 coins',()=>{
  if(profile.coins<25)return note('Need '+(25-profile.coins)+' more coins')
  profile.coins-=25;profile.party+=5;insights.shop('buy','Fireworks',25);save();note('Fireworks ready')
 })
 label('Looks only • No score bonus',200,595,13,cyan)
}

const ranks=[[1,'Baby Pigeon'],[5,'Bread Hunter'],[10,'Burger Bandit'],[15,'Professional Chonk'],[20,'Flying Potato'],[30,'Lord of the Wings'],[40,'Gravity Defier'],[50,'The Chonkinator'],[75,'Absolute Unit'],[100,'God of Chonk']]
const threshold=l=>(l-1)*(80+5*l)
function level(xp=profile.xp){let l=1;while(l<100&&xp>=threshold(l+1))l++;return l}
function progress(y,xp=profile.xp){
 const l=level(xp),f=l===100?1:(xp-threshold(l))/(threshold(l+1)-threshold(l))
 stepBox(52,y,296,14,ink);box(57,y+4,Math.round(286*f),6,cyan)
 label('Lv '+l+' • '+(l===100?'Max level':(threshold(l+1)-xp)+' XP to next'),200,y+31,15,cream)
}
function levelsPage(){
 label(profile.xp+' XP • 25 coins per level',200,135,16,gold,0,320)
 ranks.forEach(([l,name],i)=>{
  const y=161+i*37
  stepBox(36,y,328,32,ink)
  label(l,69,y+16,16,level()>=l?gold:cream)
  label(name,211,y+16,16,level()>=l?cyan:cream,0,217)
  if([10,30,50].includes(l))shine(338,y+16,2,gold)
 })
 label('Skin rewards at 10, 30 and 50',200,547,15,gold)
 progress(564)
}
const categories=['Hats','Faces','Death FX','Chonk FX']
const catalog=[
 [['None',0],['Headphones',250],['Cowboy',350],['Top hat',500],['Viking',750],['Princess',1000],['Chef',600]],
 [['None',0],['Shades',100],['Moustache',150],['Monocle',300],['Gold chain',1500]],
 [['Classic',0],['Confetti',150],['Burger rain',400],['Black hole',600],['Gold rain',850],['Rainbow',1000],['Skull',1200]],
 [['Classic',0],['Supernova',400],['Lightning',650],['Golden Chonk',950]]
]
let category=0,preview=0
function gear(i){if(page==='Wardrobe')return 0;return page==='Pigeon shop'&&category===i?preview:profile.gear[i]}
function shop(){
 const items=catalog[category],key=category+'-'+preview
 const [name,price]=items[preview],has=!price||profile.collection.includes(key),active=profile.gear[category]===preview
 label(profile.coins+' coins',200,130,18,gold)
 categories.forEach((s,i)=>chip(34+(i%2)*171,154+Math.floor(i/2)*46,161,s,()=>{category=i;preview=profile.gear[i]},category===i))
 stepBox(37,251,326,148,'#564181')
 c.save();c.beginPath();c.rect(37,251,326,148);c.clip()
 if(category===2&&preview===5)rainbow(200,330,t%1.2)
 if(category===3)aura(preview,200,330,t%1.1)
 if(category===2&&preview===3)blackHole(200,327,(t%1.65)-.34,4)
 else{
  pigeon(200,337,1.14,0,4,1,category===3)
  if(category===2&&preview!==5)burst(preview,200,330,t%1.2)
 }
 c.restore()
 chip(38,409,52,'-',()=>preview=(preview+items.length-1)%items.length)
 chip(310,409,52,'+',()=>preview=(preview+1)%items.length)
 label(name,200,429,19,cream,0,207)
 chip(57,464,286,active?'Equipped':has?'Equip':'Buy • '+price+' coins',()=>{
  if(!has){
   if(profile.coins<price)return note('Need '+(price-profile.coins)+' more coins')
   profile.coins-=price;profile.collection.push(key);insights.shop('buy',name,price)
  }
  profile.gear[category]=preview;insights.shop('equip',name);save();note(name+' equipped')
 },active||has||profile.coins>=price)
 chip(34,520,161,'Skins',()=>openPage('Wardrobe'))
 chip(205,520,161,'Trails',()=>openPage('Trail shop'))
 label('Cosmetics only • No score bonus',200,585,15,cyan)
}
function accessories({left,right,y,brim,small,weight}){
 const hat=gear(0),face=gear(1)
 if(!hat&&!face)return
 const colors={k:'#20172e',w:cream,g:gold,r:pink,b:'#9c553e',t:cyan,l:'#c5bde6'}
 const shapes=[[],['....kkkkkkkk....','..kkttttttttkk..','.ktk........ktk.','ktk..........ktk','ktk..........ktk','ktk..........ktk','ktk..........ktk','ktk..........ktk','ktk..........ktk','ktk..........ktk','ktk..........ktk','ktk..........ktk'],
 ['....bb....bb....','...bbbbbbbbb....','...bbbbbbbbbb...','...kkkkkkkkkk...','bbbggggggggggbbb','.bbbbbbbbbbbbbb.'],
 ['..kkkkkkkkkkkk..','...klkkkkkkkk...','...klkkkkkkkk...','...kkkkkkkkkk...','...rrrrrrrrrr...','...rrrrrrrrrr...','kkkkkkkkkkkkkkkk'],
 ['ww............ww','.ww..llllll..ww.','.wwwllggllllwww.','..llllggllllll..','..lggggggggggl..','..llggggggggll..'],
 ['g......gg......g','gg....grrg....gg','.gg..ggrrgg..gg.','.gggggggggggggg.','..ggrggttggrgg..','..gggggggggggg..'],
 ['.....wwwwww.....','..wwwlwwwwlwww..','.wwwwwwwwwwwwww.','wwwwwwwwwwwwwwww','.wwwlwwwwwwlwww.','...wlwwwwwwlw...','...wwwwwwwwww...','...llllllllll...']]
 if(hat===1){
  const x=left-(small?9:12),end=right-3
  const width=end-x
  for(let i=0;i<=width;i++){
   const d=Math.min(i,width-i)
   const top=brim-4+(d===0?4:d===1?3:d===2?2:d<5?1:0)
   dot(x+i,top,colors.k,1,4)
   dot(x+i,top+1,cyan,1,2)
  }
  dot(x,brim+1,colors.k,3,y-brim-1)
  dot(x+1,brim+2,cyan,1,y-brim-2)
  stamp(['..kkkk..','.kttttk.','ktwwtttk','ktthhhtk','kthhhhtk','kthhhhtk','.kttttk.','..kkkk..'],x-3,y-3,{...colors,h:'#32619e'})
 }else if(hat===4){
  stamp(['......kkkkkkkkk......','k....kllwwgllbbk....k','wk..kllwwlgllbbbk..kw','wwkkllwwwlglllbbbkkww','.wwkglllllglllllgkww.','..kkgggggggggggggkk..','...kkgkkkgkkkgkkk....'],left-10,brim-6,{...colors,b:'#42507a'})
  for(const side of [-1,1]){
   const horn=['kg....','kwk...','kwwk..','.kwwkk','..kwwg','...kgg','....kk']
   stamp(side===1?horn.map(row=>[...row].reverse().join('')):horn,left+(side===1?7:-12),brim-9,colors)
  }
 }else if(hat)stamp(shapes[hat],left-8,brim+1-shapes[hat].length,colors)
 if(face===1){
  dot(left,y-1,colors.k,right-left,2)
  const wide=right-left>7
  const lens=!wide?['kkkkkkk','ktkkkkk','kktkkkk','.kkkkk.','..kkk..']:
   ['kkkkkkkkk','kttkkkkkk','kkttkkkkk','kkktkkkkk','kkkkkkkkk','.kkkkkkk.','..kkkkk..']
  for(const u of [left,right])stamp(lens,u-(wide?4:3),y-(wide?3:2),colors)
 }
 if(face===2){
  // Mirror two curled tips around the beak, leaving the tongue visible.
  const mid=left+(small?5:7),base=y+(small?5:6)
  const curl=small?['.kk......','kk....kk.','kbk..khhk','.kkbbbbkk','..kkkkk..']:
   ['..........','.kk.......','k.....kkk.','kk...khhkk','.kkkkbbbkk','..kkbbbkk.','....kkk...']
  const fur={k:'#211832',b:'#4c2c38',h:'#855042'}
  stamp(curl,mid-curl[0].length,base-2,fur)
  stamp(curl.map(row=>[...row].reverse().join('')),mid+1,base-2,fur)
 }
 if(face===3){
  const r=small?4:5
  for(let j=0;j<9;j++)dot(right+r+1+Math.round(Math.sin(j*.4)*2),y+j,colors.k,2,2)
  for(let j=0;j<10;j+=2)dot(right+r+1+Math.round(Math.sin(j*.4)*2),y+j,gold)
  for(let i=-r-1;i<=r+1;i++)for(let j=-r-1;j<=r+1;j++){
   const d=Math.round(Math.hypot(i,j))
   if(right+i>left+2&&(Math.abs(i)>2||Math.abs(j)>2)&&Math.abs(d-r)<=1)dot(right+i,y-1+j,d===r?(j<0?'#ffe681':'#efa020'):colors.k)
  }
 }
 if(face===4){
  const span=8+Math.round(weight*1.6),mid=left-2,base=y+(small?7:10)
  const drop=Math.round(3+weight*.55)
  for(let layer=0;layer<2;layer++)for(let i=-span;i<=span;i++){
   const v=base+Math.round(drop*(1-(i/span)**2))
   if(!layer)dot(mid+i-1,v-1,colors.k,3,5)
   else{
    dot(mid+i,v,i%4===0?'#b66516':'#ffbe20',1,3)
    if(i%4)dot(mid+i,v,'#fff49a')
   }
  }
  stamp(['.kkk.','kgggk','kgwgk','kgggk','.kkk.'],mid-2,base+drop+2,colors)
 }
}
function ring(x,y,r,col){
 for(let i=0;i<48;i++)box(Math.round(x+r*Math.cos(i*Math.PI/24)),Math.round(y+r*Math.sin(i*Math.PI/24)),4,4,col)
}
function aura(id,x,y,s){
 if(s<.36)ring(x,y,32+s*340,cream)
 const shop=page==='Pigeon shop'
 for(let i=0;id&&i<18;i++){
  const a=i*Math.PI/9+s*2,r=(shop?81:111)+7*Math.sin(i*9+s*22)
  const u=Math.round(x+Math.cos(a)*r),v=Math.round(y+Math.sin(a)*r*(shop?.69:.94))
  if(id===2)icon(icons.bolt,u-7,v-8,i%2?cream:cyan,2)
  else if(id===3){shine(u,v,3,'#fd942a');shine(u,v,2,gold);shine(u,v,1,cream)}
  else{
   for(let j=0;j<4;j++)box(Math.round(u+j*5*Math.cos(a)),Math.round(v+j*5*Math.sin(a)),4,4,j%2?pink:cyan)
   shine(u,v,2,cream)
  }
 }
}
// Shared by the shop and the crash scene. Draw in integer pixel steps.
function blackHole(x,y,s,size){
 const age=Math.max(0,s)
 const pull=clamp01(age/.72)
 const open=1-(1-clamp01(age/.28))**3
 const close=clamp01((age-.82)/.24)
 const scale=open*(1-close*close)
 const cx=x+24*open,cy=y+(Math.max(72,Math.min(646,y-4))-y)*open
 const snap=v=>2*Math.round(v/2)
 const colors=['#7138cb','#bd53ff','#ff63ac','#ffb252','#fff6c1']
 if(scale>.02){
  // Dust streams accelerate toward the dark core.
  for(let i=0;i<38;i++){
   const f=(i*.618+age*(.88+i%4*.09))%1
   const r=(37+113*(1-f)**2)*scale,a=i*2.4+f*f*5
   const u=snap(cx+r*Math.cos(a)),v=snap(cy+r*(.52*Math.sin(a)-.2*Math.cos(a)))
   if(i%8===0)shine(u,v,1,cream)
   else box(u,v,i%4?3:5,3,colors[i%5])
  }
  function disk(front){
   for(let j=0;j<5;j++){
    const r=(89-j*12)*scale
    for(let i=0;i<100;i++){
     const a=(i/99+(front?0:1))*Math.PI
     const u=r*Math.cos(a),v=r*.19*Math.sin(a)-u*.24
     const bright=Math.sin(a*7-age*20+j*4)>.58
     box(snap(cx+u)-2,snap(cy+v)-2,4,4,colors[Math.min(4,j+(bright?1:0))])
    }
   }
  }
  disk(false)
  for(const [radius,col] of [[40,'#512188'],[37,'#a147f4'],[34,'#ff70bc'],[32,'#ffda8a'],[30,'#100824'],[26,'#060312']]){
   const r=Math.round(radius*scale/2)
   for(let i=-r;i<=r;i++){
    const w=2*Math.round(Math.sqrt(r*r-i*i))
    box(snap(cx)-w,snap(cy)+i*2,2*w+2,2,col)
   }
  }
  disk(true)
 }
 if(pull<1){
  const a=pull*pull*8,r=(1-pull)*(24+46*Math.sin(pull*Math.PI))
  const k=(1-pull*pull)*(page?1.14:1)
  at(snap(cx-r*Math.cos(a)),snap(cy-r*.62*Math.sin(a)),k,a*.9,()=>pigeon(0,0,1,0,size))
 }
 if(age>.98&&age<1.14){
  const u=Math.ceil(5*Math.sin((age-.98)*Math.PI/.16))
  shine(cx,cy,u,'#ff82ce');shine(cx,cy,Math.max(1,u-1),cream)
 }
}
function rainbow(x,y,s){
 const shop=page==='Pigeon shop',r=shop?75:Math.round(72+47*s)
 const cx=shop?x:Math.max(120,x),cy=shop?y+28:Math.max(160,Math.min(650,y+38))
 const bands=['#ff4868','#ff942b','#ffdf48','#3ce48b','#4ddaff','#ad77ff']
 const width=shop?5:7
 c.save();c.globalAlpha*=clamp01((1.14-s)/.34)
 const sweep=clamp01(s/.48)
 for(let i=0;i<bands.length;i++){
  const radius=r-i*width
  for(let u=-radius;u<=radius;u+=2){
   if(u>radius*(2*sweep-1))break
   const h=Math.round(Math.sqrt(radius*radius-u*u))
   const inner=radius-width
   const bottom=Math.round(Math.sqrt(Math.max(0,inner*inner-u*u)))
   box(cx+u,cy-h,2,h-bottom+1,bands[i])
  }
 }
 for(let i=0;i<13;i++){
  const a=Math.PI*(1+i/12)
  if(i/12<=sweep)shine(Math.round(cx+(r+9)*Math.cos(a)),Math.round(cy+(r+9)*Math.sin(a)),1+Number(Math.sin(s*19+i)>0),cream)
 }
 c.restore()
}
function burst(id,x,y,s){
 if(!id||s>1.2)return
 if(id===5)return rainbow(x,y,s)
 for(let i=0;i<24;i++){
  const a=i*2.4+s*3,d=s*(80+i%6*27)
  const u=x+d*Math.cos(a),v=y+d*Math.sin(a)+120*s*s
  if(id===2)burger(u,v,.46)
  else if(id===6){
   const x=Math.round(u),y0=Math.round(v)
   icon(['0011111100','0111111110','1111111111','1111111111','1111111111','1111111111','0111111110','0011111100','0011111100'],x,y0,ink,2)
   icon(['00111100','01111110','10011001','10011001','11100111','01111110','00101000'],x+2,y0+2,cream,2)
  }
  else if(id===4)shine(u,v,2,gold)
  else box(u,v,6,8,['#ff5269','#ff9945',gold,'#46ea88',cyan,'#bc92ff'][(i*5)%6])
 }
}
const lastWords=[
 ['Out of fuel. Full of regrets.','Feed the bird!','A crumb would have helped.','Snack budget exhausted.','Too proud to eat broccoli.','Empty tank. Big dreams.','Lunch break overdue.','Forgot the lunch part.','One fry short of glory.','Bread emergency!'],
 ['Gravity has entered the chat.','The sidewalk caught you.','Landing gear sold separately.','Pavement 1. Pigeon 0.','Nice dive. Wrong pool.','Ground control lost contact.','Bruno found rock bottom.','Crash landing confirmed.','The street sends its regards.','That was a hard landing.'],
 ['Too close to the sun.','Orbit denied.','The sky has a lid.','Wrong way to space.','Cloud nine was full.','Lost in the upper crust.','Altitude over attitude.','The stars can wait.','Ceiling inspection complete.','Bruno aimed too high.'],
 ['Built like a fridge. Flies like one.','A tragic waste of burgers.','Diet starts tomorrow.','Too fat to function.','Cause of death • deliciousness.','That was a load bearing bird.','Brick meets breakfast.','Bruno needs a wider door.','The wall came down too.','Demolition by dessert.'],
 ['The chimney won.','Bro forgot he had wings.','Bricks are not snacks.','That gap looked bigger.','One flap too late.','A very short commute.','Chimney inspection failed.','Feathers everywhere.','Wrong side of the roof.','That brick had your name on it.']
]
function recap(imageOnly=false){
 const f=imageOnly?1:Math.min(1,(game.resultAge||0)/.72),count=n=>Math.round(n*(1-(1-f)**3))
 const group=game.energy<=0?0:reason.includes('pavement')?1:reason.includes('high')?2:game.wreck?3:4
 const title=game.target!=null?(game.score>game.target?'Challenge won!':'Beat '+game.target):newBest?'New best!':game.wreck?'Wrecking ball!':'Game over'
 panel(21,67,358,508,'#352859')
 label(title,200,104,29,newBest?gold:cream,0,300)
 label(count(game.score),200,157,55,gold,5,220)
 for(let i=0;i<5;i++)icon(['0001000','0011100','1111111','0111110','0011100','0100010'],147+i*24,193,count(game.score)>=[1,10,25,50,100][i]?gold:'#766699',2)
 const rows=[['Burgers',game.burgers],['Snacks',game.food],['Chonks',game.boosts],['Smashed',game.smashes],['Close calls',game.close],['Best',best]]
 rows.forEach(([name,n],i)=>{
  const x=38+164*(i%2),y=219+32*Math.floor(i/2)
  stepBox(x,y,159,28,ink);label(name,x+56,y+15,15,cream,0,103);label(count(n),x+132,y+15,16,cyan,0,43)
 })
 label('+'+count(game.payout)+' coins   +'+count(game.xp)+' XP',200,334,19,gold,0,308)
 progress(353,profile.xp-game.xp+count(game.xp))
 game.quip=lastWords[group][(game.seed+game.ticks)%10]
 label(game.quip,200,411,16,cream,0,319)
 if(imageOnly){
  shine(95,490,2,gold);shine(298,519,2,cyan)
  pigeon(200,508,1,0,4.3)
  stepBox(25,592,350,36,ink)
  label(reason,200,610,16,cream,0,328)
  return
 }
 primary('Try again',457,'retry');secondary('Main menu',526,'home')
 const notes=game.notices,index=notes.length?Math.floor(game.noticeAge/2.3)%notes.length:0
 stepBox(25,582,350,32,ink)
 label(notes.length?(notes.length>1?(index+1)+' of '+notes.length+' • ':'')+notes[index]:reason,200,598,16,gold,0,336)
 const daily=game.mode==='daily',w=daily?108:170
 chip(21,629,w,'Share',shareResult,true)
 if(daily)chip(141,629,118,'Copy daily',()=>copyDaily(game),true)
 chip(379-w,629,w,'Records',()=>openPage('Personal Records'))
 panel(21,681,358,42,'#473570')
 icon(['00011111000','00111111100','01111111110','11111111111','11100110011','11100110011','11111111111','11111111111','11111111111','11001110011','10000100001'],69,691,cyan,2)
 label('Challenge a Friend',216,703,18,cream,0,254)
 action(19,679,362,49,shareChallenge)
}
