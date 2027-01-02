import {newGround} from './newGround.js'
import {crowns} from '../shared/purse.js'
import * as T from 'three'
import {Mason} from './portsMason.js'
import {atmosphere} from './portsAir.js'
import {straw,shapes,singles,house,barn,shed,oven,well,far} from './farmYard.js'
import {yardOf} from './farmLife.js'
import {wearFarm,overgrowFarm} from './trodden.js'
import {makeFarmFolk} from './farmPeople.js'
import {homeAt,lotHas,yardAt,taken,fetched} from '../shared/farms.js'
import {jobs,pickings,mowPoint,reach as arms,homeById,family,farmVoice} from '../shared/farmFolk.js'
import {lotRevision} from '../shared/lots.js'
import {wide,deep} from '../shared/farmland.js'

// Farm country. Rails, stooks and haycocks are drawn by the hundred around the
// eye. A farm is walls and a roof until somebody comes near enough to be asked in.
const {hypot,floor,min,max,abs,sin,cos,PI}=Math,key=(i,j)=>i*4096+j
export function makeFarms(scene,chart,g,shared,quality,throng){
 const land=chart.source||chart
 if(!land.country)return {update(){},rooms:()=>[],near:()=>null,guide:()=>null,event(){},arms:()=>null,bodies(){}}
 land.country.yard=(x,z)=>yardAt(land,x,z)
 const palette=straw({...shared}),low=quality==='low',root=new T.Group()
 root.name='Farm country';root.matrixAutoUpdate=false;scene.add(root)
 const span={rail:[low?0:46,low?230:390,low?0:640],stook:[low?14:38,low?90:170,low?460:950],cock:[low?16:46,low?110:200,low?500:1000]}
 // --- by the hundred
 const pool=(name,sizes)=>shapes(name).map((parts,level)=>{
  const n=sizes[level];let first
  const meshes=parts.map(([m,geometry])=>{const o=new T.InstancedMesh(geometry,palette[m],n);o.name='Farm · '+name;o.frustumCulled=false;o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;o.count=0;o.castShadow=level<(name==='snake'?2:2);o.receiveShadow=true;if(first)o.instanceMatrix=first.instanceMatrix;else{first=o;o.instanceMatrix.setUsage(T.DynamicDrawUsage)}root.add(o);return o})
  return {n,k:0,add(a,at){if(this.k<n)first.instanceMatrix.array.set(a.subarray(at,at+16),16*this.k++)},end(){for(const o of meshes){o.count=this.k;o.visible=this.k>0}first.instanceMatrix.clearUpdateRanges();first.instanceMatrix.addUpdateRange(0,this.k*16);first.instanceMatrix.needsUpdate=true;this.k=0}}
 })
 let pools=null
 const lots=new Map(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3()
 const pack=(out,k,x,y,z,a,size,roll=0,pitch=0)=>m.compose(p.set(x,y,z),q.setFromEuler(e.set(pitch,a,roll,'YXZ')),s.setScalar(size)).toArray(out,k*16)
 function lot(i,j){
  const k=key(i,j);let l=lots.get(k)
  if(l?.revision===lotRevision)return l
  const has=lotHas(land,i,j)
  if(l?.has===has){l.revision=lotRevision;return l}
  const group=(list,f)=>{const o={n:list.length,x:new Float32Array(list.length),z:new Float32Array(list.length),m:new Float32Array(list.length*16)};list.forEach((t,n)=>f(t,n,o));return o}
  const rails=kind=>group(has.rails.filter(r=>(r[5]==='down')===(kind==='down')),(r,n,o)=>{o.x[n]=r[0];o.z[n]=r[1];pack(o.m,n,r[0],r[2]+(n%2)*.1,r[1],r[3]+(n*7%3===0?PI:0),1,(n*7%3===0?-1:1)*Math.atan(r[6]))})
  const heaps=kind=>{const list=has.things.flatMap((t,k)=>t[0]===kind?[[...t,k]]:[]);const o=group(list,(t,n,o)=>{o.x[n]=t[1];o.z[n]=t[2];pack(o.m,n,t[1],t[3]-.03,t[2],t[4],t[5])});o.k=list.map(t=>t[6]);return o}
  l={i,j,has,revision:lotRevision,snake:rails('snake'),down:rails('down'),stook:heaps('stook'),cock:heaps('cock'),odd:has.things.filter(t=>singles[t[0]]),any:has.rails.length+has.things.length>0}
  lots.set(k,l);if(lots.size>260)lots.delete(lots.keys().next().value)
  return l
 }
 let last=[1e9,1e9,0],builds=-1,waiting=true,revision=-1
 function* fill(x,y,z,first,slice){
  const up=max(0,y-land.height(x,z)-12),grow=min(2,1+up/90),R=span.stook[2]*(up>30?1.25:1),I=floor(x/wide+.13*sin(z*.004)),J=floor(z/deep),w=g.w?.province,start=performance.now()
  waiting=false
  const near=[]
  for(let i=I-Math.ceil(R/wide);i<=I+Math.ceil(R/wide);i++)for(let j=J-Math.ceil(R/deep);j<=J+Math.ceil(R/deep);j++){
   if(!lots.has(key(i,j))&&!first&&performance.now()-start>1.4){waiting=true;continue}
   const l=lot(i,j);if(l.any)near.push(l)
   if(slice)yield
  }
  if(!near.length&&!pools)return
  pools??={snake:pool('snake',[260,1500,3600]),down:pool('down',[40,400]),stook:pool('stook',[90,700,3600]),cock:pool('cock',[60,260,1400])}
  for(const l of near)for(const [name,to] of [['snake',span.rail],['down',span.rail],['stook',span.stook],['cock',span.cock]]){
   const o=l[name],set=pools[name],b0=to[0]**2,b1=(to[1]*grow)**2,b2=(to[2]*(name==='snake'?grow:1))**2
   for(let n=0;n<o.n;n++){const dx=o.x[n]-x,dz=o.z[n]-z,d=dx*dx+dz*dz+up*up;if(d>b2)continue;const level=d<b0?0:d<b1?1:2;if(!set[level]||w?.builds.length&&taken(w,o.x[n],o.z[n])||o.k&&w?.farms&&fetched(w,l.i,l.j,o.k[n]))continue;set[level].add(o.m,n*16)}
  }
  for(const set of Object.values(pools))for(const v of set)v.end()
  scatter(near,x,z)
 }
 // --- one at a time
 const protos=new Map(),odd=new Map()
 function* proto(name,look=0){
  const id=name+look;if(protos.has(id))return protos.get(id)
  const b=new Mason({},{}),draw={house,barn,shed,oven,well,...singles}[name],job=draw(b,look);if(job?.next)yield* job
  const o=b.finish(palette),made={meshes:o.children.filter(m=>m.isMesh),goods:b.goods,fx:b.fx};for(const c of o.children)if(!c.isMesh)c.release?.()
  protos.set(id,made);return made
 }
 function stand(made,x,y,z,a){
  const o=new Mason({},{},0,0,0,0,made.goods).finish(palette)
  for(const v of made.meshes){const c=new T.Mesh(v.geometry,v.material);c.name=v.name;c.castShadow=v.castShadow;c.receiveShadow=true;c.userData.kept=true;c.matrixAutoUpdate=false;o.add(c)}
  for(const air of atmosphere(made.fx))o.add(air)
  o.position.set(x,y,z);o.rotation.y=a;o.updateMatrixWorld(true);o.traverse(c=>{c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false});return o
 }
 const fell=o=>{o.traverse(v=>{if(v.release)v.release();else if(v.isMesh&&!v.isGoods&&!v.userData.kept)v.geometry?.dispose()});o.removeFromParent()}
 const wanted=new Map()
 function scatter(near,x,z){
  wanted.clear();for(const l of near)for(const t of l.odd)if(hypot(t[1]-x,t[2]-z)<(t[0]==='wagon'?340:t[0]==='stones'?150:200))wanted.set(t,1)
  for(const [t,o] of odd)if(!wanted.has(t)){if(o.root)fell(o.root);odd.delete(t)}
  for(const t of wanted.keys())if(!odd.has(t))odd.set(t,{job:(function*(){const made=yield* proto(t[0]);const o=stand(made,t[1],t[3]-.02,t[2],t[4]);root.add(o);odd.get(t).root=o})()})
 }
 // --- the farms
 const homes=[],live=new Map();let shades=null
 const came=newGround(land.country,200,800)
 function renew(under){
  // A panel may cross a sheet, and the lot lines meander with the road.
  for(const [id,l] of lots)if(under((l.i-.2)*wide,l.j*deep-12,deep+24)){
   lots.delete(id);waiting=true
  }
  for(const h of homes)if(under(h.x-130,h.z-130,260)){
   const next=homeAt(land,h.i,h.j)
   if(!next)continue
   const entry=live.get(h)
   if(entry){entry.folk?.dispose();fell(entry.root);live.delete(h)}
   // The distant meshes keep references to this same family.
   Object.assign(h,next);drawn=''
  }
 }
 const survey=(function*(){let n=0;for(let i=-245;i<=245;i++)for(let j=-50;j<=50;j++){const h=homeAt(land,i,j);if(h)homes.push(h);if(++n%700===0)yield}})()
 let surveyed=false,drawn=''
 function distance_(x,z){
  // Every farm on the plain, as walls and roofs. A few hundred is nothing.
  if(!shades){
   shades=[];for(const [what,looks] of [['house',4],['barn',2],['shed',2]])for(let look=0;look<looks;look++){
    const b=new Mason({},{});far(b,what,look);const mine=homes.filter(h=>h.look%looks===look);let first
    const meshes=Object.entries(b.batches).map(([m,v])=>{const o=new T.InstancedMesh(v.geometry(),palette[m],max(1,mine.length));o.name='Farm · far '+what;o.frustumCulled=false;o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;o.receiveShadow=false;if(first)o.instanceMatrix=first.instanceMatrix;else first=o;root.add(o);return o})
    shades.push({what,mine,meshes,first})
   }
  }
  const R=low?3200:7500
  for(const v of shades){let k=0;for(const h of v.mine){if(live.get(h)?.ready||hypot(h.x-x,h.z-z)>R)continue;const t=h.parts[v.what];pack(v.first.instanceMatrix.array,k++,t.x,t.y,t.z,h.a,1)}v.first.instanceMatrix.needsUpdate=true;for(const o of v.meshes){o.count=k;o.visible=k>0}}
 }
 function* raise(h,entry){
  const o=entry.root
  for(const [name,look] of [['house',h.look],['barn',h.look%2],['shed',h.look%2],['well',0],['oven',0]]){const made=yield* proto(name,look),t=h.parts[name];o.add(stand(made,t.x,t.y,t.z,h.a));yield}
  const b=new Mason({},{}),yard=new T.Group();yard.position.set(h.x,h.y,h.z);yard.rotation.y=h.a;yard.updateMatrix();yard.matrixAutoUpdate=false
  yield* yardOf({b,root:yard,home:h,chart:land,palette,g,quality,ground:(u,v)=>{const w=h.at(u,v);return land.height(w.x,w.z)-h.y},toWorld:(u,v)=>h.at(u,v),site:{id:h.id}})
  const fin=b.finish(palette);yard.add(fin);for(const air of atmosphere(b.fx))yard.add(air);o.add(yard)
  yard.updateMatrixWorld(true);yard.traverse(c=>{if(c.name!=='Goods'&&!c.isGoods){c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false}})
 }
 let from=[1e9,1e9],early=true
 const update=(dt,camera)=>landing(dt,camera,false).next().value
 function* landing(dt,camera,slice=true){
  const {x,y,z}=camera.position,start=performance.now(),first=early;early=false
  const under=came()
  if(under)renew(under)
  if(slice&&!surveyed){yield* survey;surveyed=true}
  if(!surveyed){do{if(survey.next().done){surveyed=true;break}}while(first||performance.now()-start<1.2)}
  let count=g.w?.province?.builds?.length||0;const all=g.w?.province?.farms;for(const k in all)count+=1000*all[k].gone.length+.5
  if(revision!==lotRevision){revision=lotRevision;waiting=true}
  if(waiting||hypot(x-last[0],z-last[1])>9||abs(y-last[2])>14||count!==builds){last=[x,z,y];builds=count;yield* fill(x,y,z,first,slice)}
  if(!surveyed)return
  let close=null,best=150
  for(const h of homes){
   const d=hypot(h.x-x,h.z-z);if(d<best){best=d;close=h}
   let entry=live.get(h)
   if(d>(low?200:330)){if(entry&&d>(low?240:390)){entry.folk?.dispose();entry.folk=null;fell(entry.root);live.delete(h);drawn=''}continue}
   if(!entry){entry={root:new T.Group(),lights:[]};entry.root.name='Farm '+h.id;entry.root.matrixAutoUpdate=false;entry.root.visible=false;scene.add(entry.root);live.set(h,entry);entry.job=raise(h,entry)}
   while(entry.job&&(first&&d<200||performance.now()-start<2.2)){
    if(entry.job.next().done){entry.job=null;entry.ready=true;entry.root.visible=true;drawn=''}
    if(slice)yield
   }
   if(entry.ready&&throng)people(h,entry,dt,camera,d)
  }
  for(const o of odd.values())while(o.job&&(first||performance.now()-start<2.2)){
   if(o.job.next().done)o.job=null
   if(slice)yield
  }
  if(!drawn||hypot(x-from[0],z-from[1])>300){drawn='y';from=[x,z];distance_(x,z)}
  close&&best<130?wearFarm(close):overgrowFarm();murmur(dt,close,best)
 }
 // --- whoever lives there ------------------------------------------------------------
 const been=new Set(),cuts={};let voices=6
 const others=h=>{let best=null,least=1500;for(const o of homes)if(o!==h){const d=hypot(o.x-h.x,o.z-h.z);if(d<least){least=d;best=o}}return best}
 function people(h,entry,dt,camera,d){
  if(!entry.folk){if(d>125)return;entry.folk=makeFarmFolk(entry.root,chart,g,throng,h,others)}
  else if(d>165){entry.folk.dispose();entry.folk=null;return}
  entry.folk.update(dt,g.clock,camera,d);heap(h,entry)
  const q=g.walker;if(q&&!q.deck&&!g.p.flight&&!been.has(h.id)&&hypot(q.x-h.x,q.z-h.z)<25){been.add(h.id);g.report('farm',{op:'meet'})}
 }
 // What has been carried in lies on the threshing floor until it is put away.
 function heap(h,entry){
  const s=entry.folk.state(),n=s?.kind==='sheaves'?s.n:0;if(entry.heaped===n)return
  entry.heaped=n;entry.heap??=(()=>{const o=new T.Group(),b=h.parts.barn;o.position.set(b.x,b.y,b.z);o.rotation.y=h.a;entry.root.add(o);return o})();entry.heap.clear()
  const what=s?.gone?.length&&pickings(land,h).find(t=>t.k===s.gone[0])?.kind||'stook'
  for(let i=0;i<n;i++){const u=1.75+.5*(i%2)-.12*i,v=1.9-i*.62;for(const [m,geometry] of (cuts[what]??=shapes(what)[1])){const o=new T.Mesh(geometry,palette[m]);o.userData.kept=true;o.castShadow=o.receiveShadow=true;if(what==='stook'){o.scale.setScalar(.62);o.position.set(u,.02,v)}else{o.scale.setScalar(.42);o.position.set(u,0,v)}o.rotation.y=i*1.9;entry.heap.add(o)}}
 }
 // The farm at any hour: hens, a cow somewhere, and a cock who cannot tell the time.
 function murmur(dt,h,d){
  if((voices-=dt)>0)return
  const T_=((g.w.time%2400)+2400)%2400,dawn=T_>2230||T_<70;voices=dawn?14+16*Math.random():40+90*Math.random();if(!h||d>150)return
  const day=T_<1330||T_>2230;if(!day)return
  const w=dawn?h.at(-16,-8):h.at((Math.random()<.5?-1:1)*(60+40*Math.random()),-60),y=land.height(w.x,w.z)+1
  g.sound?.emit(dawn||Math.random()<.2?'cockcrow':'moo',{at:{x:w.x,y,z:w.z},rate:.94+.12*Math.random()})
 }
 const near_=()=>{const q=g.walker;if(!q)return null;for(const [h,e] of live)if(e.folk&&hypot(h.x-q.x,h.z-q.z)<100)return [h,e.folk,e];return null}
 const mine=()=>{const f=g.p.farm;if(!f)return null;const s=g.w.province.farms?.[f.id];return s&&!s.over?{f,s,h:homeById(land,f.id)}:null}
 const left=m=>pickings(land,m.h).filter(t=>!m.s.gone.includes(t.k))
 function near(){
  const q=g.walker;if(!q||q.swim||q.deck||g.p.flight)return null
  const m=mine(),o=near_(),v=(x,z)=>(((x-q.x)*sin(q.yaw)-(z-q.z)*cos(q.yaw))/(hypot(x-q.x,z-q.z)||1))
  if(m&&o&&o[0].id===m.h.id){
   if(m.s.kind==='hens')for(const c of o[1].hens.wild())if(hypot(c.x-q.x,c.z-q.z)<arms.hen&&v(c.x,c.z)>-.2)return {v:4,x:c.x,z:c.z,text:'Catch her',go:()=>g.report('farm',{op:'hen',k:c.k})}
   if(m.s.kind==='sheaves'){
    if(m.f.carry){const b=mowPoint(m.h);if(hypot(b.x-q.x,b.z-q.z)<arms.barn)return {v:4,x:q.x+sin(q.yaw),z:q.z-cos(q.yaw),text:'Put it down with the others',go:()=>g.report('farm',{op:'put'})}}
    else for(const t of left(m))if(hypot(t.x-q.x,t.z-q.z)<arms.thing&&v(t.x,t.z)>.4)return {v:3,x:t.x,z:t.z,text:jobs.sheaves.take,go:()=>{g.wield?.('hands');g.report('farm',{op:'take',k:t.k})}}
   }
  }
  if(!o)return null
  const a=o[1].near(),b=m?.f.carry?null:o[1].things();return a||b
 }
 // The word at the top of the picture, for as long as there is something to carry.
 function guide(){
  const m=mine(),q=g.walker;if(!m?.h||!q)return null
  const job=jobs[m.s.kind],n=m.s.n+' of '+job.need
  if(m.s.kind==='sheaves'){
   if(m.f.carry){const b=mowPoint(m.h);return {name:'Barn',target:b,title:job.title+'  ·  '+n,text:job.carry}}
   let best=null,least=1e9;for(const t of left(m)){const d=hypot(t.x-q.x,t.z-q.z);if(d<least){least=d;best=t}}
   return best&&{name:'Sheaf',target:best,title:job.title+'  ·  '+n,text:job.goal}
  }
  const o=near_();let best=null,least=1e9;for(const c of o?.[0].id===m.h.id?o[1].hens.wild():[]){const d=hypot(c.x-q.x,c.z-q.z);if(d<least){least=d;best=c}}
  return {name:'Hen',target:best?{x:best.x,z:best.z}:{x:m.h.x,z:m.h.z},title:job.title+'  ·  '+n,text:job.goal}
 }
 function event(m){
  const h=homeById(land,m.id);if(!h)return
  const f=family(h),at={x:g.walker?.x,y:(g.walker?.y||0)+1,z:g.walker?.z},me=m.by===undefined||m.by===g.p.id,job=jobs[m.kind||g.w.province.farms?.[h.id]?.kind||'sheaves']
  if(m.op==='met'&&g.w)g.places.say(f.name,['One lot, a house, a barn, and a good deal of clay.','You can see them seeing you from the gate.','There is smoke, and somebody is singing to a hen.'][h.seed%3],{kind:'A farm on the clay plain',note:m.n>1?m.n+' farms visited':''})
  if(m.op==='start'&&me)g.sound?.words(m.kind==='sheaves'?'“The nearest ones first,” he says. “They all weigh the same, but the nearest ones are nearer.”':'“They went that way,” she says. “And that way. And that way.”',{by:m.kind==='sheaves'?f.man:f.wife,voice:farmVoice(m.kind==='sheaves'?'man':'wife',f),secs:5})
  if(m.op==='take'&&me){g.sound?.play('cloth',1);g.sound?.emit('step-grass',{at,v:1.3})}
  if(m.op==='put'||m.op==='over'&&m.kind){
   if(m.k!==undefined)live.get(h)?.folk?.hens.take(m.k)
   if(me){if(job===jobs.sheaves){g.sound?.play('thump',.4);g.sound?.play('cloth',.9)}if(m.op==='put')g.sound?.words(job.put[m.n-1],{by:job===jobs.sheaves?f.man:f.wife,voice:farmVoice(job===jobs.sheaves?'man':'wife',f),secs:4})}
  }
  if(m.op==='over'){
   g.sound?.play('success');g.places.say(job===jobs.sheaves?'All in':'All five',job.done[(h.seed+floor(g.w.time/2400))%job.done.length],{kind:f.name,big:true,now:true,time:9,note:'+'+crowns(m.gold)+'  ·  +'+m.food+' food'+(m.quick?'  ·  quickly done':'')+(m.n>1?'  ·  '+m.n+' farms helped':'')})
   if(m.word)setTimeout(()=>g.note?.(m.word),9500)
  }
  if(m.op==='ate'){const o=live.get(h)?.folk;g.sound?.play('munch',.8);g.sound?.words(o?.meal()||'“Sit,” she says. “Eat. Talk after.”',{by:f.wife,voice:farmVoice('wife',f),secs:6})}
  if(m.op==='left')g.note?.('You put it down in the grass, and nobody says anything')
 }
 // The barn keeps the sky out.
 const rooms=eye=>{const l=[];for(const [h,v] of live)if(v.ready){const b=h.parts.barn;if(hypot(b.x-eye.x,b.z-eye.z)<60)l.push({x:b.x,z:b.z,a:h.a,w:6.6,d:4.6,y0:b.y-.2,y1:b.y+6.6})}return l}
 const bodies=(x,z,r,out)=>{for(const e of live.values())e.folk?.bodies(x,z,r,out)}
 return {update,landing,rooms,live,homes,near,guide,event,bodies,arms:()=>mine()?.f.carry||null,at(x,z){return [...live].find(([h])=>hypot(h.x-x,h.z-z)<40)?.[1]}}
}
