import {If,Loop,abs as absNode,cos as cosNode,distance,dot,fract,length,max as maxNode,mix,mul,property,select,sin as sinNode,step,sub,vec2,vec3} from 'three/tsl'
import {Fn,float,cameraPosition,vec4,attribute,uniform,uniformArray,uv,varyingProperty,positionView,texture,screenCoordinate,faceDirection,smoothstep as ramp} from 'three/tsl'
import {frames,gust,moving,parted,stipple,whim,gone,live} from './webgpu/land.js'
import {exposure,snowOn,meadow,weathering,standingGrain} from './seasonView.js'
import * as T from 'three'
import {field,inBlock,reserved,seedAt} from '../shared/grove.js'
import {iceRigs} from '../shared/longSlip.js'
import {nearCarry,wornBank} from '../shared/longCarry.js'
import {streetRandom,district} from '../shared/streets.js'
import {square} from '../shared/lakeside.js'
import {plate,leafy,grassDye} from './foliage.js'
import {weathered} from './wildRocks.js'
import {paint,stroke,tau,stalks} from './wildPlants.js'
import {track} from '../shared/roads.js'
import {inCroft} from '../shared/countryFields.js'
import {parcel} from '../shared/workCourts.js'
import {courtMap} from '../shared/courtMap.js'
import {lotCleared,lotsNear,lotExcluded} from '../shared/lots.js'
import {grassByPath} from './trodden.js'
import {lowGrowth,litter,mapleLitter} from './woodlandLitter.js'
import {swell,windWaves} from './webgpu/lakeWaves.js'
import {inputs} from './webgpu/water.js'
import {wrack,driftAngle} from './woodlandWrack.js'
import {undergrowth,plant,wayside} from './undergrowth.js'
import {landingSoil} from './ground.js'
import {lotAt} from '../shared/farmland.js'
import {standAt} from '../shared/forestStand.js'
import {cover as grounds,coverAt} from '../shared/realWoods.js'
import {graniteMasonry} from './webgpu/stonework.js'

const {sin,cos,min,max,abs,floor}=Math
const {smoothstep}=T.MathUtils
// Plants lie shuffled within their tile, so that one that is made late can fill
// in all over instead of from one edge.
const STRIDE=241

const hauling=Object.values(iceRigs)
function fieldMaterial(patches,map,clock,end,count,from=0,hashed=true,saplings=0){
 const base=leafy(new T.MeshLambertMaterial({alphaTest:.36,side:T.DoubleSide,vertexColors:true}))
 const eye=uniform(clock.contact.value),heading=uniform(clock.heading.value),walk=uniform(clock.walk.value)
 const paws=uniformArray(clock.paws.value),hush=uniform(clock.hush.value)
 const reach=uniform(new T.Vector3(end,clock.grassRange.value.z,from)),sides=uniform(count),copse=uniform(saplings)
 base.range=reach.value
 const frost=uniform(exposure().value)
 const panel=attribute('panel','vec4'),petal=attribute('petal','float')
 const keep=varyingProperty('float'),seed=varyingProperty('float'),coords=uv()
 const rock=varyingProperty('float'),grain=varyingProperty('float'),standing=live(standingGrain)
 const tile=varyingProperty('vec2'),tint=varyingProperty('vec3')
 const place=args=>Fn(()=>{
  const {position}=args,{stem,spray,local}=patches.read(args),k=spray.z.mod(32)
  const wheat=k.equal(26),rank=wheat.or(k.equal(25)).or(k.equal(2))
  const cut=wheat.and(stem.w.lessThan(.29).or(standing.lessThan(.32)))
  const tuft=coords.clamp(.006,.994).add(vec2(spray.z.mod(4),k.mul(.25).floor())).mul(vec2(.25,.125))
  const driftSeed=fract(stem.x.mul(.573).add(stem.z.mul(.433),petal.mul(.38197)))
  rock.assign(spray.w.lessThan(0).select(1,0))
  grain.assign(rank.select(1,0))
  const u=mix(coords.x,coords.x.oneMinus(),step(.5,driftSeed)).mul(.72).add(fract(driftSeed.mul(4)).mul(.28))
  const v=cut.select(coords.y.mul(.221),coords.y.mul(.747).add(.251))
  tile.assign(rank.select(vec2(u,v),tuft))
  const own=stem.xz.mul(7).floor().dot(vec2(12.9898,78.233)).sin().mul(43758.5453).fract()
  const drift=stem.x.mul(.21).add(stem.z.mul(.17).sin().mul(2)).sin().mul(.5).add(.5)
  const tone=mix(vec3(.77,.81,1.11),vec3(1.22,1.01,.83),own.mul(.58).add(drift.mul(.42)))
  let dye=k.lessThan(4).or(k.equal(25)).select(grassDye(live(meadow)),vec3(1))
  // Reflected skylight on the ledge otherwise bleaches all three heaths
  // to the same sage green. Juniper keeps a dull deep green, blueberry warmer.
  const heath=k.equal(23).select(vec3(.8,.74,.36),k.equal(22).select(vec3(.98,.88,.51),vec3(.73,.79,.54)))
  dye=spray.w.lessThan(0).select(heath,dye)
  for(const [kind,r,g,b] of [[4,1.12,.98,.91],[31,.92,.94,1.13],[14,.85,.88,1.27],[15,1,.96,1.19],[23,.98,.9,.46],[8,.62,1.06,.72],[29,.6,1.04,.66],[21,.92,1.12,.72]]){
   dye=k.equal(kind).select(vec3(r,g,b),dye)
  }
  tint.assign(tone.mul(dye,spray.w.lessThan(0).select(.96,spray.w),drift.mul(.34).add(.79),spray.z.greaterThanEqual(63.5).select(vec3(1.48,.52,1.18),vec3(1))))
  const trampled=float(0).toVar()
  If(rank.and(distance(eye.xz,stem.xz).lessThan(10)),()=>{
   trampled.assign(clock.swath.sample(stem.xz))
  })
  // At a damp field edge the shorter grain stays green a little longer.
  const ripe=ramp(.31,.84,stem.w.add(driftSeed.mul(.14))).mul(standing)
  const straw=wheat.select(mix(vec3(.43,.86,.38),vec3(1.04,1.06,.83),cut.select(1,ripe)),vec3(.51,.89,.59))
  tint.mulAssign(rank.select(straw,vec3(1)))
  return moving(clock.time,breeze=>{
   const transformed=vec3(0).toVar()
   const side=spray.xy.toVar()
   // Crops seen from afar stand aside for the finer rows around your feet.

   const h=stem.w.mul(wheat.and(stem.w.greaterThanEqual(.29)).select(standing.mul(.8).add(.2),1)).toVar()
   // Where another year is coming through, this one lies down.
   const lay=stem.xz.sub(hush.xy).toVar()
   const laid=select(hush.w.greaterThan(0),hush.w.mul(sub(1,ramp(hush.z.mul(.7),hush.z,length(lay)))),0).toVar()
   If(distance(eye.xz,stem.xz).lessThan(14),()=>{
    Loop(4,({i})=>{
     const foot=stem.xz.sub(paws.element(i).xy).toVar()
     const trail=paws.element(i).z.mul(sub(1,ramp(.22,1.44,dot(foot,foot)))).toVar()
     If(trail.greaterThan(laid),()=>{
      laid.assign(trail)
      lay.assign(foot)
     })
    })
   })
   laid.assign(maxNode(laid,trampled))
   // Snow presses the soft plants down first. A few stiff stalks
   // still hold their heads up, as do the reeds and small trees.
   const stiff=k.greaterThanEqual(12).and(k.lessThanEqual(20)).or(k.equal(26))
   const resistance=stiff.select(.63,own.greaterThan(.86).select(.5,.045))
   const buried=ramp(.13,.89,frost.z).mul(resistance.oneMinus())
   h.mulAssign(buried.oneMinus())
   const stood=stem.w
   h.mulAssign(sub(1,mul(.8,laid)))
   const away=stem.xz.sub(eye.xz).toVar()
   const range=length(vec3(away,maxNode(0,eye.y.sub(stem.y).sub(2.5)))).toVar()
   // The tufts at your feet thin out over the same belt in which the broad ones
   // beyond them come up. Only the bushes stay whole until near the end of theirs.
   const whose=whim(stem.xz).toVar()
   const far=reach.x.toVar()
   const growth=sub(1,select(reach.z.lessThanEqual(0).and(far.greaterThan(60)),gone(whose,far.mul(.5),far,far.mul(.1),range),select(reach.z.greaterThan(0),gone(whose,far.mul(.34),far.mul(.98),far.mul(.12),range),gone(whose,far.mul(.32),far.mul(.97),far.mul(.16),range)))).toVar()
   If(k.lessThan(4),()=>{
    growth.mulAssign(gone(whose,reach.y.mul(.3),reach.y.mul(.86),reach.y.mul(.18),length(away)))
   })
   If(reach.z.greaterThan(0),()=>{
    growth.mulAssign(gone(whose,reach.z.mul(.32),reach.z.mul(.97),reach.z.mul(.16),range))
   })
   If(spray.z.greaterThan(31.5).and(spray.z.lessThan(63.5)),()=>{
    growth.mulAssign(gone(whose,11,31,5,range))
   })
   // A flower has one set of stems all the way in. Fade the whole
   // spray at the outer edge instead of growing it out of the road.
   const flower=wayside.map(id=>k.equal(id)).reduce((a,b)=>a.or(b)).toVar()
   // Young trees have a model of their own from here in.
   keep.assign(select(k.equal(14).or(k.equal(15)),ramp(copse.sub(4),copse,length(away)),1))
   If(flower,()=>{
    keep.assign(ramp(far.mul(.69),far.mul(.96),range).oneMinus())
    growth.assign(1)
   })
   seed.assign(fract(dot(stem.xz,vec2(.5271,.3263))))
   If(keep.lessThanEqual(0),()=>{
    growth.assign(0)
   })
   const across=vec2(side.y,side.x.negate()).toVar()
   const card=vec3(position.x,position.y,position.z).toVar()
   const axis=panel.xy.toVar()
   const shift=property('vec2'),spreadOut=float(0).toVar()
   const foot=panel.z.toVar()
   const lean=panel.w.toVar()
   // Heath and juniper grow as cushions: petals leaning out around a middle.
   const cushion=k.greaterThan(20.5).and(k.lessThan(24.5)).or(k.equal(10)).toVar()
   If(cushion,()=>{
    const a=petal.mul(1.2566).add(driftSeed.mul(.73)).toVar()
    const mid=step(4.5,petal).toVar()
    const u=coords.x.sub(.5).toVar()
    const away_=vec2(cosNode(a),sinNode(a)).mul(sub(1,mid)).toVar()
    axis.assign(vec2(sinNode(a).negate(),cosNode(a)))
    const reach=driftSeed.mul(.77).add(.32)
    // Let one side of a trailing shrub grow out past the centre.
    const tip=mix(reach,own.mul(.62).add(.43),mid)
    card.assign(vec3(axis.x.mul(u).mul(.69),position.y.mul(tip),axis.y.mul(u).mul(.69)))
    // Look down at the near side of the shrub and the splayed
    // branches can line up edge-on. Stand them up underfoot.
    const down=ramp(.18,.63,eye.y.sub(stem.y).div(range.max(.1))).mul(ramp(3,7,range).oneMinus())
    shift.assign(away_.mul(reach,mix(.3,.05,down).mul(position.y).add(.1)))
    // Seen from well above, a mat is all backs of boughs. Lay each one out
    // from the middle, or a drone's eye finds only their edges.
    const above=ramp(.2,.55,eye.y.sub(stem.y).div(range.max(.1))).mul(ramp(7,15,range),buried.oneMinus()).toVar()
    card.xz.mulAssign(above.mul(.8).add(1))
    card.y.mulAssign(above.mul(-.66).add(1))
    const out=vec2(cosNode(a),sinNode(a)).mul(mid.mul(.3).add(1))
    shift.assign(mix(shift,out.mul(position.y.mul(mix(.7,.86,driftSeed)).sub(.42)),above))
    spreadOut.assign(above)
   }).Else(()=>{
    If(petal.greaterThan(sides.sub(.5)),()=>{
     growth.assign(0)
    })
    // A young tree has one stem, and the pictures of it cross there.
    If(k.equal(14).or(k.equal(15)),()=>{
     card.xz.assign(axis.mul(coords.x.sub(.5)).mul(1.12))
     foot.assign(0)
     lean.assign(0)
    })
    // From above, three equally spaced feet make a dark triangle.
    // Draw the fronds in at the root and let each open to its own height.
    if(count===3&&!from){
     const near=flower.select(.72,ramp(2,7,range).oneMinus().mul(k.lessThan(12).or(k.equal(31)).select(1,0)))
     const spread=own.add(petal.mul(.382)).fract()
     foot.mulAssign(near.oneMinus())
     lean.mulAssign(mix(1,spread.mul(1.74).sub(.65),near))
     card.y.mulAssign(mix(1,spread.mul(.38).add(.79),near))
     card.xz.mulAssign(mix(mix(.73,.24,near),1.14,position.y))
    }else card.xz.mulAssign(mix(.73,1.14,position.y))
    // Break the outline of the marsh at every distance. Keep the foot
    // of each spray buried while shorter leaves part around the heads.
    const reeds=k.greaterThanEqual(12).and(k.lessThanEqual(13)).or(k.greaterThanEqual(16).and(k.lessThanEqual(20)))
    const spray=own.add(petal.mul(.382)).fract()
    const fringe=reeds.select(spray.sub(.68),0)
    card.y.mulAssign(fringe.mul(.31).add(1))
    card.xz.mulAssign(fringe.mul(.32).add(1))
    lean.addAssign(fringe.mul(.34))
    let bow=foot.add(lean.mul(position.y))
    if(!from){
     // Look down the crease of a folded blade. Close to the eye leave
     // lanes between stems, without pulling their feet out of the mud.
     const near=reeds.and(flower.not()).select(ramp(1.2,5,range).oneMinus(),0)
     const spine=coords.x.sub(.5).abs().mul(-2).add(1)
     bow=bow.add(near.mul(spine.sub(.5),mix(.09,.21,position.y)))
     card.xz.mulAssign(mix(1,spray.mul(.36).add(.28),near))
     card.y.mulAssign(mix(1,spray.mul(.35).add(.67),near))
    }
    shift.assign(vec2(axis.y.negate(),axis.x).mul(bow))
   })
   // Separate feet all along the drill. Each rank leans with its
   // neighbours, but its ears dip a little earlier or later.
   If(rank,()=>{
    const scatter=fract(own.mul(7.1).add(driftSeed.mul(5.43)))
    const a=cut.select(scatter.mul(3.14),petal.sub(1).mul(.68).add(driftSeed.sub(.5).mul(.33)))
    axis.assign(vec2(cosNode(a),sinNode(a)))
    const width=cut.select(mix(.32,.64,driftSeed),driftSeed.mul(.16).add(.56))
    card.xz.assign(axis.mul(coords.x.sub(.5),width))
    card.y.mulAssign(mix(.9,1.12,driftSeed).mul(cut.select(mix(.74,1.16,own),1)))
    foot.assign(0);lean.assign(0)
    shift.assign(vec2(driftSeed.sub(.5).mul(.35),petal.sub(1).mul(.18).add(driftSeed.sub(.5).mul(.07))))
    If(cut,()=>{
     shift.addAssign(vec2(scatter,own).sub(.5).mul(.27))
     shift.addAssign(vec2(axis.y.negate(),axis.x).mul(position.y,h,scatter.sub(.42),1.18))
    })
   })
   const dx=card.x.mul(side).add(card.z.mul(across)).mul(mix(.16,1,growth)).toVar()
   // Look along a sloping frond from above and it becomes a line. Test
   // against its plane at eye height so those edges fold away too.
   const along=axis.x.mul(side).add(axis.y.mul(across)).toVar()
   const span=length(along).toVar()
   const rise=eye.y.sub(stem.y).add(.058).add(mul(.045,h)).div(maxNode(.05,mul(1.045,h))).toVar()
   const facing=absNode(along.x.mul(away.y).sub(along.y.mul(away.x)).sub(foot.add(lean.mul(rise)).mul(span).mul(span))).div(maxNode(.05,length(away).mul(span))).toVar()
   const fold=mix(1,ramp(.04,.21,facing),ramp(.4,1.2,range).mul(select(cushion.or(cut).or(flower),0,1))).toVar()
   // Viewed along the branch, a flat spray would leave a black line.
   // Fold its width away before the eye reaches that angle.
   If(spray.w.lessThan(0),()=>{
    const cross=along.x.mul(away.y).sub(along.y.mul(away.x)).abs()
    fold.mulAssign(mix(1,ramp(.025,.23,cross.div(maxNode(.01,length(away).mul(span)))),ramp(2,8,range).oneMinus()))
   })
   dx.assign(dx.add(shift.x.mul(side).add(shift.y.mul(across)).mul(growth)).mul(fold))
   // The first axis points uphill on sloping shelves. Keep each
   // frond close to the stone even where its tip trails downhill.
   If(spray.w.lessThan(0),()=>{
    transformed.y.addAssign(dx.dot(side).mul(spray.w.negate()).div(span.max(.01)),.055)
   })
   // Laid out flat, the uphill boughs would lie inside the rock.
   transformed.y.addAssign(length(dx).mul(spreadOut,.3))
   const phase=stem.xz.mul(.53).toVar()
   const wave=gust(stem.xz,breeze).mul(.88).add(.12).toVar()
   const ripple=sinNode(mul(3.21,phase.x).add(phase.y).sub(breeze.mul(3.25))).toVar()
   // What comes up to the chest is walked through, not over: it leans out of the way.
   const tall=ramp(.69,1.2,h).toVar()
   const tip=card.y.mul(growth).mul(ramp(0,.3,fold)).toVar()
   transformed.xz.addAssign(dx.add(tip.mul(tip).mul(h).mul(mul(.152,heading).mul(wave).add(mul(.027,vec2(heading.y,heading.x.negate())).mul(ripple)))))
   const push=tip.mul(sub(1,ramp(.15,.97,range))).mul(sub(1,tall)).toVar()
   If(tall.greaterThan(0),()=>{
    transformed.xz.addAssign(parted(stem.xz,tip.mul(h),eye,walk).mul(tall))
   })
   transformed.xz.addAssign(away.mul(push))
   If(rank,()=>{
    transformed.xz.addAssign(heading.mul(tip,h,wave,driftSeed,.09))
    transformed.y.subAssign(tip.mul(h,wave,wave,.023))
   })
   transformed.xz.addAssign(heading.mul(tip,tip,stood,buried,.53))
   // Looked down on, a plant leans back to show its face.
   const dive=ramp(.42,.9,eye.y.sub(stem.y).div(maxNode(1,length(stem.xyz.sub(eye))))).mul(ramp(6,14,range),flower.select(0,1)).toVar()
   transformed.xz.addAssign(away.div(maxNode(.1,length(away))).mul(tip).mul(h).mul(dive).mul(.95))
   transformed.y.addAssign(tip.mul(h).mul(sub(1,mul(.45,dive))).sub(.058).sub(mul(.267,push)).sub(mul(.045,h).mul(sub(1,card.y))))
   If(laid.greaterThan(0),()=>{
    If(trampled.greaterThan(.01),()=>{lay.assign(heading)})
    transformed.xz.addAssign(lay.div(maxNode(1,length(lay))).mul(tip).mul(tip).mul(stood).mul(laid).mul(.55))
   })
   If(h.lessThanEqual(0).or(growth.lessThanEqual(0)),()=>{
    transformed.assign(vec3(0,-.3,0))
   })
   return local(stem.xyz,transformed)
  })
 })()
 const row=texture(stalks()),plants=texture(map)
 const scan=Fn(()=>{
  const dx=tile.dFdx().toVar(),dy=tile.dFdy().toVar(),texel=vec4(0).toVar()
  If(grain.greaterThan(.5),()=>{texel.assign(row.sample(tile).grad(dx,dy))})
  .Else(()=>{texel.assign(plants.sample(tile).grad(dx,dy))})
  return texel
 })().toVar()
 const colour=()=>{
  const straw=ramp(.78,1.02,scan.r.div(scan.g.max(.001)))
  const leaf=scan.rgb.mul(tint,hashed?mix(vec3(1),vec3(.83,.79,1.08),straw):vec3(1))
  const light=scan.rgb.dot(vec3(.28,.63,.09))
  return mix(leaf,vec3(.69,1,.41).mul(light.mul(1.12).add(.045),tint),rock.mul(.49))
 }
 const cut=()=>Fn(builder=>{
  stipple(seed).greaterThanEqual(keep).discard()
  if(!builder.material.colorWrite)return scan.a
  const d2=positionView.dot(positionView)
  stipple(seed.add(.61)).lessThan(ramp(.2,.64,d2).oneMinus()).discard()
  const size=grain.greaterThan(.5).select(vec2(384,512),vec2(2048,4096))
  const fx=tile.dFdx().mul(size),fy=tile.dFdy().mul(size)
  const x=fx.dot(fx),y=fy.dot(fy),footprint=x.min(y).max(x.max(y).div(64))
  // The outermost texels of a frond meet bare rock. Lose the square
  // edge first, especially where two leaves cross in silhouette.
  const rim=tile.mul(vec2(4,8)).fract().sub(.5).abs()
  const margin=ramp(.415,.497,rim.x.max(rim.y)).mul(rock)
  const a=scan.a.mul(margin.oneMinus(),footprint.max(1).log2().mul(.12).add(1))
  if(!hashed)return a.mul(ramp(12,43,d2.sqrt()).mul(.81).add(1))
  const chance=screenCoordinate.dot(vec2(.06711056,.00583715)).fract().mul(52.9829189).fract()
  const mip=ramp(.4,1.9,x.max(y).max(1).log2().mul(.5))
  return mix(a,scan.a.mul(1.35).add(.33).sub(chance.mul(.95)),mip)
 })()
 // Scattered skylight reaches the shaded leaves above pale granite.
 const finish=({reflectedLight})=>{
  reflectedLight.indirectDiffuse.mulAssign(vec3(1.46,1.18,.72).mul(rock).add(1))
  reflectedLight.directDiffuse.mulAssign(rock.mul(-.44).add(1))
 }
 base.kw={key:hashed?'meadow':'herbs',order:from?6:end>60?4:3,place,colour,cut,finish,bump:({normal})=>mix(normal.mul(faceDirection),vec3(0,1,0),rock.mul(.77)).normalize()}
 snowOn(base,true)
 return base
}

function tuftShape(sides,cards,fold=false){
 const geo=new T.BufferGeometry()
 const edges=fold?[-1,0,1]:[-1,1],stride=edges.length
 const pos=[],norm=[],color=[],uv=[],panel=[],petal=[],indices=[]
 for(let i=0;i<cards;i++){
  const turn=sides===2?i*1.72:i*2.0944,k=i*stride*2,c=cos(turn),s=sin(turn)
  for(const y of [0,1])for(const d of edges){
   const w=.5*d
   pos.push(w*c,y,w*s)
   norm.push(w*c,.91,w*s)
   uv.push(.5+w,y)
   color.push(y?1.12:.074,y?1.03:.092,y?1.09:.078)
   panel.push(c,s,sides===2?0:.06,sides===2?.17:.28);petal.push(i)
  }
  for(let a=k;a<k+stride-1;a++)indices.push(a,a+stride,a+1,a+stride,a+stride+1,a+1)
 }
 for(const [k,a] of [['position',pos],['normal',norm],['color',color],['uv',uv],['panel',panel],['petal',petal]])geo.setAttribute(k,new T.Float32BufferAttribute(a,{uv:2,panel:4,petal:1}[k]||3))
 geo.setIndex(indices)
 return geo
}
function tuftGeometry(stems,sprays,tile,lo,hi,shape){
 const geo=new T.InstancedBufferGeometry()
 geo.index=shape.index
 Object.assign(geo.attributes,shape.attributes)
 geo.setAttribute('stem',new T.InstancedBufferAttribute(new Float32Array(stems),4))
 geo.setAttribute('spray',new T.InstancedBufferAttribute(new Float32Array(sprays),4))
 geo.instanceCount=stems.length/4
 geo.boundingSphere=new T.Sphere(new T.Vector3(tile.x,(lo+hi)*.5,tile.z),Math.hypot(tile.span*.71+2,(hi-lo)*.5+2))
 return geo
}

// Cut the hay short between the village's public buildings. Query the
// sheet once for a page of grass, never once per blade.
function villageLawn(tile){
 const lawns=[],stones=[]
 for(const l of lotsNear(tile.x,tile.z,tile.span*.72+76)){
  if(courtMap[l.id])for(const code of courtMap[l.id]){
   const p=parcel(l,code)
   const path=l.tier===3&&p.kind==='orchard'
   if(!p.paved&&!path||abs(p.x-tile.x)>tile.span*.5+10||abs(p.z-tile.z)>tile.span*.5+10||lotExcluded(p.x,p.z,p.size+2.5))continue
   const dz=path?p.size+1.38:0
   stones.push({x:p.x-dz*l.sinYaw,z:p.z-dz*l.cosYaw,r:p.size+2.44,d:path?1.28:p.size+2.28,s:l.sinYaw,c:l.cosYaw})
  }
  if(l.tier!==1||l.kind!=='chapel'&&l.kind!=='smithy')continue
  const chapel=l.kind==='chapel',d=l.d/2+min(l.set*.42,13)
  lawns.push({x:l.x+sin(l.yaw)*d,z:l.z+cos(l.yaw)*d,r:chapel?26:16})
 }
 if(lawns.length||stones.length)return (x,z)=>{
  for(const p of stones){
   const a=x-p.x,b=z-p.z
   if(abs(a*p.c-b*p.s)<p.r&&abs(a*p.s+b*p.c)<p.d)return -1
  }
  for(const p of lawns)if((x-p.x)**2+(z-p.z)**2<p.r*p.r)return 1
  return 0
 }
}

export function understory(chart,quality,clock,copse,patches){
 // Generate the same native cover before and after a tile is unloaded.
 // Excavation and foundations mask it separately in clearPlants().
 const native=chart.source||chart,country=native.country
 const west=native.ports?.find(p=>p.id==='west')
 const high=quality==='high',low=quality==='low'
 const span=15,reach=high?37:low?25:33
 const count=low?17:high?28:24
 const map=plate('herbs')
 const sides=country&&!low?3:2
 const base=fieldMaterial(patches,map,clock,reach,sides,0,!low,copse)
 // Nothing but moss takes root in the face of a cliff.
 const wall=(x,z,y)=>abs(native.height(x+.6,z)-y)>.72||abs(native.height(x,z+.6)-y)>.72
 const band=high?171:low?96:135
 const shrubs=fieldMaterial(patches,map,clock,band,sides,0,!low,copse)
 // Between the two: fewer and broader tufts of just the same plants, so that a
 // hillside is as green across the bay as it is underfoot.
 const wide=30,out=high?118:low?52:88,rare=low?20:high?31:27,far=fieldMaterial(patches,map,clock,out,2,reach,!low)
 const small=tuftShape(2,2),tuft=sides===2?small:tuftShape(sides,sides),bush=tuftShape(sides,6)
 const reed=tuftShape(sides,sides,true),bank=tuftShape(sides,6,true)
 patches.warm(small,far)
 for(const material of [base,shrubs]){
  patches.warm(tuft,material)
  patches.warm(bush,material)
  patches.warm(reed,material)
  patches.warm(bank,material)
 }
 function* meadow(tile){
  const lawn=villageLawn(tile)
  const stems=[],sprays=[],rnd=streetRandom(seedAt(tile.i,tile.j+91)),step=wide/rare
  if(!country||rows(tile.x,tile.z))return
  let lo=Infinity,hi=-Infinity
  for(let o=0;o<rare*rare;o++){
   if(o%32===0)yield
   const i=o*STRIDE%(rare*rare)
   const x=tile.i*wide+(i%rare+rnd())*step,z=tile.j*wide+(floor(i/rare)+rnd())*step,a=rnd()*6.28318,pick=rnd(),size=rnd(),roll=rnd()
   if(native.fast(x,z)<-2||inBlock(x,z)||lawn?.(x,z)||reserved(native,x,z,0,true))continue
   const y=native.height(x,z);if(y<-1.2||!undergrowth(country,x,z,y,false,pick,size,roll)||wall(x,z,y))continue
   // The broad meadow is seeded independently. Leave flowers to
   // the permanent thickets and the denser belt inside them.
   if(wayside.includes(plant.kind))continue
   stems.push(x,y,z,plant.high*1.12);sprays.push(plant.wide*1.62*cos(a),plant.wide*1.62*sin(a),plant.kind+(plant.fire?64:0),plant.light);lo=min(lo,y);hi=max(hi,y+plant.high)
  }
  if(!stems.length)return
  const geo=tuftGeometry(stems,sprays,tile,lo,hi,small);tile.heights=Float32Array.from({length:geo.instanceCount},(_,i)=>stems[4*i+3])
  const m=new T.Mesh(geo,far);m.name='Meadow across the way';m.receiveShadow=!low;return m
 }
 // A negative fourth component on a shield shrub holds the slope
 // along its first axis. The other plants keep their usual light.
 function foliage(sprays,x,z,a,crop=false){
  const k=plant.kind
  if(plant.shield&&(k===22||k===23||k===24||k===31)){
   const dx=native.height(x+.32,z)-native.height(x-.32,z)
   const dz=native.height(x,z+.32)-native.height(x,z-.32)
   const slope=Math.hypot(dx,dz),width=min(plant.wide,plant.high*3.1)
   const angle=slope<.035?a:Math.atan2(dz,dx)
   sprays.push(width*cos(angle),width*sin(angle),k,-max(.001,min(.89,slope/.64)))
  }else sprays.push(plant.wide*cos(a),plant.wide*sin(a),k+(crop?32:plant.fire?64:0),plant.light)
 }
 // A bog is one unbroken thicket. Plant it closer than the open woods.
 function boggy(tile){
  let n=0
  for(let k=0;k<9;k++){
   const x=(tile.i+(k%3+.5)/3)*tile.span,z=(tile.j+(floor(k/3)+.5)/3)*tile.span,seen=country?.woodsAt?.(x,z)
   if(seen&&coverAt(seen,x,z)===grounds.leatherleaf)n++
  }
  return n>2
 }
 function* thickets(tile){
  const lawn=villageLawn(tile)
  const stems=[],sprays=[]
  const rnd=streetRandom(seedAt(tile.i,tile.j+17))
  // Standing corn needs a closer stand than bushes do.
  const field_=country?.mix(tile.x,tile.z)[5]>.4,n=field_?low?26:38:boggy(tile)?low?24:32:22,step=tile.span/n
  let lo=Infinity,hi=-Infinity
  for(let o=0;o<n*n;o++){
   if(o%32===0)yield
   const i=o*STRIDE%(n*n)
   const x=tile.i*tile.span+(i%n+rnd())*step
   const z=tile.j*tile.span+(floor(i/n)+rnd())*step
   if(native.fast(x,z)<-3.4||inBlock(x,z)||lawn?.(x,z))continue
   if(country){
    const y=native.height(x,z),a=rnd()*6.28318,pick=rnd(),size=rnd(),roll=rnd()
    if(y<-1.4||!undergrowth(country,x,z,y,true,pick,size,roll)||reserved(native,x,z,0,true)||wall(x,z,y))continue
    const crop=plant.kind===26||plant.kind===27||plant.kind===2&&field_
    if(field_&&!crop&&rnd()>.36)continue
    stems.push(x,y,z,plant.high)
    foliage(sprays,x,z,a,crop)
    lo=min(lo,y);hi=max(hi,y+plant.high)
    continue
   }
   const moisture=field(x*.129-z*.084,z*.119+x*.058)
   const growth=field(x*.063-11,z*.071)
   if(moisture<.31&&growth<.58)continue
   const y=native.height(x,z)
   if(y<-.46||reserved(native,x,z,0,true))continue
   const a=rnd()*6.28318,pick=rnd(),size=rnd()
   let k,h,w
   if(y<.52){
    if(moisture<.42)continue
    k=size<.21?13:12
    w=1.54+1.22*pick
    h=(.82+size*.61)*(.67+.68*moisture)
   }else{
    if(pick>.17+smoothstep(growth,.35,.9)*.64)continue
    k=moisture<.28?pick<.32?14:15:moisture>.81?10:growth>.63?8:9
    h=k>=14?1.43+size*2.05:.46+1.25*size
    w=k>=14?h*.92:.97+size*1.15
   }
   stems.push(x,y,z,h)
   sprays.push(w*cos(a),sin(a)*w,k,.55+growth*.39)
   lo=min(lo,y);hi=max(hi,y+h)
  }
  if(!stems.length)return
  // Keep the timber and the roots. There is room for young growth
  // under the wrecked canoes but scarcely a knee's height.
  if(nearCarry(tile.x,tile.z,tile.span)){
   for(let j=0;j<stems.length;j+=4){
    const k=sprays[j+2]
    if((k===14||k===15)&&wornBank(stems[j],stems[j+2])){
     const scale=min(1,.53/stems[j+3])
     stems[j+3]*=scale;sprays[j]*=scale;sprays[j+1]*=scale
    }
   }
  }
  // Keep the hauling strips open in winter. The low spruces are
  // undergrowth, so replant them without changing the timber survey.
  for(const [x,z] of hauling)if(abs(tile.x-x)<tile.span+5&&abs(tile.z-z)<tile.span+7){
   for(let j=0;j<stems.length;j+=4){
    const k=sprays[j+2]%32,side=stems[j]-x
    if(k!==14&&k!==15||abs(side)>3||abs(stems[j+2]-z)>6)continue
    const u=stems[j]+Math.sign(side||1)*3.65,v=stems[j+2]
    if(reserved(native,u,v,0,true))continue
    const h=native.height(u,v)
    stems[j]=u;stems[j+1]=h
    lo=min(lo,h);hi=max(hi,h+stems[j+3])
   }
  }
  // Two young conifers at Still Water's eastern stair. Replant on
  // their own side of the walk, retaining their age, turn and seed.
  // Only the decorative saplings move. The timber survey stays put.
  if(west&&abs(tile.x-west.landX)<140&&abs(tile.z-west.landZ)<140){
   const d=district(native,west),gate=d.decks.find(p=>p.type==='trail'&&p.x>0)
   if(gate)for(let j=0;j<stems.length;j+=4){
    const k=sprays[j+2]%32
    if(k!==14&&k!==15)continue
    const {x,z}=d.local(stems[j],stems[j+2]),side=x-gate.x
    if(z>gate.back||z<gate.back-6||abs(side)>gate.w/2+.45)continue
    const q=d.world(gate.x+Math.sign(side||1)*(gate.w/2+2.46),z+.18)
    if(reserved(native,q.x,q.z,0,true))continue
    const y=native.height(q.x,q.z)
    stems[j]=q.x;stems[j+1]=y;stems[j+2]=q.z
    lo=min(lo,y);hi=max(hi,y+stems[j+3])
   }
  }
  return patch(tile,stems,sprays,lo,hi,shrubs)
 }
 function patch(tile,stems,sprays,lo,hi,material){
  // Only a tile with heath on it pays for the extra petals.
  let heath=false,wet=false
  for(let i=2;i<sprays.length&&!(heath&&wet);i+=4){
   const k=sprays[i]%32
   heath||=k>20&&k<25||k===10
   wet||=k>=12&&k<=13||k>=16&&k<=20
  }
  const shape=wet?heath?bank:reed:heath?bush:tuft
  const geo=tuftGeometry(stems,sprays,tile,lo,hi,shape)
  tile.heights=Float32Array.from({length:geo.instanceCount},(_,i)=>stems[4*i+3])
  const m=new T.Mesh(geo,material)
  m.name='Bracken, meadow and marsh'
  m.receiveShadow=!low
  return m
 }
 // Nothing loose stays on a rock face.
 const sheer=(x,y,z)=>abs(native.height(x+.45,z)-y)+abs(native.height(x,z+.45)-y)>.5
 const rows=(x,z)=>country&&country.mix(x,z)[5]>.5
 function* seed(tile){
  const lawn=tile.lawn=villageLawn(tile)
  const stems=[],sprays=[],stones=[],leaves=[],pads=[],wash=[],shingle=[],flags=[]
  const rnd=streetRandom(seedAt(tile.i,tile.j))
  let lo=Infinity,hi=-Infinity
  const step=span/count
  const tileStand=country?standAt(country,tile.x,tile.z,native.height(tile.x,tile.z)):null
  const leafCut=tileStand?.strength>.35?(tileStand.kind==='sugar_bush'||tileStand.kind==='birch_hill'?.16:tileStand.kind==='hemlock_dark'||tileStand.kind==='burn'?.88:.45):.45
  // Dense but discontinuous. Groups of the same species follow boggy
  // hollows and dry openings across tile boundaries in world coordinates.
  for(let o=0;o<count*count;o++){
   if(o%32===0)yield
   const i=o*STRIDE%(count*count)
   let x=tile.i*span+(i%count+rnd())*step
   let z=tile.j*span+(floor(i/count)+rnd())*step
   const farm=rows(tile.x,tile.z)?lotAt(x,z):null
   if(farm){
    // Drilled in rows, as the shader ploughs them.
    if(farm.crop<2&&country.nearWater(x,z)>2.6){
     x+=(tile.i*span+(i%count+.5)*step-x)*.68
     z+=(tile.j*span+(floor(i/count)+.5)*step-z)*.68
    }
   }
   if(native.fast(x,z)<-4||reserved(native,x,z,0,true))continue
   const y=native.height(x,z)
   if(country){
    if(y<-1.4)continue
    const a=rnd()*6.28318,pick=rnd(),scale=rnd(),roll=rnd(),m=country.mix(x,z),pool=country.still(x,z),dry=y-(pool??0)
    // Trodden ground and short grass in town. Keep the beds and fruit
    // trees laid out by each household, with no wild scrub over them.
    const cover=lawn?.(x,z)
    if(cover<0)continue
    const tier=dry>.2&&(inBlock(x,z)||cover)
    if(tier){
     if(pick<(tier===3?.14:.37)){
      const h=.09+.14*scale
      stems.push(x,y,z,h)
      sprays.push(.35*cos(a),.35*sin(a),0,.65+.2*roll)
      lo=min(lo,y);hi=max(hi,y+h)
     }
     continue
    }
    const grown=undergrowth(country,x,z,y,false,pick,rnd(),roll),shield=plant.shield
    const strand=!shield&&pool===null&&dry<.62&&dry>-.38
    const ridge=strand?field(x*.22,z*.22):0
    const stony=m[0]*.08+m[8]*.16+m[9]*.05+m[2]*.03+m[7]*.05+
     (strand?(.13+.82*ridge)*(1-.77*m[1]-.67*m[3]-.84*m[4]-.43*m[9]):
      pool!==null&&dry<.5&&dry>-.25?.34*(1-m[1]-m[3]-m[4]-m[9]*.8):0)
    if(pool!==null&&dry>-.64&&dry<0&&country.waterAt(x,z)?.half){
     // Glacial rubble across the bed. A few stones reach through the
     // surface, most are visible only through the moving water.
     const s=.057+.219*pick**2+(scale>.93?.19:0)
     shingle.push(x,y,z,a,s,pool)
    }else if(shield&&dry>-.17&&dry<.43&&pool===null){
     // Shingle catches against the roots below the landing. Leave
     // open runs of wave-polished granite between these little fans.
     const bank=1-country.wild(x,z)
     if(bank>0&&scale<bank*landingSoil(x,z)*.87&&!sheer(x,y,z))stones.push(x,y,z,a,.083+.56*pick**2)
    }else if(!shield&&scale<stony&&(pool===null||dry>-.25)&&!sheer(x,y,z))stones.push(x,y,z,a,.028+(.28+.29*ridge)*pick**3)
    if(pool===null&&y>1.1&&pick+scale<.98){
     // The flags lie where they broke, in drifts below the ledges.
     const crumble=field(x*.17+51,z*.21-8),bed=crumble>.6&&country.woodsAt?.(x,z)
     if(bed&&coverAt(bed,x,z)===grounds.rock&&scale<.3+2.4*(crumble-.6)){
      const s=.2+.95*pick**1.7,u=(native.height(x+.4,z)-native.height(x-.4,z))/.8,v=(native.height(x,z+.4)-native.height(x,z-.4))/.8
      if(u*u+v*v<.7)flags.push(x,y,z,a,s,u,v)
     }
    }
    if(dry<-.045&&dry>-.79&&scale<.42)wash.push(x,pool??0,z,a)
    if(plant.pad)pads.push(x,pool??0,z,a,plant.pad)
    if(!shield&&dry>.1&&pick>leafCut&&m[0]+m[2]+m[7]*.5>roll&&!sheer(x,y,z))leaves.push(x,y,z,a)
    if(!grown||wall(x,z,y))continue
    const angle=plant.kind===26&&farm?(farm.across?Math.PI/2:0)+.14*sin(a):a
    stems.push(x,y,z,plant.high);foliage(sprays,x,z,angle)
    lo=min(lo,y);hi=max(hi,y+plant.high)
    continue
   }
   if(y<-.52)continue
   const patch=field(x*.49,z*.47)
   const damp=field(x*.129-z*.084,z*.119+x*.058)
   const sun=field(x*.045+27,z*.068)
   const a=rnd()*6.28318,pick=rnd(),scale=rnd()
   let k,h,w,light
   if(y<.56){
    if(scale<.58)stones.push(x,y,z,a,.026+.31*pick**3)
    const depth=(.54-y)
    const colony=damp*.6+patch*.4+min(.22,max(0,.51-abs(.41-depth))*.32)
    if(colony<.54||depth>.76&&damp<.68)continue
    k=pick<.14?13:12
    h=(1.12+scale*.79)*(k===12?.81:1)*(.73+.37*damp)
    w=.64+.84*scale
    light=.69+.47*patch
   }else{
    if(scale<.079||y<1.45&&scale<.35)stones.push(x,y,z,a,.029+.26*pick**3)
    const density=.68*patch+.32*damp
    if(pick>.41+patch*.36)leaves.push(x,y,z,a)
    if(density<.22||pick>.91+min(0,(density-.49)*1.6))continue
    const tint=field(x*.089+23,z*.14-16)
    if(pick<.036+.18*smoothstep(density,.61,.87)){
     k=scale<.17?14:tint<.48?9:tint<.69?8:tint<.83?10:11
     w=.64+scale*.63
     h=k===14?.79+1.07*rnd():w*(.47+.35*rnd())
     if(k===14)w=h*.94
    }else if(pick<.21&&damp>.4){
     k=sun>.77?5:4
     w=.61+.47*scale
     h=.73*w
    }else if(pick<.31&&tint>.61){
     k=sun<.53?7:6
     w=.32+.18*scale
     h=(.42+.31*scale)*(k===6?1.16:1)
    }else{
     k=sun>.69?(pick<.34?2:1):tint<.41?3:0
     w=.9+.57*scale
     h=(.17+.34*scale+.17*patch)*(.64+density*.59)*(k===2?1.35:1)
    }
    light=(.52+.39*tint+.33*patch)*(.86+.21*sun)
   }
   stems.push(x,y,z,h);sprays.push(w*cos(a),w*sin(a),k,light)
   lo=min(lo,y);hi=max(hi,y+h)
  }
  tile.shingle=shingle
  tile.stones=stones
  tile.flags=flags
  tile.leaves=leaves
  tile.pads=pads
  tile.wash=wash
  if(!stems.length)return
  return patch(tile,stems,sprays,lo,hi,base)
 }
 return {span,reach,seed,thickets,band,meadow,wide,out,shrubRange:shrubs.range,meadowRange:far.range}
}

// Minute geometry visible looking down through the grass. The same stone
// strata continue across the waterline into the banks and offshore skerries.
// Water lilies: five or six round leaves with a notch, floating flat, and on
// some of them a white flower.
function veins(){
 const rnd=streetRandom(915)
 return paint(128,128,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,128,128)
  for(let i=0;i<13;i++){
   const a=i*tau/13,x=cos(a),z=sin(a)
   stroke(c,'#54644958',1.25,64,64,64+x*55,64+z*55)
   for(let k=0;k<7;k++){
    const r=6+k*6+rnd()*3,d=(k%2?1:-1)*r*.23
    stroke(c,'#39492a38',.85,64+x*r,64+z*r,64+x*(r+10)-z*d,64+z*(r+10)+x*d)
   }
  }
  c.fillStyle='#5c553737'
  for(let i=0;i<170;i++)c.fillRect(rnd()*128,rnd()*128,1+rnd()*2,1.5)
 })
}
function lilies(bloom){
 const g=new T.BufferGeometry(),position=[],color=[],coords=[],index=[]
 const rnd=streetRandom(bloom?90210:451)
 for(let k=0;k<6;k++){
  // New pads open close to the flower. Older ones spread further,
  // with a curled lip and a deep notch where the stalk joins.
  const a=k*2.399+rnd(),r=k?.14+.097*k:.02,x=cos(a)*r,z=sin(a)*r,s=.071+.015*k+.047*rnd(),turn=a+Math.PI+(rnd()-.5)*2,at=position.length/3
  const c=k&&k<3?[.132,.094,.046]:[.052+.065*rnd(),.101+.079*rnd(),.039+.018*rnd()]
  position.push(x,.009+.001*k,z);coords.push(.5,.5);color.push(c[0]*.73,c[1]*.72,c[2]*.76)
  for(let j=0;j<=17;j++){
   const b=turn+.21+j/17*5.86,u=cos(b),v=sin(b),light=1+.19*cos(3*b)+.08*sin(8*b)
   const width=s*(1-.16*cos(b-turn)+.044*sin(b*5)-.23*(j===0||j===17))
   position.push(x+u*width,.016+.001*k+.008*sin(3*b)+.014*max(0,cos(b-turn)),z+v*width)
   coords.push(.5+u*.47,.5+v*.47)
   color.push(c[0]*light,c[1]*light,c[2]*light)
   if(j)index.push(at,at+j+1,at+j)
  }
 }
 if(bloom)for(let ring=0;ring<2;ring++)for(let k=0;k<8;k++){
  const a=(k+ring*.5)*.7854,at=position.length/3,l=.075-.02*ring,h=.05+.035*ring
  for(const [d,w,y] of [[.008,0,.03],[l*.6,.021,.03+h*.55],[l*.6,-.021,.03+h*.55],[l,0,.03+h]]){
   coords.push(.025,.025)
   position.push(.03+cos(a)*d-sin(a)*w,y,-.02+sin(a)*d+cos(a)*w);color.push(.86,.84-.06*ring,d<.01?.08:.78-.12*ring)
  }
  index.push(at,at+1,at+2,at+1,at+3,at+2)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

// Only the big lake has swell. Read the same moving wave field as
// the water under each pad, including the previous pose for motion.
function padSurface(water,clock,quality){
 const mat=new T.MeshLambertMaterial({map:veins(),vertexColors:true,side:T.DoubleSide})
 const long=swell(water),short=windWaves(water),pair=frames(clock.time)
 const {train,coast,detailWindow,calm}=inputs(water,'train coast detailWindow calm')
 mat.kw={key:'water lilies',place:({matrix,position})=>Fn(()=>{
  const at=matrix.mul(vec4(position,1)),p=at.xz.sub(cameraPosition.xz),r=p.length()
  const uv=p.mul(detailWindow.z).add(detailWindow.xy)
  const shore=coast.sample(uv).level(0).g.mul(255).sub(84).mul(detailWindow.w)
  const scale=matrix.element(1).y.max(.001)
  const river=ramp(.48,.81,calm)
  return moving(clock.time,time=>{
   const y=float(0).toVar()
   If(matrix.element(3).y.lessThan(.01),()=>{
    const w=long(train,p,r,shore,pair.x.sub(time).clamp(0,.1),at.z)
    if(quality!=='low')short.displace(p,r,w,river)
    y.assign(w.h.mul(river.oneMinus()).div(scale))
   })
   return position.add(vec3(0,y,0))
  })
 })()}
 return mat
}

// Frost lifts the skin of the bare granite off in flags and lets them lie.
// Broken edges are sharp, and the worn face stays uppermost.
function flag(seed){
 const rnd=streetRandom(seed),n=6,rim=[],pos=[],color=[]
 for(let i=0;i<n;i++){const a=(i+.62*rnd())/n*tau,r=.3+.28*rnd();rim.push([cos(a)*r*1.25,sin(a)*r])}
 const face=(a,b,c,k)=>{for(const p of [a,b,c]){pos.push(...p);color.push(k,k*.97,k*.95)}}
 const at=(i,y,k)=>[rim[i%n][0]*k,y,rim[i%n][1]*k]
 for(let i=0;i<n;i++){
  face([0,.52,0],at(i+1,.5,.94),at(i,.5,.94),1.06)
  face(at(i,.5,.94),at(i+1,.5,.94),at(i+1,.36,1),1.2);face(at(i,.5,.94),at(i+1,.36,1),at(i,.36,1),1.2)
  face(at(i,.36,1),at(i+1,.36,1),at(i+1,-.6,.93),.8);face(at(i,.36,1),at(i+1,-.6,.93),at(i,-.6,.93),.8)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.computeVertexNormals();g.computeBoundingSphere()
 return g
}

export function chips(stage,chart,quality,stone,clock,water){
 const {group,begin,end}=stage.pool()
 const tuft=lowGrowth(group,clock,quality,chart)
 const ashore=wrack(group,chart)
 const riffles=water?.riffles?.value
 const gravel=group('Shale and shingle',weathered(711,false,1),stone,870)
 const beach=group('Lake pebbles',weathered(712,false,1),graniteMasonry({coursed:false,vertexColors:true}),870)
 const granite=graniteMasonry({coursed:false,vertexColors:true}),flags=quality==='low'?null:[3,8].map((n,i)=>group('Broken granite '+(i+1),flag(n),granite,420))
 const litterMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const fallen=group('Fallen leaves',litter(),litterMat,1300)
 const surface=chart.country||chart.source?.country?padSurface(water,clock,quality):null
 const floating=surface&&[false,true].map(bloom=>group('Water lilies',lilies(bloom),surface,bloom?360:1040))
 // The same curled leaf rides the wave field of the lily pads.
 const maple=litter()
 const coords=maple.attributes.position
 const uv=[]
 for(let i=0;i<coords.count;i++)uv.push(.5+.69*coords.getX(i),.5+.69*coords.getZ(i))
 maple.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const afloat=surface&&group('Floating leaves',maple,surface,480)
 const temp=new T.Object3D()
 const near=quality==='high'?15:quality==='low'?9:12,lawn=clock.grassRange.value.z
 const flagReach=quality==='high'?34:24,skyward=new T.Vector3(0,1,0),eastward=new T.Vector3(1,0,0),turned=new T.Quaternion(),tipped=new T.Quaternion()
 let px=Infinity,pz=Infinity,rev=-1
 return function detail(x,z,floor,excluded,revision){
  if((px-x)**2+(pz-z)**2<1.44&&rev===floor.revision+revision+weathering.revision)return
  px=x;pz=z;rev=floor.revision+revision+weathering.revision
  begin()
  let far=0
  if(riffles)for(const q of riffles)q.w=0
  for(const t of floor.cache.values()){
   if(flags&&t.flags?.length&&abs(t.x-x)<flagReach+t.span*.5&&abs(t.z-z)<flagReach+t.span*.5)for(let i=0;i<t.flags.length;i+=7){
    const X=t.flags[i],Y=t.flags[i+1],Z=t.flags[i+2],a=t.flags[i+3],s=t.flags[i+4],d=(X-x)**2+(Z-z)**2
    if(d>flagReach**2||excluded({x:X,z:Z})||chart.map?.has(square(X,Z))&&abs(chart.height(X,Z)-Y)>.045)continue
    // Frost flags stay on bare ledges, away from the cart verge and
    // fields which the household has cleared by hand.
    if(t.lawn?.(X,Z)<0||track(X,Z,2+s)||lotCleared(X,Z,s)||inCroft(chart,X,Z,s,true))continue
    const k=1-smoothstep(d,(flagReach*.7)**2,flagReach**2),h=min(.2,.05+.085*s)*(.6+.6*abs(sin(a*5)))
    temp.position.set(X,Y+h*.3-s*(1-k)*.4,Z)
    temp.up.set(-t.flags[i+5],1,-t.flags[i+6]).normalize()
    temp.quaternion.setFromUnitVectors(skyward,temp.up).multiply(turned.setFromAxisAngle(skyward,a)).multiply(tipped.setFromAxisAngle(eastward,(.13+.12*(a*3.1%1))*sin(a*3)))
    temp.scale.set(s,h,s*(.72+.3*cos(a*2)))
    temp.updateMatrix()
    const pink=.5+.5*sin(a*3.7),light=.4+.26*abs(cos(a*7))
    flags[i/7&1](temp.matrix,light*(.92+.42*pink),light*(.86-.06*pink),light*(.84-.14*pink))
   }
   const limit=t.pads?.length?27:22
   if(!t.stones||abs(t.x-x)>limit+t.span*.5||abs(t.z-z)>limit+t.span*.5)continue
   for(let i=0;i<t.shingle.length;i+=6){
    const X=t.shingle[i],Y=t.shingle[i+1],Z=t.shingle[i+2],a=t.shingle[i+3],s=t.shingle[i+4],level=t.shingle[i+5]
    const d=(X-x)**2+(Z-z)**2
    if(d>near*near||excluded({x:X,z:Z}))continue
    const h=s*(.41+.38*abs(cos(2*a))),y=Y+.21*h-s*smoothstep(d,(near*.74)**2,near*near)
    temp.position.set(X,y,Z)
    temp.rotation.set(.16*sin(a),a,.32*cos(a))
    temp.scale.set(s,h,s*.81)
    temp.updateMatrix()
    gravel(temp.matrix,.43+.2*sin(a*3))
    // Only stones within a hand of the surface split the current.
    if(!riffles||y+h<level-.076||d>112||riffles[far].w&&d>=riffles[far].z)continue
    riffles[far].set(X,Z,d,s)
    for(let j=0;j<riffles.length;j++){
     if(!riffles[j].w){far=j;break}
     if(riffles[j].z>riffles[far].z)far=j
    }
   }
   for(let i=0;i<t.stones.length;i+=5){
    const X=t.stones[i],y=t.stones[i+1],Z=t.stones[i+2],a=t.stones[i+3],s=t.stones[i+4]
    const d=(X-x)**2+(Z-z)**2
    // The bigger a stone, the further off it is seen.
    const last=near*(.42+.58*max(a*7.1%1,min(1,s*3.6)))
    if(d>near*near&&a<driftAngle||excluded({x:X,z:Z})||chart.map?.has(square(X,Z))&&abs(chart.height(X,Z)-y)>.045)continue
    ashore(t,i,X,y,Z,a,d,excluded)
    if(d>last*last)continue
    const f=1-smoothstep(d,(last*.74)**2,last*last)
    temp.position.set(X,y-s*(1-f),Z)
    temp.rotation.set(.16*sin(a),a,.32*cos(a))
    temp.scale.set(s,s*(.34+.35*abs(cos(2*a))),s*.81)
    temp.updateMatrix()
    if(y<.7){
     // A scatter of dark gneiss, grey granite and pink feldspar.
     const light=.18+.29*abs(cos(a*7)),pink=sin(a*3)
     beach(temp.matrix,light*(1+.21*pink),light*.91,light*(.88-.14*pink))
    }else gravel(temp.matrix,.82+.51*sin(a*3))
   }
   if(floating&&weathering.bare<.5&&weathering.snow<.1)for(let i=0;i<(t.pads?.length??0);i+=5){
    const X=t.pads[i],Z=t.pads[i+2],a=t.pads[i+3],d=(X-x)**2+(Z-z)**2
    if(d>27*27||excluded({x:X,z:Z}))continue
    temp.position.set(X,t.pads[i+1]+.004,Z);temp.rotation.set(0,a,0)
    temp.scale.setScalar(t.pads[i+4]*(1-smoothstep(d,20*20,27*27)));temp.updateMatrix()
    const light=.86+.18*cos(a*3)
    floating[a>5?1:0](temp.matrix,light)
   }
   if(afloat&&weathering.leaves>.07)for(let i=0;i<(t.wash?.length??0);i+=4){
    const X=t.wash[i],Z=t.wash[i+2],a=t.wash[i+3],d=(X-x)**2+(Z-z)**2
    if(d>144||excluded({x:X,z:Z}))continue
    const s=(.058+.07*abs(cos(a)))*smoothstep(weathering.leaves,.07,.64)*(1-smoothstep(d,81,144))
    temp.position.set(X,t.wash[i+1]+.007,Z);temp.rotation.set(0,a,0)
    temp.scale.set(s,s,s*1.15);temp.updateMatrix()
    afloat(temp.matrix,...mapleLitter(weathering,.5+.5*sin(a*6),.55+.22*cos(3*a)))
   }
   const near2=max(8,lawn)+t.span*.5
   if(abs(t.x-x)>near2||abs(t.z-z)>near2)continue
   for(let i=0;i<t.leaves.length;i+=4){
    const X=t.leaves[i],y=t.leaves[i+1],Z=t.leaves[i+2],angle=t.leaves[i+3]
    const d=(X-x)**2+(Z-z)**2
    if(d>64||excluded({x:X,z:Z})||chart.map?.has(square(X,Z))&&abs(chart.height(X,Z)-y)>.036)continue
    const s=(.061+.086*abs(cos(angle)))*(1-smoothstep(d,(3+3.4*(angle*5.3%1))**2,(5+3*(angle*5.3%1))**2))
    temp.position.set(X,y+.008+.014*weathering.leaves,Z)
    temp.rotation.set(sin(angle*3)*.092,angle,cos(angle*3)*.081)
    temp.scale.set(s,s,s*1.32).multiplyScalar(1+.09*weathering.leaves)
    temp.updateMatrix()
    const light=.24+.17*sin(angle*2)+.21*weathering.leaves
    if(weathering.snow<.45)fallen(temp.matrix,...mapleLitter(weathering,.5+.5*sin(angle*5),light))
   }
   if(!t.mesh)continue
   const {stem:a,spray}=t.mesh.geometry.attributes
   for(let i=0;i<a.count;i++){
    const X=a.getX(i),y=a.getY(i),Z=a.getZ(i)
    const d=(X-x)**2+(Z-z)**2
    if(d>lawn*lawn||a.getW(i)===0)continue
    const angle=sin(X*1.81+Z*2.65)*9
    tuft(X,y,Z,a.getW(i),d,spray.getZ(i),angle,excluded)
   }
  }
  grassByPath(x,z,lawn,tuft,excluded)
  end()
 }
}
