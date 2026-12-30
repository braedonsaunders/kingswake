import {uniform,uniformArray,cameraPosition,positionWorld,vec2,int,vec3,mix,smoothstep,texture,frontFacing,property,attribute,varying,normalGeometry,positionGeometry} from 'three/tsl'
import {BackSide,DoubleSide,MeshBasicMaterial,Vector4} from 'three/webgpu'
import {day,zenith} from './lightField.js'
import {earthMaps} from '../earth.js'
import {horizons} from '../../shared/resources.js'

export const seep=uniform(new Vector4(0,0,0,0))

// The bank has its own local coordinates. A downward normal needs the
// horizontal scan just as much as an upward one does. A second, finer
// pass keeps the grain when the eye is a hand's breadth from a wall.
export function mineRock(mat,lights){
 // Deep bands have no turf, snow or puddles. Skip the entire shore
 // shader there, including the work that precedes the colour blend.
 if(!mat){
  // No sky, sun or reflection probe below the rock. One pool of
  // lamplight travels with the player, the others stay at the posts.
  mat=new MeshBasicMaterial({fog:false})
  const slope=property('vec3'),lamps=uniformArray(lights)
  mat.kw={key:'deep rock',colour:()=>{
   const up=varying(normalGeometry).normalize().toVar()
   slope.assign(up)
   const rock=mat.kw.mined(vec3(0),slope,varying(positionGeometry),up,attribute('surface','vec2'),attribute('groundB','vec4'))
   const glow=vec3(0).toVar()
   for(let i=0;i<lights.length;i++){
    const lamp=lamps.element(i),delta=lamp.xyz.sub(positionWorld),d=delta.length().toVar()
    const light=delta.div(d.max(.04)),rim=slope.dot(light).clamp()
    const wet=rock.b.mul(2.2).add(smoothstep(190,280,positionWorld.y.negate()).mul(.38)).clamp()
    const gleam=slope.dot(light.add(cameraPosition.sub(positionWorld).normalize()).normalize()).clamp().pow(46).mul(wet,.13)
    const beam=lamp.w.mul(smoothstep(8,14,d).oneMinus()).div(d.mul(d).add(1.6))
    glow.addAssign(rock.mul(rim.mul(.84).add(.16)).add(gleam).mul(beam,vec3(1,.72,.47)))
   }
   return glow
  },output:({colour})=>colour}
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
  // A broad fold doubles back on itself. Fine seams follow the same
  // curve, sometimes almost lost in the grain, sometimes a hand wide.
  const bed=q.y.add(q.x.mul(.31),q.z.mul(.17),q.x.mul(.6).sin())
  const hinge=q.x.mul(2.1).add(q.z.mul(2.8),bed.mul(3.6).sin().mul(1.7))
  const fold=bed.add(hinge.sin().mul(.28),stone.r.mul(.18)).toVar()
  const broad=fold.mul(5.2).sin(),fine=fold.mul(21).sin()
  const layer=broad.add(fine.mul(.42),fold.mul(47).sin().mul(.21),fold.mul(135).sin().mul(.075)).toVar()
  const colours=[vec3(.48,.34,.27),vec3(.84,.54,.41),vec3(.82,1.06,1.46),vec3(.96,1.4,2.43),vec3(.66,1.05,2.04).mul(layer.mul(.16).add(1))]
  let tint=colours[0]
  for(const [i,h] of horizons.entries())tint=mix(tint,colours[i+1],smoothstep(h-.22,h+.22,depth))
  // Folded pink feldspar gives way to grey gneiss, then a dark
  // intrusive band. White quartz threads the hotter lower rock.
  const vein=q.y.mul(3).add(q.x.mul(1.7),q.z.mul(.96),q.x.mul(2.3).sin(),stone.r.mul(1.8)).sin()
  const quartz=smoothstep(.968,.999,vein).mul(smoothstep(.13,.38,stone.r))
  const rose=vec3(.73,1.29,2.48),grey=vec3(.58,1.39,3.03)
  const band=mix(rose,grey,smoothstep(-.34,.54,layer)).mul(fine.mul(.075).add(1))
  tint=mix(tint,band,smoothstep(64,85,depth))
  tint=mix(tint,vec3(.22,.36,.67),smoothstep(119,141,depth))
  tint=mix(tint,vec3(.6,1.15,1.85),smoothstep(169,191,depth))
  const hot=smoothstep(215,264,depth)
  tint=mix(tint,vec3(.21,.28,.39),hot)
  tint=mix(tint,vec3(1.26,1.97,3.55),quartz.mul(smoothstep(164,201,depth),.92))
  const ore=landB.mul(smoothstep(7.5,8,depth))
  const streak=ore.x.mul(vec3(.78,.32,.08)).add(ore.y.mul(vec3(.26,.58,.38)),ore.z.mul(vec3(1.22,.04,.11)),ore.w.mul(vec3(.76,.65,.28)))
  const fleck=smoothstep(.45,.6,stone.r).mul(hot)
  stone.mulAssign(tint)
  // Short, angled tool marks catch light along one lip.
  const mark=grid.x.add(grid.z,grid.y.mul(.5)).mul(31).add(hinge.sin().mul(3)).sin()
  const nick=smoothstep(.81,.99,mark).mul(smoothstep(.72,.97,hinge.mul(4).add(q.y.mul(6)).sin()),cut)
  stone.mulAssign(nick.mul(.31).oneMinus())
  const leak=positionWorld.sub(seep.xyz)
  const damp=smoothstep(1,2.6,leak.mul(vec3(1,.55,1)).length().add(rough.x.mul(.6))).oneMinus().mul(seep.w,cut)
  stone.mulAssign(mix(vec3(1),vec3(.36,.54,.69),damp))
  stone.addAssign(vec3(.57,.22,.06).mul(fleck))
  stone.addAssign(streak.mul(.48,smoothstep(.11,.31,stone.r)))
  slope.assign(mix(slope,up.add(rough.mul(1.85)).normalize(),cut).normalize())
  return mix(top,stone,cut)
 }
 mat.kw.output=state=>frontFacing.select(output(state),vec3(.002,.0015,.001))
 return mat
}

// The opening of a straight shaft subtends only a few pixels at the
// bottom. Project its real width onto the sky beyond the loaded bands.
export function shaftSky(){
 const hole=uniform(new Vector4()),mat=new MeshBasicMaterial({side:BackSide,fog:false})
 mat.kw={key:'shaft sky',colour:()=>{
  const ray=positionWorld.sub(cameraPosition)
  const point=cameraPosition.xz.sub(hole.xz).add(ray.xz.mul(hole.y.sub(cameraPosition.y).div(ray.y.max(.001))))
  const sky=zenith.mul(1.4).add(vec3(.44,.61,.92).mul(day))
  const star=smoothstep(.13,.41,point.sub(vec2(.41,-.26)).length()).oneMinus()
  const dust=smoothstep(.09,.32,point.add(vec2(.46,-.39)).length()).oneMinus()
  const night=vec3(.012,.023,.05).add(star.add(dust).mul(3))
  const inside=ray.y.greaterThan(0).and(point.x.abs().max(point.y.abs()).lessThan(hole.w))
  return inside.select(mix(night,sky,smoothstep(.07,.35,day)),vec3(.0002))
 }}
 return {mat,hole:hole.value}
}

// A lamp leaves a narrow, rippling reflection on the sump.
export function mineSurface(){
 const mat=new MeshBasicMaterial({side:DoubleSide,fog:false})
 const clock=uniform(0),power=uniform(0)
 mat.kw={key:'mine surface',clock,power,colour:()=>{
  const p=positionWorld,ray=cameraPosition.sub(p),d=ray.length().toVar()
  const wave=p.x.mul(13).add(p.z.mul(8),clock.mul(2)).sin().add(p.x.mul(3).sub(p.z.mul(23),clock).sin())
  const glint=ray.y.abs().div(d.max(.01)).add(wave.mul(.038)).clamp().pow(26)
  const light=power.mul(.055).div(d.mul(d).add(1))
  return vec3(.036,.086,.097).mul(wave.mul(.16).add(1)).add(vec3(1,.82,.54).mul(glint)).mul(light)
 }}
 return mat
}
