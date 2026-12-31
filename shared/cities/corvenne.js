import {from,room,block} from '../plan.js'

// A second landing outside the capital. The original harbour keeps its
// moorings and port id. Local +z runs out over the shoal toward deep water.
const {atan2,hypot,cos,sin,PI}=Math
const origin={x:32940,z:-8611,a:atan2(-280,311)}
const head=hypot(280,311),foot=-29,knee=37,deck=1.48
const local={x:0,z:0,a:origin.a}
export function governmentDock(footprint){
 const {a}=origin,plots=[],quays=[],marks=[]
 const frame=(u,v,w,d)=>{
  const {x,z}=from(origin,u,v),plot=footprint(x,z,hypot(w,d)/2+9)
  plots.push(plot)
  plot.clear.push({x:0,z:0,w:w+10,d:d+10,a})
  return {x,z,u,v,w,d,a,plot}
 }
 const house=frame(0,foot-15,24,30)
 house.id='crown.elevator'
 house.room={y0:0,y1:0}
 const {plot}=house
 const walls=room({...local,w:24,d:30,top:7.4,doors:[{side:'f',at:0,w:5.4},{side:'b',at:0,w:5.4}]})
 plot.solids.push(...walls.solids,block(local,0,0,5.4,1.46,1.1))
 for(const s of [-1,1]){
  for(const z of [-9,0,9])plot.solids.push(block(local,s*9,z,5.2,6.6,6.8))
 }
 plot.shape.push({x:0,z:0,w:25,d:31,a,turn:[cos(a),sin(a)],fall:5},walls.cut)
 plot.floors.push(walls.floor)
 // Keep each piece small in the footstep index. One saved conflict
 // withdraws the whole pier, so it can never strand a visitor on an end.
 const section=(u,v,w,d)=>{
  const q=frame(u,v,w,d)
  q.id='crown.pier'
  q.wall={x:q.x,z:q.z,w:w/2,d:d/2,a:-a,material:'pier'}
  q.floor={...local,w,d,y:deck}
  q.plot.floors.push(q.floor)
  quays.push(q)
  return q
 }
 const ramp=section(0,(foot+knee)/2,10,knee-foot)
 ramp.plot.shape.push({...local,w:10,d:44,...from(local,0,-11),turn:[cos(a),sin(a)],mode:'cut',fall:1.8})
 const span=(head-8-knee)/11
 for(let i=0;i<11;i++)section(0,knee+(i+.5)*span,10,span+.012)
 const end=section(0,head,68,16)
 end.plot.solids.push(block(local,-13,0,6,2.2,2.7),{...from(local,15,0),r:1.84,y:0,top:6})
 for(const q of quays)if(q!==end)for(const side of [-1,1]){
  q.plot.solids.push(block(local,side*4.89,0,.15,q.d,10))
 }
 const loads=[[-29,-5],[-19,-5],[21,-3.6],[29,-3.6]]
 for(const [x,z] of loads)end.plot.solids.push(block(local,x,z,4.75,2,2.7))
 const car=quays[1]
 car.plot.solids.push(block(local,0,42-car.v,2.62,4.4,4))
 end.plot.solids.push(block(local,0,-3,2.62,4.4,4),block(local,-23.7,-.65,12.32,2.54,2.7))
 for(const side of [-1,1])end.plot.solids.push(block(local,side*5.51,0,.26,.26,9))
 const steps=section(27,head+10,3.5,4)
 steps.plot.floors.length=0
 for(let i=0;i<10;i++)steps.plot.floors.push({...from(local,0,(i-4.5)*.4),a,w:3.5,d:.402,y:deck-.174*(i+1)})
 const pin=from(origin,0,182)
 const at=(x,z,y)=>from({x:origin.x-pin.x,z:origin.z-pin.z,a},x,z,y)
 const pierOpen=()=>!end.plot.gone,houseOpen=()=>!house.plot.gone
 const shore=at(2,42,deck),outer=at(2,head-3,deck)
 marks.push({...shore,id:'out',label:'Ride the baggage car to the pier head',when:pierOpen,go:{...outer,yaw:PI-a}},
  {...outer,id:'in',label:'Ride the baggage car ashore',when:pierOpen,go:{...shore,yaw:-a}})
 const desk={...at(0,house.v),id:'scales',label:'The Tall House',when:houseOpen,talk:{name:'Weighmaster',nodes:{
  closed:{opens:true,when:()=>!pierOpen(),text:'No boat today. You can still weigh a sack for the bakery.',choices:[{say:'Weigh out forty pounds',when:()=>!pierOpen(),once:true,give:{food:1}}]},
  first:{text:'The grain must weigh forty pounds. The empty sack weighs two. Set the brass weight for a full sack.',choices:[
   {say:'Thirty-eight pounds',to:'short'},{say:'Forty pounds',to:'short'},
   {say:'Forty-two pounds',to:'stamp',flag:'crown-scale',need:{not:'crown-scale'}}]},
  short:{text:'The baker orders grain. We have yet to sell him a sack he can eat.'},
  stamp:{opens:true,need:{flag:'crown-scale',not:'crown-paid'},text:'That balances. The waybill says twelve sacks. Count the stacks at the far end of the pier. The car stops below the ramp.',choices:[
   {say:'Hand over the short tally',need:{flag:'crown-short',not:'crown-paid'},give:{gold:6},flag:'crown-paid',to:'paid'}]},
  paid:{opens:true,need:{flag:'crown-paid'},text:'Six crowns. The missing sack left by rail. I have its ticket and no idea who punched it.'}
 }}}
 marks.push(desk,{...at(-13,head,deck),id:'cargo',label:'Dock tally',when:pierOpen,talk:{name:'Freight clerk',nodes:{
  closed:{opens:true,when:()=>!houseOpen(),text:'The scales are closed. Still got bread, though.',choices:[{say:'Buy a loaf',cost:{gold:2},give:{food:1}}]},
  first:{text:'Four sacks of oats, four of rye and three of barley. The waybill says twelve. Pick up a stamped copy at the Tall House.',choices:[
   {say:'Mark one sack missing',to:'short',flag:'crown-short',need:{flag:'crown-scale',not:'crown-short'}},
   {say:'Buy a loaf for the crossing',cost:{gold:2},give:{food:1}}]},
  short:{text:'One short. Take the tally back to the scales. The baggage car stops beside the rails.'}
 }}})
 const wharf={id:'government',name:'Government Dock',x:end.x,z:end.z,a:origin.a,front:8.7,top:deck,w:68,home:'crown',many:1,calls:[0,10],
  lane:[32615,-8235,32670,-8120,32800,-8050,33050,-8080,33170,-8200,33160,-8360,33134,-8425]}
 const site={id:'government',name:'Government Dock',...pin,y:0,yaw:0,r:257,far:'A grain elevator above the shoal',city:true,pinOnly:true,marks,kind:'Dock',way:true,small:true,line:'The Tall House pays for a careful count. Start at the scales.'}
 return {id:site.id,name:site.name,...pin,r:270,revision:2,loads,origin,head,house,desk,ramp,end,steps,wharf,site,plots,quays,marks,lots:[house],squares:[],gardens:[],walks:[],terrace:[]}
}

export function seatDock(s,ground){
 const {house:b,ramp,desk}=s,p=from(origin,0,foot)
 const y=ground(p.x,p.z)+.14
 b.y=b.plot.y=desk.y=y
 b.room.y0=y-.16;b.room.y1=y+7.4
 b.plot.shape[0].y=y-.14
 const slope=(deck-y)/ramp.d
 Object.assign(ramp.floor,{y,to:deck})
 Object.assign(ramp.plot.shape[0],{slope,y:y+slope*22-.17})
}

// The two fishing yawls make smaller turns at the same hours. The punt
// and skiff keep the same circuit in another patch of the shoal. Leave
// the distance table alone so stops and the day of each trip stay put.
const fishing={
 1:[32661,-8384,32580,-8466,30,.55],
 4:[32703,-8352,32622,-8442,0,1],
 5:[32920,-8472,32970,-8232,80,1],
 6:[32503,-8568,32364,-8652,140,.55]
}
export function clearPier(loop,index){
 if(!fishing[index])return
 const [x,z,u,v,angle,k]=fishing[index],a=angle*PI/180,c=k*cos(a),n=k*sin(a)
 loop.p=loop.p.map(([X,Z])=>[u+(X-x)*c-(Z-z)*n,v+(X-x)*n+(Z-z)*c])
 loop.scale=k
}
