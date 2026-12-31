import {openShop} from './shops.js'
import {cities} from './cities/blocks.js'
import {from} from './plan.js'
import {railPosition} from './cities/station.js'
import {promenade} from './cities/promenade.js'
import {evening} from './cities/evening.js'
import {callsAt} from './steamers.js'
import {hourOf} from './attend.js'
import {isNight} from './talk.js'
import {quayWatch,marketWatch,quayLife,marketLife,pavement} from './quayLife.js'

const {sin,cos,PI,abs,hypot,min,floor}=Math
const sides=[-1,1]
const walkers=['clerk','goodwife','sailor','maid','docker','captain','merchant','crone']
const loads=['handbasket',null,'books','basket',null,'sack',null]
export const foot=(s,u,side)=>{
 const i=min(s.route.length-1,floor(u)),b=s.route[i]
 if(!b||b.plot.gone)return
 const {start,end,slab}=b,k=u-i
 const x=start.x+k*(end.x-start.x),z=start.z+k*(end.z-start.z)
 return {x:x+side*cos(slab.a),z:z-side*sin(slab.a),y:slab.y+k*(slab.to-slab.y)+(abs(side)>3.3?.099:0),a:slab.a}
}

// Newspaper boys have the corners. Long walks keep the inside pavement
// clear for people reading the advertisements and waiting under lamps.
export function rush(s,night,time,place){
 const n=s.route.length
 const walk=(id,u,offset,as,clip,held)=>{
  const t=u%(n*2),p=foot(s,t<n?t:2*n-t,offset)
  if(p)place(id,p,p.a+(t<n?PI:0),as,clip,held)
 }
 for(let i=0;i<(night?30:126);i++){
  const k=i>>1,side=i%2?1:-1
  const t=time*(.255+.014*(k%5))+k*2*n/(night?15:63)+i%2*5.51+.24*sin(i*14)
  walk(700+i,t,side*(4.21+k%2*.77),walkers[i%8],'walk',night?i%4?null:'lantern':loads[i%7])
 }
 if(!night)for(let i=0;i<6;i++)walk(850+i,time*.26+i*n/3,(i%2?1:-1)*2.53,'docker','barrow','wheelbarrow')
 // Cross the carriageway in the gaps between the lamps. The two
 // deliveries start a pace apart and keep their side of the crossing.
 if(!night)for(let i=0;i<6;i++)for(let j=0;j<2;j++){
  const k=(time*(.13+i*.002)+i*.43-j*.11)%2
  const p=foot(s,9.4+2.58*i+j*.14,((k<1?k:2-k)-.5)*8.1)
  if(p)place(900+i*2+j,p,p.a+(k<1?-1:1)*PI/2,j?'lad':'docker','walk',j?'books':'sack')
 }
 for(let i=0;i<n;i++){
  const {end}=s.route[i]
  if(floor(end.x/4)%4!==0)continue
  for(const side of [-1,1]){
   if(side<0&&floor(end.x/4)%8!==0)continue
   const k=1000+i*8+(side>0?0:4)
   const news=i%4===0&&!night
   for(let j=0;j<(night?2:3);j++){
    const p=foot(s,i+[.28,.61,.44][j],side*(j===2?5.26:4.54))
    if(!p)continue
    const a=p.a+[PI,0,side*PI/2][j]
    const as=news&&!j?'lad':walkers[(k+j+i)%8]
    place(k+j,p,a,as,news?j?'read':'wave':j?'hear':'chat',news?'books':night&&!j?'tankard':null,news&&!j?'news':night&&!j?'drunk':null,k)
   }
  }
 }
 const b=s.publicHouse
 if(!b.plot.gone){
  const z=b.d/2-b.walk+1.08
  place(1670,from(b,0,z,b.y),b.a+PI,'sailor',night?'fiddle':'read',night?'fiddle':'books')
  for(const t of [-1,1])place(1672+t,from(b,t*2.24,z,b.y),b.a+t*PI/2,'maid',night?'dance':'chat',null)
 }
 const l=s.light
 if(night&&!l.plot.gone){
  const beat=time%14
  place(1680,from(l,3,.51,l.y),l.a,'sailor',beat<6?'chat':beat<10?'hear':'sup','tankard','drunk')
 }
}

export function platformShift(s,night,time,place,state,dining){
 if(s.ledge.plot.gone)return
 if(!s.track[0].plot.gone){
  const car=railPosition(s.rails.tram,time,state)
  const a=-car.yaw
  const ride=(x,z)=>from({...car,a},x,z*cos(car.pitch),car.y+.7-z*sin(car.pitch))
  place(601,ride(0,-2.28),a+PI,'clerk','tally',null)
  for(const side of sides)place(605+side,ride(.87*side,side>0?1.66:2.3),a+side*PI/2,side>0?'maid':'captain','sit',null)
 }
 const express=railPosition(s.rails.train,time,state)
 const near=hypot(express.x-s.x,express.z-s.z)
 const crowd=night?2:6+Math.max(0,15-Math.floor(near/4))
 for(let i=0;i<crowd;i++){
  const t=(time*(.96+.041*(i%5))+i*8.37)%36
  const spread=Math.max(0,Math.min(1,(Math.min(t,36-t)-9)*.14))
  const side=i%2?1:-1,bend=side*(1.33+1.48*sin(i*7.5))
  const x=side*(.52+i%4*.38)+spread*bend,turn=spread>0&&spread<1?Math.atan(.14*bend):0
  place(100+i,from(s,x,t<18?29+t:65-t,s.y),s.a+turn+(t<18?PI:0),['maid','sailor','merchant','docker'][i%4],'walk',i%2?'handbasket':'books')
 }
 for(const [i,b] of s.counters){
  if(b.plot.gone)continue
  if(b.trade)place(150+i,from(b,-.32,-b.walk/2-1.19,b.y),b.a+PI,b.trade==='cafe'?'goodwife':'clerk','tally','books')
  // Do not seat people in thin air on a chart jump.
  if(b.trade&&(!dining||dining.get(b)?.made?.visible)){
   const at=(x,z)=>from(b,x,z-b.walk/2,b.y)
   if(b.trade==='cafe')for(const side of [-1,1])for(const chair of [-1,1]){
    if(night&&side>0)continue
    place(2000+side*3+chair,at(side*3.12,3.72+chair),b.a+(chair<0?PI:0),side*chair>0?'sailor':'goodwife',chair>0?'sit':'dine',null)
   }
   if(b.trade==='shop'&&!night){
    place(2020,at(-1.56,1.53),b.a,'merchant','tally','books')
    place(2021,at(2.34,1.23),b.a-PI/2,'lad','browse',null)
   }
   if(b.trade==='hotel'){
    place(2030,at(-2.04,1.51),b.a,'captain','chat',null)
    place(2031,at(3.36,2.86),b.a+PI/2,'maid','hear','handbasket')
    place(2032,at(2.56,2.63),b.a-PI/2,'sailor','chat','sack')
   }
  }
  if(b.kiosk)place(150+i,from(b.kiosk,0,-.18,b.y),b.kiosk.a+PI,'merchant','chat','tankard','vendor')
  if(b.kind==='flowers'||b.kind==='news')place(150+i,from(b,0,-.42,b.y),b.a+PI,b.kind==='news'?'clerk':'maid','browse',b.kind==='news'?'books':'basket',b.kind)
  if(b.kind==='cab')place(150+i,from(b,1.44,1,b.y),b.a+PI/2,'sailor','chat',null)
 }
 rush(s,night,time,place)
 for(const x of [-10,10])place(20+x,from(s,x,24.68,s.y),s.a+PI,'clerk','tally','books')
 for(let i=0;i<(night?5:19);i++){
  const t=(time*(.96+.047*(i%6))+i*7.5)%136
  const side=i%2?1:-1,x=(t<68?t:136-t)-42,z=side*(t<68?12.02:14.33)
  place(50+i,from(s,x,z,s.y),s.a+(t<68?-1:1)*PI/2,['goodwife','maid','captain','merchant','deckhand'][i%5],i%3?'walk':'pail',i%3?i%2?'books':'handbasket':'bucket')
 }
}

export function atMarket(s,night,time,place,dining,chart){
 const {works:b,market:q}=s
 if(!b.plot.gone)place(1,from(b,0,16.4,b.desk.y),b.a+PI,'clerk','tally','books')
 if(!b.plot.gone&&!night){
  place(2,from(b,14.4,10.06,b.y),b.a,'merchant','hammer','hammer')
  place(3,from(b,8.91,4.18,b.y),b.a+PI/2,'clerk','tally','books')
 }
 if(chart)for(let i=0;i<(night?3:13);i++){
  const x=-18+i*5.32,k=(time*(1.12+.04*(i%3))+i*5.1)%20
  const p=from(s,x,(k<10?k:20-k)-5)
  p.y=chart.height(p.x,p.z)+.099
  place(200+i,p,s.a+(k<10?PI:0),i%2?'goodwife':'merchant','walk',night?'lantern':i%2?'basket':'sack')
 }
 if(!q.plot.gone){
  for(const [i,t] of q.stalls.entries()){
   place(14+i,from(q,t.x,t.z-1.27,q.y),q.a+PI,i%2?'goodwife':'merchant',i%2?'chat':'tally',i%2?null:'books')
   if(!night)place(24+i,from(q,t.x+.36,t.z+1.56,q.y),q.a,'goodwife','browse','handbasket')
  }
  for(let i=0;i<(night?4:17);i++){
   const k=(time*(1.19+.08*(i%3))+i*4.38)%70,r=k<35
   const z=i%2?6.04:14.91
   place(40+i,from(q,(r?k:70-k)-19,z+(r?.48:-.48),q.y),q.a+(r?-1:1)*PI/2,i%3?'clerk':'goodwife','walk',night?'lantern':i%2?'handbasket':'books')
  }
 }
 for(const [i,b] of s.street.entries()){
  if(b.plot.gone)continue
  if(b.trade&&(!dining||dining.get(b)?.made?.visible))place(62,from(b,0,-b.walk/2-1.22,b.y),b.a+PI,'goodwife','chat')
  if(night&&i%3)continue
  const k=(time+i*1.39)%(b.w*2),right=k<b.w
  place(74+i,from(b,(right?k:2*b.w-k)-b.w/2,b.d/2-1.72,b.y),b.a+(right?-1:1)*PI/2,i%2?'goodwife':'merchant','walk',night?'lantern':i%2?'handbasket':'sack')
 }
}

export function dockShift(s,night,time,place,steam){
 const b=s.house,a=s.origin.a
 if(!b.plot.gone){
  place(1,from(b,-.3,-1.36,b.y),a+PI,'clerk','tally','books')
  if(!night)for(const side of sides)place(3+side,from(b,side*4.18,9,b.y),a-side*PI/2,'docker','bear','crate')
 }
 if(s.end.plot.gone)return
 const y=s.end.floor.y
 place(5,from(s.end,-13,-1.64,y),a+PI,'merchant','tally','books')
 if(!night){
  place(12,from(s.end,16.64,-1.56,y),a+PI/2,'docker','wheel',null)
  place(13,from(s.end,-25.61,1.76,y),a,'merchant','tally','books')
  for(const [i,[x,z]] of s.loads.entries()){
   const busy=(time+3.5*i)%12<7
   place(14+i,from(s.end,x,z+1.78,y),a,i%2?'docker':'deckhand',busy?'lift':'bear','crate')
  }
  place(18,from(s.end,27.9,-.44,y),a,'merchant','read','books')
 }
 // The liner still ties up at the old harbour. Passengers waiting for
 // their baggage gather here while she is in, even if she runs late.
 if(callsAt('crown',time,steam,1)[0]?.at<=time){
  for(let i=0;i<6;i++)place(20+i,from(s.end,2.63+(i%2)*1.05,-5.4+1.3*Math.floor(i/2),y),a+PI/2,
   ['goodwife','merchant','maid','captain','sailor','deckhand'][i],i%2?'chat':'hear',i%2?'books':null)
 }
 for(let i=0;i<(night?1:5);i++){
  const t=(time*1.25+i*14.8)%74
  const [as,clip,held]=night?['sailor','walk','lantern']:i%2?['docker','shoulder','sack']:i===2?['deckhand','crate','crate']:['sailor','pail','bucket']
  place(6+i,from(s.end,(t<37?t:74-t)-22,3.26+(t<37?0:1.25),y),a+(t<37?-1:1)*PI/2,as,clip,held)
 }
}

function assembly(s,time,steam,rail,chart,eye,reach,place){
 const hour=hourOf(time),night=s.rails||s.fork?isNight(time):hour>1480||hour<0
 if(s.rails){
  platformShift(s,night,time,place,rail,null)
  if(!night&&!s.ledge.plot.gone){
   const u=time*.127-.315
   const at=t=>foot(s,17.5+6.12*sin(t),1.39*cos(t)+.41*sin(3*t))
   const q=at(u),r=at(u+.002)
   if(q&&r)place(1681,q,Math.atan2(q.x-r.x,q.z-r.z),'lad','skip',null)
  }
 }
 if(s.fork)atMarket(s,night,time,place,null,chart)
 if(s.house)dockShift(s,night,time,place,steam)
 for(const b of s.lots)if(b.room&&b.civic&&!b.plot.gone){
  const k=b.landmark
  if(night&&k!=='hotel'&&k!=='theatre')continue
  const host=k==='hotel'||k==='theatre'?'maid':k==='market'?'goodwife':'captain'
  const [act,held]=k==='church'?['read','books']:k==='market'?['browse','basket']:k==='theatre'?['chat',null]:['tally','books']
  place(b.seed,from(b,-.41,b.civic.z-1,b.y),b.a+PI,host,act,held)
  if(k==='market')for(let j=0;j<6;j++){
   const x=(j<3?-1:1)*(b.w/2-2.71-(j%3)*3.58)
   place(901+j,from(b,x,-4.8,b.y),b.a+PI,j%2?'sailor':'goodwife','chat',null)
  }
 }
 for(const [i,t] of s.walks.entries())if(!t.plot.gone&&!t.q.plot.gone){
  const n=t.plot.floors.length,N=night?1:4
  for(let j=0;j<N;j++){
   const v=((time*(1.2+j*.066)/t.d+i*.42+j*.5)%2+2)%2,u=v<1?v:2-v
   const p=from(t.plot,(v<1?-1:1)*.54,(u-.5)*t.d,t.plot.floors[min(n-1,Math.floor(n*u))].y)
   place(10051+i*5+j,p,(t.plot.a||0)+(v<1?PI:0),['captain','goodwife','sailor','maid'][j],'walk',night?'lantern':j%2?'handbasket':'bucket')
  }
 }
 if(!night)for(const [i,t] of s.gardens.entries()){
  if(t.plot.gone)continue
  const p=from(t.plot,-t.w*.16,-t.d*.22,t.plot.y)
  place(10100+i,p,-PI/2,'goodwife','browse','basket')
  if(t.d>10){
   const q=from(t.plot,t.w*.18,1.71,t.plot.y)
   place(10120+i,q,PI/2,'sailor','browse','handbasket')
  }
 }
 for(const q of s.squares)if(!q.plot.gone&&q.ward!==3){
  promenade(q,time,night,(id,p,a,as,held)=>place(id,p,a+(q.a||0),as,'walk',held))
 }
 evening(s,eye,time,place,reach)
}

// Keep the city schedules independent of room streaming and the page camera.
// Streets with a thousand evening errands only enumerate the nearby lanes.
export function cityCasts(cast){
 for(const s of cities){
  let quay,market
  const square=s.squares.find(q=>q.ward===4)
  function shift(w,chart,eye,reach,players,quality){
   const list=[],t=w.time
   function place(i,p,a,as,clip,prop,activity,group,run,post,counter){
    if(!(post?.road&&quality)&&(eye.x-p.x)**2+(eye.z-p.z)**2>(reach+12)**2)return
    const id=post?'quay'+i:'square'+i+'.'+as,seed=post?.seed??427+i
    const hat=activity==='police'?{name:'peaked',tint:0x202b3d}:activity==='speech'?{name:'topper',tint:0x34251c}:
     post&&as==='docker'&&seed%3?{name:'tuque',tint:seed%2?0x953b29:0x2e3946}:null
    list.push({id,name:counter?.keeper.name,dye:counter?.keeper.dye,yield:counter?false:undefined,key:s.id+'.'+id,seed,as,role:activity||as,hat,post,
     talk:{place:s.id,kind:as,id:i,activity:activity||clip,seed:post?seed:i,group},
     mobile:!post&&s.rails&&[601,604,606].includes(i),sunday:!post&&!!(s.rails||s.fork||activity),work:!!s.fork,size:as==='lad'||as==='lass'||as==='cub'?.76:1,
     detail:post&&quality&&quality!=='low'?3:2,at:{x:p.x-s.x,z:p.z-s.z,y:p.y??undefined,rise:activity==='speech'?.52:.065,a:a-PI,clip,prop,run:run??t*1.2}})
   }
   for(const l of s.stores?.shops||[])if(!l.plot.gone&&openShop(w,l.shop)){
    for(const c of l.shop.counters){
     const {x,z}=s.stores.world(c.at.x,c.at.z)
     place(c.id,{x,z,y:l.y},l.a+PI,c.keeper.as,'tally','books',l.shop.kind,null,undefined,null,c)
    }
   }
   assembly(s,t,w.province.steam,w.province.rail,chart,eye,reach+12,place)
   if(s.streets){
    quay??=quayWatch(s,s.lots.filter(b=>b.mark&&!b.plot.gone))
    for(const q of quay){
     if(q.as==='dog')continue
     const o={}
     if(!quayLife(q,t,o))continue
     if(q.road){
      o.y=undefined
      if(quality&&!pavement(q,o,t,chart,eye,quality==='low'))continue
     }
     place(q.id,o,o.a,q.as,o.clip,o.prop,q.job,null,o.run,q)
    }
    if(square&&!square.plot.gone){
     market??=marketWatch(square)
     for(const q of market){
      if(q.as==='dog')continue
      const o={}
      if(!marketLife(q,t,o))continue
      o.x+=square.x;o.z+=square.z
      place(q.id,o,o.a,q.as,o.clip,o.prop,q.job,null,o.run,q)
     }
    }
   }
   return list
  }
  // Meet the previous shift at its actual last position. The walk through
  // a doorway belongs to the schedule on both sides of the wire.
  let handover
  function roster(w,chart,eye,reach,players,quality){
   const list=shift(w,chart,eye,reach,players,quality)
   const hour=(w.time%2400+2400)%2400
   for(const boundary of [0,1180,1320,1440,1480,1780,1980,2280,2360]){
    const since=(hour-boundary+3600)%2400-1200
    if(since<0||since>38)continue
    const start=Math.round(w.time-since)
    if(handover?.start!==start||handover.chart!==chart){
     const before=shift({...w,time:start-.001},chart,s,s.r+200,players)
     const after=new Set(shift({...w,time:start+.001},chart,s,s.r+200,players).map(p=>p.key))
     const leaving=[]
     for(const p of before){
      if(after.has(p.key)||p.mobile)continue
      const at=p.at,x=s.x+at.x,z=s.z+at.z
      let door,d=Infinity
      for(const b of s.lots){
       if(b.plot.gone)continue
       const f=b.room||b.store||b.civic?from(b,0,b.d/2-(b.walk||0)-.7):
        from(b,x>b.x?b.w/2+.6:-b.w/2-.6,-b.d/2+.4)
       const r=hypot(f.x-x,f.z-z)
       if(r<d){d=r;door=f}
      }
      if(!door||d<.2)continue
      const a=Math.atan2(door.x-x,door.z-z)
      leaving.push({p,d,a,dx:sin(a),dz:cos(a)})
     }
     handover={start,chart,leaving}
    }
    for(const {p,d,a,dx,dz} of handover.leaving){
     const run=since*1.68
     if(run>=d||list.some(q=>p.key===q.key))continue
     const x=p.at.x+dx*run,z=p.at.z+dz*run
     if(hypot(s.x+x-eye.x,s.z+z-eye.z)>reach+12)continue
     list.push({...p,at:{x,z,y:p.at.y,a,clip:'walk',run,prop:p.at.prop}})
    }
   }
   return list
  }
  cast({id:s.id,x:s.x,z:s.z,r:s.r+60,people:[],roster,pose(p,t,o){Object.assign(o,p.at);return true}})
 }
}
