import * as T from 'three'
import {stakeRate} from './voices.js'
import {addPart,mergeParts,onKitClose,sharedPaintedWoodMaterial,sharedMetalMaterial,addCastBellParts} from './stopArt.js'
import {liftDeck} from './motion.js'
import {instruments} from './instruments.js'
import {postMarks} from './postMarks.js'
import {survey,cliff} from './survey.js'
import {raft,sleeper} from './flotilla.js'
import {lamps} from './lamps.js'
import {evaporator,skein,smeltRun,ciderPress,iceHarvest,berryPicnic,boxSocial,icePromenade} from './year.js'
import {reels,churn,candles} from './shorework.js'
import {barberStump,choirShell,pikeNotchPost,oxCollarPost,snowGaugeMast,shoalBeaconLens,railAnvilForge,shingleHorse,sleighRunners,whirlpoolKeg} from './weakStops.js'
import {boiler,cedarPipe} from './steam.js'
import {handcar,pikeVane,reefBell,mudhen} from './ironwork.js'
import {apple,woodland} from './woodland.js'
import {goose} from './goose.js'
import {steeple} from './steeple.js'
import {hill} from './ice.js'
import {ballroom} from './ballroom.js'
import {carousel} from './carousel.js'
import {bright} from './bright.js'
import {light} from './light.js'
import {grand} from './grand.js'
import {pickerel} from './pickerel.js'
import {registerProp} from '../settle/registry.js'
import {doors,oddThings,wonderHeight,inDays} from '../../shared/wonders.js'
import {gatePosition} from '../../shared/swing.js'
import {from} from '../../shared/plan.js'
import {markAt} from '../../shared/sites.js'

const {PI,hypot}=Math
const lacquer=[0x9d3426,0x22595b,0xb97a32,0x415879,0x51653b,0x714356,0xe4d4b4]
function door(m,i,far){
 const c=lacquer[i%7],frame=i%3?0xe5d5b6:0x59382b,h=2.17+(i%4)*.08
 m.box('plain',frame,0,-.18,0,1.44,h+.28,.17)
 m.box('plain',c,0,0,0,1.17,h,.19)
 m.box('plain',frame,0,h+.1,0,1.6,.095,.32)
 if(far)return
 for(const f of [-1,1]){
  const b=m.at(0,0,0,f<0?PI:0)
  for(const x of [-.27,.27])for(const [y,H] of [[.16,.68],[1.06,h-1.2]]){
   b.box('plain',0x392524,x,y,.1,.445,H,.025)
   b.box('plain',c,x,y+.023,.12,.4,H-.046,.03)
   b.box('plain',c,x,y+.073,.14,.31,H-.146,.025)
  }
  b.box('plain',frame,0,.02,.12,1.39,.06,.19)
  b.box('plain',0x372821,f*.452,.855,.113,.104,.18,.028)
  b.round('brass',0xe5ab55,f*.452,.91,.17,.05,.07,.044)
  for(const x of [-.66,.66])b.box('plain',frame,x,.1,.1,.08,h,.06)
 }
 m.box('brass',0xe5ab55,0,1.32,.104,.11,.26,.04)
 m.tube('brass',0xfac36a,Array.from({length:13},(_,j)=>[.086*Math.sin(j*PI/6),1.37+.102*Math.cos(j*PI/6),.18]),.017,6)
}
function field(b,s,pr,far){
 for(const [i,o] of doors.entries()){
  const p=from(pr,o.x,o.z)
  door(b.at(p.x,wonderHeight(s,p),p.z,(pr.a||0)+o.a),i,far)
 }
}
registerProp('doors',({b,site},pr)=>field(b,site,pr,false))
// Leave room to walk between the four voices. The first, third, fifth
// and last boxes stand at the four taps marked out by the beekeeper.
registerProp('tuned-hives',(kit,pr)=>{
 const {site:s,ground}=kit
 const rows=s.settle.props.filter(p=>p.custom==='tuned-hives'),i=rows.indexOf(pr)
 // Build all 11 Langstroth hives across all 4 rows in a single merged 2-draw pass!
 if(i>0)return
 const host=new T.Group()
 host.name='Tuned apiary hives'
 kit.root.add(host)

 const disposables=[]
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const wParts=[],mParts=[]
 const rowPaints=[0x8c4e2e,0x556f5b,0x365672,0x8d3728]
 const counts=[2,2,6,1]
 const standCol=0x5f4430,creamCol=0xeae2cb,gripCol=0x735030,slotCol=0x231a15,tinCap=0xaab2b8,brassCol=0xb89a4e

 for(let r=0;r<rows.length;r++){
  const row=rows[r],next=rows[r+1]||row,n=counts[r]||1,paint=rowPaints[r%rowPaints.length]
  const ang=row.a||0
  const mRot=new T.Matrix4()
  for(let j=0;j<n;j++){
   const hx=row.x+(next.x-row.x)*j/n,hz=row.z+(next.z-row.z)*j/n,hy=ground(hx,hz)
   mRot.makeRotationY(ang).setPosition(hx,hy,hz)
   const pushW=(g,col,fn)=>{g.applyMatrix4(mRot);addPart(wParts,g,col,fn)}
   const pushM=(g,col,fn)=>{g.applyMatrix4(mRot);addPart(mParts,g,col,fn)}

   // Weathered cedar hive-stand runners & bottom cross-cleats.
   for(const u of [-0.25,0.25]){
    const leg=new T.BoxGeometry(0.095,0.44,0.56)
    leg.translate(u,0.06,0)
    pushW(leg,standCol)
   }
   // Painted bottom board with protruding sloped wooden landing alighting-board (+Z).
   const bot=new T.BoxGeometry(0.76,0.072,0.84)
   bot.translate(0,0.28,0.05)
   pushW(bot,paint)
   const alight=new T.BoxGeometry(0.68,0.032,0.16)
   alight.rotateX(0.18)
   alight.translate(0,0.265,0.46)
   pushW(alight,0x8a6443)
   // Recessed dark bee-entrance slot with little wooden entrance reducer cleats.
   const slot=new T.BoxGeometry(0.42,0.044,0.03)
   slot.translate(0,0.33,0.34)
   pushW(slot,slotCol)

   // Three stacked weathered white-painted wooden Langstroth brood & honey supers with
   // crisp horizontal joint bevels & carved wooden side/front hand-grips.
   for(let k=0;k<3;k++){
    const sy=0.435+k*0.248
    const box=new T.BoxGeometry(0.68,0.236,0.68)
    const uv=box.attributes.uv
    for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*0.85,uv.getY(q)*0.32)
    box.translate(0,sy,0)
    pushW(box,creamCol,(_,py)=>0.88+0.12*Math.min(1,Math.max(0,(py-(hy+0.31))/0.76)))
    // Thin dark shadow seam between stacked wooden hive bodies.
    const seam=new T.BoxGeometry(0.668,0.012,0.668)
    seam.translate(0,sy-0.122,0)
    pushW(seam,0x3c3024)
    // Carved hardwood hand-cleat grips on front & back of each super.
    for(const f of [-1,1]){
     const grip=new T.BoxGeometry(0.19,0.034,0.032)
     grip.translate(0,sy+0.035,f*0.345)
     pushW(grip,gripCol)
    }
   }

   // Painted wooden telescopic outer-cover skirt rim framing the lid.
   const rim=new T.BoxGeometry(0.79,0.078,0.79)
   rim.translate(0,1.08,0)
   pushW(rim,paint)

   // Folded galvanized-tin sheet-metal weather cap covering the telescopic hive lid!
   const capTop=new T.BoxGeometry(0.81,0.026,0.81)
   capTop.translate(0,1.132,0)
   pushM(capTop,tinCap)
   // Folded tin drip-lip rim edges around the outer lid perimeter.
   for(const f of [-1,1]){
    const lipZ=new T.BoxGeometry(0.815,0.038,0.016)
    lipZ.translate(0,1.116,f*0.402)
    pushM(lipZ,0x949ca3)
    const lipX=new T.BoxGeometry(0.016,0.038,0.815)
    lipX.translate(f*0.402,1.116,0)
    pushM(lipX,0x949ca3)
   }

   // On each of the 4 tuned lead hives (j === 0), mount a turned cast-brass tuning bell finial!
   if(!j){
    const plinth=new T.CylinderGeometry(0.072,0.088,0.030,16)
    plinth.translate(0,1.160,0)
    pushM(plinth,0x6e5a30)
    const bTmp=[]
    addCastBellParts(bTmp,{scale:0.125,yTop:0.168,bodyHex:0xa28642,rimHex:brassCol,innerHex:0x362d1a,crack:false})
    const bOne=mergeParts(bTmp)
    bOne.translate(0,1.175,0)
    bOne.applyMatrix4(mRot)
    mParts.push(bOne)
   }
  }
 }

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,paintMat)
 woodMesh.castShadow=true
 woodMesh.receiveShadow=true
 const metalMesh=new T.Mesh(metalGeo,metalMat)
 metalMesh.castShadow=false
 metalMesh.receiveShadow=true
 host.add(woodMesh,metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
})
registerProp('lifting-bar',(kit,pr)=>{
 const {b,site:s,ground}=kit,[end,z]=pr.to,w=end-pr.x,y=ground(pr.x,z)+1.1
 const cedar=0x914827,cream=0xffe1a4,iron=0x323337
 for(const x of [pr.x,end]){
  const base=ground(x,z)-.35
  b.box('plain',cedar,x,base,z,.3,y-base+.2,.3)
  b.box('plain',cream,x,y+.2,z,.34,.13,.34)
  b.box('plain',iron,x,y-.26,z,.32,.08,.32)
 }
 const arm=(kit.moving||kit.part)(m=>{
  m.box('plain',cedar,w/2-.49,-.09,0,w+1.18,.18,.15)
  for(let i=0;i<5;i++)m.box('plain',cream,(i+.5)*w/5,-.094,0,w/10,.188,.16)
  m.box('plain',iron,-.86,-.22,0,.43,.44,.32)
  m.box('plain',iron,0,-.12,0,.25,.24,.22)
 },pr.x,y,z+.21)
 const k=s.id+'.'+s.bar.doing.id
 kit.turn=({g,state})=>{
  const left=16-(g.w.time-state.state[s.id+'.bar'])
  arm.rotation.z=1.4*gatePosition(state,k)*Math.max(0,Math.min(1,left||0))
 }
})
// Near props only: dated seasonal props never enter the year-round distant batch.
registerProp('maple-evaporator',evaporator)
registerProp('goose-skein',skein)
registerProp('smelt-run',smeltRun)
registerProp('cider-press',ciderPress)
registerProp('ice-harvest',iceHarvest)
registerProp('berry-picnic',berryPicnic)
registerProp('box-social',boxSocial)
registerProp('ice-promenade',icePromenade)
const models={
 'net-drying-reels':reels,'butter-churn-stump':churn,'tallow-dipping-rack':candles,
 'barber-stump':barberStump,'choir-shell':choirShell,'pike-notch-post':pikeNotchPost,
 'ox-collar-post':oxCollarPost,'snow-gauge-mast':snowGaugeMast,'shoal-beacon-lens':shoalBeaconLens,
 'rail-anvil-forge':railAnvilForge,'south-shingle-horse':shingleHorse,'sleigh-runners':sleighRunners,
 'whirlpool-keg':whirlpoolKeg,
 'tug-boiler':boiler,'cedar-pipe':cedarPipe,'mudhen-bell':mudhen,
 handcar,'reef-bell':reefBell,'pike-vane':pikeVane,'apple-tree':apple,
 'cord-map':survey,'echo-rock':cliff,'lending-raft':raft,sleeper,goose,
 'drowned-roof':steeple,'ice-hill':hill,ballroom,carousel,'mary-bright':bright,
 'inland-light':light,'grand-stair':grand,pickerel
}
function model(b,s,pr,far,kit){
 const m=b.at(pr.x,s.drift||pr.custom==='drowned-roof'?-s.y:wonderHeight(s,pr),pr.z,pr.a||0)
 models[pr.custom](m,far,kit,pr)
}
for(const name of Object.keys(models))registerProp(name,(kit,pr)=>model(kit.b,kit.site,pr,false,kit))
export function distantWonders(b,s){
 for(const pr of s.settle.props||[]){
  if(pr.days)continue
  if(pr.custom==='doors')field(b,s,pr,true)
  else if(Object.hasOwn(models,pr.custom))model(b,s,pr,true)
 }
}

export function wonderLife(kit,life){
 const {site:s,g}=kit,echo=[]
 // A log may be sat on from either side. The shore benches were set
 // facing the view, even when the path reaches the back of the seat.
 if(oddThings.has(s.id)){
  for(const seat of kit.b.goods.seats||[]){
   const [x,,z]=seat
   if(seat[5]==='log'&&s.settle.props?.some(p=>p.type==='bench'&&hypot(p.x-x,p.z-z)<.1))seat[5]='bench'
  }
 }
 const spar=channelMark(kit),glass=lamps(kit),cove=lilies(kit),tools=instruments(kit)
 const animal=woodland(kit),mail=postMarks(kit)
 if(!animal&&!glass&&!mail&&!kit.turn&&!kit.seasonal?.length&&!s.marks.some(m=>m.doing))return life
 return {
  // The stage owns the glass. Its palette lasts across visits.
  dispose(){animal?.dispose();mail?.dispose?.();kit.close?.();life.dispose?.()},
  update(env){
   if(s.drift&&g.seaWave)liftDeck(kit,env.dt)
   if(kit.seasonal)for(const o of kit.seasonal){
    const on=inDays(o.days,env.g.w)&&env.d<=400
    if(o.group.visible&&!on)o.hide?.(env)
    o.group.visible=on
    if(on)for(const fn of o.ticks)fn(env)
   }
   life.update(env);animal?.update(env);mail?.update(env);kit.turn?.(env);glass?.update(env);spar?.(env);cove?.(env);tools?.update()
   for(let i=echo.length-1;i>=0;i--)if(echo[i].t<=g.clock){
    const {at}=echo.splice(i,1)[0]
    if(g.walker)g.sound?.near('wood',at,g.walker)
   }
  },
  event(e){
   if(kit.seasonalEvents)for(const fn of kit.seasonalEvents)fn(e)
   const m=s.marks.find(m=>m.id===e.mark),d=m?.doing,q=g.walker
   if(!d||!q)return
   const at=markAt(s,m,g.w.time,g.w),me=e.id===g.p.id
   if(d.id==='clang-firebox'||d.id==='pull-mudhen'){
    const bronze=d.id==='pull-mudhen'
    // The split skirt has two close pitches. The iron shell answers
    // its own blow after the sound has crossed the bay.
    for(const [rate,v,delay] of bronze?[[.72,.48,0],[.683,.27,.02]]:[[.46,.55,0],[.46,.2,.69]]){
     g.sound?.emit('bell-ship',{at,rate,v,delay,r:180,tune:true})
    }
    g.sound?.emit('metal',{at,v:.25,rate:bronze?.68:.44})
   }
   if(d.id==='whistle-reel'){
    g.sound?.emit('bell-ship',{at,rate:1.35,v:.4,delay:.05,r:90,tune:true})
    g.sound?.emit('bell-ship',{at,rate:1.52,v:.32,delay:.18,r:90,tune:true})
    g.sound?.emit('dog-bark',{at,v:.58,delay:.45,r:90})
   }
   if(d.id==='sing-louder'||d.id==='call-sauna'){
    const triad=d.id==='sing-louder'?[.75,.94,1.12]:[.84,1.05,1.26]
    for(const [i,rate] of triad.entries()){
     g.sound?.emit('note0',{at,rate,v:.22,delay:i*.08,tune:true})
     g.sound?.emit('note0',{at,rate,v:.13,delay:.72+i*.08,tune:true})
    }
   }
   if(d.id==='check-notch')g.sound?.emit('raven',{at,v:.45,delay:.38,r:120})
   if(d.id==='read-snow-mark')g.sound?.emit('metal',{at,rate:1.24,v:.4,delay:.35,r:80,tune:true})
   if(d.id==='trim-beacon')g.sound?.emit('gull',{at,v:.42,delay:.52,r:140})
   if(d.id==='ring-rail'){
    g.sound?.emit('parry',{at,rate:1.32,v:.5,delay:0,r:140,tune:true})
    g.sound?.emit('metal',{at,rate:1.48,v:.36,delay:.08,r:140,tune:true})
   }
   if(d.id==='pace-runners')g.sound?.emit('bell-ship',{at,rate:1.65,v:.38,delay:.22,r:90,tune:true})
   if(d.id==='pull-chain')g.sound?.emit('splash',{at,v:.52,delay:.38,r:90})
   if(!me&&hypot(at.x-q.x,at.z-q.z)>16)return
   tools?.strike(m)
   if(d.do==='play'&&d.note!=null){
    const notes=e.chord?s.marks.filter(o=>o.doing?.order).map(o=>o.doing.note):[d.note]
    for(const n of notes)g.sound?.emit('note0',{at,tune:true,rate:s.id==='singing-bar'?stakeRate(n):2**(n/12),v:.24/notes.length})
   }
   // The mounting step is at our feet. Look up between the ears
   // once aboard, then leave the rider free to look round again.
   if(me&&d.id==='light-lily'){
    q.yaw=PI-s.yaw
    q.pitch=-.24
   }
   if(me&&d.do==='board'&&s.drift)q.yaw=(d.z<0?PI:0)-s.drift(g.w.time,g.w).yaw
   if(me&&(d.do==='ride'||d.do==='dance'))q.pitch=0
   if(me&&d.do==='slide')q.pitch=-.43
   if(me&&(d.do==='board'||d.do==='climb'))q.pitch=-.1
   if(me&&d.do==='sit')g.odd.sit({...at,top:at.y,yaw:PI-(d.a||0)-s.yaw})
   if(e.call&&!me)g.places.say(s.name,e.call,{time:3,now:true})
   if(e.line&&(d.do!=='shout'||me))g.places.say(s.name,e.line,{time:4,now:true})
   for(let i=0;i<e.answer;i++)echo.push({at,t:g.clock+.58+i*.26})
  }
 }
}

// Six candles turn with the eddy. The seventh starts at the water's
// edge when somebody strikes a match, even across a late arrival.
function lilies(kit){
 const s=kit.site
 if(!s.marks.some(m=>m.doing?.id==='light-lily'))return
 const part=kit.moving||kit.part
 const cup=(b,x,z)=>{
  b.round('plain',0xa84c1d,x,.02,z,.21,.12,.25,9)
  b.round('lit',0xffcc60,x,.14,z,.19,.29,.21,9)
  b.round('plain',0xb46426,x,.43,z,.22,.025,.22,9)
  b.round('lit',0xffee85,x,.45,z,.065,.14,.008,6)
 }
 const leaves=part(b=>{
  for(let i=0;i<54;i++){
   const a=2.4*i,r=1.6+3.8*Math.sqrt(i/54)
   const m=b.at(r*Math.sin(a),0,r*Math.cos(a),a)
   m.round('plain',i%2?0x498142:0x789342,0,0,0,.27+.09*Math.cos(i),.038,undefined,9)
   if(i%7===1)for(let j=0;j<6;j++)m.at(0,0,0,j*PI/3).round('plain',0xffe8c3,0,.04,.058,.056,.085,.017,5)
  }
 },0,-s.y,18.6)
 const six=part(b=>{
  for(let i=0;i<6;i++){
   const a=i*PI/3,r=i%2?3.8:2.7
   cup(b,r*Math.sin(a),r*Math.cos(a))
  }
 },0,-s.y,18.6)
 const last=part(b=>cup(b,0,0))
 return ({g,state,night})=>{
  const t=g.w.time,u=t-(state.state[s.id+'.lit']??-100),y=.09-s.y+.043*Math.sin(t*1.6)
  leaves.position.y=six.position.y=y
  six.visible=night>.15
  six.rotation.y=t*.044
  last.visible=u>=0&&u<95
  if(last.visible)last.position.set(-.55+1.65*Math.sin(u*.087),y-Math.max(0,u-93)*.35,12.5+4.8*(1-Math.exp(-u*.14)))
 }
}

// The rower needs a mark to steer for while the start is behind them.
// The church already has its window. On open water give the other
// courses a spar, high enough to see from the seat of a skiff.
function channelMark(kit){
 const s=kit.site,d=s.marks.find(m=>m.doing?.to&&['tow','race','row'].includes(m.doing.do))?.doing
 if(!d||s.landing||s.settle.props?.some(p=>p.custom==='drowned-roof'))return
 const red=0xb73525,white=0xffefcb,blue=0x2b5e8a,tin=0x8d979f,cedar=0x8b5b34
 const part=kit.moving||kit.part
 const spar=part(b=>{
  b.round('plain',red,0,-.41,0,.46,.88,.34,10)
  b.round('plain',white,0,.15,0,.4,.18,.38,10)
  b.round('plain',0x563822,0,.45,0,.094,3.63,.065)
  b.round('plain',white,0,1.42,0,.098,1.36)
  b.round('plain',red,0,2.78,0,.091,1.34)
  b.round('lit',white,0,4.12,0,.16,.33,.13,8)
  for(const f of [1,-1]){
   const sail=[[0,4.06,0],[0,2.78,0],[2.26,3.26,.26]]
   b.face('plain',red,...(f>0?sail:sail.reverse()))
  }
 },d.to.x,-s.y,d.to.z)
 // At the Tin-Tub Regatta, float a start buoy off the jetty tip and Cecil
 // Armitage's galvanized tin washtub so solo heats have a live pace rival.
 let startBuoy=null,tub=null,paddles=null
 if(s.id==='bathtub-regatta'){
  startBuoy=part(b=>{
   b.round('plain',blue,0,-.22,0,.32,.46,.24,10)
   b.round('plain',white,0,.14,0,.28,.12,.26,10)
   b.round('plain',0x563822,0,.26,0,.05,1.45,.04)
   for(const f of [1,-1]){
    const flag=[[0,1.68,0],[0,1.16,0],[.92,1.42,.08]]
    b.face('plain',blue,...(f>0?flag:flag.reverse()))
   }
  },6.0,-s.y,25.0)
  tub=part(b=>{
   const N=16,r0=.66,r1=.8,y0=-.1,y1=.46,rim=.055
   // Open-top hollow galvanized tin washtub: floor disc, flared corrugated staves, rolled rim, cedar thwart and iron handles.
   b.round('plain',0x4d565d,0,y0-.04,0,r0,.06,r0,N)
   for(let i=0;i<N;i++){
    const a0=i*2*PI/N,a1=(i+1)*2*PI/N
    const c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1)
    const wall=i%2?0x9ba7b0:0x86929b,inner=i%2?0x5d676f:0x535c64,lip=0x677179
    const p00=[r0*s0,y0,r0*c0],p10=[r0*s1,y0,r0*c1],p11=[r1*s1,y1,r1*c1],p01=[r1*s0,y1,r1*c0]
    b.face('plain',wall,p00,p10,p11,p01)
    b.face('plain',inner,p01,p11,p10,p00)
    const q00=[(r1-rim)*s0,y1,(r1-rim)*c0],q10=[(r1-rim)*s1,y1,(r1-rim)*c1]
    const q11=[(r1+rim)*s1,y1,(r1+rim)*c1],q01=[(r1+rim)*s0,y1,(r1+rim)*c0]
    b.face('plain',lip,q00,q10,q11,q01)
    b.face('plain',0x4c545b,q01,q11,[ (r1+rim)*s1,y1-.06,(r1+rim)*c1 ],[ (r1+rim)*s0,y1-.06,(r1+rim)*c0 ])
   }
   b.box('plain',cedar,0,.16,0,1.38,.06,.3)
   for(const f of [-1,1]){
    b.box('plain',0x3b4147,f*(r1+.07),.35,0,.09,.07,.28)
    b.box('plain',0x3b4147,f*(r1+.02),.48,0,.07,.09,.07)
   }
  },7.5,-s.y,22.5)
  paddles=[-1,1].map(f=>{
   const p=part(b=>{
    b.box('plain',cedar,f*.44,0,0,1.22,.055,.055)
    b.box('plain',0xc48b52,f*.98,-.03,0,.44,.035,.19)
   },f*.32,.51,0)
   tub.add(p)
   return p
  })
 }
 return ({g,state})=>{
  const t=g.w.time,here=s.drift?.(t,g.w)
  if(here){
   const course=g.p.course?.site===s.id?g.p.course:null
   const x=course?.x??s.x,z=course?.z??s.z
   const c=Math.cos(here.yaw),n=Math.sin(here.yaw)
   spar.position.x=c*(x-here.x)-n*(z-here.z)
   spar.position.z=n*(x-here.x)+c*(z-here.z)
   spar.visible=!!here.towed
  }
  const wy=-s.y-kit.root.position.y
  spar.position.y=wy+.09*Math.sin(t*1.3)
  spar.rotation.z=.052*Math.sin(t*1.7)
  if(startBuoy){
   startBuoy.position.y=wy+.06*Math.sin(t*1.8+1.1)
   startBuoy.rotation.z=.06*Math.sin(t*2.1)
  }
  if(tub){
   const heat=state?.state?.[s.id+'.heat']
   const dt=heat?.solo==='cecil'?t-heat.start:-1
   const beat=heat?.beat||18
   const racing=dt>=0&&dt<=beat+6
   if(racing){
    const u=Math.min(1,dt/beat)
    tub.position.set(6.2+(d.to.x-6.2)*u,wy+.05*Math.sin(t*2.4),25+(d.to.z-25)*u)
    tub.rotation.set(0,Math.atan2(d.to.x-6.2,d.to.z-25),.09*Math.sin(t*3.8))
    const stroke=u<1?.55*Math.sin(t*4.2):0
    paddles[0].rotation.set(0,stroke,.28+.2*Math.cos(t*4.2))
    paddles[1].rotation.set(0,-stroke,-.28-.2*Math.cos(t*4.2))
   }else{
    tub.position.set(7.5,wy+.05*Math.sin(t*1.5),22.5)
    tub.rotation.set(0,.4,.04*Math.sin(t*1.6))
    paddles[0].rotation.set(0,.25,.12)
    paddles[1].rotation.set(0,-.25,-.12)
   }
  }
 }
}
