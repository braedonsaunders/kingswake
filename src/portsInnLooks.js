// Eighteen inns, and nobody would mistake one for another. The bar and the
// tables follow the same plan as the collision surfaces in streets.js; what
// they are made of, what hangs over them and what is on the wall is here.
import {sides,oak,honey,iron,brass,granite} from './portsMason.js'
import {wrought} from './portsIronwork.js'
import {moulding,lathe} from './timbers.js'
import {picture} from './prints.js'
import {fittings} from './peoples/fittings.js'
import {founders} from '../shared/peoples.js'
import {has,high} from './props.js'

const {cos,sin,PI,floor,max,min,abs,round}=Math,tau=PI*2,walnut=0x5b3a26
// wall: what it is built of. wain: the boards along the foot of it. floor:
// what is underfoot. lamp and art: what hangs. tint: beams and ceiling.
const kinds={
 cabin:{wall:'lime',chalk:0xe9dcc2,wain:0x8a5c38,bar:0x97663c,shelf:0x6b4630,floor:'boards',boards:[0x9a7048,0x8a6240],beam:0x4a2f20,sky:oak,lamp:'chandelier',art:'charts'},
 log:{wall:'log',chalk:0xd9cbb0,wain:0,bar:0xa9753f,shelf:0x8a6038,floor:'boards',boards:[0xa9845a,0xb38d60],beam:0x7a5433,sky:0x9a6d42,lamp:'wheel',art:'paddles'},
 cellar:{wall:'stone',chalk:0,wain:0,bar:0x6d4a30,shelf:0x4e3524,floor:'flags',boards:[0xa8a294,0x8f8a7e],beam:0x33241a,sky:0x4a3424,lamp:'crown',art:'arms'},
 parlour:{wall:'lime',chalk:0xf1ead9,wain:0x5d7f8c,bar:0x4f7280,shelf:0x6c8b95,floor:'chequer',boards:[0xd9ceb4,0x557582],beam:0x6b8893,sky:0xe6dcc6,lamp:'lanterns',art:'plates',cloth:'oak',cap:0xe9e0cb},
 marsh:{wall:'lime',chalk:0xdcb978,wain:0x4c6748,bar:0x557050,shelf:0x47593f,floor:'boards',boards:[0x7f6a4c,0x8c7554],beam:0x3f4d37,sky:0x8a7048,lamp:'lanterns',art:'herbs',cap:0x5f7a52},
 brick:{wall:'brick',chalk:0,wain:0,bar:0x7a4c30,shelf:0x553522,floor:'flags',boards:[0xb0765a,0x9c654c],beam:0x3a2a20,sky:0x5c4230,lamp:'wheel',art:'tools'},
 royal:{wall:'lime',chalk:0x84463f,wain:0x6d4128,bar:0x7c4a2c,shelf:0x5a3420,floor:'chequer',boards:[0xe9e2d2,0x3d4a4c],stone:'marble',beam:0x5a3822,sky:0x8a5a34,lamp:'chandelier',art:'arms',cap:0xb48a4c},
}
const homes={west:'cabin',oak:'log',veil:'marsh',thorn:'cellar',cairn:'brick',elm:'log',lamp:'parlour',saint:'cellar',salt:'parlour',kiln:'brick',rook:'cabin',white:'cellar',crown:'royal',bell:'royal',pine:'log',tarn:'marsh',powder:'brick',drift:'cabin',ash:'brick'}
// Whatever the town is built of, scrubbed and limewashed once, long ago.
const pale=c=>[16,8,0].reduce((n,s,i)=>n|round((c>>s&255)*.45+[214,204,186][i]*.55)<<s,0)
// Keep the individual keeper's colours over the timber of the local quarter.
const stain=(c,t)=>((c&0xfefefe)+(t&0xfefefe))>>1
export function lookOf(l){
 const style=l.style||fittings(founders(l.port)),{wood,rim,id}=style
 const kind=kinds[homes[l.port.id]]||kinds.cabin
 const wall=({dwarf:'stone',gral:'stone',orc:'log',krell:'log'})[id]||kind.wall
 const floor=kind.floor==='chequer'?kind.floor:id==='dwarf'||id==='orc'?'flags':kind.floor
 return {...kind,style,stoneColour:l.rock,wall,floor,beam:wood,sky:stain(wood,kind.sky),cap:kind.cap||rim,
  wain:stain(kind.wain||rim,wood),bar:stain(kind.bar,wood),shelf:stain(kind.shelf,wood),
  boards:kind.boards.map(c=>floor==='boards'?stain(c,rim):c)}
}

// One side of the room, wide across, drawn on its own z=0. Gaps are windows.
const gaps=[[-2.09,-.57],[.57,2.09]]
// The same opening all the way through the stone, lining and glazing.
export function wallSections(w,base,top,open,put){
 if(!open){put(0,base,w,top-base);return}
 put(0,base,w,1.03-base)
 put(0,2.43,w,top-2.43)
 for(const [a,b] of [[-w/2,-1.875],[-.785,.785],[1.875,w/2]])put((a+b)/2,1.03,b-a,1.4)
}
export function facing(m,look,wide,z,ceiling,l,{windows=false,open=false,rng}={}){
 const top=ceiling-.09
 if(look.wall==='log'){
  wallSections(wide,.02,top,open,(x,y,w,h)=>m.panel('lime',look.chalk,x,y,z-.02,w,h,.8))
  const pitch=.262,round_=[[0,-.125],[.045,-.1],[.066,-.05],[.072,0],[.066,.05],[.045,.1],[0,.125]]
  for(let i=0,y=.14;y<top-.1;i++,y+=pitch){
   const cuts=windows&&y>.86&&y<2.62?[-wide/2,...gaps.flat(),wide/2]:[-wide/2,wide/2],c=i%3?look.beam:look.style.rim
   for(let k=0;k<cuts.length;k+=2)if(cuts[k+1]-cuts[k]>.1)moulding(m,'oak',c,[[cuts[k],y,z-.012],[(cuts[k]+cuts[k+1])/2,y+.008*sin(i*3),z-.012],[cuts[k+1],y,z-.012]],[0,0,1],round_,{shade:.92+.1*sin(i*2.3)})
  }
  return true
 }
 if(look.wall==='stone'||look.wall==='brick'){
  wallSections(wide,.02,top,open,(x,y,w,h)=>m.panel(look.wall,look.wall==='brick'?look.brick||0xd9a68c:pale(l.rock),x,y,z-.01,w,h,1.08))
  // A course that stands proud, to put a candle on.
  for(const [p,q] of windows?[[-wide/2,-gaps[1][1]],[gaps[1][1],wide/2]]:[[-wide/2,wide/2]])
   moulding(m,look.wall,look.wall==='brick'?0xc98f74:pale(granite),[[p,.92,z],[q,.92,z]],[0,0,1],[[-.02,-.05],[.05,-.05],[.07,-.02],[.07,.05],[-.02,.05]])
  return true
 }
 return false
}
// Flags, or squares of two colours. Boards are laid by the room itself.
export function ground(b,look,w,d,lit){
 if(look.floor==='boards')return false
 const X=w/2-.34,Z=d/2-.33,chequer=look.floor==='chequer',m=look.stone||(chequer?'oak':'stone')
 const nx=round(2*X/(chequer?.56:.78)),nz=round(2*Z/(chequer?.56:.62)),sx=2*X/nx,sz=2*Z/nz,g=chequer?.003:.009
 for(let j=0;j<nz;j++)for(let i=-1;i<nx;i++){
  const off=chequer?0:(j%2)*.5*sx,x0=max(-X,-X+i*sx+off),x1=min(X,-X+(i+1)*sx+off);if(x1-x0<.08)continue
  const z0=-Z+j*sz,z1=z0+sz,k=sin(i*12.9+j*78.2)*.5+.5,worn=1.04-.22*min(1,abs((x0+x1)/2)/2.6)
  b.face(m,lit(chequer?look.boards[(i+j&1)]:look.boards[k>.55?1:0],(x0+x1)/2,(z0+z1)/2),[x0+g,.012,z1-g],[x1-g,.012,z1-g],[x1-g,.012,z0+g],[x0+g,.012,z0+g],worn*(.88+.16*k))
 }
 return true
}
const ring=(r,y,n=24)=>Array.from({length:n+1},(_,i)=>[r*cos(i/n*tau),y,r*sin(i/n*tau)])
function candles(b,r,y,n,s=1){
 for(let i=0;i<n;i++){const a=(i+.5)/n*tau;b.put('candle',r*cos(a),y,r*sin(a),i,s)}
}
export function hanging(b,look,h,bays){
 if(look.lamp==='chandelier'){
  b.box('plain',iron,0,2.98,0,.026,h-2.98,.026);b.put('chandelier',0,1.96,0,.3,.92);b.effect('glow',0,2.45,0,1.77);return
 }
 if(look.lamp==='lanterns'){
  // Three ship's lamps on their own ropes, none of them level.
  for(const [x,z,y] of [[-bays*.3,.2,2.62],[.1,-.25,2.8],[bays*.32,.3,2.66]]){
   b.cord([[x,h-.06,z],[x,y,z]],.007,0xbfa67c);b.lamp(x,y,z,.95,{a:x,glow:1.75})
  }
  return
 }
 const wheel=look.lamp==='wheel',R=wheel?.72:.62,y=2.38
 if(wheel){
  // A wagon wheel that has done its miles.
  moulding(b,'oak',0x8a6038,ring(R,y),i=>[cos(i/24*tau),0,sin(i/24*tau)],[[-.035,-.03],[.035,-.03],[.035,.035],[-.035,.035]],{ends:false})
  b.tube('brass',iron,ring(R+.04,y),.012,6)
  lathe(b,'oak',0x6d4a2c,0,y-.09,0,[[.0001,0],[.07,.01],[.09,.06],[.09,.13],[.06,.18],[.0001,.19]],14)
  for(let i=0;i<10;i++){const a=i/10*tau;b.tube('oak',0x8a6038,[[.07*cos(a),y,.07*sin(a)],[R*cos(a),y,R*sin(a)]],t=>.022-.005*sin(t*PI),7)}
 }else{
  // An iron crown, beaten out of one bar.
  moulding(b,'brass',wrought,ring(R,y),i=>[cos(i/24*tau),0,sin(i/24*tau)],[[-.006,-.045],[.008,-.045],[.008,.045],[-.006,.045]],{ends:false})
  for(let i=0;i<12;i++){const a=i/12*tau;b.tube('brass',wrought,[[R*cos(a),y+.03,R*sin(a)],[R*1.03*cos(a),y+.1,R*1.03*sin(a)],[R*cos(a),y+.15,R*sin(a)]],t=>.014*(1-t*.8),5)}
  for(const k of [0,1])b.tube('brass',wrought,[[-R*cos(k*PI/2),y-.03,-R*sin(k*PI/2)],[R*cos(k*PI/2),y-.03,R*sin(k*PI/2)]],.012,6)
 }
 for(let i=0;i<4;i++){const a=(i+.5)/4*tau;b.tube('brass',wrought,[[R*cos(a),y+.03,R*sin(a)],[.03*cos(a),2.98,.03*sin(a)]],.007,5)}
 b.tube('brass',wrought,[[0,2.96,0],[0,h-.06,0]],.011,6)
 candles(b,R,y+.03,wheel?6:8,1.05)
 for(let i=0;i<(wheel?6:8);i++){const a=(i+.5)/(wheel?6:8)*tau;b.effect('wick',R*cos(a),y+.03+(has('candle')?high('candle')*1.05:.2),R*sin(a),.035,.075)}
 b.effect('halo',0,y+.22,0,1.95)
}
function framed(m,name,x,y,z,s){
 picture(m,name,x,y,z+.01,s,s)
 for(const [q,r]of[[-s/2,0],[s/2,0],[0,-s/2],[0,s/2]])m.box('oak',walnut,x+q,y+r-(q?s*.53:.02),z+.005,q?.045:s*1.06,q?s*1.06:.045,.035)
}
// The space between the windows, .94 across, on both long walls.
export function between(m,look,f,l,z,seed=0,dark=0){
 // Thick walls drink the light. A lamp on an iron arm either side of the picture.
 if(look.wall==='stone'||look.wall==='brick')for(const k of sides)if(k!==dark){
  const x=k*2.32;m.tube('brass',wrought,[[x,1.9,z-.03],[x,2.06,z+.05],[x,2.1,z+.2],[x,2.06,z+.26]],.011,6);m.lamp(x,2.06,z+.26,.6,{a:k,glow:1.35})
 }
 if(look.art==='charts'){
  if(f>0||seed%2)framed(m,f>0?'chart':'pilot',0,1.72,z,.92)
  else{picture(m,'hanging',0,1.66,z+.02,1.12,1.2);m.tube('oak',honey,[[-.66,2.28,z+.05],[.66,2.28,z+.05]],.02,8);for(const q of sides)lathe(m,'brass',brass,q*.68,2.25,z+.05,[[.0001,0],[.03,.02],[.03,.05],[.0001,.07]],8)}
 }else if(look.art==='paddles'){
  // Two paddles crossed, or a pair of snowshoes that somebody is proud of.
  z+=.08
  if(f>0)for(const k of sides){
   const at=t=>[k*(.38-.76*t),1+1.42*t,z+.02+.02*k]
   m.tube('oak',0xc79a62,[at(.3),at(.98)],.016,8);m.tube('oak',0xc79a62,[[at(.98)[0]-.05,at(.98)[1]-.03,z+.02],[at(.98)[0]+.05,at(.98)[1]+.03,z+.02]],.02,8)
   const d=[k*-.47,.88],n=[.88,k*.47],p=(t,u)=>[at(t)[0]+n[0]*u,at(t)[1]+n[1]*u,z+.03+.02*k],W=[.02,.075,.085,.08,.05,.01]
   for(let i=0;i<5;i++){const t=i/5*.32,q=(i+1)/5*.32;m.face('oak',i>2?l.dye:0xc79a62,p(t,-W[5-i]*0-W[min(5,i+0)]*k),p(t,W[i]*k),p(q,W[i+1]*k),p(q,-W[i+1]*k),1);m.face('oak',i>2?l.dye:0xc79a62,p(t,W[i]*k),p(t,-W[i]*k),p(q,-W[i+1]*k),p(q,W[i+1]*k),1)}
  }
  else for(const k of sides){
   const hoop=Array.from({length:25},(_,i)=>{const a=i/24*tau,y=-cos(a);return [k*.21+.155*sin(a)*(y>0?1:1-.45*y*y),1.78+(y>0?.36:.52)*y,z]})
   m.tube('oak',0xb98a55,hoop,.014,7);m.tube('oak',0xb98a55,[[k*.21,1.28,z],[k*.21,1.12,z]],.016,7)
   for(let i=-5;i<=5;i++){const y=1.76+i*.066,h=.145*Math.sqrt(max(0,1-(i/6.4)**2));m.tube('canvas',0xe6d9b8,[[k*.21-h,y+.03,z],[k*.21+h,y-.03,z]],.0035,4);m.tube('canvas',0xe6d9b8,[[k*.21-h,y-.03,z],[k*.21+h,y+.03,z]],.0035,4)}
   for(const y of [1.6,1.96])m.tube('oak',0xb98a55,[[k*.21-.14,y,z],[k*.21+.14,y,z]],.011,6)
  }
 }else if(look.art==='arms'){
  if(has('shield')){
   m.put('shield',0,1.72-high('shield')*.45,z+.07,0,.9)
   for(const k of sides)m.put('sword',k*.3,1.32,z+.05,0,.9,null,0,k*.5)
  }
 }else if(look.art==='plates'){
  // A rail of blue plates, and one missing.
  for(const [j,y] of [1.24,1.68,2.12].entries()){
   moulding(m,'oak',look.cap||honey,[[-.5,y,z],[.5,y,z]],[0,0,1],[[-.01,-.02],[.1,-.02],[.1,.0],[.115,.02],[.1,.02],[.09,.01],[-.01,.01]])
   for(let i=0;i<4;i++){
    if((i+j*2+(f>0?1:0))%7===5)continue
    const c=m.at(-.36+i*.24,y+.12,z+.045),dish=[[.0001,.0],[.064,.0],[.076,.012],[.1,.02]]
    for(let q=0;q<dish.length-1;q++)for(let a=0;a<16;a++){
     const u=a/16*tau,v=(a+1)/16*tau,[r0,h0]=dish[q],[r1,h1]=dish[q+1]
     c.face('marble',q===1?0x4d74a0:0xf4f1e8,[r0*cos(u),r0*sin(u),h0],[r1*cos(u),r1*sin(u),h1],[r1*cos(v),r1*sin(v),h1],[r0*cos(v),r0*sin(v),h0],1.1)
    }
   }
  }
 }else if(look.art==='herbs'){
  m.tube('oak',honey,[[-.55,2.3,z+.1],[.55,2.3,z+.1]],.018,8)
  for(const k of sides)m.tube('brass',iron,[[k*.5,2.3,z],[k*.5,2.3,z+.1]],.012,6)
  for(let i=0;i<5;i++){const n=['herbs','garlic','onions'][(i+(f>0?1:0))%3];if(has(n)){const x=-.44+i*.22,s=.85;m.cord([[x,2.3,z+.1],[x,2.16,z+.1]],.004);m.put(n,x,2.16-high(n)*s,z+.1,i,s)}}
  framed(m,f>0?'pilot':'chart',0,1.4,z,.62)
 }else if(look.art==='tools'){
  // Moulds and irons on pegs, from when this was the other side of the kiln.
  m.box('oak',0x6d4a30,0,1.96,z+.02,1,.09,.04)
  for(const [i,n] of ['hammer','ladle','hatchet','vice','trowel'].entries())if(has(n)){const s=1;m.tube('brass',iron,[[-.4+i*.2,2,z+.03],[-.4+i*.2,2.02,z+.09]],.008,5);m.put(n,-.4+i*.2,1.98-high(n)*s,z+.08,0,s)}
  framed(m,f>0?'chart':'pilot',0,1.36,z,.56)
 }
}
