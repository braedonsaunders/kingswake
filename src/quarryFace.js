import {newGround} from './newGround.js'
// The cliff itself is survey ground. Only its cracked skin comes loose.
// Cut four profiles from the same stone and mineral fields as the shore.
import {Object3D,Vector3} from 'three'
import {block,splitBlock} from './wildRocks.js'
import {cut,wall,wildGround} from '../shared/greatBeasts.js'

const {sin,cos,min,max,PI,abs}=Math
const clamp=t=>min(1,max(0,t))
function slab(i){
 const g=i%2?splitBlock(i>>1):block(83+i,false,i?18:8)
 // A cut face has a hard break at each edge. Preserve the seam
 // down the middle of a split boulder but shear the exposed cap.
 const pos=g.attributes.position
 for(let j=0;j<pos.count;j++){
  const y=pos.getY(j),x=pos.getX(j),z=pos.getZ(j)
  pos.setXYZ(j,x+.22*y*sin(i*7),y+.16*z*cos(i*11),z-.12*x)
 }
 if(i%2===0)g.computeVertexNormals()
 g.center()
 g.computeBoundingBox()
 const size=g.boundingBox.getSize(new Vector3())
 g.scale(2/size.x,2/size.y,2/size.z)
 const {position:p,normal:n,color:c}=g.attributes
 for(let j=0;j<p.count;j++){
  // Cool, light fractures under the old skin. The broken rims and
  // cracks get the same grey-green bloom as the back of a bank stone.
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
  const fresh=n.getX(j)<-.56||n.getY(j)>.46||n.getZ(j)>.71
  const shade=.96+.58*c.getY(j)
  const moss=!fresh&&y>-.31&&sin(x*6+z*7+i)+cos(y*9-z*3)>.93
  if(fresh)c.setXYZ(j,1.56,1.8,1.88)
  else if(moss)c.setXYZ(j,shade*.54,shade*.85,shade*.47)
  else c.setXYZ(j,shade,shade*.94,shade*.97)
 }
 return g
}

export function quarryFace(batch,chart,granite){
 const shapes=[0,1,2,3].map(i=>batch.group('Quarry granite',slab(i),granite,96,true))
 const chips=batch.group('Quarry scree',block(477,false,5),granite,320)
 const p=new Object3D(),courses=[],ground=new Map()
 function put(draw,x,y,z,w,h,d,angle,roll,pitch,tone=1){
  p.position.set(x,y,z)
  p.rotation.set(pitch,angle,roll,'ZXY')
  p.scale.set(w,h,d)
  p.updateMatrix()
  draw(p.matrix,tone)
 }
 // A vein runs through several courses. The lower stones tear free
 // first, then the upper ones follow in a fan across the floor.
 for(let i=0;i<5;i++){
  let y=6.3
  for(let j=0;j<3;j++){
   const k=i*3+j,h=.94+.13*cos(k*7)+.08*sin(i*11)
   courses.push({k,i,j,y:y+h,h,delay:.097*abs(i-2)+.17*j+.064*sin(k)})
   y+=1.78*h
  }
 }
 function floor(id,x,z){
  if(!ground.has(id))ground.set(id,chart.height(x,z))
  return ground.get(id)
 }
 function debris(id,x,z,r,t,count){
  for(let j=0;j<count;j++){
   const k=id*41+j,a=k*2.399,d=r*(.63+abs(sin(k*17))*.95)
   const dx=d*cos(a),dz=d*sin(a),s=.046+.17*abs(sin(k*23))**6
   const y=floor(k,x+dx,z+dz)+s*.18
   put(chips,x+dx*t,y+4*t*(1-t)*(.44+.72*abs(cos(k))),z+dz*t,s,s*.43,s*.81,
    a,4*(1-t)+.38*sin(a),.28*cos(a),1.73+.21*sin(5*k))
  }
 }
 const impacts=[],lastDust=[]
 const came=newGround((chart.source||chart).country)
 let shown=false,count=0,lastFall,version,previous,settle=0
 return (q,g)=>{
  const v=g.w?.province
  if(!v||(q.x-wall.x)**2+(q.z-wall.z)**2>215**2||!wildGround(v,cut)){
   if(shown){batch.begin();batch.end();shown=false;impacts.length=lastDust.length=0}
   return
  }
  const state=v.quarry,e=v.tracks?.['den:quarrywarden/0'],now=g.w.time
  const blocks=state?.blocks||[],fell=state?.fell,remain=e?.wind-now
  const falling=e?.wind&&e.move==='rockfall',throwing=e?.wind&&e.move==='heave'
  const age=fell?now-fell:falling?-remain:-Infinity
  const active=throwing||falling||fell&&age<1
  const change=came()?.(wall.x-25,wall.z-25,50)||blocks.length!==count||fell!==lastFall||version!==chart.version
  if(shown&&!change&&!active&&!previous)return
  if(change||!shown)ground.clear()
  batch.begin()
  for(const {i,j,k,y,h,delay} of courses){
   const t=clamp((age+1.29-delay)/(.76+.07*j))
   // Each stone accelerates about the low edge, then strikes separately.
   const arc=t*t,spread=sin(PI*t),rock=falling?.025*sin(now*21+k):0
   const z=wall.z+(i-2)*2.16+.14*sin(k*9)
   const x=wall.x-.31+.26*cos(i*11)+.13*sin(k*3)
   const endX=wall.x+1.29+j*2.35+.75*cos(k*5)
   const endZ=z+(j+.24)*sin(k*19+2)
   const low=floor(-k-1,endX,endZ)
   const height=y+(low+.16-y)*arc+.43*spread
   if(t>0&&t<1&&shown&&now>=(lastDust[k]||0)){
    if(t>.78){
     g.rockDust?.(endX,low,endZ,1.29)
     lastDust[k]=now+2
    }else if(t<.3&&j===2){
     g.rockDust?.(x+1,y-h,z,.48)
     lastDust[k]=now+.34
    }
   }
   // Small remnants stay at the foot. The top course breaks into the
   // solid cover in the authoritative list, which can omit occupied spots.
   const scale=1-clamp((t-.79)/.21)*(j===2?1:.68+.13*sin(k*8))
   if(scale>.001)put(shapes[k%4],x+(endX-x)*t*t+spread*.38*j,height,z+(endZ-z)*arc,
    scale*1.51,h*scale*1.29,scale*1.43,.41*sin(i*9)+.15*cos(k)+1.57*(i%2)+t*.5*sin(k),rock-.08*sin(k)-t*t*1.77,.073*cos(k*7)+t*.28*sin(i),1.27+.18*sin(k*13))
   if(t>.78)debris(30+k,endX,endZ,1.39,clamp((age+1.29-delay-.78*(.76+.07*j))/.64),8)
  }
  // A thrown stone keeps its profile through the pull, flight and landing.
  for(let i=0;i<max(2,blocks.length);i++){
   const b=blocks[i],flying=throwing&&i===blocks.length
   if(!b&&(i>1||fell))continue
   const turn=2.33*i+.66
   if(b){
    const newHit=shown&&i>=count&&(!fell||age<.55)
    if(newHit)g.rockDust?.(b.x,b.y,b.z,1.48)
    if(newHit)impacts[i]=now
    const t=clamp((now-(impacts[i]??-Infinity))/.58)
    const bounce=abs(sin(2*PI*t))*(1-t)
    put(shapes[i%4],b.x,b.y+.79+.19*bounce,b.z,1.07,1.09,1.04,turn,.1*sin(i*23)+.14*bounce,.11*cos(i*27),1.29)
    debris(i,b.x,b.z,1.54,t,17)
    if(t<1)settle=now+.12
    continue
   }
   if(falling){
    const t=clamp((age+1.14-.15*i)/.76)
    if(t<1){
     const s=1-t**5
     put(shapes[i],wall.x+1.11+2.6*t,9.36-2*t*t,wall.z+(i?1:-1)*(1.23+t),s,s,s,turn,-1.57*t,.11,1.29)
    }
    continue
   }
   const u=flying?clamp((2.65-remain)*.82):0,f=flying?clamp(1-remain/1.24):0
   const x=wall.x+1.11+(u?(e.x-wall.x-1.11)*u:0)
   const z=wall.z+(i?1.23:-1.23)*(1-u)+(u?(e.z-wall.z-1.16)*u:0)
   const y=9.36+(u?(e.y+3.55-9.36)*u:0)
   put(shapes[i],x+((e?.aim?.x??x)-x)*f,y+4*sin(f*PI)+((e?.aim?.y??y)+.79-y)*f,
    z+((e?.aim?.z??z)-z)*f,1.07,1.09,1.04,turn,2*PI*f,.11*cos(i*27),1.29)
  }
  batch.end()
  count=blocks.length;lastFall=fell;version=chart.version
  shown=true;previous=active||now<settle
 }
}
