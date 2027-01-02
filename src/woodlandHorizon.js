import {middleTrees} from './woodlandBoughs.js'
import {winterDye,distantDye,distantLeaf,treeDye,treeTone,spread,greenForm,fill,sunlight} from './woodlandColour.js'
import {groveTops} from './groveTops.js'
import {exposure} from './seasonView.js'
import * as T from 'three/webgpu'
import {Fn,uniform,uniformArray,varyingProperty,positionGeometry,positionWorld,cameraPosition,vec2,vec3,vec4,int,float,mix,smoothstep,step,texture} from 'three/tsl'
import {field,groveCell,pineCover,inBlock,reserved,seedAt,spacing} from '../shared/grove.js'
import {surveyCut,moving,stipple,sway} from './webgpu/land.js'
import {standAt} from '../shared/forestStand.js'
import {sunDir,haze,cloudShade,cloudLight,day,noise} from './webgpu/lightField.js'
import {streetRandom} from '../shared/streets.js'
import {crownLean} from './crowns.js'

const stands=uniformArray([
 [1.39,1.03,.92],[1.10,.96,1.30],[1.10,.94,1.25],[.87,.85,1.42],
 [1.22,.97,.9],[.97,.89,1.28],[1.34,1.02,.89],[1.07,.94,1.26]
].map(c=>new T.Vector3(...c)))
// The eight group photographs are mixtures, not the first eight
// individual trees. Use the dominant species of each for its season.
const leaders=uniformArray([0,1,2,3,8,11,12,10])
const leans=uniformArray(crownLean)
// Fullest width and width at the leader, including a border for the
// smaller mip levels. Forest skyline strips still use the whole quad.
const outlines=uniformArray([
 [.91,.65],[.81,.58],[1,.79],[.63,.27],[1,.84],[.81,.58],[1,.79],[.79,.33],
 [.65,.32],[.63,.55],[1,.88],[.54,.22],[.7,.55],[.34,.19],[1,.92],[.48,.21]
].map(c=>new T.Vector2(...c)))

// Light both sides of each rounded crown at its vertices. The portrait
// carries the self-shadow and transmitted colour.
function material(map,distances,air,group,clock,patches){
 const m=new T.MeshBasicMaterial({name:group?'Forest skyline':'Tree portraits',side:T.DoubleSide,fog:false})
 const limits=uniform(distances),aloft=uniform(air),frost=uniform(exposure().value),tops=group&&groveTops()
 const heading=uniform(clock.bend.value),survey=uniform(clock.survey.value),eye=uniform(clock.contact.value)
 const leafUV=varyingProperty('vec2'),lightAxis=varyingProperty('vec2'),overhead=varyingProperty('vec4')
 const pigment=varyingProperty('vec3'),coverage=varyingProperty('float'),seed=varyingProperty('float')
 const place=args=>Fn(()=>{
  const {stem:stand,spray:portrait,local}=patches.read(args)
  const delta=stand.xyz.sub(cameraPosition),range=delta.xz.length()
  seed.assign(stand.xz.dot(vec2(.5271,.3263)).fract())
  const right=vec3(delta.z.negate(),0,delta.x).div(range.max(.01))
  const h=stand.w,y=positionGeometry.y,id=portrait.x,angle=portrait.z
  const width=group?null:outlines.element(int(id))
  const sx=group?positionGeometry.x:positionGeometry.x.mul(mix(width.x,width.y,y))
  const islet=group?id.greaterThanEqual(8):float(1).equal(1)
  const form=group?id.sub(8).max(0):id,f=greenForm(form)
  const single=vec2(f.mod(8).add(.5,sx).mul(.125),step(7.5,f).negate().add(2,y).div(3))
  let life,foot,top=float(0)
  const down=delta.y.negate().div(range.max(1)).clamp(0,1.5)
  if(group){
   const outer=smoothstep(-670,0,range.sub(limits.z.mul(mix(.86,1,seed)))).oneMinus(),mid=mix(limits.y,aloft.y,aloft.x)
   const belt=mix(mix(islet.select(.5,.54),.67,aloft.x),mix(islet.select(.68,.84),.98,aloft.x),seed)
   // Feather over a few stand widths, so the edge of the aerial
   // photographs never describes a circle round the observer.
   life=outer.mul(smoothstep(mix(-43,-120,aloft.x),mix(23,85,aloft.x),range.sub(mid.mul(belt))))
   leafUV.assign(islet.select(single,vec2(id.mod(4).add(.5,sx).mul(.25),step(3.5,id).oneMinus().add(y).div(6))))
   foot=islet.select(.034,.307)
   top=islet.select(0,smoothstep(.1,.37,down).mul(aloft.x))
   const radial=vec2(right.z,right.x.negate()),clump=seed.mul(4).floor()
   overhead.assign(vec4(vec2(sx.add(.5),y).add(vec2(clump.mod(2),clump.mul(.5).floor())).mul(.5),top,id))
   lightAxis.assign(vec2(sunDir.dot(right),sunDir.xz.dot(radial)))
  }else{
   const inner=smoothstep(limits.x.sub(19),limits.x,range.add(angle.mul(2).sin().mul(3)))
   const outer=smoothstep(-47,0,range.sub(limits.y.mul(mix(.79,1,seed)))).oneMinus()
   life=inner.mul(outer,aloft.x.oneMinus(),surveyCut(stand.xz,survey,eye).mul(smoothstep(.02,.21,y)).oneMinus())
   leafUV.assign(single)
   foot=float(.034)
  }
  const rise=h.mul(y.sub(foot)),lean=leans.element(int(form.add(.5)))
  const axis=vec2(angle.cos(),angle.sin().negate())
  const lie=down.mul(1.15).min(.92).mul(smoothstep(26,90,delta.y.negate()),aloft.x.oneMinus())
  const offset=delta.xz.add(.0001).normalize().mul(rise,lie)
  const lift=rise.mul(lie.pow2().mul(.72).oneMinus().sqrt())
  const world=stand.xyz.add(right.mul(sx,portrait.y))
  const normal=vec3(0,.78,0).add(right.mul(sx,portrait.y.sign(),1.37)).sub(delta.normalize().mul(.48)).normalize()
  const sun=sunlight.mul(group?cloudShade(stand.xz):cloudLight(stand.xz))
  const light=fill(.79).mul(mix(1.17,.97,day)).add(sun.mul(normal.dot(sunDir).max(0).mul(.67).add(.11)))
  const dye=treeDye(form,angle,portrait.w.abs()),base=group?islet.select(dye,stands.element(int(id.min(7)))):dye
  const kind=group?islet.select(form,leaders.element(int(id.min(7)))):form
  const face=mix(y,.76,top),species=kind.mod(4),hard=species.equal(1).or(species.equal(2)).and(kind.notEqual(13))
  const season=distantDye(kind,hard,frost,portrait.w.abs())
  // A negative shade marks a charred stand. The snags stay silver
  // through autumn, with rust showing in the brush underneath.
  const tone=group?portrait.w.lessThan(0).select(vec3(1.5,.82,.74),base):base
  pigment.assign(light.mul(.3183,portrait.w.abs(),winterDye(tone.mul(season),hard,frost),mix(vec3(.21,.23,.2),vec3(.62,.55,.36),face)))
  // Out on the far shore a hardwood crown covers only a few pixels.
  // Trade the holes between twigs for the pale colour of snow seen
  // through them, or the whole hillside sparkles against the ice.
  const bare=hard.select(frost.y,0)
  const veil=group?bare.mul(smoothstep(680,1680,range)):float(0)
  if(group)pigment.mulAssign(mix(vec3(1),vec3(1.28,1.16,1.24),veil))
  coverage.assign(life.mul(bare.sub(veil).mul(.84).oneMinus()))
  return moving(clock.time,time=>{
   const tilt=axis.mul(rise,1.14,lean).div(17.1).add(heading.mul(sway(stand.xz,h.mul(y),time)))
   const d=offset.add(islet.select(tilt,vec2(0)))
   let p=world.add(vec3(d.x,lift,d.y))
   if(group){
    const width=portrait.y.abs(),r=y.sub(.5).mul(width)
    const canopy=stand.xyz.add(right.mul(sx,width),vec3(right.z.mul(r),h.mul(.42),right.x.negate().mul(r)))
    p=mix(p,canopy,top)
   }
   return local(life.lessThanEqual(0).or(h.lessThanEqual(0)).select(stand.xyz,p))
  })
 })()
 const output=()=>Fn(()=>{
  const scan=texture(map,leafUV).bias(group?-.24:.02)
  const p=leafUV.mul(vec2(4096,3072)),dx=p.dFdx(),dy=p.dFdy()
  const lod=dx.dot(dx).max(dy.dot(dy)).max(1).log2().mul(.5)
  let texel=scan
  if(group){
   const crown=texture(tops,overhead.xy),kind=overhead.w.mod(4)
   const hue=mix(vec3(.033,.1,.037),vec3(.082,.176,.031),step(.5,kind).mul(step(kind,2.5)))
   const tone=crown.r.mul(1.34).div(crown.a.max(.2)).sub(.16).add(crown.gb.sub(crown.a.mul(.5)).dot(lightAxis).mul(.58)).max(.12)
   // Seen across a slope the rectangular ends of a grove can jut
   // out over the ground. Break them up in the photograph's frame.
   const q=overhead.xy.mul(2).fract()
   const edge=q.x.sub(.5).abs().mul(1.38).max(q.y.mul(-.76).add(.79))
    .max(q.y.sub(.79).mul(2.4))
   const bite=noise.sample(overhead.xy.add(seed)).level(1).g
   const fray=smoothstep(.49,.71,edge.add(bite.sub(.5).mul(.41)))
   const cut=overhead.w.lessThan(8).select(fray,0)
   texel=mix(vec4(scan.rgb,scan.a.mul(cut.oneMinus())),vec4(hue.mul(tone),crown.a),overhead.z)
  }
  texel.a.mul(lod.mul(.2).add(1)).lessThan(.42).or(stipple(seed).greaterThanEqual(coverage)).discard()
  const leaf=distantLeaf(texel.rgb,frost)
  const colour=leaf.mul(pigment)
  return haze(mix(colour,vec3(colour.dot(vec3(.39,.52,.09))),day.mul(.19)),positionWorld)
 })()
 m.kw={key:m.name,order:group?10:8,place,output}
 return m
}
const portrait=new T.BufferGeometry()
portrait.setIndex([0,1,2,2,1,3])
portrait.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3))
function batch(tile,mat,values,props,low,high,margin){
 if(!values.length)return
 const geo=new T.InstancedBufferGeometry()
 geo.index=portrait.index
 geo.setAttribute('position',portrait.attributes.position)
 geo.setAttribute('stand',new T.InstancedBufferAttribute(new Float32Array(values),4))
 geo.setAttribute('portrait',new T.InstancedBufferAttribute(new Float32Array(props),4))
 geo.instanceCount=values.length/4
 geo.boundingSphere=new T.Sphere(new T.Vector3(tile.x,(low+high)/2,tile.z),Math.hypot(tile.span*.71+margin,(high-low)*.5))
 const mesh=new T.Mesh(geo,mat)
 mesh.name=mat.name
 mesh.treeCards=true
 return mesh
}

// A 38 m sampling interval misses whole skerries. Index only small ring
// envelopes at load time, then resolve their actual stems on demand in
// the skyline tile. An island keeps its position and outline across the
// full passage, down to the last tree harvested by another player.
function isletIndex(chart,span){
 const table=new Map()
 for(let k=1;k<chart.coast?.length;k++){
  const ring=chart.coast[k]
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity
  for(const [x,z] of ring){
   west=Math.min(west,x);east=Math.max(east,x)
   north=Math.min(north,z);south=Math.max(south,z)
   if((east-west)*(south-north)>32000)break
  }
  if((east-west)*(south-north)>32000)continue
  const box={ring,west,east,north,south}
  for(let i=Math.floor(west/span);i<=Math.floor(east/span);i++){
   for(let j=Math.floor(north/span);j<=Math.floor(south/span);j++){
    const key=i+65536*j
    if(!table.has(key))table.set(key,[])
    table.get(key).push(box)
   }
  }
 }
 return table
}

function contains(b,x,z){
 if(x<b.west||x>b.east||z<b.north||z>b.south)return false
 let inside=false
 for(let i=1;i<b.ring.length;i++){
  const p=b.ring[i-1],q=b.ring[i]
  if((p[1]>z)!==(q[1]>z)&&x<p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]))inside=!inside
 }
 return inside
}

// The picture that suits a far stand: which of the eight groves it is, or
// none at all over fields, marsh, ponds and bare rock.
const stand={form:0,tall:0,tone:1,width:1}
function standing(c,x,z,y,roll,pick){
 const m=c.mix(x,z),w=c.forest(x,z)
 const wood=pineCover(c,x,z,c.kind(x,z),w)
 const wooded=m[0]*(.45+.75*w.shut)+m[2]*.75+m[7]*.5+m[10]*.16+m[8]*(.12+.35*w.shut)+m[3]*.12+m[4]*.18+m[6]*.05
 if(roll>Math.max(wooded*1.25,wood*.87)||c.still(x,z)!==null)return false
 const leaf=w.leaf,needle=w.pine+w.jack+w.spruce+w.fir+w.cedar+w.larch,share=leaf/(leaf+needle+.05),clump=.6*field(x*.006,z*.006)+.4*pick
 const low=m[2]+m[3]+m[4]+m[7]*.4+m[8]*.4
 stand.form=m[2]+m[3]+m[4]>.5||w.cedar+w.larch>.42&&share<.5?5:share>.62?w.tall>15.5&&w.shut>.6?clump>.5?2:7:clump>.62?7:clump>.36?1:4:
  share>.36?clump>.6?7:clump>.32?0:1:w.spruce+w.fir>w.pine+w.jack?3:w.jack>w.pine*.8&&clump>.45?4:clump>.45?6:0
 stand.tall=(13+.95*w.tall)*(1-.34*Math.min(1,low))
 stand.tone=1
 // A few small trees in an open meadow cannot fill a whole skyline tile.
 stand.width=1-.72*m[6]
 stand.tall*=1-.45*m[6]
 if(pick<wood){
  stand.form=clump>.63?6:0
  stand.tall=Math.max(stand.tall,22)
  return true
 }
 // Use the same survey as the trees underfoot. Open ground should
 // show between crowns in the barrens, burns and beaver meadows.
 const {kind,strength:s}=standAt(c,x,z,y,{w})
 if(kind==='burn'){
  if(pick<s*.56)return false
  stand.form=4
  stand.tone=-(1-.45*s)
  stand.tall*=1-.33*s
 }else if(kind==='blowdown'||kind==='beaver_meadow'||kind==='boulder_field'){
  if(pick<s*(kind==='beaver_meadow'?.68:.4))return false
  stand.tall*=1-.25*s
 }else if(kind==='hemlock_dark'){
  stand.tone=1-.22*s
  if(pick<s*.68)stand.form=3
 }else if(kind==='birch_hill'&&pick<s*.65)stand.form=1
 return true
}
function mark(n,values,props,offshore=false){
 n.slot=values.length/4
 n.tone=treeTone(n)
 n.shift=Math.sin(n.angle*2)*3
 values.push(n.x,n.y,n.z,n.height*1.14)
 props.push(n.form+(offshore?8:0),n.height*spread(n)*(.84+.05*Math.sin(n.angle*3))*(n.angle<3.14?-1:1),n.angle,n.tone)
}

export function horizon(chart,map,detail,quality,clock,patches){
 const low=quality==='low',high=quality==='high'
 const far=high?9600:low?4230:7700,mid=high?530:low?355:462
 const end=high?320:low?104:228
 const limits=new T.Vector3(end,mid,far),aloft=new T.Vector3(0,mid,0)
 const masses=material(map,limits,aloft,true,clock,patches),singles=material(map,limits,aloft,false,clock,patches)
 const boughs=middleTrees(clock,patches,detail,end,aloft,high?28:low?14:21)
 patches.warm(portrait,singles)
 patches.warm(portrait,masses)
 patches.warm(boughs.geometry,boughs.material)
 const cell=low?45:high?42:46
 const grid=28
 const islets=isletIndex(chart,cell*grid)
 function* skyline(tile){
  const values=[],props=[]
  let bottom=Infinity,top=-Infinity
  const boxes=islets.get(tile.i+65536*tile.j)
  if(boxes){
   const ids=[]
   const x0=tile.i*tile.span,x1=x0+tile.span,z0=tile.j*tile.span,z1=z0+tile.span
   let work=0
   for(const b of boxes){
    const within=(x,z)=>x>=x0&&x<x1&&z>=z0&&z<z1&&contains(b,x,z)
    const first=Math.floor(Math.max(x0,b.west)/spacing),last=Math.floor(Math.min(x1,b.east)/spacing)
    const topRow=Math.floor(Math.max(z0,b.north)/spacing),end=Math.floor(Math.min(z1,b.south)/spacing)
    for(let i=first;i<=last;i++){
     for(let j=topRow;j<=end;j++){
      if(++work%32===0)yield
      for(let n=groveCell(chart,i,j,within);n;n=n.next){
       if(n.type!=='tree')continue
       ids.push(n.id)
       mark(n,values,props,true)
       bottom=Math.min(bottom,n.y);top=Math.max(top,n.y+n.height*1.1)
      }
     }
    }
   }
   if(ids.length)tile.ids=ids
  }
  for(let i=tile.i*grid;i<(tile.i+1)*grid;i++){
   for(let j=tile.j*grid;j<(tile.j+1)*grid;j++){
    const seed=seedAt(i,j+137),random=streetRandom(seed)
    const x=(i+.08+.84*random())*cell,z=(j+.08+.84*random())*cell
    const coarse=chart.fast(x,z)
    if(coarse<.15||coarse>5.5&&(seed&3)===0)continue
    const y=chart.height(x,z)
    if(y<.59||inBlock(x,z)||reserved(chart,x,z,cell*.46))continue
    if(boxes?.some(b=>contains(b,x,z)))continue
    const patch=field(x*.006,z*.006),shade=.68+field(x*.011+9,z*.013)*.46
    const country=chart.country
    if(country&&!standing(country,x,z,y,random(),random()))continue
    const size=country?stand.tall*(.86+.4*random()):(24+random()*13)*(.77+.34*patch)
    const width=(country?stand.width:1)*cell*(1.42+random()*.77)*(y<1.51?.68:coarse>5.5?1.11:1)
    values.push(x,y,z,size)
    props.push(country?stand.form:random()<.53?0:patch>.72?2:patch>.58?1:3,random()<.5?width:-width,random()*2-1,country?shade*stand.tone:shade)
    bottom=Math.min(bottom,y-size*.28);top=Math.max(top,y+size)
   }
   if(i%2===0)yield
  }
  return batch(tile,masses,values,props,bottom,top,47)
 }
 function* woodlot(tile){
  const values=[],props=[],nodes=[]
  let bottom=Infinity,top=-Infinity
  for(let i=tile.i*grid;i<(tile.i+1)*grid;i++){
   for(let j=tile.j*grid;j<(tile.j+1)*grid;j++){
    for(let n=groveCell(chart,i,j);n;n=n.next){
     nodes.push(n)
     if(n.type==='rock')continue
     mark(n,values,props)
     bottom=Math.min(bottom,n.y);top=Math.max(top,n.y+n.height*1.1)
    }
   }
   if(i%2===0)yield
  }
  tile.nodes=nodes
  const mesh=batch(tile,singles,values,props,bottom,top,11)
  if(mesh)mesh.boughs=boughs
  return mesh
 }
 return {skyline,woodlot,aloft,mid,limits,range:mid+14,far,midSpan:grid*spacing,farSpan:grid*cell}
}
