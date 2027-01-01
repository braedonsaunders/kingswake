import {Vector3,Quaternion} from 'three/webgpu'
import {ride} from './webgpu/lakeMotion.js'
import {Mason,brass,sides,tau} from './portsMason.js'
import {lathe,glaze} from './timbers.js'
import {machinery} from '../shared/hullDeck.js'

const {sin,cos,PI}=Math
const black=0x252220,steel=0x656863,claret=0x783426,buff=0x513725,walnut=0x6b4128
function gauge(m,size,depth){
 const point=(i,r,z)=>[cos(i*tau/24)*r,sin(i*tau/24)*r,z]
 m.tube('brass',brass,[[0,0,-.15],[0,0,depth]],size,24)
 for(let i=0;i<24;i++){
  const edge=j=>point(j,size,depth),inner=j=>point(j,size*.85,depth-.006)
  m.face('brass',brass,edge(i),edge(i+1),inner(i+1),inner(i))
  m.face('plain',0xf6ead1,[0,0,depth-.006],inner(i),inner(i+1),[0,0,depth-.006])
 }
 for(let i=-5;i<=5;i++){
  const u=sin(i*.42)*size,v=cos(i*.42)*size
  m.beam('plain',i>3?claret:black,[u*.63,v*.63,depth],[u*.78,v*.78,depth],.009)
 }
 m.beam('plain',claret,[0,0,depth+.01],[.066,.052,depth+.01],.012)
}
// Open the sight line through the house. Only the lower panels and the
// head of each sash are solid, with narrow joints in the painted boards.
export function wheelhouse(b,x,z,w,d,y,h,paint){
 const sill=h*.359,head=h-.198
 const wall=(face,length,n)=>{
  const pitch=length/n,joints=Math.ceil(length/.156)
  face.box('plain',paint,0,0,0,length,sill,.096)
  for(let i=1;i<joints;i++)face.box('plain',black,length*(i/joints-.5),.071,0,.009,sill-.084,.104)
  for(const v of [.034,sill-.091])face.box('plain',buff,0,v,0,length,.048,.127)
  face.box('oak',walnut,0,sill-.046,0,length,.062,.196)
  face.box('plain',buff,0,head,0,length,h-head,.107)
  face.box('plain',paint,0,h-.071,0,length,.052,.142)
  face.panel('glass',0xbcd3d8,0,sill,0,length,head-sill)
  for(let i=0;i<=n;i++){
   const u=i*pitch-length/2
   face.box('oak',buff,u,0,0,.14,h,.168)
   for(const side of sides)if(i+side>=0&&i+side<=n)face.beam('oak',walnut,[u,head-.41,0],[u+side*pitch*.36,head,.01],.124,.147)
   face.box('plain',0xad7039,u,sill-.105,.098,.151,.125,.061)
  }
  face.box('plain',0xb27a3e,0,head+.035,0,length,.067,.196)
 }
 for(const e of sides){
  wall(b.at(x,y,z+e*d,e>0?0:PI),w*2,5)
  wall(b.at(x+e*w,y,z,e*PI/2),d*2,Math.round(2*d/.993))
  b.box('oak',walnut,x,y+h-.11,z+e*d*.34,2*w,.116,.109)
 }
 helmStand(b,x,y,z-d+.691)
}
function helmStand(b,x,y,z){
 const stand=b.at(x,y,z,PI)
 stand.box('oak',walnut,0,0,0,.592,.947,.361)
 stand.box('brass',brass,0,.912,0,.642,.048,.413)
 stand.put('compass',.141,.963,0,.1,1.031)
 stand.put('helm',0,.286,-.261,0,.913)
 stand.put('shiplamp',-.188,.966,0,0,.81)
}
// Boiler, valve chest and crank occupy the centre of the space. Both long
// sides open onto the walk, in the gaps left by the shared deck plan.
export function* engineRoom(root,b,h,y,top,paint,trim,palette,tie){
 const {solids,x,z,r,bore:R,open,liner}=machinery(h),a=z-r*.58,d=z+r*.14
 const red=open?0xb96732:liner?0x244b59:claret
 for(const [l,u,f,t] of solids.slice(1)){
  if(t-f<.15){
   if(liner){
    const face=b.at(0,y,(f+t)/2)
    const w=(u-l)/5
    face.box('plain',red,0,0,0,u-l,.777,t-f)
    face.box('plain',buff,0,1.993,0,u-l,top-y-1.993,t-f)
    for(let j=-2;j<=2;j++){
     const pane=face.at(j*w,.777,0)
     pane.panel('glass',0xbad3df,0,0,0,w,1.216)
     for(const e of sides)pane.box('plain',buff,e*(w/2-.023),0,0,.046,1.22,.116)
     pane.box('plain',buff,0,.81,0,w,.037,.103)
     pane.box('oak',walnut,0,-.06,0,w,.062,.238)
     for(const v of [-.656,-.149])pane.box('brass',brass,0,v,0,w-.072,.018,.146)
    }
   }else b.box('hull',buff,0,y,(f+t)/2,u-l,top-y,t-f)
   for(const e of sides)b.box('oak',walnut,e*x*.93,y,(f+t)/2,.09,top-y,.17)
   continue
  }
  for(const [a,bottom] of [[0,.91],[1.76,top-y-1.76]]){
   b.box(liner?'plain':'hull',buff,(l+u)/2,y+a,(f+t)/2,u-l,bottom,t-f)
  }
  const side=Math.sign(l),n=Math.max(1,Math.round((t-f)/1.15))
  for(let i=0;i<n;i++){
   const o=b.at(side*x,y,(f+t)*(1/2)+(t-f)*((i+.5)/n-.5),side*PI/2),w=(t-f)/n-.13
   o.panel('clearPane',0xc9e0db,0,.91,0,w,.85)
   for(const e of sides)o.box('oak',red,e*(w+.062)/2,.84,0,.067,1,.135)
   o.box('oak',buff,0,.91,0,.042,.86,.065)
   o.box('oak',buff,0,1.46,0,w,.035,.065)
   for(const h of [.83,1.75])o.box('oak',red,0,h,0,w+.12,.08,.18)
  }
 }
 for(const e of sides){
  for(const t of open?[-r,r]:[-r,r-1.27,r,-r*.34-1.24,-r*.34]){
   b.box('oak',open?walnut:paint,e*x,y,z+t,.102,top-y,.102)
   for(const v of [0,top-y-.15])b.box('brass',brass,e*x,y+v,z+t,.12,.15,.12)
  }
  if(open){
   b.box('oak',walnut,0,y+.36,z+e*r,2*x,.105,.34)
   b.box('oak',red,0,y+.47,z+e*r,2*x-.12,.058,.32)
  }
 }
 if(open)helmStand(b,0,y,d+.91)
 const height=top-y
 const rods=[]
 if(!open){
  for(let i=0;i<Math.ceil(2*r/1.4);i++){
   const u=z-r+.13+i*1.4
   b.box('oak',walnut,0,top-.09,u,2*x,.1,.1)
   for(const e of sides)b.beam('brass',brass,[e*x,top-.25,u],[e*(x-.42),top-.06,u],.04)
  }
  for(const e of sides){
   const u=e*(x-.23)
   b.tube('brass',brass,[[u,top-.2,z+r-.12],[u,top-.2,z-r+.24],[u,top-.3,z-r+.13],[u,y+.28,z-r+.13]],.045,10)
   b.put('shiplamp',u,y+.97,z+r-.16,PI,.83)
  }
 }
 yield
 // Cylinder jackets, two reciprocating piston rods and a guarded flywheel.
 b.tube('plain',black,[[0,y+height-.22,a],[0,top+.14,a]],R*.54,18)
 lathe(b,'plain',open?red:black,0,y,a,[[R,.01],[R,.14],[R*.87,.18],[R*.87,height-.44],[R*.73,height-.3],[R*.5,height-.25],[R*.47,height]],24)
 for(const v of [.14,.47,height-.53])b.round('brass',brass,0,y+v,a,R*.92,.045,R*.92,24)
 for(const e of sides){
  b.tube('brass',brass,[[e*R*.72,y+.7,a],[e*R*.85,y+height-.32,a],[e*R*.85,y+height-.21,a+.11],[e*R*.77,y+height-.21,d],[e*R*.77,y+1.02,d],[e*R*.33,y+1.02,d+e*.105]],.033,10)
  const p=b.at(e*.33*R,y,d+e*.105)
  lathe(p,'plain',red,0,0,0,[[.14,.5],[.14,.62],[.12,.67],[.12,1.11],[.152,1.12],[.152,1.2],[0,1.2]],16)
  p.round('brass',brass,0,1.13,0,.158,.05,.158,16)
  const rod=new Mason()
  rod.round('brass',brass,0,0,0,.037,.44,.037,10)
  rod.box('plain',steel,0,-.02,0,.128,.088,.116)
  const piston=rod.finish(palette)
  piston.position.set(e*.33*R,y+.25,d+e*.105);root.add(piston);rods.push(piston)
  const dial=b.at(e*R*.9,y+1.4,a,e*PI/2)
  gauge(dial,.127,.03)
 }
 b.box('plain',black,0,y,d,R*2,.19,R*1.87)
 if(!open){
  for(const side of sides)for(const f of sides)b.beam('plain',steel,[side*.72*R,y+.17,d+f*.7*R],[side*.41*R,y+.66,d+f*.4*R],.048)
  // An enamel gauge on the steam manifold, visible from the aft opening.
  const dial=b.at(0,y+1.48,d+.11)
  dial.tube('brass',brass,[[0,-.37,-.12],[0,0,-.12]],.034,10)
  gauge(dial,.157,.04)
 }
 yield
 const crank=new Mason(),radius=open?.23:.31
 for(let i=0;i<20;i++){
  const point=j=>[R,radius*sin(tau*j/20),radius*cos(tau*j/20)]
  crank.beam('plain',red,point(i),point(i+1),.043,.055)
  if(!(i%4))crank.beam('brass',brass,[R,0,0],point(i),.023)
 }
 crank.tube('plain',steel,[[-R,0,0],[R+.06,0,0]],.058,12)
 const fly=crank.finish(palette);fly.position.set(0,y+radius+.075,d);root.add(fly)
 if(!open){
  const l=liner?r-.43:1.2,w=liner?x-.17:x*.84,Z=liner?z:z-r+.83
  // Forward pilothouse on the tug, full-length gallery on the passenger boat.
  wheelhouse(b,0,Z,w,l,top+.12,1.82,red)
  if(liner)for(const e of sides){
   b.box('deck',0xc49970,e*(x+.36),top+.055,Z,1.24,.07,r*2+.12)
   for(let i=0;i<=22;i++)b.box('oak',buff,e*(x+.93),top+.1,Z-r+2*r*i/22,.05,.95,.05)
   for(const v of [.38,.7,1.03])b.box('oak',v===1.03?walnut:buff,e*(x+.93),top+v,Z,.065,.055,r*2)
  }
  if(liner){
   // A raised ridge with a row of lights above the gallery.
   b.box('oak',walnut,0,top+2.12,z+r*.29,2.24,.43,r*.97)
   b.box('plain',buff,0,top+2.55,z+r*.29,2.41,.1,r*1.04)
   for(const e of sides){
    for(let i=-3;i<=3;i++)glaze(b.at(e*1.13,top+2.17,z+r*.29+i*.81,e*PI/2),0,0,.01,.68,.29)
    for(const f of [-.55,.78]){
     const u=e*1.89,v=z+r*f
     b.tube('brass',0xb87e42,[[u,top+2.12,v],[u,top+2.87,v],[u,top+2.97,v-.12],[u,top+2.97,v-.33]],t=>.14+Math.pow(t,4)*.16,16)
     b.tube('plain',claret,[[u,top+2.97,v-.325],[u,top+2.97,v-.34]],.236,16)
    }
    b.beam('oak',walnut,[0,top+3.29,z+r*.29],[e*1.51,top+2.56,z+r*.29],.165,r*1.12)
    b.box('plain',0xb87e42,e*1.51,top+2.49,z+r*.29,.114,.14,r*1.16)
   }
  }
  const span=liner?x+1:w+.22
  b.box('oak',buff,0,top+1.94,Z,span*2,.142,l*2+.72)
  if(h.awning){
   // The old launch's canvas shades the new wheelhouse. Rolled hems
   // along the eaves, with seams over each of the bent ribs.
   const end=l+.42
   for(const e of sides){
    const edge=e*(span+.12),seam=e*.57*span
    for(const [x,u,a,c] of [[0,seam,.26,.21],[seam,edge,.21,.055]]){
     const at=(x,y,z)=>[x,top+2.1+y,Z+z]
     b.face('canvas',0xe2c292,at(x,a,-e*end),at(x,a,e*end),at(u,c,e*end),at(u,c,-e*end))
     for(let i=-2;i<=2;i++)b.beam('oak',walnut,at(x,a,end*i/2),at(u,c,end*i/2),.037,.044)
    }
    b.tube('canvas',0xb57c46,[[edge,top+2.14,Z-end],[edge,top+2.14,Z+end]],.052,9)
   }
  }else b.box('deck',red,0,top+2.08,Z,span*2+.05,.055,l*2+.77)
 }
 yield
 let screw,tow
 if(!liner){
  const blades=new Mason(),span=open?.3:.53
  for(let i=0;i<3;i++){
   const q=i*tau/3
   blades.beam('brass',brass,[0,0,0],[span*cos(q),span*sin(q),.085],span*.37,.04)
  }
  screw=blades.finish(palette);screw.position.set(0,-span-.17,h.L*.5+.12);root.add(screw)
 }
 if(h.plant==='tug'){
  // A charter tow is passed to the dock hands for the harbour manoeuvre.
  const m=new Mason(),lines=[],inv=new Quaternion(),end=new Vector3()
  for(const e of sides){
   b.tube('plain',black,[[e*.76,y-.15,z+r+.4],[e*.76,y+.94,z+r+.4]],.11,12)
   b.round('brass',brass,e*.76,y+.91,z+r+.4,.16,.06,.16,14)
   lines.push({tie:tie(.039),post:new Vector3(e*.61,2.92,h.L*.5),eye:new Vector3(e*1.55,.26,-3.5)})
   for(let i=0;i<6;i++){
    const u=e*(.17+.342*i)
    m.tube('oak',i%2?0xa17348:0x7f5135,[[u,.033,-3.5+i%3*.11],[u,.033,3.5-i%4*.095]],.169,9)
   }
  }
  for(const v of [-2.5,2])m.beam('oak',walnut,[-2,.18,v],[2,.18,v],.105,.134)
  const raft=m.finish(palette)
  root.add(raft)
  // The logs can be in the trough when the tug is on the crest.
  // Bring their independent pose back into the tug's frame for the lines.
  tow=(s,wave,t)=>{
   raft.visible=!!(s.active&&s.bill&&!s.pilotage&&!s.lost&&!s.yard)
   if(raft.visible){
    const yaw=s.yaw-(s.turn||0)*.45,x=s.x-19.5*sin(yaw),z=s.z+19.5*cos(yaw)
    const motion=ride(wave,x,z,yaw,7,4,t)
    inv.copy(root.quaternion).invert()
    raft.position.set(x,motion.y,z).sub(root.position).applyQuaternion(inv)
    raft.rotation.set(motion.pitch,-yaw,motion.roll,'YXZ')
    raft.quaternion.premultiply(inv)
    raft.updateMatrix()
   }
   for(const {tie,post,eye} of lines)tie(post,raft.visible?end.copy(eye).applyMatrix4(raft.matrix):post)
  }
 }
 return (s,turn,far,wave,t)=>{
  fly.visible=far<90;fly.rotation.x=-turn*(liner?2:3)
  for(let i=0;i<rods.length;i++){
   rods[i].visible=fly.visible
   rods[i].position.y=y+.31+.092*sin(fly.rotation.x+i*PI)
  }
  if(screw)screw.rotation.z=turn*7
  tow?.(s,wave,t)
 }
}
