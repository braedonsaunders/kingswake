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

// The witnesses fly their answer from the stern ensign halyard. The
// foremast keeps the crowned scales even if the other witness sinks.
const gilt=0xe5b660,red=0x892235
const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const edge=(x,y,z,r)=>curve(20,t=>[x+r*sin(t*2*PI),y+r*cos(t*2*PI),z])
export function witnessFly(s){
 if(s.hunt!=='assize'||!s.post)return
 if(s.post===2)return {height:11.58,hoist:3.96,fly:8.37}
 return {height:11.95,hoist:3.94,fly:7.8}
}

export function courtPennant(g,post){
 g.save()
 g.clearRect(0,0,512,512)
 const tail=new Path2D(post===2?'M0 0 H512 L404 145 492 256 404 364 512 512 H0Z':'M0 0 H512 L357 245 512 512 H0Z')
 g.clip(tail)
 g.fillStyle=post===2?'#ffe4a4':'#831627';g.fillRect(0,0,512,512)
 g.strokeStyle='#efd28a';g.lineWidth=28;g.stroke(tail)
 g.strokeStyle='#411725';g.lineWidth=8;g.stroke(tail)
 g.fillStyle='#361828';g.fillRect(25,0,33,512)
 g.fillStyle='#efcf80'
 for(let i=0;i<10;i++)g.fillRect(37,17+i*51,8,14)
 if(post===2){
  g.fillStyle='#441326'
  g.fill(new Path2D('M105 370 L106 336 Q149 322 151 199 Q153 113 219 103 Q238 29 257 103 Q322 113 326 199 Q327 318 374 336 V370Z M199 381 H278 Q237 466 199 381'))
  g.fillStyle='#dab470'
  for(const y of [185,198,319])g.fillRect(161,y,154,6)
 }else{
  // The rolled letters, ribbon and wax seal of the Writ.
  g.fill(new Path2D('M111 100 H265 Q302 100 300 145 H272 V353 H115 Q142 345 142 318 V146 H92 Q84 110 111 100'))
  g.fillStyle='#4d1b26'
  for(let i=0;i<5;i++)g.fillRect(161,155+i*23,i===4?54:87,7)
  g.fill(new Path2D('M178 311 L165 413 194 385 219 414 230 308'))
  g.beginPath();g.arc(203,313,43,0,2*PI);g.fill()
  g.fillStyle='#f1bf59'
  g.fill(new Path2D('M171 296 L193 308 203 286 214 308 235 296 222 329 H183Z'))
 }
 for(let i=1;i<=7;i++){
  g.fillStyle='rgba(37,18,13,.21)';g.fillRect(i*64,0,3,512)
  g.fillStyle='rgba(255,243,192,.28)';g.fillRect(i*64+3,0,1,512)
 }
 g.restore()
}

// Lower the testimony when the witness is silenced. Never hoist through
// a struck flag or the hand lowering it during boarding.
export function witnessDrop(s,answer){
 return s.struck||s.lost||s.ruse?.stage>0?3.35:answer?0:1.28
}

function sealPress(m,d){
 // The seal press is bolted outside the counter. The clerk can stand
 // at the rail and screw it down on a writ without blocking the helm.
 for(const e of [-1,1]){
  m.beam('oak',oak,[e*.54,.48,0],[e*.54,2.29,0],.16,.25)
  for(const h of [.74,1.78,2.12]){
   d.box('brass',iron,e*.54,h,0,.19,.115,.282)
   d.box('brass',gilt,e*.54,h+.022,-.151,.064,.064,.035)
  }
 }
 m.box('oak',tar,0,2.06,0,1.47,.224,.33)
 m.box('oak',oak,0,.89,0,1.49,.16,.76)
 for(let i=0;i<5;i++)d.box('oak',i%2?0xc79b5b:0xe8cf98,.012*i,1.05+.019*i,0,.84,.017,.51)
 lathe(m,'brass',bronze,0,1.23,0,[[.26,0],[.257,.115],[.17,.17],[.084,.32],[.083,1.36],[0,1.4]],16)
 d.tube('brass',iron,curve(86,t=>[.084*sin(t*PI*20),1.55+t*.52,.084*cos(t*PI*20)]),.018,5)
 m.tube('oak',tar,[[-.64,2.51,0],[.64,2.51,0]],.045,8)
 for(const e of [-1,1])d.tube('brass',gilt,[[e*.56,2.51,0],[e*.65,2.51,0]],.065,9)
 for(const x of [-.21,.19]){
  d.beam('oak',red,[x,1.14,-.17],[x,.966,-.397],.079,.017)
  d.beam('oak',red,[x,.966,-.397],[x,.59,-.403],.074,.019)
  d.tube('brass',red,[[x,.62,-.402],[x,.62,-.47]],.119,14)
  d.tube('brass',gilt,edge(x,.62,-.47,.085),.011,5)
 }
}

export function witnessYard(b,fine,k,s,lights,root,palette){
 const {height}=witnessFly(s),y=k.floorY,z=k.half
 const m=b.at(0,y,z),d=(fine||b).at(0,y,z)
 const at=h=>[0,h,.21+h*1.03/height]
 const shaft=h=>.205-.112*h/height
 m.tube('oak',oak,[at(-.68),at(0),at(height)],t=>.21-.113*t,12)
 for(const h of [-.41,.87,2.93,4.22,5.46,8.3,height-.18,height]){
  const p=shaft(h)
  m.tube('brass',iron,[at(h-.083),at(h+.08)],p+.033,10)
  d.tube('brass',gilt,[at(h+.058),at(h+.092)],p+.042,12)
 }
 for(const e of [-1,1]){
  const foot=[e*(k.width(1)-.41),.46,.092],top=at(4.22)
  m.beam('oak',tar,foot,top,.214,.24)
  m.beam('oak',oak,[foot[0],-.57,-.052],foot,.27,.25)
  m.beam('oak',tar,[e*1.16,.68,.12],[e*1.16,.7,.93],.206)
  m.beam('oak',oak,[e*1.16,-.46,0],[e*1.16,.7,.93],.178)
  m.tube('oak',cord,[foot,at(height-.18)],.039,6)
  for(const t of [.028,.21,.61,.942]){
   d.tube('brass',iron,[mix(foot,top,t-.018),mix(foot,top,t+.018)],.178,9)
   const [x,h,l]=mix(foot,top,t)
   d.tube('brass',gilt,[[x,h,l-.22],[x,h,l-.14]],.048,7)
  }
  // The halyard goes over a sheave and returns to the cleat.
  const x=e*.244
  d.tube('oak',cord,[[e*.88,1.54,.32],[x,5.43,.72],[x,height,1.24],[x,.86,.91]],.023,5)
  for(let j=0;j<5;j++)d.tube('oak',cord,edge(e*.91,1.39,.23-j*.033,.181+.006*j),.023,5)
  d.beam('oak',oak,[e*.91,1.57,.43],[e*.91,1.57,.023],.092)
 }
 m.beam('oak',tar,[-1.39,.8,.87],[1.39,.8,.87],.244,.19)
 lathe(m,'brass',gilt,0,height,1.24,[[.19,0],[.2,.066],[.128,.12],[.18,.26],[.083,.36],[0,.412]],14)
 if(s.post===1)sealPress(m.at(0,0,.91),d.at(0,0,.91))
 const cross=4.26
 m.beam('oak',oak,[-1.8,cross,.57],[1.8,cross,.57],.204,.22)
 for(const e of [-1,1]){
  m.beam('oak',tar,[0,cross-.86,.47],[e*1.36,cross,.57],.11)
  const x=e*1.55,h=cross-.99
  lathe(m,'brass',iron,x,h,.57,[[0,0],[.297,.09],[.245,.18],[.231,.69],[.33,.74],[.13,.86],[.055,.92]],10)
  for(let j=0;j<8;j++){
   const a=j*PI/4
   d.beam('brass',bronze,[x+.236*sin(a),h+.13,.57+.236*cos(a)],[x+.256*sin(a),h+.72,.57+.256*cos(a)],.034)
  }
  lathe(m,'brass',gilt,x,h,.57,[[.249,.16],[.244,.695]],10)
  lights.push(['wick',x,y+h+.29,z+.31,.215,.34],['halo',x,y+h+.425,z+.57,3.45])
 }
 if(s.post===2)return belfry(m,d,root,palette)
}

function belfry(m,d,root,palette){
 const tongues=new Mason()
 for(const e of [-1,1]){
  const x=1.09*e
  const bell=m.at(x,0,.89),lip=d.at(x,0,.89)
  m.beam('oak',oak,[e*1.96,.72,.27],[e*1.96,3.43,.89],.203)
  for(const h of [1.03,2.83,3.27]){
   const z=.27+(h-.72)*.62/2.71
   d.box('brass',bronze,e*1.96,h,z,.227,.116,.269)
   d.box('brass',iron,e*1.96,h+.029,z-.164,.092,.07,.054)
  }
  m.beam('oak',tar,[e*1.96,.73,.34],[e*1.27,1.4,.89],.184)
  m.beam('oak',oak,[e*.13,3.22,.63],[e*2.2,3.22,.9],.191,.262)
  m.beam('oak',tar,[0,4.05,.56],[e*2.07,3.26,.9],.14)
  d.tube('brass',bronze,[[0,4.19,.56],[e*2.25,3.33,.9]],.055,8)
  bell.beam('brass',iron,[0,2.78,0],[0,3.25,0],.14)
  lathe(bell,'brass',bronze,0,1.56,0,[[.53,.07],[.62,0],[.66,.064],[.62,.141],[.49,.21],[.404,.426],[.32,1.02],[.263,1.14],[.079,1.21],[0,1.21]],20)
  lathe(bell,'brass',iron,0,1.56,0,[[.001,.89],[.31,.66],[.43,.21],[.53,.07]],18)
  for(const [h,r] of [[1.69,.615],[1.819,.478],[2.46,.346],[2.51,.339]]){
   lathe(lip,'brass',gilt,0,h,0,[[r,-.026],[r+.02,0],[r,.031]],22)
  }
  for(let j=0;j<10;j++){
   const a=j*PI/5
   lip.at(0,2.27,0,a).beam('brass',iron,[0,-.24,.399],[0,.135,.349],.048)
  }
  tongues.tube('brass',iron,[[x,.01,0],[x,-1.39,0]],.049,9)
  lathe(tongues,'brass',gilt,x,-1.42,0,[[0,0],[.099,.05],[.128,.14],[.08,.25],[0,.27]],12)
  for(const h of [.84,.94,1.04,1.14,1.24])d.tube('oak',cord,[[x-.35,h,.78],[x+.35,h,.78]],.052,6)
  d.beam('oak',tar,[x,.73,.78],[x,1.31,.78],.187)
 }
 const clappers=tongues.finish(palette)
 root.add(clappers)
 clappers.position.set(0,m.y+2.76,m.z+.89)
 return (ship,t,far)=>{
  clappers.visible=far<110
  if(clappers.visible)clappers.rotation.x=(root.userData.signalling?.347:.052)*sin(5*t)-.76*root.rotation.x
 }
}
