import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mix,vec3,smoothstep,positionGeometry,varying} from 'three/tsl'

// Shape each new coat on the nearest articulated skin. The very same
// transform takes its joints, including the sole markers, into bind pose.
const rise=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)))
// The palm in the raccoon scan is folded back under the wrist. These
// three plant their toes ahead of it, and carry a longer tapered brush.
const track=(y,z)=>z-.062*rise(y,.091,.012)*rise(-z,.01,.075)
export const relatives={
 marten:{skin:'raccoon',walk:.86,run:5.7,swing:.57,roll:.041,heavy:.11,arch:1,tail:[[.1,.65],[.1,.32]],
  form(x,y,z,t){return [x*(.61-.17*t),.615*y+.018*t,1.07*track(y,z)+.166*t]}},
 fisher:{skin:'raccoon',walk:1.07,run:6.4,swing:.5,roll:.067,heavy:.28,arch:1,tail:[[.1,.48],[.04,.25]],
  form(x,y,z,t){return [x*(.89+.16*rise(-z,.17,.26)),.79*y-.03*rise(-z,.12,.26),1.44*track(y,z)+.153*t]}},
 mink:{skin:'raccoon',walk:.81,run:4.8,swing:.48,roll:.031,heavy:.12,arch:1,tail:[[.19,.66],[.05,.34]],
  form(x,y,z,t){return [x*(.53-.29*t),.48*y-.036*rise(-z,.13,.28),1.04*track(y,z)+.074*t]}},
 muskrat:{skin:'beaver',walk:.53,run:2.5,swing:.6,roll:.09,heavy:.23,
  form(x,y,z,t){return [x*(.63-.45*t),.66*y,.62*z+t*(.11+z*.12)]}},
 elk:{skin:'doe',walk:1.34,run:8.8,swing:.45,roll:.021,heavy:.69,
  form(x,y,z){
   const neck=rise(y,.74,1.13)*rise(-z,.16,.4)
   return [x*(1.56+.34*neck),1.35*y,1.62*z-.06*neck]
  }},
 coyote:{skin:'wolf',walk:1.47,run:7.5,swing:.49,roll:.018,heavy:.27,tail:[[.06,.39],[0,.22]],
  form(x,y,z){return [x*(.62+.18*rise(y,.79,.9)),.765*y+.038*rise(y,.84,.95),.81*z-.034*rise(-z,.54,.64)]}},
 lynx:{skin:'fox',walk:.91,run:7.2,swing:.57,roll:.026,heavy:.24,arch:1,
  form(x,y,z,tail){
   const cheek=rise(-z,.17,.29)*rise(y,.22,.35),paw=1-rise(y,.02,.065)
   // The photographed head looks over its left shoulder. Shorten the
   // muzzle on that axis, retaining the whisker pads either side.
   const muzzle=Math.max(0,-.56*(x+.022)-.83*(z+.278)-.016)*cheek
   return [x*(1.61+.52*cheek+.48*paw)-tail*x*.94+muzzle*.66,1.49*y+tail*(.316-y)*.94+muzzle*.43,z*1.52+muzzle*.91-tail*(z-.17)*.97]
  }},
 wolverine:{skin:'bear',walk:1.14,run:6.4,swing:.52,roll:.073,heavy:.54,arch:1,
  form(x,y,z){return [x*(.53+.08*rise(-z,.45,.67)),.448*y-.047*rise(-z,.31,.65),.61*z]}}
}
export function shapeOf(cast,kind){
 const r=relatives[kind]
 if(!r)return cast[kind]
 const src=cast[r.skin],joints={}
 for(const [k,[parent,...v]] of Object.entries(src.joints))joints[k]=[parent,...r.form(...v,k.startsWith('tail')?1:0)]
 return {...src,joints,low:r.form(...src.low,0),high:r.form(...src.high,0)}
}
export function cutCoat(kind,source,g){
 const r=relatives[kind],names=Object.keys(source.joints)
 const {position:p,skinIndex:j,skinWeight:w}=g.attributes
 const n=g.attributes.normal,normal=new T.Vector3(),axes=new T.Matrix3()
 for(let i=0;i<p.count;i++){
  let tail=0
  for(let a=0;a<4;a++)if(names[j.getComponent(i,a)]?.startsWith('tail'))tail+=w.getComponent(i,a)
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=r.form(x,y,z,tail)
  // Inverse-transpose the original normals across the new shape. Keeping
  // the artist's split normals avoids seams between panels of fur.
  const dx=r.form(x+.001,y,z,tail),dy=r.form(x,y+.001,z,tail),dz=r.form(x,y,z+.001,tail)
  axes.set(dx[0]-q[0],dy[0]-q[0],dz[0]-q[0],dx[1]-q[1],dy[1]-q[1],dz[1]-q[1],dx[2]-q[2],dy[2]-q[2],dz[2]-q[2])
  normal.fromBufferAttribute(n,i).applyNormalMatrix(axes.invert().transpose())
  n.setXYZ(i,normal.x,normal.y,normal.z)
  p.setXYZ(i,...q)
 }

}
// Use the original high-frequency hair and normal maps under the markings.
export function coatPattern(kind){
 const p=varying(positionGeometry),x=p.x.abs(),y=p.y,z=p.z
 const nap=y.mul(347).add(z.mul(163),x.mul(157),z.mul(69).sin()).sin()
 const height=y.add(nap.mul(.006))
 return {key:'wild '+kind,colour:({colour:c})=>{
  const l=c.dot(vec3(.299,.587,.114))
  if(kind==='muskrat')return mix(c.mul(vec3(1.36,.91,.62)),l.mul(vec3(.72,.45,.39)),smoothstep(.15,.21,z))
  if(['fisher','marten','mink'].includes(kind)){
   const bib=kind==='marten',dark=kind==='mink'
   const fur=dark?vec3(.25,.139,.088):bib?vec3(.84,.46,.23):vec3(.37,.243,.18)
   const throat=smoothstep(bib?.13:dark?.235:.24,bib?.22:dark?.27:.39,z.negate()).mul(smoothstep(bib?.246:dark?.15:.28,bib?.186:dark?.123:.18,height))
   const silver=smoothstep(.18,.35,z.negate()).mul(.36)
   const tone=mix(fur,bib?vec3(2.27,1.28,.38):dark?vec3(2.6,2.25,1.76):vec3(1.76,1.33,1.18),kind==='fisher'?silver:throat)
   const mask=smoothstep(.157,.23,z.negate()).mul(smoothstep(.038,.145,l).oneMinus(),smoothstep(.003,.024,l))
   return tone.mul(l.mul(.53).add(smoothstep(.003,.12,l).mul(.085),mask.mul(.106)))
  }
  if(kind==='elk'){
   const mane=smoothstep(.27,.62,z.negate()).mul(smoothstep(2.1,1.71,height)).max(smoothstep(.72,.28,height))
   const rump=smoothstep(.69,.89,z).mul(smoothstep(.85,1.21,height))
   return mix(mix(c.mul(vec3(1.37,1.19,.93)),l.mul(vec3(.36,.21,.16)),mane),l.mul(vec3(2.1,1.85,1.29)),rump)
  }
  if(kind==='coyote'){
   const rust=smoothstep(.12,.017,height.sub(.45).abs()).max(smoothstep(.79,.18,height))
   return mix(c.mul(vec3(1.32,1.16,.91)),l.mul(vec3(1.75,.95,.43)),rust.mul(.59))
  }
  if(kind==='lynx'){
   const spots=z.mul(106).add(y.mul(84).sin().mul(2)).sin().mul(y.mul(98).sin())
   const dark=smoothstep(.66,.95,spots).mul(.43).max(smoothstep(.34,.39,z)).max(smoothstep(.71,.76,height))
   return l.mul(vec3(1.05,.96,.84),dark.mul(-.89).add(1))
  }
  const stripe=smoothstep(.062,.017,height.sub(.326).add(z.mul(10).cos().mul(.042)).abs())
  return l.mul(mix(vec3(1.27,.86,.62),vec3(7.7,5.17,2.62),stripe.mul(smoothstep(.067,.119,x))))
 }}
}

const ornaments=new Map()
function detail(kind){
 const pieces=[]
 function beam(points,start,end,col,tuft=false){
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  const n=points.length*5,g=new T.TubeGeometry(path,n,1,9,false)
  const p=g.attributes.position,c=new T.Color(col),rgb=[]
  for(let i=0;i<=n;i++){
   const u=i/n,q=path.getPointAt(u)
   for(let j=0;j<=9;j++){
    const v=i*10+j,r=(start+(end-start)*u)*(tuft?.63+.75*Math.sin(u*Math.PI):1+.046*Math.sin(8*j+i*.41))
    p.setXYZ(v,q.x+(p.getX(v)-q.x)*r,q.y+(p.getY(v)-q.y)*r,q.z+(p.getZ(v)-q.z)*r)
    const f=.56+.62*u+.073*Math.sin(j*4+i*.25)
    rgb.push(c.r*f,c.g*f,c.b*f)
   }
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();pieces.push(g)
 }
 if(kind==='elk'){
  for(const s of [-1,1]){
   const tine=(ps,r)=>beam(ps.map(([x,y,z])=>[s*x+.13,y,z-.15]),r,.002,0xd8bc8a)
   tine([[.07,.052,0],[.19,.34,-.08],[.38,.59,.12],[.54,.86,.57],[.62,1.13,.86]],.047)
   tine([[.137,.234,-.07],[.19,.29,-.32],[.17,.42,-.49]],.029)
   tine([[.199,.356,-.071],[.29,.48,-.27],[.32,.64,-.35]],.027)
   tine([[.35,.56,.067],[.43,.79,-.03],[.39,1.04,-.071]],.028)
   tine([[.478,.734,.38],[.5,1.01,.29],[.48,1.26,.25]],.027)
   tine([[.552,.89,.61],[.587,1.08,.58],[.55,1.25,.54]],.019)
  }
 }else if(kind==='lynx'){
  for(const s of [-1,1]){
   const x=s>0?.026:-.16,z=s>0?-.107:0,y=s>0?.148:.116
   for(let i=-1;i<=1;i++)beam([[x,y-.028,z+.012],[x+.01*s,y,z],[x+s*.021+i*.007,y+.061,z+i*.008]],.011,.0003,0x261c14,true)
   for(let j=0;j<18;j++){
    const u=s>0?.055:-.121,v=(s>0?-.071:.021)+.004*j
    beam([[u*.66,0,v],[u,-.037,v],[u+s*(.035+.024*Math.sin(j*3.4)),-.07-.003*j,v+.026]],.012,.0006,j%2?0x80776b:0xb9b2a4,true)
   }
  }
 }else{
  for(let i=0;i<26;i++){
   const x=.036*Math.sin(i*2.4),y=.04*Math.cos(i*2.4)
   beam([[0,0,-.068],[x,y-.035,.015],[x*.8,y-.085,.136],[x*.72,y*.6-.193,.214+.044*Math.sin(i)]],.034,.001,i%2?0x38251c:0x291b13,true)
  }
 }
 const geo=mergeGeometries(pieces)
 for(const g of pieces)g.dispose()
 return new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.87}))
}
export function addTrim(kind,bones){
 if(!['elk','lynx','wolverine'].includes(kind))return
 if(!ornaments.has(kind))ornaments.set(kind,detail(kind))
 const part=ornaments.get(kind).clone()
 part.castShadow=part.receiveShadow=true
 ;(kind==='wolverine'?bones.tail0:bones.head).add(part)
 return part
}
