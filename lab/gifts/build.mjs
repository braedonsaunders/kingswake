// Puts drawings up on a lake the way a player does: the same actions, through
// the same rules, with every plank paid for. Gives back what the server refused.
import {place} from './lodge.mjs'
import {holdAt} from '../../shared/holds.js'
import {store} from '../../server/goods.js'
import {storeyId} from '../../shared/workshop.js'
import {lift} from '../../shared/joinery.js'

const near=[[0,1],[1,0],[0,-1],[-1,0]]
export function raise(world,p,{bays,parts,things},{stand,levels}){
 const v=world.w.province,said=[],refused=[],spent={},emit=world.emit
 world.emit=m=>{if(m.type==='notice')said.push(m.text)}
 const town=store(world.w,holdAt(v,stand.x,stand.z)),pockets={wood:900,stone:900,ore:300,food:200,peg:200,bar:100,cloth:100,spirit:50,ink:50,gold:200}
 const fill=()=>{for(const k in pockets)town.goods[k]=(town.kept?.[k]||0)+pockets[k]}
 const act=(a,what)=>{
  fill();said.length=0
  const before={...town.goods},mine={...p.goods};world.cool.clear();world.action(p,a)
  for(const k in pockets){const n=(before[k]||0)-(town.goods[k]||0)+(mine[k]||0)-(p.goods[k]||0);if(n>0)spent[k]=(spent[k]||0)+n}
  return ok=>{if(!ok())refused.push(what+': '+(said.at(-1)||'nothing happened'))}
 }
 Object.assign(p.travel,{x:stand.x,z:stand.z,y:world.atlas.height(stand.x,stand.z),yaw:0,pitch:0,swim:false})
 // Floors first, each one tied to the floor beside it.
 const laid=new Map(),at=(i,j)=>laid.get(i+'/'+j)
 for(const [how,{first,...plan}] of Object.entries(levels)){
  const list=bays.filter(b=>b.how===how),queue=list.filter(b=>b.i===first[0]&&b.j===first[1]),seen=new Set(queue)
  for(const b of queue){
   const {x,z}=place(b.i,b.j),tie=near.map(([di,dj])=>at(b.i+di,b.j+dj)).find(q=>q?.how===how)?.b.id
   act({type:'expedition',op:'plan',kind:'deck',x,z,r:0,grid:true,...plan,...tie!=null&&{tie}},'floor '+b.i+','+b.j)(()=>{const q=v.builds.at(-1);if(q?.kind!=='deck'||q.x!==x||q.z!==z)return false;laid.set(b.i+'/'+b.j,{b:q,how});return true})
   const q=at(b.i,b.j)?.b;if(q)for(let n=0;n<80&&!q.done;n++){fill();const was={...town.goods};world.work(q,p);for(const k in pockets)if(was[k]>town.goods[k])spent[k]=(spent[k]||0)+was[k]-town.goods[k]}
   for(const [di,dj] of near){const o=list.find(o=>o.i===b.i+di&&o.j===b.j+dj);if(o&&!seen.has(o)){seen.add(o);queue.push(o)}}
  }
  for(const b of list)if(!seen.has(b))refused.push('floor '+b.i+','+b.j+': stands on its own')
 }
 let fitted=0
 for(const {i,j,slot,...o} of parts){
  const b=at(i,j)?.b;if(!b){refused.push('piece '+i+','+j+' '+slot+': no floor');continue}
  const rev=b.joinRev||0
  act({type:'joinery',id:b.id,slot,rev,...o},o.kind+' '+i+','+j+' '+slot)(()=>(b.joinRev||0)>rev&&++fitted)
 }
 // Then the furniture, set down by somebody standing on that floor.
 const home={...p.travel};let set=0
 for(const {kind,i,j,u,v,r,l} of things){
  const b=at(i,j)?.b;if(!b){refused.push(kind+' '+i+','+j+': no floor');continue}
  const list=()=>(l?b.upper?.[l]:b.furniture)?.length||0,n=list()
  Object.assign(p.travel,{x:b.x+(i<5?3:-3),z:b.z,y:b.y+lift*l})
  act({type:'workshop',op:'place',base:storeyId(b.id,l),kind,x:b.x+u,z:b.z+v,r,source:'make'},kind+' '+i+','+j+' storey '+l)(()=>list()>n&&++set)
 }
 Object.assign(p.travel,home)
 world.emit=emit
 return {refused,spent,fitted,set,laid,at}
}
