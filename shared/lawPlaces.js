import {wardAt,lotAt,lotsNear} from './lots.js'
import {lotBlocked,lotFloor,lotScreened} from './lotRules.js'
import {shores} from './harbors.js'
// Every place on the lake answers to somebody, and nobody has to say so.
// A city, a village, a town or a camp keeps a watch of its own, by the
// size the lake counts it. Everywhere else, the people look after themselves
// until a patrol rides in from the nearest town.
import {placeSize,dwellings} from './residents.js'
import './population.js'
import {sites,siteBlocked,siteFloor} from './sites.js'
import {watches} from './justice.js'
import {townAt} from './lakeside.js'
import {marches} from './marches.js'

const {abs,sin,cos,atan2,hypot,min,max,PI}=Math
// Six voices read the watch calls. These lines are on file for all of them.
const voices=['watch-quay','watch-north','watch-abbey','watch-fort','watch-pine','watch-gate']
const coats=[0x8a5a2b,0x3f6b52,0x7a3440,0x465a86,0x6c6a34,0x5c4673,0x2f6f78,0x935033]
const warnings=['I’ve asked you civilly once.','Put it away while it costs you nothing.','Easy! There’s a soul behind you.','Hands off it. Now.']
const alarms=['Watch! To me!','To arms! Double quick!','Send for the sergeant!','All hands to the watch!']
const hash=s=>{let h=17;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
const titled=id=>id.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')

function enlist(id,title){
 const h=hash(id)
 watches[id]??={name:title+' Watch',colour:coats[h%coats.length],patience:8+h%5,
  warning:warnings[h%warnings.length],alarm:alarms[(h>>>3)%alarms.length],voice:voices[h%voices.length]}
}
// The places with a watch of their own are the ones the lake counts as a
// village or a city (shared/residents.js). A floating one has no
// street to walk a beat on. Hamlets, camps and farms are `small`: see below.
const places=[]
for(const site of sites){
 const size=placeSize(site)
 if(size!=='village'||site.settle?.floating)continue
 const name=site.settle?.name||site.name||titled(site.id)
 const posts=dwellings(site.settle||{})>=8?4:3
 places.push({id:site.id,name,kind:size,x:site.x,z:site.z,r:max(60,min(130,site.r)),posts,number:100+places.length})
 enlist(site.id,name)
 if(site.settle?.race)watches[site.id].people=site.settle.race
}
export function placeAt(x,z,margin=0){
 // Outlaw ground is nobody's, however near a city it lies.
 if(marches.some(c=>hypot(x-c.x,z-c.z)<70))return
 let best,d=Infinity
 for(const p of places){
  const r=hypot(x-p.x,z-p.z)
  if(r<p.r+margin&&r/p.r<d){best=p;d=r/p.r}
 }
 return best
}

// A place in the shape the watch already reads a town: a local frame, the
// ground, what is solid, and where a beat can be walked.
const plans=new WeakMap()
export function forgetPrecincts(chart,under){
 const places=plans.get(chart.source||chart)
 if(!places)return
 for(const [id,d] of places){
  const r=d.r+60
  if(under(d.port.x-r,d.port.z-r,2*r))places.delete(id)
 }
}
export function precinct(chart,place){
 chart=chart.source||chart
 let made=plans.get(chart)
 if(!made)plans.set(chart,made=new Map())
 // A patrol's ground is wherever the trouble was, so it is never kept.
 let d=!place.port&&made.get(place.id)
 if(d)return d
 const {x:cx,z:cz,r}=place
 const local=(x,z)=>({x:x-cx,z:z-cz}),world=(x,z)=>({x:cx+x,z:cz+z})
 // People finding their way ask about the same ground thousands of times a
 // second, so each quarter metre of it is worked out once.
 const heights=new Map(),solid=new Map()
 function kept(map,x,z,find){
  const i=Math.round((x-cx)*4),j=Math.round((z-cz)*4),k=i*65536+j
  let v=map.get(k)
  if(v===undefined){
   if(map.size>120000)map.clear()
   map.set(k,v=find(cx+i/4,cz+j/4))
  }
  return v
 }
 const ground=(x,z)=>kept(heights,x,z,(X,Z)=>{
  const h=chart.height(X,Z)
  return max(h,siteFloor(X,Z,h,1.3),place.ward?lotFloor(chart,X,Z,h):-Infinity)
 })
 const blocked=(x,z)=>kept(solid,x,z,(X,Z)=>{const y=ground(X,Z);return y<.03||siteBlocked(X,y,Z)||!!place.ward&&lotBlocked(chart,X,y,Z)})
 const reserved=(x,z)=>hypot(x-cx,z-cz)<r+40
 // A way a pair of boots can go without climbing or swimming.
 function walks(a,b){
  const n=Math.ceil(hypot(a.x-b.x,a.z-b.z)/.35)
  let y=ground(a.x,a.z)
  for(let i=1;i<=n;i++){
   const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,h=ground(x,z)
   if(blocked(x,z)||abs(h-y)>.55)return false
   y=h
  }
  return true
 }
 const roomy=(x,z)=>!blocked(x,z)&&[[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]].every(([u,v])=>!blocked(x+u,z+v)&&abs(ground(x+u,z+v)-ground(x,z))<.55)
 let spots
 // Open ground beside something built: a door, a wall, a bench, a woodpile.
 function survey(){
  if(spots)return spots
  spots=[]
  // Street routes already have surveyed points. Keep the watch on the
  // real street rather than searching a whole grid on the first footstep.
  if(place.ward){
   for(const {road:{x,z}} of place.city.lots){
    const u=x-cx,v=z-cz
    if(hypot(u,v)>r||blocked(x,z))continue
    spots.push({x,z,u,v})
   }
   return spots
  }
  const R=min(r,190),step=max(4,R/28)
  for(let u=-R;u<=R;u+=step)for(let v=-R;v<=R;v+=step){
   if(hypot(u,v)>R)continue
   const x=cx+u,z=cz+v
   if(!roomy(x,z))continue
   const near=[5,10].some(k=>[0,1,2,3,4,5,6,7].some(i=>siteBlocked(x+k*sin(i*PI/4),ground(x,z),z+k*cos(i*PI/4))))
   spots.push({x,z,u,v,near})
  }
  const built=spots.filter(s=>s.near)
  if(built.length>=place.posts*3)spots=built
  return spots
 }
 // Posts spread as far from one another as the place allows.
 function anchors(count){
  const all=survey(),out=[]
  if(!all.length)return out
  out.push(all.reduce((a,b)=>hypot(b.u,b.v)<hypot(a.u,a.v)?b:a))
  while(out.length<count){
   let best,far=3
   for(const s of all){
    const gap=min(...out.map(o=>hypot(o.u-s.u,o.v-s.v)))
    if(gap>far){best=s;far=gap}
   }
   if(!best)break
   out.push(best)
  }
  return out
 }
 function beats(){
  return anchors(place.posts).map(a=>{
   const path=[[a.u,a.v]]
   for(const s of spots){
    const gap=hypot(s.u-a.u,s.v-a.v),last=path.at(-1)
    if(gap>5&&gap<19&&hypot(s.u-last[0],s.v-last[1])>5&&walks(world(...last),s)&&walks(s,a))path.push([s.u,s.v])
    if(path.length>2)break
   }
   // A post with no round to walk is stood.
   if(path.length<2)path.push([a.u,a.v])
   return path
  })
 }
 // The boards stand on the first clear bit of flat ground out from the
 // middle post, which a dock's chart pin may not be.
 let boards
 function stocks(){
  if(boards!==undefined)return boards
  boards=null
  const from=anchors(1)[0]||{u:0,v:0}
  for(let k=2;k<60&&!boards;k+=1.5)for(let i=0;i<20;i++){
   const a=i*PI/10,u=from.u+k*sin(a),v=from.v+k*cos(a),x=cx+u,z=cz+v,y=ground(x,z)
   if(!roomy(x,z)||[0,1,2,3,4,5,6,7].some(j=>blocked(x+2*sin(j*PI/4),z+2*cos(j*PI/4))||abs(ground(x+2*sin(j*PI/4),z+2*cos(j*PI/4))-y)>.3))continue
   boards={x,z,y,u,v,yaw:atan2(-u,v)}
   break
  }
  return boards
 }
 // Walls a relief can come round without being seen arriving.
 let lots
 const walls=()=>lots??=(place.city?.lots||[]).map(l=>({type:'house',x:l.x-cx,z:l.z-cz,w:l.w,d:l.d,a:l.yaw??l.a,y:l.y??ground(l.x,l.z),h:l.h||6,floors:2}))
 let paths
 d={precinct:true,ward:place.ward,key:place.id,number:place.number,seed:hash(place.id),port:{id:place.port?.id||place.id,name:place.port?.name||place.name,kind:place.kind,landX:cx,landZ:cz,x:cx,z:cz},
  yaw:0,side:1,r,q:r,tip:r,high:-r,back:-r,street:0,piers:[],local,world,ground,level:(u,v)=>ground(cx+u,cz+v),
  blocked,runner:blocked,reserved,walks,beats,
  get boards(){return stocks()},
  get lots(){return walls()},
  get paths(){return paths??=[{points:survey().filter((_,i)=>i%5===0).map(s=>[s.u,s.v])}]}}
 if(place.ward)d.screened=(a,b)=>lotScreened(chart,a,b)
 if(!place.port)made.set(place.id,d)
 return d
}
// Each street watch answers to the port's existing warrant book. Bound
// patrols to the surrounding blocks and keep their routes local to this lake.
const blocks=new WeakMap()
export function wardWatch(chart,x,z,margin=0){
 const city=wardAt(x,z)?.city
 if(!city||!lotAt(x,z,38+margin)||marches.some(c=>hypot(x-c.x,z-c.z)<70))return null
 const i=Math.floor(x/144),j=Math.floor(z/144),number=100000+(i+360)*320+j+160
 const id='ward.'+city+'.'+number
 let book=blocks.get(chart)
 if(!book)blocks.set(chart,book=new Map())
 if(book.has(id))return book.get(id)
 const u=144*i+72,v=144*j+72,lots=lotsNear(u,v,132)
 if(!lots.length)return null
 const d=precinct(chart,{id,number,ward:true,city:{lots},port:shores[city],kind:'ward',x:u,z:v,r:146,posts:3})
 book.set(id,d)
 return d
}
// Whose ground this is. A town's own streets first, then a place with a watch.
export function lawAt(chart,x,z,margin=0){
 const town=townAt(chart,x,z)
 if(town?.reserved(x,z))return town
 const p=placeAt(x,z,margin)
 return p?precinct(chart,p):wardWatch(chart,x,z,margin)
}
