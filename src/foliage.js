import * as T from 'three'
import {transcoder,adopt,queueUpload} from './surfaces.js'
import {loadKtx2Progressive} from './ktxStream.js'
import {PRI} from './streamQueue.js'

// Boughs, herbs and whole trees cut from pictures, stored foot first so that
// v is zero at the root. There is one upload of each sheet. Nothing is drawn
// from a sheet until its file has arrived.
const sheets=new Map()
export function plate(name){
 let t=sheets.get(name)
 if(t)return t
 t=new T.CompressedTexture([{data:new Uint8Array(4),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType)
 t.name=name
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.anisotropy=8
 // Foam is a set of three masks that tile; everything else is a picture.
 if(name==='foam')t.wrapS=t.wrapT=T.RepeatWrapping
 t.colorSpace=name==='foam'||name==='crowns.n'?T.NoColorSpace:T.SRGBColorSpace
 t.needsUpdate=true
 sheets.set(name,t)
 return t
}
let ready
export const foamGLSL=`
 uniform sampler2D foamMap;
 // White water breaks up into the picture's lace as it thins, instead of
 // fading: froth is how much of it there is, from 0 to 1.
 float suds(vec2 uv,vec2 drift,float froth){
  vec3 a=texture2D(foamMap,uv/4.+drift).rgb;
  vec3 b=texture2D(foamMap,uv.yx/8.-drift.yx*.5).rgb;
  float thick=smoothstep(.35,1.,froth);
  float web=mix(max(a.r*.8,b.g),max(max(a.b,b.b*.9),a.r*.7),thick);
  float edge=1.02-1.12*clamp(froth,0.,1.);
  return smoothstep(edge,edge+.42,web+.08)*smoothstep(0.,.1,froth);
 }
`
const folders={flame:'effects',foam:'effects'}
const NEAR_PLANTS=new Set(['sprays'])
export function loadPlants(renderer){
 if(typeof document==='undefined')return
 const ktx=transcoder(renderer)
 ready??=Promise.all(['sprays','herbs','garden','portraits','crowns.c','crowns.n','flame','foam'].map(async name=>{
  const t=plate(name)
  const path='/'+(folders[name]||'forest')+'/'+name+'.ktx2'
  try{
   await loadKtx2Progressive(ktx,path,{
    priorityLow:PRI.NEAR,
    priorityFull:NEAR_PLANTS.has(name)?PRI.NEAR:PRI.TOWN,
    afterCurtainLow:false,
    afterCurtainFull:true,
    onLow:tex=>queueUpload(()=>adopt(t,tex),'plant-lo:'+name),
    onFull:tex=>queueUpload(()=>adopt(t,tex),'plant-hi:'+name)
   })
  }catch(e){console.warn('Picture sheet '+name+' is missing',e.message)}
 }))
 return Promise.race([ready,new Promise(r=>setTimeout(r,300))])
}

// Sixteen boughs in rows of four: white pine, birch, maple and spruce, then
// old pine, golden birch, crimson maple and fir, then jack pine, aspen, oak
// and cedar, then red pine, a dead branch, elm and tamarack. A hair inside the tile, so
// the shader can still tell a tip from the root of the tile above.
export const bough=(form,u,v)=>[(form%4+.004+.992*u)/4,((form>>2)+.004+.992*v)/4]
// Thirty-two plants in eight rows of four.
export const herb=(kind,u,v)=>[(kind%4+.006+.988*u)/4,((kind>>2)+.006+.988*v)/8]
// Sixteen from the garden, in four rows.
export const bloom=(kind,u,v)=>[(kind%4+.006+.988*u)/4,((kind>>2)+.006+.988*v)/4]

// Mark a material as leaves, so the shared light passes sun through it and
// its thin parts survive into the small mipmaps.
export function leafy(m){
 m.defines={...m.defines,KW_LEAF:1}
 return m
}

// From the blades underfoot to the distant meadow, the stems turn together.
export const grassDye='mix(vec3(.61,1.01,.98),vec3(1.16,.93,.81),dryGrass)'

// A tuft of real blades one unit wide and tall, for the grass underfoot. They
// spring from their own roots, lean out, and bend over at the tip. Colour
// falls off to the damp dark between them.
export function sward(seed,count=22,{width=.03,reach=.42,wild=1}={}){
 let k=seed*7919+13
 const rnd=()=>((k=Math.imul(k^k>>>15,2246822507)+1831565813|0)>>>0)/4294967296
 const position=[],normal=[],color=[],index=[]
 for(let i=0;i<count;i++){
  const a=i*2.39996+rnd()*.8,r=reach*Math.sqrt((i+rnd())/count),x=Math.cos(a)*r,z=Math.sin(a)*r
  const b=a+(rnd()-.5)*2.2,c=Math.cos(b),s=Math.sin(b)
  const h=(.5+.5*rnd())*(1-.42*r/reach),lean=(.1+.42*rnd())*wild*h,w=width*(.55+.6*rnd())
  const turn=b+Math.PI/2+(rnd()-.5)*1.3,u=Math.cos(turn),v=Math.sin(turn)
  const dry=rnd()<.13,shade=.72+.5*rnd(),at=position.length/3
  const root=dry?[.032,.022,.011]:[.01,.016,.007],tip=dry?[.48,.29,.135]:[.16+.085*rnd(),.27,.076]
  for(const t of [0,.42,.78,1]){
   const out=lean*t*t,y=h*(t-.3*lean*t*t*t),wide=w*(t<.5?1.05-.23*t:1.82*(1-t)+.02)
   for(const side of t===1?[0]:[-1,1]){
    position.push(x+c*out+u*side*wide,y,z+s*out+v*side*wide)
    normal.push(c*.42+u*side*.35,.86,s*.42+v*side*.35)
    const f=t**1.17
    for(let j=0;j<3;j++)color.push((root[j]+(tip[j]-root[j])*f)*shade)
   }
  }
  index.push(at,at+1,at+2,at+2,at+1,at+3,at+2,at+3,at+4,at+4,at+3,at+5,at+4,at+5,at+6)
 }
 const g=new T.BufferGeometry()
 for(const [name,a] of Object.entries({position,normal,color}))g.setAttribute(name,new T.Float32BufferAttribute(a,3))
 g.setIndex(index)
 return g
}
