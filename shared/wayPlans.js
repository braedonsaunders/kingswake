// The ground plans of what stands along the roads: yards, houses, sheds and
// kilns. +Z is the front and looks at the road. Heights are above s.y.
import {room,block} from './plan.js'
const {PI}=Math
const wall=(x,z,w,d,top=1.2,y=0)=>({x,z,w,d,y,top}),post=(x,z,r=.1,top=2.6)=>({x,z,r,y:0,top})
// dirt is where feet and wheels go: strokes [x0,z0,x1,z1,half width]. gate is
// where the way in from the road arrives: [x,z,half width].
// Levelled ground w across and d deep, with nothing growing on it.
export const levelled=(s,w,d,{x=0,z=0,fall=4.5,lawn}={})=>({shape:[{x,z,w,d,y:s.y-.03,fall}],clear:[{x,z,w:w+1,d:d+1,...(lawn?{lawn:true}:{})}]})

// --- a livery stable: the barn, its lean-to and the yard before it
export const stable={x:-3.4,z:-5,w:11.6,d:14,y:.06,top:3.6,h:4,ridge:7.7,door:3.7,lean:{x0:2.5,x1:9.4,z0:-9.6,z1:1.6},yard:{x0:-11,x1:10.4,z1:13.9,gate:[-7.4,7]}}
export function livery(s,o){
 const B=stable,R=room({...B,doors:[{side:'f',at:0,w:B.door}]}),Y=B.yard,L=B.lean,lv=levelled(s,22,27,{x:-.3,z:1})
 return {dirt:[[-5.4,6.6,5.2,6.6,5],[-3.4,8,-1.4,13,3.4],[6,4,6,-7,2.6]],gate:[-.2,13.2,3.1],r:19.5,view:560,tall:9,...lv,shape:[...lv.shape,R.cut],floors:[R.floor],rooms:[{...R.dark,y1:7}],
  solids:[...R.solids,
   // Stalls either side of the aisle, the tack room, hay and the oat bin.
   wall(-7.2,-2.9,3.9,9.7,3),wall(.45,-4.65,3.9,6.3,3),wall(.45,.3,3.9,3.2,3),wall(-7.5,-10,3.4,3.7,3),wall(1.35,-10.6,1.9,2.4,1.1),
   wall((L.x0+L.x1)/2,L.z0,L.x1-L.x0,.2,3),wall(L.x1,(L.z0-2)/2,.2,L.z1-L.z0-3.4,1.15),post(L.x1,L.z1),post((L.x0+L.x1)/2,L.z1),
   wall(Y.x0,(1.6+Y.z1)/2,.16,Y.z1-1.6,1.3),wall(Y.x1,(1.6+Y.z1)/2,.16,Y.z1-1.6,1.3),wall((Y.x0+Y.gate[0])/2,Y.z1,Y.gate[0]-Y.x0,.16,1.3),wall((Y.x1+Y.gate[1])/2,Y.z1,Y.x1-Y.gate[1],.16,1.3),
   wall(-9.9,6.3,.7,2.1,.75),wall(1.3,2.75,1.7,.5,.5)],
  beacon:[{x:-3.4,z:2.6,y:3.4,colour:0xffa850,size:5,night:true}],
  folk:[{id:'keeper',x:-.9,z:3.5,y:0,a:0,as:o.as,dye:o.dye,far:120}],mark:{x:-.9,z:3.5,reach:3.1}}
}
// --- a motor works: a brick garage with two wide doors
export const garage={x:0,z:-4,w:16,d:10,y:.06,top:4.4,h:4.2,doors:[-4.4,4.4],door:4.6}
export function motor(s,o){
 const G=garage,R=room({...G,t:.4,doors:G.doors.map(at=>({side:'f',at,w:G.door}))}),lv=levelled(s,21,22,{z:.6})
 return {dirt:[[-6,4.6,6,4.6,3.7]],gate:[0,8,3.2],r:17.5,view:560,tall:7,...lv,shape:[...lv.shape,R.cut],floors:[R.floor],rooms:[{...R.dark,y1:6}],
  solids:[...R.solids,...[-6.72,-2.08,2.08,6.72].map(x=>wall(x,1.65,.2,1.2,3)),wall(0,-8.3,6.4,.9,1.1),post(-1.35,-4.6,.1,3.2),post(1.35,-4.6,.1,3.2),wall(0,-4.6,1.1,1.3,1),wall(-7.2,-7.6,1,2,1.4),wall(7.2,-7.4,1,2.2,2),wall(8.7,3,.9,3.4,1),wall(-8.9,1.6,.9,1.6,1.6)],
  beacon:[{x:0,z:1.6,y:3.3,colour:0xffa850,size:5,night:true}],
  folk:[{id:'keeper',x:1.5,z:3.3,y:0,a:0,as:o.as,dye:o.dye,far:120}],mark:{x:1.5,z:3.3,reach:3.1}}
}
// --- a boathouse with a slip, fuel drums, windsock, and a jetty beside the moored planes
export const hangarPlan={x:0,z:-1,w:13,d:14,y:0,top:4.6,h:4.4,ridge:7.2,slip:{x:-1.6,w:6.4,z0:-3,z1:-20,to:-1.8},jetty:{x:4.3,w:1.9,z0:-7,z1:-20.4,y:-.4},moor:{x:4.3,z:-25}}
const routines={
 'hangar.drift':[[5,{x:4.3,z:-15.5,y:-.4,a:PI,pose:'tend'}],[9,{x:2.1,z:8,y:0,a:0}],[16,{x:-1.5,z:3.8,y:0,a:PI,pose:'tend'}],[19,{x:1.1,z:7,y:0,a:0,pose:'sit'}]],
 'hangar.west':[[5,{x:5.4,z:-6.4,y:0,a:-PI/2,pose:'tend'}],[9,{x:2.1,z:8,y:0,a:0}],[16,{x:-4.4,z:3.2,y:0,a:-PI/2,pose:'tend'}],[19,{x:4.3,z:-18.2,y:-.4,a:PI}]],
 'hangar.tarn':[[5,{x:4.3,z:-16.5,y:-.4,a:PI,pose:'tend'}],[9,{x:2.1,z:8,y:0,a:0}],[16,{x:4.5,z:-1.2,y:0,a:PI/2,pose:'tend'}],[19,{x:1.1,z:7,y:0,a:0,pose:'sit'}]],
 'hangar.crown':[[5,{x:-5.2,z:-5.5,y:0,a:PI}],[9,{x:2.1,z:8,y:0,a:0}],[16,{x:4.5,z:-1.2,y:0,a:PI/2,pose:'tend'}],[19,{x:4.3,z:-17.5,y:-.4,a:PI}]]
}
export function hangarRoutine(id,time){
 const list=routines[id];if(!list||time===undefined)return {x:2.1,z:8,y:0,a:0}
 const h=((((time||0)+620)%2400)+2400)%2400/100
 let cur=list.at(-1)[1]
 for(const [at,spot] of list)if(h>=at)cur=spot
 return cur
}
export function hangar(s,o){
 const H=hangarPlan,J=H.jetty,S=H.slip,R=room({...H,t:.3,doors:[{side:'f',at:4,w:1.5},{side:'b',at:0,w:H.w-.6}]})
 const active=!!o.who
 return {dirt:[[-2,8.6,5,8.6,2.3]],gate:[2.4,10.4,1.6],r:22,view:700,tall:8,shape:[{x:0,z:6,w:18,d:15,y:s.y-.05,fall:5},{x:0,z:-1.5,w:12,d:4,y:s.y-.35,fall:1.5},{x:1,z:-21,w:17,d:21,y:-1.75,fall:5,mode:'cut'},R.cut],clear:[{x:0,z:1.5,w:19,d:24},{x:1.5,z:-15,w:12,d:14}],
  floors:[{x:0,z:1.5,w:13,d:9,y:0},...[-1,1].map(f=>f<0?{x:-5.65,z:-5.5,w:1.7,d:5,y:0}:{x:4,z:-5.5,w:4.8,d:5,y:0}),{x:S.x,z:(S.z0+S.z1)/2,w:S.w,d:S.z0-S.z1,y:S.to,to:0},{x:J.x,z:-8.7,w:J.w,d:1.5,y:J.y,to:0},{x:J.x,z:(-9.4+J.z1)/2,w:J.w,d:J.z1*-1-9.4,y:J.y}],
  solids:[...R.solids,wall(-5.7,3.2,1.2,4.4,1),wall(-1.5,5.3,4.6,.9,1.1),wall(5.9,-1.2,.8,3,1.2),...(active?[wall(5.9,-6.3,1.1,2.4,1.2),post(-6.9,-7.6,.14,7.6)]:[])],
  rooms:[{...R.dark,y1:7}],beacon:[{x:0,z:7,y:3.4,colour:0xffa850,size:5,night:true},...(active?[{x:J.x+.95,z:-20.2,y:1.2,colour:0xffb860,size:4,night:true}]:[])],
  folk:active?[{id:'keeper',name:o.who,x:2.1,z:8,y:0,a:0,as:o.as,dye:o.dye,far:120}]:[],mark:{x:2.1,z:8,reach:3.1,at:active?time=>hangarRoutine(o.id,time):undefined}}
}
// --- a log house in its clearing. fields: paddock, lean-to, garden, line.
export const house={x:-6.2,z:-4.6,w:6.6,d:5.2,y:.3,top:2.7,porch:1.7}
export function homestead(s,o){
 const H={...house,...o.house},P={x:H.x,z:H.z+H.d/2+H.porch/2,w:H.w,d:H.porch,y:H.y}
 const solids=[{x:H.x,z:H.z,w:H.w+.3,d:H.d+.3,y:0,top:3},...[-1,-.33,.33,1].map(f=>post(H.x+f*(H.w/2-.12),H.z+H.d/2+H.porch,.1,2.6))]
 const floors=[P,{x:H.x-.9,z:P.z+P.d/2+.45,w:1.5,d:.95,y:H.y,to:0}]
 if(o.lean)solids.push(wall(o.lean.x,o.lean.z-3.1,4,.2,3),...[-1.95,1.95].map(f=>wall(o.lean.x+f,o.lean.z-.6,.16,5,3)))
 if(o.paddock){const p=o.paddock,X=p.w/2,Z=p.d/2;solids.push(wall(p.x-X,p.z,.16,p.d),wall(p.x+X,p.z,.16,p.d),wall(p.x,p.z-Z,p.w,.16),wall(p.x-X/2-1,p.z+Z,X-2,.16),wall(p.x+X/2+1,p.z+Z,X-2,.16))}
 if(o.well)solids.push({x:o.well[0],z:o.well[1],r:.85,y:0,top:2.2})
 if(o.stack)solids.push(wall(o.stack[0],o.stack[1],o.stack[2]||3,.8,1.4))
 for(const q of o.solid||[])solids.push(q)
 const X=H.x-.9,Z=H.z+H.d/2+H.porch+.7,dirt=[[X,Z,X,11,.75],[X,Z+.4,X+4.5,Z+1.2,1],...(o.lean?[[o.lean.x,o.lean.z,o.lean.x,11,1.5]]:[]),...(o.paddock?[[o.paddock.x-1.5,o.paddock.z,o.paddock.x+2,o.paddock.z+o.paddock.d/2,1.7]]:[]),...(o.well?[[X,Z+1.2,o.well[0],o.well[1],.6]]:[])]
 return {at:H,dirt,gate:o.lean?[o.lean.x,11,1.5]:[X,11,.8],r:18,view:420,tall:5,...levelled(s,27,21,{lawn:true}),clear:[{x:0,z:0,w:28,d:22,lawn:true},...(o.grown?[]:[{x:0,z:3,w:23,d:12.6}]),{x:H.x,z:H.z+1,w:H.w+1.5,d:H.d+4}],floors,solids,
  beacon:o.dark?null:[{x:H.x+1.4,z:H.z+H.d/2+.2,y:1.7,colour:0xffa850,size:3.5,night:true}]}
}
// --- a lime kiln: a stone pot in a bank, a shed and a heap
export const pot={x:-6.4,z:-4.4,r:2.5,h:4.6}
export function limekiln(s,o){
 return {dirt:[[-6.4,.2,5,2,2.4],[2.6,-3,2.6,3,2],[6,3,6.8,9,1.8]],gate:[6.8,9,1.8],r:17,view:420,tall:6,...levelled(s,25,21),shape:[{x:0,z:0,w:25,d:21,y:s.y-.03,fall:4.5},{x:pot.x,z:pot.z-5.2,r:3.4,fall:4,y:s.y+3.6,mode:'raise'}],
  floors:[],solids:[{x:pot.x,z:pot.z,r:pot.r+.5,y:0,top:5},wall(2.6,-6.6,5.4,.2,3),wall(-.1,-4.4,.2,4.4,3),wall(5.3,-4.4,.2,4.4,3),wall(-10.6,2.6,2.2,2.6,1.1)],
  beasts:[{id:'mule',kind:'horse',name:'Mossop’s Mule',x:9.2,z:-4.6,a:.4,size:.82,coat:'roan',graze:true}],
  beacon:[{x:pot.x,z:pot.z+2.8,y:.9,colour:0xff7a30,size:5,flame:true}]}
}
// --- the old post-house: a long low house with a carriage arch beside it
export const posting={x:-5,z:-4.4,w:9.4,d:5.6,y:.3,top:2.8,porch:1.9,shed:{x:6.6,z:-3.4,w:6.4,d:7.4}}
export function posthouse(s,o){
 const H=posting,S=H.shed
 return {dirt:[[S.x,-2,S.x,9.4,1.8],[-9,6,5,6,1.5]],gate:[S.x,9.4,1.8],at:H,r:17,view:460,tall:6,...levelled(s,25,21,{z:.4}),floors:[{x:H.x,z:H.z+H.d/2+H.porch/2,w:H.w,d:H.porch,y:H.y},{x:H.x,z:H.z+H.d/2+H.porch+.45,w:1.6,d:.95,y:H.y,to:0}],
  solids:[{x:H.x,z:H.z,w:H.w+.3,d:H.d+.3,y:0,top:3},...[-1,-.33,.33,1].map(f=>post(H.x+f*(H.w/2-.12),H.z+H.d/2+H.porch,.1,2.6)),wall(S.x,S.z-S.d/2,S.w,.2,3),wall(S.x-S.w/2,S.z,.2,S.d,3),wall(S.x+S.w/2,S.z,.2,S.d,3),wall(-10.4,4.6,.7,2,.75)],
  beacon:[{x:H.x+2,z:H.z+H.d/2+.3,y:1.8,colour:0xffa850,size:3.5,night:true}]}
}
export const plans={livery,motor,hangar,homestead,limekiln,posthouse}
