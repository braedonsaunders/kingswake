import {Fn,Discard,vec4,float,uniform,uniformArray,cameraPosition,cameraWorldMatrix,positionWorld,vec2,int,vec3,mix,smoothstep,texture,frontFacing,property,attribute,varying,normalGeometry,positionGeometry} from 'three/tsl'
import {BackSide,DoubleSide,MeshBasicMaterial,MeshBasicNodeMaterial,Vector4} from 'three/webgpu'
import {day,zenith,noise} from './lightField.js'
import {earthMaps} from '../earth.js'
import {horizons} from '../../shared/resources.js'

export const wetLine=uniform(new Vector4(0,0,0,0))
export const seep=uniform(new Vector4(0,0,0,0))

// A thin coat of paint, bare pitted iron and the remains of old oil.
export function castIron(base){
 const mat=base.clone()
 mat.name='Pump casting'
 mat.kw={key:'pump iron',tint:({colour})=>{
  const p=varying(positionGeometry),q=p.xz.add(p.y.mul(vec2(.57,1.21)))
  const grit=noise.sample(q.mul(2.7)),stain=noise.sample(q.mul(.76))
  const wear=smoothstep(.59,.78,grit.g.add(stain.r.sub(.5).mul(.52)))
  const metal=mix(colour,vec3(.064,.051,.041),wear)
  const oil=smoothstep(.58,.74,stain.b).mul(.48)
  return metal.mul(grit.a.mul(.37).add(.78),oil.oneMinus())
 }}
 return mat
}

// The bank has its own local coordinates. A downward normal needs the
// horizontal scan just as much as an upward one does. A second, finer
// pass keeps the grain when the eye is a hand's breadth from a wall.
export function mineRock(mat,lights,sight=uniform(0),dug=true){
 // Deep bands have no turf, snow or puddles. Skip the entire shore
 // shader there, including the work that precedes the colour blend.
 const metalness=property('float'),roughness=property('float'),facets=property('vec3'),spark=property('float')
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
    const half=light.add(cameraPosition.sub(positionWorld).normalize()).normalize()
    const glint=slope.dot(half).clamp()
    const gleam=glint.pow(46).mul(.025).add(glint.pow(96).mul(moisture,.34))
    // Metal reflects the lamp in broken facets. No ambient term or
    // emission survives when the player puts the light away.
    const gloss=facets.dot(half).clamp().pow(roughness.pow(-2).mul(2)).mul(spark,rim.mul(.55).add(.45))
    const glance=facets.dot(half).abs().pow(17).mul(spark,smoothstep(2.1,4,d),1.4)
    const flash=mix(vec3(.8),vec3(1.29,1.05,.64),metalness).mul(gloss.add(glance))
    const beam=lamp.w.mul(smoothstep(8,14,d).oneMinus()).div(d.mul(d).add(3.4))
    glow.addAssign(rock.mul(rim.mul(.84).add(.16),metalness.mul(.75).oneMinus()).add(gleam,flash).mul(beam,vec3(1,.64,.35)))
   }
   return glow
  },output:({colour})=>colour}
 }else{
  mat.kw.key='dug bank'
  mat.kw.dug=uniform(dug?1:0).greaterThan(0)
 }
 const {output,rough,finish}=mat.kw,[scan,relief]=earthMaps(),moisture=property('float'),edgeLight=property('float')
 if(finish)mat.kw.finish=state=>{
  finish(state)
  // The same bank can carry both the shore and the inside of a
  // breach. Lose the sky in the throat, leaving the lamp untouched.
  const sky=smoothstep(.06,1.16,mat.kw.strata.x.mul(8/9)).oneMinus()
  state.reflectedLight.indirectDiffuse.mulAssign(sky)
  state.reflectedLight.indirectSpecular.mulAssign(sky)
 }
 if(rough)mat.kw.rough=state=>mix(rough(state),.21,moisture)
 if(dug)mat.side=DoubleSide
 mat.kw.mined=(top,slope,grid,up,strata,landB)=>{
  const depth=strata.x.mul(8/9)
  const cut=smoothstep(.13,.5,depth)
  // The smooth normal leans across the edge of a cut. A projection
  // almost parallel to the actual face would stretch a single texel
  // into a streak there. Drop it before blending the three scans.
  const dx=grid.dFdx(),dy=grid.dFdy(),area=dx.cross(dy).abs().toVar()
  const face=area.div(area.length().max(1e-12)).toVar()
  const w=up.abs().mul(smoothstep(vec3(.08),vec3(.56),face)).add(face.mul(.34)).pow3().toVar()
  const weights=w.div(w.x.add(w.y,w.z).max(.001)).toVar()
  // Warp the scan over a longer repeat so cracks do not meet in rows.
  const q=grid.mul(2/3).toVar()
  q.addAssign(q.zxy.mul(Math.PI/4).sin().mul(.22).add(q.yzx.mul(Math.PI/2).sin().mul(.08)))
  const stone=vec3(0).toVar(),rough=vec3(0).toVar()
  const close=smoothstep(.42,1.9,cameraPosition.sub(positionWorld).length()).oneMinus().toVar()
  const grain=(map,p)=>texture(map,p).depth(int(8))
  for(const [axis,weight] of [['zy',weights.x],['xz',weights.y],['xy',weights.z]]){
   const p=q[axis],fine=p.yx.mul(8)
   // At less than arm's length resolve the fractured grains on a
   // second bias, so no one seam runs right across the near wall.
   const flecks=grain(scan,vec2(p.x.add(p.y),p.x.sub(p.y)).mul(11)).r
   const grit=mix(1,smoothstep(.066,.35,flecks).mul(1.25).add(.32),close)
   const chips=grain(scan,fine).rgb
   stone.addAssign(grain(scan,p).rgb.mul(chips.mul(vec3(2.3,3.7,6.5)).add(.51),weight,grit))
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
  const colours=[vec3(.48,.34,.27),vec3(.84,.54,.41),vec3(.71,1.14,2.16),vec3(.66,1.18,2.77),vec3(.66,1.05,2.04).mul(layer.mul(.16).add(1))]
  let tint=colours[0]
  for(const [i,h] of horizons.entries())tint=mix(tint,colours[i+1],smoothstep(h-.22,h+.22,depth))
  // Below the lake the exposed cap of the same ledge is granite too.
  const bedrock=smoothstep(-.35,.15,positionWorld.y).oneMinus().mul(smoothstep(3,7,depth).oneMinus())
  tint=mix(tint,vec3(.74,1.19,2.33),bedrock)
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
  // Crystals occupy millimetres within a vein. Jitter both their
  // centres and their facet normals, keeping each facet flat.
  const deep=smoothstep(60,60.2,positionWorld.y.negate())
  const rich=ore.x.mul(ore.y.add(ore.z,ore.w),2,deep).clamp()
  const cells=grid.mul(21).add(grid.zxy.mul(8).sin().mul(1.2),rough.mul(.58)).toVar()
  const seed=cells.floor(),salt=seed.dot(vec3(17.1,41.7,13.9))
  const axis=vec3(salt,salt.mul(1.67),salt.mul(.731)).sin().toVar()
  const rad=cells.fract().sub(.5).add(axis.mul(.19)).length()
  const crystals=smoothstep(.16,.32,rad.add(axis.y.mul(.08))).oneMinus()
  const bronze=smoothstep(.19,.39,stone.r.add(fine.mul(.115),axis.x.mul(.054))).toVar()
  const red=ore.z.mul(crystals,rich),metal=ore.w.mul(bronze,rich,smoothstep(.24,.41,rad).oneMinus()),silk=ore.y.mul(rich)
  metalness.assign(metal.mul(.94))
  roughness.assign(float(.39).sub(red.mul(.22),metal.mul(.24)))
  spark.assign(red.add(metal,silk.mul(.18)))
  const fleck=smoothstep(.45,.6,stone.r).mul(hot)
  stone.mulAssign(tint,close.mul(.14).oneMinus())
  // Short, angled tool marks catch light along one lip.
  const mark=grid.x.add(grid.z,grid.y.mul(.5)).mul(31).add(hinge.sin().mul(3)).sin()
  const nick=smoothstep(.81,.99,mark).mul(smoothstep(.72,.97,hinge.mul(4).add(q.y.mul(6)).sin()),cut)
  stone.mulAssign(nick.mul(.31).oneMinus())
  const leak=positionWorld.sub(seep.xyz)
  const damp=smoothstep(1,2.6,leak.mul(vec3(1,.55,1)).length().add(rough.x.mul(.6))).oneMinus().mul(seep.w,cut)
  const edge=positionWorld.sub(wetLine.xyz)
  const line=smoothstep(.04,.19,edge.y.add(rough.z.mul(.07))).oneMinus().mul(wetLine.w,cut,smoothstep(9,15,edge.xz.length()).oneMinus())
  moisture.assign(damp.max(line))
  if(lights){
   // Water follows cracks down the face and gathers in shallow
   // hollows. These are stains, distinct from a fresh breach.
   const patch=noise.sample(grid.xz.mul(.125).add(grid.y.mul(.0625))).toVar()
   const trail=vec2(grid.x.add(grid.z),grid.y).mul(vec2(.25,.03125))
   const run=noise.sample(trail.add(patch.rg.mul(.054))).toVar()
   const wall=smoothstep(.46,.75,patch.r.add(run.g.sub(.5).mul(.93),rough.y.mul(.17)))
   const floor=smoothstep(.51,.63,patch.b.add(rough.x.mul(.23),run.r.sub(.5).mul(.32)))
   const film=mix(wall,floor,smoothstep(.48,.86,up.y))
   moisture.assign(moisture.max(film.mul(smoothstep(14,60,depth).mul(.74).add(hot.mul(.22)))))
  }
  stone.mulAssign(moisture.mul(.57).oneMinus())
  stone.addAssign(vec3(.57,.22,.06).mul(fleck))
  stone.addAssign(streak.mul(.48,smoothstep(.11,.31,stone.r),rich.mul(1.8).clamp().oneMinus()))
  stone.assign(mix(stone,stone.mul(vec3(.92,1.22,1.07)).add(vec3(.014,.024,.021)),silk))
  stone.assign(mix(stone,vec3(.105,.009,.021),red))
  slope.assign(mix(slope,up.add(rough.mul(lights?float(1.85).sub(moisture.mul(.85)):1.85)).normalize(),cut).normalize())
  facets.assign(up.add(axis.mul(.83),rough.mul(.75)).normalize())
  const look=cameraPosition.sub(positionWorld).normalize()
  edgeLight.assign(slope.dot(look).abs().mul(.024).add(.006).mul(stone.r.mul(3).add(.42).clamp(.4,1.4)))
  return mix(top,stone,cut)
 }
 mat.kw.output=state=>{
  // After a few seconds in the dark the eye picks up close edges.
  // No colour, no distant wall and no light on the back of a face.
  const range=cameraPosition.sub(positionWorld).length().toVar()
  const near=smoothstep(.65,2.35,range).oneMinus()
  const outline=near.mul(sight,edgeLight)
  return frontFacing.select(output(state).max(vec3(outline)),vec3(.002,.0015,.001))
 }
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

// Trace the reflected ray against the nearest cut walls and ceilings.
// This gives the sump its own view of the stone without another scene
// pass. A falling drop tips the normal outwards in a travelling ring.
export function mineSurface(){
 const mat=new MeshBasicMaterial({side:DoubleSide,fog:false})
 const clock=uniform(0),lamp=uniform(new Vector4()),[scan,relief]=earthMaps()
 const cuts=Array.from({length:12},()=>new Vector4()),walls=uniformArray(cuts)
 mat.kw={key:'mine surface',clock,lamp,cuts,colour:()=>{
  const p=positionWorld,ray=p.sub(cameraPosition).normalize().toVar()
  const ripple=vec2(0).toVar()
  for(let i=0;i<3;i++){
   const t=clock.mul(.83).add(i/3).fract(),v=p.xz.sub(seep.xz).add(vec2(Math.sin(i*4)*.21,Math.cos(i*5)*.13))
   const d=v.length().max(.001),front=d.sub(t.mul(1.64))
   const pulse=front.mul(57).cos().mul(smoothstep(0,.21,front.abs()).oneMinus(),t.oneMinus(),seep.w)
   ripple.addAssign(v.div(d).mul(pulse,.049))
  }
  const film=texture(relief,p.xz.mul(.55).add(clock.mul(.024))).depth(int(8)).ra.sub(.5)
  const slope=ripple.add(film.mul(.034))
  const n=vec3(slope.x,1,slope.y).normalize()
  const dir=ray.sub(n.mul(ray.dot(n),2)).toVar()
  const length=dir.xz.dot(dir.xz).max(.00001),end=float(0).toVar()
  for(let i=0;i<cuts.length;i++){
   const wall=walls.element(i),v=wall.xz.sub(p.xz)
   const along=v.dot(dir.xz),disc=along.mul(along).sub(length.mul(v.dot(v).sub(wall.w.mul(wall.w))))
   const far=along.add(disc.max(0).sqrt()).div(length)
   const roof=wall.y.sub(p.y).div(dir.y.max(.0001))
   end.assign(end.max(disc.greaterThan(0).select(far.min(roof),0)))
  }
  const hit=p.add(dir.mul(end)).toVar(),uv=hit.mul(.68)
  const face=dir.abs().pow3().toVar()
  const weight=face.div(face.x.add(face.y,face.z))
  const grain=q=>texture(scan,q).depth(int(8)).rgb
  const rock=grain(uv.xz).mul(weight.y).add(grain(uv.zy).mul(weight.x),grain(uv.xy).mul(weight.z)).mul(vec3(.65,1.23,2.38))
  const reach=lamp.xyz.sub(hit),light=lamp.w.div(reach.dot(reach).add(2))
  const glaze=ray.y.abs().oneMinus().pow(4).mul(.63).add(.093)
  const shine=dir.dot(lamp.xyz.sub(p).normalize()).clamp().pow(70)
  const rings=ripple.length().mul(.047)
  return rock.mul(glaze,light,vec3(.8,.63,.49)).add(vec3(1,.76,.42).mul(shine.mul(.15).add(rings),lamp.w))
 }}
 return mat
}

// The actual rock floor shows through half a metre of water. Deeper
// water returns only the lamp and the outline of the banks above it.
export function undergroundStream({clock,lamp},river){
 const mat=new MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:DoubleSide,fog:false})
 mat.forceSinglePass=true
 mat.colorNode=Fn(()=>{
  const depth=positionWorld.y.sub(attribute('bed','float'))
  Discard(depth.lessThan(.002))
  const p=varying(positionGeometry).xz
  const flow=river?p.sub(vec2(0,clock.mul(.56))):p
  const n=noise.sample(flow.mul(vec2(.77,.34))).rg.sub(.5)
  const fleck=noise.sample(flow.mul(vec2(2.21,.98)).add(n.mul(.19))).rg.sub(.5)
  const r=clock.mul(.55).fract(),front=p.add(vec2(.37,.39)).length().sub(r.mul(1.36))
  const ripple=front.mul(74).cos().mul(smoothstep(.02,.22,front.abs()).oneMinus(),r.oneMinus())
  const surface=river?n.mul(.31).add(fleck.mul(.15)):n.mul(.053).add(fleck.mul(.027),ripple.mul(.062))
  const normal=vec3(surface.x,1,surface.y).normalize(),delta=lamp.xyz.sub(positionWorld)
  const eye=cameraPosition.sub(positionWorld).normalize()
  const facing=normal.dot(eye).abs().clamp(),edge=facing.oneMinus().pow(4)
  // The lamp reflected in a flat surface lies on the line from the
  // eye to its mirror image. Let moving water break up that one path.
  const height=cameraPosition.y.sub(positionWorld.y).max(.01)
  const mirror=mix(cameraPosition.xz,lamp.xz,height.div(height.add(delta.y.max(.01))))
  const view=cameraWorldMatrix.element(2).xz,axis=view.div(view.length().max(.001))
  const offset=positionWorld.xz.sub(mirror)
  const along=offset.dot(axis),across=offset.dot(vec2(axis.y,axis.x.negate()))
  const bend=n.x.mul(river?.39:.13).add(fleck.y.mul(.09),ripple.mul(.044))
  const width=across.add(bend).div(along.abs().mul(.039).add(.105))
  const path=width.mul(width).add(1).reciprocal().pow(2)
  const broken=smoothstep(-.12,.32,n.y.add(fleck.x.mul(.49),ripple.mul(.28)))
  const glint=path.mul(broken.mul(.37).add(.018)).div(along.mul(along).mul(.55).add(1))
  const power=lamp.w.div(delta.dot(delta).add(3.4)).mul(.32)
  const lost=positionWorld.y.sub(attribute('shelf','float')).add(n.x.mul(.13))
  const dark=smoothstep(.08,1.19,lost)
  const foam=river?smoothstep(.21,.49,n.x.add(fleck.r)).mul(smoothstep(.04,.49,p.y.add(1.43).abs()).oneMinus()):float(0)
  const tint=mix(vec3(.029,.044,.039),vec3(.005,.011,.013),dark)
  const light=tint.add(vec3(.096,.091,.079).mul(edge),vec3(1,.73,.39).mul(glint),foam.mul(.39))
  const alpha=dark.mul(.76).add(.16,edge.mul(.68),glint.mul(3),foam).clamp()
  return vec4(light.mul(power),alpha)
 })()
 return mat
}

// Clouds inside quartz return the colour of the lamp. The facets
// change abruptly across an edge and the fine inclusions continue
// through it. Both go dark together when the light leaves the room.
export function quartzGlass(lamp){
 const mat=new MeshBasicMaterial({name:'Quartz',vertexColors:true,transparent:true,opacity:.61,depthWrite:false,side:DoubleSide,fog:false})
 mat.forceSinglePass=true
 mat.kw={key:'mine quartz',colour:({normal})=>{
  const p=varying(positionGeometry),eye=cameraPosition.sub(positionWorld).normalize()
  const delta=lamp.xyz.sub(positionWorld),d=delta.length(),shine=delta.normalize()
  const half=shine.add(eye).normalize(),uv=p.xz.add(p.y.mul(vec2(.52,.74)))
  const milk=noise.sample(uv.mul(.74)).g,grain=noise.sample(uv.mul(7.4)).r
  const split=normal.dot(half).abs(),frost=smoothstep(.53,.77,milk.add(grain.mul(.16)))
  const glint=split.pow(135).mul(4.8).add(split.pow(13).mul(.41))
  const edge=normal.dot(eye).abs().oneMinus().pow(4)
  const cloud=mix(vec3(.08,.086,.098),vec3(.42,.4,.375),frost).mul(split.mul(.68).add(.34))
  const catchLight=glint.add(edge.mul(.27),smoothstep(.82,.9,grain).mul(.32))
  const beam=lamp.w.mul(smoothstep(8,14,d).oneMinus()).div(d.mul(d).add(3.4))
  const tip=attribute('uv','vec2').y
  const inside=smoothstep(.69,.99,tip).mul(milk.mul(.39).add(.14),edge.mul(.4).add(.6))
  return cloud.mul(tip.mul(.29).oneMinus()).add(catchLight).mul(vec3(1,.91,.78)).add(vec3(1,.83,.56).mul(inside)).mul(beam)
 }}
 return mat
}
