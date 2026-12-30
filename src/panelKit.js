import * as T from 'three'
import {skin,pair} from './surfaces.js'
import {snowOn} from './seasonView.js'
import {sashGlass} from './glazing.js'

// What the panels of a hand-built house are cut from. Every shape goes into one
// batch for each material, in metres, with the grain along the longest side, so
// that a whole house can be laid together and drawn in a few strokes.
const {PI,sin,cos,hypot,abs,min,max,round,floor}=Math
const real=typeof document!=='undefined'
let stores
export function stuff(){
 if(stores)return stores
 const make=(name,o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.86,name:'House · '+name,...o})
 const wood=make('wood'),paint=make('paint',{roughness:.6}),stone=make('stone',{roughness:.94}),brick=make('brick',{roughness:.97}),plaster=make('plaster',{roughness:.96})
 const roof=make('roof'),slate=make('slate'),metal=make('metal',{roughness:.45,metalness:.65})
 if(real){
  for(const m of [wood,roof])skin(m,'timber',{unit:[.5,.5/.75],tone:[.94,.9,.84],own:.16,bump:1})
  skin(stone,'cottage',{unit:1,tone:[.62,.56,.47],own:.5,bump:1.5})
  skin(brick,'brick',{unit:1,tone:[.62,.36,.27],own:.45,bump:1.3})
  skin(plaster,'plaster',{unit:1,tone:[.9,.87,.8],own:.1,bump:1.1})
  skin(slate,'slate',{unit:1.5,tone:[.84,.8,.76],own:.6,bump:.9})
  // Paint hides the stains of the board under it, but not its grain.
  const coat=new T.DataTexture(new Uint8Array([255,255,255,150]),1,1);coat.colorSpace=T.SRGBColorSpace;coat.needsUpdate=true
  Object.assign(paint,{map:coat,normalMap:pair('timber',[.5,.5/.75])[1],roughness:1,defines:{...paint.defines,KW_PACKED:1}});paint.normalScale.setScalar(.55)
 }
 // Small things are left out at a distance, so they are kept apart from the rest.
 const fine=m=>{const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.name=m.name+' · small';c.userData={fine:true};return c}
 stores={wood,paint,stone,brick,plaster,roof,slate,metal,glass:sashGlass(),woodFine:fine(wood),paintFine:fine(paint),metalFine:fine(metal)}
 snowOn(roof);snowOn(slate)
 return stores
}
const shades=new Map()
const tint=c=>{let q=shades.get(c);if(!q)shades.set(c,q=new T.Color(c));return q}
// A number between nothing and one that is always the same for the same place.
export const dice=(a,b=0,c=0)=>{const n=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return n-floor(n)}

// Colours that come out of a pot. Everything else shows the wood.
export const coats=new Set()

export class Kit{
 constructor(from,x=0,y=0,z=0,turn=0){
  this.batches=from?.batches||{}
  const q=turn/(PI/2),r=round(q),exact=abs(q-r)<1e-9,c=exact?[1,0,-1,0][r&3]:cos(turn),s=exact?[0,1,0,-1][r&3]:sin(turn)
  if(from){
   this.x=from.x+from.c*x+from.s*z;this.y=from.y+y;this.z=from.z-from.s*x+from.c*z
   this.c=from.c*c-from.s*s;this.s=from.s*c+from.c*s;this.small=from.small
  }else Object.assign(this,{x,y,z,c,s})
 }
 // The same batches, in a frame of their own.
 at(x,y,z,turn=0){return new Kit(this,x,y,z,turn)}
 // For whatever nobody misses from the other side of the garden.
 get detail(){const k=new Kit(this);k.small=true;return k}
 vertex(g,color,k,p,n,u,v){
  g.p.push(this.x+p[0]*this.c+p[2]*this.s,this.y+p[1],this.z+p[2]*this.c-p[0]*this.s)
  g.n.push(n[0]*this.c+n[2]*this.s,n[1],n[2]*this.c-n[0]*this.s)
  g.u.push(u,v);g.c.push(min(1,color.r*k),min(1,color.g*k),min(1,color.b*k))
  return g.p.length/3-1
 }
 batch(m,color){
  if(m==='wood'&&coats.has(color))m='paint'
  if(this.small&&(m==='wood'||m==='paint'||m==='metal'))m+='Fine'
  return this.batches[m]??={p:[],n:[],u:[],c:[],i:[]}
 }
 // Any flat piece, its corners the way round one sees them. uv gives each corner
 // its place on the scan; without it the first side is the way the grain runs.
 face(m,color,pts,uv,k=1){
  const g=this.batch(m,color),[a,b,c]=pts,d=pts[pts.length-1]
  const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],h=pts.length>3?[c[0]-b[0],c[1]-b[1],c[2]-b[2]]:f
  const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
  let n=cross(e,f),l=hypot(...n);if(l<1e-7){n=cross(e,h);l=hypot(...n)}
  if(l<1e-7)return
  n=n.map(v=>v/l)
  const col=tint(color),le=hypot(...e)||1,E=e.map(v=>v/le),F=cross(n,E),start=g.p.length/3
  pts.forEach((p,i)=>{
   let u,v
   if(uv)[u,v]=typeof uv==='function'?uv(p):uv[i]
   else{const r=[p[0]-a[0],p[1]-a[1],p[2]-a[2]];u=r[0]*E[0]+r[1]*E[1]+r[2]*E[2];v=r[0]*F[0]+r[1]*F[1]+r[2]*F[2]}
   this.vertex(g,col,k,p,n,u,v)
  })
  for(let i=2;i<pts.length;i++)g.i.push(start,start+i-1,start+i)
 }
 // A sawn piece, measured from its middle. leave lists the faces nobody sees:
 // l r left and right, d u below and above, b f back and front.
 box(m,color,x,y,z,w,h,d,leave='',k=1){
  const l=x-w/2,r=x+w/2,o=y-h/2,t=y+h/2,b=z-d/2,f=z+d/2
  const phase=dice(x*3.1+y,z*7.7,w+h*2),q=dice(z+w,y*5.3,x)
  const along=w>=h&&w>=d?0:h>=d?1:2
  const uv=m==='stone'||m==='plaster'||m==='brick'?p=>[p[0]+p[2]+phase,p[1]+q]:along===0?p=>[p[0]+phase,p[1]+p[2]*.9+q]:along===1?p=>[p[1]+phase,p[0]+p[2]*.9+q]:p=>[p[2]+phase,p[1]+p[0]*.9+q]
  const put=(name,shade,...pts)=>{if(!leave.includes(name))this.face(m,color,pts,uv,k*shade)}
  put('f',1,[l,o,f],[r,o,f],[r,t,f],[l,t,f])
  put('b',1,[r,o,b],[l,o,b],[l,t,b],[r,t,b])
  put('r',1,[r,o,f],[r,o,b],[r,t,b],[r,t,f])
  put('l',1,[l,o,b],[l,o,f],[l,t,f],[l,t,b])
  put('u',1,[l,t,f],[r,t,f],[r,t,b],[l,t,b])
  put('d',.86,[l,o,b],[r,o,b],[r,o,f],[l,o,f])
 }
 // A stick from a to b, w across and d deep; deep is as near upright as it can be.
 beam(m,color,a,b,w,d,k=1,ends=true){
  const v=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=hypot(...v);if(n<1e-4)return
  const dir=v.map(q=>q/n),flat=hypot(dir[0],dir[2]),sx=flat>1e-4?[-dir[2]/flat,0,dir[0]/flat]:[1,0,0]
  const up=[sx[1]*dir[2]-sx[2]*dir[1],sx[2]*dir[0]-sx[0]*dir[2],sx[0]*dir[1]-sx[1]*dir[0]],sg=up[1]<0?-1:1
  const pt=(o,i,j)=>[0,1,2].map(q=>o[q]+sx[q]*i*w/2+up[q]*sg*j*d/2),ph=dice(a[0]*3+b[1],a[2]*5+b[0],n)
  const side=(i,j,p,q,across)=>{
   const A=pt(a,i,j),B=pt(b,i,j),C=pt(b,p,q),D=pt(a,p,q)
   this.face(m,color,[A,B,C,D],[[ph,ph],[ph+n,ph],[ph+n,ph+across],[ph,ph+across]],k)
  }
  const f=sg>0?-1:1
  // Four sides, wound so that they face away from the core.
  const wind=(i,j,p,q,across)=>f>0?side(i,j,p,q,across):side(p,q,i,j,across)
  wind(-1,1,1,1,w);wind(1,-1,-1,-1,w);wind(1,1,1,-1,d);wind(-1,-1,-1,1,d)
  if(ends){
   const e=[[-1,-1],[1,-1],[1,1],[-1,1]],A=e.map(([i,j])=>pt(a,i,j)),B=e.map(([i,j])=>pt(b,i,j))
   const F=sg>0?[A,B.reverse()]:[A.reverse(),B]
   for(const q of F)this.face(m,color,q,null,k*.9)
  }
 }
 // A round stick lying along x, for logs. Its courses run on from bay to bay.
 log(color,x0,x1,y,z,r,{sides=8,caps='',end=0xb89a72,u=0,v=0,along='x',k=1}={}){
  // Along y or z the other two places are given in y and z all the same.
  const g=this.batch('wood'),col=tint(color),put=along==='x'?(x,s,c)=>[x,y+r*s,z+r*c]:along==='z'?(x,s,c)=>[z+r*c,y+r*s,x]:(x,s,c)=>[y+r*c,x,z+r*s]
  const nor=along==='x'?(s,c)=>[0,s,c]:along==='z'?(s,c)=>[c,s,0]:(s,c)=>[c,0,s],turned=along==='z'
  let last
  for(let i=0;i<=sides;i++){
   const a=(i+.5)*2*PI/sides,s=sin(a),c=cos(a),w=v+i/sides*.72,n=nor(s,c)
   const A=this.vertex(g,col,k,put(x0,s,c),n,x0+u,w),B=this.vertex(g,col,k,put(x1,s,c),n,x1+u,w)
   if(i)turned?g.i.push(last,A,B,last,B,last+1):g.i.push(last,B,A,last,last+1,B)
   last=A
  }
  for(const e of caps){
   const x=e==='-'?x0:x1,out=e==='-'?-1:1,pts=[]
   for(let i=0;i<sides;i++){const a=(i+.5)*2*PI/sides*out*(turned?1:-1);pts.push(put(x,sin(a),cos(a)))}
   this.face('wood',end,pts,p=>[p[0]*.6+p[2]*.6,p[1]],.95)
  }
 }
 // Turned work: a list of radius and height from the bottom up.
 lathe(m,color,x,y,z,profile,n=10,k=1){
  const g=this.batch(m,color),col=tint(color);let last
  profile.forEach(([r,h],j)=>{
   const [a,b]=[profile[max(0,j-1)],profile[min(profile.length-1,j+1)]],dy=b[1]-a[1],dr=a[0]-b[0],l=hypot(dy,dr)||1,row=[]
   for(let i=0;i<=n;i++){const t=i*2*PI/n,s=sin(t),c=cos(t);row.push(this.vertex(g,col,k,[x+r*s,y+h,z+r*c],[s*dy/l,dr/l,c*dy/l],h,t*r))}
   if(last)for(let i=0;i<n;i++)g.i.push(last[i],last[i+1],row[i+1],last[i],row[i+1],row[i])
   last=row
  })
 }
 // An upright slice of wall between two heights at each end, seen from one or both sides.
 slice(m,color,[x0,x1,a0,a1,b0,b1],z,back,{grain=false,u=0,v=0,k=1}={}){
  const uv=grain?p=>[p[1]+u,p[0]+v]:p=>[p[0]*(back?-1:1)+u,p[1]*12/11+v]
  const pts=[[x0,a0,z],[x1,a1,z],[x1,b1,z],[x0,b0,z]]
  this.face(m,color,back?pts.reverse():pts,uv,k)
 }
 finish(){
  const out=new T.Group(),mats=stuff()
  for(const [name,b] of Object.entries(this.batches)){
   if(!b.i.length)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2))
   g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
   g.setIndex(b.i)
   const m=new T.Mesh(g,mats[name])
   m.castShadow=name!=='glass'&&!name.endsWith('Fine');m.receiveShadow=true
   out.add(m)
  }
  return out
 }
}
