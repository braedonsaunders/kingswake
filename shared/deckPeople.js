import {prizeMate,prizePeople} from './seaPrizes.js'
import {coldSnap} from './winter.js'
import {officerKind} from './cast.js'
import {hulls,crossing,clashTime} from './navy.js'
import {form,hullPlan,sweepSeats} from './hullDeck.js'
import {blocksSight} from './crewDeck.js'
import {shipLife,watchRole,orders,makeRoom,companyLife,cabinWatch,changeWatch,gunDivisions,gunDetail,onDuty,crewKey,watchSize,watchKinds} from './shipLife.js'
import {shipDeckId,deckBounds} from './deckFall.js'
import {toShip,toWorld,sheer as galleySheer,Y0 as galleyY0} from './galleyDeck.js'
import {muster as galleyMuster,station as galleyStation,relief as galleyRelief,passengerAt} from './galleyCrew.js'
import {floorY as galleyFloorY,purser as galleyPurser,roster as galleyRoster} from './galleyLife.js'
import {hourOf} from './attend.js'
import {boatAt,seats as getawaySeats} from './getaway.js'
import {seeded} from './rules.js'
import {women,absent} from './citizens.js'
import {factions} from './factions.js'
import {looksLike} from './raids.js'
import {netYaw} from './lakeHazards.js'
import {fray,reared} from './kraken.js'

const {sin,cos,abs,min,max,hypot,floor,ceil,sign,PI}=Math
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const hash=(a,b=0)=>{let x=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);x=(x^(x>>>13))*1274126177;return ((x^(x>>>16))>>>0)/4294967296}
const batteries=gunDivisions()

export const deckVesselClasses=['own-ship','enemy-ship','moored-ship','dreadnought','marines','galley','traffic','ferry','tender','hazard-wagon','hazard-net','hold-raid-boat','floating-site']

// One person base for every vessel on the lake. Defaults keep a sailor nailed to
// their moving deck with reactions turning in place; each vessel overrides role,
// dress, clip and deck frame.
export function vesselPerson(base,over={}){
 const as=over.as||base.as||'sailor'
 const lady=women.has(as)
 return {
  saved:true,mobile:true,walk:false,yield:false,detail:2,
  size:lady?.95:.98,
  ...base,...over,as,
  at:{x:0,y:0,z:0,a:0,clip:'idle',run:0,prop:null,...base.at,...over.at}
 }
}

const theirKinds=['raider','cutthroat','raider','brute','cutthroat','raider','raider','cutthroat','raider']
const shirts=['tunic trousers boots','shirt trousers boots','hide breeches riding','shirt breeches furboots','smock trousers boots','gambeson breeches boots']
const colours=[0x244056,0xd8ceb6,0xb59e80,0x829bac,0x45535d,0x854736,0x5a624d,0xbeac91,0x444449]
const uniforms={frigate:0x1b3550,crown:0x543251,liner:0x264640,schooner:0x28646b,brig:0x233c59,packet:0x3b485e}
const hairTones=[0x2b1e13,0x754936,0x312213,0x241811,0x544839,0x3e2818,0xaba392,0x885631,0x645c54]
const bottomTones=[0x574732,0x373940,0x645344,0x3d4852]
const wetTones=[0xa06f2c,0x916d36,0x4a5350,0xab7736]

function shipDeckLook(i,hull,foe,wet,cabin){
 const wear=wet?['tunic','hood','trousers','boots']:shirts[i%shirts.length].split(' ')
 const hatName=wet?'straw':['felt','coif','felt',null,'straw','felt','coif',null,'felt'][i%9]
 const look={
  wear,hair:hairTones[i%hairTones.length],
  top:foe?0x503a34:colours[i%colours.length],
  bottom:bottomTones[i%4],
  second:wet?wetTones[i%4]:0x343c42
 }
 if(cabin){
  look.wear=hull==='schooner'?['shirt','trousers','boots']:hull==='liner'||hull==='packet'?['robe','boots']:['tunic','hood','trousers','boots']
  look.top=hull==='schooner'?0xead6b5:0xf8edd7
  look.second=uniforms[hull]||0x343c42
  look.bottom=0x313339
  if(hull==='liner'&&i===3)look.second=0x742938
 }
 const hat=hatName&&(!cabin||hull==='frigate'||hull==='brig')?{name:hatName,tint:wet?look.second:i%2?0x803426:0x323634,lean:(i%3-1)*.05}:null
 return {look,hat}
}

function shipJobClip(q,t){
 if(q.walk>.05)return {clip:'walk',prop:null,run:t*1.25}
 const j=q.job
 if(j==='warm')return {clip:'crouch',prop:null,run:t}
 if(j==='reel'||j==='duck')return {clip:'crouch',prop:null}
 if(j==='sponge'||j==='load'||j==='run'||j==='aim'||j==='brace')return {clip:j==='aim'?'gaze':j==='run'?'heave':j==='load'?'lift':j==='brace'?'crouch':'tend',prop:null}
 if(j==='swab'||j==='stone')return {clip:'sweep',prop:'broom'}
 if(j==='caulk')return {clip:'caulk',prop:'hammer'}
 if(j==='hammer')return {clip:'hammer',prop:'hammer'}
 if(j==='coil'||j==='splice'||j==='canvas'||j==='mend'||j==='net')return {clip:'mend',prop:'netting'}
 if(j==='tune')return {clip:'lute',prop:'lute'}
 if(j==='wash')return {clip:'peg',prop:null}
 if(j==='paint')return {clip:'tend',prop:null}
 if(j==='cook')return {clip:'stir',prop:'pan'}
 if(j==='eat'||j==='bite')return {clip:'dine',prop:null}
 if(j==='nap'&&q.hammock)return {clip:'hammock',prop:null}
 if(j==='sit'||j==='nap'||j==='doze'||j==='patience')return {clip:'sit',prop:null}
 if(j==='cards'||j==='deal')return {clip:'chat',prop:null}
 if(j==='powder'||j==='pump'||j==='relay'||j==='douse')return {clip:'pail',prop:'bucket'}
 if(j==='hack')return {clip:'chop',prop:'axe',run:t*1.15+q.x*3}
 if(j==='ward')return {clip:'brandish',prop:'axe',run:t+q.z*2}
 if(j==='dragged')return {clip:'swim',prop:null,run:t*1.7}
 if(j==='cheer')return {clip:'cheer',prop:null}
 if(j==='alarm'||j==='rescue')return {clip:'shout',prop:null}
 if(j==='chat')return {clip:'chat',prop:null}
 if(j==='fish')return {clip:'angle',prop:'rod'}
 if(j==='haul'||j==='sound'||j==='weigh'||j==='moor'||j==='lash'||j==='smother'||j==='reef')return {clip:'heave',prop:null}
 if(j==='tally'||j==='read'||j==='log'||j==='chart'||j==='course'||j==='prize'||j==='reckon'||j==='study'||j==='letters'||j==='petition')return {clip:'tally',prop:'ledger'}
 if(j==='lamp')return {clip:'idle',prop:'lantern'}
 if(j==='wound')return {clip:'bandage',prop:null}
 if(j==='grumble')return {clip:'idle',prop:null}
 return {clip:'gaze',prop:null}
}

function shipBoardState(w,s,players){
 for(const p of players||[]){
  if(p.ship?.board?.enemy===s.id)return {ship:p.ship,board:p.ship.board}
 }
 return null
}

// Far-rail surrender seats computed deterministically from the hull plan.
export function surrenderSeats(hull,side){
 const plan=hullPlan(hull),f=-side,near=[]
 const spots=plan.spots.filter(o=>o.l===0&&o.x*f>plan.width(o.z/plan.half)-1.15&&o.z<plan.half*.4&&o.z>-plan.half*.62)
  .sort((a,b)=>abs(a.z+1)-abs(b.z+1))
 for(const o of spots){
  if(near.length<min(4,1+(hulls[hull].L/8|0))&&near.every(q=>hypot(q.x-o.x,q.z-o.z)>.95))near.push(o)
 }
 return near.map((o,i)=>({...o,yaw:f*PI/2+(i%2?.14:-.2),i}))
}

// Overboard jump arc when a hull founders or panic clears the rail.
function jumpArc(s,t,base,i,side){
 const start=(s.lost||s.hitAt||t)+.15+(i%4)*.24
 const age=t-start
 if(age<0||age>5.5)return null
 const b=deckBounds({id:shipDeckId(s),hull:s.hull,x:base.x,y:base.y,z:base.z})
 const outSide=side||(base.x>=0?1:-1)
 const railX=outSide*(b.halfX(base.z)+.25),farX=outSide*(b.halfX(base.z)+2.35)
 if(age<1.15){
  const u=age/1.15,k=ease(u)
  const x=base.x+(farX-base.x)*k
  const y=base.y*(1-k)-.35*k+1.35*sin(PI*u)
  return {x,y,z:base.z,yaw:outSide>0?-PI/2:PI/2,clip:u<.75?'run':'swim',overboard:true}
 }
 return {x:farX+outSide*.25*sin(t+i),y:-.35+.04*sin(t*2.4+i),z:base.z+.18*cos(t*1.3+i),yaw:outSide>0?-PI/2:PI/2,clip:'swim',overboard:true}
}

export function shipDeckPeople(w,s,players=[],fleet=[],opts={}){
 if(!s?.fit||!hulls[s.hull])return []
 const t=w.time,foe=s.id<0&&!s.watchBoat,deckId=shipDeckId(s),out=[]
 const activeBoarders=foe?(w.province?.enemies||[]).filter(e=>e.hp>0&&e.deck?.id===deckId):[]
 const boarded=foe?shipBoardState(w,s,players):null
 const cleared=!!boarded?.board?.clear
 const marineFray=!!(boarded?.board?.how==='marines'&&!boarded.board.foot&&!cleared)
 // Sinking / abandoned ship: hands vault over the rail and swim rather than vanishing.
 if(s.hp<=0||s.lost){
  if(!s.lost||t-s.lost>6||!foe)return []
  const n=min(4,max(1,s.crew||2)),f=form(s.hull)
  for(let i=0;i<n;i++){
   const side=i%2?1:-1,z=(i/max(1,n-1)-.5)*f.half*.75
   const base={x:side*max(.4,f.width(z/f.half)-.9),y:f.sheer(z/f.half)+.04,z}
   const arc=jumpArc(s,t,base,i,side)
   if(!arc)continue
   const key=crewKey(s,i)
   if(absent(w,key))continue
   const world=toWorld(s,arc.x,arc.z),as=theirKinds[i%theirKinds.length]
   out.push(vesselPerson({
    id:i,key,as,people:prizePeople(s,i),role:'sailor',seed:abs(s.id)*13+i+7,foe:true,friend:false,ship:s,seat:i,
    deck:{id:deckId,hull:s.hull,x:arc.x,y:arc.y,z:arc.z},
    deckHull:{kind:'ship',id:s.id,yaw:s.yaw,overboard:true},
    ...shipDeckLook(i,s.hull,true,false,false),
    at:{x:world.x,y:arc.y,z:world.z,a:arc.yaw-s.yaw,clip:arc.clip,run:t,lx:arc.x,ly:arc.y,lz:arc.z,lyaw:arc.yaw}
   }))
  }
  return out
 }
 const visit=s.winterCamp?.visitor
 if(visit&&t>=visit.at&&t<visit.end){
  const d=max(0,12-(t-visit.at)*1.4,12-(visit.end-t)*1.4),x=visit.x+d
  const point=toWorld(s,x,0),a=(visit.end-t<9?-1:1)*Math.PI/2-s.yaw
  out.push(vesselPerson({id:'visitor',key:'winter-visitor.'+s.id,as:'sailor',seed:s.id+31,role:'fisher',friend:true,
   ...shipDeckLook(1,s.hull,false,true,false),deckHull:{kind:'point',...point,y:.075,yaw:a},
   at:{...point,y:.075,a,clip:d?'walk':'idle',run:t,prop:'lantern'}}))
 }
 if(!s.crew)return []
 // Cleared prize: surviving crew sit/crouch by the far rail with hands raised.
 if(cleared){
  const side=boarded.ship?sign(toShip(s,boarded.ship.x,boarded.ship.z).x)||1:1
  for(const seat of surrenderSeats(s.hull,side)){
   const key='yield.'+s.id+'.'+seat.i
   if(absent(w,key))continue
   const world=toWorld(s,seat.x,seat.z),as=theirKinds[seat.i%theirKinds.length]
   out.push(vesselPerson({
    id:seat.i,key,as,people:prizePeople(s,seat.i),role:'sailor',seed:abs(s.id)*17+seat.i+3,foe:true,friend:false,ship:s,seat:seat.i,
    deck:{id:deckId,hull:s.hull,x:seat.x,y:seat.y,z:seat.z},
    deckHull:{kind:'ship',id:s.id,yaw:s.yaw},
    ...shipDeckLook(seat.i,s.hull,true,false,false),
    at:{x:world.x,y:seat.y,z:world.z,a:seat.yaw-s.yaw,clip:'surrender',run:t,lx:seat.x,ly:seat.y,lz:seat.z,lyaw:seat.yaw}
   }))
  }
  return out
 }
 // Active marine boarding clash runs its own paired fighters on the enemy deck.
 if(marineFray)return marineDeckPeople(w,boarded.ship,s)

 const deckPlayers=[]
 for(const p of players||[]){
  // Snapshots carry deckhand. On the server the same feet live in helms.
  const a=p.travel
  if(!a&&p.ship?.id===s.id){
   const feet=p.deckhand||opts.helms?.get(p.id)?.deck
   if(feet&&(feet.ship??s.id)===s.id&&(feet.hull??s.hull)===s.hull)deckPlayers.push(feet)
  }
  if(a?.deck?.id===deckId)deckPlayers.push({x:a.deck.x,y:a.deck.y,z:a.deck.z})
  else if(a?.aboard&&hypot(a.x-s.x,a.z-s.z)<hulls[s.hull].L){
   const l=toShip(s,a.x,a.z)
   deckPlayers.push({x:l.x,y:a.y,z:l.z})
  }
 }
 // Hostile boarders on our own deck occupy real space too.
 if(!foe)for(const e of w.province?.enemies||[])if(e.keel===s.id&&e.hp>0&&e.deck?.id===deckId)deckPlayers.push(e.deck)
 const distant=s.escort&&opts.detail===false&&opts.far>85
 const count=min(distant?3:opts.detail===false?(foe||s.officers?.mage?6:5):9,watchSize(s))
 const ownFray=!foe&&s.board?.how==='marines'&&!s.board.foot
 const avail=ownFray?max(1,s.crew-(s.board.men||0)):s.crew
 const o=orders(s,t,{all:players,fleet})
 // Broadside hit: sailors near the breach flinch/duck, and gunners answer fire.
 const hitAge=s.hitAt?t-s.hitAt:Infinity
 if(hitAge<6&&foe)o.fight=true
 // With the Kraken's head up the gunners run out for the broadside.
 const beast=w.monster?.kind==='kraken'&&w.monster.arms.some(a=>a.ship===s.id)?w.monster:null
 if(beast&&reared(beast,t)>0)o.fight=true
 const watch=Array.from({length:count},(_,i)=>i<avail&&shipLife(s,t,i,o))
 cabinWatch(s,t,watch,o,deckPlayers)
 changeWatch(s,t,watch,o)
 makeRoom(s.hull,watch,deckPlayers,s)
 companyLife(s,t,watch,o)
 fray(w.monster,s,t,watch,deckPlayers)

 const takenSeats=new Set(activeBoarders.map(e=>e.seat).filter(v=>v!=null))
 // Enemy helmsman at the wheel (player helmsmen stay real avatars in shipCompany).
 if(foe&&!activeBoarders.length){
  const key=crewKey(s,'helm')
  if(!absent(w,key)){
   const f=form(s.hull),hx=0,hy=f.floorY+.02,hz=hulls[s.hull].L*.38+.4
   const world=toWorld(s,hx,hz),duck=hitAge<.95
   out.push(vesselPerson({
    id:'helm',key,people:prizePeople(s,1),as:'raider',role:'helmsman',seed:abs(s.id)*19+5,foe:true,friend:false,ship:s,seat:-1,
    deck:{id:deckId,hull:s.hull,x:hx,y:hy,z:hz},
    deckHull:{kind:'ship',id:s.id,yaw:s.yaw},
    look:{top:0x4b342d,bottom:0x2b2928,second:0x343c42},hat:{name:'felt',tint:0x2a2624},
    at:{x:world.x,y:hy,z:world.z,a:-s.yaw,clip:duck?'crouch':'wheel',run:t,lx:hx,ly:hy,lz:hz,lyaw:0}
   }))
  }
 }

 const snap=coldSnap(w)
 for(let i=0;i<watch.length;i++){
  const at=watch[i]
  if(at&&!at.below&&!at.cabin&&!o.fight&&!s.relief){
   if(s.winterCamp&&!hulls[s.hull].oared){
    const f=form(s.hull),z=f.half*(hulls[s.hull].house?-.4:.14)+(i===2?-.95:0)
    if(i>=3||deckPlayers.some(q=>abs(q.z-z)<.8))continue
    Object.assign(at,{x:(i%2?1:-1)*f.beam*.34,z,y:f.sheer(z/f.half),walk:0,job:'warm',yaw:i%2?PI/2:-PI/2})
   }else if(snap&&!snap.warning||s.winterCamp)continue
  }
  if(!at||at.hidden||takenSeats.has(i))continue
  if(at.below&&opts.belowVisible===false)continue
  if(at.cabin&&opts.far!=null&&opts.far>form(s.hull).half+12)continue
  if(opts.sight&&blocksSight(opts.sight,at.x,at.z))continue
  const key=crewKey(s,i)
  if(absent(w,key))continue
  const injury=w.province?.casualties?.[key]
  if(!foe&&injury?.hp>0&&injury.hp<injury.full&&!injury.alarm&&injury.heal>t&&!at.walk&&!at.height&&!at.lower&&!at.cabin&&!hulls[s.hull].oared)at.job='wound'
  const officer=s.officers?.[watchRole(s,i,t)]
  const as=officer?officerKind(officer):(foe?theirKinds:watchKinds)[i%9]
  const woman=as==='deckhand'
  const braving=at.job==='hack'||at.job==='ward'||at.job==='dragged'
  const nearBlast=!braving&&hitAge<1.6&&(s.hitZ==null||abs(at.z-s.hitZ)<6.5)
  const act=hulls[s.hull].oared?{clip:at.job==='row'?'row':'sit',run:t}:nearBlast?{clip:'crouch',prop:null}:shipJobClip(at,t)
  const world=toWorld(s,at.x,at.z)
  const {look,hat}=shipDeckLook(i,s.hull,foe,!!at.wet,!!at.cabin)
  const talk=!foe?{ship:s.id,index:i,officer,seed:i,x:at.x,y:at.y,z:at.z,activity:at.job}:undefined
  out.push(vesselPerson({
   id:i,key,as,name:officer?.name||s.signed?.[i]||prizeMate(s,i),people:s.relief?'dwarf':s.watchBoat?'elf':officer?.people||prizePeople(s,i),role:at.job||'crew',seed:abs(s.id)*13+i+1,
   size:(woman?.93:.96)+.08*hash(i,s.id),
   foe,friend:!foe,ship:s,seat:i,talk,
   deck:{id:deckId,hull:s.hull,x:at.x,y:at.y,z:at.z},
   deckHull:{kind:'ship',id:s.id,yaw:s.yaw,seat:i,ship:s,flat:at.job==='dragged'},
   look,hat,
   at:{x:world.x,y:at.y,z:world.z,a:at.yaw-s.yaw,clip:act.clip,run:act.run??t,prop:act.prop,lx:at.x,ly:at.y,lz:at.z,lyaw:at.yaw}
  }))
 }

 // At a distance only the sweep blades are visible. Their beat
 // continues even when the men under the gunwale have left the roster.
 if(hulls[s.hull].sweeps&&(opts.far??0)<32){
  for(const {x,y,z,seat} of sweepSeats){
   const key=crewKey(s,seat)
   if(seat>=avail||absent(w,key)||takenSeats.has(seat))continue
   const world=toWorld(s,x,z),clip=o.underway?'row':'sit'
   out.push(vesselPerson({
    id:seat,key,as:'sailor',role:'crew',seed:abs(s.id)*13+seat+1,size:.96,
    foe,friend:!foe,ship:s,seat,
    deck:{id:deckId,hull:s.hull,x,y,z},deckHull:{kind:'ship',id:s.id,yaw:s.yaw},
    ...shipDeckLook(seat,s.hull,foe,false,false),
    at:{x:world.x,y,z:world.z,a:PI-s.yaw,clip,run:s.burst?t*1.65:t,lx:x,ly:y,lz:z,lyaw:PI}
   }))
  }
 }
 if(s.hull==='dreadnought'){
  for(let j=0;j<batteries.length;j++){
   const post=batteries[j]
   if(!onDuty(post,s,o)||post.row&&opts.far!=null&&opts.far>95)continue
   const key=crewKey(s,post.seat)
   if(absent(w,key))continue
   const q=gunDetail(post,t,s,o,deckPlayers)
   const world=toWorld(s,q.x,q.z)
   const look={style:post.as==='docker'?0:1,top:[0xa09579,0x973c2d,0xc3b797,0x324352,0x87634a][j%5],bottom:j%2?0x433e35:0x243044}
   const hat=j%4===0?null:{name:j%3?'felt':'coif',tint:j%2?0x733428:0x292e33}
   const talk=!foe?{ship:s.id,index:6+j,seed:j,x:q.x,y:q.y,z:q.z,activity:q.job}:undefined
   out.push(vesselPerson({
    id:post.seat,key,as:post.as,role:post.role,seed:abs(s.id)*31+j+7,
    size:post.row?.82:.92+.12*hash(j,s.id),
    foe,friend:!foe,ship:s,seat:post.seat,talk,offset:j*1.93%7,
    gunPost:{j,post,progress:q.progress,yaw:q.yaw,fight:o.fight},
    deck:{id:deckId,hull:s.hull,x:q.x,y:q.y,z:q.z},
    deckHull:{kind:'ship',id:s.id,yaw:s.yaw,seat:post.seat,ship:s},
    look,hat,
    at:{x:world.x,y:q.y,z:world.z,a:q.yaw-s.yaw,clip:q.clip,run:q.run,prop:q.prop,lx:q.x,ly:q.y,lz:q.z,lyaw:q.yaw}
   }))
  }
 }
 return out
}

// Marine boarding clash: deterministic positions on the enemy deck from s.board
// + w.time so both server and client share the exact same fighters.
const marinePlacesCache=new Map()
export function marinePlaces(hull,side){
 const k=hull+':'+side
 if(marinePlacesCache.has(k))return marinePlacesCache.get(k)
 const plan=hullPlan(hull),way=plan.way(side)
 const f=plan.spots.filter(o=>o.l===0&&o.z>way.z+3).length>=plan.spots.filter(o=>o.l===0&&o.z<way.z-3).length*.7?1:-1
 const pairs=[],near=(x,z)=>plan.spots.some(o=>o.l===0&&hypot(o.x-x,o.z-z)<.22)
 for(const o of plan.spots.filter(o=>o.l===0).sort((a,b)=>hypot(a.x-way.x,a.z-way.z-f*2.2)-hypot(b.x-way.x,b.z-way.z-f*2.2))){
  if(pairs.length<5&&near(o.x,o.z-f*.6)&&near(o.x,o.z+f*.6)&&pairs.every(p=>hypot((p.x-o.x)*1.05,(p.z-o.z)*.62)>1.25))pairs.push(o)
 }
 const res={plan,way,f,pairs}
 marinePlacesCache.set(k,res)
 return res
}

const mineAs=['sailor','docker','smith','sailor','deckhand']
const theirsAs=['raider','cutthroat','raider','brute','raider']
export function marineDeckPeople(w,s,e){
 const b=s?.board
 if(!b||b.how!=='marines'||b.foot||b.clear||!e||e.hp<=0)return []
 const side=sign(toShip(e,s.x,s.z).x)||1,l=marinePlaces(e.hull,side),n=l.pairs.length
 if(!n)return []
 const t=w.time,deckId=shipDeckId(e),beam=form(e.hull).beam
 const oursTotal=min(n,b.sent||1),foesTotal=min(n,b.foes||1)
 const oursAlive=max(1,min(oursTotal,ceil((b.men||0)/(b.sent||1)*oursTotal-.01)))
 const foesAlive=e.crew?max(1,min(foesTotal,ceil(e.crew/(b.foes||1)*foesTotal-.01))):0
 const startAt=b.started??(b.until-crossing-clashTime)
 const age=max(0,t-startAt),going=age<crossing,stance=b.stance??2,engaged=!going&&(stance===1||b.round>0)
 const out=[]
 function add(us,i,o){
  const key=(us?'marine.':'defender.')+e.id+'.'+i
  if(absent(w,key))return
  let x=o.x,z=o.z+(us?-1:1)*l.f*.62,y=o.y,clip='brandish'
  if(us){
   const jump=.35+i*.42
   if(age<jump)return
   const k=min(1,(age-jump)/.95)
   if(k<1){
    const q=ease(k),sx=side*(beam+.9),sz=l.way.z+(i-oursTotal/2)*.7
    x=sx+(o.x-sx)*q;z=sz+(z-sz)*q;y=o.y+1.25*sin(PI*k)*(1-k*.3);clip='run'
   }
  }
  if(!engaged&&!(us&&age<1.3+i*.42)){
   if(us){z-=l.f*(.35+.2*(i%2));clip=stance===1?'crouch':'idle'}
   else if(stance===0){x=o.x*.8+.12*sin(i*9);z=l.pairs[0].z+l.f*(1.9+.35*(i%2));clip='shout'}
   else{z+=l.f*(1.1+.5*(i%3));x+=.3*sin(t*.9+i*2);clip=stance===1?'brandish':'gaze'}
  }else if(engaged){
   const swing=sin(t*5.4+i*1.9+(us?0:PI))
   z+=(us?1:-1)*l.f*.14*swing
   clip=swing>.25?'chop':'brandish'
  }
  const standY=l.plan.standing(x,z,y+.3,.05)?.[0]
  if(standY!=null&&(!us||age>=1.3+i*.42))y=standY
  const yaw=l.f>0===us?PI:0
  const world=toWorld(e,x,z),as=us?mineAs[i%5]:theirsAs[i%5]
  out.push(vesselPerson({
   id:(us?'m':'f')+i,key,as,role:us?'marine':'defender',seed:abs(e.id)*23+i+(us?40:0),
   foe:!us,friend:us,ship:e,seat:i,
   deck:{id:deckId,hull:e.hull,x,y,z},
   deckHull:{kind:'ship',id:e.id,yaw:e.yaw},
   ...shipDeckLook(i,e.hull,!us,false,false),
   at:{x:world.x,y,z:world.z,a:yaw-e.yaw,clip,run:t,lx:x,ly:y,lz:z,lyaw:yaw}
  }))
 }
 for(let i=0;i<oursAlive;i++)add(true,i,l.pairs[i])
 for(let i=0;i<foesAlive;i++)add(false,i,l.pairs[i])
 return out
}

export function galleyDeckPeople(w,g,q,reach=150){
 const list=g?.galleys?.list
 if(!list?.length)return []
 const t=w.time,hour=hourOf(t),out=[]
 for(const l of list){
  if(l.damage?.sunk!=null||l.d>reach||!(l.near?.visible||l.far?.visible))continue
  const id=l.s.id,s=l.at,st=w.province?.galley?.[id],loud=!!(st?.alarm&&st.alarm.until>t),fear=st?.fear
  const hull=l.near?.visible?l.near:l.far
  const lost=k=>st?.lost?.includes(k)
  const baseSeed=l.s.n*61+11
  const crew=galleyMuster(id)
  for(let i=0;i<crew.length;i++){
   const m=crew[i],token=m.key,key='galley.'+id+'.'+token
   if(lost(token)||absent(w,key))continue
   if((hour<430||hour>1560)&&m.role==='player')continue
   let x,y,z,a,clip,prop=m.prop||null,purserK
   if(m.role==='purser'){
    purserK=galleyPurser(id,fear&&!fear.end?fear.at:t)
    x=purserK.x;z=purserK.z;a=purserK.a;y=purserK.in?galleyY0:max(galleyY0,galleySheer(z))
    clip=loud?'surrender':purserK.walks?'walk':purserK.in?'tally':'gaze'
    prop=purserK.in?m.prop||null:null
   }else{
    const at=galleyStation(id,m,st,t)
    x=at.x;z=at.z;a=at.a;y=at.l===0?max(galleyY0,galleySheer(z)):galleyFloorY[at.l]
    clip=galleyRelief(st,token,t)?'wheel':m.clip
    if(m.role==='master'&&(st?.drive?.pilot||abs(s.speed)<.2))clip='gaze'
    if((hour<430||hour>1560)&&m.role==='fiddler')clip='gaze'
    if(fear&&!fear.end&&t>fear.at+.4){
     if(m.role==='master')clip='surrender'
     else if(m.role==='gambler')clip='huddle'
     else if(m.role!=='aunt'){clip='crouch';prop=null}
    }
    if(m.clip==='fiddle'&&clip!=='fiddle'||m.clip==='lute'&&clip!=='lute')prop=null
    else if(m.clip==='fiddle'||m.clip==='lute')prop=m.clip
   }
   const r=seeded((baseSeed+i*17)%99991+1);r()
   const world=toWorld(s,x,z)
   out.push(vesselPerson({
    id:token,key,as:m.as,role:m.role,seed:baseSeed+i*17,
    size:women.has(m.as)?.95+r()*.04:.98+r()*.05,
    token,
    deck:{id,x,y,z},
    deckHull:{kind:'galley',id,root:hull,yaw:s.yaw},
    galley:{id,token,role:m.role,k:purserK,m},
    at:{x:world.x,y,z:world.z,a:a-s.yaw,clip,run:t,prop,lx:x,ly:y,lz:z,lyaw:a}
   }))
  }
  for(const p of galleyRoster(id,s,t,{loud})){
   const token=p.i+'/'+p.key,key='galley.'+id+'.'+token
   if(lost(token)||absent(w,key))continue
   const at=passengerAt(id,p,st,t)
   if(!at)continue
   let clip=p.dance!=null?'dance':at.do||p.place.clip
   if((clip==='idle'||clip==='gaze')&&!(floor(t/11+p.i*3.7)%4))clip='chat'
   const r=seeded(p.seed%99991+1);r()
   const world=toWorld(s,at.x,at.z)
   out.push(vesselPerson({
    id:token,key,as:p.as,role:'passenger',seed:p.seed,
    size:women.has(p.as)?.95+r()*.04:.98+r()*.05,
    token,
    deck:{id,x:at.x,y:at.y,z:at.z},
    deckHull:{kind:'galley',id,root:hull,yaw:s.yaw},
    galley:{id,token,i:p.i,key:p.key,p,passenger:true},
    at:{x:world.x,y:at.y,z:world.z,a:at.a-s.yaw,clip,run:at.run??t,prop:null,lx:at.x,ly:at.y,lz:at.z,lyaw:at.a}
   }))
  }
 }
 return out
}

export function trafficDeckPeople(w,g){
 const traffic=g?.traffic
 if(!traffic?.near?.length)return []
 const t=g.clock??w.time,time=w.time,ferries=traffic.ferries,out=[]
 for(const l of traffic.near){
  const {o,s}=l
  if(!l.rig||!l.manned||s.laid&&!s.speed&&!s.winterCamp||l.damage?.sunk!=null)continue
  const proto=l.rig.proto,going=s.way>.12
  if(o.k==='packet'){
   const sits=proto.crew.length-2,gen=ferries.past(o,time)
   for(let i=0;i<proto.crew.length;i++){
    const c=proto.crew[i],seat=i-2
    if(seat>=0&&ferries.busy(o,time,seat,sits))continue
    const sitter=i>=2?ferries.sitter(o,seat,sits,gen):null
    const key=sitter?.key||'t'+o.id+'.'+i
    if(absent(w,key))continue
    let clip=going?c.go:c.stop
    if(t-l.wave<3.6&&i===l.who&&!c.oars)clip=/sit|dangle/.test(clip)?'ahoy':'wave'
    if(l.damage&&time-l.damage.hit<3)clip='sit'
    const y=c.y+(c.dy&&clip==='sit'?c.dy:0),run=c.oars?t+l.lift-i*.04:t
    const prop=clip===c.go||clip===c.stop?c.prop||null:null
    out.push(vesselPerson({
     id:i,key,as:sitter?.as||c.as,role:i<2?'sailor':'passenger',seed:o.seed*13+5+i*7,
     look:sitter?.look,size:sitter?.size||1,offset:c.oars?0:undefined,
     deckHull:{kind:'traffic',id:o.id,root:l.rig.root,yaw:l.yaw,oars:c.oars,pin:c.pin,side:c.side,going,c,l},
     at:{x:l.x,y,z:l.z,a:c.a-l.yaw,clip,run,prop,lx:c.x,ly:y,lz:c.z,lyaw:c.a}
    }))
   }
   continue
  }
  const own=o.line,q=own&&Object.values(g.hearths||{}).find(d=>d.lines?.[o.own])?.folk.find(q=>q.id===own.who)
  const crew=proto.crew.filter((c,i)=>!own||i===(s.leg==='home'?2:0)||s.leg!=='home'&&i===3)
  const r=seeded(o.seed*13+5);r()
  for(let i=0;i<crew.length;i++){
   const c=crew[i],key='t'+o.id+'.'+i
   if(absent(w,key))continue
   const isOwner=own&&q&&i===0&&s.leg!=='home'
   const as=isOwner?q.k:c.as,lady=women.has(as)
   let clip=going?c.go:c.stop
   if(t-l.wave<3.6&&i===l.who&&!c.oars)clip=/sit|dangle/.test(clip)?'ahoy':'wave'
   if(l.damage&&time-l.damage.hit<3)clip='sit'
   const y=c.y+(c.dy&&clip==='sit'?c.dy:0),run=c.oars?t+l.lift-i*.04:t
   const prop=clip===c.go||clip===c.stop?c.prop||null:null
   out.push(vesselPerson({
    id:i,key,as,role:'sailor',seed:isOwner?(q.s||q.id):o.seed*13+5+i*11,
    size:isOwner?1:lady?.95+r()*.04:.98+r()*.05,friend:!!own,offset:c.oars?0:undefined,
    deckHull:{kind:'traffic',id:o.id,root:l.rig.root,yaw:l.yaw,oars:c.oars,pin:c.pin,side:c.side,going,c,l},
    at:{x:l.x,y,z:l.z,a:c.a-l.yaw,clip,run,prop,lx:c.x,ly:y,lz:c.z,lyaw:c.a}
   }))
  }
 }
 return out
}

const tenderKin=[['goodwife','docker'],['smith','goodwife'],['crone','sailor'],['goodwife','clerk']]
export function tenderDeckPeople(w,g){
 const hullsMap=g?.deckHulls
 if(!hullsMap?.size)return []
 const t=w.time,out=[]
 for(const [id,entry] of hullsMap){
  if(!id.startsWith('tender:')||!entry.root?.visible)continue
  const index=entry.index|0
  for(let i=0;i<2;i++){
   const key='tender.'+index+'.'+i
   if(absent(w,key))continue
   const as=tenderKin[index%4][i],lady=women.has(as)
   const lx=i?.28:-.3,ly=.17,lz=i?3.35:.4+index*.12,lyaw=i?0:PI*.9+index
   out.push(vesselPerson({
    id:i,key,as,role:i?'helmsman':'passenger',seed:index*19+i*7+3,
    size:lady?.94:.98,friend:true,
    deckHull:{kind:'hull',id,root:entry.root,yaw:entry.yaw||0},
    at:{x:entry.x||0,y:ly,z:entry.z||0,a:lyaw-(entry.yaw||0),clip:i?'wheel':'sit',run:t,lx,ly,lz,lyaw}
   }))
  }
 }
 return out
}

export function hazardDeckPeople(w,g){
 const hullsMap=g?.deckHulls
 if(!hullsMap?.size)return []
 const t=w.time,out=[]
 for(const [id,entry] of hullsMap){
  if(!id.startsWith('hazard:')||!entry.root?.visible)continue
  const m=entry.m
  if(!m)continue
  const key='meeting.'+m.id
  if(absent(w,key))continue
  if(m.kind==='wagon'){
   if(m.state!=='safe')continue
   out.push(vesselPerson({
    id:m.id,key,as:'merchant',role:'driver',seed:47,
    deckHull:{kind:'hull',id,root:entry.root,yaw:m.yaw||0},
    at:{x:m.x0,y:.02,z:m.z0,a:PI-(m.yaw||0),clip:'wave',run:t,lx:0,ly:.02,lz:1.4,lyaw:PI}
   }))
  }else if(m.kind==='net'){
   const age=m.state==='safe'?t-m.actAt:0,yaw=netYaw(m,t)
   out.push(vesselPerson({
    id:m.id,key,as:'sailor',role:'fisher',seed:63,
    deckHull:{kind:'hull',id,root:entry.root,yaw:yaw+PI},
    at:{x:m.x0,y:-.036,z:m.z0,a:-yaw,clip:age>=7?'wave':'row',run:t,lx:0,ly:-.036,lz:.55,lyaw:0}
   }))
  }
 }
 return out
}

const raidCrew=n=>Array.from({length:n},(_,i)=>i?{as:['docker','rover','sailor'][i%3],raid:i,seat:i,x:(getawaySeats.raid[i]||[.3])[0],z:(getawaySeats.raid[i]||[0,1.9])[1],a:0,clip:'sit'}:{as:'brute',raid:2,seat:0,boss:1,x:0,z:-2.35,a:0,up:.24,clip:'wave'})
const gangLook=id=>id==='t1'?{top:0x20242b,bottom:0x2a2622,second:0xd8d2c4,hair:null,skin:1}:{top:0x2b2a30,bottom:0x1f2228,second:0xd8d2c4,hair:null,skin:0}

// Hold raid and thief yawls use the 'raidboat.' prefix so civilian 'yawl.' stays clean.
export function holdBoatPeople(w,g,q,reach=150){
 const holds=w.province?.holds
 if(!holds?.length)return []
 const t=w.time,out=[]
 for(const h of holds){
  const d=(g?.hearths||w.province?.hearths)?.[h.id],b=d?.boat
  if(!b||(b.k!=='raid'&&b.k!=='thief')||b.sunk||b.p.length<4)continue
  const at=boatAt(b,t)
  if(q&&hypot(at.x-q.x,at.z-q.z)>reach+12)continue
  const raid=b.k==='raid',scale=raid?1.16:1,f=factions[b.faction]
  const hullEntry=g?.deckHulls?.get('holdboat:'+h.id)
   if(hullEntry&&!hullEntry.root?.visible)continue
  const back=t-b.in-b.stay
  const yaw=hullEntry?hullEntry.yaw:-at.yaw+(!b.out&&back>-3?PI*min(1,max(0,(back+3)/6)):0)
  const c=cos(yaw),s=sin(yaw)
  const crew=raid?raidCrew(b.n):Array.from({length:b.n},(_,i)=>({seat:i,as:['rover','deckhand'][i%2],thief:'t'+(i+1),x:i%2?.34:-.34,z:[-.1,-.45][i%2],a:i%2?.5:-.4,clip:'sit'}))
  for(let i=0;i<crew.length;i++){
   const w0=crew[i],key='raidboat.'+h.id+'.'+floor(b.at)+'.'+i
   if(absent(w,key))continue
   let ly=.06,clip=w0.clip,a=w0.a
   if(b.men){
    const m=b.men.find(m=>m[0]===w0.seat)
    if(!m)continue
    ly=m[1]?.52:.32
    if(!m[1]){clip='crouch';a+=.7*(w0.seat%2?1:-1)}
    else if(b.out&&!w0.seat&&raid)clip='sit'
   }else if(raid){
    if(t>b.in&&(!b.home||i>=b.n))continue
    ly=.52-(w0.up&&!(b.home&&!i)?.16:0)
    if(b.home&&!i)clip='sit'
   }else{
    if(t>b.in&&!(b.stay<390||d.call?.who?.find(e=>e.id===w0.thief)?.st==='boat'))continue
   }
   const lx=w0.x*scale,lz=w0.z*scale
   const wx=at.x+c*lx+s*lz,wz=at.z-s*lx+c*lz
   const look=w0.thief?gangLook(w0.thief):f&&f.id!=='grubb'?{top:f.colour,second:f.colour,bottom:0x42372f}:w0.boss?looksLike:w0.raid?gangLook(w0.raid%2?'t1':'t2'):undefined
   out.push(vesselPerson({
    id:i,key,as:w0.as,role:raid?'raider':'thief',seed:h.id*13+i+3,size:.96,foe:true,friend:false,look,
    boat:{id:'raidboat:'+h.id,x:lx,z:lz,y:ly,yaw:-yaw},
    deckHull:hullEntry?{kind:'hull',id:'holdboat:'+h.id,root:hullEntry.root,yaw:-yaw,scale:1}:{kind:'point',x:wx,y:ly,z:wz,yaw:-yaw},
    at:{x:wx,y:ly,z:wz,a:yaw+a,clip,run:t,lx:w0.x,ly:ly/scale,lz:w0.z,lyaw:a}
   }))
  }
 }
 return out
}

// Unified client roster for shared/population.js. Every ship, galley, traffic
// boat, tender, hazard and raid boat feeds through this one cast.
export const deckCast={
 id:'deck',x:0,y:0,z:0,yaw:0,c:1,s:0,people:[],
 roster(w,atlas,q,reach,players,quality,g){
  if(!g)return []
  const out=[],seen=new Set(),allPlayers=g.players||[],fleet=w.fleet?.enemies||[]
  const addShip=s=>{
   if(!s||seen.has(s.id)||!hulls[s.hull])return
   const d=hypot(s.x-q.x,s.z-q.z)
   if(d>(s.pale?43:175))return
   seen.add(s.id)
   const root=g.drawnHull?.(s.id)
   if(!root||!root.visible)return
   if(root.userData?.preview)s=root.userData.preview
   const isMine=g.p?.ship?.id===s.id
   const opts={far:d,detail:isMine||d<35||quality!=='low',belowVisible:!isMine||g.belowVisible!==false,sight:isMine?g.gunSight:null}
   out.push(...shipDeckPeople(w,s,allPlayers,fleet,opts))
  }
  for(const p of allPlayers){
   if(p.ship)addShip(p.ship)
   for(const s of p.ships||[])addShip(s)
  }
  for(const e of w.province?.breakers||[])addShip(e)
  for(const e of g.warren?.ships||[])addShip(e)
  for(const guard of g.warren?.guards||[])if(hypot(guard.at.x-q.x,guard.at.z-q.z)<reach)out.push(guard)
  for(const e of fleet)addShip(e)
  for(const f of w.fleet?.foundering||[])addShip(f)
  for(const b of w.province?.berths||[])addShip(b.ship||b)
  out.push(...galleyDeckPeople(w,g,q,150))
  out.push(...trafficDeckPeople(w,g))
  out.push(...tenderDeckPeople(w,g))
  out.push(...hazardDeckPeople(w,g))
  out.push(...holdBoatPeople(w,g,q,150))
  return out
 },
 pose(p,t,o){Object.assign(o,p.at);return true}
}

// Server-side ship and raid-boat targets from the exact same shared crew logic.
export function deckTargets(world,ships,q,reach=210){
 const w=world.w,out=[],seen=new Set(),players=[...world.active?.values()||[]],fleet=w.fleet?.enemies||[]
 const collect=(s,owner)=>{
  if(!s?.fit||seen.has(s.id)||!hulls[s.hull]||hypot(q.x-s.x,q.z-s.z)>reach+60)return
  seen.add(s.id)
  for(const p of shipDeckPeople(w,s,players,fleet,{helms:world.helms})){
   const at=p.at
   out.push({
    x:at.x,y:at.y,z:at.z,angle:at.a,key:p.key,as:p.as,role:p.role,seed:p.seed,size:p.size,
    deck:p.deck,ship:p.ship,shipOwner:owner?.id,seat:p.seat,foe:!!p.foe,friend:!!p.friend,saved:p.saved,
    mobile:true,walk:false
   })
  }
 }
 for(const [owner,s] of ships)collect(s,owner)
 for(const e of fleet)collect(e)
  for(const f of w.fleet?.foundering||[])collect(f)
 for(const p of holdBoatPeople(w,null,q,reach)){
  const at=p.at
  out.push({
   x:at.x,y:at.y,z:at.z,angle:at.a,key:p.key,as:p.as,role:p.role,seed:p.seed,size:p.size,
   boat:p.boat,foe:true,friend:false,saved:true,mobile:true,walk:false
  })
 }
 return out
}
