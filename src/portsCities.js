import {skin} from './surfaces.js'
import {windows} from './portsCitiesGlass.js'
import {publicInside,civicTrim} from './portsCitiesCivic.js'
import * as T from 'three'
import {cities} from '../shared/cities/blocks.js'
import {from} from '../shared/plan.js'
import {seeded} from '../shared/rules.js'
import {hourOf} from '../shared/attend.js'
import {outfit} from './wardrobe.js'
import {atmosphere} from './portsAir.js'
import {Mason} from './portsMason.js'
import {solid,stageSet} from './webgpu/stageGoods.js'
import {shell,facade,inside,signSheet} from './portsCitiesFronts.js'
import {bell,tongue,gilt,clockwork} from './portsCitiesMetal.js'
import {streets} from './portsCitiesGround.js'

const {hypot,min,PI}=Math
const range=(p,q)=>hypot(p.x-q.x,p.z-q.z)
function district(s,scene,chart,palette,stage,quality){
 const root=new T.Group(),materials={...palette},people=new Map(),square=new Map()
 root.name=s.name;root.position.set(s.x,0,s.z);scene.add(root)
 const shops=s.lots.filter(b=>b.mark&&!b.plot.gone)
 const tower=s.lots.find(b=>b.tower&&!b.plot.gone)
 const rows=[{at:s,range:10500},{at:s,range:s.r+1100,ground:true}]
 const rooms=s.lots.filter(b=>b.room&&!b.plot.gone)
 for(const at of rooms)if(at.civic)rows.push({at,range:78,inside:true})
 const civic=rooms.filter(b=>b.civic)
 if(civic.length)rows.push({at:s,range:520,trim:true})
 const clock=shops.find(b=>b.use==='clock')
 let hands
 if(tower)rows.push({at:tower,range:190,bell:true},{at:tower,range:190,clapper:true})
 if(shops.length){
  const at=shops[shops.length>>1]
  rows.push({at,range:740,front:true},{at,range:185,near:true})
 }
 function* raise(row){
  const m=new Mason()
  if(row.trim){
   materials.letters??=signSheet(s)
   yield
   for(const b of civic){
    civicTrim(m.at(b.x-s.x,b.y,b.z-s.z,b.a),b)
    yield
   }
  }else if(row.inside){
   const b=row.at
   if(b.tower&&!materials.leadlight){windows(materials);yield}
   publicInside(m.at(b.x-s.x,b.y,b.z-s.z,b.a),b)
  }else if(row.bell||row.clapper){
   materials.gilt??=gilt()
   const f=m.at(tower.x-s.x,tower.y+tower.h+15,tower.z-s.z,tower.a).at(0,0,8)
   if(row.clapper)tongue(f)
   else bell(f)
  }else if(row.ground)yield* streets(m,s,chart)
  else{
   if(row.near){
    materials.boards??=skin(new T.MeshStandardMaterial({name:'Painted boards',vertexColors:true}),'timber',{unit:[.75,.65],own:.12,bump:.48,rough:1})
    materials.letters??=signSheet(s)
    materials.gilt??=gilt()
    yield
   }
   for(const b of row.front||row.near?shops:s.lots){
    if(b.plot.gone)continue
    const f=m.at(b.x-s.x,b.y,b.z-s.z,b.a)
    if(row.near){facade(f,b,true);inside(f,b)}
    else if(row.front)facade(f,b,false)
    else shell(f,b)
    yield
   }
  }
  const made=m.finish(materials)
  for(const air of atmosphere(m.fx))made.add(air)
  root.add(made)
  made.updateWorldMatrix(true,true)
  row.made=made;made.visible=false
  if(stage){
   const still=[],shelves=[]
   made.traverse(m=>{
    if(m.userData.goods)shelves.push(m)
    else if(solid(m))still.push(m)
   })
   row.handles=stageSet(stage,quality,still,shelves)
   row.handles.show(false)
  }
 }
 function release(row){
  row.handles?.remove()
  row.made?.traverse(o=>{if(o.release)o.release();else if(!o.isGoods)o.geometry?.dispose()})
  row.made?.removeFromParent()
  row.handles=row.made=row.job=null
 }
 return {root,people,square,shops,rooms,civic,rows,update(eye,target,jobs,rung,time){
  let connected=true
  for(const row of rows){
   const d=range(row.at,eye),ahead=target?range(row.at,target):Infinity
   if(min(d,ahead)>row.range*1.35){
    row.wanted=false
    if(row.job||row.made)release(row)
    continue
   }
   row.wanted=d<row.range&&(!row.clapper||rung)
   if(!row.made){
    row.job??=raise(row)
    jobs.push(row)
   }
   const ready=!!row.made&&row.handles?.ready!==false
   const show=ready&&connected&&row.wanted
   if(row.made)row.made.visible=show
   row.handles?.show(show)
   if(row===rows[0])connected=show
  }
  if(clock){
   const show=range(clock,eye)<24&&rows.at(-1).made?.visible
   if(show&&!hands)hands=clockwork(root,clock)
   hands?.update(time,!!show)
  }
  return connected
 },dispose(){
  for(const row of rows)release(row)
  for(const q of people.values())q.leave()
  for(const q of square.values())q.leave()
  root.removeFromParent()
  hands?.dispose()
  materials.leadlight?.map.dispose()
  materials.leadlight?.dispose()
  materials.sunpatch?.dispose()
  materials.boards?.dispose()
  materials.gilt?.map.dispose()
  materials.gilt?.dispose()
  materials.letters?.map.dispose()
  materials.letters?.dispose()
 }}
}

const counterWork={
 hotel:['tally','books'],press:['read','books'],store:['lift','bolts'],bank:['tally','books'],
 baker:['stir',null],books:['read','books'],tailor:['mend',null],fish:['chat','trout'],
 clock:['mend',null],inn:['sup','tankard'],chandler:['caulk',null],smith:['hammer','hammer']
}
// The two shifts pass each other on the quay. Use lake time so a late
// arrival sees the same people walking in the same direction.
function passing(s,site,throng,chart,eye,time){
 const hour=hourOf(time),used=new Set()
 const show=(id,i,x,y,z,a,clip,t,prop=null)=>{
  let q=site.people.get(id)
  if(!q){
   const as=['goodwife','sailor','maid','deckhand','captain'][i%5]
   q=throng.add({as,look:outfit(as,seeded(i+514))})
   site.people.set(id,q)
  }
  used.add(id)
  q.put(x,y,z,a,clip,t,prop)
 }
 const night=hour>1570||hour<0
 const count=night?3:hour<240||hour>975&&hour<1280?17:14
 for(const r of s.streets){
  if(r.index<23||r.index>25||range(r.path,eye)>r.length*.5+105)continue
  for(let j=0;j<count;j++){
   const i=r.index*53+j+(night?700:0),t=time*(1.12+j%4*.085),d=(t+r.length*2*(j+.11)/count)%(r.length*2),forward=d<r.length
   const p=from(r,forward?d:2*r.length-d,(forward?1:-1)*(.92+j%4*.53))
   if(range(p,eye)>105)continue
   const prop=night?j?'lantern':null:[null,'handbasket',null,'bucket','books',null,'sack'][j%7]
   show(i,i,p.x,chart.height(p.x,p.z)+.065,p.z,r.a+(forward?-PI/2:PI/2),'walk',t,prop)
  }
 }
 for(const t of s.terrace)if(!t.plot.gone&&range(t.plot,eye)<110){
  const x=t.plot.x,i=t.index,z=s.z
  if(night){
   if(i%3===1)show('watch'+i,i+45,x+2,1.5,z-14,PI,'gaze',time+i,'lantern')
   continue
  }
  const worker=(j,u,v,a,clip,prop)=>show('quay'+i+'.'+j,i*7+j,x+u,v<-18?2.5:1.5,z+v,a,clip,time+i+j*.76,prop)
  if(i===4||i===9){
   worker(0,-.67,-18.31,0,'chat',i===4?'trout':null)
   worker(1,.13,-20.6,PI,'browse','handbasket')
   worker(2,-1.27,-20.51,PI+.19,'hear')
  }else{
   worker(0,-2.89,-14.52,PI+.4,i%2?'idle':'chat',i%2?'crate':'fishbasket')
   worker(1,-1.78,-13.34,-.64,'hear')
  }
  worker(3,3.45,-19.46,-1.47,i%3?'chat':'sweep',i%3?null:'broom')
  if(i%3)worker(4,4.72,-19.15,1.36,'hear',i%2?'tankard':null)
 }
 for(const b of site.shops)if(range(b,eye)<37){
  const p=from(b,0,-1)
  const [act,held]=counterWork[b.use]||['tally','books']
  show(b.id,b.seed,p.x,b.y,p.z,b.a+PI,act,time+b.seed,held)
 }
 for(const [id,q] of site.people)if(!used.has(id)){q.leave();site.people.delete(id)}
}

// Council and market keep different hours from the quay. The actor
// handles go back to the same pool as the people in the harbour towns.
function assembly(s,site,throng,chart,eye,time){
 const hour=hourOf(time),night=hour>1480||hour<0,used=new Set()
 const place=(i,p,a,as,clip,held)=>{
  if(range(eye,p)>66)return
  let person=site.square.get(i)
  if(!person){
   person=throng.add({as,look:outfit(as,seeded(427+i))})
   site.square.set(i,person)
  }
  used.add(i)
  person.put(p.x,p.y,p.z,a,clip,time+i*.63,held)
 }
 for(const b of site.civic)if(range(eye,b)<48){
  const k=b.landmark
  if(night&&k!=='hotel'&&k!=='theatre')continue
  const host=k==='hotel'||k==='theatre'?'maid':k==='market'?'goodwife':'captain'
  const [act,held]=k==='church'?['read','books']:k==='market'?['browse','basket']:k==='theatre'?['chat',null]:['tally','books']
  place(b.seed,from(b,-.41,b.civic.z-1,b.y),b.a+PI,host,act,held)
  if(k==='market')for(let j=0;j<6;j++){
   const x=(j<3?-1:1)*(b.w/2-2.71-(j%3)*3.58)
   place(901+j,from(b,x,-4.8,b.y),b.a+PI,j%2?'sailor':'goodwife','chat',null)
  }
 }
 for(const q of s.squares)if(!q.plot.gone&&range(q,eye)<92&&q.ward!==3){
  const market=q.ward===4,n=night?3:market?21:15
  for(let i=0;i<n;i++){
   const u=i*71+q.ward*675,t=time*(1.05+i%4*.12)+u,d=t%64
   const x=(d<32?d:64-d)-16,line=i*7%17
   const z=market?[-15,-13.6,-6.2,-4.1,4.3,6.4,13,15.1][line%8]:(line<8?line-10:line-6)*1.57
   const p=from(q,x,z)
   p.y=chart.height(p.x,p.z)+.06
   place(u+3000,p,d<32?-PI/2:PI/2,['sailor','goodwife','maid','captain'][i%4],'walk',night?'lantern':i%3?null:market?'handbasket':'books')
  }
 }
 for(const [id,p] of site.square)if(!used.has(id)){p.leave();site.square.delete(id)}
}

export function makeCities(scene,chart,palette,throng,stage,quality){
 const live=new Map(),jobs=[]
 let heard
 function update(eye,g,target){
  if(!cities.length)return
  jobs.length=0
  const owner=g.w?.province?.sites?.open?.['deux.cloche']
  if(heard===false&&owner){
   const s=cities[0],b=s.lots.find(l=>l.tower),at=from(b,0,8,b.y+b.h+17)
   if(!b.plot.gone&&range(eye,s)<s.r+40)for(let i=0;i<3;i++)g.sound?.emit('bell',{at,r:950,delay:1.76*i,v:.86})
  }
  if(g.w?.province?.sites)heard=!!owner
  for(const s of cities){
   const d=range(eye,s)
   let site=live.get(s)
   if(d>11800&&(!target||range(s,target)>11800)){
    if(site){site.dispose();live.delete(s)}
    continue
   }
   if(!site){site=district(s,scene,chart,palette,stage,quality);live.set(s,site)}
   const visible=site.update(eye,target,jobs,!!owner,g.w?.time??g.clock)
   if(visible&&d<s.r+95||site.square.size)assembly(s,site,throng,chart,eye,g.w?.time??g.clock)
   if(visible&&d<s.r+95||site.people.size)passing(s,site,throng,chart,eye,g.w?.time??g.clock)
  }
  if(!jobs.length)return
  const stop=performance.now()+.8
  for(const row of jobs){
   while(!row.job.next().done)if(performance.now()>=stop)return
   row.job=null
   if(performance.now()>=stop)return
  }
 }
 function rooms(eye,out){
  for(const site of live.values())for(const b of site.rooms)if(range(b,eye)<60){
   out.push({x:b.x,z:b.z,a:b.a,w:b.w/2,d:b.d/2,y0:b.room.y0,y1:b.room.y1})
  }
 }
 function pending(){
  for(const site of live.values())if(site.rows.some(r=>r.wanted&&!r.made?.visible))return true
  return false
 }
 function lantern(eye){
  for(const site of live.values())for(const b of site.rooms){
   if(range(b,eye)>b.d||Math.abs(eye.y-b.y)>4)continue
   const p=from(b,0,1.1)
   if(range(p,eye)<b.d/2+.35)return {...p,y:b.y+2.39,shop:true}
  }
 }
 return {update,rooms,pending,lantern}
}
