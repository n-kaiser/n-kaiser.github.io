const canvas=document.querySelector('canvas');let c=canvas.getContext('2d');const ink='#252041',cream='#fff9df',gold='#ffcc40'
c.scale(2,2);c.lineJoin=c.lineCap='round';c.textAlign='center';c.textBaseline='middle'
let wingPhase=0,ready=false,countdown=0
let newBest=false;let state='home',game=new Flight(),best=0,t=0,reason='',audio,sound=true,flash=0
try{sound=localStorage.pigeonSound!=='off';best=Number(localStorage.pigeonBest)||0}catch{}
if(profile.legacyGold===undefined){
 profile.legacyGold=best>=100||profile.skin===8
 save()
}
function paint(f,w=0,s=ink){if(f){c.fillStyle=f;c.fill()}if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function box(x,y,w,h,f,r=0,b=0){if(!r&&!b&&f){c.fillStyle=f;c.fillRect(x,y,w,h);return}c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b)}
function oval(x,y,a,b,f,w=0,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,7);paint(f,w)}
function path(d,f,w=0,s=ink){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
// Original 5 x 7 bitmap type. Each character encodes seven rows in base 32.
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?.,+•▶★-'
// Glyphs are cached once, including the outline geometry.
const glyphs={}
function initFont(){
 const rows=['ehhhvhh','uhhuhhu','fgggggf','uhhhhhu','vgguggv','vgguggg','eggn hhe','hhhvhhh','e44444e','71111he','hikokih','ggggggv','hrlhhhh','hp ljhhh','ehhhhhe','uhhuggg','ehhh lid','uhhukih','fgge11u','v444444','hhhh hhe','hhhhha4','hhhhlrh','hha4ahh','hha4444','v1248gv','ehjlphe','4c4444e','eh1248v','u11e11u','26aiv22','vggu11u','egguhhe','v124888','ehhehhe','ehhf11e','4444404','eh12404','0000066','0000064','004v400','000ee00','8cefe c8','04eveah','000v000']
 alphabet.split('').forEach((ch,i)=>{
  const p=new Path2D()
  rows[i].replaceAll(' ','').split('').forEach((row,y)=>{
   for(let x=0;x<5;x++)if(parseInt(row,32)&(16>>x))p.rect(x,y,1.015,1.015)
  })
  glyphs[ch]=p
 })
}
initFont()
function label(str,x,y,size,f=ink,b=0,max=380){
 const chars=String(str).toUpperCase()
 const width=6*chars.length-1, unit=Math.min(Math.max(15,size)/8.5,max/width)
 c.save();c.translate(x-width*unit/2,y-3.5*unit);c.scale(unit,unit)
 c.lineJoin='miter'
 for(const outline of b?[true,false]:[false]){
  c.save();c.strokeStyle=ink;c.lineWidth=(b||1)/unit;c.fillStyle=f
  for(const ch of chars){
   if(glyphs[ch]){if(outline)c.stroke(glyphs[ch]);else c.fill(glyphs[ch])}
   c.translate(6,0)
  }
  c.restore()
 }
 c.restore()
}
function at(x,y,k,a,draw){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);draw();c.restore()}
function pulse(age,start,end){
 return age<=start||age>=end ? 0 : Math.sin(Math.PI*(age-start)/(end-start))
}
// The original concept sheet is an atlas. Coordinates stay in illustration pixels.
const art=new Image()
art.src='atlas.png'
const cutouts=new Map()
function cut(points){
 if(!art.naturalWidth)return
 c.save()
 if(!cutouts.has(points)){
  const coords=points.split(/[ L]+/).map(Number)
  const xs=coords.filter((_,i)=>!(i%2)),ys=coords.filter((_,i)=>i%2)
  const left=Math.min(...xs),top=Math.min(...ys)
  cutouts.set(points,{path:new Path2D('M'+points+'Z'),left,top,w:Math.max(...xs)-left,h:Math.max(...ys)-top})
 }
 const {path,left,top,w,h}=cutouts.get(points)
 c.clip(path)
 c.drawImage(art,left,top,w,h,left,top,w,h)
 c.restore()
}
// One integer cell is one sprite pixel. The final blit uses integer magnification.
const tile=document.createElement('canvas')
tile.width=tile.height=88
const outlineCells=new Uint8Array(88*88)
const pen=tile.getContext('2d',{willReadFrequently:true})
pen.translate(44,44)
const plum='#321938',white='#fff6ff',cyan='#51f8ff',pink='#ff46b9'
function dot(x,y,col,w=1,h=1){
 pen.fillStyle=col;pen.fillRect(x,y,w,h)
}
function stamp(rows,x,y,colors){
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;i++)if(colors[row[i]])dot(x+i,y+j,colors[row[i]])
 })
}
function blit(x,y,zoom,sourceTile=tile){
 c.save();c.imageSmoothingEnabled=false
 c.drawImage(sourceTile,Math.round(x)-44*zoom,Math.round(y)-44*zoom,88*zoom,88*zoom)
 c.restore()
}
const burgerRows=[
'.....kkkkkkk.....','...kkhhhhhhhkk...','..khhwhhhwhhhhk..','.khwhhhwhhhhwhhk.','.koohhhhhhhhho ok.'.replace(' ',''),
'koooooooooooooook','kkkkkkkkkkkkkkkkk','kggggrrrrgggggrrk','.kyyyyyyyyyyyyyk.','kkbbbbbyyybbbb bkk'.replace(' ',''),
'kbbbbb bby bbbbbbbk'.replaceAll(' ',''),'kdddddddddddddddk','.kkkkkkkkkkkkkkk.','.koohhhhhhhhhoo k.'.replace(' ',''),'..koooooooooook..','...kkkkkkkkkkk...']
function burger(x,y,k){
 pen.clearRect(-44,-44,88,88)

 stamp(burgerRows,-8,-8,{k:plum,h:'#ffb643',o:'#ea6a31',w:white,g:'#9ade3a',y:'#ffec4f',r:'#ef3450',b:'#98402e',d:'#632438'})
 blit(x,y,Math.max(1,Math.round(k*2)))
}
// Bruno, design 2. All moving parts are positioned on the same integer grid.
const plumage=[
 ['..kkkk.......','.khhhkkk.....','khhlllllkk...','kllmmllmmlk..','.kkllmmllmmk.','..klllmmllmk.','...kkllmmmmk.','.....kkbbbk..','.......kkk...'],
 ['.............','.............','..kkkkkkkk...','.khhhhhlllk..','kllllllmlllk.','.kkllmmmllmk.','..klllmmmmk..','...kkbbbbk...','.....kkkk....'],
 ['.............','.............','........kkk..','......kkhhlk.','....kkhlllmk.','...khlmllmmk.','..khllmlmmk..','.klllmmbbk...','.kllmbbkk....','..kkkkk......']
]
function updateGaze(dt){
 let aim=null,nearest=Infinity
 for(const g of game.gates){
  if(g.eaten||g.empty||g.pass||g.x<85)continue
  const dx=g.x-101
  for(let i=0;i<(g.choice?2:1);i++){
   const item=i?g.choice:g,dy=item.snack-game.y,d=dx*dx+dy*dy
   if(d<nearest){nearest=d;aim={x:g.x,y:item.snack,kind:item.kind}}
  }
 }
 game.focus=aim
 const target=aim?Math.max(-1,Math.min(1,(aim.y-game.y)/30)):0
 game.gaze=(game.gaze||0)+(target-(game.gaze||0))*(1-Math.exp(-dt*12))
}
const idleSprites=new Map()
function pigeon(x,y,k,a,fat=0,age=1,neon=false){

 const K='#211832',W='#fff9e9'
 const pal={k:K,w:W,o:'#ed6537',y:'#ffb634',p:'#ff7393',t:'#36ccbf',d:'#187187',l:neon?'#9b96fb':'#e5dfff',m:neon?'#795ad0':'#a28bc8',b:'#645394',h:neon?cyan:'#faebff',z:'#ef3979',a:'#60faff'}
 const f=fat/6,wing=[0,1,2,1][Math.floor((state==='home'?t*8:wingPhase)*2/Math.PI)%4]
 const live=state==='play'&&k===1&&!page
 const hungry=live&&game.energy<30
 const aim=live?game.focus:null
 const desire=aim&&aim.x<184&&Math.abs(aim.y-game.y)<48
 const stars=aim?.kind===5&&aim.x<300||live&&game.lastFood===5&&age<.35
 const lookY=live?Math.round(game.gaze||0):0
 const disgust=live&&game.lastFood===3&&age<.72
 const glance=live&&game.gas>.48
 function pupil(u,v,big){
  const x=u+(glance?-1:1)
  if(stars){s(u-1,v-1,['.y.','ywy','.y.']);return}
  if(live&&game.energy<15)s(u-1,v+3,[".a.","awa","aaa"])
  const dy=disgust?-1:hungry?1:glance?0:lookY
  dot(x-(big?1:0),v+dy-1,K,big?2:1,2)
  if(hungry)dot(u-2,v-2,K,5)
  if(disgust)dot(u-2,v+1,K,5)
 }
 const squash=live?Math.round((1+f)*Math.sin(game.flapAge*18)*Math.exp(-game.flapAge*5)):0
 const spring=(live&&fat>=4.8?Math.round(Math.sin(t*28)):0)+squash+(age<.3?0:Math.round(Math.sin((age-.3)*32)*Math.exp(-6*(age-.3))*3))
 // Cache only settled poses. Keep bites, eye wipes and squash animated.
 const cacheKey=age===1&&(!live||(!game.near&&!spring&&fat===0))?
  [state,live,page==='Wardrobe'?selected:profile.skin,gear(0),gear(1),wing,t%4.6>4.46,game.near>.43,game.record,Math.round(a*2),fat,neon,hungry,game.energy<15,!!desire,stars,lookY,glance].join('|'):null
 if(cacheKey&&idleSprites.has(cacheKey))return blit(x,y,Math.round(k*2),idleSprites.get(cacheKey))
 pen.clearRect(-44,-44,88,88)
 const puff=Math.round(3*pulse(age,.07,.35))
 const rx=13+Math.round(f*11)-spring,ry=11+Math.round(f*9)+spring
 const lean=Math.max(0,1-fat/4.5)
 const lift=Math.round(lean*3)
 pen.save();pen.translate(0,lift)
 const e=(u,v,w,h,col)=>{
  for(let j=-h;j<=h;j++){
   const n=Math.round(w*Math.sqrt(1-(j/(h+.1))**2))
   dot(u-n,v+j,col,2*n+1)
  }
 }
 const s=(u,v,rows)=>stamp(rows,u,v,pal)
 // A four-neighbour rim keeps curved edges one cell thick.
 const eye=(u,v,w,h,col)=>{
  e(u-1,v,w,h,K);e(u+1,v,w,h,K)
  e(u,v-1,w,h,K);e(u,v+1,w,h,K)
  e(u,v,w,h,col)
 }
 const feet=['...oo','..oyy','oooy.','yyoo.','..o..']
 s(-rx-7,3,['bbmmmmbbb','bmlllllmb','..bbbmmmm','.mllmmmbb','..bbbbbbb'])
 s(-Math.round(rx*.47),ry-1,feet);s(1,ry-1,feet)
 e(0,0,rx,ry,neon?'#573788':'#8b68ab')
 e(0,-2,rx,ry-1,neon?'#916bd6':'#bb98dd')
 e(3,2,rx-4,ry-4,neon?'#b792f3':'#efccf0')
 e(4,3,rx-6,ry-7,neon?'#d2b9ff':'#ffebf0')
 if(rx>16){dot(-6,6,'#edc7e9',3);dot(-4,5,'#edc7e9',2);dot(7,ry-6,'#edc7e9',3)}
 const hx=Math.round((rx-21)*.42),hy=17-ry+Math.round(a*2+pulse(age,.22,.4)*2)
 const outfit=page==='Wardrobe'?selected:profile.skin
 const small=fat<2.8,q=fat>1.4?1:0
 const hasHat=gear(0)||outfit>0
 const left=small?4+q:hx+3
 const headY=lift+(small?-ry+Math.round(a*2+pulse(age,.22,.4)):hy-15)
 const head={left,right:left+(small?7+q:11),y:headY,brim:headY-(small?6+q:8),small,weight:fat}
 // Smaller face and shallower collar for the first few burgers.
 if(fat<2.8){
  pen.save();pen.translate(4+q,-ry+2+Math.round(a*2+pulse(age,.22,.4)))
  e(0,2,9+q,4,'#187187');e(0,1,9+q,4,'#56c6bd')
  e(0,-2,9+q,6+q,'#bb98dd');e(-1,-3,8+q,5+q,'#d8b5ed')
  if(!hasHat)s(-6,-10-q,['mm..m.','mllmm.','.mmmlm'])
  for(const [u,v] of [[7+q,-3],[0,-2]]){
   eye(u,v,3+q,4+q,W)
   if(t%4.6>4.46||puff>1||game.near>.43){dot(u-2,v,K);dot(u-1,v-1,K,3);dot(u+2,v,K)}
   else pupil(u,v,false)
  }
  e(-5,1,2+puff,1+puff,'#ff879f');e(10+q,1,2+puff,1+puff,'#ff879f')
  if(outfit===6)s(2,0,['.kkkkkkkkk.','kyyyyyyyyok','kooooooook.','.kkpppkkk..','...kkk.....'])
  else s(2,0,['.kkkkk.','kyyyyyk','koookk.','.kkppk.','..kppk.','...kk..'])
  if(age<.16||desire)e(5,3,2,2,K)
  if(game.record&&!desire){dot(2,3,K,6);dot(3,4,W,4)}

  if(age<.32)for(let j=0;j<4;j++)dot(10+Math.round(age*(23+j*7)),2+Math.round(age*15*(j-2)),gold)
  pen.restore()
 }else{
 pen.save();pen.translate(hx-32,hy-30)
 e(36,21,14,8,'#187187');e(37,20,14,7,neon?'#18dadd':'#56c6bd')
 s(26,24,['dttddttddttddttddd','..dd.ttdd.ttddttd.'])
 e(36,16,14,10,neon?'#7a5ac3':'#bb98dd');e(35,14,12,8,neon?'#9971d9':'#d8b5ed')
 if(!hasHat)s(28,4,['mm...mm.','mllm.ml.','.mlllmlm','..mmllmm'])
 const blink=(t%4.6>4.46||puff>1||game.near>.43)&&!neon
 for(const [ex,ey] of [[46,14],[35,15]]){
  eye(ex,ey,5,6,neon?'#ffdf42':W)
  if(blink){dot(ex-3,ey,K);dot(ex-2,ey-1,K,5);dot(ex+3,ey,K)}
  else pupil(ex,ey,true)
  if(neon)for(let n=-5;n<=5;n++)dot(ex+n,ey-5-Math.round((ex===46?1:-1)*n*.65),K,1,2)
 }
 e(28-puff,21,4+puff,2+puff,'#ff879f');e(50+puff,20,3+puff,2+puff,'#ff879f')
 if(outfit===6)s(38,18,['..kkkkkkkkkkk..','.kyyyyyyyyyyykk','kyoooooooooook.','kookkzkkkkkkk..','.kkppppk.......','...kkkk........'])
 else s(38,18,['..kkkkkk..','.kyyyyyyk.','koyyykk...','kookkzk...','.kkzzzzk..','..kpppppk.','...kppppk.','....kpppk.','.....kkk..'])
 if(age<.16||desire)e(42,23,3,3,K)
 if(game.record&&!neon&&!desire){dot(39,22,K,10);dot(40,23,W,8);dot(41,24,K,6)}
 if(fat>=3)s(26,11,['.a.','awa','aaa','.d.'])
 if(fat>5.2&&state!=='home')s(22,7-wing,['aa','wa'])
 if(age<.32)for(let i=0;i<5;i++)dot(48+Math.round(age*(20+i*6)),20+Math.round(age*16*(i-2)),gold)
 pen.restore()
 }
 const wipe=live&&game.near>0&&game.near<.43
 const reach=wipe?Math.round(8*Math.sin(game.near*7)):0
 s(-rx-1-Math.round(lean*2)+reach,-ry+3-Math.round(lean*2)-reach,plumage[wipe?0:wing])
 if(wipe)s(-rx+10+reach,-ry-5,['.a.','awa','.a.'])
 if(hungry)s(-rx+2,0,['kk','..kk','kk'])
 pen.restore()
 if(neon){
  for(let i=0;i<8;i++){dot(-rx+1+i,-8-i,cyan,2);dot(rx-2-i,9+i,pink,2)}
  if(!hasHat){dot(hx-5,hy-26,cyan,5);dot(hx+3,hy-26,pink,5)}
 }
 costume(outfit,head)
 accessories(head)
 const layer=pen.getImageData(0,0,88,88),rgba=layer.data
 // Outline coloured cells only. Eyes, beak and wings already carry ink.
 const fill=outlineCells
 for(let i=0;i<fill.length;i++){
  const j=i*4
  fill[i]=rgba[j+3]&&!(rgba[j]===33&&rgba[j+1]===24&&rgba[j+2]===50)
 }
 for(let i=89;i<7655;i++){
  const j=i*4
  if(rgba[j+3]||!(fill[i-1]||fill[i+1]||fill[i-88]||fill[i+88]))continue
  rgba[j]=43;rgba[j+1]=27;rgba[j+2]=65;rgba[j+3]=255
 }
 pen.save();pen.resetTransform();pen.putImageData(layer,0,0);pen.restore()
 if(cacheKey){
  const sprite=document.createElement('canvas')
  sprite.width=sprite.height=88
  sprite.getContext('2d').drawImage(tile,0,0)
  if(idleSprites.size>=32)idleSprites.delete(idleSprites.keys().next().value)
  idleSprites.set(cacheKey,sprite)
 }
 blit(x,y,Math.round(k*2))
}
function rooftops(d){
 // Two looping skyline layers with different speeds.
 for(let i=0;i<22;i++){
  const x=(i*32-Math.floor(d*.07)%704+704)%704-48,y=524+i*53%76
  box(x,y,33,150,'#af78b3')
  box(x+6,y-9,12,11,'#af78b3')
  for(let j=0;j<4;j++)if((i+j)%3)box(x+5+j*6,y+6,3,6,'#ffcaab')
 }
 const shade='#60325e'
 for(let i=0;i<6;i++){
  const x=(i*120-Math.floor(d*.21)%720+720)%720-120
  if(x>409)continue
  const y=[562,595,547,578,554,591][i],rose=i%2===0
  const wall=['#ffb392','#ed91aa','#ffc08b'][i%3]
  const roof=rose?'#bd486d':'#844670',tile=rose?'#f5707e':'#ae6091'
  box(x,y+30,120,144,wall)
  box(x,y+44,120,10,'#d46b7d')
  box(x+102,y+50,18,110,'#e08080')
  if(i!==2){
   box(x+22,y-21,18,32,'#d46373',0,3)
   box(x+22,y-21,5,32,'#ff9a82')
   box(x+19,y-24,24,9,roof,0,3)
   if(i%2===0)for(let j=0;j<4;j++){
    const q=(t*.34+j/4)%1
    box(x+26+Math.round(9*Math.sin(q*6)),y-33-q*40,6+q*6,7+q*5,'#fff1d999')
   }
  }
  for(let j=0;j<5;j++){
   const left=x+15-4*j,top=y+j*9
   box(left-2,top-2,94+j*8,13,shade)
   box(left,top,90+j*8,9,roof)
   for(let n=0;n<5;n++){
    const u=left+n*(18+j*1.6)
    box(u,top,14+j,6,tile);box(u,top,12+j,2,rose?'#ff9885':'#d987af')
   }
  }
  box(x-3,y+44,126,5,shade)
  for(let j=0;j<3;j++){
   const u=x+11+j*36,v=y+57
   box(u,v,23,29,shade);box(u+3,v+3,17,23,'#fff4bc')
   box(u+3,v+16,17,10,'#ffd07d');box(u+10,v,3,29,shade);box(u,v+12,23,3,shade)
   box(u-3,v+28,29,4,shade)
   if((j+i)%2===0){
    box(u-1,v+32,25,6,'#ac4163')
    for(let n=0;n<5;n++){
     box(u+n*5,v+25-n%2*3,5,7,'#408581')
     box(u+n*5,v+22-n%2*3,4,4,n%2?cream:'#ff5b8a')
    }
   }
  }
  if(y<570){
   box(x+14,y+102,24,42,shade)
   box(x+17,y+105,18,40,roof)
   box(x+20,y+108,12,10,'#ffdfa4')
   box(x+30,y+125,3,3,gold)
   for(let j=0;j<2;j++){
    const u=x+51+j*30
    box(u,y+103,20,25,shade);box(u+3,y+106,14,18,'#ffc87f')
    box(u+9,y+106,2,18,shade);box(u,y+112,20,2,shade)
   }
  }
  if(i===2||i===5){
   c.save()
   if(game.seed%5===4&&i===2)c.translate(0,-42*Math.max(0,Math.sin((x+124)*.026))**4)
   const u=x+75
   box(u-12,y-14,21,13,shade);box(u-9,y-18,12,5,shade)
   box(u-11,y-23,4,8,shade);box(u,y-23,4,8,shade)
   box(u+6,y-8,10,4,shade);box(u+13,y-13+Math.round(Math.sin(t*3)*2),4,8,shade)
   if(t%3.5<3.35){box(u-8,y-14,3,3,gold);box(u-2,y-14,3,3,gold)}
   c.restore()
  }
 }
}

function city(d,zone){
 const night=zone===2
 const sky=c.createLinearGradient(0,0,0,690)
 const colors=skies[zone]
 colors.forEach((color,i)=>sky.addColorStop(i/3,color))
 box(0,0,400,740,sky)
 if(night){
  for(let i=0;i<72;i++){
   const x=(i*137+23)%400,y=(i*53+12)%510
   box(x,y,2,2,cream)
   if(Math.sin(t*3+i)>.74){box(x-2,y,6,2,cream);box(x,y-2,2,6,cream)}
  }
  const halo=c.createRadialGradient(310,188,20,310,188,120)
  halo.addColorStop(0,'#8beeff70');halo.addColorStop(1,'#9088ff00')
  box(180,58,240,260,halo)
  for(let j=-13;j<=13;j++){
   const w=Math.round(Math.sqrt(173-j*j))
   const h=Math.sqrt(Math.max(0,144-(j+4)*(j+4)))
   const right=h?Math.min(w,5-Math.round(h)):w
   if(right>-w)box(310-w*3,188+j*3,3*(w+right),3,'#fff6bc')
  }
 }else if(zone!==5){
  const sy=state==="home"?410:156+36*Math.sin(t*.10)
  const sunX=state==='home'?352:90
  const glow=c.createRadialGradient(sunX,sy,35,sunX,sy,155)
  glow.addColorStop(0,'#ffdf9185');glow.addColorStop(1,'#ffcf9400')
  box(0,0,400,690,glow)
  for(let j=-24;j<=24;j++){
   if(j>0&&j%5===0)continue
   const w=2*Math.round(Math.sqrt(600-j*j))
   box(sunX-w,sy+j*2,w*2,2,j<0?'#ffe891':j<10?'#ffbd89':'#ff89a3')
  }
  for(let i=0;i<5;i++)at((i*233+600-d*.075%600)%600-145,(state==="home"?290:210)+i*64,.7+i%3*.13,0,()=>{
   const tops=[1,2,2,3,5,6,6,8,9,9,9,8,7,5,5,6,6,5,3,3,2,1]
   for(let j=0;j<tops.length;j++){
    const h=tops[j]
    box(j*7,-h*6,7.5,h*6,'#f599c8')
    box(j*7,-h*6,7.5,Math.min(14,h*6),'#ffc4e1')
    if(h>4)box(j*7,-h*3,7.5,5,'#ffacd1')
   }
  })
 }
 if(!night)for(let i=0;i<38;i++){
  const x=(i*173+15)%400,y=(i*53+12)%324
  box(x,y,2,2,'#fff8eda1')
  if(state!=='home'&&Math.sin(t*2+i)>.85)shine(x,y,1)
 }
 // Hazy ridgelines scroll behind the houses.
 for(let layer=0;layer<2;layer++){
  for(let x=0;x<400;x+=8){
   const u=(x+d*(layer+1)*.042)/76
   const y=Math.round((515+layer*26+18*Math.cos(u+3*layer)+10*Math.sin(3*u))/5)*5
   box(x,y,8,690-y,night?['#55369b','#372775'][layer]:['#e692aa','#c378a8'][layer])
  }
 }
 landscape(zone,d)
 if(zone<2)rooftops(d)
 if(zone===3){
  for(let j=0;j<15;j++){
   const x=(j*52+780-Math.floor(d*.25)%780)%780-56,top=511+(j*83)%112
   if(x>410)continue
   box(x+19,top,8,690-top,'#4b4774')
   for(let z=0;z<3;z++)for(let i=0;i<8;i++){
    const w=4+i*3+z*3
    box(x+22-w,top+z*30+i*6,w*2,7,i<4?'#edfcff':'#49739c')
   }
  }
 }
 if(zone===4)for(let i=0;i<20;i++){
  const x=(i*32+640-Math.floor(d*.14)%640)%640-40,h=40+(i*47)%116
  box(x,690-h,34,h,'#4d2339');box(x,690-h,34,5,'#fa6b34');box(x+7,690-h,4,h/3,'#ffb641')
 }
 surprise(zone,d)
 if(zone===3)for(let i=0;i<68;i++)box((i*37+d*.03)%400,480+(i*87+d*.26)%208,4,4,cream)
 if(zone===4)box(0,680,400,10,'#ff8021')
 if(night&&art.naturalWidth){
 // A full repeat includes both the normal and mirrored tower.
 const shift=Math.floor(d*.18)%472
 for(let i=Math.floor(shift/236);i*236-shift<400;i++){
  const x=i*236-shift
  c.save();c.translate(x+(i%2?236:0),0);c.scale(i%2?-1:1,1)
  {
   if(i%2){c.scale(1,.69);c.translate(0,310)}
   c.translate(0,690);c.scale(.65,.65);c.translate(-1027,-1024)
   cut('1027 704L1046 704 1050 720 1098 727 1135 766 1174 743 1239 780 1258 728 1283 781 1304 771 1329 645 1342 704 1356 780 1391 765 1391 1024 1027 1024')
  }
  c.restore()
 }
 }
 box(0,690,400,50,night?'#151443':'#743567')
 for(let i=-1;i<12;i++){
  const x=i*40-Math.floor(d%40)
  box(x,690,38,9,night?'#3dedff':'#ffafba')
  box(x,690,38,3,night?cream:'#ffe0dc')
  box(x+9,702,38,16,night?'#392771':'#ad537e')
  box(x-9,721,38,16,night?'#2c2258':'#914373')
  box(x+10,702,34,2,'#ffffff24')
  box(x-9,721,36,2,'#ffffff20')
 }
}
function brick(x,y,w,h,shade){
 box(x,y,w,h,'#552940')
 box(x+1,y+1,w-2,h-2,game.power?(shade?'#541654':'#92266e'):(shade?'#ae345b':'#da5370'))
 box(x+1,y+1,w-2,3,game.power?'#e54eb3':shade?'#de6251':'#ff9561')
 box(x+w-5,y+4,4,h-5,'#9b3951')
}
// Local space points down the obstacle. Nothing solid extends into the flight gap.
// One strip per world. The viewport clips the far end of each chimney.
const towerLayers=[]
function tower(g,side,lip,zone){
 if(!towerLayers[zone]){
  const strip=document.createElement('canvas')
  strip.width=70;strip.height=744
  const dst=c
  try{
   c=strip.getContext('2d');c.translate(35,0);paintTower(zone,744)
   towerLayers[zone]=strip
  }finally{c=dst}
 }
 c.save()
 c.translate(Math.round(g.x),Math.round(lip));c.scale(1,side)
 const height=Math.min(744,Math.max(1,Math.ceil(side>0?740-lip:lip)+2))
 c.drawImage(towerLayers[zone],0,0,70,height,-35,0,70,height)
 if(zone===4)for(let i=-2;i<=2;i++)box(i*12,7,4,6+Math.round(4*Math.sin(t*4+i)),'#ffb143')
 c.restore()
}
function paintTower(zone,height){
 const [dark,base,lit,cap,glint]=[
  ['#51263d','#cc5050','#fb8357','#9e6586','#ffdbac'],
  ['#612744','#b64a64','#ff8971','#b85755','#ffd393'],
  ['#241946','#53246c','#984099','#993da4','#46f5ff'],
  ['#383063','#6572ac','#97b3da','#91cfe2','#f2ffff'],
  ['#291834','#4c3049','#764354','#813c46','#ffb143'],
  ['#241c45','#5d648c','#969ec4','#b2bcd7','#9fffff']
 ][zone]
 box(-30,0,60,height,dark)
 for(let y=17,i=0;y<height;y+=20,i++){
  if(zone===2||zone===5){
   box(-27,y,54,18,base);box(-20,y,6,18,lit)
   box(14,y,10,18,dark);box(16,y+4,5,3,i%3?glint:pink)
  }else{
   const joint=i%2?-10:8
   for(const [x,w] of [[-27,joint+26],[joint+1,26-joint]]){
    box(x,y,w,18,base);box(x,y,w,3,lit);box(x+w-4,y+3,4,15,'#31193946')
   }
   if(i%4===2)path('M-7 '+y+'l6 6 -4 5 7 6',null,2,dark)
  }
 }
 box(-27,17,4,height,'#ffd7c554');box(18,17,9,height,'#230e364a')
 if(zone===1){
  for(let j=0;j<2;j++)for(let i=0;i<6+j*2;i++){
   const x=(j?17:-20)+Math.round(3*Math.cos(i*1.5)),y=23+i*8
   box(x,y,3,10,'#205956');box(x+(i%2?-5:2),y,6,6,i%2?'#5cb381':'#8ad48f')
   if(i%4===0)box(x-1,y,5,4,'#ffc6a6')
  }
 }
 if(zone===2||zone===5){
  box(-25,18,3,height,glint);box(23,18,3,height,zone===2?pink:lit)
  for(let j=34;j<height;j+=79){
   box(-16,j,30,36,dark);box(-14,j+2,26,32,zone===2?'#321749':'#364a91')
   if(zone===2)icon(icons.bolt,-11,j+6,pink)
   else{for(let i=1;i<4;i++)box(-14,j+2+i*8,26,1,lit);box(-2,j+2,2,32,lit)}
  }
 }
 if(zone===4)for(let j=28;j<height;j+=88){
  path('M-21 '+j+'l14 9 -5 13 15 10 8 20 -13 16',null,5,'#ee4825')
  path('M-21 '+j+'l14 9 -5 13 15 10 8 20 -13 16',null,2,'#ffce3b')
 }
 box(-34,0,68,21,dark);box(-31,3,62,15,cap);box(-31,3,62,5,glint)
 box(-28,4,14,3,cream);box(16,12,11,3,dark)
 if(zone===3){
  for(let i=0;i<7;i++){
   const x=-29+9*i
   box(x,4,10,6+i%3*3,glint)
   if(i%2){box(x,18,5,8+i*2,'#bdf7ff');box(x+1,24,2,10+i,glint)}
  }
 }

}
function surprise(zone,d){
 if(state!=='play'||game.power)return
 const u=(d%3200)/3200,i=(game.seed+Math.floor(d/3200))%5
 if(u<.42||u>.75)return
 const q=(u-.42)/.33
 if(i===0){
  const x=440-q*500,y=160+19*Math.sin(q*8)
  oval(x,y,16,12,'#95f8ec',2);oval(x,y+7,34,8,'#775fbb',2)
  for(let j=-2;j<=2;j++)box(x+j*11,y+6,5,3,gold)
  path('M'+(x-9)+' '+(y+13)+'l-13 92h44l-13 -92Z','#91f7f645')
  at(x,y+90-64*q,1,0,()=>icon(['0001110','0101111','1111100','0111000'],0,0,ink,2))
 }else if(i===1){
  const x=420-q*470,y=208+Math.sin(t*5)*10
  at(x,y,.6,0,()=>{c.scale(-1,1);pigeon(0,0,1,0,0);label('?',0,-38,22,cream,3)})
 }else if(i===2||i===3){
  if(q<.18){
   const x=74-q*530,y=game.y+q*340
   if(i===2)oval(x,y,6,8,cream,1)
   else burger(x,y,.5)
  }
 }
}

function chimney(g){
 if(g.blast===undefined&&!game.wreck&&(g.x>439||g.x< -39))return
 const zone=game.power?2:game.world
 for(const side of [-1,1]){
  const lip=g.y+side*g.gap/2
  const broken=g.blast!==undefined||game.wreck?.gate===g&&game.wreck.side===side
  if(!broken){tower(g,side,lip,zone);continue}
  const rows=Math.ceil((side>0?740-lip:lip)/20)
  for(let i=0;i<rows;i++){
   const y=lip+side*(10+20*i)
   const dt=broken?Math.max(0,(g.blast??crashAge)-.045-Math.abs(y-(g.hitY??game.y))*(g.blast!==undefined?.00028:.00087)):0
   const count=i===0?2:2+i%2,w=(i===0?68:58)/count
   for(let j=0;j<count;j++){
    const seed=i*13+j*7, dir=j-(count-1)/2
    const x=g.x+dir*w+dt*(92*dir+Math.sin(seed)*82+(g.blast!==undefined?328:68))
    const by=y+dt*(Math.cos(seed)*100-125)+740*dt*dt
    if(by>760||by< -30)continue
    at(x,by,1,dt*(dir*7+Math.sin(seed)*4),()=>brick(-w/2,-10,w,20,j===count-1))
   }
  }
 }
 if(!game.power&&!g.eaten&&!g.empty){
  for(const item of g.choice?[g,g.choice]:[g]){
   const bob=Math.round(2*Math.sin(4*t+item.snack))
   const sy=item.snack+bob
   const glow=c.createRadialGradient(g.x,sy,8,g.x,sy,27)
   glow.addColorStop(0,item.kind===5?'#fff074ef':'#fffac1af');glow.addColorStop(1,'#fff38100')
   box(g.x-27,sy-27,54,54,glow)
   shine(g.x-21,sy-9,1);shine(g.x+15,sy-19,1,gold)
   snack({kind:item.kind,x:g.x,snack:sy})
  }
 }
}
// Render scenery and sprites on a smaller grid. UI stays at native resolution.
const displayCtx=c,grid=document.createElement('canvas')
grid.width=400;grid.height=740
const world=grid.getContext('2d')
world.imageSmoothingEnabled=false;world.lineJoin=world.lineCap='round'
displayCtx.imageSmoothingEnabled=false
let crashAge=0
const clamp01=n=>Math.max(0,Math.min(1,n))
function impact(s){
 const style=game.death||0
 if(game.party)fireworks(s)
 if(gear(2)===3)return blackHole(101,game.y,s,game.size)
 burst(gear(2),101,game.y,s)
 const floor=game.y>600, y=game.y
 const squash=style===0?.9:1-clamp01((s-.15)/.13)
 const fly=Math.max(0,s-.18)
 const x=101+fly*(floor?120:59)
 const py=style===3?y-Math.abs(Math.sin(fly*11))*135+fly*fly*145:y+(floor?-485:y<130?110:-210)*fly+690*fly*fly
 const pop=pulse(s,0,.37)
 if(pop){
  at(101,y,pop,s,()=>{
   c.beginPath()
   for(let i=0;i<32;i++){
    const r=i%2?42:77+i%5*5
    c.lineTo(Math.cos(i*Math.PI/16)*r,Math.sin(i*Math.PI/16)*r)
   }
   c.closePath();paint('#ffab25',3)
   oval(0,0,45,45,cream)
  })
 }
 at(x,style===2?y+fly*fly*250:py,style===1?Math.max(.01,1-fly*6):1,style===2?Math.min(1.55,fly*3):fly*9,()=>{
  c.save()
  if(floor||y<100)c.scale(1+squash*.62,1-.7*squash)
  else c.scale(1-.68*squash,1+.52*squash)
  pigeon(0,0,1,0,game.size,1)
  c.restore()
  const scale=1+pop*.65
  at((9+game.size*1.67)*(1-.5*squash),-(13+game.size*2.3)*(floor||y<100?1-.7*squash:1+.52*squash),scale,0,()=>{
   for(const side of [1,-1]){
    const ex=side*(8+pop*5),ey=-4-8*pop-side*4
    oval(ex,ey,10,12,'white',2)
    if(s<.32)oval(ex+side*3,ey-2,2.6,4,ink)
    else at(ex,ey,1,0,()=>path('M-4 -5L4 5M-4 5L4 -5',null,3))
   }
  })
 })
 // Ejected feathers flutter, heavier burgers follow short ballistic arcs.
 if(s>.14)for(let i=0;i<29;i++){
  const a=i*2.4,b=1-Math.exp(-3*s)
  const px=101+(63+Math.cos(a)*(85+i*6))*b+10*Math.sin(15*s+i)*b
  const fy=y+(Math.sin(a)*(85+i*5)-(floor?155:60))*b+184*s*s
  at(px,fy,.65+i%4*.17,a+3*s,()=>{
   if(i%4===0)path('M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z',gold,1.8)
   else path('M0 12L0 6Q-10 2 -4 -12Q6 -9 5 -3L1 -2L5 0Q4 6 0 6Z',i%2?cream:'#afa7ff',1.6)
  })
 }
 const n=Math.min(24,game.food)
 for(let i=0;i<n;i++){
  const u=s-.08-.16*i/n
  if(u<0)continue
  const vx=n===1?147:-110+440*i/(n-1)
  const vy=(floor?-510:y<110?22:-335)-i*137%181
  at(101+vx*u,y+vy*u+513*u*u,.79,7*u*(i%2?1:-1),()=>burger(0,0,1))
 }
 if(s<.66)at(222,Math.max(125,Math.min(585,y-68))-42*s,Math.min(1,s*12,(.66-s)*9),-.17,()=>{
  label(['SPLAT!','POP!','Z Z Z','BOING!','CRASH!'][style],0,18,42,gold,9,170)
 })
}
function powerBird(){
 const y=game.y,phase=game.rushAge
 
 for(let i=0;i<28;i++){
  const x=460-((i*131+phase*(520+i*21))%560)
  box(x,(i*79)%690,16+i*2,2+i%2,profile.skin===10?(i%3?'#80ffca95':'#37da8f'):i%3?'#74fdff95':'#ff56c4')
 }
 at(101,y,1,0,()=>{
  for(let j=0;j<5;j++){
   const col=[['#ff56e3','#24ebff','#ffea44'],['#f67755','#ffffff'],['#ffc631','#ffe9a3'],['#91faff','#88afff'],['#ff3333','#ff89ae'],['#fafad7','#ffc381'],['#78ffff','#4aa5ff'],['#c7ced9','#f38955'],['#ffff9a','#ffcd26'],['#ff82bc','#fff5cb'],['#1de58d','#aaffda'],['#ab7bff','#76edff']][profile.skin][j%(profile.skin?2:3)]
   at(-46,(j-2)*22,1,0,()=>{
    const z=6*Math.sin(t*31+j)
    path('M-70 '+z+'L-32 -3L-37 4L4 0L-47 12L-42 4Z',col)
   })
  }
  oval(0,0,70,63,profile.skin===10?'#29d78142':'#ff31bf42')
  aura(gear(3),0,0,phase)
  const inflate=1+Math.max(0,1-phase*4)*.36
  pigeon(0,0,inflate*(game.power<.32?1+game.power*1.44:1.46),game.power<.32?Math.sin(game.power*50)*.26:0,Math.min(6,game.power*19),1,true)
  for(let i=0;i<2;i++)at(10,i?59:-60,1,i?.1:-.1,()=>{
   path('M-61 0L-33 -4L-36 1L-12 -2L0 6L-14 1L-44 6L-40 0Z',profile.skin===10?(i?'#31fa96':'#b1ffd7'):i?'#ff4ac6':'#ffea55')
  })
 })
}
function scene(){
 c=world
 c.save()
 const shake=state==="crash"?5*Math.max(0,1-crashAge*3):Math.max(0,shakeTime*12)
 if(shake){c.translate(200+shake*Math.sin((t+crashAge)*96),370+shake*Math.cos(crashAge*83));c.scale(1.03,1.03);c.translate(-200,-370)}
 const d=state==='home'?t*20:game.distance
 const zone=state==='home'?1:game.demo?2:game.world
 city(d,zone)
 if(transition>0&&state!=='home'&&!game.demo){
  // Blend moving scenery only. Never capture Bruno, food or obstacles.
  const dst=c
  try{c=backdrop.getContext('2d');city(d,previousWorld)}finally{c=dst}
  const mix=Math.min(1,transition/.7)
  c.save();c.globalAlpha=mix*mix*(3-2*mix);c.drawImage(backdrop,0,0);c.restore()
 }
 if(state==='home'&&!page){
 for(let i=0;i<3;i++){
   const q=(t*1.7+i*.37)%1
   box(46-32*q,322+i*17,12+18*q,3,cream)
  }
  for(let i=-1;i<=1;i++){
   const offset=Math.round(Math.sin(t*5)*2)
   box(312+19*i,283+Math.abs(i)*6+offset,4,11,'#fff3a8')
   box(312+22*i,280+Math.abs(i)*6+offset,4,6,cream)
  }
  trailFX(profile.trail,57,359,.65)
  pigeon(166+Math.round(9*Math.sin(t*2)+20*Math.max(0,Math.sin(t*2))**8),342+Math.sin(t*3)*4,1.53,-.04,4.3)
  burger(314,333+Math.sin(t*3+1)*6,1.74)
 }else{
  if(!page){game.gates.forEach(chimney)
  if(state==='play'||state==='pause')drawGhost()
  if(game.power)for(const b of game.bonus)if(!b.taken&&b.x>-30&&b.x<434){
   shine(b.x,b.y,4,gold);burger(b.x,b.y,1.55)
  }
  if(state==='play'||state==='pause')trailFX(profile.trail,101-game.widthRadius-6,game.y+6,1)
  if(state==='over'&&game.demo)pigeon(101,game.y,1,0,0)
  else if(state==='crash'||state==='over')impact(crashAge)
  else if(game.power)powerBird()
  else pigeon(101,game.y+(ready?Math.sin(t*4)*5:0),1,ready?0:Math.max(-.25,Math.min(.35,game.v/1100)),game.size,game.bite)}
 }
 c.restore()
 c=displayCtx
 c.drawImage(grid,0,0,400,740)
}

function stepBox(x,y,w,h,f,r=5){
 box(x+r,y,w-2*r,h,f);box(x,y+r,w,h-2*r,f)
}
function panel(x,y,w,h,f){
 if(press&&press.x>x&&press.x<x+w&&press.y>y&&press.y<y+h&&h<70){
  const p=(performance.now()-press.time)/180
  if(p<1)y+=Math.round(4*Math.sin(p*6.28)*(1-p))
 }
 stepBox(x-3,y-3,w+6,h+9,ink,7)
 stepBox(x,y,w,h,f)
 box(x+6,y,w-12,3,'#ffffff45')
 box(x+6,y+h-4,w-12,4,'#28153750')
}
function shine(x,y,k,col=cream){
 box(x-k,y-4*k,2*k,8*k,col);box(x-4*k,y-k,8*k,2*k,col);box(x-2*k,y-2*k,4*k,4*k,col)
}
const logoLetters={
 F:[63,63,48,62,62,48,48,48],
 A:[30,63,51,51,63,63,51,51],
 T:[63,63,12,12,12,12,12,12],
 P:[62,63,51,51,63,62,48,48],
 I:[63,63,12,12,12,12,63,63],
 G:[31,63,48,55,55,51,63,31],
 E:[63,63,48,62,62,48,63,63],
 O:[30,63,51,51,51,51,63,30],
 N:[51,51,59,63,63,55,51,51]
}
function logoWord(word,top,dx,dy,colors){
 const start=200-(word.length*7-1)*dx/2
 for(const [border,offset,color] of [[6,8,ink],[6,0,ink],[0,5,'#b64952'],[0,0,null]]){
  word.split('').forEach((ch,i)=>logoLetters[ch].forEach((row,j)=>{
   for(let b=0;b<6;b++)if(row&(32>>b)){
    const x=start+(7*i+b)*dx,y=top+j*dy
    box(x-border,y+offset-border,dx+border*2,dy+border*2,color||colors[j])
    if(!color&&!(logoLetters[ch][j-1]&(32>>b)))box(x,y,dx,3,'#fffde3')
   }
  }))
 }
}
function title(){
 logoWord('FAT',77,9,8,['#fffdf2','#fffdf2','#fffdf2','#fffdf2','#ffe5dc','#ffe5dc','#ffc5cd','#ffadbd'])
 logoWord('PIGEON',157,8,9,['#fff597','#ffed7f','#ffe968','#ffdf53','#ffcb3f','#ffbd3a','#ffaa36','#ff9741'])
 for(const side of [-1,1])at(200+side*107,110,1,0,()=>{
  c.scale(side,1)
  for(let i=0;i<3;i++){
   const w=42-i*10
   stepBox(0,i*10-12,w,13,ink,3);box(3,i*10-9,w-6,6,i===2?'#ffc1da':cream)
  }
 })
}
function trophy(x,y){
 box(x-10,y-7,20,10,gold);box(x-8,y-5,16,6,ink)
 box(x-6,y-9,12,13,gold);box(x-4,y-7,3,7,cream)
 box(x-2,y+4,4,4,gold);box(x-6,y+8,12,2,gold)
}
function icon(rows,x,y,color,unit=3){
 rows.forEach((line,j)=>{
  for(let i=0;i<line.length;i++)if(line[i]==='1')box(x+i*unit,y+j*unit,unit,unit,color)
 })
}
const icons={
 play:['100000','111000','111110','111111','111110','111000','100000'],
 retry:['0011100','0100010','1000001','1000001','0001001','0000110','0001111'],
 home:['0001000','0011100','0111110','1111111','0111110','0110110','0110110'],
 bolt:['0001110','0011100','0111000','1111111','0001110','0011100','0011000','0110000'],
 sound:['000100010','001101001','111100101','111100101','111100101','001101001','000100010'],
 muted:['000100000','001100000','111101010','111100100','111101010','001100000','000100000']
}
function primary(text,y,symbol='play'){
 const x=75,w=250
 panel(x,y-27,w,54,'#d75941')
 stepBox(x,y-27,w,46,'#ffb62e')
 stepBox(x,y-27,w,36,'#ffda51')
 box(x+6,y-26,w-12,5,'#fff9ac')
 box(x+6,y+16,w-12,4,'#ff8d37')
 icon(icons[symbol],x+21,y-13,ink)
 label(text,216,y-3,23,ink,0,177)
 box(x+w-17,y-18,5,5,'#fff8b7')
}
function secondary(text,y,symbol){
 panel(101,y-20,198,40,'#554080')
 box(109,y-18,182,2,'#b08fce')
 icon(icons[symbol],118,y-11,symbol==='bolt'?cyan:'#f1c4fc')
 label(text,213,y,16,cream,0,145)
}
function meters(){
 panel(14,14,130,46,game.energy<30&&Math.sin(t*12)>0?'#af3458':'#322653')
 if(game.shield&&!game.power&&state==='play'){
  const phase=game.clock*5
  for(let i=0;i<5;i++){
   const angle=phase+i*Math.PI*2/5
   const x=Math.round(101+Math.cos(angle)*(game.widthRadius+29))
   const y=Math.round(game.y+Math.sin(angle)*(game.radius+35)-6)
   const u=game.shield>.09&&Math.sin(phase*4+i*3)>.15?2:1
   box(x-3*u,y-u,7*u,2*u,'#b55b24')
   box(x-u,y-3*u,2*u,7*u,'#b55b24')
   shine(x,y,u,gold);box(x-u,y-u,2*u,2*u,cream)
  }
 }
 burger(30,27,.54)
 for(let j=0;j<10;j++){
  const x=46+9*j
  box(x,21,7,12,'#544077')
  const h=Math.round(Math.max(0,Math.min(1,game.energy/10-j))*12)
  if(h){box(x,33-h,7,h,game.energy<28?'#ff7656':'#7ae39e');box(x,33-h,7,2,'#ffffff99')}
 }
 label('Chonk',44,47,15,'#ffd4ef')
 for(let i=0;i<6;i++){
  box(75+i*10,42,9,10,'#624271')
  box(75+i*10,42,Math.round(9*clamp01(game.size-i)),10,game.size>=4.8&&Math.sin(t*17)>0?gold:'#ff60b0')
 }
 label(countdown?Math.ceil(countdown):game.score,200,39,40,countdown?gold:cream,8,83)
 if(game.power){
  stepBox(62,78,276,45,'#170e38')
  box(72,78,256,2,'#ff56bf')
  if(game.chain)label('Smash x'+game.chain,200,142,19,gold,5)
  label(game.rushBites?'+'+(game.rushBites*.25)+'s • '+game.rushBites+' burgers':'Tap to hop • Eat for time',200,664,17,cream,5,320)
  label('Maximum Chonk!',200,96,20,cream)
  icon(icons.bolt,76,88,cyan,2);icon(icons.bolt,310,88,cyan,2)
  box(71,113,258,5,'#5a396b')
  box(71,113,258*game.power/3,5,'#ff55ab')
  for(const g of game.gates)if(g.blast<.55)label('+3',230,game.y-55-g.blast*80,28,cream,6)
 }
}
function results(){
 if(state==='over'&&!game.demo)return
 const paused=state==='pause',test=game.demo&&!paused,record=newBest&&!paused&&!test
 const accent=paused?'#89efd1':test?cyan:record?gold:'#ff9cb5'
 const title=paused?'Paused':test?'Demo complete':record?'New best!':game.wreck?'Wrecking ball!':'Game over'
 const detail=paused?'Ready to fly?':test?'Demo scores do not count':reason
 box(0,0,400,740,'#170f35aa')
 const base=test?506:568
 panel(39,188,322,base-188,'#73539b')
 stepBox(44,193,312,base-200,'#30224e')
 box(57,193,286,3,accent)
 for(const x of [64,328])for(const y of [210,base-29])box(x,y,7,7,'#805eac')
 for(const side of [-1,1]){
  shine(200+side*86,155,2,accent)
  shine(200+side*106,179,1,cream)
 }
 for(const [r,color] of [[61,ink],[57,accent],[53,'#51376d']]){
  for(let j=-r;j<=r;j+=4){
   const w=4*Math.round(Math.sqrt(r*r-j*j)/4)
   box(200-w,176+j,2*w,4,color)
  }
 }
 pigeon(202,184,1,0,paused?2:4,1,test||game.power>0)
 label(title,200,267,29,accent,0,282)
 label(game.target!==null&&game.target!==undefined&&!paused?(game.score>game.target?"Challenge won!":"Target "+game.target):detail,200,300,15,cream,0,277)
 stepBox(57,321,286,86,'#201738')
 for(const [i,s,n] of [[0,'Score',game.score],[1,'Burgers',game.burgers],[2,'Best',best]]){
  const x=105+i*95
  label(s,x,344,14,'#d6bcec')
  label(n,x,378,26,i===2?gold:cream,0,80)
  if(i<2)box(x+47,339,2,49,'#503963')
 }
 primary(paused?'Resume':test?'Menu':'Try again',457,paused?'play':test?'home':'retry')
 if(!test)secondary('Main menu',526,'home')
 if(record){
  trophy(93,263);trophy(307,263)
  for(let i=0;i<26;i++){
   const x=i%2?370+i%3*9:12+i%3*9
   box(x,118+i*47%462,4,8,[gold,cyan,pink][i%3])
  }
 }
}
function draw(){
 buttons=[]
 if(page){
  menu()
  const q=Math.min(1,(performance.now()-menuSince)/185)
  if(q<1){
   c.save();c.globalAlpha=.38*(1-q)**2
   box(0,0,400,740,'#211633');c.restore()
  }
  tapRipple();toastUI();return
 }
 scene();effects()
 if(state==='home')home()
 else if(state==='play'||state==='crash'){
  meters()

  if(game.streak>=2&&state==='play'&&!game.power)label('Perfect x'+game.streak,200,77,14,gold,4,156)
  if(state==='play'){panel(268,7,54,51,'#352859');for(const x of [286,298])box(x,21,6,23,cream)
   if(ready){
    panel(68,437,264,62,'#352859')
    label('Tap to flap',200,468,23,gold)
   }}
 }else {results();resultExtras()}
 toastUI()
 if(state==='play')panel(332,7,55,51,'#352859')
 else panel(346,15,38,36,'#352859')
 icon(sound?icons.sound:icons.muted,state==='play'?346:352,23,cream)
 tapRipple()
}
function tapRipple(){
 if(!press)return
 const f=(performance.now()-press.time)/240
 if(f>=1){press=null;return}
 c.save();c.globalAlpha=1-f
 for(let j=0;j<6;j++)box(press.x+Math.cos(j*1.047)*f*32,press.y+Math.sin(j*1.047)*f*32,4,4,cream)
 c.restore()
}
function beep(hz,end,d=.1){
 if(!sound||nativeCall("sample",{name:"tone"+hz,gain:1})||!audio)return
 let o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime
 o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,now+d)
 g.gain.value=.075;g.gain.exponentialRampToValueAtTime(.001,now+d)
 o.connect(g).connect(audio.destination);o.start();o.stop(now+d)
}
let heldAt=null,acc=0,menuSince=-1000,press=null
function homeScreen(){
 if(state==='pause'&&game.measured)insights.emit('abandon',{flight:game.flightID,seconds:game.clock})
 if(game.target!=null)challenge=0
 ready=false;countdown=0
 page='';buttons=[];state='home';game=new Flight();heldAt=null;ghost=null;music();draw()
}
function start(mode){
 offsets={sky:0,rush:0}
 wake()
 const day=utcDay(),seed=mode==='daily'?day:challenge||1+Math.floor(Math.random()*4294967294)
 const demo=mode==='demo'
 game=new Flight(seeded(seed));Object.assign(game,{seed,day,mode,demo,target:mode==='classic'&&challenge?target:null})
 if(game.target!=null)challenge=seed
 ghost=game.target!=null?readGhost(seed):null
 game.legacyPickup=game.target!=null&&params.get('v')!=='2'
 if(ghost)ghost.flight.legacyPickup=game.legacyPickup
 ready=!demo;countdown=0
 if(demo)game.activate()
 state='play';page='';buttons=[];heldAt=null;acc=0;particles.length=0
 newBest=false;flash=0;last=performance.now();callTime=0;transition=0;worldTime=demo?0:1.15
 music();sample('coo',6.37,.85,1.8);draw()
}
function act(key,tap=false){
 if(key==='mute'){
  sound=!sound
  if(!sound)nativeCall("stopEffects",true)
  try{localStorage.pigeonSound=sound?'on':'off'}catch{}
  return
 }
 if(key==='pause'&&state==='play'){pause();return}
 if(state==='pause'){state='play';countdown=ready?0:3;heldAt=null;last=performance.now();wake();music();return}
 if(key==='pause'||state==='crash')return
 if(state!=='play'&&game.demo){homeScreen();return}
 if(state==='over')insights.retry(game,tap)
 if(state!=='play'){start(key==='demo'?'demo':state!=='home'&&game.mode==='daily'?'daily':'classic');return}
 if(countdown){heldAt=null;return}
 if(ready){insights.start(game);ready=false;last=performance.now();music();flapFX();return}
 if(game.power)heldAt=null
 if(game.input(0))flapFX()
}
canvas.onpointerdown=e=>{
 e.preventDefault();if(!e.isPrimary||e.button!==0)return
 wakeFrames()
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*400/r.width,y=(e.clientY-r.top)*740/r.height
 if(state!=="play"||y<65)press={x,y,time:performance.now()}
 const hit=buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)
 if(hit){hit.fn();draw();return}
 if(page)return
 if(y<65&&x>=(state==='play'?327:340)){act('mute');return}
 if(state==='home')return
 if((state==='pause'||state==='over')&&y>=500&&y<=555&&x>=95&&x<=305){homeScreen();return}
 if((state==='pause'||state==='over')&&(y<416||y>497||x<60||x>340))return
 if(state==='play'&&y<65&&x>=263){pause();return}
 if(state==='play'&&!game.power)heldAt=game.clock
 act('fly',state==='over'&&x>=75&&x<=325&&y>=430&&y<=484)
}
window.onpointerup=window.onpointercancel=()=>{heldAt=null}
window.onkeyup=e=>{if(['Space','Enter','ArrowUp'].includes(e.code))heldAt=null}
window.onkeydown=e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 wakeFrames()
 if(page){if(e.code==='Escape')openPage('');return}
 if(e.code==='KeyC'&&state==='home'){start('demo');return}
 if(e.code==='KeyH'&&['over','pause'].includes(state)){homeScreen();return}
 if(!['Space','ArrowUp','Enter','KeyM','KeyP','Escape'].includes(e.code))return
 e.preventDefault()
 if(state==='play'&&!game.power&&['Space','ArrowUp','Enter'].includes(e.code))heldAt=game.clock
 act(e.code==='KeyM'?'mute':['Escape','KeyP'].includes(e.code)?'pause':'fly')
}
function pause(){if(state==='play'){nativeCall('stopEffects',true);wakeFrames();if(game.measured){insights.checkpoint(game);insights.emit('pause',{flight:game.flightID})}state='pause';heldAt=null;music()}}
window.onblur=pause
// Throttle drawing only outside active gameplay. Never accumulate skipped physics.
let lastInput=performance.now(),deadline=0,rafID=null,sleepID=null
function cancelFrames(){
 if(rafID!=null)cancelAnimationFrame(rafID)
 if(sleepID!=null)clearTimeout(sleepID)
 rafID=sleepID=null
}
function requestFrame(){
 sleepID=null
 if(!document.hidden&&rafID==null)rafID=requestAnimationFrame(pacedFrame)
}
function wakeFrames(){
 lastInput=performance.now();deadline=0
 if(sleepID!=null){clearTimeout(sleepID);sleepID=null}
 requestFrame()
}
function quietScreen(){return state==='home'||state==='pause'||state==='over'||(state==='play'&&ready)}
function pacedFrame(now){
 rafID=null
 if(document.hidden)return
 if(!quietScreen()){deadline=0;frame(now);return}
 const idle=now-lastInput
 if(idle>=45000){
  // Keep wall-clock daily information current and cycle earned rewards.
  if(page==='Daily'||page==='Personal Records'||(state==='over'&&game.notices?.length>1)){
   frame(now)
  }
  return
 }
 const period=idle>=15000?100:1000/30
 if(now+1<deadline){requestFrame();return}
 deadline=deadline&&now-deadline<period?deadline+period:now+period
 frame(now)
}
function scheduleFrame(now){
 if(document.hidden)return
 if(quietScreen()&&now-lastInput>=45000){
  if(page==='Daily'||page==='Personal Records'||(state==='over'&&game.notices?.length>1))
   sleepID=setTimeout(requestFrame,state==='over'?1000:15000)
 }else if(quietScreen()&&now-lastInput>=15000){
  sleepID=setTimeout(requestFrame,Math.max(0,deadline-performance.now()-18))
 }else requestFrame()
}
document.onvisibilitychange=()=>{if(document.hidden){pause();cancelFrames()}else wakeFrames()}
window.onpageshow=wakeFrames
let last=performance.now()
function frame(now){
 const dt=Math.max(0,Math.min(quietScreen()?1:.08,(now-last)/1000));last=now
 if(state==='play'||state==='home')t+=dt
 if(state==='over'&&!game.demo){game.noticeAge+=dt;game.resultAge+=dt}
 if(state==='play'&&ready)wingPhase+=dt*12
 else if(state==='play'&&countdown)countdown=Math.max(0,countdown-dt)
 else if(state==='play'){
  updateGaze(dt);tickFX(dt);wingPhase+=dt*(game.power?53:game.coffee?43:19+game.size*2.8)
  if(heldAt!==null&&game.clock-heldAt>.37){
   heldAt=null
   if(game.input(1)){
    spray(73,game.y+12,'#89fa61',23);sample('gas',4.06,.46,.8,1.18);vibrate(28);banner('Emergency gas!')
   }
  }
  acc+=dt*(game.power&&game.rushAge<.10&&!game.demo?.55:1)
  while(acc>=STEP&&state==='play'){
   acc-=STEP;const old=game.score
   stepGhost()
   const end=game.tick(STEP,gameEvent)
   if(old<=best&&best&&game.score>best&&!game.demo){game.record=true;banner('New best!')}
   if(end){
    reason=end;state='crash';crashAge=0;heldAt=null
    game.death=game.wreck?4:game.energy<=0?2:game.seed%4
    sample('brick',5,.7,.72);beep(460,42,.16);vibrate(55);finishRun()
   }
  }
 }else if(state==='crash'){
  const previous=crashAge
  crashAge+=dt*(crashAge<.13?.58:1)
  if(previous<.31&&crashAge>=.31)sample('sad',6.34,.92,2.3,.69)
  if(crashAge>=(game.wreck?1.49:1.14)){state='over';lastInput=now}
 }
 music();draw();scheduleFrame(now)
}
insights.init()
if(insights.consent===null&&!challenge&&typeof window.addEventListener==='function')openPage('Privacy')
draw();requestFrame()
art.onload=draw
// Opening another replay fragment in the same tab does not reload the page.
window.onhashchange=()=>{
 if(location.hash.startsWith('#seed='))location.reload()
}

function openChallenge(value){
 wakeFrames()
 const next=new URLSearchParams(value)
 if(!(Number(next.get('seed'))>>>0))return
 homeScreen()
 challenge=Number(next.get('seed'))>>>0
 target=Number(next.get('beat'))>>>0
 insights.link(next)
 params.set('v',next.get('v')||'1')
 params.set('ghost',next.get('ghost')||'none')
 draw()
}
