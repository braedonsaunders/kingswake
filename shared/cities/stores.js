import {shopPlan,shopPoint,sign} from '../shops.js'
import {block,from,room} from '../plan.js'

// These are addresses, in gun, general, cloth and hardware order. Keep the
// taverns and story counters on their original plots, with their original ids.
const streets={
 deux:[['deux',11,'11-0','11-2','11-4','11-6'],['vieux',2,'45-4','46-6','45-3','46-5']],
 glasshouse:[['glasshouse',12,1,13,3,11]],
 bellows:[['bellows',1,21,8,2,11]]
}
const boards=['GUNSMITH','GENERAL STORE','OUTFITTER','HARDWARE']
const french=['ARMURERIE','MAGASIN GÉNÉRAL','HABILLEMENT','QUINCAILLERIE']
export const shopSigns=boards.map(name=>name+'   •   7 AM – 9 PM')

export function openStores(s){
 if(!streets[s.id])return
 const shops=[]
 for(const [id,n,...addresses] of streets[s.id]){
  const port={id,name:id==='vieux'?'Vieux-Port':s.name,kind:'capital'}
  for(const [i,address] of addresses.entries()){
   const b=s.lots.find(l=>s.streets?l.id===s.id+'.'+address:l.bay===address)
   const walk=b.walk||0,w=b.w,d=b.d-walk
   const frame={x:0,z:0,a:b.a},o={...from(frame,0,-walk/2),a:b.a}
   const x=b.x+o.x-s.x,z=b.z+o.z-s.z
   const l={x,z,w,d,a:b.a,plot:b.plot,get y(){return b.y}}
   const shop=l.shop=shopPlan(port,l,null,{i,n})
   shop.door=s.streets?1.96:2.4
   shop.label=sign[shop.kind]
   shop.window=['tools','pantry','hats','tools'][i]
   shop.board=s.streets?french[i]+'  •  7 H – 21 H':shopSigns[i]
   shop.sign=54+i
   for(const [j,c] of shop.counters.entries()){
    c.at=shopPoint(l,c.x,c.z-c.reach)
    c.id=17000+shops.length*4+j
    c.key=s.id+'.square'+c.id+'.'+c.keeper.as
   }
   const r=room({...o,w,d,top:3.65,t:.3,doors:[{side:'f',at:0,w:shop.door}]})
   // Only the last solid fills the building. The veranda posts and
   // pavement are independent of whether there is a shop downstairs.
   b.plot.solids.pop()
   b.plot.solids.push(...r.solids)
   // Keep walkers clear of the opposite-wall showcase, stove and corner stock.
   const opp=-shop.f*(w/2-.85),cz=shop.counters[0].z,span=Math.max(1.8,d/2-cz-2.1)
   shop.solid.push({x:opp,z:(cz+d/2)/2+.25,w:1.05,d:span})
   for(const c of shop.solid)b.plot.solids.push(block(o,c.x,c.z,c.w,c.d,1.18))
   b.plot.floors.push(r.floor)
   b.store=l
   b.room={...r.dark,get y0(){return b.y-.14},get y1(){return b.y+3.62}}
   if(s.streets){
    b.plot.shape.push({...frame,x:-Math.sin(b.a),z:-Math.cos(b.a),w,d:d+.9,turn:[Math.cos(b.a),Math.sin(b.a)],mode:'cut',fall:1.35})
   }
   shops.push(l)
  }
 }
 s.stores={shops,city:true,port:{id:s.id},yaw:0,local:(x,z)=>({x:x-s.x,z:z-s.z}),world:(x,z)=>({x:x+s.x,z:z+s.z})}
}
