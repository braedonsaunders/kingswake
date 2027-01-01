// The ground plan of a horse yard beside the road. +Z is the front and looks at the road. Heights are above s.y.
import {room} from './plan.js'
const wall=(x,z,w,d,top=1.2,y=0)=>({x,z,w,d,y,top}),post=(x,z,r=.1,top=2.6)=>({x,z,r,y:0,top})
// dirt is where feet and wheels go: strokes [x0,z0,x1,z1,half width]. gate is
// where the way in from the road arrives: [x,z,half width].
// Levelled ground w across and d deep, with nothing growing on it.
const levelled=(s,w,d,{x=0,z=0,fall=4.5,lawn}={})=>({shape:[{x,z,w,d,y:s.y-.03,fall}],clear:[{x,z,w:w+1,d:d+1,...(lawn?{lawn:true}:{})}]})

// --- a livery stable: the barn, its lean-to and the yard before it
export const stable={x:-3.4,z:-5,w:11.6,d:14,y:.06,top:3.6,h:4,ridge:7.7,door:3.7,lean:{x0:2.5,x1:9.4,z0:-9.6,z1:1.6},yard:{x0:-11,x1:10.4,z1:13.9,gate:[-7.4,7]}}
function livery(s,o){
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
export const plans={livery}
