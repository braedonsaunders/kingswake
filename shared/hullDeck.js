import {hulls,muzzle,gunAt} from './navy.js'
// The deck of a sailing ship, in her own frame: bow towards -z, starboard
// towards +x. The shipwright planks it from these lines, the server walks
// people about on it, and both of them know where the masts are.
const {min,max,abs,hypot,ceil,round}=Math
const ease=(t,a,b)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k)}
export function form(hull){
 const h=hulls[hull],{L,B,H}=h,tall=!!h.tall,c=h.cut||{}
 const half=L/2,beam=B/2,castle=c.castle??(tall?1.75:.84)
 const width=t=>beam*(t<0?max(.0005,1-(-t)**(c.bow??2.12))**(c.bluff??.71):1-(c.tail??(tall?.27:.38))*t**2.3)
 const sheer=t=>H*(1+(c.sheer??1)*(.12*t*t+.2*t**6))
 const waist=c.waist??.94+.05*(H-1.3)
 // How far the bulwark stands above the deck edge: low amidships, up over the
 // quarterdeck in one sweep, and a little again at the bow.
 const wall=t=>waist+castle*ease(t,.5,.63)+.34*ease(-t,.52,.82)
 const inward=y=>.045*y
 const quarter=.6,floorY=sheer(1)+castle,rise=floorY-sheer(quarter),steps=max(3,round(rise/.21)),run=.235*steps
 // One flight up the middle to the quarterdeck, or two where a mast is in the way.
 const z=half*quarter,barred=h.masts.some(([m])=>m*L>z-run-.4&&m*L<z+.4)
 const stairs=barred?[{x:-1.08,w:.5},{x:1.08,w:.5}]:[{x:0,w:.56}]
 return {tall,plain:!!c.plain,keel:c.keel??1,flat:c.flat??.57,half,beam,castle,width,sheer,waist,wall,inward,floorY,quarter,rise,steps,run,stairs,flank:stairs.at(-1).x+stairs.at(-1).w}
}
// Where the hatch and the capstan are, out of the way of the masts.
export function stowage(hull){
 const {L,B,masts,open:hold,house}=hulls[hull];if(hold)return {w:B*hold.w,d:L*hold.d,hole:hold.at,open:true}
 if(house)return {w:min(.8,B*.15),d:.6,hole:house.at+house.d+1.5/L}
 const taken=masts.map(m=>m[0]),w=min(1.15,B*.17),d=min(1.6,L*.07)
 const open=(taken,gap)=>[.03,-.03,.08,-.08,.12,-.12,.16,.19,-.16].reduce((a,z)=>{const near=min(...taken.map(m=>abs(m-z)));return near*L>gap&&a==null?z:a},null)??.12
 const hole=open(taken,d+.5);return {w,d,hole,drum:open([...taken,hole],d+1.6)*L}
}
// Identical footprints for the engine builder and walkers. Open cross-passages
// either side of the engine let someone go through the house from either rail.
export function machinery(h){
 const {at,w,d}=h.house,x=w*h.B,z=at*h.L,r=d*h.L
 const open=h.plant==='launch',liner=h.plant==='liner',bore=open?.315:liner?.57:.41
 const solids=[[-bore,bore,z-r*.58-bore,z+r*.14+bore]]
 if(!open){
  for(const side of [-1,1]){
   const tip=z+side*r
   solids.push([-x,x,tip-.05,tip+.05])
   for(const end of [-1,1]){
    const a=end*x
    const from=side===1?z-r*.34:z-r
    const to=side===1?z+r-1.27:z-r*.34-1.24
    if(to>from)solids.push([a-.04,a+.04,from,to])
   }
  }
 }
 return {solids,x,z,r,bore,liner,open}
}
const R=.26,plans=new Map()
export function hullPlan(hull){
 if(plans.has(hull))return plans.get(hull)
 const h=hulls[hull],k=form(hull),{L,B,H}=h,{half,width,sheer,floorY,run,stairs}=k,{drum}=stowage(hull)
 const brk=half*k.quarter,footY=h.lower?sheer((brk-run)/half):H
 const cw=min(1,width(-.54)*.8),post=(x,z,r)=>[x-r,x+r,z-r,z+r],solid=[[],[]]
 for(const [m] of h.masts)solid[m*L>brk?1:0].push(post(0,m*L,.2))
 for(const bank of ['left','right'])for(let i=0;i<h.guns;i++){const [x,,z]=muzzle({...h},bank,i),s=Math.sign(x);solid[0].push([min(s*(abs(x)-1.75),s*(abs(x)-.6)),max(s*(abs(x)-1.75),s*(abs(x)-.6)),z-.34,z+.34])}
 solid[0].push([-cw,cw,-L*.27-.26,-L*.27+.26]);if(drum!=null&&L>20)solid[0].push(post(0,drum,.4))
 // An open hold is not for walking over, and neither is a boiler.
 if(h.plant)solid[0].push(...machinery(h).solids)
 for(const q of [h.open,!h.plant&&h.house])if(q)solid[0].push([-B*q.w,B*q.w,L*(q.at-q.d),L*(q.at+q.d)])
 {const [,,z]=muzzle({...h},'deck');solid[0].push(post(0,z+.85,.42))}
 const wz=L*.38+.18;solid[1].push([-.2,.2,wz-.24,wz+.3],post(.74,wz-.02,.2))
 // Nobody walks through the high end of a flight from the side.
 for(const s of stairs)solid[0].push([s.x-s.w+.1,s.x+s.w-.1,brk-min(run*.68,run-R-.06),brk])
 const floors=(x,z,pad)=>{
  const out=[],t=z/half
  if(z>-half*.93+pad&&z<brk-.04-pad&&abs(x)<width(t)-.36-pad)out.push([sheer(t)+.05,0])
  if(z>brk+.1&&z<half-.12-pad&&abs(x)<width(t)-.32-pad)out.push([floorY+.03,1])
  const u=(z-brk+run)/run;if(u>-.02&&z<brk+.5&&stairs.some(s=>abs(x-s.x)<s.w-pad*.5))out.push([footY+.05+(floorY-footY-.02)*max(0,min(1,u)),.5])
  return out
 }
 const standing=(x,z,y,pad=R)=>{let best=null;for(const f of floors(x,z,pad))if(f[0]<=y+.62&&f[0]>=y-.7&&(!best||f[0]>best[0]))best=f;return best}
 const blocked=(x,z,l)=>l%1===0&&solid[l].some(([a,b,c,d])=>x>a-R&&x<b+R&&z>c-R&&z<d+R)
 const free=(x,z,y)=>{const f=standing(x,z,y);return f&&!blocked(x,z,f[1])?f:null}
 // Whoever walks at a flight of stairs a little to one side of it means the
 // stairs, not the banister.
 const banister=(q,b)=>{
  if(b>0?q.z<brk-run-.5||q.z>brk:q.z<brk||q.z>brk+.62)return 0
  const s=stairs.find(s=>abs(q.x-s.x)<s.w+.42);return s?s.x-q.x:0
 }
 function pacing(q,dx,dz){
  const n=max(1,ceil(hypot(dx,dz)/.16));let moved=false
  for(let i=0;i<n;i++){
   let went=false
   for(const [a,b] of [[dx/n,dz/n],[dx/n,0],[0,dz/n]]){
    if(!a&&!b)continue
    const f=free(q.x+a,q.z+b,q.y);if(!f)continue
    q.x+=a;q.z+=b;q.y=f[0];q.level=f[1];moved=went=true;if(!b&&abs(dz)>abs(dx)*1.5)went=false;break
   }
   if(went||!dz||abs(dz)<abs(dx)*1.5)continue
   const u=banister(q,dz);if(abs(u)<.02)continue
   const a=Math.sign(u)*min(abs(u),abs(dz/n)),f=free(q.x+a,q.z,q.y);if(f){q.x+=a;q.y=f[0];q.level=f[1];moved=true}
  }
  return moved
 }
 // Somebody up on the quarterdeck is out of reach of somebody in the waist.
 const unwalled=(a,b)=>abs(a.y-b.y)<=1.5
 // Every place anybody can walk to from the wheel, for choosing where to stand.
 const spots=[],seen=new Set(),open=[{x:0,z:L*.38-.55,y:floorY+.03,level:1}]
 while(open.length){
  const q=open.pop(),k=round(q.x/.3)+','+round((q.z-L*.38+.55)/.3)+','+round(q.y/.7);if(seen.has(k))continue;seen.add(k)
  if(q.level%1===0&&free(q.x,q.z,q.y))spots.push({x:q.x,z:q.z,y:q.y,l:q.level})
  for(const [u,v] of [[.3,0],[-.3,0],[0,.3],[0,-.3]]){const n={...q};pacing(n,u,v);if(hypot(n.x-q.x-u,n.z-q.z-v)<.02)open.push(n)}
 }
 // Over the side amidships, as near the rail as there is room.
 const way=side=>spots.filter(o=>o.l===0&&o.x*side>0).reduce((a,o)=>{const n=abs(o.z-L*.02)+(width(o.z/half)-abs(o.x))*2.4;return !a||n<a.n?{...o,n}:a},null)
 const chest={x:-(width(.76)-.95),z:half*.76,y:floorY+.03},colours={x:0,z:half-.62,y:floorY+.03}
 const plan={hull,L,B,half,width,start:way(1),floors,standing,free,pacing,unwalled,spots,way,chest,colours,solid,floorY,deckY:sheer(0)+.05}
 plans.set(hull,plan);return plan
}
// Where the plank goes: as near amidships as there is open deck behind the rail,
// clear of the guns, the house and the paddle boxes. Aft is +z.
const ways=new Map()
// Every place that will do, best first. The first is the one she is built for.
export const wayOut=hull=>waysOut(hull)[0]
export function waysOut(hull){
 if(ways.has(hull))return ways.get(hull)
 const h=hulls[hull],p=hullPlan(hull),big=h.guard>1.4,hub=h.house?L0(h):0,box=h.guard?(big?2.63+3.2:1.68+1.7)+.5:0
 const deck=p.spots.filter(q=>q.l===0),edge=z=>p.width(z/p.half)-.36-R
 const list=[]
 for(let i=0;i<=round(h.L*.34/.2);i++)for(const f of i?[-1,1]:[1]){
  const z=f*i*.2;if(box&&abs(z-hub)<box)continue
  let cost=abs(z)
  for(let g=0;g<h.guns;g++)if(abs(gunAt(h,g)-z)<1.05)cost+=7
  // A clear step in from the rail, a pace to either side and another towards the middle.
  for(const [a,b] of [[0,0],[0,-.6],[0,.6],[-.8,0]])if(!deck.some(q=>q.x>0&&hypot(q.x-edge(z)-a,q.z-z-b)<.42))cost+=!a&&!b?90:b?4:6
  list.push({z,cost})
 }
 list.sort((a,b)=>a.cost-b.cost);const good=list.filter((o,i)=>!i||o.cost<90).map(o=>o.z)
 ways.set(hull,good);return good
}
const L0=h=>h.L*h.house.at
export const wayBetween=(a,b)=>hypot(a.x-b.x,a.z-b.z)+abs(a.y-b.y)*3
// A ship that has been boarded, and the word for her deck.
export const deckId=e=>'e:'+e.id
export const shipOfDeck=(fleet,id)=>fleet?.enemies?.find(e=>'e:'+e.id===id)

// Ray against the drawn hull, bulwark and deckhouse of any ship in hulls.js.
// Open air over the waist and quarterdeck stays clear so people aboard can be hit.
export function shipHullHit(a,b,s,pad=0){
 const h=hulls[s.hull]
 if(!h)return null
 const k=form(s.hull),c=Math.cos(s.yaw),sn=Math.sin(s.yaw)
 const ax=(a.x-s.x)*c+(a.z-s.z)*sn,az=(a.z-s.z)*c-(a.x-s.x)*sn,ay=(a.y||0)-(s.y||0)
 const bx=(b.x-s.x)*c+(b.z-s.z)*sn,bz=(b.z-s.z)*c-(b.x-s.x)*sn,by=(b.y||0)-(s.y||0)
 const dx=bx-ax,dy=by-ay,dz=bz-az
 const top=k.floorY+(h.house?2.5:k.waist+1.2)+pad
 let near=0,far=1
 for(const [v,step,lo,hi] of [[ax,dx,-k.beam-pad,k.beam+pad],[az,dz,-k.half-pad,k.half+pad],[ay,dy,-(h.draft||1.2)-pad,top]]){
  if(abs(step)<1e-6){if(v<lo||v>hi)return null;continue}
  const u=(lo-v)/step,w=(hi-v)/step
  near=max(near,min(u,w));far=min(far,max(u,w))
  if(near>far)return null
 }
 const mach=h.plant?machinery(h):null,brk=k.half*k.quarter
 const hit=(x,y,z)=>{
  const t=max(-1,min(1,z/k.half)),w=k.width(t),sh=k.sheer(t),ax_=abs(x)
  if(ax_<=w+pad&&z>=-k.half-pad&&z<=k.half+pad){
   const deck=z>=brk?k.floorY:sh
   if(y<=deck+pad)return true
   if(y<=sh+k.wall(t)+pad&&(ax_>=w-.18-pad||z>=k.half-.18-pad||z<=-k.half*.92+pad))return true
  }
  if(mach&&y>=sh&&y<=sh+2.35+pad){
   if(mach.solids.some(([x0,x1,z0,z1])=>x>=x0-pad&&x<=x1+pad&&z>=z0-pad&&z<=z1+pad))return true
  }else if(h.house&&!h.plant&&y>=sh&&y<=sh+2.35+pad){
   const {at,w:hw,d:hd}=h.house
   if(ax_<=h.B*hw+pad&&z>=h.L*(at-hd)-pad&&z<=h.L*(at+hd)+pad)return true
  }
  return false
 }
 const len=hypot(dx,dy,dz)
 if(len<1e-4)return hit(ax,ay,az)?0:null
 const step=.08/len,start=max(near,.05/len)
 let prev=start
 for(let t=start;t<=far+1e-7;t=min(far,t+step)){
  if(hit(ax+dx*t,ay+dy*t,az+dz*t)){
   let lo=prev,hi=t
   for(let i=0;i<5;i++){const m=(lo+hi)*.5;if(hit(ax+dx*m,ay+dy*m,az+dz*m))hi=m;else lo=m}
   return hi
  }
  prev=t
  if(t>=far)break
 }
 return null
}
// Sole above the keel, half breadth inside the frames, forward and aft
// bulkheads, then the uppermost tread and the run towards the bow.
const lower={
 swift:[-.77,.92,-3.15,3.3,0,1.08,1.56],
 heron:[-.66,1.09,-4.75,4.8,0,.28,1.8],
 schooner:[-.66,1.43,-6.25,6.5,0,1.6,2],
 scow:[-.71,1.38,-5,4.6,0,-2.92,1.47],
 trader:[-.21,2.24,-5.5,5,0,1.45,2.2],
 barge:[-.6,1.94,-6.25,6.85,0,-3.01,1.69],
 longbarge:[-.34,3.51,-9.5,9,0,7.26,1.92],
 gunscow:[-.7,1.72,-4.9,4.8,0,.94,1.57],
 brig:[-.31,2.12,-6.4,6.55,0,1.26,2.2],
 crown:[.34,3.09,-8.3,8,-1.34,1.8,2.38],
 frigate:[.27,3.15,-9.6,9.45,0,4.52,2.45],
 tug:[-.57,1.67,-5,4.9,-1.98,1.3,1.75],
 liner:[-.21,3.18,-10.4,9.86,0,8.16,2.29],
 packet:[-.49,2.17,-8,8,0,-5.43,1.9]
}
export function lowerDeck(hull){
 const a=lower[hull]
 if(!a)return null
 const [y,w,start,end,x,z,run]=a
 return {y,w,start,end,x,z,run}
}
