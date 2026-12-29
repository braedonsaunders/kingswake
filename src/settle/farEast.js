// One-off landmark prop renderers for Region E (far east) villages.
// Drawn into the shared site Mason so there are no extra draw calls or leaks.
import {sides,oak,iron,brass,lime,tau} from '../portsMason.js'
import {log,bench,shingles,lanternLine,peeled,grey} from '../backwoods.js'

const {sin,cos,PI,round}=Math

// Portage Landing: inclined timber ice-chute trestle sloping from the icehouse toward Trout Lake.
function drawIceChute(kit,pr){
 const {b,ground,lights}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr.y??ground(x,z),m=b.at(x,y,z,a)
 const L=12,z0=-L/2,z1=L/2,h0=3.4,h1=.55,W=1.45
 const slopeH=t=>h0+(h1-h0)*t
 // Four X-braced peeled-pine trestle bents along the chute
 for(let i=0;i<=3;i++){
  const t=i/3,pz=z0+L*t,top=slopeH(t),bot=-.65
  for(const f of sides)log(m,[f*(W/2+.18),bot,pz],[f*(W/2+.08),top,pz],.095,{tint:peeled[i%4],sides:7})
  log(m,[-W/2-.24,top,pz],[W/2+.24,top,pz],.09,{tint:grey[i%4],sides:7})
  if(top>1.2){
   log(m,[-W/2-.12,bot+.55,pz],[W/2+.12,top-.25,pz],.055,{tint:peeled[2],sides:6})
   log(m,[W/2+.12,bot+.55,pz],[-W/2-.12,top-.25,pz],.055,{tint:peeled[1],sides:6})
  }
 }
 // Sloped timber chute stringers, side guide-rails, iron skids, and solid plank slats
 for(const f of sides){
  log(m,[f*W/2,h0+.06,z0],[f*W/2,h1+.06,z1],.095,{tint:oak,sides:7})
  log(m,[f*(W/2+.06),h0+.46,z0],[f*(W/2+.06),h1+.46,z1],.065,{tint:peeled[0],sides:6})
  log(m,[f*(W/2-.24),h0+.15,z0],[f*(W/2-.24),h1+.15,z1],.032,{tint:iron,sides:6})
 }
 for(let i=0;i<=18;i++){
  const t=i/18,pz=z0+L*t,py=slopeH(t)+.04
  m.box('oak',peeled[i%4],0,py,pz,W,.08,.48,.84)
 }
 // Three pale-blue harvested ice cakes resting on the iron skids
 for(const t of [.22,.54,.82]){
  const pz=z0+L*t,py=slopeH(t)+.15
  m.box('plain',0xcde6f2,0,py,pz,.78,.44,.86,.92)
 }
 // Overhead haulage hoist frame at the top bent + horizontal winch drum + hanging iron tongs
 for(const f of sides)log(m,[f*(W/2+.14),h0,z0+.3],[f*(W/2+.14),h0+2.05,z0+.3],.085,{tint:oak,sides:7})
 log(m,[-W/2-.32,h0+2.0,z0+.3],[W/2+.32,h0+2.0,z0+.3],.08,{tint:oak,sides:7})
 log(m,[-W/2-.06,h0+1.52,z0+.3],[W/2+.06,h0+1.52,z0+.3],.18,{tint:peeled[3],sides:10})
 m.cord([[0,h0+1.45,z0+.3],[0,h0+.55,z0+.3]],.02,iron)
 // Golden sawdust bank heaped against the uphill side of the trestle (sunk into slope)
 m.round('plain',0xd6b57c,-W/2-1.05,-.3,-2.2,1.45,1.15,.32,10)
 m.round('plain',0xcba96f,-W/2-1.25,-.3,0,1.15,.9,.28,9)
 // Warm hanging lantern on the lower trestle bent
 m.lamp(W/2+.22,h1+1.55,z1-1.2,.95,{glow:.85})
 lights.push({x:x+cos(a)*(W/2+.22)+sin(a)*(z1-1.2),y:y+h1+1.4,z:z-sin(a)*(W/2+.22)+cos(a)*(z1-1.2),power:12,colour:0xffaa55})
}

// Sunshade Cove: tall striped summer beach parasol over a painted verandah bench.
function drawParasolStand(kit,pr){
 const {b,ground,lights}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr.y??ground(x,z),m=b.at(x,y,z,a)
 const seed=pr.seed??Math.abs(round(x*13+z*17))
 const stripe=pr.paint??(seed%2?0xc44e43:0x2f5f8f)
 // Painted white bench beneath the parasol
 bench(b,x,y,z,a,2.0)
 m.box('plain',lime,0,.47,0,2.0,.06,.48,.92)
 // Turned wooden pole (sunk into sand) with brass finial
 m.round('oak',oak,.85,-.25,-.38,.048,3.2,.038,8)
 m.round('brass',brass,.85,2.95,-.38,.06,.18,.015,8)
 // 12-panel alternating striped canvas canopy (double-sided so visible from underneath too)
 const N=12,R=1.38,topY=2.94,rimY=2.28,px=.85,pz=-.38
 for(let i=0;i<N;i++){
  const a0=i*tau/N,a1=(i+1)*tau/N
  const col=i%2?lime:stripe
  const p0=[px+cos(a0)*R,rimY,pz+sin(a0)*R]
  const p1=[px+cos(a1)*R,rimY,pz+sin(a1)*R]
  const v0=[p0[0],rimY-.18,p0[2]],v1=[p1[0],rimY-.18,p1[2]]
  const apex=[px,topY,pz]
  m.face('canvas',col,p0,p1,apex,null,.94)
  m.face('canvas',col,p1,p0,apex,null,.76)
  m.face('canvas',col,p0,p1,v1,v0,.9)
  m.face('canvas',col,p1,p0,v0,v1,.74)
 }
 m.put('basket',-.75,.52,.02,.3,.85)
 m.lamp(px,rimY-.22,pz+.35,.8,{glow:.85})
 lights.push({x:x+cos(a)*px+sin(a)*pz,y:y+rimY-.25,z:z-sin(a)*px+cos(a)*pz,power:10,colour:0xffb866})
}

// Sunshade Cove: festive striped summer bathing-pier welcome arch with string lanterns.
function drawParasolArch(kit,pr){
 const {b,ground,lights}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr.y??ground(x,z),m=b.at(x,y,z,a)
 const W=3.6,H=3.2
 for(const f of sides){
  m.box('plain',lime,f*W/2,-.35,0,.18,H+.35,.18,.9)
  m.round('brass',brass,f*W/2,H+.02,0,.1,.22,.02,8)
  m.lamp(f*(W/2-.22),H-.32,0,.85,{glow:.85})
 }
 // Striped canvas awning lintel across the pier entrance
 const segs=6,sw=W/segs
 for(let i=0;i<segs;i++){
  const sx=-W/2+(i+.5)*sw,col=i%2?lime:0x2f5f8f
  m.box('canvas',col,sx,H-.2,0,sw-.01,.34,.55,.92)
 }
 lanternLine(m,[-W/2,H-.2,0],[W/2,H-.2,0],5,{sag:.42,size:.5,glow:.45,colours:[0xffc978,0xff9e68,0xffe09c]})
 lights.push({x,y:y+H-.4,z,power:12,colour:0xffb764})
}

// Clover Hollow: whitewashed timber creamery bell-tower with bronze bell & shingle cupola.
function drawCreameryBelfry(kit,pr){
 const {b,ground,lights}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr.y??ground(x,z),m=b.at(x,y,z,a)
 const W=1.7,H=5.4
 // Four whitewashed corner posts (sunk into earth) + horizontal girts
 for(const fx of sides)for(const fz of sides){
  m.box('plain',lime,fx*W/2,-.45,fz*W/2,.16,H+.45,.16,.9)
 }
 for(const yTier of [1.4,3.1,4.6]){
  m.box('plain',lime,0,yTier,W/2,W+.12,.12,.12,.9)
  m.box('plain',lime,0,yTier,-W/2,W+.12,.12,.12,.9)
  m.box('plain',lime,W/2,yTier,0,.12,.12,W+.12,.9)
  m.box('plain',lime,-W/2,yTier,0,.12,.12,W+.12,.9)
 }
 // Diagonal timber braces on front and back
 for(const fz of sides){
  log(m,[-W/2,1.4,fz*W/2],[W/2,3.1,fz*W/2],.05,{tint:lime,sides:6})
  log(m,[W/2,1.4,fz*W/2],[-W/2,3.1,fz*W/2],.05,{tint:lime,sides:6})
 }
 // Belfry platform & pitched cupola shingle roof
 m.box('oak',oak,0,3.15,0,W+.1,.1,W+.1,.85)
 const rW=W/2+.38,rTop=H+1.25
 for(let i=0;i<4;i++){
  const rm=m.at(0,0,0,i*PI/2)
  shingles(rm,[-rW,H-.05,rW],[rW,H-.05,rW],[0,rTop,0],[0,rTop,0],{rows:5,seed:41+i})
 }
 m.round('brass',brass,0,rTop+.02,0,.04,.55,.01,8)
 // Cast-bronze creamery bell hung on iron yoke + dangling bell rope
 m.box('plain',iron,0,H-.45,0,W-.2,.09,.09,.8)
 m.round('brass',0xb5863d,0,H-1.08,0,.38,.56,.16,12)
 m.round('plain',iron,0,H-1.18,0,.08,.12,.06,8)
 m.cord([[.18,H-.7,0],[.22,1.15,0]],.02,0xcab998)
 m.lamp(0,3.0,W/2+.16,.85,{glow:.85})
 lights.push({x:x+sin(a)*(W/2+.16),y:y+3.0,z:z+cos(a)*(W/2+.16),power:12,colour:0xffb964})
}

// Clover Hollow: stone-walled cold-spring cooling trough with silver milk cans.
function drawMilkTrough(kit,pr){
 const {b,ground}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr.y??ground(x,z),m=b.at(x,y,z,a)
 const L=3.6,W=1.35,H=.72
 // Stone masonry basin walls sunk 25 cm into earth
 m.box('rock',grey[0],0,-.25,W/2,L+.25,H+.25,.22,.85)
 m.box('rock',grey[1],0,-.25,-W/2,L+.25,H+.25,.22,.85)
 m.box('rock',grey[2],L/2,-.25,0,.22,H+.25,W+.22,.85)
 m.box('rock',grey[3],-L/2,-.25,0,.22,H+.25,W+.22,.85)
 // Cool spring water plane inside the basin
 m.box('plain',0x467988,0,H-.16,0,L-.2,.06,W-.2,.95)
 // Iron spring-feed hill pipe at the uphill end
 log(m,[-L/2-.85,-.05,0],[-L/2+.05,H+.22,0],.055,{tint:iron,sides:7})
 log(m,[-L/2+.05,H+.22,0],[-L/2+.35,H+.2,0],.045,{tint:iron,sides:7})
 // Six gleaming tinned silver creamery milk cans standing in the cold water
 for(let i=0;i<6;i++){
  const cx=-1.2+(i%3)*1.15,cz=i<3?-.26:.26
  m.round('plain',0xcad2d8,cx,H-.2,cz,.17,.58,.15,10)
  m.round('plain',0xb4bec6,cx,H+.38,cz,.12,.16,.11,10)
  m.round('plain',0xdde3e8,cx,H+.54,cz,.13,.06,.12,10)
 }
}

export const models={
 'ice-chute':drawIceChute,
 'parasol-stand':drawParasolStand,
 'parasol-arch':drawParasolArch,
 'creamery-belfry':drawCreameryBelfry,
 'milk-trough':drawMilkTrough
}

export function register(regProp){
 for(const [k,fn] of Object.entries(models))regProp(k,fn)
}

export default models
