const WORLDS=['Sunny Rooftops','Sunset City','Neon Nights','Winter Wonderland','Volcano Valley','Outer Space']
const FOODS=['Burger','Pizza','Donut','Broccoli','Chili','Gold burger','Coffee']
const STEP=1/120
function seeded(n){
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
class Flight{
 constructor(random=Math.random){
  Object.assign(this,{random,power:0,rushAge:0,bonus:[],rushBites:0,trailLog:[],demo:false,wreck:null,bite:1,y:355,v:0,size:0,energy:100,shield:0,gasUses:0,chain:0,distance:0,score:0,food:0,gates:[],combo:0,maxCombo:0,perfect:0,streak:0,longest:0,flapAge:1,lastEmpty:false,lastGold:false,close:0,coins:0,burgers:0,calories:0,smashes:0,boosts:0,skipped:0,routeIndex:0,passes:0,fast:0,coffee:0,gas:0,dry:0,maxDry:0,clock:0,gain:0,lastFood:0,near:0,record:false,actions:[],ticks:0})
  this.add(440,340);this.flap()
 }
 get world(){const n=this.score;return n<15?0:n<30?1:n<50?2:n<75?3:n<100?4:5}
 add(x,y){
  // Fixed RNG budget per gate. Hunger does not change the seeded route.
  const r=this.random(),sign=this.random()<.5?-1:1,roll=this.random(),alt=this.random()
  const first=this.routeIndex===0
  if(first)this.goldGate=12+Math.floor(alt*5)
  const gap=Math.max(155,208+Math.max(0,10-this.routeIndex*2)-this.routeIndex++*1.45)
  const hungry=this.energy<=35&&!this.power
  const special=this.routeIndex===this.goldGate
  const empty=!special&&!first&&!this.lastEmpty&&roll<.42
  const dual=!special&&!first&&!empty&&roll>.86
  let kind=special?5:first?0:r<.52?0:r<.66?1:r<.77?2:r<.86?3:r<.92?4:r<.925&&this.routeIndex>Math.max(15,this.goldGate)&&!this.lastGold?5:6
  this.lastEmpty=empty
  this.lastGold=!empty&&kind===5
  const recovery=hungry&&(empty||kind!==5)&&(this.energy<24||empty||kind===4||kind===6)
  const reach=Math.min(62,gap/2-25)
  const offset=recovery?39:kind===5||kind===2?reach+2:reach
  // Keep standard snacks clear of the central 40 px. Rescue burgers sit closer.
  const place=(side,distance)=>side>0?y+distance-10:y-distance+Math.min(5,Math.max(1,distance-51))
  if(recovery)kind=0
  const other=kind===3?0:alt<.55?3:kind===1?0:1
  const sway=this.routeIndex>=45&&this.routeIndex%3===0?Math.min(23,6+(this.routeIndex-45)*.23):0
  this.gates.push({x,y,baseY:y,sway,phase:alt*6.283,gap,kind,snack:place(sign,offset),empty:empty&&!recovery,
   choice:dual?{kind:other,snack:place(-sign,reach)}:null,clearance:Infinity})
 }
 get radius(){return 15+this.size*3.4}
 get widthRadius(){return 19+this.size*4.3}
 activate(){
  this.rushAge=0;this.rushBites=0;this.hopped=false
  const mid=Math.min(450,Math.max(305,this.y))
  this.bonus=[-80,40,-55,55].map((offset,i)=>({x:420+268*i,y:mid+offset}))
  this.chain=0;this.power=3;this.size=6;this.v=0;this.energy=100;this.boosts++;this.firstChonk??=this.clock;this.fast=this.coffee=0
 }
 flap(){
  if(this.power)return
  this.flapAge=0
  this.v=-313+this.size*1.5-(this.coffee>0?24:0)
 }
 input(type){
  if(this.power&&type===1)return false
  if(type===1){
   if(this.size<2.7||this.gas>0)return false
   this.gasUses++;this.size-=2.4;this.v=-420;this.gas=1.15
  }else if(this.power){
   this.hopped=true;this.flapAge=0;this.v=-365
  }else this.flap()
  this.actions.push(this.ticks*2+type)
  return true
 }
 logSnack(kind){
  this.trailLog.push(kind)
  if(this.trailLog.length>8)this.trailLog.shift()
 }
 band(item,g){return item.snack<g.y-30?0:item.snack>g.y+30?2:1}
 eat(g,event,item=g){
  const n=item.kind
  if(this.flightID)this.caught[this.band(item,g)]++
  this.logSnack(n);this.lastFood=n;this.food++;this.combo++;this.maxCombo=Math.max(this.maxCombo,this.combo)
  this.dry=0;this.coins+=1+Math.min(4,Math.floor(this.combo/3))
  if(n===0||n===5)this.burgers++
  this.calories+=[520,330,610,40,70,980,130][n]
  this.energy=Math.min(100,this.energy+[36,29,33,45,23,100,32][n])
  this.gain=[1.25,.85,1.85,-1.2,.4,8,.35][n]+(n<3&&this.combo>=2?.5:0)
  if(n===4)this.fast=1.2
  if(n===6)this.coffee=2.6
  if(n===5||this.size+this.gain>=6.07)this.shield=.45
  this.bite=0;g.eaten=true;event('eat')
 }
 tick(dt,event){
  this.flapAge+=dt;this.clock+=dt;this.ticks++
  for(const key of ['shield','fast','coffee','gas','near'])this[key]=Math.max(0,this[key]-dt)
  const world=this.world
  if(this.power>0){
   this.rushAge+=dt;this.power-=dt
   if(this.power<1e-8){
    this.bonus=[];this.shield=.5;this.power=0;this.size=0;this.bite=1
    this.flap();event('shrink')
   }
  }
  const dx=dt*(this.power?392:Math.min(210,134+this.score*1.85)*(this.fast?1.42:1))
  this.distance+=dx
  if(!this.power){
   const drain=this.passes<5?4:8
   if(this.energy>=30&&this.energy-dt*drain<30)event('hungry')
   this.energy-=dt*drain;this.size=Math.max(0,this.size-dt*(this.combo>=2?.09:.17))
   const growth=age=>Math.min(1,Math.max(0,(age-.25)/.14))
   const before=growth(this.bite)
   this.bite=Math.min(1,this.bite+dt)
   if(before===0&&growth(this.bite)>0)event('gulp')
   this.size=Math.max(0,Math.min(6,this.size+this.gain*(growth(this.bite)-before)))
   if(this.size>=4.8&&this.size-this.gain*(growth(this.bite)-before)<4.8)event('heavy')
   if(this.size>=6)this.activate(),event('power')
  }
  if(this.power){
   const exitGate=this.gates.find(g=>!g.pass&&g.x-this.power*392>211)
   this.v=Math.min(420,this.v+dt*990)
   this.y+=this.v*dt
   if(this.power<.42){
    // Blend into the next opening, keeping the last hop responsive.
    const target=exitGate?exitGate.y+22:370
    this.y+=(target-this.y)*dt*10
   }
   if(this.y<118||this.y>600)this.v=0
   this.y=Math.max(118,Math.min(600,this.y))
   for(const b of this.bonus){
    b.x-=dx
    if(b.taken||!this.hopped||Math.hypot((b.x-132)/41,(b.y-this.y+34)/43)>1)continue
    b.taken=true;this.rushBites++;this.food++;this.burgers++;this.calories+=520;this.coins++
    this.power+=.25;this.logSnack(0);event('extend')
   }
  }else{
   this.v+=(905+this.size*44)*dt*(world===5?.78:1);this.y+=this.v*dt
   if(this.y+this.radius>=690)return 'Hit the pavement!'
   if(this.y-this.radius<=0)return 'Flew too high!'
   if(this.energy<=0)return 'Out of energy! Eat a snack.'
  }
  for(const g of this.gates){
   g.x-=dx
   if(g.sway&&!g.pass){
    const y=g.baseY+g.sway*Math.sin((440-g.x)*1.85/210+g.phase)
    g.snack+=y-g.y
    if(g.choice)g.choice.snack+=y-g.y
    g.y=y
   }
   if(g.blast!==undefined){g.blast+=dt;continue}
   if(this.power){
    if(g.x<=211&&!g.pass){
     g.blast=0;g.hitY=this.y;g.eaten=true;g.pass=true
     this.streak=0;this.smashes++;this.chain++;this.coins+=3;this.score+=3;event('smash')
    }
    continue
   }
   if(g.pass)continue
   const r=this.radius
   // Fixed pickup area around the face. A larger belly does not collect food.
   if(this.flightID&&!g.empty&&!g.seen&&g.x<=139){
    g.seen=true;this.slots[this.band(g,g)]++
    if(g.choice)this.slots[this.band(g.choice,g)]++
   }
   if(!g.eaten&&!g.empty){
    // Give dives a little more time to pull up without widening the vertical band.
    const catches=item=>{
     const below=item.snack>g.y
     if(this.legacyPickup)return Math.hypot((g.x-110)/(below?29:25),(this.y-5-item.snack)/20)<1
     // Extra reach around the face, independent of weight and collision radius.
     const dx=(g.x-110)/(below?32:28),dy=(this.y-5-item.snack)/24
     return dx*dx+dy*dy<1
    }
    if(catches(g))this.eat(g,event)
    else if(g.choice&&catches(g.choice))this.eat(g,event,g.choice)
   }
   if(g.crossing===undefined&&g.x<=101)g.crossing=Math.abs(this.y-g.y)
   const edge=Math.max(0,Math.abs(g.x-101)-34)
   const gap=g.gap/2-Math.abs(g.y-this.y)
   if(edge<this.widthRadius){
    const clearance=gap-r*Math.sqrt(1-(edge/this.widthRadius)**2)
    g.clearance=Math.min(g.clearance,clearance)
    if(clearance<0&&!this.shield){
     if(this.size>=4.75){this.wreck={gate:g,side:this.y<g.y?-1:1};return 'Chimney demolished!'}
     return 'Hit a chimney!'
    }
   }
   if(g.x+34+this.widthRadius<101){
    g.pass=true;this.passes++;this.score++;this.coins++
    if(!g.empty&&!g.eaten){this.combo=0;this.skipped++;this.dry++;this.maxDry=Math.max(this.maxDry,this.dry)}
    if(g.clearance<7){
     this.streak=0;this.close++;this.near=.7;this.score++;event('close')
    }else if(g.crossing<=8){
     this.perfect++;this.streak++;this.longest=Math.max(this.streak,this.longest)
     this.coins++;if(this.streak%3===0)this.score++
     event('perfect')
    }else{this.streak=0;event('point')}
   }
  }
  if(this.world!==world)event('world')
  const last=this.gates.at(-1)
  if(last.x<245){
   const nextY=last.baseY+(this.random()-.5)*214
   this.add(last.x+254,Math.max(190,Math.min(499,nextY)))
  }
  if(this.gates[0].x< -60)this.gates.shift()
 }
}
if(typeof module!=='undefined')module.exports={Flight,seeded,STEP}
