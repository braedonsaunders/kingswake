import {int,vec3,mix,smoothstep,texture,frontFacing,property,attribute,varying,normalGeometry,positionGeometry,positionView} from 'three/tsl'
import {DoubleSide,MeshStandardMaterial} from 'three/webgpu'
import {earthMaps} from '../earth.js'
import {horizons} from '../../shared/resources.js'

// The bank has its own local coordinates. A downward normal needs the
// horizontal scan just as much as an upward one does. A second, finer
// pass keeps the grain when the eye is a hand's breadth from a wall.
export function mineRock(mat){
 // Deep bands have no turf, snow or puddles. Skip the entire shore
 // shader there, including the work that precedes the colour blend.
 if(!mat){
  mat=new MeshStandardMaterial({roughness:.87,fog:false})
  const slope=property('vec3')
  mat.kw={key:'deep rock',colour:()=>{
   const up=varying(normalGeometry).normalize().toVar()
   slope.assign(up)
   return mat.kw.mined(vec3(0),slope,varying(positionGeometry),up,attribute('surface','vec2'),attribute('groundB','vec4'))
  },bump:()=>slope,output:({colour})=>colour.mul(smoothstep(5,31,positionView.length()).oneMinus().pow2())}
 }else mat.kw.key='dug bank'
 const {output}=mat.kw,[scan,relief]=earthMaps()
 mat.side=DoubleSide
 mat.kw.mined=(top,slope,grid,up,strata,landB)=>{
  const depth=strata.x.mul(8/9)
  const cut=smoothstep(.13,.5,depth)
  const w=up.abs().pow3().toVar(),weights=w.div(w.x.add(w.y,w.z).max(.001)).toVar()
  // Warp the scan over a longer repeat so cracks do not meet in rows.
  const q=grid.mul(2/3).toVar()
  q.addAssign(q.zxy.mul(Math.PI/4).sin().mul(.22).add(q.yzx.mul(Math.PI/2).sin().mul(.08)))
  const stone=vec3(0).toVar(),rough=vec3(0).toVar()
  const grain=(map,p)=>texture(map,p).depth(int(8))
  for(const [axis,weight] of [['zy',weights.x],['xz',weights.y],['xy',weights.z]]){
   const p=q[axis],fine=p.yx.mul(6)
   const chips=grain(scan,fine).rgb
   stone.addAssign(grain(scan,p).rgb.mul(chips.mul(vec3(2.3,3.7,6.5)).add(.51),weight))
   const n=grain(relief,p).ra.sub(.5).add(grain(relief,fine).ar.sub(.5).mul(.52)).mul(weight)
   rough.addAssign(axis==='zy'?vec3(0,n.y,n.x):axis==='xz'?vec3(n.x,0,n.y):vec3(n,0))
  }
  const fold=q.y.add(q.x.mul(.32),q.z.mul(.17),q.x.mul(.6).sin(),stone.r).mul(21).sin()
  const colours=[vec3(.48,.34,.27),vec3(.84,.54,.41),vec3(.82,1.06,1.46),vec3(.96,1.4,2.43),vec3(.66,1.05,2.04).mul(fold.mul(.24).add(1))]
  let tint=colours[0]
  for(const [i,h] of horizons.entries())tint=mix(tint,colours[i+1],smoothstep(h-.22,h+.22,depth))
  const ore=landB.mul(smoothstep(7.5,8,depth))
  const streak=ore.x.mul(vec3(.78,.32,.08)).add(ore.y.mul(vec3(.26,.58,.38)),ore.z.mul(vec3(1.22,.04,.11)),ore.w.mul(vec3(.76,.65,.28)))
  stone.mulAssign(tint)
  stone.addAssign(streak.mul(.48,smoothstep(.11,.31,stone.r)))
  slope.assign(mix(slope,up.add(rough.mul(1.85)).normalize(),cut).normalize())
  return mix(top,stone,cut)
 }
 mat.kw.output=state=>frontFacing.select(output(state),vec3(.002,.0015,.001))
 return mat
}
