// One torsion engine for the rail, the foredeck and the war-hulk towers.
// Its origin is the foot of the carriage. Yaw and the shot still belong
// to the gun crew, with the same seat and muzzle as every other mount.
import * as T from 'three'
import {Mason,sides,tau} from './portsMason.js'
import {lathe} from './timbers.js'
const {sin,cos,min,max}=Math
const wood=0x72492c,oak=0x533123,dark=0x362622,iron=0x423d37,edge=0xa37846,rope=0xb59260
const axle=(b,c,a,z,r,y=0,at=0,n=12)=>b.tube('oak',c,[[a,y,at],[z,y,at]],r,n)
const pivot=.37,seat=-.31,drum=.57,rest=.43

function frame(b){
 for(const e of sides){
  const x=.342*e
  b.beam('oak',oak,[x,.114,-.62],[x,.114,.79],.167,.184)
  b.beam('oak',wood,[x,.19,-.48],[x,1.04,-.48],.134)
  b.beam('oak',dark,[x,.15,.31],[x,.92,-.46],.114,.116)
  for(const z of [-.54,.18,.73])b.beam('oak',iron,[x,.116,z-.04],[x,.116,z+.04],.18,.2)
  for(const y of [.52,.9,1])b.beam('oak',iron,[x,y-.031,-.48],[x,y+.031,-.48],.146)
  for(const [y,z] of [[.51,-.48],[.9,-.48],[.12,.17],[.12,.73]]){
   axle(b,edge,x,x+e*.097,.023,y,z,7)
  }
  // A cheek on each end of the twisted skein holds its winding bar.
  for(const [a,f,r,c] of [[.22,.38,.193,oak],[.38,.45,.176,iron],[.45,.465,.131,edge],[.465,.51,.079,iron]]){
   axle(b,c,e*a,e*f,r,pivot,seat,18)
  }
  b.beam('oak',dark,[e*.486,.242,-.433],[e*.486,.498,-.187],.048)
  b.beam('oak',oak,[x,.13,drum],[x,.397,drum],.111,.147)
  axle(b,iron,x,x+e*.083,.092,.32,drum)
 }
 for(const z of [-.526,.64])b.beam('oak',wood,[-.38,.11,z],[.38,.11,z],.16,.16)
 axle(b,dark,-.439,.439,.104,.92,-.51)
 for(let i=-5;i<=5;i++)axle(b,i%3?rope:0x927044,i*.04-.018,i*.04+.018,.12,.92,-.51)
 for(let j=0;j<12;j++){
  const helix=Array.from({length:15},(_,i)=>{
   const x=(i-7)*.036,t=x*5.4+j*tau/12
   return [x,pivot+.118*cos(t),seat+.118*sin(t)]
  })
  b.tube('oak',j%2?rope:0x98754f,helix,.033,6)
 }
 b.beam('oak',iron,[.33,.195,.73],[.481,.436,.622],.055)
}

function wheel(b){
 axle(b,wood,-.55,.55,.071)
 for(let i=-6;i<=6;i++)axle(b,rope,i*.035-.016,i*.035+.016,.09)
 for(const x of [-.23,.23,.424])axle(b,iron,x-.022,x+.022,.119)
 for(let i=0;i<14;i++){
  const a=i*tau/14
  b.beam('oak',edge,[.424,.1*sin(a),.1*cos(a)],[.424,.153*sin(a+.15),.153*cos(a+.15)],.044,.032)
 }
 for(const e of sides){
  b.beam('oak',oak,[e*.515,-.24,0],[e*.515,.24,0],.052)
  axle(b,iron,e*.49,e*.56,.054)
  axle(b,wood,e*.515,e*.661,.031,e*.201)
 }
}

function arm(b){
 for(let j=-1;j<=1;j++)b.beam('oak',j?wood:dark,[.066*j,0,-.207],[.066*j,0,1.13],.064,.145)
 for(const z of [-.16,.2,.65,.943]){
  b.beam('oak',iron,[0,0,z-.034],[0,0,z+.034],.213,.161)
  axle(b,edge,-.118,.118,.021,0,z,8)
 }
 for(let j=0;j<5;j++)b.tube('oak',rope,[[0,0,.72+j*.031],[0,0,.749+j*.031]],.124,12)
 // The cup sits level when the pawl is home. Its rim clears the
 // padded stop as the arm swings up.
 lathe(b,'oak',oak,0,0,1.104,[[.07,-.06],[.161,.022],[.219,.153],[.221,.19],[.18,.188],[.138,.07],[0,.045]],20)
 lathe(b,'oak',iron,0,0,1.104,[[.213,.126],[.229,.138],[.229,.174],[.216,.178]],20)
 for(let j=0;j<12;j++){
  const t=j*tau/12
  b.tube('oak',edge,[[.216*sin(t),.153,1.104+.216*cos(t)],[.239*sin(t),.153,1.104+.239*cos(t)]],.014,5)
 }
}

function stone(b){
 lathe(b,'oak',0x898881,0,.237,1.104,Array.from({length:11},(_,i)=>[.179*sin(i*tau/20),-.173*cos(i*tau/20)]),16)
}

// Tarred pot with copper bands and a tow fuse in the stopper.
// The same release and rewind move the prize and Brass Tooth's own cup.
function pitch(b){
 const z=1.104
 lathe(b,'oak',0x8c3923,0,0,z,[[.076,.08],[.151,.15],[.174,.269],[.1,.382],[.094,.435],[0,.438]],16)
 for(const [r,y] of [[.164,.18],[.158,.3],[.104,.392]]){
  lathe(b,'oak',0xd29452,0,y,z,[[r-.023,-.019],[r+.009,-.01],[r+.01,.014],[r-.024,.024]],16)
 }
 b.tube('oak',rope,[[0,.428,z],[.009,.48,z],[.039,.502,z],[.085,.494,z]],.021,6)
}

const models=new Map()
function model(build){
 if(!models.has(build)){
  const b=new Mason()
  build(b)
  const g=b.batches.oak.geometry()
  g.userData.shared=true
  g.computeBoundingSphere()
  models.set(build,g)
 }
 return models.get(build)
}
export const carriage=()=>model(frame)

const base=new T.Matrix4(),pose=new T.Matrix4(),turn=new T.Matrix4(),tiny=new T.Vector3(.001,.001,.001)
// A battery shares three instance buffers. A ready engine needs no
// updates until trained or fired. Never integrate from a frame count.
export function throwingGear(root,parts,palette){
 const posts=parts.filter(p=>p.thrower)
 if(!posts.length)return
 const load=parts.pitch?pitch:stone
 const meshes=[arm,load,wheel].map(build=>{
  const m=new T.InstancedMesh(model(build),build===load?palette.dressed:palette.oak,posts.length)
  m.name='Catapult '+build.name
  m.castShadow=m.receiveShadow=true
  root.add(m)
  return m
 })
 const [arms,stones,winches]=meshes
 function update(dt){
  let dirty=false
  for(const [i,p] of posts.entries()){
   const yaw=p.obj?p.obj.rotation.y:p.rotY
   if(p.lastYaw===yaw&&p.released==null&&!p.kick&&!p.moving)continue
   p.lastYaw=yaw
   dirty=true
   if(p.obj){
    p.obj.updateMatrix()
    base.multiplyMatrices(p.obj.matrix,p.thrower.matrix)
   }else parts.broad.getMatrixAt(p.idx,base)
   const age=p.released??3
   const throwAt=min(1,age/.195),wind=max(0,min(1,(age-.46)/1.72))
   const wound=wind*wind*(3-2*wind),angle=rest+1.215*(throwAt*throwAt-wound)
   pose.makeTranslation(0,pivot,seat).multiply(turn.makeRotationX(-angle))
   pose.premultiply(base)
   arms.setMatrixAt(i,pose)
   if(age>.158&&age<2.18)pose.scale(tiny)
   stones.setMatrixAt(i,pose)
   pose.makeTranslation(0,.32,drum).multiply(turn.makeRotationX(wound*tau*2))
   winches.setMatrixAt(i,pose.premultiply(base))
   if(p.released!=null)p.released=age>=2.18?null:age+dt
  }
  if(dirty)for(const m of meshes)m.instanceMatrix.needsUpdate=true
 }
 update(0)
 // Allow full traverse, recoil and arc without rebuilding bounds each tick.
 for(const m of meshes){m.computeBoundingSphere();m.boundingSphere.radius+=5}
 return update
}
