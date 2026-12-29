import {clerk} from './shopTalk.js'
import {guns} from './arms.js'
import {arms,expendables} from './weapons.js'

// Left and right from the lake. Zero is the outer house on the quay.
const rows={
 west:['R1','L1','L2'],oak:['L0','R0','R2'],veil:['L1','R1','L2'],thorn:['L1','R1','R2'],
 cairn:['R0','L0','R2'],elm:['L0','R0','L2'],lamp:['R0','L0','L1'],saint:['R1','L1','R2'],
 salt:['L0','R0','L2'],kiln:['L1','R1','R2'],rook:['R0','L0','L1'],white:['L0','R0','R1'],
 crown:['R0','L0','R2'],bell:['R1','L1','L2'],pine:['R1','L2','R2'],tarn:['R1','R0','R2'],
 drift:['L1','R1','R2'],ash:['R1','L1','R2']
}
export const shopRow=(port,row)=>rows[port.id]?.includes(row)
const kinds=['gun','general','cloth'],{sin,cos,min,max,abs}=Math
export const sign={gun:'Gunsmith',general:'General store',cloth:'Outfitter'}
export const hours='7 AM to 9 PM'
export const shopHours=time=>time%2400>=80&&time%2400<1480
export const openShop=(w,s)=>shopHours(w.time)&&!(w.shops?.[s.id]?.until>w.time)
export const shopPoint=(l,x,z)=>({x:l.x+cos(l.a)*x+sin(l.a)*z,z:l.z-sin(l.a)*x+cos(l.a)*z})
export function inShop(l,p){
 const x=p.x-l.x,z=p.z-l.z
 return {x:x*cos(l.a)-z*sin(l.a),z:x*sin(l.a)+z*cos(l.a)}
}
export function shopAt(town,q,porch=0){
 if(!town||!q)return
 const p=town.local(q.x,q.z)
 for(const l of town.shops){
  if(abs(l.x-p.x)>14||abs(l.z-p.z)>14||abs(q.y-l.y)>2)continue
  const {x,z}=inShop(l,p)
  if(abs(x)<l.w/2&&z> -l.d/2&&z<l.d/2+porch)return {l,s:l.shop,x,z}
 }
}
// Walking takes a province. Keep its clock with it without copying the books.
const clocks=new WeakMap()
export const shopClock=w=>clocks.set(w.province,w)
export function locked(town,p,x,z,land){
 const w=clocks.get(land)||land&&clocks.get(Object.getPrototypeOf(land))
 if(!w||!town.shops?.length)return false
 const pt=town.local(x,z)
 for(const l of town.shops){
  if(abs(l.x-pt.x)>10||abs(l.z-pt.z)>10||openShop(w,l.shop))continue
  const b=inShop(l,pt)
  if(abs(b.x)<l.shop.door/2&&b.z<l.d/2+.28&&b.z>l.d/2-.65&&inShop(l,town.local(p.x,p.z)).z>=l.d/2+.28)return true
 }
 return false
}
const prices={musket:18,pistol:26,scatter:32,repeater:46,rifle:62,bayonet:8,powder:4,shot:4,gunparts:6,bow:9,sword:6,steel:13,axe:10,boardingaxe:14,spear:10,knife:6,maul:16,throwknife:4,firepot:4,smokepot:3,grenade:12,snare:3,deadfall:7,spikes:4,tripbell:5,broadhead:5,bodkin:7,hemlockarrow:9,firearrow:7}
const notes={powder:'Each round takes one powder and one shot.',shot:'Each round takes one powder and one shot.',gunparts:'Use these to make firearms and grenades.',bayonet:'Fit it to a musket for a close thrust.',bow:'Shoot plain arrows without limit or use special arrows.',sword:'Parry and chain three cuts.',steel:'Replace the cutlass blade with steel.',axe:'Cut timber with a hardwood axe.'}
const extras=['scatter','repeater','rifle','maul','hemlockarrow','grenade','deadfall','firepot','tripbell','bodkin','smokepot','firearrow','spikes']
function armoury(s){
 const list=[]
 for(const [k,base] of Object.entries(prices)){
  const i=extras.indexOf(k)
  if(!s.large&&i>=0&&(i+s.n*3)%extras.length>4)continue
  const o=guns[k]||arms[k]||expendables[k]
  list.push({k,base,desc:notes[k]||o.desc||o.use[1],qty:k==='powder'||k==='shot'?6:expendables[k]?.n||1})
 }
 return list
}
export function cost(s,item){
 return max(1,Math.round(item.base*(1+((s.n*5+item.k.length)%9-4)*.02)))
}
export function shopPlan(port,l,row){
 const i=rows[port.id]?.indexOf(row)
 if(!(i>=0))return
 const kind=kinds[i],n=Object.keys(rows).indexOf(port.id),large=['capital','market','fort'].includes(port.kind)
 const X=l.w/2,Z=l.d/2,f=(n+i)%2?1:-1,grocery=i===1
 const door=2.72,z=-Z+2.52+min(.9,(l.d-6)*.25)+(n%3)*.13
 const solid=[],counters=[],width=min(grocery?7.8:5.6,l.w-1.25)
 for(const role of grocery?[1,2]:[i?3:0]){
  const keeper=clerk(port.id,role,n),w=grocery?width/2-.09:width,x=grocery?(role===1?f:-f)*width/4:f*min(.82,(l.w-1.25-width)*.46)
  counters.push({x,z,w,d:.86,keeper,role})
 }
 const name=counters[0].keeper.name.split(' ')[1]+[' Arms',' & Co.',' Clothiers'][i]
 const s={id:port.id+'.'+kind,kind,name,n,large,door,ceiling:3.22,solid,counters,f,displays:[]}
 s.list=i===0?armoury(s):[]
 // A rail across each end keeps the space behind the till private.
 solid.push({x:0,z:(z+.43-Z)/2,w:l.w,d:z+.43+Z})
 const side=s.side={x:f*(X-.72),z:(z+Z)/2+.14,w:.6,d:min(3.2,Z-z-1.18)}
 solid.push(side)
 if(!i){
  const long=s.list.filter(o=>['musket','scatter','rifle','repeater'].includes(o.k))
  for(const [j,o] of long.entries())s.displays.push({k:o.k,x:-f*min(1.45,X*.46),y:1.26+j*.37,z:-Z+.61})
  for(const [i,y] of [.56,1.04,1.54,2.04].entries())for(const j of [-1,0,1]){
   s.displays.push({k:i%2?'broadhead':'powder',x:side.x,y:y+.18,z:side.z+f*j*side.d*.23,side:true})
  }
  s.displays.push({k:'pistol',x:counters[0].x+f*.65,y:.93,z,flat:true},{k:'musket',x:counters[0].x-f*.75,y:.93,z,flat:true})
 }
 return s
}

export const shopDay=time=>Math.floor((time-80)/2400)
export const shelfCount=(s,o)=>(o.qty>1?14:s.large?6:3)+(s.n+o.k.length)%3
export function remaining(w,s,o){
 const a=w.shops?.[s.id]
 return shelfCount(s,o)-(a?.day===shopDay(w.time)?a.sold[o.k]||0:0)
}
export const buyingPrice=(s,o)=>o.sell??max(1,Math.floor(cost(s,o)*.48))
export function counterAt(s,x,z){
 return s.counters.find(c=>abs(c.x-x)<=c.w/2+.06&&z>=c.z&&z-c.z<3.2)
}
