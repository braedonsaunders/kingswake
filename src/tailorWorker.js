import {MeshoptSimplifier} from 'three/addons/libs/meshopt_simplifier.module.js'
import {pinions} from './pinions.js'
import {Tailor,unfold} from './tailor.js'
// The tailor's own room, so that nobody has to stand still while he sews.
let body,hashes={}
const urlOf=p=>hashes[p]?`/v/${hashes[p]}${p}`:p
const cut=new Map(),load=u=>{let p=cut.get(u);if(!p){p=fetch(urlOf('/folk/'+u)).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return unfold(r)});cut.set(u,p);p.catch(()=>cut.delete(u))}return p}
export async function sew({sex,palm,pinions:flies,people,shape,wear,head,hairStyle,beard,crowd,tied},order){
 body??=load('body.bin').then(b=>new Tailor(b))
 if(palm)return (await body).palm(sex)
 const donor=hairStyle&&hairStyle!=='bald'&&hairStyle!==head?hairStyle:null
 const [t,h,hh,...w]=await Promise.all([body,head?load('heads/'+head+'.bin'):null,donor?load('heads/'+donor+'.bin'):null,...wear.map(async([n,no,meta])=>({...await load('wear/'+n+'.bin'),no,meta}))])
 if(order)await turn(order)
 let fans
 if(flies){
  const i=w.findIndex(g=>g.id==='folded')
  if(i>=0){
   const cut=pinions(w[i],await load('wear/spread.bin'))
   w[i]=cut.body;fans=cut.fans
  }
 }
 const result=t.make({sex,people,shape,wear:w,head:h,hairHead:hh,hairStyle,beard,crowd,farOnly:crowd,tied})
 // At the far end of a square keep the same rest pose, seams, weights
 // and dye slots. Only the indices change. Do this once per shared cut,
 // off the game thread, never on an individual actor or on the close rig.
 if(crowd&&MeshoptSimplifier.supported){
  await MeshoptSimplifier.ready
  const {levels,position,normal}=result,ix=levels[2],attributes=new Float32Array(position.length)
  for(let i=0;i<attributes.length;i++)attributes[i]=normal[Math.floor(i/3)*4+i%3]/127
  const [far]=MeshoptSimplifier.simplifyWithAttributes(ix,position,3,attributes,3,[.006,.006,.006],null,
   Math.floor(ix.length*.32/3)*3,.028,['ErrorAbsolute','Prune'])
  levels.push(far)
 }
 if(fans)result.marks.fans=fans
 return result
}
// Let the patterns download together, but leave a turn between cuts so
// a request from the mirror or the pier can overtake the rest of town.
const orders=new Map(),ready=[]
function next(){
 const index=ready.findIndex(q=>q.first)
 ready.splice(index<0?0:index,1)[0].start()
 if(ready.length)schedule()
}
function schedule(){
 if(globalThis.scheduler?.postTask)scheduler.postTask(next)
 else setTimeout(next,0)
}
function turn(order){
 return new Promise(start=>{
  order.start=start
  if(ready.push(order)===1)schedule()
 })
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=async({data:{id,job,hashes:h,first}})=>{
 if(h){hashes=h;return}
 if(first){
  const order=orders.get(first)
  if(order)order.first=true
  return
 }
 const order={first:false}
 orders.set(id,order)
 try{
  const r=await sew(job,order)
  self.postMessage({id,r},[...new Set([r.position,r.normal,r.uv,r.skinIndex,r.skinWeight,r.part,r.blink,r.agape,...r.levels].filter(Boolean).map(a=>a.buffer))])
 }catch(e){self.postMessage({id,e:e.message})}
 finally{orders.delete(id)}
}
