// The court weighs its seizures in the open. The beam stands out over
// the stern so the hands can work either purchase from the quarterdeck.
import {Mason} from './portsMason.js'
import {mix,lathe,hash} from './timbers.js'
const {sin,cos,PI}=Math
const oak=0x563729,tar=0x302522,iron=0x423e3b,bronze=0x997049,cord=0x776048

function scalePan(b,side){
 // The two iron dogs pass through the rolled lip. Three chain falls
 // let the empty pan hang level, whatever the beam does above.
 const profile=[[.01,-.43],[.53,-.36],[1.01,-.18],[1.19,.014],[1.23,.08],[1.23,.16],[1.18,.18],[1.11,.064],[.96,-.12],[.49,-.29],[.01,-.36]]
 lathe(b,'brass',0x976844,0,-3.7,0,profile,36)
 for(let i=0;i<3;i++){
  const a=i*2*PI/3,x=sin(a),z=cos(a),end=[x*1.17,-3.67,z*1.17]
  b.tube('brass',iron,[[0,0,0],end],.045,7)
  const lip=b.at(...end,a),r=.128
  lip.tube('brass',bronze,Array.from({length:17},(_,i)=>[0,r*cos(i*PI/8),r*sin(i*PI/8)]),.034,7)
  lip.tube('brass',iron,[[0,-.08,-.02],[0,-.13,.08]],.074,8)
  for(let j=0;j<14;j++){
   const q=mix([0,0,0],end,.046+j*.066)
   b.tube('brass',j%3?iron:0x6c4a38,[q,[q[0],q[1]-.087,q[2]]],.061,6)
  }
 }
 for(let i=0;i<24;i++){
  const a=PI*i/12,x=sin(a),z=cos(a)
  b.tube('brass',0xb98e59,[[1.18*x,-3.6,1.18*z],[1.256*x,-3.6,1.256*z]],.027,6)
 }
 if(side<0)for(let i=0;i<9;i++){
  const a=i*2.4,r=.68*hash(i,3),x=r*sin(a),z=r*cos(a)
  lathe(b,'brass',i%2?iron:0x5e4b3b,x,-3.95+i*.037,z,[[.22,0],[.22,.26],[.165,.31],[.05,.31],[.06,.37],[.107,.4],[.108,.46],[0,.47]],10)
 }
}

export function courtYard(b,fine,k,root,palette,lights){
 const y=k.floorY,z=k.half+1.55,top=y+8.2,h=6.78
 for(const e of [-1,1]){
  const foot=[e*(k.width(.89)-.81),y,k.half*.89],tip=[e*.29,top,z]
  const stay=[e*(k.width(.69)-.29),y+.28,k.half*.69]
  b.beam('oak',oak,foot,tip,.42,.49)
  b.beam('oak',tar,stay,mix(foot,tip,.41),.29,.21)
  b.tube('plain',cord,[stay,tip],.06,8)
  b.tube('plain',tar,[[stay[0]-.24*e,y,stay[2]+1.8],mix(foot,tip,.86)],.052,7)
  for(const d of [.028,.12,.43,.74,.94]){
   b.tube('brass',iron,[mix(foot,tip,d-.01),mix(foot,tip,d+.01)],.344,10)
   const p=b.at(...mix(foot,tip,d))
   p.tube('brass',bronze,[[0,0,.23],[0,0,.361]],.052,9)
  }
  if(fine){
   b.put('block',...mix(foot,tip,.64),0,1.58)
   b.put('shiplamp',...mix(foot,tip,.72),0,1.7)
   lights.push(['halo',...mix(foot,tip,.72),3])
  }
 }
 b.tube('brass',iron,[[0,top,z-.56],[0,top,z+1.17]],.22,18)
 const beam=new Mason(),pans=[]
 for(const e of [-1,1]){
  for(let j=0;j<3;j++)beam.beam('oak',j===1?oak:tar,[0,(j-1)*.22,0],[e*(h+.39),(j-1)*.14,0],.37,.218)
  for(const d of [.12,.21,.52,.88,1]){
   const p=beam.at(e*h*d,0,0),r=.33-.09*d
   p.beam('brass',iron,[0,-r,0],[0,r,0],.175,.421)
   for(const v of [-1,1])p.tube('brass',bronze,[[0,v*r*.65,.19],[0,v*r*.65,.266]],.047,8)
  }
  beam.tube('brass',bronze,[[e*h,0,-.42],[e*h,0,.42]],.115,14)
  const pan=new Mason()
  scalePan(pan,e)
  pans.push(pan.finish(palette))
 }
 const arm=beam.finish(palette)
 arm.position.set(0,top,z+.66);root.add(arm)
 for(const [i,m] of pans.entries()){
  arm.add(m);m.position.x=i?h:-h
 }
 return (ship,t,far)=>{
  const q=ship.ruse,cut=q?.stage===2||q?.broken||q?.stage===1&&q.float
  const lost=q?.signal===1?0:1
  arm.rotation.z=(cut?(lost?.27:-.27):.085)+.049*sin(1.24*t)-root.rotation.z*.58
  for(const [i,m] of pans.entries()){
   m.visible=far<520&&!(cut&&i===lost)
   m.rotation.z=-arm.rotation.z-root.rotation.z*.6+.035*sin(t*1.6+i)
   m.rotation.x=-root.rotation.x*.61+.058*sin(t*1.31+i)
  }
 }
}

// Both witnesses fly the court's own standard. Only the main course
// carries the great seal. The other sails carry the same gilt selvedge.
export function courtCloth(g,seal){
 g.save()
 const gold='#dcba6a',ink='#1c111b'
 g.fillStyle='#421420'
 g.fillRect(0,0,512,512)
 g.strokeStyle=g.fillStyle=gold
 for(const [v,w] of [[14,7],[24,2]]){
  g.lineWidth=w
  g.strokeRect(v,v,512-2*v,512-2*v)
 }
 if(seal){
  g.translate(256,0)
  g.lineCap='round'
  g.lineJoin='round'
  const shape=d=>g.fill(new Path2D(d))
  shape('M-71 82 L-37 107 -31 76 -12 104 0 56 12 104 31 76 37 107 71 82 50 144 -50 144Z')
  shape('M-51 151 H51 V164 H-51Z M0 164 Q-19 208 -9 239 L-15 378 -49 409 H49 L15 378 9 239 Q19 208 0 164')
  g.fillStyle=ink
  shape('M0 114 L9 126 0 139 -9 126Z')
  g.fillStyle=gold
  for(const e of [-1,1]){
   g.save();g.scale(e,1)
   shape('M0 191 Q38 177 79 199 Q123 218 141 186 Q145 248 74 217 Q36 197 0 218')
   g.lineWidth=5
   g.stroke(new Path2D('M67 319 L124 213 181 319 M124 213 V319'))
   shape('M58 317 H190 C171 375 77 375 58 317')
   shape('M0 414 H58 L72 428 H0Z')
   g.restore()
  }
 }
 g.restore()
}
