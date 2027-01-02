import {evening,tableMood} from './handStories.js'
import {watchRoles,habits} from './officers.js'
import {hulls,clamp,bearing,loadTime,muzzle} from './navy.js'
import {form,hullPlan,deckLoads,gunMount,shrouds,spars,lowerDeck} from './hullDeck.js'
import {cabinOf,chartTable,stateStep,inCabin,paceCabin} from './cabins.js'
import {furnitureCollision,seats} from './workshop.js'
import {crewDeck} from './crewDeck.js'
import {crewCalls} from './crewCalls.js'
import {weatherAt} from './skies.js'

const {abs,sin,cos,hypot,atan2,floor,round,min,max,PI}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z,a.y-b.y)
const plans=new Map(),furnished=new Map()
// The same walk planner can leave the occupied boards off its chart.
// Snapshots replace the arrays, so key by the contents of the two floors.
function routes(s){
 const load=deckLoads(s)
 if(!load&&!s.deckFurniture?.length&&!s.quarterFurniture?.length)return
 let key=load?s.hunt:s.hull
 for(const pieces of [s.deckFurniture,s.quarterFurniture]){
  key+='|'
  for(const f of pieces||[])key+=f.id+':'+f.rev+','
 }
 if(!furnished.has(key)){
  if(furnished.size>=24)furnished.delete(furnished.keys().next().value)
  furnished.set(key,watches(s.hull,s))
 }
 return furnished.get(key)
}
// Each watch has a stretch of deck to look after, from a gun to a second
// station. Reserve the walk as well as the two ends. Then even a sudden
// call to the guns cannot send two people through each other on a stair.
export function watches(hull,ship){
 if(!ship&&plans.has(hull))return plans.get(hull)
 const d=hullPlan(hull,ship),h=hulls[hull],{L,B,masts,guns}=h,f=form(hull),{stairs,run,half,width,quarter}=f
 if(h.oared){
  const seats=(h.hands===2?[-.36]:[-1.32,.54]).map(z=>({path:[{x:0,y:h.H+.05,z}]}))
  plans.set(hull,seats)
  return seats
 }
 const top=half*quarter,main=spars(hull).reduce((a,b)=>a.height>b.height?a:b),mz=main.z
 const grid=new Map(),cell=(x,z)=>round(x/.3)*256+round((z-top-.02)/.3)
 function add(x,y,z,l){
  if(l===0&&z>top-1.25&&abs(x-f.door)<.75)return
  if(l===1&&abs(x)<.58&&abs(z-(L*.38+.6))<.72)return
  if(ship&&l%1===0&&furnitureCollision({y,furniture:l?ship.quarterFurniture:ship.deckFurniture},x,y,z,.28))return
  grid.set(cell(x,z),{x,y,z,l})
 }
 for(const p of d.spots)if(p.l===0||p.l===1)add(p.x,p.y,p.z,p.l)
 // The ordinary standing places stop at the bottom step and resume at
 // the landing. Fill in the treads using the same floors as a player.
 for(const {x} of stairs)for(let z=top+.02;z>top-run-.02;z-=.3){
  const p=d.floors(x,z,.26).find(q=>q[1]===.5)
  if(p)add(x,p[0],z,.5)
 }
 const spots=[...grid.values()],tracks=[]
 function clear(a,b){
  if(abs(a.y-b.y)>.45)return false
  // A diagonal between clear squares can still nick the corner of a gun.
  if(a.l===b.l&&a.l!==.5&&abs(a.x-b.x)>.02&&abs(a.z-b.z)>.02){
   if(!d.free(a.x,b.z,a.y)||!d.free(b.x,a.z,b.y))return false
  }
  for(let i=1;i<4;i++){
   const q=i/4,x=a.x+(b.x-a.x)*q,z=a.z+(b.z-a.z)*q,y=a.y+(b.y-a.y)*q,p=d.free(x,z,y)
   if(!p||abs(p[0]-y)>.16)return false
  }
  return true
 }
 const near=(x,z,l)=>{
  let best,score=Infinity
  for(const q of spots)if(q.l===l&&!q.taken){
   const n=(x-q.x)**2+(z-q.z)**2
   if(n<score){score=n;best=q}
  }
  return best
 }
 const directions=[-256,256,-1,1,255,257,-255,-257]
 let search=0
 function route(from,x,z,l){
  if(!from)return
  const stamp=++search,queue=[from]
  from.mark=stamp;from.back=null;from.depth=0
  let best,score=Infinity
  for(let i=0;i<queue.length;i++){
   const a=queue[i],k=cell(a.x,a.z)
   // Once the destination is within reach, try the next two rows
   // for better footing. A blocked rail need not cost a full deck search.
   if(score<1.6&&a.depth>best.depth+2)break
   const n=hypot(x-a.x,z-a.z)+(a.l===l?0:5)
   if(a.l!==.5&&n<score&&distance(a,from)>.82){score=n;best=a;if(n<.21)break}
   for(const u of directions){
    const b=grid.get(k+u)
    if(!b||b.taken||b.mark===stamp||!clear(a,b))continue
    b.mark=stamp;b.back=a;b.depth=a.depth+1;queue.push(b)
   }
  }
  if(!best)return
  const path=[]
  for(let p=best;p;p=p.back)path.unshift({x:p.x,y:p.y,z:p.z,l:p.l})
  return path
 }
 const count=min(9,floor(h.hands/2)+2)
 for(let i=0;i<count;i++){
  const side=i%2?-1:1,bank=side<0?'left':'right'
  // Start at the pair nearest the mainmast. The messenger comes
  // down the flight nearest the last gun.
  const index=clamp(round((mz/L-(h.fore||0))/(h.fore?.2:.53)*guns+(guns-1)/2),0,guns-1)
  const gun=[index,guns-1,0,max(0,index-2),1][i>>1]%guns
  const {rope,z:gz}=gunMount(hull,side,gun,'saker'),gx=rope[3][0],x=side*max(.39,abs(gx)-.46)
  const a=near(x,gz,0)
  let path
  if(i===2)path=route(a,-width(.72)+.78,L*.36,1)
  else if(i<2)path=route(a,side*(width(mz/half)-.72),mz+.38,0)
  else if(hull==='dreadnought'&&i<6)path=route(a,x-side*1.88,gz-.1,0)
  else path=route(a,side*(B*.45-.45),gz+(i%3?1:-1)*L*.15,0)
  if(!path){
   // The smallest launches have room for only a few working parties.
   for(const q of spots)if(!q.taken&&q.l!==.5){
    path=route(q,-q.x,q.z+2,q.l)
    if(path)break
   }
  }
  if(!path)break
  let long=0
  for(const [j,p] of path.entries()){
   if(j)long+=distance(p,path[j-1])
   p.at=long
   const k=cell(p.x,p.z)
   for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
    const q=grid.get(k+u*256+v)
    if(q&&distance(p,q)<.89)q.taken=true
   }
  }
  const start=path[0],end=path.at(-1)
  const gunner=abs(start.z-gz)<.85&&abs(start.x-x)<.9&&!tracks.some(o=>o.gunner&&o.bank===bank&&o.gun===gun)
  const lines=shrouds(hull,masts[main.i],main.height).filter(([a])=>a[0]*side>0)
  const reach=([a])=>hypot(a[0]-end.x,a[2]-end.z)
  const middle=lines[floor(lines.length/2)]
  const stay=reach(middle)<1.6?middle:lines.sort((a,b)=>reach(a)-reach(b))[0]
  tracks.push({path,long,bank,gun,gx,gz,side,main,gunner,stay,
   rail:width(end.z/half)-abs(end.x)<1.1})
 }
 // Give both hands the same change of watch even on a broad hull
 // where it takes several seconds to reach the foot of the shrouds.
 if(tracks.length>=2){
  // A shorter rig takes less time to climb. Keep the bell on the
  // original watch so the crew still meet for meals and relief.
  const {long,stay:[a,b]}=tracks[1],height=masts[main.i][1]
  const climb=long/1.23+1+(b[1]-a[1]-.22+.72*max(0,height-main.height))*2/1.12
  tracks[0].span=tracks[1].span=max(16,5+tracks[0].long/1.11,5+long/1.23,height*1.15,climb)
 }
 if(!ship)plans.set(hull,tracks)
 return tracks
}

function along(track,at,back){
 const {path}=track
 let i=1
 while(i<path.length-1&&path[i].at<at)i++
 const a=path[i-1],b=path[i],u=(at-a.at)/(b.at-a.at)
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u,yaw:atan2(a.x-b.x,a.z-b.z)+(back?PI:0)}
}
// All signals used here are already in the snapshot. Read them once per
// ship and keep the bearings relative to her bow, just as for gun crews.
export function orders(s,t,list,victory){
 const {rain,storm}=weatherAt(t,s.x,s.z),wet=rain>.32
 const setting=s.sail>0&&abs(s.canvas-s.sail/3)>.06
 const underway=!s.anchor&&s.sail>0,steam=hulls[s.hull].steam
 // Only the first mast goes by the board. On a war galley the taller
 // mainmast still has its shrouds and its working party.
 const dismasted=!hulls[s.hull].oared&&s.mastAt!=null&&watches(s.hull)[1]?.main.i===0
 const trim=!steam&&!dismasted&&(setting||abs(s.turn)>.08||storm>.7||underway&&s.trim!=null)&&(t+abs(s.id)*7)%52<32
 const reload=max(s.ready?.left||0,s.ready?.right||0,s.ready?.deck||0)
 const hit=s.hitAt?t-s.hitAt:Infinity
 const short=s.crew<hulls[s.hull].hands+(s.fit.hold==='hammocks'?4:0)
 const hurt=short&&hit<86&&!s.overboard
 const dry=s.order==='pump'&&!s.flood&&!s.fire&&s.rig>=100&&s.hp>=s.rating
 const since=victory==null?Infinity:t-victory
 const fought=since>=0&&since<24&&!list?.fleet?.some(e=>e.hp>0&&hypot(e.x-s.x,e.z-s.z)<245)
 const fight=s.board||s.lock||hit<6||!fought&&(s.order==='gun'||reload>0&&reload+2>t)
 const repair=s.repair>0||hit<24&&!fight
 const night=t%2400>1510||t%2400<240
 const hour=t%2400,supper=hour>1220&&hour<1360
 let ship,swimmer,won=since>=0&&since<5,near=85
 // The off watch comes up before supper and before the night watch.
 // Keep the first three hands at their stations, even on a short run.
 const rest=underway&&!setting&&!fight&&!repair&&!s.fire&&!s.flood&&!won&&storm<.63&&
  (hour>300&&hour<550?300:hour>610&&hour<890?610:hour>950&&hour<1160?950:0)
 const notice=o=>{
  if(!o||o.id===s.id||abs(o.x-s.x)>near||abs(o.z-s.z)>near)return
  const d=hypot(o.x-s.x,o.z-s.z)
  if(d>=near)return
  if(o.hp<=0){if(o.id<0&&o.last===s.id)won=true;return}
  near=d;ship=bearing(s,o)-s.yaw
 }
 for(const p of list?.all||[]){
  if(p.travel?.swim&&hypot(p.travel.x-s.x,p.travel.z-s.z)<24)swimmer=bearing(s,p.travel)-s.yaw
  if(p.ship?.active)notice(p.ship)
 }
 for(const o of list?.fleet||[])notice(o)
 return {tracks:routes(s),wet,storm,trim,steam,dismasted,underway,setting,fight,hit,repair,night,supper,rest,ship,swimmer,won,hurt,dry,
  bail:s.flood?min(2,s.crew-1):-1,injured:hurt&&!fight?min(3,s.crew-1):-1,complain:dry&&!fight&&t%36<9,
  load:fight?loadTime(s,'left')*(s.id<0?1.5:1):0}
}

const tasks=[
 ['swab','caulk'],['coil','splice'],['pipe','gaze'],['tune','canvas'],
 ['wash','stone'],['paint','hammer'],['read','tally'],['mend','watch'],['net','nap']
]
// The two ends of a hand's route have different work. Keep the
// warships' gun lanes awake and the passenger promenade clean.
const duties={
 dreadnought:{3:['coil','canvas'],4:['tally','read'],5:['hammer','caulk']},
 twodeck:{3:['splice','canvas'],7:['hammer','caulk'],8:['coil','gaze']},
 liner:{1:['wash','coil'],5:['swab','stone'],6:['tally','read'],7:['wash','paint']},
 frigate:{7:['canvas','mend'],8:['coil','splice']},
 longbarge:{3:['tally','coil'],4:['hammer','caulk'],5:['splice','coil'],6:['tally','read']}
}
// On a four-hand boat the purser and healer relieve the gunner and
// bosun on alternate watches. The captain keeps the after stair.
export function watchRole(s,i,t){
 const posts=s.officers,regular=watchRoles[i]
 if(!posts||i>1)return regular
 const relief=watchRoles[i+4],hands=hulls[s.hull].hands
 return hands<8&&posts[relief]&&(!posts[regular]||floor(t/300)%2)?relief:regular
}
function duty(s,t,i,q,track,o,back,turn){
 const {bank,side,rail,main}=track
 q.yaw=side*2.45
 if(s.order==='pump'&&!o.dry&&i===2)return 'caulk'
 if(o.fight){
  if(!track.gunner||s.stations?.[bank])return i%2?'powder':'brace'
  q.yaw=atan2(q.x-track.gx,q.z-track.gz)
  const ready=s.ready?.[bank]||0
  q.progress=ready>0?clamp(1-(ready-t)/o.load,0,1):1
  return q.progress<.36?'sponge':q.progress<.74?'load':q.progress<.97?'run':'aim'
 }
 if(o.repair)return ['caulk','hammer','tally','canvas','stone','mend','splice','powder','paint'][i]
 if(o.swimmer!=null&&i===0){q.yaw=-o.swimmer;return 'rescue'}
 if(o.ship!=null&&i===2){q.yaw=-o.ship;return 'wave'}
 if(s.pilotage&&i<2){q.yaw=-side*PI/2;return s.pilotage.kind==='off'?'weigh':'moor'}
 const role=watchRole(s,i,t),officer=s.officers?.[role]
 if(officer&&o.supper)return 'bite'
 if(officer&&o.night&&(floor(t/180)+i)%3===0)return 'doze'
 if(o.night&&i===0)return 'lamp'
 if(i<2&&o.dismasted)return i?'splice':'coil'
 if(i<2&&!o.steam&&(o.trim||o.underway&&!back)){
  q.yaw=-side*PI/2;q.pull=t*(o.trim?4.8:2.85)
  q.high=main.height*.66-q.y;q.aft=side*(main.z-q.z);q.beam=abs(q.x)
  return o.setting&&abs(s.speed)<2?'weigh':'haul'
 }
 if(o.storm>.67)return gale[i]
 if(i===0&&o.steam&&!lowerDeck(s.hull))return 'stoke'
 if(i===3&&rail&&!back&&o.underway){q.yaw=-side*PI/2;return 'sound'}
 if(officer&&turn%3!==0)return habits[role]
 if(i===2&&o.supper){q.yaw=side*.67;return 'bite'}
 if(i===2&&back)return 'gaze'
 if(i===3&&!back&&rail&&turn%4===0){q.yaw=-side*PI/2;return 'fish'}
 if(i===2&&o.wet)return 'gaze'
 const job=(duties[s.hull]?.[i]||tasks[i])[+back]
 if(rail&&['paint','fish','pipe','wash'].includes(job))q.yaw=-side*PI/2
 return job
}

// Leave the bilge to one hand even if the guns are still firing.
const fireParty=['douse','pump','alarm','smother','douse','relay','brace','relay','smother']
const gale=['lash','brace','brace','lash','alarm','lash','reef','brace','reef']
// Each hand stays on the walk reserved for them. Leave enough room
// to reach out with a bucket without putting a hand into the flames.
function fireStation(s,track){
 const n=min(3,Math.ceil(s.fire/3)),{B,L}=hulls[s.hull]
 const places=track.fire??=[]
 if(places[n]!=null)return places[n]
 let best=-Infinity,at=0
 for(const p of track.path){
  if(p.l!==0)continue
  const safe=min(hypot(p.x+.18*B,p.z+.2*L)-.45*(.7+B*.09),
   n>1?hypot(p.x-.2*B,p.z-.06*L)-.575*(.7+B*.09):Infinity,
   n>2?hypot(p.x+.12*B,p.z-.24*L)-.4*(.7+B*.09):Infinity)
  const value=min(.94,safe)-p.at*.055
  if(value>best){best=value;at=p.at}
 }
 return places[n]=at
}
function urgent(s,i,q,o){
 if(o.hit<.95){
  q.shock=clamp(1-o.hit/.95,0,1)
  return i%3===2?'reel':'duck'
 }
 if(s.fire>0){
  // The aft fire goes out first, then the waist. Follow the last
  // embers forward as the pump crew gains on them.
  const {B,L}=hulls[s.hull],job=fireParty[i]
  const aft=job==='smother'&&s.fire>6,waist=s.fire>3&&i!==4
  const x=B*(aft?-.12:waist?.2:-.18),z=L*(aft?.24:waist?.06:-.2)
  q.yaw=job==='pump'?-q.track.side*PI/2:atan2(q.x-x,q.z-z)
  return job
 }
 if(i===o.bail){q.yaw=-q.track.side*PI/2;return 'pump'}
 if(o.won&&i<2){q.yaw=q.track.side*.84;return i?'clap':'cheer'}
 if(i===o.injured){
  q.yaw=q.track.side*.96
  return 'wound'
 }
 if(o.fight||o.repair)return
 if(o.complain&&i===2){q.yaw=q.track.side*.56;return 'grumble'}
 if(o.storm>.67&&i>1){q.yaw=q.track.side*(gale[i]==='lash'?-PI/2:1.09);return gale[i]}
}

// Like a porter ashore, a sailor is located by distance along the walk.
// If a call interrupts the ordinary round, retrace that same walk to the gun.
function onDeck(s,t,i,o,previous){
 const track=(o.tracks||watches(s.hull))[i]
 if(!track)return null
 const {long,stay}=track
 const speed=1.11+i%3*.12,span=track.span||10+i*.65+long/speed
 const clock=t+abs(s.id)%31*3.7+(i===1?1.6:i*6.7),turn=floor(clock/span),age=clock-turn*span
 const back=turn%2===1,walk=min(age*speed,long)
 let at=back?long-walk:walk,moving=walk<long,returning=back
 if(s.fire||i===o.bail||o.complain&&i===2||i===o.injured){
  at=s.fire?fireStation(s,track):0;moving=false
 }else if(o.injured>=0&&o.repair&&i===1&&(o.tracks||watches(s.hull))[o.injured]&&distance(track.path[0],(o.tracks||watches(s.hull))[o.injured].path[0])<1.55){
  // Give the injured hand the foot of the stair. The carpenter has
  // the length of the same plank to work on.
  at=long;moving=false
 }else if(o.fight&&track.gunner){
  // The powder runner occasionally goes for another cartridge.
  const trip=(clock%41)-32
  at=trip>0&&trip<4&&s.ready?.[track.bank]<t?min(long,min(trip,4-trip)*1.35):0
  moving=at>0;returning=trip>2
 }else if(o.trim&&i<2){
  at=long;moving=false
 }
 // On a narrow cutter the mast is squarely between the two guns.
 // Come round it before the story begins and retrace the same steps.
 const hour=t%2400,chat=(hour+59)%420-4
 const visit=s.hull==='swift'&&i<2&&!o.underway&&!o.fight&&!o.repair&&!o.hurt&&!o.dry&&
  !s.fire&&!s.flood&&!s.pilotage&&o.storm<=.55&&hour>=361&&hour<=1216&&chat<11
 if(visit){at=0;moving=false}
 if(previous&&t-previous.time<.5){
  const step=max(0,t-previous.time)*2.35,delta=at-previous.at
  if(abs(delta)>step+.001){
   at=previous.at+clamp(delta,-step,step)
   moving=true;returning=delta<0
  }
 }
 const q=along(track,at,returning)
 if(visit&&i===1){
  const path=track.visit??=crewDeck(s.hull).way(track.path[0],{x:.45,y:track.path[0].y,z:.45})
  if(path?.length>1){
   const reach=path.at(-1).at*clamp(min(chat+3.6,10.6-chat)/3,0,1)
   Object.assign(q,along({path},reach,chat>7))
   moving=reach>0&&reach<path.at(-1).at
  }
 }
 q.at=at;q.time=t;q.wet=o.wet;q.track=track
 q.walk=moving?.64:0;q.returning=returning
 q.job=urgent(s,i,q,o)
 if(!q.job)q.job=moving?o.fight?'powder':o.night&&i===0?'lamp':i===2&&!back?'cask':'walk':duty(s,t,i,q,track,o,back,turn)
 // The climber must also come down when a squall or a shot
 // interrupts the climb. Never jump straight back to the deck.
 if(i===1&&!o.steam&&!o.dismasted&&stay){
  const climb=o.underway&&!o.fight&&!o.trim&&!o.night&&!o.repair&&!s.flood&&!s.fire&&o.storm<.5&&!back&&turn%4===2&&at===long
  const start=long/speed+.55,finish=span-.45
  let reach=climb?max(0,min(age-start,finish-age)*1.12):0
  if(previous?.height&&t-previous.time<.5)reach=max(reach,previous.height-1.9*max(0,t-previous.time))
  if(reach>.01&&hypot(stay[0][0]-track.path.at(-1).x,stay[0][2]-track.path.at(-1).z)<1.6){
   Object.assign(q,along(track,long,false));q.at=long
   aloft(q,reach,track)
  }
 }
 return q
}
export function shipLife(s,t,i,o=orders(s,t),previous){
 const h=hulls[s.hull]
 if(h.oared){
  const track=(o.tracks||watches(s.hull))[i]
  if(!track)return
  return {track,...track.path[0],yaw:PI,walk:0,job:o.underway?'row':'sit',time:t}
 }
 const q=onDeck(s,t,i,o,previous)
 if(q){
  below(s,i,q,o)
  // If the serving run turns round while the stair is occupied,
  // the tray is still at the foot. Do not cross through the player.
  if(previous?.yielding&&t-previous.time<.5&&t>=previous.time){
   q.waitAbove=previous.waitAbove
   q.tray=previous.job==='meal'
  }
 }
 return q
}

// A tray cannot pass a shoulder in the companion. Reserve the whole
// flight while a player is using it and wait off centre at the near end.
function giveWay(hull,q,players,watch,ship){
 const d=lowerDeck(hull)
 if(abs(q.x-d.x)>.82||(q.z-d.top)*d.dir<-.82||(q.z-d.foot)*d.dir>.83)return false
 const blocker=players.find(p=>abs(p.x-d.x)<.76&&(p.z-d.top)*d.dir>-1.52&&(p.z-d.foot)*d.dir<.58&&abs(p.y-d.height(p.z))<.65)
 if(!blocker)return false
 const clear=p=>players.every(r=>distance(r,p)>.77)&&watch.every(r=>!r||r===q||r.hidden||distance(r,p)>.77)
 let n
 const above=q.waitAbove??q.down
 if(above){
  const side=q.approach||q.track.side
  let best=2
  for(const a of hullPlan(hull,ship).spots){
   const dz=(d.top-a.z)*d.dir
   if(a.l!==0||dz<.23||dz>1.8)continue
   // Queue on the side this hand came from. Two hands arriving
   // together must not trade places across an occupied stair.
   const cost=hypot(a.x-d.x-side*.91,dz-.55)
   if(cost<best&&clear(a)){n=a;best=cost}
  }
 }else{
  for(const side of [-1,1,0]){
   const x=side*min(.84,d.lane),z=d.foot+d.dir*(side?.94:1.41)
   if(z<d.fore||z>d.aft||!d.clear(x,z))continue
   const a={x,y:d.y,z}
   if(clear(a)){n=a;break}
  }
 }
 if(!n)return false
 const yaw=atan2(n.x-blocker.x,n.z-blocker.z)
 Object.assign(q,{x:n.x,y:n.y,z:n.z,yaw,look:yaw,nod:true,below:!above,walk:0,yielding:true,waitAbove:above})
 q.job=q.tray||q.job==='meal'?'meal':'wait'
 return true
}

// A hammock is well above the floor. Compare places as well as feet,
// so taking the berth never leaves somebody sleeping on top of you.
function standClear(hull,q,players,watch,ship){
 const room=q.cabin,hold=room?null:lowerDeck(hull)
 const floor=room?cabinOf(hull).floor:hold.y
 const near=p=>abs(p.y-floor)<1.14&&hypot(q.x-p.x,q.z-p.z)<.81
 if(!players.some(p=>!room&&q.place&&p.place===q.place||near(p)))return false
 const at={}
 const free=p=>p===q||!p||p.hidden||abs(p.y-floor)>1.14||hypot(p.x-at.x,p.z-at.z)>.77
 for(const r of [.96,1.33,1.62])for(const a of [0,.58,-.58,1.18,-1.18,1.72,-1.72,2.4,-2.4,PI]){
  // Start by stepping inboard so the passage stays clear where possible.
  const x=-Math.sign(q.x||1)*r*cos(a),z=r*sin(a)
  if(room){
   // Start just outside the chair, which is itself solid for a walker.
   const edge=.46/r
   Object.assign(at,{x:q.x+x*edge,y:q.y,z:q.z+z*edge,level:0})
   paceCabin(hull,at,x*(1-edge),z*(1-edge),false,ship)
   if(at.level!==2)continue
  }else{
   at.x=q.x+x;at.z=q.z+z;at.y=floor
   if(abs(at.x)>=hold.lane||at.z<hold.fore||at.z>hold.aft||!hold.clear(at.x,at.z))continue
   if(hold.screens.some(w=>abs(q.x)>.61&&(at.z-w)*(q.z-w)<0))continue
   if(ship?.lowerFurniture?.length&&furnitureCollision({y:floor,furniture:ship.lowerFurniture},at.x,floor,at.z,.19))continue
  }
  if(hypot(at.x-q.x,at.z-q.z)<.77||!players.every(free)||!watch.every(free))continue
  const yaw=atan2(at.x-q.x,at.z-q.z)
  Object.assign(q,{x:at.x,y:at.y,z:at.z,walk:0,job:'wait',yaw,look:yaw,hammock:false,place:null})
  return true
 }
 return false
}

// A walker can wait one tread back where the deck narrows. Look
// ahead far enough to leave room for a swinging elbow or a cask.
export function makeRoom(hull,watch,players,ship){
 const d=hullPlan(hull,ship)
 for(const [i,q] of watch.entries()){
  if(!q||q.hidden)continue
  if(q.lower&&q.down!=null&&players.length&&giveWay(hull,q,players,watch,ship))continue
  if(players.length&&(q.cabin||q.lower&&q.place&&q.down==null)&&standClear(hull,q,players,watch,ship))continue
  if(q.cabin||q.lower||q.height){
   if(players.some(p=>distance(q,p)<.55))q.hidden=true
   continue
  }
  // If somebody is standing on the landing, wait at the foot of
  // the stair on both legs of the trip. Picking the nearest free tread
  // each frame can send a hand from one side of the captain to the other.
  if(i===2&&players.length&&q.track.path.at(-1).l===1){
   const {path}=q.track,foot=path.findLast(n=>n.l===0)
   const onStair=players.find(p=>path.some(n=>n.l>0&&distance(n,p)<.88))
   if(foot&&onStair&&q.at>foot.at){
    q.x=foot.x;q.y=foot.y;q.z=foot.z;q.job='wait';q.walk=0
    q.look=atan2(q.x-onStair.x,q.z-onStair.z)
   }
  }
  let blocker,gap=1.68
  for(const p of players){
   const r=distance(q,p)
   if(r<gap||r===gap&&blocker&&(p.x<blocker.x||p.x===blocker.x&&p.z<blocker.z)){gap=r;blocker=p}
  }
  if(blocker){
   q.look=atan2(q.x-blocker.x,q.z-blocker.z)
   q.nod=clamp((1.68-gap)*2.7,0,1)
   if(!q.walk&&(q.job==='swab'||q.job==='coil'||q.job==='gaze'||q.job==='splice')){
    const a=q.look-q.yaw
    q.yaw+=atan2(sin(a),cos(a))*.73*q.nod
   }
  }
  if(gap>1.18){
   if(!q.walk)continue
   blocker=watch.find((p,j)=>p&&p!==q&&!p.hidden&&(!p.walk||j<i)&&
    abs(p.z-q.z)<1&&distance(q,p)<.94)
   if(!blocker)continue
   gap=distance(q,blocker)
  }
  const clear=a=>(!ship||!furnitureCollision({y:a.y,furniture:a.y>=d.floorY-.1?ship.quarterFurniture:ship.deckFurniture},a.x,a.y,a.z,.2))&&players.every(p=>distance(p,a)>.73)&&watch.every(p=>!p||p===q||p.hidden||distance(p,a)>.81)
  let step
  if(q.walk){
   for(const n of q.track.path){
    const back=(q.at-n.at)*(q.returning?-1:1)
    if(back>0&&back<1.35&&distance(n,blocker)>gap&&clear(n)&&(!step||distance(q,n)<distance(q,step)))step=n
   }
  }
  if(!step&&players.includes(blocker)){
   const reach=min(.98,1.4-gap)
   for(const a of [q.look,q.look+.8,q.look-.8,q.look+1.5,q.look-1.5]){
    const n={x:q.x,y:q.y,z:q.z}
    d.pacing(n,sin(a)*reach,cos(a)*reach)
    if(clear(n)&&distance(n,blocker)>gap){step=n;break}
   }
   if(!step&&gap<.73)for(const n of q.track.path){
    if(clear(n)&&distance(n,q)<1.4&&(!step||distance(q,n)<distance(q,step)))step=n
   }
   if(!step&&gap<.58)q.hidden=true
  }
  if(step){
   if(q.nod)q.yaw=q.look
   q.x=step.x;q.y=step.y;q.z=step.z;q.job='wait';q.walk=0;q.progress=null
  }
 }
}

// The same two shrouds the shipwright has stretched from the channel
// to the hounds. Leave room for a body on the outside of the ratlines.
function aloft(q,reach,track){
 const [[x,y,z],[X,Y,Z]]=track.stay,side=track.side
 // The last handhold, rather than a fixed fraction of mast height,
 // decides how far the climber's boots can rise.
 const aboard=min(1,reach/1.35),u=clamp(reach-1.35,0,max(0,Y-y-1.61))/(Y-y)
 q.job='climb';q.walk=0;q.yaw=side*PI/2;q.height=reach
 q.x+=(x+(X-x)*u+side*.26-q.x)*aboard
 q.y+=(y+(Y-y)*u-q.y)*aboard
 q.z+=(z+(Z-z)*u-q.z)*aboard
}

// Watches change at supper and at night. Only assign real berths and
// leave the central lane clear for the person coming down the ladder.
function below(s,i,q,o){
 const d=lowerDeck(s.hull)
 if(!d||o.fight||s.fire||o.hit<3||q.height||q.job==='pump'||q.job==='wound'||q.job==='grumble'||o.won&&i<2)return
 const hands=min(watchSize(s),s.crew)
 let place
 if(i>=hands)return
 // Bells change the watch on both clients even when a new arrival
 // is still seeing a local sunrise.
 const hour=q.time%2400
 if((hour>1510||hour<240)&&i>=hands-floor(hands/2)){
  place=d.places.filter(a=>a.kind==='sleep')[hands-i-1]
  if(!place){q.hidden=true;q.below=true;return}
 }else if(i===hands-1&&(o.supper||o.steam||o.rest&&i>=3))place=d.places.find(a=>a.kind==='cook'||a.kind==='stoke')
 else if(o.supper&&i>=2&&i<=hands-2)place=d.places.filter(a=>a.kind==='sit')[hands-i-2]
 else if(o.rest&&i>=3){
  const watch=hands-i
  if(watch===2)place=d.places.find(a=>a.place==='watch1')||d.places.find(a=>a.kind==='sleep')
  if(watch===3&&d.places.some(a=>a.place==='watch1'))place=d.places.find(a=>a.kind==='sleep')
 }
 if(!place)return
 q.x=place.x;q.z=place.z;q.y=place.kind==='sleep'?place.y:d.y
 q.yaw=-place.yaw;q.walk=0;q.below=true;q.lower=true;q.wet=false
 q.place=place.place
 q.hammock=place.place.startsWith('hammock')
 q.job=place.kind==='sleep'?'nap':place.kind==='sit'?'eat':place.kind==='cook'?'cook':'stoke'
 if(o.rest&&place.kind==='sit')q.job='patience'
 if(place.kind==='sleep'||place.kind==='sit')return
 // A run from the galley to the companion with the mess trays, and
 // back empty handed. Walk along the clear lane before taking the stair.
 const z=d.foot+d.dir*.52,dx=d.x-place.x,dz=z-place.z
 // Round the end of the galley before turning down the passage.
 // A diagonal cuts through the screens on the barges.
 const across=abs(dx),length=across+abs(dz),climb=hypot(d.run,d.lip-d.y),out=length+.52+climb
 // Finish the last firing round before the stoker turns in.
 let clock=hour-1255
 if(o.steam){
  const start=hour<1220?240:hour<1360?1220:1360
  const span=(hour<1220?1220:hour<1360?1360:1510)-start
  const period=span/max(1,floor(span/(68+2*out)))
  clock=(hour-start)%period-31
 }
 if(clock<=0||clock>out*2+5)return
 const back=clock>out+5,at=back?2*out+5-clock:min(clock,out)
 q.down=back
 // The stoker collects wood at the top and carries it down to the fire.
 q.job=o.steam?back?'stoke':'walk':back?'walk':'meal'
 q.walk=at<out?.62:0
 if(at<across){
  q.x+=dx*at/across;q.yaw=atan2(-dx,0)
 }else if(at<length){
  q.x=d.x;q.z+=Math.sign(dz)*(at-across);q.yaw=atan2(0,-dz)
 }else{
  q.x=d.x;q.z=z-d.dir*min(.52,at-length)
  q.z-=d.dir*d.run*max(0,at-length-.52)/climb
  q.y=d.height(q.z);q.yaw=d.dir<0?PI:0
  q.below=q.y<d.lip-1.7
 }
 if(back)q.yaw+=PI
}

// Ring the bell a few seconds apart for each hand. Anchor the walk at
// the position on deck at that bell, so joining halfway down the flight
// gives the same footing as following the hand all the way from the gun.
const reliefs=new WeakMap()
export function changeWatch(s,t,watch,o){
 const hour=t%2400
 const end=o.rest===300?550:o.rest===610?890:1160
 const bell=hour<240?240:hour>1510?1510:o.supper?hour<1290?1220:1360:o.rest?hour-o.rest<end-hour?o.rest:end:null
 if(bell==null||abs(hour-bell)>45)return
 const stair=lowerDeck(s.hull)
 if(!stair)return
 const hands=min(watchSize(s),s.crew)
 const down=bell===1510||bell===1220||bell===o.rest
 for(const [i,q] of watch.entries()){
  const stoker=o.steam&&i===hands-1
  if(!q||q.cabin||!q.below&&!q.lower||stoker&&(o.supper||o.rest))continue
  const age=abs(hour-bell)-(stoker?0:(i%4)*2.5)
  if(age<0){watch[i]=onDeck(s,t,i,o);continue}
  const when=t+(down?-age:age)
  let routes=reliefs.get(q.track)
  if(!routes)reliefs.set(q.track,routes=new Map())
  let route=routes.get(s.id)
  if(!route||abs(route.when-when)>.01||route.hands!==hands){
   const start=stoker?stair.places.find(a=>a.kind==='stoke'):onDeck(s,when,i,o)
   const {x,top,lip,dir,foot,y}=stair
   const path=stoker?[{...start,at:0}]:crewDeck(s.hull).way(start,{x,z:top-dir*.36,y:lip})
   if(!path)continue
   const add=(x,y,z)=>path.push({x,y,z,at:path.at(-1).at+distance(path.at(-1),{x,y,z})})
   const approach=path.findLast(p=>abs(p.x-x)>.75)
   let wait=0
   if(stoker)add(0,y,start.z)
   else{
    add(x,lip,top)
    // Reserve the stair, not just the departure. A short route from
    // the last gun can otherwise put two hands on the same tread.
    const due=path.at(-1).at/1.52+(i%4)*2.5
    wait=((i%4)*1.5-due%6+6)%6
    add(x,y,foot)
    add(x,y,foot+dir*.52)
    add(0,y,foot+dir*.52)
   }
   if(!q.hidden){
    add(0,y,q.z)
    add(q.x,q.y,q.z)
   }
   while(path[1].at===0)path.shift()
   route={when,hands,path,wait,approach:approach&&Math.sign(approach.x-x),long:path.at(-1).at}
   if(routes.size>=32)routes.clear()
   routes.set(s.id,route)
  }
  const at=max(0,age-route.wait)*1.52
  if(at>=route.long)continue
  const pos=along(route,at,!down)
  Object.assign(q,pos,{down,approach:route.approach,job:at?'walk':'wait',walk:at?.69:0,lower:true,hidden:false,below:!!stoker||pos.y<stair.lip-1.7})
 }
 for(const q of watch)if(q?.lower&&q.walk&&!q.below)clearPassage(s,q,watch)
}

// A hand at a gun sees the watch coming. Step to the near side of
// their course, only as far as the clear boards beside the carriage.
function clearPassage(s,q,watch){
 const d=hullPlan(s.hull,s)
 for(const p of watch){
  // A hand waiting for the bell is still on the open deck. Leave
  // the approach clear even if their next destination is below.
  if(!p||p.hidden||p.cabin||p.lower&&(p.below||p.job!=='wait')||p.height||distance(q,p)>1)continue
  const side=(p.x-q.x)*cos(q.yaw)-(p.z-q.z)*sin(q.yaw)<0?-1:1
  let best,score=distance(q,p)
  for(const a of [0,-.75,.75,PI,-1.57,1.57,-2.37,2.37]){
   const n={x:p.x,y:p.y,z:p.z}
   d.pacing(n,side*cos(q.yaw+a)*.94,-side*sin(q.yaw+a)*.94)
   const gap=distance(q,n)
   if(gap<=score||watch.some(r=>r&&r!==q&&r!==p&&!r.hidden&&distance(n,r)<.63))continue
   best=n;score=gap
   if(score>.88)break
  }
  if(best)Object.assign(p,best,{job:'wait',walk:0})
 }
}

// The same two hands keep score, even on a ship that spent the night
// out of sight. The joke advances with the lake day, never a local timer.
const spoon=crewCalls.spoon.map(([,a,b])=>[a,b].map(line=>line.slice(line.indexOf(']')+2)))
function messmates(t,watch){
 const hour=t%2400,age=(hour-365)%420
 if(hour<365||hour>1215||age>=7)return
 const a=watch[0],b=watch[1]
 if(!a||!b||a.hidden||b.hidden||a.lower||b.lower||a.height||b.height||distance(a,b)>7)return
 for(const q of [a,b]){
  const p=q===a?b:a
  q.look=atan2(q.x-p.x,q.z-p.z)
  if(q.walk||q.job==='haul'||q.job==='wait')continue
  q.yaw=q.look;q.job='chat';q.first=q===a;q.since=age
 }
 return spoon[floor(t/2400)%spoon.length][+(age>=3.4)]
}

// People on opposite sides of the same stand can share a cask. In a
// narrow boat there is only room for the conversation.
export function companyLife(s,t,watch,o){
 // Facing a crewmate to play cards would turn a rower out of the stroke.
 if(hulls[s.hull].oared)return
 const table=s.id>0&&!s.escort&&s.anchor&&evening(t)
 if(o.fight||o.repair||o.hurt||o.dry||o.supper&&!table||o.storm>.55||s.fire||s.flood||s.pilotage||o.swimmer!=null||o.won)return
 if(!o.underway&&!table){
  const line=messmates(t,watch)
  if(line)return line
 }
 // At anchor only the resting hands turn to one another. They
 // keep the gangway, guns and the stations of the moving watch clear.
 const mood=table&&tableMood(s)
 const time=(t+abs(s.id)*3.7)%84,cards=time<24&&(!mood||mood==='cards')
 if(!cards&&(!mood||time>=24)&&(time<40||time>51))return
 const deck=hullPlan(s.hull,s),face=(p,n)=>p.yaw=atan2(p.x-n.x,p.z-n.z)
 const resting=p=>p&&!p.walk&&!p.cabin&&!p.lower&&!p.hidden&&!p.height&&p.job!=='haul'&&p.job!=='lamp'&&p.job!=='wait'&&p.look==null
 for(let i=0;i<watch.length;i++){
  const a=watch[i]
  if(!resting(a))continue
  for(let j=i+1;j<watch.length;j++){
   const b=watch[j]
   if(!resting(b))continue
   const gap=distance(a,b)
   if(gap>(cards?1.95:3.2)||gap<1.22||abs(a.y-b.y)>.13)continue
   const n={x:a.x,z:a.z,y:a.y}
   deck.pacing(n,b.x-a.x,b.z-a.z)
   if(distance(n,b)>.04)continue
   face(a,b);face(b,a)
   if(mood==='quiet'){
    a.job='grumble';b.job='gaze'
   }else if(mood==='lively'&&time%12<3){
    a.job='cheer';b.job='cheer'
   }else if(cards){
    a.job='cards';b.job='deal';a.cask=gap/2
   }else{
    const c=watch.find(p=>p!==a&&p!==b&&resting(p)&&distance(a,p)<3.8)
    a.job=b.job='chat';a.first=true;b.first=false;a.since=b.since=time<24?time%12:time-40
    if(c){face(c,a);c.job='chat';c.first=false;c.since=a.since}
   }
   return
  }
 }
}

// The fourth and fifth hands take the cabin watch. A captain who has
// replaced a desk or lifted a platform gets the hands back on deck.
const cabins=new Set(['frigate','crown','sovereign','liner','schooner','brig','packet'])
export function cabinWatch(s,t,watch,o,players){
 if(!cabins.has(s.hull)||o.fight||o.hurt||o.won||s.fire||o.repair||s.flood||!watch[4])return
 const c=cabinOf(s.hull),list=s.furniture||c.fitted,{end,bed,box}=c
 const visitor=players.find(p=>inCabin(c,p)),open=!!(s.cabinOpen||visitor)
 const custom=list.some(p=>p.id>=0)
 if(custom){
  const seat=list.find(f=>seats.includes(f.kind))
  if(seat&&!players.some(p=>p.seated?.id===seat.id||distance(p,{...seat,y:c.floor})<1.1)){
   post(4,'sit',seat.x,seat.z,PI-seat.r*PI/2,seat.rise||0)
  }
  return
 }
 if(s.hull==='liner'&&list.length)return
 const table=chartTable(c,list)
 if(!table&&s.hull!=='liner')return
 const hour=t%2400,night=hour>1530&&hour<2280,dawn=hour<225||hour>=2280
 function post(i,job,x,z,yaw,up=0){
  const q=watch[i]
  if(!q)return
  Object.assign(q,{x,z,y:c.floor+stateStep(c,list,z)+up,yaw,job,walk:0,wet:false,below:false,hidden:!open,cabin:true,lower:false,hammock:false})
  if(visitor&&job!=='nap'){
   q.look=atan2(x-visitor.x,z-visitor.z)
  }
  return q
 }
 switch(s.hull){
  case 'frigate':{
   // Dividers in the morning. After supper, an apple has been promoted
   // to the rank of paperweight.
   post(4,night?'log':hour<510?'reckon':hour>1050?'apple':'chart',-.84,table.z-.23,-PI/2)
   break
  }
  case 'sovereign':
  case 'crown':{
   const q=post(4,night?'tally':hour<610||hour>1180?'feed':'petition',box.x-.76,end-1.04,0)
   const peck=t%18
   q.peck=clamp(min(peck-11,15-peck)*1.7,0,1)
   q.yaw=-(PI-.81)*(q.job==='feed'?1:q.peck)
   q.goose={x:box.x-.043,z:box.z,y:q.y+.624}
   break
  }
  case 'liner':{
   const evening=hour>=1120&&hour<1490
   post(4,night?'tally':hour<850?'flowers':'greet',-1.36,end-2.07,.23)
   post(3,evening?'piano':'study',.435,end-1.545,PI)
   return evening
  }
  case 'schooner':
   if(night)post(4,'nap',bed.x,bed.z,0,.588)
   else{
    const toBed=clamp(1-min(abs(hour-1530),abs(hour-2280))/1.65,0,1)
    const x=table.x-.81,z=table.z+.27
    if(toBed){
     const q=post(4,'walk',x+(bed.x-x)*toBed,z+(bed.z-z)*toBed,hour<1800?PI*.74:-PI*.26,.588*max(0,toBed*2-1))
     q.walk=.56
    }else post(4,dawn?'wind':hour>970?'pennants':'course',x,z,dawn?-.71:hour>970?PI:-PI/2)
   }
   break
  case 'brig':
   post(4,night?'study':hour<420?'muster':'prize',table.x,table.z-.63,hour<420?1.56:PI)
   break
  case 'packet':{
   const doze=hour>750&&hour<1030
   post(4,doze?'doze':night?'tally':'letters',table.x,table.z+.83,0)
   break
  }
 }
}

export const crewKey=(s,i)=>'crew.'+s.id+'.'+i
export const watchKinds=['sailor','deckhand','docker','sailor','smith','deckhand','docker','cook','sailor']
export function watchSize(s){
 if(hulls[s.hull].oared)return min(2,hulls[s.hull].hands-1)
 const n=floor(hulls[s.hull].hands/2),ordinary=min(s.hull==='dreadnought'?6:9,n+(s.fit.hold==='hammocks'?2:0))
 if(!s.officers||ordinary>=6)return ordinary
 for(let i=min(n+2,6)-1;i>=ordinary;i--)if(s.officers[watchRoles[i]])return i+1
 return ordinary
}

// Six hands already have individual routes to the first, middle and
// last gun on each side. Fill in the rest of the three-decker by pairs.
// The two enclosed batteries share the remaining watch between ports.
export function gunDivisions(){
 const h=hulls.dreadnought,posts=[]
 for(const side of [-1,1]){
  const bank=side<0?'left':'right'
  for(let i=0;i<h.guns;i++){
   const {z,rope}=gunMount('dreadnought',side,i,'basilisk')
   const x=rope[3][0]-side*.52
   if(i!==0&&i!==6&&i!==11)posts.push({bank,side,i,x,z,role:'gun'})
   posts.push({bank,side,i,x:x-side*1.05,z:z+(i===11?1.36:1.12),role:'mate'})
  }
  // Leave room for the lookout to step inboard abreast of the foremast.
  posts.push({bank,side,x:side*2.57,z:-20.8,role:'bow'},
   {bank,side,x:side*3.62,z:23.2,role:'officer'},
   {bank,side,x:side*2.11,z:26,role:'signal'})
 }
 for(let row=1;row<=2;row++)for(const side of [-1,1]){
  const bank=side<0?'left':'right'
  for(let i=h.guns*row+row%2;i<h.guns*(row+1);i+=2){
   const [x,y,z]=muzzle(h,bank,i)
   posts.push({bank,side,i,x:x-side*1.04,y:y-1.024,z:z+side*.425,row,role:'port'})
  }
 }
 // Muster across all decks in turn. Losing the last few names on
 // the roll should not leave an entire bank or deck undefended.
 posts.forEach((p,i)=>{
  p.number=7+(29*i)%posts.length
  p.seat=6+i
  p.as=p.role==='officer'?'cutthroat':i%3?'docker':'sailor'
 })
 return posts
}

const drill=['gaze','tally','mend','sweep','chat','hear','hammer','lean']
const divisions=form('dreadnought')
export const onDuty=(post,s,o)=>post.number<=s.crew&&(!post.row||o.fight)
export function gunDetail(post,t,s,o,players){
 const {side,bank,i=0,role}=post
 const age=t+abs(s.id%79)+i*3.75+side*3+(role==='mate'?8.3:0),phase=age%26
 let x=post.x,z=post.z,yaw=-side*PI/2,clip='gaze',prop=null
 const port=role==='port',mate=role==='mate'
 const progress=o.fight?clamp(1-((s.ready?.[bank]||0)-t)/o.load,0,1):1
 if(port){
  // Duck for the discharge, then rise to check the fall of shot.
  clip=progress<.23?'crouch':progress<.71?'heave':i%3?'idle':'shout'
  yaw+=.09*sin(age)
 }else if(role==='gun'||mate){
  const at=clamp(min(phase-7,21-phase)*.6,0,1)
  if(o.fight){
   const run=clamp((progress-.72)*4,0,1)
   x-=side*(1-run)*.35
   if(mate){
    const trip=clamp(min(progress-.08,.68-progress)*3.5,0,1)
    x-=side*trip*1.25
    yaw+=progress<.38?PI:side*.34
    clip=trip>0&&trip<1?'walk':progress<.72?'lift':'heave'
    if(progress>.35&&progress<.65)prop='bucket'
   }else clip=progress<.12?'crouch':progress<.37?'tend':progress<.72?'lift':progress<.97?'heave':'gaze'
  }else{
   x-=side*at*(mate?1.36:1.08)
   clip=drill[(floor(age/13)+i+(mate?4:0))%drill.length]
   if(at>0&&at<1){
    clip='walk'
    if(phase<13)yaw+=PI
    if(mate)prop=i%2?'bucket':'sack'
   }else if(clip==='chat'||clip==='hear')yaw+=mate?side*.72:PI+side*.72
   else if(clip==='sweep')prop='broom'
   else if(clip==='hammer')prop='hammer'
   else if(clip==='mend')prop='netting'
  }
 }else{
  const dz=clamp(min(phase-6,22-phase)*1.08,0,4.21)
  z+=role==='signal'?dz*.42:dz
  if(dz>0&&dz<4.21){yaw=phase<13?PI:0;clip='walk'}
  else{
   yaw=role==='signal'?side*1.2:side*.38
   clip=o.fight?role==='signal'?'wave':'shout':phase<13?'gaze':'tally'
  }
  if(o.night&&role==='officer')prop='lantern'
 }
 const y=port?post.y:post.z>divisions.half*divisions.quarter?divisions.floorY+.03:divisions.sheer(z/divisions.half)+.05
 // Keep the passage clear without straying into the next gun crew.
 // Both the server and the page need the same position for a shot.
 if(!post.row&&players)for(const p of players){
  if(abs(p.z-z)>=.84||hypot(p.x-x,p.z-z,p.y-y)>=.88)continue
  const reach=mate?1.6:1.38
  x=post.x-side*((post.x-p.x)*side>reach*.5?0:reach)
 }
 // The powder runner turns back at the stowed goods. Shorten the
 // whole trip so the stride still ends at the lifting animation.
 const loads=mate&&deckLoads(s)
 if(loads){
  let reach=1.6
  for(const p of loads)if(abs(z-p.z)<p.d+.31)reach=min(reach,side*(post.x-p.x)-p.w-.35)
  x=post.x+(x-post.x)*clamp(reach/1.6,0,1)
 }
 const run=clip==='walk'?age*(mate?.95:1.08):age
 if(clip==='walk'&&prop)clip=prop==='sack'?'shoulder':'pail'
 const job=o.fight&&post.i!=null?'gun':clip==='sweep'?'swab':clip
 return {x,y,z,yaw,clip,prop,run,progress,job}
}
