import * as T from 'three'
import {Mason,iron,brass,sides} from './portsMason.js'
import {burning} from './flames.js'

// The ridge follows the sheer. Each span hangs between its own pair of
// lashings, with the bolt rope taking the strain along the eaves.
export function deckTent(root,k,palette,sheet,lamps){
 const group=new T.Group(),b=new Mason(),rime=new Mason()
 group.name='Winter quarters'
 const {half,width,sheer}=k,small=k.oared
 const bow=small?-.61:k.h.house?-.74:-.66,aft=small?.57:k.h.house?-.28:.42
 const length=(aft-bow)*half,n=Math.max(2,Math.round(length/2.4)),rows=n*6
 const height=small?1.84:2.46+k.B*.135,eave=small?.86:1.64+k.B*.036
 const cream=0xeac999,rope=0xad7842,snow=0xe9f4ff
 const at=(side,u,v)=>{
  const t=bow+(aft-bow)*v,x=(width(t)-.14)*u
  const belly=Math.sin(Math.PI*v*n)**2,fold=Math.sin(v*n*6.28)*.03
  return [side*x,sheer(t)+height+(eave-height)*u-.1*belly-.19*Math.sin(u*Math.PI)+u*fold,t*half]
 }
 for(const side of sides){
  const pos=[],uv=[],index=[],across=12
  for(let i=0;i<=rows;i++)for(let j=0;j<=across;j++){
   const v=i/rows,u=j/across,id=pos.length/3
   pos.push(...at(side,u,v));uv.push(side>0?v:1-v,1-u)
   if(i&&j)index.push(id-across-2,id-across-1,id,id-across-2,id,id-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
  const wing=new T.Mesh(geo,sheet)
  wing.castShadow=wing.receiveShadow=true
  group.add(wing)
  const edge=Array.from({length:rows+1},(_,i)=>at(side,1,i/rows))
  b.tube('oak',rope,edge,.04)
  for(let i=0;i<=n;i++){
   const v=i/n,t=bow+(aft-bow)*v,[x,y,z]=at(side,1,v)
   b.tube('oak',0x75422c,[[x,sheer(t),z],[x,y+.09,z]],.035)
   b.tube('plain',cream,Array.from({length:13},(_,j)=>at(side,j/12,v)),.017)
   for(const a of sides)b.tube('oak',rope,[[x,y,z],[x+side*.07,sheer(t)+(small?.11:.84),z+a*.31]],.014)
   for(let j=0;j<3;j++)b.round('plain',cream,x,y-.075+j*.027,z,.052,.021)
  }
  // A wind-scoured margin leaves the badge legible on each slope.
  const drift=i=>{
   const v=i/rows,u=.12+.055*Math.sin(i*.62+side)+.03*Math.cos(i*1.41)
   return [0,u*.61,u].map((a,j)=>{
    const [x,y,z]=at(side,a,v)
    return [x,y+[.11,.07,.014][j],z]
   })
  }
  for(let i=0;i<rows;i++)for(let j=0;j<2;j++){
   const a=drift(i),c=drift(i+1),p=[a[j],c[j],c[j+1],a[j+1]]
   b.face('plain',snow,...(side>0?p:p.reverse()))
  }
  for(const v of [0,1]){
   const [x,y,z]=at(side,1,v),top=at(side,0,v),base=sheer(z/half)
   const hem=[x*.74,base+.21,z],tie=[x*.57,y-.34,z]
   for(const p of [[top,at(side,.5,v),tie],[at(side,.5,v),[x,y,z],tie],[[x,y,z],hem,tie]]){
    b.face('canvas',cream,...p);b.face('canvas',cream,...p.reverse())
   }
   b.tube('oak',rope,[top,tie,hem],.026)
  }
 }
 for(const v of [0,1]){
  const [x,y,z]=at(1,0,v)
  for(const side of sides)b.tube('oak',0x9c6032,[[side*width(z/half)*.87,sheer(z/half),z],[x,y+.08,z]],.048)
 }
 b.tube('oak',rope,Array.from({length:rows+1},(_,i)=>at(1,0,i/rows)),.045)
 const z=(bow+(aft-bow)*.34)*half,x=-width(z/half)*.39,y=sheer(z/half)+.09,top=y+height+.65
 const stove=b.at(x,y,z)
 stove.round('plain',iron,0,0,0,.25,.61,.21,16)
 for(const h of [.09,.47,.61])stove.round('gilt',brass,0,h,0,.26,.023)
 stove.box('plain',0x191718,0,.15,.195,.35,.29,.065)
 for(let i=-2;i<=2;i++)stove.box('fire',0xff701b,i*.057,.19,.232,.035,.19,.01)
 b.round('plain',iron,x,y+.6,z,.092,top-y-.6)
 for(const h of [top-.38,top-.04])b.round('gilt',brass,x,h,z,.115,.036)
 b.round('plain',iron,x,top+.1,z,.19,.085,.04)
 for(const side of sides)b.round('plain',iron,x+.09*side,top-.02,z,.013,.15)
 const bed=b.at(-x,y,z+.3)
 bed.box('oak',0x795033,0,0,0,.68,.15,1.9)
 for(let i=0;i<18;i++)bed.tube('canvas',i%7?0x964c36:cream,[[-.31,.19,i*.1-.87],[0,.23,i*.1-.87],[.31,.19,i*.1-.87]],.074)
 bed.tube('canvas',cream,[[-.28,.31,-.75],[.28,.31,-.75]],.13)
 const embers=burning([['smoke',x,top+.08,z,.52,.08],['halo',x,y+.3,z+.32,1.2,.27],['wick',x,y+.32,z+.29,.11,.2]])
 // A broken fringe of skim along the waterline before the hard freeze.
 for(const side of sides)for(let i=0;i<30;i++){
  const t=i/16-.91,w=width(t)
  rime.tube('plain',0xc6e1ec,[[side*w*.89,.06,t*half],[side*(w+.12+.16*Math.sin(i*24)),.06,t*half+.08]],.052+.045*Math.cos(i*4))
 }
 const skim=rime.finish(palette)
 group.add(b.finish(palette),embers)
 root.add(group,skim)
 group.visible=skim.visible=false
 const point=new T.Vector3()
 return (s,time,day)=>{
  skim.visible=!!s.freezeWatch
  group.visible=!!s.winterCamp
  if(!group.visible)return
  const flicker=1+.025*Math.sin(time*11)+.03*Math.cos(time*7)
  if(sheet){
   sheet.emissive.setHex(0xff822c)
   sheet.emissiveIntensity=(.14+.94*(1-day))*flicker
  }
  if(lamps){
   root.localToWorld(point.set(x,y+.97,z+.37))
   lamps.move(point.x,point.y,point.z,15*flicker,1)
  }
 }
}
