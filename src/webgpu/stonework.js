import {MeshStandardMaterial} from 'three/webgpu'
import {If,float,fwidth,max,min,mix,property,smoothstep,step,texture,vec2,vec3} from 'three/tsl'
import {stoneMaps} from '../wildStone.js'
import {snowOn} from '../seasonView.js'
import {anchored} from './land.js'
import {runoff} from './lakeRock.js'
import {worked} from './lightPlain.js'

// Split each pair at a different point. The stones fit without an
// overlap or a sliver, even where two courses turn a corner together.
function pair(at,span,ratio){
 const q=at.div(span).fract().toVar(),second=step(ratio,q)
 const lo=q.sub(second.mul(ratio)).mul(span)
 const hi=mix(ratio,1,second).sub(q).mul(span)
 return {second,gap:min(lo,hi).toVar(),side:lo.sub(hi).sign()}
}

function bond(p,along,up,chips,grit,stone,tilt){
 const {x,y}=p
 const blur=fwidth(p).length().mul(.39).max(.001).toVar()
 const clear=smoothstep(.038,.28,blur).oneMinus()
 // Keep the courses level across the piers. A few centimetres are
 // lost to the hammer at a corner, much less along a straight edge.
 const bed=y.add(chips.g.sub(.5).mul(.034),grit.r.sub(.5).mul(.012))
 const course=bed.div(.91).floor()
 const row=pair(bed,.91,course.mul(.618).fract().mul(.26).add(.37))
 const i=course.mul(2).add(row.second).toVar()
 const run=x.add(i.mul(.373).fract().mul(2),grit.r.sub(.5).mul(.045),chips.r.sub(.5).mul(.054))
 const j=run.div(2.07).floor()
 const slab=pair(run,2.07,i.mul(.72).add(j.mul(.414)).fract().mul(.43).add(.285))
 const seed=j.mul(.75488).add(i.mul(.56984),slab.second.mul(.38)).fract().toVar()
 const corner=smoothstep(.017,.085,max(row.gap,slab.gap)).oneMinus()
 const d=min(row.gap,slab.gap).sub(corner.mul(.02),grit.g.sub(.5).mul(.018)).toVar()
 const joint=smoothstep(float(.005).sub(blur),blur.add(.018),d).oneMinus().mul(clear)
 const bevel=smoothstep(.01,blur.add(.048),d).oneMinus().mul(clear)
 const edge=mix(up.mul(row.side),along.mul(slab.side),step(slab.gap,row.gap))
 tilt.addAssign(edge.mul(bevel,.67))
 const tint=mix(vec3(.68,.73,.79),vec3(1.22,1.09,1),seed)
 stone.mulAssign(mix(vec3(1),tint,clear),bevel.mul(.24).oneMinus())
 stone.assign(mix(stone,vec3(.259,.235,.208).mul(grit.r.add(.46)),joint))
}

// Project the grain onto the face. A single slanted projection
// stretches it into streaks on one side of any rotated pier.
export function ashlar({colour,at,normal,map,coursed,ground=anchored(at)}){
 const {near,origin,uv}=ground
 const top=step(.75,normal.y.abs()),side=step(normal.z.abs(),normal.x.abs()).mul(top.oneMinus())
 const along=vec3(side.oneMinus(),0,side),up=vec3(0,top.oneMinus(),top)
 const project=p=>vec2(p.dot(along),p.dot(up)).toVar()
 const local=project(near),base=project(origin)
 const sample=s=>texture(map,local.mul(s).add(base.mul(s).fract())).toVar()
 const mid=texture(map,uv(.034)).toVar(),grain=sample(.32),grit=sample(1.27)
 const iron=smoothstep(.31,.7,mid.g.mul(.32).add(grain.r.mul(.68)))
 const stone=mix(vec3(.84,.89,.96),vec3(1.17,.98,.88),iron).toVar()
 const tilt=grit.rgb.sub(.5).mul(.34).toVar()
 const band=smoothstep(.22,.45,grain.a).mul(.31).add(.69)
 stone.mulAssign(band,grit.b.mul(.57).add(grain.g.mul(.36),.555))
 const courses=()=>bond(local.add(base),along,up,grain,grit,stone,tilt)
 if(coursed===true)courses()
 else if(coursed)If(coursed,courses)
 const h=near.y.add(mid.r.sub(.5).mul(.51),grain.r.sub(.5).mul(.12))
 const moss=smoothstep(.61,.79,mid.r.mul(.4).add(grain.g.mul(.44),grit.r.mul(.16))).mul(smoothstep(.56,1.75,h).oneMinus())
 stone.assign(mix(stone,vec3(.29,.36,.14),moss))
 const wet=runoff(at,normal,mid,grain,smoothstep(.29,.63,h).oneMinus().mul(-.76))
 return {colour:colour.mul(stone,wet.add(1)),
  slope:normal.add(tilt.sub(normal.mul(tilt.dot(normal)))).normalize(),
  rough:wet.mul(.48).add(.76)}
}

// Set coursed to false for individually modelled stones. A plain wall
// gets the same granite, split into roughly metre-long blocks. No UVs
// are needed. The wet mark stays level with the lake on sloping quays.
const finishes=new Map()
export function graniteMasonry({coursed=true,vertexColors=false}={}){
 const key=(coursed?'Granite courses':'Dressed granite')+(vertexColors?' tinted':'')
 if(finishes.has(key))return finishes.get(key)
 const mat=new MeshStandardMaterial({name:key,vertexColors,color:vertexColors?0xffffff:0xafa89e,roughness:.76})
 const slope=property('vec3'),rough=property('float')
 mat.kw=worked({key,bump:()=>slope,rough:()=>rough,colour:args=>{
  const stone=ashlar({...args,map:stoneMaps().minerals.value,coursed})
  slope.assign(stone.slope)
  rough.assign(stone.rough)
  return stone.colour
 }},'granite',{coursed})
 mat.userData.shared=true
 snowOn(mat,false,'granite')
 finishes.set(key,mat)
 return mat
}
