import * as T from 'three'
import {LIMIT, CELL} from '../shared/terrain.js'
import {seeded, townSites} from '../shared/rules.js'

const clamp = x => Math.min(1, Math.max(0,x))
const smooth = x => (3-2*x)*x*x
const lerp = (a,b,x) => a+(b-a)*x
const rng = seeded(75043)
const field = Float32Array.from({length: 256*256}, rng)
const read = (x,z) => field[(x&255)+256*(z&255)]
export function noise(x,z) {
  const i=Math.floor(x), j=Math.floor(z)
  const u=smooth(x-i), v=smooth(z-j)
  return lerp(lerp(read(i,j),read(i+1,j),u),lerp(read(i,j+1),read(i+1,j+1),u),v)
}

// A path is split into short runs with a width at each end. Broad scuffs
// break up the edges in the shader, and also thin out nearby grass tufts.
const paths = [
  [[-2.1,14,1],[-1.35,16,1.24],[.11,19,.88],[.34,23,1.17],[-.49,27,.75],
   [-.34,30,1.04],[.33,33,1.17],[0,35,.88],[-1,37,.49],[-2,38,0]],
  [[.2,31,.35],[4,29,.45],[9,28,.25],[11,28,0]],
  [[-.3,29,.45],[-3.6,28.8,.42],[-7,29,.29],[-10,29,0]],
  [[2,-26,1.64],[.2,-29,1.97],[.7,-33,1.34],[.46,-39,1.5],[3,-43,1.8],[4,-48,0]],
  [[-12,-32,1],[-6,-34,1.65],[.7,-32,1.5],[8,-34,1.3],[13,-32,1]],
  [[-8,-42,1.6],[-1,-40,1.72],[7,-40,1.29],[12,-41,0]]
]

// R bare earth, G forest duff, B water / fertility, A contact shadow.
// Shared by terrain shading and the scatter sampler. This uses absolute
// coordinates only. No frame-by-frame vegetation queries from the shader.
const step = CELL*.5
const width = LIMIT*2/step
const index = (x,z) => 4*(Math.floor((x+LIMIT)/step)+width*Math.floor((z+LIMIT)/step))
const floors = new WeakMap()
export function forestFloor(t) {
  if (floors.has(t)) return floors.get(t)
  const data = new Uint8Array(width*width*4)
  for(let z=0,i=0;z<width;z++) for(let x=0;x<width;x++,i+=4){
    const u=(x+.5)*step-LIMIT, v=(z+.5)*step-LIMIT
    const patch=noise(.19*u+.06*v,.22*v-.08*u)
    const grain=noise(u*.84,v*.84)
    const bank=noise(u*.066,v*.066)
    const wet = .47*patch+.32*bank+.21*grain
    const bald = smooth(clamp((.294-wet)*6.2))
    data[i] = 195*bald*(.26+.74*clamp((Math.abs(u)-3)/5+Math.abs(v-30)/12))
    data[i+2] = 255*clamp(.5+1.57*(wet-.5))
  }

  function paint(x,z,r,stamp) {
    const i0=Math.max(0,Math.floor((x-r+LIMIT)/step)), i1=Math.min(width,Math.ceil((x+r+LIMIT)/step))
    const j0=Math.max(0,Math.floor((z-r+LIMIT)/step)), j1=Math.min(width,Math.ceil((z+r+LIMIT)/step))
    for(let j=j0;j<j1;j++) for(let i=i0;i<i1;i++){
      const dx=(i+.5)*step-LIMIT-x, dz=(j+.5)*step-LIMIT-z
      stamp(4*(j*width+i),dx,dz)
    }
  }

  for(const path of paths) for(let k=1;k<path.length;k++){
    const [x,z,r]=path[k-1], [x1,z1,r1]=path[k]
    const dx=x1-x, dz=z1-z, length2=dx*dx+dz*dz
    paint(x,z,Math.sqrt(length2)+Math.max(r,r1)+.5,(i,u,v)=>{
      const t=clamp((u*dx+v*dz)/length2)
      const d=Math.hypot(u-t*dx,v-t*dz)
      const edge=lerp(r,r1,t)*.83+.29*(noise(1.6*(u+x),1.6*(v+z))-.5)+.145-data[i+2]/810
      data[i]=Math.max(data[i],255*smooth(clamp((edge-d)*2.1+.5)))
    })
  }
  for(const s of townSites) paint(s.x,s.z,5,(i,dx,dz)=>{
    data[i]=Math.max(data[i],220*clamp(1.53-Math.hypot(dx,dz)*.32))
  })
  const map = new T.DataTexture(data,width,width)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=map.needsUpdate=true
  let covered=false
  function contacts(nodes,felled,logs=[]){
    // The needle bed persists after a tree falls. Remove its dark footprint.
    if (covered) for (let i=3;i<data.length;i+=4) data[i]=0
    for(const n of nodes){
      const pine=n.type==='pine'
      const down=felled[n.id]>0
      const radius=n.s*(n.type==='rock'?(down?.71:1.31):pine?(down?.81:1.08):.8)
      // The first pass feeds the scatter sampler. Always use the pristine
      // footprints there so a loaded dig can't shift the seeded meadow.
      const standing=!covered||(felled[n.id]!==-1&&t.height(n.x,n.z)>n.y-1.1)
      paint(n.x,n.z,!covered&&pine?3.5*n.s:radius,(i,dx,dz)=>{
        const r=Math.sqrt(dx*dx+dz*dz)
        if (pine&&!covered) {
          const litter=smooth(clamp(1.25-r/(2.16*n.s)+.29*(noise(n.x+dx,n.z+dz)-.5)))
          data[i+1]=Math.max(data[i+1],litter*255)
        }
        if(standing && r<radius) {
          const shade=smooth(clamp((1-r/radius)*(pine?1.21:1.64)))
          data[i+3]=Math.max(data[i+3],shade*(down&&n.type==='rock'?157:255))
        }
      })
    }
    for(const l of logs){
      paint(l.x,l.z,3.1,(i,x,z)=>{
        const along=l.dx*x+l.dz*z-.24,side=l.dx*z-l.dz*x
        const d=Math.hypot(Math.max(0,Math.abs(along)-1.83),side)
        const shade=smooth(clamp(1-d/(l.hits?.82:.61)))
        data[i+3]=Math.max(data[i+3],shade*164)
      })
    }
    covered=true
    map.needsUpdate=true
  }
  const cover={map,contacts,at:index,data}
  floors.set(t,cover)
  return cover
}

// Small objects below the silhouette threshold. Packed as separate masks
// so grit can accumulate on the trail and needles only beneath the canopy.
export function fragments() {
  const rand=seeded(5021)
  const side=512, data=new Uint8ClampedArray(side*side*4)
  for(let i=0;i<data.length;i+=4)data[i+2]=data[i+3]=128
  for(let k=0;k<4900;k++){
    const pebble=k<2400, leaf=k>=4800
    const x=rand()*side, y=rand()*side, angle=rand()*Math.PI
    const c=Math.cos(angle), s=Math.sin(angle)
    const l=pebble?1+rand()**4*8:leaf?5+rand()*10:4+rand()*7
    const w=pebble?l*(.35+rand()*.59):leaf?l*.45:.7
    const tone=rand()
    for(let j=Math.floor(y-l);j<=y+l;j++) for(let i=Math.floor(x-l);i<=x+l;i++){
      const u=((i-x)*c+(j-y)*s)/l, v=((j-y)*c-(i-x)*s)/w
      const d=leaf?Math.abs(u)**1.33+Math.abs(v)**1.25:u*u+v*v
      if(d>1)continue
      const p=4*((i&511)+side*(j&511))
      if(pebble){
        data[p]=Math.sqrt(1-d)*255
        data[p+2]=.49*tone*255+(j-y)*-14+75
      }else{
        data[p+1]=Math.min(1,(1-d)*3)*255
        data[p+3]=leaf?(Math.abs(v)<.1?124:135+tone*117):tone*125
      }
    }
  }
  const tex=new T.DataTexture(new Uint8Array(data.buffer),side,side)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=tex.needsUpdate=true
  tex.anisotropy=4
  return tex
}
