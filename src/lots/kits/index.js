import {builders} from '../../peoples/index.js'
import {lotPlan} from '../../../shared/lotPlan.js'
import {footing,laidBy} from '../../portsPaving.js'
import {sides,soot,honey} from '../../portsMason.js'
import {leaves,stud} from '../../portsIronwork.js'
import {profile} from './profile.js'
import {projections} from './fronts.js'
import {yardSteps} from './yards.js'

export {profile}
export {light} from './light.js'
export {room,roomSteps} from './room.js'
const {PI,min,max,ceil}=Math

// The original port houses have a sealed underside beneath their upper
// storeys. Only that panel changes when a stair comes up through the floor.
// Keep the projecting strip under the jetty and its end-grain shadow.
function stairFrame(m,plan){
 const frame=Object.create(m)
 frame.box=function(mat,c,x,y,z,w,h,d,shade,...rest){
  if(x||z||y!==plan.h||w<plan.w||d<plan.d)return m.box(mat,c,x,y,z,w,h,d,shade,...rest)
  for(let k=0;k<4;k++){
   const width=k%2?d:w,Z=(k%2?w:d)/2,run=(k%2?plan.w:plan.d)/2
   const a=m.at(0,0,0,k*PI/2)
   a.panel(mat,c,0,y,Z,width,h,shade)
   a.face('oak',soot,[-width/2,y,run-.16],[width/2,y,run-.16],[width/2,y,Z],[-width/2,y,Z])
  }
  m.face(mat,c,[-w/2,y+h,d/2],[w/2,y+h,d/2],[w/2,y+h,-d/2],[-w/2,y+h,-d/2])
 }
 return frame
}

// A ditch can pass under the middle of a wall and miss all four corners.
// Sample at most half a metre apart, leaving stone below grade between
// samples. Each run includes its first corner and ends before the next.
export function foundation({w,d},height){
 const X=w/2,Z=d/2,n=ceil(2*w),k=ceil(2*d)
 let low=-.03
 for(let i=0;i<n;i++){
  const x=w*i/n-X
  low=min(low,height(x,Z),height(-x,-Z))
 }
 for(let i=0;i<k;i++){
  const z=d*i/k-Z
  low=min(low,height(-X,z),height(X,-z))
 }
 return low-.42
}

// Like the harbour, the mason closes the ground floor below the carpentry.
// Keep the face behind the people's logs and plaster, flush at the jambs.
function base(m,lot,p,plan,height){
 const {w,d}=lot,{door,lintel,h,ramp}=plan
 const {style,rock}=p.l
 const stone=p.race==='dwarf'||p.race==='human'&&p.l.rich&&lot.tier>=2
 const mat=stone?'granite':'oak',col=stone?rock:style.wood
 const foot=foundation(lot,height)
 m.box('granite',rock,0,foot,0,w,-foot-.035,d,.54)
 for(let i=0;i<4;i++){
  const L=i%2?d:w,z=(i%2?w:d)/2,a=m.at(0,0,0,i*PI/2)
  if(i)a.panel(mat,col,0,-.04,z,L,h+.04,.66)
  else{
   for(const f of sides)a.panel(mat,col,f*(L+door)*.25,-.04,z,(L-door)*.5,h+.04,.66)
   a.panel(mat,col,0,lintel,z,door,h-lintel,.66)
  }
 }
 // Reuse the harbour's stained, chipped foot stones on the sampled grade.
 const level=(x,z)=>{
  const u=x-m.x,v=z-m.z
  return m.y+height(u*m.c-v*m.s,u*m.s+v*m.c)
 }
 footing(m,{w,d,seed:p.seed,use:p.use,inside:plan},{port:p.l.port,level,height:level,paved:()=>false})
 const a=m.at(0,0,d/2)
 for(const f of sides){
  a.box('oak',style.wood,f*(door/2+.064),0,.015,.128,lintel+.14,.42)
  for(const y of [.23,lintel-.19])stud(a,f*(door/2+.062),y,.228,.027)
 }
 a.box('oak',style.rim,0,lintel,.017,door+.26,.15,.43)
 a.box('stone',rock,0,-.093,0,door+.16,.101,.48)
 if(!plan.enter)leaves(a,0,-.08,door,lintel,p.form%2?p.l.dye:style.wood,p.seed,false)
 else{
  // A pair of leaves folded away into the reveals.
  for(const f of sides){
   const b=a.at(f*(door/2+.11),.018,.29,-f*PI*.57)
   for(let i=0;i<4;i++)b.box('oak',i%2?style.wood:style.rim,f*(i+.5)*.19,0,0,.184,lintel-.07,.054)
   for(const y of [.3,1.83]){
    b.box('oak',style.wood,f*.38,y,0,.78,.13,.091)
    for(const x of [.11,.55])stud(b,f*x,y+.067,.049)
   }
  }
 }
 const run=ramp.d
 if(run>0){
  const drop=max(.01,-height(0,d/2+run)),n=max(1,min(ceil(drop/.16),ceil(run/.21)))
  for(let j=0;j<n;j++){
   const z=(j+.5)*run/n,low=min(-drop,height(-1,z+d/2),height(1,z+d/2))-.26
   a.box('stone',j%2?rock:0xa69986,0,low,z,ramp.w,-low-drop*j/n,run/n+.004,.78,laidBy(p.race),null,0,'street')
  }
 }
 return foot
}

export function shell(m,lot,opts){
 const steps=shellSteps(m,lot,opts)
 while(!steps.next().done){}
}
export function* shellSteps(m,lot,opts={}){
 const p=profile(lot),plan=lotPlan(lot),frame=m.at(0,0,0)
 frame.style=opts.winter?{...p.l.style,winter:true}:p.l.style
 const bottom=base(frame,lot,p,plan,opts.height||(()=>-.12))
 const own=builders(p.race),b=plan.stairs?stairFrame(frame,plan):frame
 const house={w:lot.w,d:lot.d,floors:lot.floors,y:0,base:bottom,seed:p.seed,use:p.use,
  inside:{door:plan.door,ceiling:plan.h},shop:p.trade?{kind:p.trade}:null}
 for(const stage of [0,1,2]){
  yield
  own.house(b,house,p.l,stage)
 }
 yield
 projections(frame,lot,p)
 yield
 yield* yardSteps(frame,lot,p,opts.height||(()=>-.12))
}

// Draw only until the furnishings arrive. A little warm light in a
// recessed passage, with the opening still in its proper shadow.
export function cap(m,lot){
 const {enter,door,lintel}=lotPlan(lot)
 if(!enter)return
 const a=m.at(0,0,lot.d/2)
 a.box('oak',0x362721,0,-.04,-1.09,door+2,lintel+1,.05,.44)
 a.box('oak',0x704f37,0,-.08,-.61,door+1,.08,1.22)
 for(const f of sides)a.box('oak',soot,f*(door/2+.18),0,-.54,.19,lintel+.5,1.1)
 a.panel('lit',0x948075,0,1.12,-1.054,.38,.62)
 a.box('oak',honey,0,1.07,-1.04,.53,.05,.07)
}
