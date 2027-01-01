import {dairy} from '../../shared/wonders.js'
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
 // Alternate flowering and fruiting sprays from the garden sheet.
 const sprays=kind=>layer((b,i)=>{
  for(let j=0;j<24;j++){
   const a=2.4*j+i,u=sin(a),v=cos(a),h=.28+.63*cos(j*.97+i)
   b.spray(kind,[.15*u,.02,.15*v],[1.21*u,h,1.21*v],[v,.7*sin(j),-u],[u,.73+h,v],
    {bow:.13,shade:kind===13?1.24:.91,flip:j%2?1:-1})
  }
 })
 const leaves=sprays(12),flowers=sprays(13)
 const fruit=layer((b,i)=>{
  for(let j=0;j<10;j++){
   const a=2.4*j+i,r=.82+.26*sin(i+j),x=r*sin(a),z=r*cos(a),y=-.34+.15*cos(j)
   b.beam('plain',bark,[x,y,z],[x*.63,.13,z*.63],.018)
   const c=j%4?0xc12f21:0xf6b544
   b.facets('plain',c,x,y-.083,z,.051,.094,.097,7)
   b.facets('plain',c,x,y+.011,z,.097,.072,.04,7)
  }
 })
 kit.turn=({g})=>{
  const {season}=calendar(g.w)
  leaves.visible=season==='Summer'||season==='Autumn'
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

// Cut the sleeves from the same fluttering linen so they move with the body.
export function shirts(kit,pr){
 const m=kit.b.at(pr.x,kit.ground(pr.x,pr.z),pr.z,pr.a)
 const sag=x=>1.9+.06*x*x
 for(const x of [-2.1,2.1])m.round('plain',bark,x,-.32,0,.062,2.58,.044,7)
 m.cord(Array.from({length:13},(_,i)=>{const x=.35*(i-6);return [x,sag(x),0]}),.012,0x84684d,4)
 for(const x of [-1.34,0,1.34]){
  const y=sag(x),c=x===0?0xfff6de:0xece6d8
  const cloth=(a,b,d,e)=>{
   m.face('washing',c,a,b,d,e,.95,[0,1,1,1,1,0,0,0])
   m.face('washing',c,b,a,e,d,.84,[1,1,0,1,0,0,1,0])
  }
  const hem=y-(x?.86:1)
  cloth([x-.28,hem,0],[x+.28,hem,0],[x+.24,y,0],[x-.24,y,0])
  for(const f of [-1,1]){
   cloth([x+f*.24,y-.27,0],[x+f*.49,y-.58,0],[x+f*.62,y-.46,0],[x+f*.24,y,0])
   const peg=x+f*.19
   m.box('plain',0xcb9762,peg,sag(peg)-.035,0,.032,.15,.052)
  }
 }
}
