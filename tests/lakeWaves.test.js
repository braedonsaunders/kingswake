import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bands,gains,modes,probes,rate,rebuild,weather} from '../src/webgpu/lakeModes.js'
import {makeLine} from '../src/line.js'
import {seeded} from '../shared/rules.js'
import {Scene} from 'three/webgpu'
import {makeSplashes} from '../src/splashes.js'
import {waveTrain} from '../src/highseasFields.js'
import {shelter} from '../src/webgpu/lakeShelter.js'
import {origins,radius} from '../src/webgpu/lakeGrid.js'
import {course} from '../src/webgpu/lakeCurrent.js'
import {exposure,seaField} from '../src/webgpu/waterSea.js'

test('short chop at Callander washes the landing without the breakers of exposed points',()=>{
 const field=seaField()
 function shore(x,z,time,offset=0){
  field.update(x+offset,z,time)
  const sea=field.sample(x,z)
  return {height:sea.height,train:exposure(field,x,z,sea.direction)}
 }
 const bay=shore(36961,3781,610)
 assert.ok(bay.train<.1)
 for(const [x,z] of [[32270.6,-8982.4],[34861.8,-5407.6]]){
  const point=shore(x,z,375)
  assert.ok(point.height<bay.height&&point.train>.9)
 }
 // A step across a sea grid boundary cannot move the wash.
 const rock=shore(12999,-5487,900,-28)
 assert.ok(rock.train>.3&&rock.train<.9)
 assert.equal(shore(12999,-5487,900,28).train,rock.train)
})

const tau=Math.PI*2
function observer(){
 const layers=modes(),storm={value:1},calm={value:0}
 const fft={layers,update(t,dt,timing,w){rebuild(layers,w)}}
 const chart={ports:[],fast:()=>-9,height:()=>-9}
 const train=waveTrain(chart,'high',{storm,calm},fft)
 return {update:(camera,t,world)=>train.update(.1,camera,t,{},1,world),sample:train.wave}
}

test('a fixed observer and another arriving at 40 m/s agree within one millimetre',()=>{
 const a=observer(),b=observer()
 let worst=0
 for(let i=0;i<=120;i++){
  const time=375+i/10,x=30400,z=-2800
  a.update({position:{x,z}},i/10,time)
  b.update({position:{x:x-480+i*4,z}},i/10+637,time)
  for(let j=-3;j<=3;j++){
   const left=a.sample(x+j,z,i/10),right=b.sample(x+j,z,i/10+637)
   worst=Math.max(worst,Math.abs(left-right))
  }
 }
 assert.ok(worst<.001,String(worst))
 assert.deepEqual(course(30400,-2800),[0,0])
 assert.deepEqual(course(0,0),[0,0])
 assert.ok(Math.hypot(...course(-3449,-11569))>.9)
})

test('each octave has its own dispersion clock and the tile bands do not overlap',()=>{
 const waves=modes().flat()
 // A longer repeat must still fit on the Low and Balanced grids.
 for(const {span,short} of bands)assert.ok(span/short<128/2)
 for(const w of waves){
  const {short,long}=bands[w.band],length=tau/Math.hypot(w.kx,w.kz)
  assert.ok(length>=short&&length<long)
 }
 for(const target of [1,5,20,60]){
  const wave=waves.reduce((a,b)=>Math.abs(tau/Math.hypot(a.kx,a.kz)-target)<Math.abs(tau/Math.hypot(b.kx,b.kz)-target)?a:b)
  const k=Math.hypot(wave.kx,wave.kz),speed=wave.omega/k
  assert.ok(Math.abs(speed/Math.sqrt(9.81*target/tau)-1)<.05,target+' m: '+speed)
  assert.ok(Math.abs(rate(k/4)*2-wave.omega)<1e-10)
 }
})

test('at least four fifths of wave energy travels inside the downwind 45 degree fan',()=>{
 const layers=modes()
 let least=1
 for(let t=0;t<2400;t+=17){
  const w=weather(t)
  rebuild(layers,w)
  for(const list of layers){
   let all=0,along=0
   for(const q of list){
    const energy=(q.a*(1-w.f)+q.b*w.f)**2
    all+=energy
    if(q.nx*Math.sin(w.yaw)-q.nz*Math.cos(w.yaw)>=Math.SQRT1_2)along+=energy
   }
   least=Math.min(least,along/all)
  }
 }
 assert.ok(least>=.8,String(least))
})

// Evaluate the full inverse Fourier sum directly at the four texels
// either side of a vertex. This is independent of the hull's short list.
function vertex(layers,wind,t,x,z,gain){
 let h=0,dx=0,dz=0
 for(let i=0;i<3;i++){
  const band=bands[i],step=band.span/256
  const u=x/step-Math.floor(x/step),v=z/step-Math.floor(z/step)
  for(const q of layers[i]){
   const amp=gain[i]*(q.a+(q.b-q.a)*wind.f)
   if(!amp)continue
   const phase=q.kx*x+q.kz*z+q.phase-q.omega*t
   let height=0,shift=0
   for(let b=0;b<=1;b++)for(let a=0;a<=1;a++){
    const phi=phase+step*((a-u)*q.kx+(b-v)*q.kz),w=(a?u:1-u)*(b?v:1-v)
    height+=w*Math.cos(phi);shift-=w*Math.sin(phi)
   }
   h+=amp*height
   dx+=band.chop*amp*q.nx*shift
   dz+=band.chop*amp*q.nz*shift
  }
 }
 return {h,x:x+dx,z:z+dz}
}

test('a hull rides within 3 cm rms of the displaced High mesh in a one metre sea',()=>{
 const layers=modes(),hull=probes(layers),height=.912,period=3.25
 const gain=gains(height,period,[])
 let error=0,count=0
 for(let t=371;t<415;t+=3){
  const wind=weather(t)
  rebuild(layers,wind)
  hull.update(t,wind)
  for(let i=0;i<90;i++){
   const p=vertex(layers,wind,t,30400+4.75*i,-2800-.25*i,gain)
   error+=(p.h-hull.sample(p.x,p.z,0,height,period))**2
   count++
  }
 }
 const rms=Math.sqrt(error/count)
 assert.ok(rms<.03,String(rms))
})

test('a hull behind a headland feels the same shelter from either side of the inlet',()=>{
 const chart={ports:[],fast:(x,z)=>x<-10&&z<3?4:-6}
 const a=shelter(chart,{}),b=shelter(chart,{})
 a.update(0,0,{x:1,y:0})
 b.update(-500,20,{x:1,y:.12})
 for(let i=0;i<100;i++){
  const wind={x:1,y:.14+i*.001}
  a.update(0,0,wind)
  b.update(-500+4*i,20,wind)
  assert.equal(a.sample(3.1,6.9),b.sample(3.1,6.9))
 }
 assert.ok(a.sample(3.1,2)<.5)
})

test('outer vertices join the parent on whole cells through negative and positive crossings',()=>{
 for(const quality of ['low','balanced','high']){
  const grid=origins(quality),h=radius(quality)
  for(const x of [-30400.25,-.01,0,.25,30400.875]){
   grid.place(x,-x)
   for(let i=0;i<grid.rings.length-1;i++){
    const a=grid.rings[i],b=grid.rings[i+1],step=.25*2**i
    for(const side of [-h,h]){
     assert.equal(a.x+step*(side-a.z),b.x+step*side)
     assert.equal(a.y+step*(side-a.w),b.y+step*side)
    }
   }
  }
 }
})

test('all four phases keep their pace through a minute of 100 ms jitter',()=>{
 const random=seeded(201905),line=makeLine(),layers=modes()
 // Begin on the slow link, then recover. Packets stay in order.
 const news=Array.from({length:610},(_,i)=>100*i+20+(i<15?100:random()*100))
 const real=performance.now,previous=[]
 let next=0,epoch,ms
 performance.now=()=>ms
 try{
  for(let frame=0;frame<=3600;frame++){
   const at=1000+frame*1000/60
   while(news[next]<=at){
    ms=news[next]
    line.hear(502+next++/10)
   }
   ms=at
   const t=line.now(),wind=weather(t)
   if(epoch!==wind.start){rebuild(layers,wind);epoch=wind.start}
   // Phase as stored in the FFT, including its eight-second rebases.
   for(const [i,[w]] of layers.entries()){
    const phase=Math.fround(w.offset)-Math.fround(w.omega)*Math.fround(t-epoch)
    if(frame){
     const d=previous[i]-phase,pace=Math.atan2(Math.sin(d),Math.cos(d))*60/w.omega
     assert.ok(Math.abs(1-pace)<=.05,'band '+i+', frame '+frame+', speed '+pace)
    }
    previous[i]=phase
   }
  }
 }finally{performance.now=real}
})

test('hulls and wakes ask for the same instant across a ripple wrap and a stalled frame',()=>{
 const u={storm:{value:0},calm:{value:1}},chart={ports:[],fast:()=>-.32,height:()=>-.32}
 const train=waveTrain(chart,'high',u)
 const camera={position:{x:30400,z:-2800}}
 for(const [local,world] of [[3,511.96],[3.1,512.23],[3.2,512.23]]){
  train.update(.1,camera,local,{},1,world)
  for(const lead of [0,.18]){
   const hull=train.wave(30401,-2800,local+lead)
   const wake=train.worldWave(30401,-2800,world+lead)
   assert.ok(Number.isFinite(hull)&&Math.abs(hull-wake)<1e-9)
  }
 }
})

test('a shore reflection never displays a partial survey while sailing',()=>{
 const u={},bank=x=>x>65?6:-5
 const train=waveTrain({ports:[],fast:bank,height:bank},'high',u)
 const step=(x,t)=>train.update(1/60,{position:{x,z:0}},t,{},1)
 step(0,0)
 const map=u.banks.value,initial=map.image.data.slice(),version=map.version
 assert.equal(u.bankBound.value.z,1)
 for(let i=1;i<8;i++){
  step(14,i/60)
  assert.equal(map.version,version)
  assert.deepEqual(map.image.data,initial)
 }
 step(14,8/60)
 const half=initial.length/2
 assert.notDeepEqual(map.image.data.slice(0,half),initial.slice(0,half))
 assert.deepEqual(map.image.data.slice(half),initial.slice(0,half))
 assert.equal(u.bankBound.value.z,0)
 step(14,12/60)
 assert.ok(u.bankBound.value.z>0&&u.bankBound.value.z<1)
 step(14,18/60)
 assert.equal(u.bankBound.value.z,1)
})

test('a turning wind cannot sweep river wave phase around the survey origin',()=>{
 const u={storm:{value:0},calm:{value:1}},layers=modes()
 const fft={layers,update(t,dt,timing,w){rebuild(layers,w)}}
 const train=waveTrain({ports:[],fast:()=>-8,height:()=>-8},'high',u,fft)
 const camera={position:{x:-30778,z:2634}}
 for(const world of [375,580,900]){
  train.update(0,camera,21,{},1,world)
  const old=u.river.value.map(q=>q.clone())
  train.update(1/60,camera,21+1/60,{},1,world+1/60)
  for(const [i,q] of u.river.value.entries()){
   const diff=old[i].z-q.z,omega=rate(Math.hypot(q.x,q.y))
   const pace=60*Math.atan2(Math.sin(diff),Math.cos(diff))/omega
   assert.ok(Math.abs(1-pace)<.00001,world+' band '+i+' at '+pace)
  }
 }
})

test('the first oar stroke uses the warmed layouts and rests on a paused lake',()=>{
 const scene=new Scene(),drops=makeSplashes(scene)
 const live=scene.children.filter(m=>m.geometry.drawRange.count!==0)
 assert.equal(live.length,2)
 for(const m of live){
  const sample=scene.children.find(q=>q!==m&&q.material===m.material)
  assert.equal(sample.geometry.drawRange.count,0)
  assert.notEqual(sample.geometry,m.geometry)
 }
 drops.update(25630)
 drops.at(0,0)
 for(let i=0;i<120;i++)drops.update(25630)
 assert.ok(live.every(m=>m.visible))
 drops.update(25632)
 assert.ok(live.every(m=>!m.visible))
})
