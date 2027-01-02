import {singe} from './spellMarks.js'
// Quay stones, dressed granite, slates, a scorched deck, a galley's paint:
// each is a short recipe over the same timber or stone as in lightPlain.
// Written out in one program, a new harbour has nothing left to prepare.
import {DataTexture,RGBAFormat,FloatType,NearestFilter,Vector4} from 'three/webgpu'
import {If,vec3,vec4,ivec2,int,float,mix,varying,attribute,uniform,uniformTexture,textureLoad,materialReference,
 positionView,positionGeometry,normalGeometry,normalWorldGeometry,positionWorld,negateOnBackSide} from 'three/tsl'
import {timbers,facts,lift,snowy,frost,white} from './lightPlain.js'
import {anchored,live} from './land.js'
import {packedSnow} from './landSnow.js'
import {slope,slates,trail,wheels,ragged,flakes,whiten} from './roofSnow.js'
import {cobbles,lakeFoot,landing,trodden} from './portStone.js'
import {streetStone} from './roadStone.js'
import {ashlar} from './stonework.js'
import {stoneMaps} from '../wildStone.js'
import {moss,barkMoss,asleep} from './places.js'
import {soot,holes,gloss,brushed,waterLight,weatheredBoards} from './placesShips.js'
import {tideMark} from './lakeWake.js'
import {lamplit} from '../lamplit.js'

export const recipes=['','quay','landing','washed','mossy','log','paint','granite','nap','street']
const number=name=>{
 const n=recipes.indexOf(name||'')
 if(n<0)throw Error('No such recipe: '+name)
 return n
}
// Which recipe, a drained deck, the play of the water on a hull, a lit sign.
const work=uniform(new Vector4()).onObjectUpdate(({material:m},self)=>{
 const f=facts(m)
 return self.value.set(number(f.recipe),m.defines?.KW_DRAINED?1:0,f.hull||0,f.sign||0)
})
// What the lake, the fire and the guns have done to her.
const worn=uniform(new Vector4()).onObjectUpdate(({material:m},self)=>{
 const f=facts(m),{wet}=f
 return self.value.set(wet&&!wet.spray?m.userData.tide??1:0,wet?.spray?.wet||0,wet?.half||1,f.hurt?.value||0)
})
const extra=uniform(new Vector4()).onObjectUpdate(({material:m},self)=>{
 const f=facts(m)
 return self.value.set(m.userData.boarded||0,f.coursed?1:0,rowOf(f.shots)+1,m.userData.gang||0)
})
const glowing=uniformTexture(white).onObjectUpdate(({material})=>material.emissiveMap||white)

// The last ten hits on every ship near by, a row for each of them.
const wide=10,tall=32
const book=new DataTexture(new Float32Array(wide*tall*4),wide,tall,RGBAFormat,FloatType)
book.minFilter=book.magFilter=NearestFilter
book.needsUpdate=true
const rows=new WeakMap(),turns=Array(tall).fill(null)
let next=0
function rowOf(shots){
 if(!shots)return -1
 let row=rows.get(shots)
 if(row===undefined||turns[row]?.deref()!==shots){
  row=next++%tall
  rows.set(shots,row);turns[row]=new WeakRef(shots)
 }
 const a=book.image.data
 let i=row*wide*4,changed=false
 for(const q of shots.value)for(const v of [q.x,q.y,q.z,q.w]){
  const f=Math.fround(v)
  if(a[i]!==f){a[i]=f;changed=true}
  i++
 }
 if(changed)book.needsUpdate=true
 return row
}

export function workedSurface(m,builder,detail){
 const b=timbers(m,builder,detail),{snow,cloth}=b,{geometry}=builder
 const kind=work.x,is=name=>kind.equal(number(name))
 const has=(name,type,none)=>geometry.hasAttribute(name)?attribute(name,type):none
 const place=varying(vec4(positionGeometry,normalGeometry.y)),p=place.xyz,street=place.x
 const coord=varying(has('snowCoord','vec2',vec4(0).xy)),tone=varying(has('color','vec3',vec3(1)))
 const at=positionWorld,ground=anchored(at),face=normalWorldGeometry,normal=negateOnBackSide(face)
 m.emissiveNode=materialReference('emissive','color').mul(materialReference('emissiveIntensity','float'),
  glowing.sample(glowing.getTransformedUV(cloth)).rgb,mix(1,live(lamplit).mul(.92).add(.08),work.w))

 // Before the painter's colours: what the thing itself is made of.
 const c=b.bare.toVar(),tilt=vec3(0).toVar(),rough=b.scanned.toVar()
 const args={colour:c,at,normal,ground,street,position:p}
 const crest=tideMark(p,worn.z),band=worn.x.mul(crest.tide).toVar(),spray=worn.y.mul(crest.spray).toVar()
 const tracks=float(0).toVar()
 If(is('street'),()=>{streetStone({...args,street:street.sub(coord.x),pattern:cloth,map:stoneMaps().minerals.value,tracks,tilt,rough})})
 .ElseIf(is('quay'),()=>{c.assign(cobbles(args))})
 .ElseIf(is('landing'),()=>{c.assign(landing(args))})
 .ElseIf(is('washed'),()=>{c.assign(lakeFoot(args))})
 .ElseIf(is('mossy'),()=>{c.assign(moss({...args,tone,up:place.w}))})
 .ElseIf(is('log'),()=>{c.assign(barkMoss(args))})
 .ElseIf(is('paint'),()=>{c.assign(brushed({...args,uv:cloth,boarded:extra.x}))})
 .ElseIf(is('nap'),()=>{c.assign(asleep(args))})
 .ElseIf(is('granite'),()=>{
  const stone=ashlar({...args,map:stoneMaps().minerals.value,coursed:extra.y.greaterThan(.5)})
  c.assign(stone.colour);tilt.assign(stone.slope);rough.assign(stone.rough)
 })
 c.mulAssign(band.mul(-.38).add(1))
 If(worn.w.greaterThan(.01),()=>{c.assign(soot(c,p,worn.w))})
 If(extra.z.greaterThan(.5),()=>{c.assign(holes(c,p,i=>textureLoad(book,ivec2(i,int(extra.z.sub(.5))))))})
 c.mulAssign(spray.mul(-.38).add(1))
 c.mulAssign(b.colours.rgb)
 If(work.z.greaterThan(0),()=>{c.assign(weatheredBoards(c,p,cloth,extra.w,positionView.z.negate()))})

 const dust=float(0).toVar(),over=float(0).toVar()
 If(snow.greaterThan(0).and(frost.z.greaterThan(.005)),()=>{
  const packed=()=>packedSnow(ground.near.xz,ground.origin.xz).mul(.46).oneMinus()
  If(snow.equal(1).or(snow.equal(6)),()=>{dust.assign(ragged(face,frost.z,false,ground))})
  .ElseIf(snow.equal(3),()=>{dust.assign(slates({face,coord,cloth,snow:frost.z}))})
  .Else(()=>{
   dust.assign(slope(face,frost.z))
   If(snow.equal(4),()=>{dust.mulAssign(tracks.oneMinus())})
   If(snow.equal(5),()=>{dust.mulAssign(trail(coord))})
  })
  dust.mulAssign(snowy)
  const flake=flakes(c).toVar()
  If(snow.equal(4).or(snow.equal(5)),()=>{flake.mulAssign(packed())})
  c.assign(whiten(c,flake,dust))
  If(snow.equal(7),()=>{over.assign(dust);c.assign(whiten(c,flakes(c),over))})
  // Rails and deck of a bridge are one timber. Wheels keep two lines open.
  If(snow.equal(6),()=>{
   over.assign(slope(face,frost.z).mul(wheels(coord)))
   c.assign(whiten(c,flakes(c).mul(packed()),over))
  })
 })
  singe(positionWorld,c)
 return {...b,drained:work.y,masonry:is('granite'),
  colour:vec4(c,1),rough,
  worn:({rough:r,normal})=>{
   const shine=b.worn({rough:r,normal}).toVar()
   If(is('quay'),()=>{shine.assign(trodden({rough:shine,normal,street}))})
   .ElseIf(is('paint'),()=>{shine.addAssign(gloss(p))})
   return mix(mix(shine,.23,band),.23,spray)
  },
  drift:({normal})=>mix(mix(is('granite').or(is('street')).select(tilt,lift(normal)),face,dust.mul(.67)).normalize(),face,over.mul(.67)).normalize(),
  finish:args=>{If(work.z.greaterThan(0),()=>{waterLight({...args,position:p})})}
 }
}
