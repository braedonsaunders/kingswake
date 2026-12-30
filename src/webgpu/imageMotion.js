import * as T from 'three/webgpu'
import {If,Loop,Break,bool,uniform,uniformArray,vec2,vec3,vec4,positionGeometry as pos,attribute,varying,abs,dot,max,min,length,normalize} from 'three/tsl'

// Things that carry their own pixels along. The resolve follows each box from
// where it stood last frame, so a ship under way or a passer-by keeps the
// detail that builds up over time, just like the ground does.
const carried=new Set(),most=9
// A passenger can go away with the whole ship, still parented to its
// deck. Motion history must not keep either alive, even on Low where
// the resolve never visits this list.
const forgotten=new FinalizationRegistry(c=>carried.delete(c))
export function carry(object,x,y,z,low=0){
 const c={ref:new WeakRef(object),half:new T.Vector3(x,(y-low)/2,z),mid:(y+low)/2,was:new T.Matrix4(),seen:-1}
 carried.add(c)
 forgotten.register(object,c)
 return object
}
// A crowd is too many for boxes. Whoever walks says where they are and how far
// they came since the last frame; it is painted small, as a map of what moved.
const PACE=8,crowdRoom=128,paces=new Float32Array(crowdRoom*PACE);let pacing=0
const strides=Array.from({length:crowdRoom},()=>({x:0,y:0,z:0,dx:0,dy:0,dz:0,tall:0,wide:0,far:0}))
export function pace(x,y,z,dx,dy,dz,tall=1.9,wide=.55){
 if(pacing>=crowdRoom||dx*dx+dy*dy+dz*dz>1)return
 const s=strides[pacing++];s.x=x;s.y=y;s.z=z;s.dx=dx;s.dy=dy;s.dz=dz;s.tall=tall;s.wide=wide
}
function matrixMoved(a,b){
 for(let i=0;i<16;i++)if(Math.abs(a[i]-b[i])>1e-5)return true
 return false
}

function walkers(u){
 const g=new T.InstancedBufferGeometry(),b=new T.InstancedInterleavedBuffer(paces,PACE).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3])
 g.setAttribute('stand',new T.InterleavedBufferAttribute(b,4,0));g.setAttribute('came',new T.InterleavedBufferAttribute(b,4,4))
 const stand=attribute('stand','vec4'),came=attribute('came','vec4')
 function card(vertex,colour){
  const material=new T.NodeMaterial()
  material.depthTest=material.depthWrite=material.toneMapped=false
  material.side=T.DoubleSide
  material.vertexNode=vec4(vertex.xy,0,vertex.w)
  material.fragmentNode=colour
  const mesh=new T.Mesh(g,material)
  mesh.frustumCulled=false
  return mesh
 }
 const side=u.viewTo.element(0),up=u.viewTo.element(1),mid=stand.xyz.add(vec3(0,came.w.mul(.5),0))
 const x=stand.w.add(came.w.mul(.5,abs(side.y)),abs(dot(came.xyz,side)))
 const y=stand.w.mul(abs(up.y).oneMinus()).add(.12,came.w.mul(.5,abs(up.y)),abs(dot(came.xyz,up)))
 const a=u.clipNow.mul(vec4(mid,1)),e=u.clipWas.mul(vec4(came.xyz,0))
 const m=card(u.clipNow.mul(vec4(mid.add(side.mul(x,pos.x),up.mul(y,pos.y)),1)),varying(vec4(e.xyw,a.w)))
 // Mark the shadow they drag across the ground as well.
 const cast=u.lightDir.xz.negate().mul(came.w).div(max(.2,u.lightDir.y))
 const fall=cast.mul(min(1,max(.01,length(cast)).reciprocal().mul(5)))
 const on=normalize(fall.add(vec2(.001,0))),off=vec2(on.y.negate(),on.x).mul(stand.w.add(.25),pos.x)
 const d=off.add(pos.y.lessThan(0).select(on.mul(-.6),fall.add(on.mul(.4))),came.xz.mul(pos.y))
 const at=stand.xyz.add(vec3(d.x,.02,d.y))
 const s=card(dot(stand.xyz,stand.xyz).greaterThan(1800).select(vec4(2,2,0,1),u.clipNow.mul(vec4(at,1))),vec4(0,0,0,-1))
 const scene=new T.Scene()
 scene.name='Walkers'
 m.renderOrder=1
 scene.add(s,m)
 return {scene,g,b}
}

export function trackMotion(graph,renderer,u,clipNow,clipWas,eyeWas,low){
 if(low)return ()=>{pacing=0}
 const matrices=()=>uniformArray(Array.from({length:most},()=>new T.Matrix4()))
 const scratch=new T.Matrix4(),flat=new T.OrthographicCamera(),clear=new T.Color()
 Object.assign(u,{clipNow:uniform(clipNow),clipWas:uniform(clipWas),walking:uniform(0),carriers:uniform(0,'int'),
  toBox:matrices(),boxWas:matrices(),unproject:uniform(new T.Matrix4()),reproject:uniform(new T.Matrix4()),handFrom:uniform(new T.Matrix4())})
 const cards=walkers(u)
 graph.pass('walkers',{reads:[],writes:['walked'],budget:.1,draw({write}){
  const target=write('walked')
  if(!u.walking.value){renderer.initRenderTarget(target);return}
  const auto=renderer.autoClear,alpha=renderer.getClearAlpha()
  renderer.getClearColor(clear)
  renderer.setRenderTarget(target)
  try{
   renderer.autoClear=true
   renderer.setClearColor(0,0);renderer.render(cards.scene,flat)
  }finally{renderer.autoClear=auto;renderer.setClearColor(clear,alpha)}
 }})
 const strideOrder=[]
 function march(x,y,z){
  let n=0,m=0
  for(let i=0;i<pacing;i++){
   const s=strides[i];s.x-=x;s.y-=y;s.z-=z;const far=s.x*s.x+s.y*s.y+s.z*s.z
   // A swimmer can still see a ladder and its climber. Do not draw
   // motion cards for the people walking above the lake or beyond sight.
   if(u.under.value?far>16*16||s.y+y>1.6:far>90*90)continue
   s.far=far;strideOrder[m++]=s
  }
  pacing=0;strideOrder.length=m
  for(let i=1;i<m;i++){const v=strideOrder[i];let j=i-1;while(j>=0&&strideOrder[j].far<v.far){strideOrder[j+1]=strideOrder[j];j--}strideOrder[j+1]=v}
  for(let i=0;i<m;i++){
   const s=strideOrder[i],o=n++*PACE
   paces[o]=s.x;paces[o+1]=s.y;paces[o+2]=s.z;paces[o+3]=s.wide;paces[o+4]=s.dx;paces[o+5]=s.dy;paces[o+6]=s.dz;paces[o+7]=s.tall
  }
  u.walking.value=n?1:0;if(!n)return
  cards.b.needsUpdate=true;cards.g.instanceCount=n
 }
 const near=[],first=[],shift=new T.Matrix4(),box=new T.Matrix4()
 let round=0
 function follow(x,y,z){
  round++
  near.length=0
  for(const c of carried){
   const object=c.ref.deref()
   if(!object?.parent)continue
   let shown=object.visible
   for(let p=object.parent;shown&&p;p=p.parent){shown=p.visible;if(!p.parent)shown&&=p.isScene}
   if(!shown)continue
   object.updateWorldMatrix(true,false)
   const m=object.matrixWorld.elements
   c.distance=(m[12]-x)**2+(m[14]-z)**2
   const fresh=c.seen!==round-1
   c.seen=round
   if(fresh)c.was.copy(object.matrixWorld)
   c.moved=!fresh&&matrixMoved(m,c.was.elements)
   if(c.moved&&c.half.x<1&&c.distance<90**2){const w=c.was.elements;pace(m[12],m[13],m[14],m[12]-w[12],m[13]-w[13],m[14]-w[14],c.half.y*2,c.half.x)}
   if(c.moved&&c.distance<240**2)near.push(c)
   else c.was.copy(object.matrixWorld)
  }
  near.sort((a,b)=>a.distance-b.distance)
  const n=Math.min(most,near.length)
  // A hull holds its crew, so ask the small boxes first.
  first.length=n;for(let i=0;i<n;i++)first[i]=near[i];first.sort((a,b)=>a.half.x-b.half.x)
  for(let i=0;i<n;i++){
   const {ref,half,mid,was}=first[i]
   shift.makeTranslation(x,y,z)
   box.copy(ref.deref().matrixWorld).invert().multiply(shift)
   u.boxWas.array[i].multiplyMatrices(clipWas,scratch.makeTranslation(-eyeWas.x,-eyeWas.y,-eyeWas.z)).multiply(was).multiply(box)
   u.toBox.array[i].makeScale(1/half.x,1/half.y,1/half.z).multiply(scratch.makeTranslation(0,-mid,0)).multiply(box)
  }
  for(const c of near)c.was.copy(c.ref.deref().matrixWorld)
  u.carriers.value=n
 }
 return (at,gone,hold)=>{
  const {x,y,z}=at
  follow(x,y,z);march(x,y,z)
  u.unproject.value.copy(clipNow).invert()
  u.reproject.value.multiplyMatrices(clipWas,scratch.makeTranslation(gone.x,gone.y,gone.z)).multiply(u.unproject.value)
  if(hold?.swayed)u.handFrom.value.copy(hold.swayed)
  else u.handFrom.value.identity()
 }
}

export function retrace(u,near,pick,lake,motion,walked,depth,viewZ,hand,texel,screenUV){
 const xy=screenUV.mul(vec2(2,-2)).add(vec2(-1,1)),clip=vec4(xy,near,1)
 const previous=v=>v.xy.div(v.w).mul(vec2(.5,-.5)).add(.5)
 const uv=screenUV.sub(motion.sample(pick).level(0).xy.mul(vec2(.5,-.5))).toVar()
 const strider=bool(false).toVar(),trodden=bool(false).toVar(),uncovered=bool(false).toVar()
 If(near.lessThan(hand),()=>{
  uv.assign(previous(u.handFrom.mul(vec4(xy,near.div(hand),1))))
 }).Else(()=>{
  const q=u.reproject.mul(clip).toVar()
  If(u.carriers.greaterThan(0).and(lake.lessThan(4.5)),()=>{
   const world=u.unproject.mul(clip),at=world.div(world.w)
   Loop(u.carriers,({i})=>{
    const d=abs(u.toBox.element(i).mul(at).xyz)
    If(max(d.x,max(d.y,d.z)).lessThanEqual(1),()=>{
     q.assign(u.boxWas.element(i).mul(at));strider.assign(true);Break()
    })
   })
  })
  If(u.walking.greaterThan(.5),()=>{
   const d=walked.sample(pick).level(0),far=viewZ(near)
   trodden.assign(d.a.notEqual(0))
   If(strider.not().and(d.a.greaterThan(0)).and(abs(far.sub(d.a)).lessThan(.75)),()=>{
    q.subAssign(vec4(d.xy,0,d.z).div(far));strider.assign(true)
   })
  })
  If(strider,()=>{uv.assign(previous(q))})
  // The nearest depth can be a rope a texel away. Check the previous
  // depth at that rope, taking both frames' projection offsets into account.
  const there=pick.add(uv.sub(screenUV),u.oldJitter).sub(u.jitter.mul(texel))
  const should=viewZ(q.z.div(q.w).clamp(hand,.99999)),was=viewZ(depth.sample(there).level(0).r)
  // Reject background history as the edge of a moving object crosses a
  // pixel, and foreground history as it recedes. Both depths are linear.
  const gap=abs(was.sub(should)),tolerance=max(.065,should.mul(.035))
  uncovered.assign(was.lessThan(0).or(gap.greaterThan(tolerance).and(near.lessThan(.99999).or(was.lessThan(500)))))
 })
 return {uv,strider,trodden,uncovered}
}
