import {schoolRoad} from './forkSchool.js'
import {outskirts} from './forkYard.js'
import {block,from,room} from '../plan.js'

// At the fork in the two highways there is a broad shelf behind the
// southern road. Keep the grade of the road all the way through town.
import {forkOrigin as origin} from './forkRoads.js'
const {PI,sin,cos,hypot}=Math
const stalls=[
 [-15,10,'brass','Brass fittings','Locksmith','A lock for every purse. The key costs extra.','A splitting wedge',3,'wedge'],
 [-15,1,'pies','Round pies','Cook','Three corners to the market. I bake round pies to keep the peace.','A hot pie',2,'food'],
 [-15,-8,'thread','Thread & tape','Draper','Take my advice. Measure the child before you cut the cloth.','A roll of cloth',5,'cloth'],
 [-4,10,'oil','Lantern oil','Lamplighter','You get a better light if you take the price tag off.','A flask of oil',6,'oil'],
 [6,10,'tea','Dinner bell','Tea seller','A cup for the road? You can bring the road back tomorrow.','A bowl of stew',3,'stew']
]

export function bellows(footprint){
 const id='bellows',name='Bellows Fork',plots=[],lots=[],street=[],marks=[]
 const add=(key,u,v,w,d,a=0,apron=0)=>{
  const p=from(origin,u,v),plot=footprint(p.x,p.z,hypot(w,d)/2+6)
  a+=origin.a
  const b={...p,a,w,d,plot,id:id+'.'+key},o={x:0,z:0,w,d,a}
  plot.shape.push({...o,turn:[cos(a),sin(a)],fall:2.6})
  plot.clear.push({...from(o,0,apron/2),a,w:w+6,d:d+6+apron})
  plots.push(plot);lots.push(b)
  return b
 }
 const pin=from(origin,9,-32)
 const counter=(b,key,label,talk,x=0,z=0)=>{
  const p=from(b,x,z)
  const m={id:key,label,talk,x:p.x-pin.x,z:p.z-pin.z,reach:2.48,when:()=>!b.plot.gone}
  marks.push(m)
  return m
 }
 const market=add('market',17,-36,62,50,0,11)
 const axis={x:0,z:0,a:market.a}
 market.plot.floors.push({...axis,w:62,d:50,y:0})
 market.plot.clear.push({...from(axis,0,30.5),a:market.a,w:70,d:13})
 market.plot.solids.push(block({...axis,...from(axis,-26,-12),a:axis.a+.34},0,0,2.04,4.16,2))
 market.corners=[[-23,18],[28,18],[-23,-21]]
 market.columns=[]
 for(let i=0;i<3;i++){
  const [x,z]=market.corners[i],[u,v]=market.corners[(i+1)%3],n=Math.round(hypot(x-u,z-v)/8)
  for(let j=0;j<n;j++){
   const p=[x+(u-x)*j/n,z+(v-z)*j/n]
   market.columns.push(p)
   market.plot.solids.push({...from(axis,...p),r:.32,y:-.4,top:8})
  }
 }
 market.stalls=stalls.map(([x,z,key,title,host,text,say,gold,goods])=>{
  market.plot.solids.push(block(axis,x,z,4.6,1.25,1.14))
  const mark=counter(market,key,title,{name:host,nodes:{first:{text,choices:[{say,cost:{gold},give:{[goods]:1}}]}}},x,z)
  return {x,z,key,title,mark}
 })
 const works=add('works',-35,-47,35,30,0,6)
 // The last engine bay opens into the lane. Keep a passage down
 // both sides of the boiler, including when the forge is in use.
 works.plot.floors.push({...from(axis,11.6,0),a:works.a,w:11.4,d:30,y:0})
 works.plot.solids.push(block(axis,-5.8,0,23.4,30,42,-2),block(axis,0,17.24,3.12,.82,1.1),
  block(axis,17.29,0,.42,30,13,-2),block(axis,11.6,-11,11.8,8,13,-2),
  block(axis,11.6,1,3.14,13,5),block(axis,15.97,8.32,2.02,3,4),block(axis,7.29,3.8,1.16,9,1.34))
 for(const side of [-1,1])works.plot.solids.push(block(axis,11.6+side*4.72,15,2.11,.58,11))
 // Never send somebody looking for a crate on a plot left to a player.
 const open=()=>!works.plot.gone&&!market.plot.gone
 market.plot.solids.push(block(axis,0,-1,2.1,2.1,2.4))
 const crate=counter(market,'crate','Crate 28',{name:'A voice in the crate',nodes:{
  first:{text:'Tickets, please! Sorry. Force of habit. Are we there yet?',choices:[
   {say:'Slide the bolt back',need:{flag:'fork-list',not:'fork-free'},flag:'fork-free',to:'out'}]},
  empty:{opens:true,need:{flag:'fork-free'},text:'One first-class ticket to Bellows Fork. Punched twice.'},
  out:{text:'Thank you. Tell the works I arrived right on time. They shipped me first class.'}
 }},0,-1)
 crate.when=open
 const desk=counter(works,'works','Works clock',{name:'Dispatch clerk',nodes:{
  quiet:{opens:true,when:()=>market.plot.gone,text:'First quiet day in weeks. Not a single crate to count.'},
  first:{text:'Twenty-seven crates make one locomotive. What’s that twenty-eighth one doing in the market?',choices:[
   {say:'Take the packing list',when:open,once:true,flag:'fork-list',to:'list'},
   {say:'Your conductor is here',need:{flag:'fork-free'},once:true,flag:'fork-paid',give:{gold:6},to:'paid'}]},
  list:{text:'Look under the middle of the roof. If the crate whistles, open it.'},
  done:{opens:true,need:{flag:'fork-paid'},text:'Twenty-seven crates and one returnable conductor. All accounted for.'},
  paid:{text:'First class? That’s six crowns off the freight bill. Here, you take it.'}
 }},0,16.4)
 works.desk=desk;market.crate=crate
 const row=(start,side,plan)=>{
  let x=start
  for(const [bay,w,d,n,roof] of plan){
   const walk=3.6,mid=x+w/2,step=3.2+.12*(bay%4)
   const verge=mid<-40?.095*(mid+40):-.35
   const b=add('shop'+bay,mid,verge+side*(5.5+(d+walk)/2),w,d+walk,side>0?PI:0,5.5+side*verge)
   Object.assign(b,{bay,n,roof,step,walk,h:4.38+step*(n-1),kind:'street',fork:true,approach:5.5+side*verge})
   if(x===start||bay===plan.at(-1)[0])b.ends=[(x===start?-1:1)*(side>0?-1:1)]
   const f={...axis,a:b.a},o={...from(f,0,-walk/2),a:b.a}
   b.plot.floors.push({...from(f,0,d/2),a:b.a,w,d:walk,y:0})
   if(bay%3===1&&bay!==14){
    b.gallery=w>10?3:2
    for(let j=0;j<=b.gallery;j++){
     const x=(w-.48)*(j/b.gallery-.5)
     b.plot.solids.push(block(f,x,b.d/2-walk+2.52,.19,.19,4.1))
    }
   }
   if(bay===14){
    const r=room({...o,w:w-.44,d:d-.3,top:3.88,doors:[{side:'f',at:0,w:2.4}]})
    b.room=r.dark;b.trade='cafe'
    b.plot.solids.push(...r.solids,block(o,0,0,4,1.08,1.13),block(o,0,-3.3,4.6,.72,1.14))
    for(const side of [-1,1])b.plot.solids.push(block(o,side*3.12,3.72,1.37,1.38,1))
    b.plot.floors.push(r.floor)
    b.plot.shape.push(r.cut)
    b.counter=counter(b,'cafe','The Short Stop',{name:'Counter cook',nodes:{
     first:{text:'The short stop is ten minutes. The long stop is when I drop the pan.',choices:[
      {say:'Buy lunch',cost:{gold:2},give:{food:2}}]}
    }},0,-walk/2)
   }else b.plot.solids.push(block(o,0,0,w-.16,d,b.h+3,-1))
   street.push(b)
   x+=w
  }
 }
 row(-71,1,[[3,11,13,2,2],[5,8,12,4,1],[9,9,14,5,0],[8,12,14,4,2],[14,13,13,5,1],[19,9,12,2,0],[13,10,16,5,1],[7,8,14,3,2],[21,12,15,5,0],[16,9,13,4,1],[2,10,12,4,2],[26,10,13,2,1],[18,12,15,4,2]])
 row(-69,-1,[[10,10,12,2,1],[6,11,13,4,2],[12,9,12,2,0],[17,9,13,4,1],[11,12,14,4,2]])
 row(51,-1,[[23,10,14,5,1],[1,9,13,3,0],[25,9,12,2,2]])
 const outer=outskirts(add,market,works)
 street.push(...outer.second)
 const site={id,name,...pin,y:0,yaw:0,r:89,far:'The red clock',city:true,pinOnly:true,marks,kind:'City',way:true,small:true,line:'A locomotive arrived in twenty-seven crates. The twenty-eighth keeps whistling.'}
 return {id,name,...origin,coachStop:{x:origin.x,z:origin.z},outer,extension:schoolRoad(add),r:265,revision:6,site,plots,lots,marks,street,market,works,fork:true,walks:[],gardens:[],terrace:[],squares:[],quays:[]}
}

export function seatFork(s,ground){
 for(const b of s.lots){
  const p=b.revision>=7?b:from(b,0,b.d/2-(b.bay?0:1))
  const y=b.y=b.plot.y=b.q===s.market?s.market.y:ground(p.x,p.z)+.14
  if(!b.plot.shape.length)continue
  b.plot.shape[0].y=y-.14
  if(b.trade){b.counter.y=y;b.room.y0=y-.1;b.room.y1=y+3.9}
 }
 s.works.desk.y=s.works.y-.07
 s.works.anvil=from(s.works,14.42,9.31,s.works.y+1)
 s.market.crate.y=s.market.y
 for(const t of s.market.stalls)t.mark.y=s.market.y
}
