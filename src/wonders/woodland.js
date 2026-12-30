import {calendar} from '../../shared/season.js'
import {makeBeast} from '../beasts.js'

const {sin,cos,min,max,PI,atan2}=Math
const limit=x=>min(1,max(0,x))
const bark=0x57402f
// A crooked old standard with one low bough over the seat. The crown,
// blossom and crop each batch together, so the tree can live through winter.
export function apple(m,far,kit){
 m.tube('plain',bark,[[0,-.4,0],[.11,.6,0],[-.09,1.3,.07],[.35,2.1,.22],[.56,3.6,0]],u=>.32-.24*u,8)
 const boughs=[]
 for(let i=0;i<16;i++){
  const a=i*2.4,r=2.5-i*.105,y=2.45+i*.125+.3*sin(i),x=.57+r*cos(a),z=r*sin(a)
  m.tube('plain',i%2?bark:0x674730,[[.13,1.49+i*.086,.12],[x*.55,y-.46,z*.5],[x,y,z]],u=>(.15-i*.004)*(1-.77*u),6)
  if(!far)for(const f of [-1,1])m.beam('plain',bark,[x,y,z],[x+.5*cos(a+f),y+.58,z+.6*sin(a+f)],.054)
  boughs.push({x,y,z})
 }
 if(far)return
 for(let i=0;i<6;i++)m.at(0,0,0,i*1.047).tube('plain',bark,[[0,.42,0],[0,.09,.48],[.2,-.09,1]],u=>.16-.128*u,6)
 function layer(draw){
  return (kit.moving||kit.part)(b=>boughs.forEach(({x,y,z},i)=>draw(b.at(x,y,z,i*2.4),i)),m.x,m.y,m.z)
 }
 const leaves=layer((b,i)=>{
  for(let j=0;j<5;j++){
   const x=j?.64*sin(j*1.57+i):0,z=j?.62*cos(j*1.57+i):0
   const y=j?.18*sin(i+j):.35,r=j?.59:.79,c=[0x52732b,0x77943a,0x648333,0x87a03a][(i+j)%4]
   b.facets('plain',c,x,y-.45,z,r*.32,.44,r,7)
   b.facets('plain',c,x,y-.01,z,r,.53,.22,7)
  }
 })
 const flowers=layer((b,i)=>{
  for(let j=0;j<24;j++){
   const a=j*2.4+i,r=.68+.47*sin(j*.89),h=.28+.33*cos(j*.89)
   b.facets('plain',j%4?0xffeddd:0xfbb0ad,r*sin(a),h,r*cos(a),.128,.17,.066,5)
  }
 })
 const fruit=layer((b,i)=>{
  for(let j=0;j<10;j++){
   const a=2.4*j+i,r=.82+.26*sin(i+j),x=r*sin(a),z=r*cos(a),y=-.34+.15*cos(j)
   b.beam('plain',bark,[x,y,z],[x,y+.32,z],.014)
   const c=j%4?0xae2921:0xe59d31
   b.facets('plain',c,x,y-.083,z,.051,.094,.097,7)
   b.facets('plain',c,x,y+.011,z,.097,.072,.04,7)
  }
 })
 kit.turn=({g})=>{
  const {season}=calendar(g.w)
  leaves.visible=season!=='Winter'
  flowers.visible=season==='Spring'
  fruit.visible=season==='Autumn'
 }
}

function lodge(m,side){
 m.facets('plain',0x463124,0,-.63,0,2.1,1.68,.81,11)
 m.facets('plain',bark,0,1.05,0,.86,.27,.21,9)
 for(let i=0;i<80;i++){
  const a=i*2.4,b=m.at(0,0,0,a),c=[0x614530,0x876346,0xa67647,0x54382c][i%4]
  const x=sin(i)*.61,y=1.28+.18*cos(i*3.1),r=.043+.022*sin(i*.8)
  b.tube('plain',c,[[x,-.24,1.99],[-x*.25,.71,1.29],[-x,y,-.21]],r,5)
  if(i%4===0)b.beam('plain',0xdbc293,[-x,y,-.21],[-x,y+.046,-.29],r*1.7)
 }
 for(let i=0;i<19;i++){
  const b=m.at(side*(.8+i*.35),0,-1.6-.38*sin(i*.25),sin(i)*.44)
  b.round('plain',bark,0,-.85,0,.095,1.16+.29*cos(i),.081,6)
  b.round('plain',0xf1cf92,0,.31+.29*cos(i),0,.082,.11,.016,6)
  for(let j=0;j<6;j++)b.beam('plain',j%2?0x7e5734:bark,[-.72,.08*j-.13,.19*sin(j)],[.76,.076*j-.05,.27*cos(j)],.096)
 }
}

function heron(b,kit,o,age,t,dt,d){
 const {pose,group}=b,u=limit((age-1.5)/18),a=2*PI*u,up=sin(PI*u)
 pose.air=u>0&&u<1
 pose.turn=.46*sin(t*.57)
 pose.nod=.16*cos(t)
 pose.power=.55+.45*cos(a)
 group.position.set(o.x+18*sin(a),max(-.26,kit.ground(o.x,o.z)+kit.site.y)-kit.site.y+(pose.air?.73+6*up:0),o.z+19*(1-cos(a)))
 group.rotation.y=PI*1.5-a
 b.draw(dt,d)
}

// She makes the same crossing in reverse in the evening. A ring during
// the day brings her across early, then she goes back for the clover.
function dairy(t,age){
 const day=(t+620)%2400
 let f=limit((day-572)/75)-limit((day-1153)/75)
 if(age>=0&&age<220&&day-age>=647&&day-age<1153)f=min(f,max(1-age/75,(age-145)/75))
 const z=2.5+54*f,x=2.6-.9*max(0,z-15)
 return {x,z,f}
}

export function woodland(kit){
 const {site:s,root,ground,chart,toWorld}=kit,o=s.settle.wildlife
 if(!o)return
 const {kind}=o,cow=kind==='cow',bird=kind==='heron'
 const b=makeBeast(kind,{scale:cow?1:bird?1.1:1.42,seed:.45}),{group}=b
 group.shotId=false
 root.add(group)
 let level=0,wake=-1,last
 if(o.lodge){
  const [x,z]=o.lodge,p=toWorld(x,z)
  level=chart.still?.(p.x,p.z)??0
  lodge(kit.b.at(x,level-s.y,z),Math.sign(x))
 }
 function splash(g,x,z,r,sound){
  const p=toWorld(x,z)
  g.ripple?.(p.x,p.z,r,{wet:1,y:level})
  if(sound)g.sound?.emit(sound,{at:{...p,y:level+.1},v:.6})
 }
 return {
  dispose(){group.removeFromParent();b.dispose()},
  update({g,state,d,dt}){
   const t=g.w.time,start=state.state[s.id+'.stir'],age=t-(start??-1000)
   const winter=calendar(g.w).season==='Winter'
   group.visible=cow||!winter
   if(!group.visible)return
   if(bird){
    if(age>1.5&&age<2.5&&last!==start){
     last=start
     splash(g,o.x,o.z,1.2,'wings')
    }
    return heron(b,kit,o,age,t,dt,d)
   }
   if(cow){
    const {x,z,f}=winter?{x:2.6,z:2.5,f:0}:dairy(t,age)
    const moving=f>0&&f<1,out=moving&&dairy(t+.1,age+.1).f>f
    const h=ground(x,z)+s.y,swim=h<-.95
    group.position.set(x,max(h,-1.08+.07*sin(t*3))-s.y,z)
    group.rotation.y=(out?PI:0)+(moving?-atan2(.9*limit((z-13)/4),1):-.3)
    b.update(t,dt,moving?.95:0,{swim,graze:!moving},d)
    if(h<0&&t>wake){wake=t+.55;splash(g,x,z,.7)}
    return
   }
   const lift=limit((age-1.5)/.58)*limit((2.24-age)/.16)
   const dive=limit((age-2.21)/.42)*limit((9-age)/2)
   const a=t*.27,x=o.x+1.45*sin(a),z=o.z+.58*cos(a)
   group.position.set(x,level-s.y-.21+.024*sin(t*3)-.79*dive,z)
   group.rotation.set(-lift*.68+.42*dive,atan2(-1.45*cos(a),.58*sin(a)),0,'YXZ')
   b.update(t,dt,.44,{swim:true},d)
   b.bones.tail0.rotation.x=-lift*.91
   if(age>=2.22&&age<3.22&&last!==start){
    last=start
    splash(g,x,z,2,'slap')
   }else if(t>wake&&dive<.12){wake=t+.73;splash(g,x,z,.36)}
  }
 }
}
