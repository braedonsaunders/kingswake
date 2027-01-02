import {newGround} from './newGround.js'
import {patchAway} from '../shared/driftingHouse.js'
import {warren,posts} from '../shared/sluice.js'
import {pool,crossed} from '../shared/stillPool.js'
import {movingToWorld,movingToLocal,movingWaveAt} from '../shared/movingSites.js'
import {mistHookCycle} from '../shared/mistHook.js'
import {warmWonders,movingParts} from './webgpu/wonders.js'
import {sceneStage} from './webgpu/stage.js'
import {solid,stageSet} from './webgpu/stageGoods.js'
import {absent} from '../shared/citizens.js'
import * as T from 'three'
import {Mason,pigments} from './portsMason.js'
import {glazing} from './glazing.js'
import {atmosphere} from './portsAir.js'
import {buildersFor} from './siteBuilders.js'
import {makeBeacons} from './beacons.js'
import {sites,toLocal,toWorld,markAt,floatPose} from '../shared/sites.js'
import {shoreScenes} from '../shared/shoreScenes.js'
import {markReach} from '../shared/stopReach.js'
import {canOfferInMode,lookTurn,pickSiteMark} from '../shared/stopReach.js'
import {isNight} from '../shared/talk.js'
import {seeded} from '../shared/rules.js'
import {atHome} from '../shared/shanty.js'
import {beforeFire,roofsOf,passingLine} from '../shared/settle/kit.js'
import {prefetchSiteText} from './dialogueStream.js'
import {registerDeckHull,unregisterDeckHull} from './deckPeople.js'

// A wonder without a bespoke distant model still has its survey. Use
// the actual platforms and solid footprints while the builder works.
function skyline(b,s){
 for(const p of s.floors){
  if(!Number.isFinite(p.y))continue
  const m=b.at(p.x,p.y,p.z,p.a||0)
  if(p.r)m.round('plain',0x968473,0,-.4,0,p.r,.4,p.r,10)
  else if(p.w&&p.d)m.box('plain',0x968473,0,-.4,0,p.w,.4,p.d)
 }
 for(const p of s.solids){
  const h=p.top-p.y,r=p.r||p.ring
  if(!(h>1&&h<65))continue
  const m=b.at(p.x,p.y,p.z,p.a||0)
  if(r)m.round('plain',0x978879,0,0,0,r,h,r,10)
  else if(p.w&&p.d)m.box('plain',0x927659,0,0,0,p.w,h,p.d)
 }
}

// Raises the hand-built places as they come into range, a piece at a time.
// A builder is a generator. It lays its stone into the Mason it is given and
// returns what has to move, burn or be looked at from across the lake.
const near=(q,at,{r,dy})=>Math.hypot(at.x-q.x,at.z-q.z)<r&&Math.abs(at.y-q.y)<dy
export function makeSites(scene,chart,g,quality,renderer){
 const stage=renderer?.gpu?sceneStage(scene,renderer):null
 const batch=(root,pavers)=>stageSet(stage,quality,root.children.filter(solid),root.children.filter(o=>o.userData.goods),undefined,pavers)
 const pick=visit=>{
  for(const entry of live.values()){
   entry.parts?.pick(visit)
   entry.outside?.pick(visit)
   entry.inside?.pick(visit)
  }
 }
 const came=newGround((chart.source||chart).country,180,700)
 const live=new Map(),voicePrefetched=new Set(),doneMarks=new Set(),{palette,clock}=pigments()
 palette.lit=glazing({name:'Site · lit',color:0x6a675c})
 warmWonders(stage,palette)
 // Three real lights follow the player from flame to flame. One that is no
 // longer among the brightest goes out before it is carried to the next.
 const lamps=[0,1,2].map(()=>{const l=new T.PointLight(0xffb066,0,20,1.5);l.name='Site lamp';scene.add(l);return {l,at:null,k:0}})
 let first=true
 const bay={x:warren.x,y:0,z:0,c:1,n:0}
 const watch=posts.flatMap(z=>[-2.22,2.22].map(x=>({x,y:5.48,z,power:135})))
 const beacons=makeBeacons(scene,g)
 const range=s=>(s.view||700)*(quality==='low'?.6:1)
 // Keep the survey order and a margin for both the eye and a predicted
 // landing. A live site must still get its turn to leave the scene.
 let nearX,nearZ,landX,landZ,nearby
 function candidates(x,z,approach){
  const tx=approach?.x??x,tz=approach?.z??z
  if(nearby&&Math.max(Math.abs(x-nearX),Math.abs(z-nearZ),Math.abs(tx-landX),Math.abs(tz-landZ))<=128)return nearby
  nearX=x;nearZ=z;landX=tx;landZ=tz
  nearby=[...sites,...shoreScenes].filter(s=>{
   if(s.crawler||s.drift||live.has(s))return true
   const reach=Math.max(420,range(s)+200)+128
   return Math.abs(s.x-x)<=reach&&Math.abs(s.z-z)<=reach||
    Math.abs(s.x-tx)<=reach&&Math.abs(s.z-tz)<=reach
  })
  return nearby
 }
 const freeze=g=>{g.updateWorldMatrix(true,true);g.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false})}
 function* raise(s,entry,build){
  const b=new Mason({},{}),root=entry.near||entry.root
  const ground=s.settle?.floating?()=>0:(x,z)=>chart.height(s.x+s.c*x+s.n*z,s.z-s.n*x+s.c*z)-s.y
  const kit={b,root,site:s,ground,chart,scene,palette,quality,g,rng:seeded(s.index*917+13),lights:entry.lights,toWorld:(x,z)=>s.crawler?movingToWorld(x,z,s.crawler(g.w?.time??0,g.w)):toWorld(s,x,z),
   // Anything with its own movement gets its own Mason and its own group.
   part(draw,x=0,y=0,z=0,a=0){const m=new Mason();draw(m);const o=m.finish(palette);o.position.set(x,y,z);o.rotation.y=a;root.add(o);return o}}
  const hinges=[]
  kit.moving=(...args)=>{const o=kit.part(...args);hinges.push(o);return o}
  entry.moves=yield* build(kit)
  yield
  const walls=b.finish(palette)
  root.add(walls)
  const mobile=!!(s.drift||s.crawler||s.settle?.floating)
  const pavers=[]
  if(!mobile){
   freeze(walls)
   if(stage){
    root.updateMatrixWorld(true)
    root.traverse(o=>{if(o.isMesh&&!solid(o)&&o.material?.userData?.paving)pavers.push(o)})
   }
  }
  if(stage){
   entry.inside=mobile?movingParts(stage,[walls]):batch(walls,pavers)
   entry.inside.show(root.visible)
   if(hinges.length){entry.parts=movingParts(stage,hinges);entry.parts.show(false)}
  }
  if(Object.keys(b.fx).length){
   yield
   for(const air of atmosphere(b.fx))root.add(air)
  }
  root.traverse(o=>{if(o.isMesh&&!o.isGoods&&!o.userData.moves){o.updateMatrix()}})
 }
 function drop(s,entry){
  if(s.drift||s.crawler||s.settle?.floating)unregisterDeckHull(g,'site:'+s.id)
  entry.parts?.remove();entry.inside?.remove();entry.outside?.remove()
  entry.moves?.dispose?.()
  entry.root.traverse(m=>{
   if(m.isGoods)return
   if(m.release)return void m.release()
   if(m.isInstancedMesh)m.dispose()
   // A cut of the stock library borrows the buffers of every other cut.
   if(m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()
  })
  entry.root.removeFromParent();live.delete(s)
 }
 const state=()=>g.w?.province?.sites||{found:{},open:{},state:{}}
 const update=(dt,camera)=>landing(dt,camera,false).next().value
 function* landing(dt,camera,slice=true){
  const {x,z,y}=camera.position,start=performance.now(),approach=g.soar?.approach,flying=g.soar?.on
  clock.value=g.clock%3600
  palette.lit.emissive.setRGB(...[2.9,2.35,1.7].map(v=>v*(1-.95*(g.day??1))))
  const lit=[],under=came()
  if(under)for(const [s,e] of live){
   if(s.drift||s.crawler||s.settle?.floating)continue
   const r=(s.reach??s.r??100)+40
   if(under(s.x-r,s.z-r,2*r))drop(s,e)
   if(slice)yield
  }
  for(const s of candidates(x,z,approach)){
   const dx=approach?Math.abs(s.x-approach.x):Infinity
   if(!s.drift&&!s.crawler&&s.settle&&Math.min(Math.abs(s.x-x),dx)>Math.max(800,s.view||800)&&!live.has(s))continue
   s.seat?.()
   const here=s.drift?.(g.w?.time??0,g.w)||s.crawler?.(g.w?.time??0,g.w)||s,far=range(s)
   // Flying over a roof must not request the voices in its rooms.
   const d=Math.hypot(here.x-x,here.z-z,flying?y-s.y:0)
   const target=dx<far+200?Math.hypot(dx,s.z-approach.z):Infinity
   const rangeHere=s.settle?.fogOnly&&!mistHookCycle(g.w?.time??0,state().state).active?Infinity:Math.min(d,target)
   if(d<420&&s.settle?._h&&!s.settle._loaded)prefetchSiteText(s)
   if(d<120&&!voicePrefetched.has(s.id)&&!(s.settle?._h&&!s.settle._loaded)){
    voicePrefetched.add(s.id)
    const lines=[]
    for(const m of s.marks||[]){
     const n=m.talk?.nodes,v=m.talk?.voice||''
     const line=n?.first?.line||n?.hello?.line||n?.[Object.keys(n)[0]]?.line
     if(line)lines.push({text:line,voice:v,priority:3})
     if(s.settle&&m.personId){
      const p=(s.settle.people||[]).find(o=>o.id===m.personId)
      const call=passingLine(p)
      if(call)lines.push({text:call,voice:v,priority:3})
      if(n?.again?.line)lines.push({text:n.again.line,voice:v,priority:2})
     }
     if(lines.length>=(s.settle?12:6))break
    }
    if(lines.length)g.sound?.prefetchNearby?.({lines})
   }
   let entry=live.get(s)
   const plan=s.id==='shanty-bay'&&atHome(g.w)?beforeFire(s):s
   if(entry&&entry.plan!==plan){drop(s,entry);entry=null}
   const name=s.build||s.id,builders=!entry&&rangeHere<far+200?buildersFor(name,s.id):null
   if(rangeHere>far){
    if(entry){entry.parts?.show(false);entry.inside?.show(false);entry.outside?.show(false);entry.root.visible=false;if(rangeHere>far*1.25)drop(s,entry)}
    continue
   }
   if(!entry){
    if(!builders||!first&&performance.now()-start>=1.6)continue
    const root=new T.Group()
    root.name=s.name;root.position.set(s.x,s.y,s.z);root.rotation.y=s.yaw||0;root.updateMatrix();root.matrixAutoUpdate=false
    scene.add(root);root.updateMatrixWorld(true)
    entry={root,lights:[],plan};live.set(s,entry)
    if(!s.trade){
     const m=new Mason()
     if(s.settle)builders.distantSettle(m,plan,undefined,g.w)
     else if(s.shore)builders.far?.(m,s)
     else skyline(m,s)
     entry.far=m.finish(palette)
     entry.near=new T.Group();entry.near.visible=false;entry.near.updateMatrix();entry.near.matrixAutoUpdate=false
     const mobile=!!(s.drift||s.crawler||s.settle?.floating)
     root.add(entry.far,entry.near);entry.near.updateMatrixWorld(true);if(!mobile)freeze(entry.far)
     if(stage)entry.outside=mobile?movingParts(stage,[entry.far]):batch(entry.far)
    }
    entry.job=raise(plan,entry,builders[name])
    if(slice)yield
   }
   if(s.crawler){
    entry.root.position.set(here.x,s.y+(here.y||0),here.z)
    entry.root.rotation.set(here.pitch||0,-(here.yaw||0),here.roll||0,'YXZ')
    entry.root.updateMatrix()
    entry.root.updateMatrixWorld(true)
    registerDeckHull(g,'site:'+s.id,{root:entry.root,site:s})
   }else if(s.drift){
    entry.root.position.set(here.x,s.y,here.z)
    entry.root.rotation.y=here.yaw
    entry.root.updateMatrix()
    entry.root.updateMatrixWorld(true)
    registerDeckHull(g,'site:'+s.id,{root:entry.root,site:s})
   }else if(s.settle?.floating){
    const fp=floatPose(s,g.w?.time??g.clock)
    entry.root.position.set(fp.x,s.y+fp.y,fp.z)
    entry.root.rotation.set(fp.pitch,-fp.yaw,fp.roll,'YXZ')
    entry.root.updateMatrix()
    entry.root.updateMatrixWorld(true)
    registerDeckHull(g,'site:'+s.id,{root:entry.root,site:s})
   }
   entry.root.visible=true
   if(!entry.far)entry.inside?.show(true)
   const nearR=s.crawler?340:s.settle?.floating?Math.max(s.r+170,220):s.settle?s.settle.detail??s.r+75:far
   if(entry.job)entry.outside?.show(true)
   // Start the village carpenter a few seconds before a galloping rider
   // needs the full frontage. Keep the distant model up until then.
   const prepareR=s.settle?.roadside&&!flying?nearR+85:nearR
   if(entry.far&&entry.job&&rangeHere>prepareR)continue
   while(entry.job&&(first&&d<500||performance.now()-start<1.6)){
    if(entry.job.next().done)entry.job=null
    if(slice)yield
   }
   if(entry.job)continue
   if(entry.far){
    entry.near.visible=d<=nearR&&entry.inside?.ready!==false
    entry.far.visible=!entry.near.visible
    entry.inside?.show(entry.near.visible);entry.outside?.show(entry.far.visible)
    if(!entry.near.visible){entry.parts?.show(false);continue}
   }
   const eye=s.crawler?(()=>{const loc=movingToLocal(x,z,here);return {x:loc.lx,z:loc.lz}})():toLocal(s,x,z)
   entry.moves?.update?.({dt,t:g.clock,g,camera,d,eye,day:g.day??1,night:1-(g.day??1),state:state(),read:id=>state().state[s.id+'.'+id]??s.marks.find(m=>m.id===id)?.start??0,open:k=>!!state().open[s.id+'.'+k],found:k=>state().found[s.id+'.'+k]})
   entry.parts?.show(true)
   for(const l of entry.lights){
    if(l.wonder)continue
    const gap=Math.hypot(l.x-eye.x,l.z-eye.z,l.y+s.y-camera.position.y)
    const amp=l.on?+l.on(g):1
    if(gap>24||amp<=0)continue
    // One on the lamp map shines from there after dark, the same from any distance.
    const p=markAt(s,l,g.w?.time,g.w),k=amp*(1-T.MathUtils.smoothstep(gap,12,24))*(g.lamps?.lit(p.x,p.y,p.z)?1-g.lamps.dark:1)
    if(k>.01)lit.push({l,s,k,v:k*(l.power||9)/(gap*gap+9)})
   }
  }
  if(Math.abs(x-warren.x)<28)for(const l of watch){
   const d=Math.hypot(l.x+warren.x-x,l.z-z,l.y-camera.position.y)
   if(d<24){
    const k=(1-T.MathUtils.smoothstep(d,12,24))*(1-.94*g.day)
    lit.push({s:bay,l,k,v:k*l.power/(d*d+9)})
   }
  }
  beacons(dt,camera.position)
  first=false
  lit.sort((a,b)=>b.v-a.v);lit.length=Math.min(lit.length,3)
  for(const q of lamps){
   const mine=q.at&&lit.find(o=>o.l===q.at.l)
   if(mine){lit.splice(lit.indexOf(mine),1);q.at=mine}
   q.keep=!!mine
  }
  for(const q of lamps){
   q.k=Math.max(0,Math.min(1,q.k+(q.keep?dt*2.5:-dt*4)))
   if(!q.keep&&q.k===0&&lit.length)q.at=lit.shift()
   if(!q.at||!q.k){q.l.intensity=0;continue}
   const {s,l}=q.at,p=markAt(s,l,g.w?.time,g.w),b=g.clock+q.at.l.x
   q.l.position.set(p.x,p.y,p.z);q.l.color.setHex(l.colour||0xffb066)
   q.l.intensity=q.k*q.at.k*(l.power||9)*(1+.06*Math.sin(b*11)+.03*Math.cos(b*23))
  }
 }
 // What the player could put a hand to from here.
 function at(){
  const q=g.walker
  if(!q)return
  const time=g.w?.time??g.clock,deep=q.swim&&q.depth>.3,night=isNight(time),st=state()
  const yaw=q.ride?(g.transport?.aim?.()??q.yaw):q.yaw,list=[]
  for(const s of candidates(q.x,q.z)){
   if(s.id===pool&&!crossed(g.p))continue
   if(!s.crawler&&!s.drift&&(Math.abs(s.x-q.x)>s.r+14||Math.abs(s.z-q.z)>s.r+14))continue
   for(const m of s.marks){
    const key=s.id+'.'+m.id
    if(patchAway(g,key)||absent(g.w,key)||!canOfferInMode(q,m))continue
    // Let Benji's answer occupy the water where the next stone would go.
    if(key==='black-pool.do.skim-stone'&&g.p.jobs?.open?.['tide.other']?.s>=2&&g.p.outline?.until>time)continue
    // Somebody is spoken to where they are seen, not where their day has them.
    const seen=(m.personId||m.talk)&&g.population?.live.get(key),spot=seen?{x:seen.x,z:seen.z,y:markAt(s,m,time,g.w).y}:markAt(s,m,time,g.w)
    if(!!m.deep!==!!deep||!near(q,spot,markReach(q,s,m)))continue
    const found=!!(m.once==='player'?g.p?.tales?.includes('find.'+key):m.once&&st.found[key])
    if(m.once&&!m.empty&&found)continue
    if(m.when&&!m.when(st,night,g.w)||s.build==='balloon'&&g.balloons.away(s.id))continue
    const p=spot,d=Math.hypot(p.x-q.x,p.z-q.z),turn=lookTurn(q,p,yaw)
    const done=doneMarks.has(key)
    list.push({site:s,mark:m,at:p,d,turn,done,found})
   }
  }
  return pickSiteMark(q,list)
 }
 function event(m){
  if(m.id===g.p?.id&&m.site&&m.mark)doneMarks.add(m.site+'.'+m.mark)
  const s=sites.find(o=>o.id===m.site)
  live.get(s)?.moves?.event?.(m,g)
 }
 // Rooms the sky cannot see into.
 const rooms=eye=>{
  const out=[],near=[]
  for(const [s,e] of live)if(e.root.visible)for(const r of s.settle?e.plan._roofs??=roofsOf(e.plan):s.rooms||[]){
   const pose=(r.pose||s.crawler)?.(g.w?.time??0,g.w)
   if(r.pose&&!pose)continue
   const p=pose?movingToWorld(r.x,r.z,pose):toWorld(s,r.x,r.z)
   const off=Math.hypot(p.x-eye.x,p.z-eye.z)
   if(off>(s.settle?34+Math.max(r.w,r.d)/2:90))continue
   const base=s.y+(pose?movingWaveAt(r.x,r.z,pose):0)
   const q={x:p.x,z:p.z,a:(pose?-pose.yaw:s.yaw||0)+(r.a||0),w:r.w/2,d:r.d/2,y0:base+r.y0,y1:base+r.y1,gable:r.gable,pane:r.pane}
   if(s.settle)near.push(Object.assign(q,{off,near:true}));else out.push(q)
  }
  // There is only so much room on the list. A village has more roofs than that.
  out.push(...near.sort((a,b)=>a.off-b.off).slice(0,3))
  return out
 }
 return {update,landing,at,event,rooms,palette,live,pick,root:s=>live.get(s)?.root}
}
