import {Vector3} from 'three/webgpu'
import {vec2,float,smoothstep,min,max} from 'three/tsl'
import {cabinOf} from '../../shared/cabins.js'

// Rooms already travel with daylight. Match a port's two ground floors
// to their openings once, while their town plan is in memory.
const scenes=new WeakMap(),plans=new WeakMap()
export function roomSource(g){scenes.set(g.scene,g)}
function openings(plan){
 let doors=plans.get(plan)
 if(doors)return doors
 doors=[]
 for(const lot of plan.lots){
  if(!lot.room&&!lot.hall)continue
  const {x,z}=plan.world(lot.x,lot.z)
  doors.push({x,z,end:lot.room?.endWall||0,width:(lot.room||lot.hall).door/2})
 }
 plans.set(plan,doors)
 return doors
}
const centre=new Vector3()
function stern(g){
 const s=g.p?.ship
 if(!s?.hull)return
 const eye=g.walker
 if(eye&&g.mode!=='nav'&&(Math.abs(eye.x-s.x)>45||Math.abs(eye.z-s.z)>45))return
 const hull=g.drawnHull?.(s.id)
 if(!hull?.visible)return
 const c=cabinOf(s.hull),z=(c.z+c.end)*.5
 hull.localToWorld(centre.set(0,c.floor,z))
 const m=hull.matrixWorld.elements
 // Keep the sole and ceiling level with the hull as she heels.
 return {x:centre.x,z:centre.z,a:Math.atan2(m[8],m[10]),w:c.f.width(z/c.f.half)-.13,d:z-c.z,
  y0:centre.y-.28,y1:centre.y+c.ceiling-c.floor+.14,gable:m[1],pane:m[9],
  windows:3,wide:c.wide,opening:s.unlit?-c.span:c.span}
}
export function roomOpenings(scene,list){
 const g=scenes.get(scene)
 if(!g)return list
 const ship=stern(g)
 if(list.length){
  for(const plan of g.towns?.plans?.()||[]){
   for(const door of openings(plan)){
    const room=list.find(q=>Math.abs(q.x-door.x)<.01&&Math.abs(q.z-door.z)<.01)
    if(!room)continue
    room.windows=door.end*2||1
    room.opening=door.width
   }
  }
 }
 return ship?[ship,...list]:list
}

// The inn has clear panes, while the hall has painted ones over a solid
// side wall. They share the same oak frame. Project the actual surface
// point through it, before the normal offset used to test for shelter.
export function casement(point,a,b,e,sun,cloud){
 const offset=point.xz.sub(a.xy)
 const x=offset.x.mul(a.z).sub(offset.y.mul(a.w)),z=offset.dot(a.wz)
 const sx=sun.x.mul(a.z).sub(sun.z.mul(a.w)),sz=sun.xz.dot(a.wz)
 const gap=b.x.sub(.19,x.mul(sx.sign())),t=gap.max(0).div(sx.abs().max(.02))
 const side=z.add(sz.mul(t)).abs().sub(1.33).abs()
 const height=point.y.sub(b.z,2.03).add(sun.y.mul(t)).abs()
 const shut=e.z.abs().equal(2).and(e.z.mul(sx).greaterThan(0))
 const enters=shut.select(0,smoothstep(.04,.22,sx.abs()).mul(smoothstep(.03,.15,gap)))
 return panes(t,side,height,max(side.sub(.52),height.sub(.665)),enters,cloud)
}

// The counter is narrower than the cabin. Follow the bank of lights
// across it and let the sole tilt beneath them with the ship.
export function sternLight(point,a,b,e,sun,weather){
 const d=point.xz.sub(a.xy),x=d.x.mul(a.z).sub(d.y.mul(a.w)),z=d.dot(a.wz)
 const sx=sun.x.mul(a.z).sub(sun.z.mul(a.w)),sz=sun.xz.dot(a.wz)
 const gap=b.y.sub(.103,z),t=gap.max(0).div(sz.max(.02)),across=x.add(sx.mul(t))
 const wide=weather.x.max(.01),step=wide.mul(2).div(wide.mul(1.76).floor().max(1))
 const side=across.add(wide).div(step).fract().sub(.5).abs().mul(step)
 const height=point.y.sub(b.z,1.625).add(sun.y.mul(t)).sub(e.xy.dot(vec2(across,b.y))).abs()
 const rim=max(max(side.sub(step.mul(.39)),height.sub(.34)),across.abs().sub(wide))
 return panes(t,side,height,rim,smoothstep(.04,.2,sz).mul(smoothstep(.03,.15,gap)),weather.w)
}

function panes(t,side,height,rim,enters,cloud){
 const blur=t.mul(.008).add(.014,cloud.mul(.13))
 const bar=min(side,height)
 const cross=smoothstep(float(.032).sub(blur),blur.add(.032),bar)
 const light=smoothstep(blur.negate(),blur,rim).oneMinus().mul(cross)
 const warm=smoothstep(-.2,1.05,rim).oneMinus().div(t.mul(.2).add(1))
 return vec2(light,warm).mul(enters)
}

// The air pass can use just the room the eye is in. A walk outside
// still sees the full shadow cascades through the trees.
export function roomAt({x,y,z},data){
 for(let i=0;i<data[23];i++){
  const j=52+12*i
  if(y<data[j+6]||y>data[j+7])continue
  const dx=x-data[j],dz=z-data[j+1],c=data[j+2],s=data[j+3]
  if(Math.abs(dx*c-dz*s)<data[j+4]&&Math.abs(dx*s+dz*c)<data[j+5])return j/4
 }
 return 0
}

// Start outdoor fog at the door or window, even when the wall of mist
// has passed the whole building. A short ray to a table never reaches it.
export function roomExit(eye,ray,a,b){
 const local=d=>vec2(d.x.mul(a.z).sub(d.y.mul(a.w)),d.dot(a.wz))
 const from=local(eye.xz.sub(a.xy)),toward=local(ray.xz)
 const edge=b.xy.add(.18).sub(from.mul(toward.sign())).div(toward.abs().max(.0001))
 const high=ray.y.greaterThan(0).select(b.w.sub(eye.y),eye.y.sub(b.z)).add(.18)
 return min(min(edge.x,edge.y),high.div(ray.y.abs().max(.0001)))
}
