import {sides,honey,iron,granite} from './portsMason.js'
import {wrought} from './portsIronwork.js'
import {moulding,lathe} from './timbers.js'
import {has,high} from './props.js'
import {fittings} from './peoples/fittings.js'
import {founders} from '../shared/peoples.js'

const {cos,sin,PI,max,min,round}=Math,tau=PI*2
// The wall lining and the boards underfoot follow the local craft.
const finishes={
 human:['lime',0xa78b63,'boards','wheel','herbs'],
 elf:['lime',0xc3bb8a,'boards','lanterns','herbs'],
 dwarf:['stone',0x706661,'flags','crown','tools'],
 orc:['log',0x805039,'flags','none','arms'],
 vesk:['lime',0xae7945,'boards','lanterns','herbs'],
 gral:['stone',0x566565,'boards','lanterns','paddles'],
 krell:['log',0x887355,'boards','wheel','arms']
}
export function lookOf(l){
 const style=l.style||fittings(founders(l.port)),{wood,rim,id}=style
 const [wall,chalk,floor,lamp,art]=finishes[id]
 return {style,wall,chalk,floor,lamp,art,wain:wood,bar:wood,shelf:wood,cap:rim,
  boards:floor==='flags'?[0x83715f,0x705e53]:[wood,rim],beam:wood,sky:wood}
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
   const cuts=windows&&y>.86&&y<2.62?[-wide/2,...gaps.flat(),wide/2]:[-wide/2,wide/2],c=i%3?look.beam:look.chalk
   for(let k=0;k<cuts.length;k+=2)if(cuts[k+1]-cuts[k]>.1)moulding(m,'oak',c,[[cuts[k],y,z-.012],[(cuts[k]+cuts[k+1])/2,y+.008*sin(i*3),z-.012],[cuts[k+1],y,z-.012]],[0,0,1],round_,{shade:.92+.1*sin(i*2.3)})
  }
  return true
 }
 if(look.wall==='stone'){
  wallSections(wide,.02,top,open,(x,y,w,h)=>m.panel('stone',look.chalk,x,y,z-.01,w,h,.87))
  // A course that stands proud, to put a candle on.
  for(const [p,q] of windows?[[-wide/2,-gaps[1][1]],[gaps[1][1],wide/2]]:[[-wide/2,wide/2]])
   moulding(m,look.wall,granite,[[p,.92,z],[q,.92,z]],[0,0,1],[[-.02,-.05],[.05,-.05],[.07,-.02],[.07,.05],[-.02,.05]])
  return true
 }
 return false
}
// Stagger the joints in a flagstone floor.
export function ground(b,look,w,d,lit){
 if(look.floor==='boards')return false
 const X=w/2-.34,Z=d/2-.33,nx=round(2*X/.78),nz=round(2*Z/.62),sx=2*X/nx,sz=2*Z/nz
 for(let j=0;j<nz;j++)for(let i=-1;i<nx;i++){
  const off=(j%2)*.5*sx,x=max(-X,-X+i*sx+off),u=min(X,-X+(i+1)*sx+off)
  if(u-x<.08)continue
  const z=-Z+j*sz,v=z+sz,k=sin(i*12.9+j*78.2)
  b.face('stone',lit(look.boards[k>.1?1:0],(x+u)/2,(z+v)/2),[x,.012,v],[u-.01,.012,v],[u-.01,.012,z+.01],[x,.012,z+.01],.77+.11*k)
 }
 return true
}
const ring=(r,y,n=24)=>Array.from({length:n+1},(_,i)=>[r*cos(i/n*tau),y,r*sin(i/n*tau)])
function candles(b,r,y,n,s=1){
 for(let i=0;i<n;i++){const a=(i+.5)/n*tau;b.put('candle',r*cos(a),y,r*sin(a),i,s)}
}
export function hanging(b,look,h,bays){
 if(look.lamp==='none')return
 if(look.lamp==='lanterns'){
  for(const f of sides){
   const x=f*bays*.31,z=f*.21,y=2.68+f*.097
   b.cord([[x,h-.06,z],[x,y,z]],.012,0x755238)
   b.lamp(x,y,z,.94,{glow:1.22})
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
// The space between the windows, .94 across, on both long walls.
export function between(m,look,f,l,z){
 if(look.art==='paddles'){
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
 }else if(look.art==='herbs'){
  m.tube('oak',honey,[[-.55,2.3,z+.1],[.55,2.3,z+.1]],.018,8)
  for(const k of sides)m.tube('brass',iron,[[k*.5,2.3,z],[k*.5,2.3,z+.1]],.012,6)
  for(let i=0;i<5;i++){const n=['herbs','garlic','onions'][(i+(f>0?1:0))%3];if(has(n)){const x=-.44+i*.22,s=.85;m.cord([[x,2.3,z+.1],[x,2.16,z+.1]],.004);m.put(n,x,2.16-high(n)*s,z+.1,i,s)}}

 }else if(look.art==='tools'){
  // Moulds and irons on pegs, from when this was the other side of the kiln.
  m.box('oak',0x6d4a30,0,1.96,z+.02,1,.09,.04)
  for(const [i,n] of ['hammer','ladle','hatchet','vice','trowel'].entries())if(has(n)){const s=1;m.tube('brass',iron,[[-.4+i*.2,2,z+.03],[-.4+i*.2,2.02,z+.09]],.008,5);m.put(n,-.4+i*.2,1.98-high(n)*s,z+.08,0,s)}

 }
}
