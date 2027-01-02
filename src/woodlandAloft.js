import {isCurtain} from './streamQueue.js'
import {cards} from './woodlandCards.js'
import {exposure,meadow} from './seasonView.js'
import * as T from 'three/webgpu'
import {Fn,If,Loop,attribute,uniformArray,uniform,varyingProperty,positionPrevious,positionGeometry,positionView,positionWorld,cameraPosition,cameraViewMatrix,vec2,vec3,vec4,float,int,mix,smoothstep,step,texture} from 'three/tsl'
import {spread,shoreLeaders,treeDye,distantDye,winterDye,treeTone,greenForm,fill,sunlight} from './woodlandColour.js'
import {groveCell,pineCover,spacing} from '../shared/grove.js'
import {crownAngles,crownWidth,crownWidth as widthOf,crownMid,crownLean} from './crowns.js'
import {plate,grassDye} from './foliage.js'
import {stipple,live} from './webgpu/land.js'
import {sunDir,day,cloudShade,haze,cloudAt} from './webgpu/lightField.js'
import {seedAt,reserved,inBlock} from '../shared/grove.js'
import {streetRandom} from '../shared/streets.js'
import {undergrowth,plant as sprig,herbNames} from './undergrowth.js'

// The forest as a balloonist sees it. A picture taken from the bank lies when
// it is looked down on, so from a height every tree is drawn from pictures
// taken at that angle, with the way each leaf faces beside them. The sun is
// worked out per leaf, and each crown lays its own shadow on the ground.
// How bright each kind came out in its pictures, so that one can be dyed as another.
const paleness=[.047,.146,.142,.03,.1,.255,.073,.039,.15,.247,.163,.068,.067,.085,.109,.135]
const pales=uniformArray(paleness),widths=uniformArray(crownWidth),leans=uniformArray(crownLean)
const looks=uniformArray(crownAngles.map(a=>a*Math.PI/180))

// A fan of grass seen over the shoulders of the nearby blades.
function fan(p,n,count){
 const alpha=float(0).toVar(),f=p.x.fwidth()
 Loop(count,({i})=>{
  const r=vec4(91.7,47.3,73.1,29.9).mul(n).add(vec4(12.99,78.23,37.72,51.41).mul(float(i))).sin().mul(4375.85).fract()
  const t=p.y.div(r.z.mul(.5).add(.5)),x=r.x.add(float(i)).div(count).mul(1.1).sub(.55),lean=x.mul(.8).add(r.y.sub(.5).mul(.7))
  const w=t.pow2().oneMinus().mul(.075).add(.012).max(f.mul(.9))
  const edge=p.x.sub(x.mul(.55),lean.mul(t,t)).abs()
  alpha.assign(alpha.max(t.greaterThan(1).select(0,smoothstep(w.mul(.55),w.mul(1.15),edge).oneMinus())))
 })
 return alpha
}

function picture(air,light,shadow,count,cast,patches){
 const Material=cast?T.MeshBasicNodeMaterial:T.MeshBasicMaterial
 const m=new Material({side:T.DoubleSide,fog:false})
 m.name=(cast?'Shadows of crowns':'Crowns from above')+(count?' • scrub':'')
 if(cast)Object.assign(m,{depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,
  blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
 const aloft=uniform(air.value),sun=uniform(light.value),shade=uniform(shadow.value),frost=uniform(exposure().value)
 const sheet=plate('crowns.c'),faces=plate('crowns.n'),dry=live(meadow)
 const crown=varyingProperty('vec3'),between=varyingProperty('float'),coverage=varyingProperty('float'),seed=varyingProperty('float')
 const across=varyingProperty('vec3'),up=varyingProperty('vec3'),toward=varyingProperty('vec3')
 const tint=varyingProperty('vec3'),high=varyingProperty('float'),tuft=varyingProperty('vec3')
 const place=args=>Fn(builder=>{
  const {stem:stand,spray,local}=patches.read(args)
  const pair=p=>vec4(p.x.div(256).floor(),p.x.mod(256),p.y.div(256).floor(),p.y.mod(256)).div(255)
  const kind=pair(spray.xy),dye=pair(spray.zw)
  const id=kind.x.mul(255).add(.5).floor(),form=id.mod(16),idx=int(form)
  const meadowGrass=id.greaterThanEqual(64),blades=step(31.5,id.mod(64)),herb=step(15.5,id.mod(32))
  const width=widths.element(idx).mul(count?dye.w.mul(2.5):spray.z),s=stand.w,turn=kind.y.mul(6.2831853)
  const delta=stand.xyz.sub(cameraPosition).toVar()
  // The three leaders share a foot. Splay their tops only, so a
  // tree on a high shelf cannot leave stray trunks over open water.
  if(!count){
   const radius=spray.w.mul(positionGeometry.y.add(1),.79)
   delta.addAssign(vec3(turn.cos(),0,turn.sin()).mul(radius))
  }
  if(!cast){
   const lean=leans.element(idx).mul(.53)
   delta.addAssign(vec3(turn.cos().mul(lean),crownMid,turn.sin().negate().mul(lean)).mul(s))
   toward.assign(delta.normalize().negate())
   across.assign(vec3(delta.z.negate().add(.0001),0,delta.x).normalize())
   up.assign(toward.cross(across))
  }
  const range=delta.xz.length(),a=cast?sun.y.clamp().asin().max(.27):toward.y.clamp().asin()
  const f=a.sub(looks.element(0)).div(looks.element(1).sub(looks.element(0))).clamp(0,2.999),i=f.floor()
  const tall=b=>b.cos().mul(8.45).add(width.mul(b.sin(),.98))
  const heights=vec2(tall(looks.element(int(i))),tall(looks.element(int(i.add(1)))))
  const h=heights.x.max(heights.y),q=positionGeometry.xy,side=step(.5,kind.w.mul(7).fract())
  const u=(count?form:greenForm(form)).add(.5,q.x.mul(.494)).mul(.0625)
  const v=vec2(i,i.add(1)).add(side.mul(4),.5,q.y.mul(h).div(heights).clamp(-1,1).mul(.494)).mul(.125)
  crown.assign(vec3(u,v))
  between.assign(smoothstep(.22,.78,f.sub(i)))
  if(cast){
   const away=sun.xz.add(vec2(.0001,0)).normalize().negate()
   const d=away.mul(float(crownMid).div(a.tan()).add(q.y.mul(h).div(a.sin()))).add(vec2(away.y.negate(),away.x).mul(q.x,width)).mul(s)
   const world=delta.add(vec3(d.x,.12,d.y))
   coverage.assign(count?smoothstep(aloft.y.mul(.5),aloft.y.mul(.8),range).oneMinus()
    .mul(smoothstep(aloft.z.mul(.5),aloft.z.mul(.9),world.length()),herb.mul(.4).oneMinus(),blades.mul(.55).oneMinus()):
    aloft.x.mul(smoothstep(560,900,range).oneMinus()))
   // Bring the shadow forward over a hummock without changing its projection.
   const depth=cameraViewMatrix.mul(vec4(world,0)).z.negate()
   const scale=depth.greaterThan(1).select(float(3).div(depth).min(.2).oneMinus(),1)
   return local(s.lessThanEqual(0).or(coverage.lessThanEqual(0)).select(stand.xyz,world.mul(scale).add(cameraPosition)))
  }
  seed.assign(stand.xz.dot(vec2(.5271,.3263)).fract())
  const world=delta.add(across.mul(q.x,width).add(up.mul(q.y,h)).mul(s)).toVar()
  high.assign(q.y.mul(h,a.cos()).add(crownMid).div(15.9))
  if(count){
   const from=aloft.z.mul(mix(1,.56,herb)),to=aloft.y.mul(mix(1,.6,herb))
   coverage.assign(smoothstep(to.mul(.8),to,range.add(seed.sub(.5).mul(.4,to))).oneMinus()
    .mul(smoothstep(from.mul(.7),from.mul(.95),delta.length().add(seed.sub(.5).mul(.1,from)))))
   tint.assign(dye.rgb.mul(kind.z,1.6).div(pales.element(idx)))
   tuft.assign(vec3(q.x,q.y.mul(.5).add(.5),-1))
   If(blades.greaterThan(.5),()=>{
    const w=width.mul(s,1.1),lift=s.mul(9.8,a.cos()).add(w.mul(1.5,a.sin()))
    world.assign(stand.xyz.sub(cameraPosition).add(vec3(0,s.mul(5.6).sub(.04),0),across.mul(q.x,w),up.mul(tuft.y.mul(lift).sub(w.mul(.75,a.sin())))))
    high.assign(mix(.42,.95,tuft.y))
    tint.assign(dye.rgb.mul(kind.z,1.6,meadowGrass.select(grassDye(dry),vec3(1))))
    tuft.z.assign(kind.y.mul(7).add(seed).fract())
   })
   // Shrubs rise out of their roots during the handover. Screen
   // stippling reads as a net on the small dark spires by the water.
   world.assign(mix(stand.xyz.sub(cameraPosition),world,coverage.sqrt()))
   coverage.assign(step(.01,coverage))
   coverage.mulAssign(frost.z.mul(herb.greaterThan(.5).select(.97,blades.greaterThan(.5).select(.8,.3))).oneMinus())
   tint.assign(mix(tint,vec3(1.52,1.03,.52).mul(tint.dot(vec3(.39,.5,.11))),frost.x.mul(.7).add(frost.y.mul(.65)).min(1)))
  }else{
   coverage.assign(aloft.x.mul(smoothstep(aloft.y.mul(.66),aloft.y,range.add(seed.sub(.5).mul(.21,aloft.y))).oneMinus(),
    mix(smoothstep(aloft.z.sub(8),aloft.z.sub(3),range),1,smoothstep(.6,1,aloft.x))))
   // Unresolved holes in small crowns catch too much light. As
   // crowns merge, let them take the shade of the stand behind.
   const distance=smoothstep(aloft.y.mul(.4),aloft.y,range)
   const tree=form.mod(4),hard=tree.equal(1).or(tree.equal(2)).and(form.notEqual(13)),tone=kind.z.mul(1.4)
   // White pine puts much of its foliage on the outer ends of long
   // level limbs. Spread the upper fans, keeping the trunk anchored.
   const plume=form.equal(0).or(form.equal(4)).or(form.equal(12))
   tuft.assign(vec3(q.x,plume.select(kind.w.mul(.29).add(.36),0),kind.w.sub(.5)))
   const dye=treeDye(form,turn,tone).mul(distantDye(form,hard,frost,tone))
   // Open-grown trees on the low rock take skylight from both sides.
   const low=smoothstep(0,12,stand.y.add(kind.w.sub(.5).mul(5))).oneMinus()
   const rim=mix(vec3(.37,.34,.235),vec3(.55,.49,.29),low)
   const needles=vec3(.51,.065,-.28).mul(seed.sub(.5),hard.select(.8,.36)).add(1)
   const open=kind.w.mul(.49).add(.76)
   const colour=winterDye(dye,hard,frost).mul(tone,rim,open,needles,hard.select(vec3(1.18,1.17,1.19),vec3(1)))
   // Ten thousand leaves at once are greyer than any one of them.
   const dull=mix(colour,vec3(colour.dot(vec3(.3,.6,.1))).mul(vec3(.93,1.02,.88)),.27)
   tint.assign(form.equal(13).select(vec3(3.1,2.2,4.5),dull).mul(distance.mul(-.37).add(1)))
   coverage.mulAssign(hard.select(frost.y.mul(.84).oneMinus(),1))
  }
  const p=local(coverage.lessThanEqual(0).or(s.lessThanEqual(0)).select(stand.xyz,world.add(cameraPosition)))
  if(builder.needsPreviousData())positionPrevious.assign(p)
  return p
 })()
 const output=()=>Fn(()=>{
  let u=crown.x
  if(!cast&&!count){
   // Give the high branches room to break the outline. Fade the
   // displacement at the margins so the next tree never shows.
   const spread=smoothstep(.29,.83,high).mul(tuft.y,tuft.x.pow2().oneMinus())
   u=u.sub(tuft.x.add(tuft.z.mul(.21)).mul(spread,.494/16))
  }
  const front=vec2(u,crown.y),side=vec2(u,crown.z)
  const bias=cast?.5:count?-.5:.07
  const a=texture(sheet,front).bias(bias),b=texture(sheet,side).bias(bias)
  if(cast){
   const alpha=smoothstep(.12,.6,mix(a.a,b.a,between)).mul(coverage,.66)
   alpha.lessThan(.01).discard()
   return vec4(mix(vec3(1),shade,alpha),1)
  }
  const dx=crown.xy.dFdx().mul(vec2(8192,4096)),dy=crown.xy.dFdy().mul(vec2(8192,4096))
  const lod=dx.dot(dx).max(dy.dot(dy)).max(1).log2().mul(.5)
  const wa=a.a.mul(between.oneMinus()),wb=b.a.mul(between),blades=tuft.z.greaterThanEqual(0)
  let alpha=wa.add(wb)
  if(count){
   alpha=blades.select(fan(tuft.xy,tuft.z,count),alpha)
   tuft.z.lessThan(0).and(positionView.dot(positionView).lessThan(.55)).discard()
  }
  const noise=stipple(seed),cut=count?.46:noise.mul(.36).add(.28)
  alpha.mul(lod.mul(count?.16:.105).add(1)).lessThan(cut).or(noise.lessThan(coverage.oneMinus())).discard()
  let paint=a.rgb.mul(wa).add(b.rgb.mul(wb)).div(alpha)
  const value=paint.dot(vec3(.3,.6,.1))
  if(count)paint=blades.select(vec3(tuft.y.mul(.75).add(.5)),vec3(value.div(value.add(.12)).mul(.12).add(.078)))
  else{
   // The picture already holds the shade within a branch. Let the
   // normal light the crown without burying its inner needles twice.
   // The inner forks sit in shade. Tips catch light above them,
   // with broken coverage where individual twigs meet the sky.
   const leaf=value.div(value.add(.12)).mul(.15).add(.031)
   // Older hardwood photographs carry their autumn colour. Only
   // their brightness belongs here. The season comes from the dye.
   const wood=smoothstep(.95,1.18,paint.r.div(paint.g.max(.012))).mul(step(.01,tuft.y))
   paint=mix(vec3(.8,1,.48),vec3(1.22,1,1.11),wood).mul(leaf.add(value.mul(.033)))
  }
  paint=paint.mul(tint)
  paint=mix(paint,vec3(.61,.71,.82).mul(paint.dot(vec3(.6,1.45,.5))),frost.z)
  const n=mix(texture(faces,front).bias(count?0:.49).rgb,texture(faces,side).bias(count?0:.49).rgb,between).mul(2).sub(1)
  let normal=across.mul(n.x).add(up.mul(n.y),toward.mul(n.z)).normalize()
  if(count)normal=blades.select(vec3(0,1,0).add(across.mul(tuft.x,.5),toward.mul(.35)).normalize(),normal.add(vec3(0,1.1,0)).normalize())
  const open=count?smoothstep(.3,.75,high):smoothstep(.12,.82,high)
  const sky=mix(count?.62:.68,1,open).mul(normal.y.mul(count?.38:.13).add(count?.62:.68))
  const lit=normal.dot(sunDir),direct=cloudShade(positionWorld.xz).mul(mix(.2,1,smoothstep(.1,.75,high.add(sunDir.y.pow2().mul(.5)))))
  const back=vec3(.34,.3,.06).mul(toward.negate().dot(sunDir).max(0).pow3(),open.mul(.6,lit.abs()).oneMinus())
  const light=fill(normal.y.mul(.5).add(.5)).mul(sky,count?1:1.47).add(sunlight.mul(direct,back.add(lit.mul(count?.5:.28).add(count?.44:.5).max(0))))
  if(!count){
   // At a distance the normals of a thousand needles average out.
   // Keep the sunward side of the whole crown above the shaded forks.
   const slope=across.mul(tuft.x,1.52).add(up.mul(high.sub(.5),.89))
   const facing=slope.dot(sunDir).clamp(-1,1)
   paint=paint.mul(facing.mul(.48).add(1),mix(vec3(1.053,1,.93),vec3(.88,.98,1.12),lit.clamp()))
  }
  paint=mix(paint,vec3(.4,.6,.74).mul(paint.dot(vec3(.3,.6,.1))),day.oneMinus().mul(.45))
  return haze(paint.mul(light,1/Math.PI),positionWorld)
 })()
 if(cast){
  m.positionNode=place({stem:attribute('shadowRow','vec2')})
  m.outputNode=output()
 }else m.kw={key:m.name,order:count?7:9,place,output}
 return m
}

// The two sets of four bytes fit in the same second row as the herbs.
// Pairs of bytes keep their exact values even in a floating point buffer.
function patch(t,patches,corners,material,stand,kind,dye,widths){
 const props=new Float32Array(kind.length)
 for(let i=0;i<props.length;i+=4){
  props[i]=256*(kind[i]|0)+(kind[i+1]|0)
  props[i+1]=256*(kind[i+2]|0)+(kind[i+3]|0)
  if(widths){
   props[i+2]=widths[i/2]
   props[i+3]=widths[i/2+1]
  }
  if(dye){
   props[i+2]=256*(dye[i]|0)+(dye[i+1]|0)
   props[i+3]=256*(dye[i+2]|0)+(dye[i+3]|0)
  }
 }
 const g=t.trees=new T.InstancedBufferGeometry()
 t.stand=new T.InstancedBufferAttribute(new Float32Array(stand),4)
 t.sizes=Float32Array.from({length:t.stand.count},(_,i)=>stand[i*4+3])
 g.setIndex([0,1,2,2,1,3]);g.setAttribute('position',corners)
 g.setAttribute('stand',t.stand);g.setAttribute('portrait',new T.InstancedBufferAttribute(props,4))
 g.instanceCount=t.stand.count;g.boundingSphere=t.sphere
 t.batch=patches.add(new T.Mesh(g,material))
 t.stale=true
}

// The colour of each low plant at a distance, in the order of herbNames.
const dyes=[[.132,.205,.048],[.36,.29,.135],[.42,.36,.15],[.123,.224,.036],[.103,.163,.063],[.247,.151,.059],[.255,.254,.012],[.2,.24,.115],[.085,.15,.045],[.087,.154,.037],[.217,.091,.022],[.09,.035,.025],[.135,.181,.051],[.162,.183,.057],[.032,.072,.035],[.06,.097,.049],
 [.137,.18,.07],[.07,.1,.04],[.189,.215,.08],[.21,.2,.054],[.115,.19,.07],[.15,.122,.058],[.13,.11,.045],[.066,.108,.044],[.1,.098,.05],[.26,.31,.12],[.487,.403,.149],[.232,.24,.09],[.17,.17,.08],[.1,.145,.055],[.207,.245,.095],[.081,.159,.072]]
// Grasses, reeds and rushes, wheat and cottongrass.
const bladed=new Set([0,1,2,3,12,13,16,17,18,19,25,26,30])
// An exposed low bush gets the light reflected by the rock below.
const onRock={blueberry:[.222,.328,.097],juniper:[.118,.178,.066]}
const leafyForms=[1,2,6,9,10,14],spiry=[3,7,11,7]
// Everything between the trees that is lower than a man: juniper and
// blueberry, alder, bracken, sedge. Beyond the reach of the leaf by leaf ones
// each bush is one picture of a small tree up to its neck in the ground, in
// its own colour, lit like the crowns and with its own shadow.
export function scrubland(scene,chart,quality,from,{corners,sunAt,shade},stage){
 const root=new T.Group()
 root.name='Scrub across the way'
 scene.add(root)
 const native=chart.source||chart,country=native.country,span=120,low=quality==='low'
 const reach=quality==='high'?620:low?300:460,step=quality==='high'?2.5:low?4:3
 const aloft={value:new T.Vector3(1,reach,from)}
 const blades=quality==='high'?9:low?5:7
 const tiles=new Map(),pending=[],patches=cards(stage,quality==='high'?13312:low?2048:6144)
 const crowns=picture(aloft,sunAt,shade,blades,false,patches)
 patches.warm(new T.BufferGeometry().setIndex([0,1,2,2,1,3]).setAttribute('position',corners),crowns)
 if(!low)patches.shadows(root,tiles,picture(aloft,sunAt,shade,blades,true,patches),corners)
 let sx=Infinity,sz=Infinity
 function* sow(t){
  const stand=[],kind=[],dye=[],rnd=streetRandom(seedAt(t.i+77,t.j-31)),n=Math.round(span/step),cell=span/n
  let lo=Infinity,hi=-Infinity
  // Bushes first, then the grass and herbs between them, which are not drawn
  // so far out.
  // Look through the crowns to the shrubs in the gaps. Sample the
  // survey once per 20 m square, before making the distant ground cover.
  const lawn=[],cover=new Float32Array(36)
  if(t.i*span<8000)for(let k=0;k<36;k++){
   const x=t.i*span+10+20*(k%6),z=t.j*span+10+20*Math.floor(k/6)
   cover[k]=pineCover(country,x,z,country.kind(x,z),country.forest(x,z))
  }
  const add=(x,y,z,a,b,herb)=>{
   const k=sprig.kind,c=sprig.shield?onRock[herbNames[k]]||dyes[k]:dyes[k],spire=k===14||k===15,form=spire?spiry[a*4|0]:leafyForms[a*6|0]
   // Fewer than there are, so each stands for its neighbours as well.
   const more=1+.09*step,h=sprig.high*(spire?1.1:.95)*more*(herb?1.25:1),w=sprig.wide*more*(spire?1:herb?1.7:1.22),s=h/(spire?15.5:9.8),v=.86+.28*((a*7.3)%1)
   stand.push(x,y-(spire?.4:5.6)*s,z,s)
   kind.push(form+(herb?16:0)+(bladed.has(k)?32:0)+(k<4||k===25?64:0),a*255,Math.min(255,sprig.light*(.82+.36*b)/1.6*255),b*255)
   dye.push(Math.min(255,c[0]*v*255),Math.min(255,c[1]*255),Math.min(255,c[2]*(1.9-v)*255),Math.min(255,Math.max(.35,w*.5/s/widthOf[form])/2.5*255))
   if(y<lo)lo=y;if(y+h>hi)hi=y+h
  }
  for(let i=0;i<n*n;i++){
   if(i%64===63)yield
   const x=t.i*span+(i%n+rnd())*cell,z=t.j*span+(Math.floor(i/n)+rnd())*cell,pick=rnd(),size=rnd(),roll=rnd(),a=rnd(),b=rnd()
   const shade=cover[Math.floor((x-t.i*span)/20)+6*Math.floor((z-t.j*span)/20)]
   // Where the canopy opens over water, the outermost shrubs still
   // see the sky. The coarse forest survey straddles both banks.
   const shaded=shade&&(a*33%1)<.72*shade
   if(shaded&&b<.71)continue
   const height=native.fast(x,z)
   if(height<-2||shaded&&height>4)continue
   const y=native.height(x,z)
   if(y<-1.2||inBlock(x,z)||reserved(native,x,z,0,true))continue
   if(undergrowth(country,x,z,y,true,pick,size,roll))add(x,y,z,a,b)
   else if(!shade||b>.64*shade)lawn.push(x,y,z,a,b,pick,size,roll)
  }
  t.bushes=stand.length/4
  for(let i=0;i<lawn.length;i+=8){
   if(i%512===0)yield
   const x=lawn[i],y=lawn[i+1],z=lawn[i+2]
   if(undergrowth(country,x,z,y,false,lawn[i+5],lawn[i+6],lawn[i+7]))add(x,y,z,lawn[i+3],lawn[i+4],true)
  }
  if(!stand.length)return
  t.sphere=new T.Sphere(new T.Vector3(t.x,(lo+hi)/2,t.z),Math.hypot(span*.71+4,(hi-lo)/2))
  patch(t,patches,corners,crowns,stand,kind,dye)
  t.shadow=!low
 }
 const drop=(key,t)=>{t.batch?.remove();tiles.delete(key)}
 return {
  root,tiles,dispose(){for(const [key,t] of tiles)drop(key,t);patches.dispose()},
  renew(under){
   for(const [key,t] of tiles)if(under(t.i*span,t.j*span,span)){drop(key,t);sx=Infinity}
  },
  update(camera,excluded,stamp,until,flying){
   if(!country)return
   const {x,z}=camera.position,far=(x-sx)**2+(z-sz)**2
   if(!flying&&far>200*200)until+=60
   if(far>25*25){
    sx=x;sz=z;pending.length=0
    const limit=reach+span*.5
    for(let i=Math.floor((x-limit)/span);i<=Math.floor((x+limit)/span);i++)for(let j=Math.floor((z-limit)/span);j<=Math.floor((z+limit)/span);j++){
     const cx=(i+.5)*span,cz=(j+.5)*span,d=Math.hypot(cx-x,cz-z)
     if(d>limit)continue
     const key=i+65536*j
     let t=tiles.get(key)
     if(!t){t={i,j,x:cx,z:cz};t.work=sow(t);tiles.set(key,t)}
     t.d=d
     if(t.work)pending.push(t)
    }
    pending.sort((a,b)=>b.d-a.d)
    for(const [key,t] of tiles)if(Math.hypot(t.x-x,t.z-z)>limit+span)drop(key,t)
   }
   while(pending.length&&performance.now()<until){
    const t=pending[pending.length-1]
    if(t.work.next().done){t.work=null;pending.pop()}
   }
   let spare=3
   for(const t of tiles.values()){
    if(t.batch){
     const all=Math.hypot(t.x-x,t.z-z)<reach*.6+span*.71
     if(all!==t.all){t.all=all;t.trees.instanceCount=all?t.sizes.length:t.bushes;t.batch.sync(true)}
    }
    if(!t.stand||!t.stale&&t.stamp===stamp||--spare<0)continue
    t.stale=false;t.stamp=stamp
    for(let k=0;k<t.sizes.length;k++){
     const s=excluded({x:t.stand.getX(k),z:t.stand.getZ(k)})?0:t.sizes[k]
     if(s!==t.stand.getW(k)){t.stand.setW(k,s);t.stand.needsUpdate=true}
    }
    t.batch.sync(true)
   }
  },
  stats:()=>({tiles:tiles.size,pending:pending.length,bushes:[...tiles.values()].reduce((s,t)=>s+(t.sizes?.length||0),0)})
 }
}

export function forestAloft(scene,chart,quality,detail,mid,stage){
 const root=new T.Group()
 root.name='Forest from the air';root.visible=false
 scene.add(root)
 const country=(chart.source||chart).country
 const grid=56,span=grid*spacing,full=quality==='high'?1900:quality==='low'?950:1500
 const aloft={value:new T.Vector3(0,full,detail)},sunAt={value:new T.Vector3(0,1,0)},shade={value:new T.Color(.5,.54,.62)}
 const patches=cards(stage,quality==='high'?28672:quality==='low'?11264:20480)
 const crowns=picture(aloft,sunAt,shade,0,false,patches)
 const corners=new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)
 const tiles=new Map(),pending=[]
 patches.warm(new T.BufferGeometry().setIndex([0,1,2,2,1,3]).setAttribute('position',corners),crowns)
 patches.shadows(root,tiles,picture(aloft,sunAt,shade,0,true,patches),corners)
 let sx=Infinity,sz=Infinity,px=Infinity,pz=Infinity,idle=0,ready=0,cuts=null,plots=null
 const gone=new Set()
 function* plant(tile){
  const stand=[],kind=[],cell=[],widths=[]
  let bottom=Infinity,top=-Infinity
  for(let i=tile.i*grid;i<(tile.i+1)*grid;i++){
   for(let j=tile.j*grid;j<(tile.j+1)*grid;j++){
    for(let n=groveCell(chart,i,j);n;n=n.next){
     if(n.type!=='tree')continue
     const tone=treeTone(n),width=spread(n),id=n.diameter?parseInt(n.id,36):i+16384+(j+16384)*32768
     // The laser returns merge the tops of neighbouring pines. Resolve
     // the outer leaders over the shore. All fall with the parent tree.
     const split=shoreLeaders(country,n)
     const seed=(Math.sin(i*12.9898+j*78.233)*43758.5453%1+1)%1
     for(let k=0;k<(split?3:1);k++){
      const roll=(seed+.382*k)%1,turn=(n.angle+2.4*k)%6.2831853
      const radius=split?Math.min(n.height*.26,n.diameter*(.31+.13*roll)):0
      const scale=split?(k?.52:.75)+(k?.21:.14)*roll:1
      stand.push(n.x,n.y,n.z,n.s*scale)
      kind.push(n.form,turn/6.2831853*255,Math.min(255,tone/1.4*255),roll*255)
      widths.push(split?width*.94:width,radius)
      cell.push(id)
     }
     bottom=Math.min(bottom,n.y);top=Math.max(top,n.y+n.height*1.1)
    }
   }
   yield
  }
  if(!cell.length)return null
  tile.sphere=new T.Sphere(new T.Vector3(tile.x,(bottom+top)/2,tile.z),Math.hypot(span*.71+22,(top-bottom)/2))
  tile.cell=Uint32Array.from(cell)
  patch(tile,patches,corners,crowns,stand,kind,null,widths)
 }
 function drop(key,t){
  t.batch?.remove()
  tiles.delete(key)
 }
 function scan(x,z){
  if((x-sx)**2+(z-sz)**2<40*40)return
  sx=x;sz=z;pending.length=0
  const limit=full+span*.3
  for(let i=Math.floor((x-limit)/span);i<=Math.floor((x+limit)/span);i++)for(let j=Math.floor((z-limit)/span);j<=Math.floor((z+limit)/span);j++){
   const cx=(i+.5)*span,cz=(j+.5)*span,d=Math.hypot(cx-x,cz-z)
   if(d>limit)continue
   const key=i+65536*j
   let t=tiles.get(key)
   if(!t){t={i,j,x:cx,z:cz};t.work=plant(t);tiles.set(key,t)}
   t.d=d
   if(t.work)pending.push(t)
  }
  pending.sort((a,b)=>b.d-a.d)
  for(const [key,t] of tiles)if(Math.hypot(t.x-x,t.z-z)>limit+span)drop(key,t)
 }
 // Felled trees and other people's houses leave the gaps they leave below.
 function tidy(felled,built,excluded,until){
  if(felled!==cuts||built!==plots){
   cuts=felled;plots=built;gone.clear()
   for(const id of felled)gone.add(parseInt(id,36))
   for(const t of tiles.values())t.stale=true
  }
  let refreshed=false
  for(const t of tiles.values()){
   if(!t.stale||!t.trees)continue
   // New tiles and nearby changes must be right on their first draw.
   // A distant change can wait until the next slice.
   if(refreshed&&t.checked&&t.d>mid&&performance.now()>=until)continue
   refreshed=t.checked=true
   t.stale=false
   const a=t.stand
   for(let k=0;k<t.cell.length;k++){
    const s=gone.has(t.cell[k])||excluded({x:a.getX(k),z:a.getZ(k)})?0:t.sizes[k]
    if(s!==a.getW(k)){a.setW(k,s);a.needsUpdate=true}
   }
  }
 }
 // How far the crowns reach, and how much they have taken over from the
 // pictures below: 0 on the ground, 1 well above the tree tops.
 const q={air:0,reach:0,root,parts:{corners,sunAt,shade}}
 q.dispose=()=>{for(const [key,t] of tiles)drop(key,t);patches.dispose()}
 q.renew=under=>{for(const [key,t] of tiles)if(under(t.i*span,t.j*span,span)){drop(key,t);sx=Infinity}}
 q.update=(dt,camera,felled,built,excluded,early,flying)=>{
  const {x,y,z}=camera.position,up=y-Math.max(0,chart.fast(x,z)),now=(x-px)**2+(z-pz)**2>200*200
  px=x;pz=z
  // From the mast we still see the sides of the distant stands. A few
  // percent of the overhead crowns here put isolated dots above the ridge
  // and cost a whole second forest. Start preparing them on the climb.
  if(up>27||early){idle=0;scan(x,z)}
  else if(tiles.size){
   idle+=dt
   if(idle>20){for(const [key,t] of tiles)drop(key,t);pending.length=0;sx=Infinity}
  }
  if(tiles.size){
   // Keep the first skyline ahead of the eye. After that allow the
   // ground rings their share of the frame as the viewpoint moves.
   // A flight can cover hundreds of metres every frame. Rebuilding
   // the entire canopy for each step makes the next step longer.
   const until=performance.now()+(now&&!flying?400:up>27&&ready<=mid?2.6:1.2)
   while(pending.length&&performance.now()<until){
    const t=pending[pending.length-1]
    if(t.work.next().done){t.work=null;pending.pop()}
   }
   tidy(felled,built,excluded,until)
  }
  const whole=!tiles.size?0:pending.length?Math.max(0,Math.min(full,pending[pending.length-1].d-span*.72)):full
  ready=now?whole:whole<ready?whole:Math.min(whole,ready+dt*420)
  const want=ready>mid?T.MathUtils.smoothstep(up,31,42):0
  q.air=now?want:T.MathUtils.damp(q.air,want,4,dt)
  if(Math.abs(q.air-want)<.004)q.air=want
  q.reach=ready
  // At ground level the empty projected shadow batch still needs both
  // sides of its material before the first flight.
  root.visible=q.air>0||isCurtain()
  aloft.value.set(q.air,ready,detail)
  for(const t of tiles.values())if(t.batch){
   t.batch.sync(root.visible)
   t.shadow=q.air>0&&Math.hypot(t.x-x,t.z-z)<900+span*.71&&shade.value.g<.97
  }
  return q
 }
 // What is left of the light in the shade of a tree: the sky's share of it.
 q.light=(sun,ambient,hemi)=>{
  sunAt.value.copy(sun.position).sub(sun.target.position).normalize()
  const high=Math.max(.05,sunAt.value.y),c=shade.value
  for(const k of ['r','g','b']){
   const sky=((ambient?.color[k]??0)*(ambient?.intensity??0)+(hemi?.color[k]??0)*(hemi?.intensity??0))*.72,beam=sun.color[k]*sun.intensity*high*cloudAt.value.w
   c[k]=sky/Math.max(1e-5,sky+beam)
  }
 }
 q.stats=()=>({tiles:tiles.size,pending:pending.length,trees:[...tiles.values()].reduce((s,t)=>s+(t.cell?.length||0),0),ready,air:q.air})
 return q
}
