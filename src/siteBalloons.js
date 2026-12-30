import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {tau,brass} from './portsMason.js'
import {log,dock,sign,peeled,grey} from './backwoods.js'
import {hash} from './timbers.js'
import {makeFolk} from './folk.js'
import {sitePeople} from '../shared/sitePeople.js'
import {makeBalloon,mouth} from './balloon.js'
import {has} from './props.js'
import {barge as B,raft as R,stand,colours} from '../shared/siteBalloons.js'
import {berth} from '../shared/flight.js'
const {sin,cos,PI,abs,min,max,atan2,hypot}=Math

// Three brothers, one face. They would like it known that they chose the
// trousers separately.
export const pilots={
 westair:{name:'Hobb',as:'lord',dye:0x7a3222,family:'Three brothers',singed:true},
 roundair:{name:'Lucien',as:'lord',dye:0x2a4468,family:'Three brothers'},
 eastair:{name:'Ozias',as:'lord',dye:0x2c5642,family:'Three brothers'}
}
const hex=c=>'#'+c.toString(16).padStart(6,'0')

// A flat scow with its deck all of one level, decked fore and aft.
function scow(b,o,rake,ribs,paint,trim){
 const top=o.y,low=-.85,x=o.w/2,z0=o.z-o.d/2,z1=o.z+o.d/2,deck=[0x9b8568,0x8d785d,0xa8916f,0x83705a]
 for(let i=0,n=Math.round(o.w/.3);i<n;i++){const X=o.x-x+(i+.5)*o.w/n;b.box('oak',deck[(i*5+(i>>1))%4],X,top-.06,o.z,o.w/n-.014,.06,o.d-.02)}
 for(const f of [-1,1]){
  b.face('oak',paint,...(f>0?[[x,low,z1-rake],[x,low,z0+rake],[x,top-.06,z0],[x,top-.06,z1]]:[[-x,low,z0+rake],[-x,low,z1-rake],[-x,top-.06,z1],[-x,top-.06,z0]]),.55)
  b.box('oak',trim,o.x+f*(x+.03),top-.2,o.z,.1,.17,o.d+.1);b.box('oak',0x4a3728,o.x+f*(x+.02),top-.5,o.z,.07,.1,o.d-.3)
  const z=f>0?z1:z0,r=z-f*rake;b.face('oak',paint,...(f>0?[[-x,low,r],[x,low,r],[x,top-.06,z],[-x,top-.06,z]]:[[x,low,r],[-x,low,r],[-x,top-.06,z],[x,top-.06,z]]),.55)
  b.box('oak',trim,o.x,top-.2,z+f*.03,o.w+.16,.17,.1)
  // Fat rope fenders along the side.
  for(let i=0;i<ribs;i++){const q=z0+1.2+i*(o.d-2.4)/(ribs-1);b.round('hemp',0x9d865c,o.x+f*(x+.15),top-.78,q,.11,.5,.11,10);b.cord([[o.x+f*(x+.15),top-.28,q],[o.x+f*(x-.1),top+.02,q]],.014,0xc9b992,5)}
 }
}
const bollard=(b,x,y,z)=>{b.round('oak',0x57412e,x,y-.05,z,.13,.5,.12,12);b.round('oak',0x4a3626,x,y+.45,z,.16,.08,.15,12);for(let i=0;i<3;i++)b.round('hemp',0xc3ad80,x,y+.12+i*.055,z,.165,.05,.165,14)}

export function* balloon(kit){
 const {b,root,ground,lights,site,palette,g}=kit,c=colours[site.id],who=pilots[site.id]
 // The way out to it: planks on crib work, then a gangway with hand lines.
 dock(b,[0,-1],[0,14.1],2,.55,ground,{cribs:6,seed:site.index});b.box('oak',grey[1],0,.3,-1.6,2,.07,1.3);b.box('oak',grey[2],0,.12,-2.6,2,.07,.9)
 for(const f of [-1,1]){for(const z of [1.5,5.5,9.5,13])log(b,[f*1.08,-1.4,z],[f*1.08,1.6,z],.06,{top:.05,tint:peeled[2]});for(const [p,q] of [[1.5,5.5],[5.5,9.5],[9.5,13]])b.cord(Array.from({length:9},(_,i)=>[f*1.08,1.46-2*(i/8)*(1-i/8)*.24,p+(q-p)*i/8]),.016,0xd2c19a,6)
  for(const z of [1.5,9.5]){b.lamp(f*1.08,2.02,z,.72);lights.push({x:f*1.08,y:1.9,z,power:7})}}
 yield
 scow(b,B,1.6,6,c.a,c.b)
 for(const [x,z] of [[-5.7,15],[5.7,15],[-5.7,28],[5.7,28]])bollard(b,x,B.y,z)
 yield
 // The berth: a ring of padded chocks, a painted circle, and lines to hold it.
 b.round('oak',0x6b5038,0,B.y,berth.z,1.75,.1,1.72,30);b.round('oak',0xa58a66,0,B.y+.1,berth.z,1.62,.02,1.62,30)
 for(let i=0;i<8;i++){const a=(i+.5)*tau/8;b.at(1.72*sin(a),B.y+.06,berth.z+1.72*cos(a),a).box('canvas',i%2?c.a:c.b,0,0,0,.72,.26,.24)}
 // Merge the berth circle and the spare raft cross into one static deck-paint draw.
 const ringGeo=new T.RingGeometry(2.6,2.86,64).rotateX(-PI/2).translate(0,B.y+.006,berth.z)
 const marks=[ringGeo,...[PI/4,-PI/4].map(a=>new T.PlaneGeometry(.34,4.2).rotateZ(a).rotateX(-PI/2).translate(0,R.y+.006,41))]
 const paintGeo=mergeGeometries(marks);for(const m of marks)m.dispose()
 const paint=new T.Mesh(paintGeo,new T.MeshStandardMaterial({color:c.b,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
 paint.receiveShadow=true;root.add(paint);paint.updateWorldMatrix(true,false);paint.matrixAutoUpdate=false;paint.matrixWorldAutoUpdate=false
 const cleats=[[-4.9,15.6],[4.9,15.6],[-5.6,24.2],[5.6,24.2],[-3.2,28.4],[3.2,28.4]]
 for(const [x,z] of cleats){b.box('oak',0x5a4330,x,B.y,z,.3,.09,.16);b.tube('plain',0x3a3535,[[x-.2,B.y+.2,z],[x,B.y+.15,z],[x+.2,B.y+.2,z]],.028,7);b.round('plain',0x3a3535,x,B.y+.08,z,.035,.08,.035,8);b.at(x+.45,B.y,z).round('hemp',0xc0aa7c,0,0,0,.2,.05,.19,16)}
 yield
 // Under the awning: a stove, two chairs, a chart, and what holds the balloon down.
 const s=b.at(-4.6,B.y,26.2)
 for(const [x,z] of [[-1.25,-1.45],[1.25,-1.45],[-1.25,1.45],[1.25,1.45]])log(s,[x,0,z],[x,z<0?2.15:2.55,z],.05,{tint:peeled[1]})
 for(let i=0;i<9;i++){const x0=-1.5+i/3,x1=x0+1/3,k=i%2?c.a:c.b,h=t=>2.2+.42*t-.16*t*(1-t)*4;let q=0;for(let j=0;j<6;j++){const t=j/6,u=(j+1)/6,p=[[x0,h(t),-1.75+3.5*t],[x1,h(t),-1.75+3.5*t],[x1,h(u),-1.75+3.5*u],[x0,h(u),-1.75+3.5*u]];s.face('canvas',k,p[3],p[2],p[1],p[0]);s.face('canvas',k,p[0],p[1],p[2],p[3],.7)}s.face('canvas',k,[x0,h(0)-.24,-1.76],[(x0+x1)/2,h(0)-.33,-1.76],[x1,h(0)-.24,-1.76],[x1,h(0),-1.76]);s.face('canvas',k,[x1,h(0)-.24,-1.75],[x0,h(0)-.24,-1.75],[x0,h(0),-1.75],[x1,h(0),-1.75])}
 s.put('crate',-.7,0,.9,.2,.95);s.put('barrel',.75,0,.95,1,.9);if(has('kettle'))s.put('kettle',-.62,.72,.95,1);s.put('mug',-.95,.72,.7,2);s.put('bucket',.2,0,-1.0,1);s.put('coil',-.85,0,-.6,.4,1);if(has('charts'))s.put('charts',.75,.86,.9,.3,.8)
 s.lamp(0,2.1,.2,.8);lights.push({x:-4.6,y:2.6,z:26.2,power:9})
 for(let i=0;i<13;i++){const r=i<6?0:i<10?1:2,k=i-[0,6,10][r],z=16.85+k*.52+r*.26,m=b.at(4.9+.05*sin(i*3),B.y+r*.24,z,PI/2+.12*sin(i*5));m.round('canvas',[0xcbb98f,0xbfae86,0xd3c29b][i%3],0,0,0,.24,.25,.2,14);m.round('hemp',0xa58a5c,.0,.24,0,.06,.06,.05,8)}
 for(const f of [-1,1])b.round('brass',0xb5714a,4.75+f*.23,B.y,20.6,.19,.95,.19,18),b.round('brass',0xd08a5a,4.75+f*.23,B.y+.95,20.6,.19,.12,.06,18),b.round('brass',brass,4.75+f*.23,B.y+1.07,20.6,.035,.1,.035,8)
 yield
 // The mast, and a sock to say what the wind is thinking.
 log(b,[4.6,B.y-.1,27],[4.6,B.y+6.2,27],.09,{top:.05,tint:0xe2d8c4});b.round('brass',brass,4.6,B.y+6.2,27,.07,.12,.02,10);b.lamp(4.6,B.y+2.35,26.72,.8);lights.push({x:4.6,y:B.y+2.2,z:26.6,power:9})
 for(const f of [-1,1])b.cord([[4.6,B.y+5.6,27],[4.6+f*1.3,B.y,27+1.7]],.012,0xcdbd97,5)
 const sock=new T.Group();sock.position.set(4.6,B.y+5.9,27);root.add(sock)
 const sockMats=[c.a,c.b].map(color=>new T.MeshStandardMaterial({color,roughness:.9,side:T.DoubleSide}))
 const segs=[],sockMeshes=[];for(let i=0;i<5;i++){const r0=.26-.034*i,r1=r0-.034,q=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(r0,r1,.46,14,1,true).rotateX(-PI/2).translate(0,0,.23),sockMats[i%2]);m.castShadow=true;m.matrixAutoUpdate=false;q.add(m);q.position.z=i?.45:.12;(segs.at(-1)||sock).add(q);segs.push(q);sockMeshes.push(m)}
 // The spare raft, for visitors. It is further away than it needs to be.
 scow(b,R,1,3,0x5d4a3a,0xd9cdb0);for(const [x,z] of [[-3.3,36.4],[3.3,36.4],[-3.3,43.7],[3.3,43.7]]){bollard(b,x,R.y,z);b.lamp(x,R.y+1.35,z,.7);b.round('oak',0x57412e,x,R.y+.4,z,.045,1,.04,9)}
 for(let i=0;i<6;i++)b.box('oak',grey[i%4],-.72+i*.288,.56,32.5,.27,.06,8.2);for(const f of [-1,1])b.box('oak',grey[2],f*.6,.42,32.5,.12,.14,8)
 lights.push({x:-3,y:1.8,z:37,power:6},{x:3,y:1.8,z:43,power:6})
 yield
 // His name, at the head of the gangway.
 for(const f of [-1,1]){log(b,[f*1.35,-.6,-1.2],[f*1.35,3.1,-1.2],.09,{top:.08,tint:peeled[1]})}log(b,[-1.7,3.05,-1.2],[1.7,3.05,-1.2],.08,{tint:peeled[0]})
 for(const f of [-1,1])b.cord([[f*.9,3,-1.2],[f*.9,2.76,-1.2]],.012,0xcdbd97,5)
 sign(kit,c.sign+'\nBALLOON · THE ONLY ONE',{x:0,y:2.4,z:-1.2,w:2.3,h:.76,size:.46,wood:[hex(c.a),hex(c.a)],ink:hex(c.b),draw:(g,W,H)=>{g.strokeStyle=hex(c.c);g.lineWidth=7;g.strokeRect(13,13,W-26,H-26);g.fillStyle='rgba(15,6,2,.16)';g.fillRect(0,0,W,H)}})
 b.lamp(1.35,2.55,-1.02,.7);lights.push({x:1.35,y:2.3,z:-.9,power:7})
 yield
 // And the thing itself.
 const o=makeBalloon(site.id,palette);root.add(o.root)
 // Mooring lines, slack enough to creak, merged into one geometry.
 const segN=12,perLine=(segN+1)*4,lineGeo=new T.BufferGeometry()
 lineGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(cleats.length*perLine*3),3))
 const I=[]
 for(let cIdx=0;cIdx<cleats.length;cIdx++){
  const base=cIdx*perLine
  for(let i=1;i<=segN;i++)for(let k=0;k<4;k++){const p=base+(i-1)*4+k,q=base+(i-1)*4+(k+1)%4;I.push(p,q,p+4,q,q+4,p+4)}
 }
 lineGeo.setIndex(I);lineGeo.boundingSphere=new T.Sphere(new T.Vector3(0,8,22),16)
 const lineMesh=new T.Mesh(lineGeo,rope)
 root.add(lineMesh);lineMesh.updateWorldMatrix(true,false);lineMesh.matrixAutoUpdate=false;lineMesh.matrixWorldAutoUpdate=false
 const pt=new T.Vector3()
 const pull=top=>{
  const P=lineGeo.attributes.position
  for(let cIdx=0;cIdx<cleats.length;cIdx++){
   const [lx,lz]=cleats[cIdx],base=cIdx*perLine,a=atan2(lx,lz-berth.z)
   pt.set(5.55*sin(a),mouth+7.6,5.55*cos(a)).applyMatrix4(top)
   const qy=B.y+.18
   for(let i=0;i<=segN;i++){
    const t=i/segN,sag=1.1*t*(1-t),x=lx+(pt.x-lx)*t,y=qy+(pt.y-qy)*t-sag,z=lz+(pt.z-lz)*t
    for(let k=0;k<4;k++){const e=k*PI/2;P.setXYZ(base+i*4+k,x+.017*cos(e),y+.004*sin(e),z+.017*sin(e))}
   }
  }
  P.needsUpdate=true;lineGeo.computeVertexNormals()
 }
 const away=()=>g.balloons?.away(site.id),folk=makeFolk(kit,sitePeople(site.id,kit.ground).map(o=>({...o,when:()=>!away()})))
 const at=new T.Matrix4(),sway=new T.Matrix4()
 let pulled=false,sockInit=false,sockCast=true
 return {
  update(k){
   const h=g.balloons?.height(site.id)??0,t=k.t,on=h<400,still=h<.05
   o.root.visible=o.root.matrixWorldAutoUpdate=on
   lineMesh.visible=still&&k.d<260
   if(on){
    // Tied down, it leans about on the breeze and thinks about leaving.
    const w=site.index
    o.root.position.set(.05*sin(t*.4+w)+(h>1?h*.16*sin(h*.02):0),berth.y+(still?.025*sin(t*.7+w):h),berth.z+.05*cos(t*.33+w));o.root.rotation.set(.016*sin(t*.37+w),0,.018*sin(t*.29+w))
    const puff=still?.42*max(0,sin(t*.16+w))**40:.7*(sin(t*1.1)>.2)
    o.update({t,k:puff,day:k.day,d:hypot(k.d,h)})
    if(still&&(k.d<120||!pulled)){o.root.updateMatrix();o.top.updateMatrix();pull(at.copy(o.root.matrix).multiply(sway.copy(o.top.matrix)));pulled=true}
   }
   const wantCast=k.d<150
   if(wantCast!==sockCast){sockCast=wantCast;for(const m of sockMeshes)m.castShadow=sockCast}
   const sockNear=k.d<140
   if(sockNear||!sockInit){
    const wind=(g.w?.time||0)*.004+w0;sock.rotation.y=wind+.2*sin(t*.5)
    for(const [i,q] of segs.entries()){q.rotation.x=(i?.1:.26)+.05*sin(t*3.1-i*.8);if(sock.visible)q.rotation.y=.09*sin(t*2.3-i*.9)}
    if(!sockNear)sock.updateWorldMatrix(true,true)
    sockInit=true
   }
   sock.matrixWorldAutoUpdate=sockNear
   folk.update(k)
  },
  dispose(){folk.dispose();o.dispose();paintGeo.dispose();paint.material.dispose();lineGeo.dispose();for(const m of sockMats)m.dispose()}
 }
}
const w0=.7,rope=new T.MeshStandardMaterial({name:'Mooring line',color:0xcdbd97,roughness:.95})
