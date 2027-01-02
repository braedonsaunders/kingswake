import {hulls,muzzle,gunAt,offset,bearing} from './navy.js'
// The deck of a sailing ship, in her own frame: bow towards -z, starboard
// towards +x. The shipwright planks it from these lines, the server walks
// people about on it, and both of them know where the masts are.
const {min,max,abs,hypot,ceil,round}=Math
const ease=(t,a,b)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k)}
// Each ship has her own break of deck. Height of the castle, centre of
// the port stair, centre of the companion and boarding station along the rail.
const breaks={
 dreadnought:[2.65,-1.68,3.46,5.34],
 sovereign:[1.75,-1.42,1.42,3.58],
 swift:[.65,-.69,.66,.08],mackinaw:[.71,-.86,.62,-1.12],
 heron:[1.03,-.72,.71,-.3],schooner:[1.07,-.78,.78,1.23],
 scow:[.84,-1.26,1.27,0],trader:[1.75,-1.23,1.23,1.75],
 barge:[.76,-.88,1.44,-1.55],longbarge:[.81,-1.83,1.79,0],
 gunscow:[.83,-.85,1.02,2.55],brig:[1.23,-.86,.96,3.98],
 crown:[2.42,-1.25,2.7,0],frigate:[1.59,-1.48,1.52,5.45],
 tug:[.89,-.8,.87,3.12],
 liner:[1.62,-1.44,1.49,6.66],packet:[1.09,-.94,1.17,6.95]
}
export function form(hull){
 const h=hulls[hull],{L,B,H}=h,tall=!!h.tall,c=h.cut||{}
 const half=L/2,beam=B/2,[castle,stair,door,gang]=breaks[hull]||[c.castle, -1.25,2.7,0]
 const width=t=>beam*(t<0?max(.0005,1-(-t)**(c.bow??2.12))**(c.bluff??.71):1-(c.tail??(tall?.27:.38))*t**2.3)
 const sheer=t=>H*(1+(c.sheer??1)*(.12*t*t+.2*t**6))
 const waist=c.waist??.94+.05*(H-1.3)
 // How far the bulwark stands above the deck edge: low amidships, up over the
 // quarterdeck in one sweep, and a little again at the bow.
 const wall=t=>waist+castle*ease(t,.5,.63)+.34*ease(-t,.52,.82)
 const inward=y=>.045*y
 const quarter=.6,floorY=sheer(1)+castle,rise=floorY-sheer(quarter),steps=max(4,round(rise/.214)),run=.215*steps
 if(h.oared)return {tall:false,door:0,gang:0,plain:true,keel:1,flat:.62,half,beam,castle:0,width,sheer:()=>H,waist:.25,wall:()=>.25,inward,floorY:H,quarter:1,rise:0,steps:0,run:0,stairs:[],flank:0}
 const stairs=h.lower?[{x:stair,w:.56},{x:-stair,w:.56}]:[{x:stair,w:.54}]
 return {tall,door,gang,plain:!!c.plain,keel:c.keel??1,flat:c.flat??.57,half,beam,castle,width,sheer,waist,wall,inward,floorY,quarter,rise,steps,run,stairs,flank:stairs.at(-1).x+stairs.at(-1).w}
}
// Nine pairs sit outside the hold lining, facing aft. The last
// shoulder stays forward of the break of deck.
export const sweepBay={inner:1.98,outer:3.32,run:6.31}
export const sweepSeats=Array.from({length:18},(_,i)=>{
 const side=i%2?1:-1,z=((i>>1)-4)*1.43
 return {seat:9+i,side,x:side*2.43,y:.04,z:z-.38,pin:[side*3.62,.86,z]}
})
// Distance down to the sole and length of the companion. A shallow boat
// borrows some of her headroom from the hood above the quarterdeck.
const flights={
 dreadnought:[.47,.93],
 swift:[.764,.88],mackinaw:[.86,.91],heron:[.79,.92],schooner:[.71,.84],
 scow:[1.14,1.32],trader:[.47,.84],barge:[1.25,1.44],longbarge:[1.17,1.46],
 gunscow:[1.17,1.36],brig:[.53,.78],sovereign:[.43,.83],crown:[.43,.83],frigate:[.42,.79],
 tug:[1.02,1.19],liner:[.5,.92],packet:[.78,.93]
}
export function companion(hull){
 const f=form(hull),z=f.half*f.quarter,sill=f.sheer(f.quarter)+.035
 const x=f.door,w=f.beam<2.5?.51:f.tall?.64:.56,top=sill+2.07
 const [drop,run]=flights[hull]||[.42,.79],floor=max(.04,min(sill-drop,f.floorY-2.12))
 const end=f.half-.26,low=f.floorY<top+.13
 return {f,x,w,z,sill,top,floor,run,end,low}
}
export function stowage(hull){
 const {L,B,open:hold,house}=hulls[hull];if(hold)return {w:B*hold.w,d:L*hold.d,hole:hold.at,open:true}
 const stair=lowerDeck(hull)
 if(stair)return {w:.54,d:stair.run/2,x:stair.x,hole:(stair.z-stair.run/2)/L}
 return {w:.46,d:.41,hole:house?-.18:-.1,flush:true}
}
// Step the bowsprit on the knee outside the stem. Even on a short cutter
// the whole rotating bow and stock of the ballista have to clear its heel.
export function bowsprit(h){
 const half=h.L/2,r=.17*Math.sqrt(h.L/14)
 const z=min(-half-.23,muzzle(h,'deck')[2]+.85-2.32-r)
 const y=h.H+.5+2.22*(-z-.7*half)/(.77*half)
 return {heel:[0,y,z],tip:[0,h.H+2.72,-half*1.47],r}
}
// Use narrow trucks and lead the breeching to closer rings on
// either side of Goshawk’s gangway. The stair aft blocks a wider berth.
const narrowTruck=(hull,z)=>hull==='frigate'&&abs(z-form(hull).gang)<1.1
// The stock is shorter on a boat that carries her guns on slides.
export function gunMount(hull,side,i,battery){
 const h=hulls[hull]
 const [u,y,z]=muzzle(h,side<0?'left':'right',i)
 const [sx,sz]=battery==='drake'?[1.34,.82]:battery==='basilisk'?[.96,1.26]:[1,1]
 const scale=h.lower?1:h.plant==='liner'?.64:h.B<4.5||hull==='packet'?.63:h.B<7||hull==='longbarge'?.79:.95
 // A firing point is out in the air. Fit the trucks to the actual
 // planks, even at the narrower end of the port on a bluff bow.
 const f=form(hull),width=v=>f.width(v/f.half),truck=narrowTruck(hull,z),w=truck?min(sx*scale,1.04):sx*scale,edge=.358*w
 const wall=side*(width(z)-.17),rim=min(width(z-edge),width(z+edge))-.11
 // Keep the breeching clear of the passage. Shorten the carriage first,
 // then set a bow gun back if even a short truck would overhang.
 const base=u-side*(h.lower?.94:1.226*scale)
 const length=min(sz*scale,max(.46,(rim-abs(base)+.721*sz*scale)/1.181))
 const inner=side*(min(abs(base)-.721*sz*scale,rim-1.181*length)-.025)
 const x=inner+side*(.721*length+.025)
 const rope=[[-.51,wall,-.12],[-.35,x,-.22],[-.2,inner+side*.12,-.1],[0,inner,-.02],[.2,inner+side*.12,-.1],[.35,x,-.22],[.51,wall,-.12]].map(([v,a,b])=>[a,y+b,z+v*(truck?.75:1)])
 const deck=f.sheer(z/f.half)+.03
 return {x,y,z,sx:w,sz:length,sy:(y-deck)/.66,deck,rope,wall}
}
export function galleryRise(hull,t){
 if(hull!=='longbarge'&&hull!=='crown')return 0
 return (t<0?1.95:3.55)*(.61+.39*(abs(t)-.68)/.318)
}
// The brig carries her aft shield boards outboard of the planks,
// leaving the crenels just above the rail and below the helmsman's eye.
export const apron=(s,end)=>s.hull==='brig'&&end>0?1.08:0
export function fightingRail(s,k,end){
 if(k.kind!=='war'||['scow','frigate','barge','gunscow'].includes(s.hull))return 0
 return (s.hull==='crown'?1.57:1.12)*(end<0?.87:1)-apron(s,end)
}
// The rotating stock must clear both the raised bow and the highest
// plank of the fighting castle. Twin towers have their own platforms.
export function foreRail(s,h){
 const f=form(s.hull),castle=fightingRail(s,h,-1)
 const rim=max(castle?castle+.39:0,galleryRise(s.hull,-1)-.2)
 return f.sheer(-1)+f.wall(-1)+rim
}
// The port is fixed. The end of the weapon travels with the carriage
// and turns about its pivot. Heights are measured from the waterline.
export function gunSeat(s,h,bank,i){
 const [x,y,z]=muzzle(h,bank,i)
 if(bank==='deck'){
  // The first two positions belong to the bow gun or twin towers.
  // The next pair are Crow’s light swivels on the forward rails.
  if(i>=2){
   const f=form(s.hull),t=-.54
   return {x:(i===2?-1:1)*f.width(t),y:f.sheer(t)+f.wall(t)+.64,z:t*f.half,rise:.1,reach:.72}
  }
  const scale=h.twins?2.34:1
  return {x,y:h.twins?y-.68*scale:max(y,foreRail(s,h)+.39),z:h.twins?z:z+.85,scale,
   rise:h.deck==='pot'?.68*scale:h.deck==='bolt'?.105:0,
   reach:h.deck==='pot'?-.37*scale:h.deck==='bolt'?1.2:1.226}
 }
 const side=bank==='left'?-1:1
 if(i>=h.guns)return {x:x+side*.37,y,z,rise:0,reach:0}
 const m=gunMount(s.hull,side,i,s.fit.battery)
 const pot=h.plant==='tug'
 return {x:m.x,y,z,rise:(pot?.68:h.shot.bow?.04:0)*m.sy,reach:(pot?-.37:h.shot.bow?1.31:1.226)*m.sz}
}
export function trainedGun(s,h,bank,i,to,spread=0){
 const {x,y,z,rise,reach}=gunSeat(s,h,bank,i),at=offset(s,x,z)
 const yaw=to?bearing(at,to)+spread:spread
 return {x:at.x+Math.sin(yaw)*reach,y:y+rise+(s.lift||0),z:at.z-Math.cos(yaw)*reach,yaw}
}
// Heights above the water and widths across the yard. A short post in
// the spare partners carries a cargo tackle instead of another course.
const yards={
 swift:[[12,9.1]],
 mackinaw:[[12.8,10.6,'wing'],[3.4]],
 heron:[[15.4,7.7,'wing'],[20.8,11.6,'wing']],
 schooner:[[19.5,12.8,'lateen'],[21,15.6,'lateen']],
 scow:[[6.7],[15.6,16.2,'square']],
 trader:[[17.9,13.6],[11.4,7.6,'lateen']],
 barge:[[15,13.4]],
 longbarge:[[18.7,13.9],[13,10.8]],
 gunscow:[[9.5,9,'lug']],
 brig:[[15,10.6],[20,14.4]],
 crown:[[34,23],[41,27],[31,19]],
 frigate:[[15,12.2],[21.4,17.5],[13.2,9.4,'lateen']],
 liner:[[6.7],[6.2]],
 sovereign:[[12,6,'wing'],[23,19,'wing'],[15,9,'wing']]
}
// The deck plan and bridge clearances include every post. Only the
// ones carrying a working sail can send the watch up the ratlines.
const rigs=new Map()
export function spars(hull){
 if(rigs.has(hull))return rigs.get(hull)
 const h=hulls[hull],plan=h.masts.map(([p,top],i)=>{
  const [height,width,cut='square']=yards[hull]?.[i]||[top,h.steam?0:min(top*.75,h.B*2.2),i===2?'lateen':'square']
  return {i,height,width,cut,z:p*h.L,r:.05+top*.0074}
 })
 rigs.set(hull,plan)
 return plan
}

// Set the channels forward of the break, clear of the plank and door.
export function shrouds(hull,[m,height],head=height){
 const f=form(hull),h=hulls[hull],z=m*h.L,r=.05+height*.0074
 const n=h.steam?1:height>17?5:4,span=min(.34*n,h.L*.1)
 let at=min(z+.12+span*.25,h.L*.3-2.35-span*.5)
 if(abs(at-f.gang)<span*.5+.93)at=f.gang+(at<f.gang?-1:1)*(span*.5+.93)
 // The little Mackinaw has only one port. Take her after channel
 // past the gun so she can put a plank down on either side of it.
 if(hull==='mackinaw'&&z>0)at=2.77
 const pole=z,lines=[]
 // Where a channel passes a gunport, carry it above the raised lid.
 // The plate below the deadeye can then lead to either jamb.
 let shelf=0
 if(!h.steam)for(let i=0;i<h.guns;i++){
  const gun=gunAt(h,i)
  if(abs(gun-at)<span*.5+(h.lower?.75:.5))shelf=max(shelf,f.sheer(gun/f.half)+(h.lower?1.56:1.38))
 }
 for(const side of [-1,1])for(let i=0;i<n;i++){
  const zz=n===1?pole:at+span*(i/(n-1)-.5),t=zz/f.half
  const p=[side*(f.width(t)+.14),max(shelf,f.sheer(t)+f.wall(t)-.28),zz]
  lines.push([p,[side*r*.7,head*.72-.05-i*.05,z+(h.rake||0)*(head*.72-h.H)+r*(i-1.5)*.3]])
 }
 return lines
}
// Identical footprints for the engine builder and walkers. Open cross-passages
// either side of the engine let someone go through the house from either rail.
export function machinery(h){
 const {at,w,d}=h.house,x=w*h.B,z=at*h.L,r=d*h.L
 const open=h.airship===true,liner=h.plant==='liner',bore=open?.315:liner?.57:.41
 const solids=[[-bore,bore,z-r*.58-bore,z+r*.14+bore]]
 if(open)solids.push([-.45,.45,z+r*.14+.67,z+r*.14+1.31])
 else{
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
// The pilot boat has a bronze collar in place of the heavy timber partners.
export const partners=hull=>hulls[hull].steam?1.21:hull==='swift'?1.9:hull==='heron'?1.55:2.5
export function windlass(hull){
 const h=hulls[hull],z=-.27*h.L
 if(h.oared||h.open||h.steam||hull==='swift')return
 return [z,z-.95,z+.95].find(q=>h.masts.every(([m])=>abs(q-m*h.L)>1.08)&&q>-.395*h.L+1.15&&(!h.house||q<(h.house.at-h.house.d)*h.L-.42))
}
// Fixed stores on the after deck. Coordinates and half extents are
// shared by the modeller, the watch and the boarding party.
export const quarterStores={
 frigate:[['coop',2.34,12.07,.42,.68],['light',-2.47,12.95,.52,.81],['spars',2.21,15.77,.37,1.83]],
 sovereign:[['light',2.04,11.04,.52,.81],['coop',-1.99,14.16,.42,.68]],
 crown:[['light',2.47,17.32,.52,.81],['coop',-2.71,22.36,.42,.68]],
 twodeck:[['boat',3.57,20.47,.73,2.35],['light',-3.18,16.94,.52,.81],['spars',-3.29,22.95,.37,2.22],['coop',2.19,24.16,.42,.68]],
 dreadnought:[['boat',4.86,21.11,.73,2.35],['light',-3.73,19.41,.52,.81],['light',3.21,19.41,.52,.81],['coop',-5.5,19.25,.42,.68],['spars',-4.79,26.96,.37,2.19],['spars',4.79,26.96,.37,2.19]]
}
// The first hold of a named prize is lashed on deck. Width and depth
// are half-extents, in the same ship frame as the gun trucks and stairs.
const cargo={
 gold:['barge',['treasury',0,.84,1.85,3.6,1.26],['bars',1.48,-6.83,.57,1.28]],
 toll:['schooner',['chest',-1.12,-2.52,.42,.78],['chain',1.04,-5.61,.41,.57]],
 warden:['twodeck',['ribs',-2.48,6.2,.62,1.68],['winch',2.65,9.85,.66,.87],['chain',-1.87,-7,.6,1.25],['ribs',2.4,-14,.62,1.68]],
 night:['heron',['oil',0,3.46,.42,.77],['net',0,-3.08,.39,.58]],
 queen:['frigate',['hooks',1.56,2.16,.48,1.08],['powder',-1.78,-4.8,.46,.95],['chain',1.69,-11,.47,.96]],
 tongs:['gunscow',['rush',-1.24,-3.34,.43,.93,2.08],['net',1.18,4.16,.4,.7]],
 match:['scow',['pitch',1.12,-4.16,.46,.86,1.96],['powder',-1.06,3.78,.44,.72]],
 needle:['heron',['silk',0,3.54,.45,.8,1.96],['thread',0,-3.07,.4,.62]],
 raid:['brig',['vault',0,-.31,.89,1.08,2.54],['blades',1.26,-3.2,.37,.81,1.96],['chest',1.15,-6.8,.43,.69]],
 ox:['liner',['slag',-1.67,-9.4,.57,1.01],['pitch',1.42,2.54,.48,1.09,1.96]],
 bellows:['barge',['quiver',1.55,-6.5,.53,1.04,1.96],['net',-1.51,-8.23,.55,.73]],
 assize:['dreadnought',['seizure',.04,2.35,.67,.81,2.05],['chest',-2.75,6.7,.59,1.13],['shot',2.71,10.4,.58,1.1],['bars',-2.7,-6.8,.58,1.32],['chest',2.55,-13.2,.6,.94]]
}
const loads=new Map()
export function deckLoads(s){
 if(!s?.hunt||!s.hull||s.post||s.warrant||cargo[s.hunt]?.[0]!==s.hull)return
 if(!loads.has(s.hunt)){
  const f=form(s.hull)
  loads.set(s.hunt,cargo[s.hunt].slice(1).map(([kind,x,z,w,d,h=1.41])=>({kind,x,z,w,d,y:f.sheer(z/f.half),h})))
 }
 return loads.get(s.hunt)
}
// Clip the segment in deck coordinates, including its height. A bolt
// from a raised quarterdeck can pass above the same cover.
export function loadHit(loads,a,b){
 let first=Infinity
 for(const p of loads){
  let near=0,far=1
  for(const [v,step,lo,hi] of [[a.x,b.x-a.x,p.x-p.w,p.x+p.w],[a.z,b.z-a.z,p.z-p.d,p.z+p.d],[a.y,b.y-a.y,p.y,p.y+p.h]]){
   if(abs(step)<1e-6){if(v<lo||v>hi){far=-1;break}continue}
   const u=(lo-v)/step,w=(hi-v)/step
   near=max(near,min(u,w));far=min(far,max(u,w))
   if(near>far)break
  }
  if(near<=far)first=min(first,near)
 }
 return first
}
const R=.26,plans=new Map()
export function hullPlan(hull,ship){
 const loads=deckLoads(ship),key=loads||hull
 if(plans.has(key))return plans.get(key)
 const h=hulls[hull],k=form(hull),{L,B,H}=h,{half,width,sheer,floorY,run,stairs}=k
 const brk=half*k.quarter,footY=sheer((brk-run)/half)
 const cw=min(1,width(-.54)*.8),post=(x,z,r)=>[x-r,x+r,z-r,z+r],solid=[[],[]]
 if(loads)for(const {x,z,w,d} of loads)solid[0].push([x-w,x+w,z-d,z+d])
 for(const [m,height] of h.masts)solid[m*L>brk?1:0].push(post(0,m*L,(.05+height*.0074)*partners(hull)))
 for(const side of [-1,1])for(let i=0;i<h.guns;i++){
  const {rope,z}=gunMount(hull,side,i,'basilisk'),tip=rope[3][0],r=narrowTruck(hull,z)?.405:.53
  solid[0].push([min(side*B/2,tip),max(side*B/2,tip),z-r,z+r])
 }
 if(hull==='dreadnought'){
  solid[0].push([-1.8,1.8,3.86,8.54],[-1.61,1.61,-11.91,-9.69])
  for(const z of [-3.43,11.75])solid[0].push([-1.29,1.29,z-.5,z+.5])
 }
 if(hull==='frigate'){
  solid[0].push([-.71,.71,-7.08,-2.38],post(1.39,-1.31,.36),post(.64,brk-.39,.19),post(2.4,brk-.39,.19))
 }
 for(const [,x,z,w,d] of quarterStores[hull]||[])solid[1].push([x-w,x+w,z-d,z+d])
 const wind=windlass(hull)
 if(wind)solid[0].push([-.88*cw,.88*cw,wind-.57*cw,wind+.18*cw])
 // An open hold is not for walking over, and neither is a boiler.
 if(h.plant)solid[0].push(...machinery(h).solids)
 for(const q of [h.open,!h.plant&&h.house])if(q)solid[0].push([-B*q.w,B*q.w,L*(q.at-q.d),L*(q.at+q.d)])
 if(!h.oared&&!h.twins){const [,,z]=muzzle(h,'deck');solid[0].push(post(0,z+.85,.42))}
 const a=lowerDeck(hull)
 if(a)solid[0].push([a.x-.56,a.x+.56,a.z-a.run,a.z])
 const hood=companion(hull)
 if(!h.oared&&hood.low)solid[1].push([hood.x-hood.w-.08,hood.x+hood.w+.08,brk,brk+hood.run+.21])
 const wz=L*.38+.18;if(!h.oared)solid[1].push([-.2,.2,wz-.24,wz+.3],post(.74,wz-.02,.2))
 // Nobody walks through the high end of a flight from the side.
 for(const s of stairs)solid[0].push([s.x-s.w+.1,s.x+s.w-.1,brk-min(run*.68,run-R-.06),brk])
 const floors=(x,z,pad)=>{
  const out=[],t=z/half
  if(z>-half*.93+pad&&z<brk-.04-pad&&abs(x)<width(t)-.36-pad)out.push([sheer(t)+.05,0])
  if(!h.oared&&z>brk+.1&&z<half-.12-pad&&abs(x)<width(t)-.21-pad)out.push([floorY+.03,1])
  const u=(z-brk+run)/run;if(u>-.02&&z<brk+.14&&stairs.some(s=>abs(x-s.x)<s.w-pad*.5))out.push([footY+.05+(floorY-footY-.02)*max(0,min(1,u)),.5])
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
 function pacing(q,dx,dz,occupied){
  const n=max(1,ceil(hypot(dx,dz)/.16));let moved=false
  for(let i=0;i<n;i++){
   let went=false
   for(const [a,b] of [[dx/n,dz/n],[dx/n,0],[0,dz/n]]){
    if(!a&&!b)continue
    const f=free(q.x+a,q.z+b,q.y);if(!f||occupied?.(q.x+a,q.z+b,f))continue
    q.x+=a;q.z+=b;q.y=f[0];q.level=f[1];moved=went=true;if(!b&&abs(dz)>abs(dx)*1.5)went=false;break
   }
   if(went||!dz||abs(dz)<abs(dx)*1.5)continue
   const u=banister(q,dz);if(abs(u)<.02)continue
   const a=Math.sign(u)*min(abs(u),abs(dz/n)),f=free(q.x+a,q.z,q.y);if(f&&!occupied?.(q.x+a,q.z,f)){q.x+=a;q.y=f[0];q.level=f[1];moved=true}
  }
  return moved
 }
 // Somebody up on the quarterdeck is out of reach of somebody in the waist.
 const unwalled=(a,b)=>abs(a.y-b.y)<=1.5&&(!loads||loadHit(loads,{x:a.x,z:a.z,y:a.y+1},{x:b.x,z:b.z,y:b.y+1})===Infinity)
 // Every place anybody can walk to from the wheel, for choosing where to stand.
 // A stowed load can take a spot away. Reuse the walking survey of
 // the bare hull so seeing a prize does not run a second flood fill.
 const spots=loads?hullPlan(hull).spots.filter(q=>!blocked(q.x,q.z,q.l)):[]
 const seen=new Set(),open=loads?[]:[h.oared?{x:0,y:H+.05,z:0,level:0}:{x:stairs[0].x,z:brk+.32,y:floorY+.03,level:1}]
 while(open.length){
  const q=open.pop(),k=round(q.x/.3)+','+round((q.z-L*.38+.55)/.3)+','+round(q.y/.7);if(seen.has(k))continue;seen.add(k)
  if(q.level%1===0&&free(q.x,q.z,q.y))spots.push({x:q.x,z:q.z,y:q.y,l:q.level})
  for(const [u,v] of [[.3,0],[-.3,0],[0,.3],[0,-.3]]){const n={...q};pacing(n,u,v);if(hypot(n.x-q.x-u,n.z-q.z-v)<.02)open.push(n)}
 }
 // Over the side amidships, as near the rail as there is room.
 const way=side=>spots.filter(o=>o.l===0&&o.x*side>0).reduce((a,o)=>{const n=abs(o.z-k.gang)+(width(o.z/half)-abs(o.x))*2.4;return !a||n<a.n?{...o,n}:a},null)
 const chest=h.oared?{x:-B*.24,z:L*.2,y:H+.05}:{x:-(width(.76)-.95),z:half*.76,y:floorY+.03},colours={x:0,z:half-.62,y:floorY+.03}
 const plan={hull,L,B,half,width,start:way(1),floors,standing,free,pacing,unwalled,spots,way,chest,colours,solid,floorY,deckY:sheer(0)+.05}
 plans.set(key,plan);return plan
}
// Where the plank goes: as near amidships as there is open deck behind the rail,
// clear of the guns, the house and the paddle boxes. Aft is +z.
const ways=new Map()
// The inside step spans the narrowing bow. Set its foot inboard of
// the nearer edge so both ends lead to planks a walker can stand on.
export const plankFoot=(plan,z)=>min(plan.width((z-.4)/plan.half),plan.width((z+.4)/plan.half))-.36-R-.03
// Every place that will do, best first. The first is the one she is built for.
export const wayOut=hull=>waysOut(hull)[0]
export function waysOut(hull){
 if(ways.has(hull))return ways.get(hull)
 const h=hulls[hull],p=hullPlan(hull),{gang,sheer}=form(hull),big=h.guard>1.4,hub=h.house?L0(h):0,box=h.guard?(big?2.63+3.2:1.68+1.7)+.5:0
 const deck=p.spots.filter(q=>q.l===0),edge=z=>p.width(z/p.half)-.36-R
 // A town may put the plank well ahead of the usual opening to
 // miss a pile of crates. Check the rig at the new landing too.
 const stays=h.masts.map(m=>{
  const lines=shrouds(hull,m)
  return [lines[0][0][2],lines[lines.length/2-1][0][2]]
 })
 const list=[]
 for(let i=0;i<=round(h.L*.34/.2);i++)for(const f of i?[-1,1]:[1]){
  const z=i?f*i*.2:gang;if(box&&abs(z-hub)<box)continue
  // Town piers lie to port. A clear starboard rail can have a stair
  // opposite it that carries a sailor up and away from the return step.
  if(!deck.some(q=>hypot(q.x+edge(z),q.z-z)<.62))continue
  // Leave a shoulder either side of the centre even at the alternate
  // town berths. A single free spot can be right beside a gun carriage.
  const foot=plankFoot(p,z),y=sheer(z/p.half)+.05
  if(![-R,0,R].every(v=>p.free(-foot,z+v,y)?.[1]===0))continue
  let cost=z===gang?-30:abs(z-gang)*2
  if(stays.some(([l,r])=>z>l-.61&&z<r+(h.steam?.61:.84)))continue
  for(let g=0;g<h.guns;g++)if(abs(gunAt(h,g)-z)<1.01)cost+=7
  // A clear step in from the rail, a pace to either side and another towards the middle.
  for(const [a,b] of [[0,0],[0,-.6],[0,.6],[-.8,0]])if(!deck.some(q=>q.x>0&&hypot(q.x-edge(z)-a,q.z-z-b)<.42))cost+=!a&&!b?90:b?4:6
  list.push({z,cost})
 }
 list.sort((a,b)=>a.cost-b.cost);const good=list.filter((o,i)=>!i||o.cost<90).map(o=>o.z)
 ways.set(hull,good);return good
}
const L0=h=>h.L*h.house.at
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
 const loads=deckLoads(s),mach=h.plant?machinery(h):null,brk=k.half*k.quarter
 const hit=(x,y,z)=>{
  const t=max(-1,min(1,z/k.half)),w=k.width(t),sh=k.sheer(t),ax_=abs(x)
  if(ax_<=w+pad&&z>=-k.half-pad&&z<=k.half+pad){
   const deck=z>=brk?k.floorY:sh
   if(y<=deck+pad)return true
   if(loads?.some(p=>abs(x-p.x)<=p.w+pad&&abs(z-p.z)<=p.d+pad&&y<=p.y+p.h+pad))return true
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
 swift:[-.77,.92,-3.46,3.3,.29,-1.7,1.56],
 heron:[-.66,1.09,-4.75,4.8,0,-.29,1.8],
 schooner:[-.66,1.43,-6.25,6.5,0,1.04,2],
 scow:[-.71,1.38,-5.15,4.6,.12,-2.94,1.47],
 trader:[-.21,2.24,-5.5,5,0,1.45,2.2],
 barge:[-.6,1.94,-6.25,6.85,0,-2.95,1.52],
 longbarge:[-.34,3.51,-9.5,9,0,-6.16,1.92],
 gunscow:[-.7,1.72,-4.9,4.8,0,.94,1.47],
 brig:[-.31,2.12,-6.4,6.55,0,.79,2.2],
 sovereign:[.34,3.09,-8.3,8,-1.34,1.8,2.38],
 crown:[1.69,3.09,-8.3,8,-1.68,1.8,2.38],
 frigate:[.27,3.15,-9.6,9.45,0,4.52,2.45],
 tug:[-.57,1.67,-5,4.9,0,-3.14,1.59],
 liner:[-.21,3.18,-10.4,9.86,0,8.04,2.13],
 packet:[-.49,2.17,-8.6,8,0,-5.28,1.9]
}
// Clear floor between knees and screens, measured aft from the forward
// bulkhead. A berth, the stove and the cook’s way to the ladder stay put.
// Loose cargo can move to another frame when the captain fits a bench.
const fittingBays={
 swift:[[-.78,-.24,2.27,3.29]],
 heron:[[.34,.95,.28,1.56]],
 schooner:[[.45,1.29,2.11,4.26]],
 scow:[[.45,1.25,2.12,6.07],[-1.24,-.44,4.51,5.82]],
 trader:[[-2.09,-.45,2.26,4.37],[.45,2.09,2.16,4.37]],
 barge:[[-1.79,-.45,4.51,6.97],[.45,1.79,2.61,6.97]],
 longbarge:[[.45,3.36,13,14.78],[-1.25,-.45,4.71,10.94],[.45,1.25,4.5,10.94]],
 gunscow:[[-1.57,-.45,2.26,4.01]],
 brig:[[.45,1.36,.46,2.53],[-1.36,-.45,.46,2.13]],
 sovereign:[[.45,2.94,2.7,3.61],[.45,2.94,5.98,7.32]],
 crown:[[.45,2.94,2.7,3.61],[.45,2.94,5.98,7.32]],
 frigate:[[-2.99,-.45,4.57,5.51],[.45,2.99,2.77,5.51]],
 tug:[[.48,1.53,2.59,7.63],[-1.53,-.45,4.55,5.96]],
 liner:[[.46,3.03,2.68,3.84],[.46,3.03,14.12,15.92]],
 packet:[[-2.02,-.45,4.6,10.4],[.45,2.02,2.7,10.4]]
}
// Removable pens. Signed distance of the inboard rail from the centre,
// first and last frames from the forward wall, and the occasional fitting.
// The passage runs between the rails even with a full freight charter.
const holdPens={
 swift:[[.49,1.21,3.91]],
 heron:[[.54,.34,2.14]],
 schooner:[[.69,2.23,4.77]],
 scow:[[.64,2.23,5.23],[-.64,4.59,5.46],[.64,5.34,7.07,'coop']],
 trader:[[1.06,2.24,4.27],[-1.18,2.29,4.21,'bench']],
 barge:[[.96,2.69,5.32],[-.98,4.6,6.92,'bench'],[.97,5.43,6.93,'coop'],[1.11,7.61,9.31]],
 longbarge:[[1.04,2.69,3.92],[-1.1,10.95,12.23],[1.12,10.96,12.22,'bench'],
  [-2.53,4.68,10.43],[2.53,4.45,10.43],[1.19,13.04,14.71,'coop']],
 gunscow:[[-.94,2.28,3.91]],
 brig:[[1.03,2.17,2.84],[-1.02,2.28,3.05]],
 sovereign:[[1.15,2.68,3.61],[2.32,3.75,5.44]],
 crown:[[1.15,2.68,3.61],[2.32,3.75,5.44]],
 frigate:[[1.04,3.04,5.34],[-1.12,4.57,5.38],[-2.43,5.59,8.05],[2.44,5.59,8.05]],
 tug:[[.86,2.34,5.16],[.89,5.29,7.48,'bench'],[-.92,4.61,5.72]],
 liner:[[1.13,2.71,3.79],[1.22,7.06,9.39],[-1.2,8.77,9.45],[1.14,14.16,15.83]],
 packet:[[1.04,2.84,5.77],[-1.05,4.59,6.86,'bench'],[1.1,5.91,7.71,'coop'],
  [-1.13,7.02,10.31],[1.16,8.26,10.29]]
}
const holds=new Map()
export function lowerDeck(hull){
 const a=lower[hull]
 if(!a)return null
 if(holds.has(hull))return holds.get(hull)
 const [y,w,start,end,x,z,run]=a,f=form(hull)
 const dir=hull==='swift'||hulls[hull].open||hull==='tug'||hull==='packet'?1:-1
 const top=dir===1?z-run:z,foot=top+dir*run,lip=f.sheer(top/f.half)+.05
 const fore=dir===1?foot+.21:start,aft=dir===1?end:foot-.21
 const height=v=>lip+(y-lip)*max(0,min(1,(v-top)*dir/run))
 const lane=max(.32,w-.86),side=w-.34
 const places=[],add=(place,x,z,yaw,kind,up=0)=>places.push({place,x,y:y+up,z,yaw,kind})
 add('landing',x,foot+dir*.58,dir===1?Math.PI:0,'stand')
 add('hammock',-side,fore+1.13,0,'sleep',.77)
 if(aft-fore>6.35&&hull!=='crown'&&hull!=='sovereign')add('hammock2',-side,fore+3.35,0,'sleep',.77)
 if(w>1.23)add('mess',side,fore+1.14,-Math.PI/2,'sit',.45)
 if(aft-fore>4.7)add('galley',-lane+.13,aft-1,-Math.PI/2,hulls[hull].steam?'stoke':'cook')
 const screens=[]
 if(w>1.7&&aft-fore>6.5){
  screens.push(fore+2.28)
  if(aft-fore>8.2)screens.push(aft-2.35)
 }
 const mess=w>2.4&&screens.length?{x:w-1.65,z:screens[0]-.53}:null
 const slings=[]
 if(hull==='frigate')for(const e of [-1,1]){
  const x=e*1.54,z=fore+6.89
  slings.push({x,z})
  add('watch'+e,x-e*.602,z,e*Math.PI/2,'sit',.46)
 }
 const rooms=[]
 if(hull==='liner')for(const e of [-1,1]){
  const x=e*(w-.98),z=fore+6.23
  rooms.push({x,z,e})
  add('cabin'+e,x+.295*e,z-e*.91,e===1?Math.PI:0,'sleep',.61)
  add('saloon'+e,x,fore+10.11,Math.PI,'sit',.49)
 }
 // Spare spars lie on chocks either side of the way to the galley.
 const spars=hull==='longbarge'?{x:1.794,z:(screens[0]+screens[1])/2,half:3.22}:null
 const clear=(u,v,ignore)=>{
  for(const p of pens){
   if(abs(u-p.x)<p.depth/2+.16&&abs(v-p.z)<p.length/2+.16&&!ignore?.(p))return false
  }
  if(spars&&abs(abs(u)-spars.x)<.697&&abs(v-spars.z)<spars.half+.21)return false
  if(abs(u)>.61&&screens.some(z=>abs(z-v)<.22)||mess&&abs(u-mess.x)<.57&&abs(v-mess.z)<.6)return false
  if((hull==='crown'||hull==='sovereign')&&abs(u+1.317)<.516&&abs(v-fore-4.393)<1.11)return false
  if((hull==='crown'||hull==='sovereign')&&abs(u-1.596)<.712&&abs(v-fore-4.81)<1.103)return false
  if(slings.some(p=>abs(u-p.x)<.89&&abs(v-p.z)<1.34))return false
  for(const {x,z,e} of rooms){
   const across=(v-z)*e
   if(abs(x-u)<1.17&&across> -2.43&&across<.51){
    if(across>.12||across< -2.032||abs(x-u)<.39||across<-.61&&abs(x-u)>.714)return false
   }
   if(abs(x-u)<.77&&abs(v-fore-10.94)<1.34)return false
  }
  return true
 }
 const bays=fittingBays[hull].map(([left,right,first,last])=>[left,right,fore+first,fore+last])
 const pens=holdPens[hull].map(([rail,first,last,kind='cargo'])=>{
  const depth=w-.14-abs(rail)
  return {x:rail+Math.sign(rail)*depth/2,z:fore+(first+last)/2,depth,length:last-first,kind}
 })
 // Leave room for the beam under the lining when somebody jumps.
 const roof=hulls[hull].H-.065,beam=roof-.082
 const plan={bays,pens,y,w,start,end,x,z,run,dir,top,foot,lip,fore,aft,lane,height,roof,beam,places,screens,mess,rooms,slings,spars,clear}
 holds.set(hull,plan)
 return plan
}
