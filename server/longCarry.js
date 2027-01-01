import {dens,greatBlows,hurtStage} from '../shared/greatBeasts.js'
import {passage,lineGap,onShell} from '../shared/longCarry.js'
import {distance} from '../shared/rules.js'
import {wounded} from './together.js'

const {atan2,sin,cos,abs,min,max,round}=Math
const face=(e,p)=>atan2(p.x-e.x,e.z-p.z),home=dens.longcarry
const across=(e,p)=>abs((p.x-e.x)*cos(e.yaw)+(p.z-e.z)*sin(e.yaw))
const forward=(e,p)=>(p.x-e.x)*sin(e.yaw)-(p.z-e.z)*cos(e.yaw)
const quiet=(e,now)=>e.move==='bill'&&e.swung+8>now

// An axe can part the far end too, beyond reach of the animal itself.
export function cutsPainter(e,p){
 if(!e.wind||e.move!=='painter'||!e.aim||distance(e,p)>10||
   !['sword','steel','knife','axe','waraxe','boardingaxe','shortsword','longsword','greatsword'].includes(p.tool))return false
 if(onShell(e,p))return true
 const tip={x:p.x+1.34*sin(p.yaw),z:p.z-1.34*cos(p.yaw)}
 return lineGap(e,tip)<1.43||lineGap(e,p)<.83
}

export function carryHit(game,e,p,n,melee,kind){
 const now=game.w.time
 if(distance(p,home)>home.r||distance(p,e)>home.r)return 0
 const riding=onShell(e,p)
 if(melee&&cutsPainter(e,p)){
  delete e.aim
  if(e.crossing>=7)e.secondBow=now
  else e.loose=now
  e.wind=e.launch=0;e.swung=now;e.open=e.next=now+2.44
  game.msg('The bow slips. Strike under the rim.','snap',p.id)
  return round(min(n,50)*1.28)
 }
 const open=e.open>now
 const hook=melee?forward(e,p)>1.15&&across(e,p)<2.4:kind==='snout'
 const raw=min(n,62)
 // The neck stays out for one long breath. From the shell the hook
 // can be reached over the front lip. A shell shot merely chips horn.
 const soft=open&&(hook||(e.loose||e.secondBow)&&e.move==='painter')
 return max(1,round(raw*(soft?.82:open&&riding&&melee?.37:open?.23:.052)))
}

function turn(e,a){
 const d=atan2(sin(a-e.yaw),cos(a-e.yaw))
 e.yaw+=max(-.105,min(.105,d))
 return abs(d)<.12
}
function step(game,e,to,stride){
 const a=face(e,to)
 if(!turn(e,a))return
 if(stride(game,e,a,.154,true)||stride(game,e,a,.154)){
  e.yaw=a
  const u=sin(a),v=-cos(a)
  e.slope=max(-.4,min(.4,(game.t.height(e.x+u,e.z+v)-game.t.height(e.x-u,e.z-v))*.5))
 }
}
function contact(game,e,players,refs,finish){
 const m=greatBlows[e.move],now=game.w.time
 if(now+.0001<e.launch)return
 const struck=[]
 for(const q of players){
  if(distance(q,home)>home.r||distance(e,q)>m.reach||onShell(e,q)||abs(q.y-e.y)>2.7)continue
  if(e.move==='bill'&&(across(e,q)>1.19||forward(e,q)<.5))continue
  if(e.move==='painter'&&lineGap(e,q)>1.16)continue
  if(!refs.visible(game,e,q))continue
  struck.push(q)
 }
 finish(game,e,!!struck.length)
 let caught=false
 for(const q of struck){
  const hp=q.hp
  refs.defend(game,q,e,m.damage,e.move==='bill'?'bite':'cut')
  if(q.hp<hp)caught=true
 }
 e.open=caught?0:now+(e.move==='bill'?6.7:2.45)
 delete e.aim
}

export function carry(game,e,p,players,refs,stride,finish){
 const now=game.w.time
 if(e.wind)return contact(game,e,players,refs,finish)
 e.target=p.id
 if(e.warn>now){turn(e,face(e,p));return}
 e.warn=e.calmness=0
 if(quiet(e,now)||e.open>now)return
 const stage=hurtStage(e)
 if(!e.stage&&stage){
  e.stage=1;e.crossing=0
  for(const q of players)if(distance(q,e)<32)game.msg('Up the tail. Cut the rope on his back.','creak',q.id)
 }
 const to=e.stage===1&&passage[e.crossing]
 if(to){
  if(distance(e,to)<.24){e.crossing++;return}
  if(e.crossing!==5&&e.crossing!==7||e.castAt===e.crossing||e.next>now){
   step(game,e,to,stride)
   return
  }
 }else if(e.stage===1&&stage===2)e.stage=2
 const d=distance(e,p),rider=onShell(e,p)
 if(!to&&!rider){
  if(!turn(e,face(e,p)))return
  if(d>6.18){
   const bank=e.stage?passage.at(-1):home
   if(distance(e,bank)<2.4&&d<32)step(game,e,p,stride)
   return
  }
 }
 if(e.next>now||refs.stance(game,p).pause>now)return
 // Once the wreckage is off, there is no broadside left to swing.
 // On the far bank he digs in and waits for the next clean bite.
 const bare=e.stage===2&&e.loose&&e.secondBow
 e.move=to?'painter':rider||!bare&&e.move==='bill'?'gunwale':'bill'
 if(to)e.castAt=e.crossing
 const m=greatBlows[e.move]
 e.wind=e.launch=now+m.wind;e.duration=m.wind;e.beat++
 if(to){
  const yaw=rider?e.yaw+Math.PI/2:face(e,p)
  const x=e.x+m.reach*sin(yaw),z=e.z-m.reach*cos(yaw)
  e.aim={x,y:game.t.height(x,z),z}
 }
 wounded(e,p.id)
}
