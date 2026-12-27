import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {boulder,log,dock,crib,campfire,bench,sign,rowboat,tent,cavern,shingles,cabin as house_,peeled,grey,flow} from './backwoods.js'
import {lathe,hash,mix,band} from './timbers.js'
import {plate} from './masonry.js'
import {makeFolk} from './folk.js'
import {glowball} from './beacons.js'
import {has,single} from './props.js'
import {silenced} from '../shared/manitou.js'
import {chimneys,stair,deck,walk,doctor,box,skiff,holes,top,lung,tide,pit,pump,shed,cabin,house,frame} from '../shared/sitesManitou.js'

// The Manitou Islands. What was left standing, and what comes up out of the rock.
const {sin,cos,PI,abs,min,max,round,floor,sqrt,hypot,atan2,ceil}=Math
const soft=(v,a,b)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export const char=[0x2c2724,0x38312b,0x463c32,0x241f1c],ash=[0x3c3834,0x2f2c29,0x4c4742]
const book=g=>g.w?.province?.sites,open=(g,k)=>!!book(g)?.open[k]

// Field stone round a square flue, open where there was once a fire on every floor.
function chimney(b,x,z,h,{w=2.5,d=1.7,hearths=[.1],broken=0,seed=1,soot=true}={}){
 const m=b.at(x,0,z)
 m.box('rock',0x7a7267,0,-1.4,0,w*.9,h+1.2,d*.84,.8)
 let y=-.5,j=0
 while(y<h-.1){
  const k=1-.2*soft(y,h*.35,h*.9),H=.46+.1*hash(j,seed),W=w*k,D=d*k,black=soot&&y>1&&hash(j,seed+5)<.3
  const ring=[];for(let i=0;i<4;i++)ring.push([-W/2+(i+.5)*W/4+(j%2?.12:-.1),D/2-.12,W/4,.42]);for(let i=0;i<4;i++)ring.push([-W/2+(i+.5)*W/4+(j%2?-.1:.12),-D/2+.12,W/3.5,.42]);for(const f of [-1,1])for(const u of [-.22,.24])ring.push([f*(W/2-.13),u*D*1.5,.44,D/2.2])
  for(const [i,[u,v,a,c]] of ring.entries()){
   if(v>0&&abs(u)<.72&&hearths.some(o=>y+H>o&&y<o+1.12)&&i<4)continue
   if(broken&&y>h-broken&&hash(i+j*7,seed)<(y-h+broken)/broken*.9)continue
   boulder(m,u*.98,y+H/2,v*.95,a*1.3,H*1.3,c*1.06,{seed:i+j*5+seed,fine:2,planes:8,moss:y<.3?.3:0,a:(hash(i,j+seed)-.5)*.3,tint:black?0x5a534c:[0xb0a798,0x9d9486,0xbab09e,0x8d8478][(i*3+j+seed)%4],unit:2.4})
  }
  y+=H;j++
 }
 for(const o of hearths){
  // A black mouth with a stone over it and a hearth in front.
  m.box('plain',0x0d0b0a,0,o,d*.29,1.34,1.05,.1);m.box('rock',0xa39a8c,0,o+1.0,d/2-.16,1.9,.3,.5);m.box('rock',0x8d8478,0,o-.14,d/2+.1,1.9,.16,.75)
  for(const f of [-1,1])m.tube('plain',iron,[[f*.34,o+.02,d/2-.1],[f*.34,o+.4,d/2-.08],[f*.34,o+.46,d/2-.03]],.018,5)
  for(let i=0;i<4;i++)log(m,[-.4+.2*hash(i,seed),o+.08+.07*i,d*.38],[.42-.2*hash(i,seed+2),o+.1+.05*i,d*.42],.05,{tint:char[i%4],end:0x211c19,sides:6})
 }
 if(!broken)m.box('rock',0x8d8478,0,h-.1,0,w*.92,.18,d*.96)
}
// Hollow iron at both ends, and the springs still in it.
function ironbed(b,x,y,z,a,{pitch=0,roll=0,tint=0x4f3a30}={}){
 const o=new Mason(),pts=(l)=>l
 for(const [f,h] of [[-1,1.15],[1,.78]]){o.tube('plain',tint,pts([[-.55,0,f*.98],[-.55,h-.12,f*.98],[-.42,h,f*.98],[.42,h,f*.98],[.55,h-.12,f*.98],[.55,0,f*.98]]),.026,6);for(let i=0;i<5;i++)o.tube('plain',tint,[[-.36+i*.18,.36,f*.98],[-.36+i*.18,h,f*.98]],.011,4)}
 for(const f of [-1,1])o.box('plain',tint,f*.5,.34,0,.04,.05,1.96);for(let i=0;i<9;i++)o.box('plain',tint,0,.37,-.86+i*.215,1.0,.012,.02);for(let i=0;i<5;i++)o.box('plain',tint,-.4+i*.2,.375,0,.018,.012,1.9)
 return {mason:o,at:[x,y,z,a,pitch,roll]}
}
function set(kit,{mason,at:[x,y,z,a,pitch,roll]}){const o=mason.finish(kit.palette);o.position.set(x,y,z);o.rotation.set(pitch,a,roll,'YXZ');kit.root.add(o);return o}
// A kitchen chair. There were a great many of these.
function chair(b,x,y,z,a=0,{s=1,pitch=0,roll=0,tint=0x7a5236,broken=0}={}){
 // Lying down, it is turned about its own feet.
 const c=cos(pitch),k=sin(pitch),u=cos(roll),v=sin(roll),R=([p,q,r])=>{const [X,Y]=[p*u-q*v,p*v+q*u];return [X*s,(Y*c-r*k)*s,(Y*k+r*c)*s]},m=b.at(x,y,z,a),bar=(p,q,w,d=w)=>m.beam('oak',tint,R(p),R(q),w*s,d*s)
 for(const f of [-1,1]){bar([f*.19,0,-.2],[f*.18,.45,-.18],.036);if(!(broken&&f>0))bar([f*.2,0,.2],[f*.18,.45,.18],.036);bar([f*.18,.45,-.18],[f*.2,.94,-.25],.034);bar([f*.19,.2,-.19],[f*.19,.2,.19],.02)}
 for(let i=0;i<5;i++)bar([-.16+i*.08,.462,-.2],[-.16+i*.08,.462,.21],.076,.026);for(const h of [.62,.76,.9])bar([-.19,h,-.2-.05*(h-.45)*2],[.19,h,-.2-.05*(h-.45)*2],.018,.075)
}
// A big brass ear, for pointing at things.
function horn(b,x,y,z,a){
 const m=b.at(x,y,z,a);for(let i=0;i<3;i++){const t=i*tau/3+.4;log(m,[.5*sin(t),0,.5*cos(t)],[.05*sin(t),1.14,.05*cos(t)],.028,{tint:0x6b4d33,sides:6})}
 m.round('brass',brass,0,1.1,0,.07,.14,.07,10)
 // One spun sheet of brass, bright within and dull without, and a wire rolled into the lip.
 const n=30,r=t=>.045+.44*t**2.6,dr=t=>1.144*t**1.6,at=(t,a,side,e=0)=>{const R=r(t)+e,c=cos(a),s=sin(a),k=hypot(1.75,dr(t));return [[R*c,1.28+.12*t+R*s,-.62+1.75*t],[side*c*1.75/k,side*s*1.75/k,-side*dr(t)/k],0,0]}
 for(let i=0;i<10;i++)for(const side of [1,-1])band(m,'brass',n,(k,e)=>[...at((i+e)/10,k*tau/n,side),side>0?0x9a7236:brass,side>0?.92:1])
 for(let i=0;i<5;i++)band(m,'brass',n,(k,e)=>{const a=k*tau/n,u=(i+e)*tau/5,R=.485+.014*cos(u);return [[R*cos(a),1.4+R*sin(a),1.13+.014*sin(u)],[cos(u)*cos(a),cos(u)*sin(a),sin(u)],0,0,brass,1]})
}
// The hotel as it was. Nothing holds it up, and it is only ever there from far away.
function phantom(kit){
 const pos=[],col=[],idx=[],C=new T.Color()
 const quad=(c,k,...p)=>{const n=pos.length/3;C.set(c);for(const v of p){pos.push(...v);col.push(C.r*k,C.g*k,C.b*k)}idx.push(n,n+1,n+2,n,n+2,n+3)}
 const slab=(c,x,y,z,w,h,d,k=1)=>{const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h;quad(c,k,[l,y,f],[r,y,f],[r,t,f],[l,t,f]);quad(c,k*.8,[r,y,b],[l,y,b],[l,t,b],[r,t,b]);quad(c,k*.7,[r,y,f],[r,y,b],[r,t,b],[r,t,f]);quad(c,k*.7,[l,y,b],[l,y,f],[l,t,f],[l,t,b]);quad(c,k*1.2,[l,t,f],[r,t,f],[r,t,b],[l,t,b])}
 const wall=0x26313f,roof=0x151b26,lit=0xffb050,trim=0x4a5a6b
 slab(wall,0,0,-14,34,10.2,12.6);slab(trim,0,3.3,-14,34.4,.18,13);slab(trim,0,6.7,-14,34.4,.18,13);slab(trim,0,10.1,-14,35.4,.3,14)
 // The roof, with a turret in the middle of it.
 quad(roof,1.3,[-17.8,10.3,-7.1],[17.8,10.3,-7.1],[14.4,14.2,-14],[-14.4,14.2,-14]);quad(roof,1,[17.8,10.3,-20.9],[-17.8,10.3,-20.9],[-14.4,14.2,-14],[14.4,14.2,-14]);for(const f of [-1,1])quad(roof,1.1,...(f>0?[[17.8,10.3,-7.1],[17.8,10.3,-20.9],[14.4,14.2,-14],[14.4,14.2,-14]]:[[-17.8,10.3,-20.9],[-17.8,10.3,-7.1],[-14.4,14.2,-14],[-14.4,14.2,-14]]))
 slab(wall,0,10.2,-9.4,5.4,6.2,5.4);for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]].map((p,i,l)=>[p,l[(i+1)%4]]))quad(roof,1.5,[a[0]*3.1,16.4,-9.4+a[1]*3.1],[b[0]*3.1,16.4,-9.4+b[1]*3.1],[0,21,-9.4],[0,21,-9.4])
 const pane=(x,y,z,w,h,k,back)=>quad(lit,k,...(back?[[x+w/2,y,z],[x-w/2,y,z],[x-w/2,y+h,z],[x+w/2,y+h,z]]:[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]]))
 for(let j=0;j<3;j++)for(let i=0;i<13;i++){const x=-15.6+i*2.6,dark=hash(i,j+3)<.16;if(j||i!==6)pane(x,.9+j*3.4,-7.62,1.15,1.7,dark?.12:2.4+1.8*hash(i,j));pane(x,.9+j*3.4,-20.38,1.15,1.7,hash(i,j+9)<.4?.1:1.6,true)}
 for(const f of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<4;i++){const z=-18.4+i*2.9,y=.9+j*3.4,x=f*17.08,k=hash(i*f,j)<.3?.12:1.7;quad(lit,k,...(f>0?[[x,y,z+.55],[x,y,z-.55],[x,y+1.7,z-.55],[x,y+1.7,z+.55]]:[[x,y,z-.55],[x,y,z+.55],[x,y+1.7,z+.55],[x,y+1.7,z-.55]]))}
 pane(0,.1,-7.6,2.2,2.7,3);pane(-1.4,12.2,-6.68,1.1,2.4,2.6);pane(1.4,12.2,-6.68,1.1,2.4,2.6)
 // A veranda all along the front.
 slab(trim,0,3.1,-5.6,35,.2,4);for(let i=0;i<13;i++)slab(trim,-17+i*2.83,0,-3.8,.2,3.1,.2,1.4);for(let i=0;i<12;i++)slab(lit,-15.6+i*2.83,2.45,-3.9,.26,.34,.26,3.4)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
 const m=new T.MeshBasicMaterial({name:'What was there',vertexColors:true,transparent:true,opacity:0,depthWrite:true}),o=new T.Mesh(g,m);o.visible=false;o.renderOrder=3;o.userData.moves=true;o.release=()=>{g.dispose();m.dispose()};kit.root.add(o);return o
}

export function* grand(kit){
 const {b,ground:G,lights,part,root,site}=kit
 // --- what is left of forty beds
 for(let i=0;i<46;i++){const u=hash(i,1),f=i%2?1:-1,x=i<34?-17+34*u:(i%2?17:-17)+(hash(i,4)-.5)*.5,z=i<34?(f>0?-7.7:-20.5)+(hash(i,3)-.5)*.5:-20+12*u,w=.7+.6*hash(i,2);if(f>0&&i<34&&abs(x)<2.4)continue;boulder(b,x,G(x,z)+.12,z,w,w*.8,w*.9,{seed:i,fine:2,planes:10,a:i,moss:.35,tint:[0xb0a798,0x9d9486,0x8d8478][i%3]})}
 // Cinders, and what fell on them.
 for(let i=0;i<34;i++){const x=-4.6+21*hash(i,1),z=-19.6+11.4*hash(i,2),w=1.2+2.6*hash(i,3);boulder(b,x,G(x,z)-.03,z,w,.26+.16*hash(i,4),w*.8,{seed:i,fine:3,planes:20,a:i*2,moss:0,tint:ash[i%3],unit:1.6})}
 for(let i=0;i<150;i++){const x=-5+21.6*hash(i,5),z=-20+12*hash(i,6),L=.3+1.3*hash(i,7)**2;b.at(x,G(x,z)+.02,z,hash(i,8)*tau).box('oak',char[i%4],0,.03*hash(i,9),0,.05+.14*hash(i,3),.03+.04*hash(i,4),L,.8)}
 for(let i=0;i<60;i++){const x=-4+20*hash(i,11),z=-20+12*hash(i,12),w=.12+.3*hash(i,13);boulder(b,x,G(x,z)+w*.2,z,w,w*.7,w,{seed:i,fine:1,moss:0,a:i,tint:[0x8d8478,0x5a534c,0x7a4a3a][i%3],unit:1.4})}
 for(const [i,c] of chimneys.entries())chimney(b,c.x,c.z,c.h,{seed:i*11+2,hearths:c.h>8?[.12,3.72]:[.12],broken:[0,1.9,0][i]})
 yield
 // The one floor that did not go, burned along its edge.
 for(let i=0;i<52;i++){const z=-20.1+i*.238,L=9.4+2.2*hash(i,2)-(z<-15?1.4:0),x0=-17+.05*hash(i,1),cut=6;for(let k=0;k<cut;k++){const a=k/cut,c=(k+1)/cut,burn=soft(a,.42,.95);if(burn>.8&&hash(i,k)<.4)break;b.box('oak',burn>.55?char[(i+k)%4]:burn>.2?0x5a4a3c:[0x8a7a66,0x7d6e5b,0x93836e][(i*3+k)%3],x0+L*(a+c)/2,.29,z,L/cut+.01,.06,.225,.75)}}
 for(const x of [-16,-12.6,-9.2])b.beam('oak',0x3a322a,[x,.2,-20.2],[x,.2,-7.9],.16,.18)
 for(let i=0;i<9;i++)b.box('oak',grey[i%4],-11.6,.25-.036*i,-7.9+i*.27,10.8,.06,.25,.75)
 // A corner of the wall, with the paper still on it, and a picture hanging straight.
 {const paper=(x,z,a,L)=>{const m=b.at(x,.32,z,a),n=round(L/.26);for(let i=0;i<n;i++){const u=(i+.5)*L/n,h=3.25*(1-soft(i/n,.45,1.02))*(.86+.2*hash(i,L))+.25,win=u>1.5&&u<2.7;const strip=(y0,y1)=>{if(y1-y0<.05)return;const k=y0<1?0x4a3a2c:i%2?0x76866a:0x6b7a60;m.box('oak',char[i%4],u,y0,0,L/n-.01,y1-y0,.1);m.panel(y0<1?'oak':'plain',k,u,y0,.056,L/n,y1-y0-.06*hash(i,3));if(y1>2.2)m.box('oak',char[1],u,y1-.12,0,L/n+.01,.16*hash(i,4)+.06,.12)};strip(0,min(h,1));if(win){strip(2.35,h)}else strip(1,h)}
   m.box('oak',0x4a3a2c,2.1,.96,.02,1.3,.08,.2);m.box('oak',0x4a3a2c,2.1,2.32,.02,1.3,.08,.18);for(const u of [1.48,2.72])m.box('oak',0x4a3a2c,u,1,.02,.08,1.36,.18);m.box('oak',0x4a3a2c,2.1,1,.02,.04,1.34,.05);m.box('oak',0x4a3a2c,2.1,1.66,.02,1.2,.04,.05);m.box('oak',0x3f3024,L/2,.98,.075,L*.92,.06,.05)}
  paper(-17.1,-20.35,-PI/2+PI,7);paper(-17,-20.42,0,5.6)
  for(const [x,z] of [[-17.05,-20.4],[-17.05,-13.6],[-11.4,-20.4]])b.beam('oak',char[0],[x,-.4,z],[x+.05,3.4+hash(x,z),z],.2,.2)
  b.put('frame',-13.0,1.98,-20.32,0,1.2)}
 set(kit,ironbed(b,-14.6,.33,-17.9,.08));set(kit,ironbed(b,-9.3,.33,-18.2,-.35));set(kit,ironbed(b,-7,.2,-9.4,1.2,{roll:.2,pitch:-.12}));set(kit,ironbed(b,12.6,3.62,-13.2,.7,{pitch:.34,roll:-.12}));set(kit,ironbed(b,2.4,.06,-18.8,2.1,{pitch:-.08}))
 b.put('commode',-16.3,.33,-15,PI/2,1);b.put('candelabra',-16.3,1.5,-15,0,1);chair(b,-12.2,.33,-13.2,2.6);b.put('sidetable',-13.4,.33,-12.6,.3,1);b.put('tomes',-13.4,1.0,-12.6,.4,1);b.put('pitcher',-16.2,1.5,-14.6,1,1);b.put('chandelier',-9.6,.36,-13.2,.4,1.1,null,.5,.3);b.put('clock',-16.55,.33,-11.4,PI/2,1)
 yield
 // The bath came down through two floors and landed on its feet. It rains in it.
 {const m=b.at(-4.4,0,-12.2,.5);for(let i=0;i<4;i++)m.round('brass',brass,(i%2?1:-1)*.24,.02,(i>1?1:-1)*.56,.05,.14,.07,8);const n=22,P=(t,r,y)=>{const c=cos(t),s=sin(t),e=1+.12*max(0,-c);return [.4*r*s,y+.09*max(0,c)*r*(y>.4),.82*r*c*e]};for(let i=0;i<n;i++){const a=i*tau/n,c=(i+1)*tau/n;for(const [r0,y0,r1,y1] of [[.72,.14,.96,.4],[.96,.4,1.02,.62]]){m.face('stone',0xe8e2d4,P(a,r0,y0),P(c,r0,y0),P(c,r1,y1),P(a,r1,y1));m.face('stone',0xd8d2c4,P(c,r0*.93,y0+.03),P(a,r0*.93,y0+.03),P(a,r1*.93,y1),P(c,r1*.93,y1),.8)}m.face('stone',0xf0eadc,P(a,.95,.62),P(a,1.07,.63),P(c,1.07,.63),P(c,.95,.62));m.face('stone',0xcfc8b8,P(a,.72,.14),P(c,.72,.14),[0,.14,0],undefined,.6);m.face('pane',0x4a5f5c,P(c,.9,.42),P(a,.9,.42),[0,.42,0])}m.put('gull',.05,.62,.8,2.6,.8)}
 // The stair, and the door at the top of it, which is perfect.
 {const {x,z,w,d,top:H}=stair,n=15,m=b.at(x,0,z);for(let i=0;i<n;i++){const y=H*(i+1)/n,q=d/2-(i+.5)*d/n;m.box('oak',i<3?char[1]:[0x6b5a48,0x5d4e3e,0x75634f][i%3],0,y-.06,q,w,.06,d/n+.05,.8);m.box('oak',0x4a3d30,0,y-H/n,q+d/n/2-.01,w-.1,H/n-.04,.03,.7)}
  for(const f of [-1,1]){m.beam('oak',0x4a3d30,[f*(w/2-.02),-.1,d/2],[f*(w/2-.02),H-.16,-d/2],.09,.34);log(m,[f*(w/2-.05),-.6,-d/2+.2],[f*(w/2-.05),H-.2,-d/2+.2],.09,{tint:char[1]});log(m,[f*1.1,-.6,-d/2-1.8],[f*1.1,H-.12,-d/2-1.8],.09,{tint:char[2]})}
  m.beam('oak',0x4a3d30,[-w/2+.02,-.4,-d/2+.2],[w/2-.02,H-.6,-d/2+.2],.07,.1)
  for(let i=0;i<n;i+=2){const y=H*(i+1)/n,q=d/2-(i+.5)*d/n;m.box('oak',0x5a4a3b,w/2-.05,y,q,.045,.86,.045)}m.beam('oak',0x6b4a32,[w/2-.05,.98,d/2-.1],[w/2-.05,H+.95,-d/2+.1],.07,.06);m.box('oak',0x6b4a32,w/2-.05,.1,d/2-.05,.13,1.15,.13);m.round('brass',gilt,w/2-.05,1.25,d/2-.05,.07,.1,.05,10)
  for(let i=0;i<8;i++)m.box('oak',[0x6b5a48,0x5d4e3e][i%2],-1.14+i*.325,H-.06,-d/2-1,.31,.06,2.1,.8);m.box('oak',0x4a3d30,0,H-.24,-d/2-.02,2.6,.18,.1);m.box('oak',0x4a3d30,0,H-.24,-d/2-1.98,2.6,.18,.1)
  const q=m.at(0,H,-d/2-1.95);for(const f of [-1,1])q.box('oak',0xe9e2d0,f*.62,0,0,.16,2.4,.22);q.box('oak',0xe9e2d0,0,2.4,0,1.5,.2,.26);q.box('oak',0xf0ead9,0,2.6,0,1.62,.06,.32)
  q.box('oak',0x2f5a4a,0,.01,0,1.08,2.38,.07);for(const [u,v,W,Hh] of [[-.25,.2,.38,.8],[.25,.2,.38,.8],[-.25,1.16,.38,1.0],[.25,1.16,.38,1.0]])for(const f of [-1,1]){const e=q.at(u,v,0,f>0?0:PI);e.box('oak',0x274d3f,0,0,.036,W,Hh,.012);e.box('oak',0x376a57,0,.05,.045,W-.1,Hh-.1,.016)}
  for(const f of [-1,1])q.at(0,0,0,f>0?0:PI).at(.42*f,1.08,.05).round('brass',gilt,0,0,.03,.034,.07,.03,10);q.box('oak',0x7a2f28,0,-.0,1.0,.9,.02,.55)
  // One, and two, in brass.
  q.box('brass',gilt,-.09,1.78,.045,.028,.17,.014);const two=[[-.045,.13],[-.02,.165],[.03,.165],[.05,.13],[.04,.09],[-.05,.0],[.06,.0]].map(([u,v])=>[.09+u,1.78+v+.005,.052]);q.tube('brass',gilt,two,.013,5)
  b.lamp(x+.95,H+2.55,z-d/2-1.8,.62,{glow:2});lights.push({x:x+.6,y:H+2.2,z:z-d/2-1.1,power:9})}
 yield
 // The desk. Eleven keys, and a hook.
 {const m=b.at(-1.7,0,-9.6);m.box('oak',char[1],0,0,0,2.6,1.02,.62,.8);m.box('oak',0x5a4736,0,1.02,.04,2.76,.07,.8);for(let i=0;i<5;i++)m.box('oak',0x3f352c,-1.04+i*.52,.12,.32,.44,.78,.02);m.put('bell',.3,1.09,.12,0,.62);m.put('tomes',-.7,1.09,.02,.2,1);m.put('candlestick',.95,1.09,-.05,0,1)
  const k=b.at(-1.7,0,-12.2);for(const f of [-1,1])log(k,[f*1.05,-.4,0],[f*1.05,2.2+.3*f,0],.07,{tint:char[0]});k.box('oak',0x4a3a2d,0,1.0,0,2.1,.95,.06);for(let i=0;i<12;i++){const x=-.8+(i%6)*.32,y=1.72-floor(i/6)*.42;k.round('brass',brass,x,y,.05,.014,.03,.014,6);if(i<11){k.box('brass',gilt,x,y-.17,.05,.014,.15,.01);k.round('brass',gilt,x,y-.2,.05,.03,.012,.03,8)}}}
 for(const [i,p,q,r] of [[0,[-6,.1,-8.6],[4,2.8,-14.4],.15],[1,[8.6,0,-9],[16.6,.5,-17],.17],[2,[2.6,0,-20],[11.6,4.8,-15.4],.14],[3,[15.6,0,-9.4],[13.2,6,-13.9],.13],[4,[-5,0,-19.6],[-1.6,3.9,-17],.13],[5,[6.8,.1,-19.4],[16.4,.3,-19.8],.15],[6,[9.6,0,-10.8],[10.8,.2,-18.6],.12],[7,[-3.6,.1,-14.8],[3.4,.2,-12.6],.13]])log(b,p,q,r,{tint:char[i%4],end:0x1c1714})
 for(const [i,[x,z,h]] of [[17,-8,2.2],[17,-20.4,3.1],[3,-20.4,1.6],[9.2,-20.4,2.4],[9,-7.6,1.4],[-5.8,-20.4,2.7],[14,-7.6,2]].entries())b.tube('oak',char[i%4],[[x,-.6,z],[x+.04,h*.6,z],[x+.08,h,z]],t=>t<.7?.14:.14-.1*(t-.7)/.3,6)
 yield
 // --- down to the water
 for(const k of walk){const L=k.z1-k.z0,n=round(L/.21);for(let i=0;i<n;i++){const z=k.z0+(i+.5)*L/n,y=k.y0+(k.y1-k.y0)*(i+.5)/n;if(hash(i,k.z0)<.03)continue;b.at(0,0,z,(hash(i,2)-.5)*.02).box('oak',grey[floor(hash(i,k.z0+2)*4)],(hash(i,4)-.5)*.08,y-.05,0,2.55+.12*hash(i,6),.05,L/n-.014,.74)}
  for(const f of [-1,1]){b.beam('oak',0x6b6256,[f*1.05,k.y0-.14,k.z0],[f*1.05,k.y1-.14,k.z1],.12,.16);for(let z=k.z0+1;z<k.z1;z+=3.2){const y=k.y0+(k.y1-k.y0)*(z-k.z0)/L,g=G(f*1.2,z);log(b,[f*1.24,min(g,y)-.5,z],[f*1.24,y+(hash(z,f)<.22?.12:.92),z],.07,{tint:grey[floor(hash(z,f+3)*4)],sides:7})}}}
 for(const f of [-1,1])for(const [z0,z1] of [[-3.4,12.6],[19,41]])for(let z=z0;z<z1-3;z+=3.2){const y=t=>{const k=t<walk[0].z1?walk[0]:walk[1];return k.y0+(k.y1-k.y0)*(t-k.z0)/(k.z1-k.z0)+.86};if(hash(z,f+9)<.24)continue;b.cord([0,.25,.5,.75,1].map(t=>[f*1.24,y(z+3.2*t)-.2*4*t*(1-t),z+3.2*t]),.018,0xa08a64,5)}
 for(const f of [-1,1]){log(b,[f*2.1,-3.4,50.4],[f*2.05,3.3,50.4],.15,{tint:char[2]});b.lamp(f*2.05,3.2,50.62,.7,{glow:0})}log(b,[-2.6,3.3,50.4],[2.6,3.42,50.4],.13,{tint:char[1]})
 sign(kit,'THE GRAND MANITOU',{x:0,y:4.12,z:50.4,w:5.6,h:.95,size:.6,ink:'#d9b56a',wood:['#3a2f28','#1f1815']});sign(kit,'HOT BATHS  ·  DANCING NIGHTLY',{x:-.1,y:3.02,z:50.42,a:.02,w:3.9,h:.38,size:.62,wood:['#4a3b30','#2a211b']})
 yield
 // The dancing floor, with half a roof.
 {const {x:X,z:Z,r:R,y:Y}=deck
  for(let i=0;i<72;i++){const u=-R+(i+.5)*2*R/72,L=sqrt(max(0,(R-.02)**2-u*u));if(L<.3)continue;let z=-L;for(let k=0;z<L;k++){const e=min(L,z+2+1.8*hash(i,k)),burn=u<-2&&hypot(u+6,(z+e)/2-3)<4.4;b.box('oak',burn?char[(i+k)%4]:[0xa08a6c,0x94805f,0xab9576,0x8a765a][(i*3+k)%4],X+u,Y-.05,Z+(z+e)/2,2*R/72-.008,.05,e-z-.012,.8);z=e}}
  for(let i=0;i<20;i++){const a=i*tau/20,x=X+(R-.5)*sin(a),z=Z+(R-.5)*cos(a);log(b,[x,G(x,z)-.6,z],[x,Y-.08,z],.15,{tint:grey[i%4],sides:7})}for(const r of [4,7.4])for(let i=0;i<10;i++){const a=(i+.3)*tau/10,x=X+r*sin(a),z=Z+r*cos(a);log(b,[x,G(x,z)-.6,z],[x,Y-.08,z],.14,{tint:grey[i%4],sides:6})}
  for(let i=0;i<40;i++){const a=i*tau/40,c=(i+1)*tau/40,P=(t,y,r=R-.03)=>[X+r*sin(t),y,Z+r*cos(t)];b.beam('oak',0x6b5a48,P(a,Y-.2),P(c,Y-.2),.12,.3);const gap=abs(atan2(sin(a+tau/80-PI),cos(a+tau/80-PI)))<.19;if(gap)continue;const burnt=sin(a)<-.45&&hash(i,3)<.45;if(burnt)continue;b.beam('oak',0xe2dac6,P(a,Y+.92,R-.1),P(c,Y+.92,R-.1),.09,.07);b.beam('oak',0xcfc6b0,P(a,Y+.16,R-.1),P(c,Y+.16,R-.1),.06,.05);for(const t of [0,.33,.66]){const q=P(a+(c-a)*t,Y+.16,R-.1);b.box('oak',0xd9d0bb,q[0],q[1],q[2],.04,.76,.04)}}
  const H=4.1,cols=12;for(let i=0;i<cols;i++){const a=(i+.5)*tau/cols,x=X+(R-.7)*sin(a),z=Z+(R-.7)*cos(a),gone=sin(a)<-.3,h=gone?1.4+2.2*hash(i,4):H;b.round('oak',gone?char[i%4]:0xe2dac6,x,Y,z,.13,h,.11,10);if(!gone){b.round('oak',0xcfc6b0,x,Y,z,.2,.24,.18,10);b.round('oak',0xcfc6b0,x,Y+h-.2,z,.12,.2,.2,10)}
   // Rafters to a ring at the top. The west side is only rafters.
   const e=(i+1.5)*tau/cols,A=[X+R*sin(a),Y+H+.05,Z+R*cos(a)],T_=[X+1.1*sin(a),Y+7.3,Z+1.1*cos(a)],B=[X+R*sin(e),Y+H+.05,Z+R*cos(e)],U=[X+1.1*sin(e),Y+7.3,Z+1.1*cos(e)],bare=sin((a+e)/2)<-.12
   if(!(gone&&hash(i,8)<.5))b.beam('oak',gone?char[1]:0x7a6650,A,T_,.12,.16);if(!gone)b.beam('oak',0xcfc6b0,A,B,.12,.22)
   if(!bare){shingles(b,A,B,T_,U,{seed:i+3,rows:15,colours:[0x5f6b62,0x6b776d,0x55615a,0x748074]});b.face('oak',0x6e5b45,B,A,T_,U,.62)}}
  lathe(b,'oak',0xd9d0bb,X,Y+7.2,Z,[[1.3,0],[1.3,.25],[.8,.5],[.5,1.2],[.1,1.5],[.05,2.3],[.001,2.35]],12)
  // The band had the far end, in a shell.
  const s=b.at(X,Y,Z+8.2);s.box('oak',0x7a6650,0,0,0,5.4,.34,2.6,.8);for(let i=0;i<9;i++){const t=(i-4)/4,x=2.6*sin(t*1.45),z=1.5-2.6*(1-cos(t*1.45)),h=3.1-.5*abs(t);s.at(x,.3,z,t*1.2).box('oak',i%2?0xe9dfc8:0x9c4a3c,0,0,0,.8,h,.05)}
  // And behind them, the organ.
  const o=b.at(X,Y+.34,Z+7.7);o.box('oak',0x4a2f22,0,0,0,2.9,.95,1.1,.8);o.box('oak',gilt,0,.95,0,3.0,.06,1.2);for(let i=0;i<15;i++){const u=(i-7)/7,h=.7+1.0*(1-abs(u))**1.2;o.round('brass',[brass,0xb98d3a][i%2],u*1.28,1.0,-.15+.1*(i%2),.07,h,.07,9);o.box('plain',0x1a1512,u*1.28,1.14,-.08+.1*(i%2),.05,.05,.01)}for(const f of [-1,1])o.box('oak',0x4a2f22,f*1.42,.95,-.1,.1,1.25,.5)
  const h=b.at(X,Y,Z+5.9);h.box('oak',0x3a2f26,0,.0,0,1.3,.035,1.1,.7);h.box('plain',iron,0,.035,.3,.26,.02,.05);h.tube('plain',iron,Array.from({length:9},(_,i)=>[.09*cos(i*tau/8),.06,.3+.09*sin(i*tau/8)]),.012,4)
  for(const [i,a] of [.7,1.25,2.2,3.7,4.2].entries()){const q=b.at(X+8.4*sin(a),Y,Z+8.4*cos(a),a+PI);if(i===3)chair(q,.3,.2,.4,1,{pitch:1.45,tint:0xb9a98c});else chair(q,0,0,0,.2*i,{tint:0xb9a98c})}}
 yield
 // --- the doctor's camp
 const D=doctor,cy=D.y,m=b.at(D.x,cy,D.z)
 m.put('crate',-.1,0,-.66,PI/2+.15,1.05);m.put('table',2.6,0,-1.3,.2,1);for(const [n,x,z,a,s] of [['tomes',2.2,-1.35,.3,1],['tomes',2.75,-1.1,1.2,.9],['scrolls',3.1,-1.4,.6,1],['lantern',2.0,-1.0,0,.8],['jar',2.55,-1.55,0,.9],['mug',2.35,-.98,1,1]])m.put(n,x,.5,z,a,s)
 horn(b,-18.2,cy,22.4,atan2(217+18.2,145-22.4));tent(b.at(-27.6,cy,17.6,1.1),{dye:0xc9bb98});m.put('chest',-3.4,0,.6,1.9,.9);m.put('bedroll',-4.3,.05,-2.4,.4,1);m.put('backpack',-3.1,0,-1.4,2,1)
 campfire(b,D.x+1.4,cy,D.z+2.4,.8,{smoke:.3});b.put('pot',D.x+1.4,cy+.42,D.z+2.4,1,.6);lights.push({x:D.x+1.4,y:cy+1.1,z:D.z+2.4,power:16,colour:0xff9448})
 {const q=b.at(-29.6,cy,23.2,-.5);for(const f of [-1,1])for(const e of [-1,1])log(q,[f*1.15,-.1,e*1.3],[-f*.1,1.7,e*1.3],.035,{tint:char[0],sides:6});log(q,[0,1.62,-1.4],[0,1.5,1.5],.035,{tint:char[1],sides:6});for(let i=0;i<7;i++){const t=hash(i,3),z=-1.2+i*.4;q.face('canvas',char[i%2?0:3],[.1,1.6,z],[.1,1.6,z+.36],[.35+.5*t,1.2-.9*t,z+.3*hash(i,5)]);q.face('canvas',char[1],[.1,1.6,z+.36],[.1,1.6,z],[.35+.5*t,1.2-.9*t,z+.3*hash(i,5)])}}
 // Four chairs. A rake, which nobody brought.
 for(const [x,z,a,p,r] of [[-1.7,1.9,.4,1.5,0],[-2.5,2.5,2.1,0,1.5],[-1.9,3.1,3.6,-1.5,0],[-2.9,3.4,5,0,-1.5]])chair(m,x,.2,z,a,{pitch:p,roll:r,broken:1})
 {const q=m.at(1.0,.03,.9,.8);log(q,[0,.02,-.9],[0,.05,.8],.018,{tint:0xb08a5c,sides:6});q.box('oak',0x8a6a45,0,.0,.82,.55,.05,.05);for(let i=0;i<9;i++)q.box('plain',0x4a4642,-.24+i*.06,.05,.82,.01,.1,.01)}
 {const q=b.at(D.x-1.9,cy,D.z-2.5,.35);for(const f of [-1,1])log(q,[f*.75,-.4,-.05],[f*.75,1.75,-.05],.04,{tint:peeled[1],sides:6})}
 sign(kit,'DAYS SINCE\nANYTHING HAPPENED',{x:D.x-1.9,y:cy+1.38,z:D.z-2.5,a:.35,w:1.7,h:.72,size:.5,wood:['#2f3430','#262a27'],ink:'#e9e4d6',font:'600 {}px "Barlow Condensed", Arial',double:false})
 sign(kit,'0',{x:D.x-1.9,y:cy+.78,z:D.z-2.5,a:.35,w:.5,h:.46,size:.86,wood:['#4a504b','#3c413d'],ink:'#f6f2e6',font:'600 {}px "Barlow Condensed", Arial',double:false})
 // --- the box for putting things back in
 {const q=b.at(box.x,box.y,box.z-.9);for(const f of [-1,1])log(q,[f*.28,-1.2,0],[f*.28,.62,0],.05,{tint:peeled[0],sides:7});q.box('oak',0x7a2f28,0,.52,0,.8,.62,.5,.8);q.box('oak',0x5f241f,0,1.14,0,.9,.05,.62);q.at(0,1.19,0).box('oak',0x6b4d33,0,0,-.02,.94,.05,.66);q.box('plain',0x0d0b0a,0,.9,.252,.5,.07,.01);q.box('brass',brass,0,.99,.26,.56,.02,.02)
  for(let i=0;i<20;i++){const a=i*2.4,r=.5+.8*sqrt(hash(i,1)),x=r*sin(a),z=.25+r*.7*cos(a),y=G(box.x+x,box.z-.9+z)-box.y;if(z<.5&&abs(x)<.3)continue;i%4===0?q.put(['spoon','jug','goblet','mug','bottle'][(i/4)%5],x,y+.02,z,i,1.1):boulder(q,x,y+.05,z,.14+.16*hash(i,2),.12,.16,{seed:i,fine:1,moss:0,tint:[0xb8b2a6,0x8d857a,0xa5764a,0xd8d2c4][i%4],a:i,unit:1})}
  q.put('wheelbarrow',1.9,-.05,-.3,2.2,.8);q.put('tomes',0,1.24,0,.3,.9)}
 sign(kit,'RETURNS',{x:box.x,y:box.y+.72,z:box.z-.63,w:.62,h:.2,size:.72,wood:['#efe6d0','#dccfb2'],ink:'#5a1f18',double:false})
 // --- a man who is not on the island
 {const o=rowboat(kit,skiff.x,skiff.z,skiff.a,{L:4.8,paint:0x4a6b7a,trim:0xe9dcc0,y:-2.62,load:m=>{m.put('basket',.0,.12,.95,.3,1);m.put('lantern',.34,.1,1.35,0,.8);m.put('bedroll',-.1,.1,1.75,.2,.9)}});kit.boat=o}
 const folk=makeFolk(kit,[
  {id:'doctor',x:D.x-.1,z:D.z-.7,y:cy+.02,a:.15,as:'captain',dye:0x3a5a52,pose:'sit',turns:true},
  {id:'boatman',x:skiff.x,z:skiff.z,y:-2.52,a:PI/2+.2,as:'sailor',dye:0x8a5a2f,pose:'sit',turns:true},
  // Whoever is dancing. They stop when somebody comes to look, unless they have been left in peace.
  ...Array.from({length:8},(_,i)=>({id:'guest'+i,x:0,z:deck.z,y:deck.y,a:0,as:['lord','lady_','merchant','goodwife','sailor','maid','captain','abbess'][i].replace('lady_','maid'),ghost:true,pose:'dance',far:520,when:()=>ball.k>.02})),
  // After the paper came out.
  {id:'pies',x:7.5,z:24,y:G(7.5,24),a:.5,as:'merchant',dye:0xa03c2c,when:g=>open(g,'grand.told')},{id:'camper',x:14.5,z:27.4,y:G(14.5,27.4),a:-.6,as:'maid',dye:0x5a7a8a,when:g=>open(g,'grand.told')},{id:'camper2',x:16.4,z:26.6,y:G(16.4,26.6),a:.9,as:'elder',dye:0x6b5a3a,when:g=>open(g,'grand.told')}])
 // Plaster from the knee down, with a heron on it.
 {const p=folk.all[0],[,shin,foot]=p.b.legs[1],white=0xf6f2e8
  if(shin){const q=new Mason();lathe(q,'canvas',white,0,-.47,0,[[.06,0],[.083,.012],[.085,.06],[.092,.16],[.103,.27],[.106,.36],[.1,.415],[.092,.425],[.07,.42]],20);for(const y of [-.4,-.31,-.23,-.14])lathe(q,'canvas',0xddd6c6,0,y,.0,[[.0885+.018*(y+.4)/.26,0],[.0935+.018*(y+.4)/.26,.004],[.0885+.018*(y+.4)/.26,.008]],20);shin.add(q.finish(kit.palette))}
  if(foot){const q=new Mason(),R=[[.085,.03,.02],[.075,.052,.05],[.03,.06,.062],[-.03,.056,.054],[-.075,.054,.045],[-.082,.03,.02]];for(let i=1;i<R.length;i++)band(q,'canvas',16,(k,e)=>{const [z,rx,ry]=R[i-1+e],a=k*tau/16,end=i-1+e===0?1:i-1+e===R.length-1?-1:0;return [[rx*cos(a),-.045+ry*sin(a),z],[cos(a)*(end?.3:1),sin(a)*(end?.3:1),end*.95],a*.4,z*3,white,1]});foot.add(q.finish(kit.palette))}}
 const ball={k:0},ghosts=folk.all.filter(q=>q.o.id.startsWith('guest'))
 const was=phantom(kit),glow=[];for(let i=0;i<14;i++){const a=(i+.5)*tau/14,o=glowball(0xffb45a,2.6);o.position.set(deck.x+9.6*sin(a),deck.y+3.3,deck.z+9.6*cos(a));o.visible=false;root.add(o);glow.push(o)}
 // What came afterwards, if it did.
 const after=part(q=>{for(const [i,[x,z,a,dye]] of [[12,26,-.4,0xd9c8a0],[18,25,-.9,0x9db0a8],[-9,30,.5,0xc98a6a],[-14.5,33,.3,0xd9c8a0]].entries())tent(q.at(x,G(x,z),z,a),{dye,w:2.4});campfire(q,14,G(14,30.4),30.4,.8,{lit:false});const s=q.at(7.5,G(7.5,24),25.4,.5);s.box('oak',0x8a6238,0,0,0,2.2,.9,.8);for(const f of [-1,1])log(s,[f*1.05,0,-.3],[f*1.05,2.3,-.3],.04,{tint:peeled[0]});s.face('canvas',0xc8503a,[-1.3,2.1,.7],[1.3,2.1,.7],[1.3,2.5,-.5],[-1.3,2.5,-.5]);s.face('canvas',0x9a3a2a,[-1.3,2.5,-.5],[1.3,2.5,-.5],[1.3,2.1,.7],[-1.3,2.1,.7]);for(let i=0;i<5;i++)s.put('pie',-.8+i*.4,.92,.05,i,1)})
 after.userData.moves=true
 const reopen=sign(kit,'OPENING IN THE SPRING\nUnder New Management',{x:-3.4,y:.9,z:46,a:.2,w:2.6,h:.9,size:.5,wood:['#efe6d0','#dccfb2'],ink:'#7a2f28'});reopen.userData.moves=true
 let bent=0,rung=false
 return {update(o){
   const told=o.open('told'),kept=o.open('kept'),d=hypot(o.eye.x-deck.x,o.eye.z-deck.z+20),dark=soft(o.night,.72,.97)
   after.visible=reopen.visible=told
   // From far off, by night, nothing ever happened to it.
   const want=told?0:dark*(kept?1:soft(o.d,120,215)),show=told?0:dark*(kept?soft(o.d,60,120):soft(o.d,120,215))
   ball.k=want;was.visible=show>.01;was.material.opacity=show*.96
   for(const [i,l] of glow.entries()){l.visible=want>.02;l.material.uniforms.power.value=want*(.85+.15*sin(o.t*3+i*2))}
   for(const [i,q] of ghosts.entries()){const c=floor(i/2),a=o.t*.42+c*tau/4,s=i%2?1:-1,x=deck.x+4.9*sin(a),z=deck.z-1+4.4*cos(a),spin=-o.t*1.5+c;q.o.x=x+.36*s*sin(spin);q.o.z=z+.36*s*cos(spin);q.o.a=spin+(s>0?PI:0);q.group.position.x=q.o.x;q.group.position.z=q.o.z;q.group.rotation.y=q.o.a+PI}
   folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night})
   kit.boat.bob(o.t);const t=folk.all[1].group;t.position.y=kit.boat.position.y+.02;t.rotation.z=kit.boat.rotation.z*.5
  },event(m,g){
   // Somebody rings back. It is a different bell, and it is under the floor.
   if(m.mark==='bell')setTimeout(()=>{const w=kit.toWorld(stair.x,stair.z-stair.d/2);g.sound?.emit('bell-ship',{at:{x:w.x,y:kit.site.y-1,z:w.z},v:.3});if(!rung){rung=true;g.isle?.say('Somebody rings back.')}},2700)
  },ball}
}

// --- The throat of a volcano
function breaths(kit,list){
 // Steam, a puff at a time, each hole keeping its own time with the swell.
 const N=30,n=list.length*N,g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes}
 const site=[],seed=[];for(const [i,h] of list.entries())for(let j=0;j<N;j++){site.push(h.x,h.y,h.z,h.r);seed.push(j/N,hash(i,j),h.every,h.at)}
 g.setAttribute('site',new T.InstancedBufferAttribute(new Float32Array(site),4));g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seed),4));g.instanceCount=n
 const m=new T.ShaderMaterial({name:'Breath',transparent:true,depthWrite:false,uniforms:{t:{value:0},tint:{value:new T.Color(1,1,1)},power:{value:1}},
  vertexShader:`attribute vec4 site,seed;uniform float t;varying vec2 q;varying float a;void main(){float T=mod(t+seed.w,seed.z),u=T-seed.x*2.1,k=clamp(u/3.4,0.,1.);float up=1.-exp(-2.1*max(0.,u));vec3 p=site.xyz;float c=seed.y*6.283;p+=vec3(sin(c),0.,cos(c))*site.w*(.25+.9*k)+vec3(.9,0.,.35)*k*k*3.2;p.y+=up*(2.3+2.6*seed.y)*(.6+site.w*.7)+k*.8;
   vec4 v=modelViewMatrix*vec4(p,1.);q=position.xy*2.;float s=site.w*(1.3+4.6*k)*(.7+.6*seed.y);float r=seed.y*9.+t*.2*(seed.y-.5);v.xy+=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy*s;a=u<0.?0.:smoothstep(0.,.2,k)*(1.-k)*(1.-k)*.5;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`uniform vec3 tint;uniform float power;varying vec2 q;varying float a;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){float d=max(0.,1.-dot(q,q)),f=d*d*(.35+.95*n(q*2.1+9.*a+q.yx))*a*power;if(f<.004)discard;gl_FragColor=vec4(tint,min(.9,f));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;o.name='Breath';o.release=()=>{g.dispose();m.dispose()};kit.root.add(o)
 return {o,m,g}
}
// Daylight, let in through a hole.
function shaft(kit,x,z,y1,y0,r0,r1,lean=[0,0]){
 const n=20,pos=[],uv=[],idx=[];for(let j=0;j<=6;j++)for(let i=0;i<=n;i++){const t=j/6,a=i*tau/n,r=r0+(r1-r0)*t;pos.push(x+lean[0]*t+r*sin(a),y1+(y0-y1)*t,z+lean[1]*t+r*cos(a));uv.push(i/n,t)}
 for(let j=0;j<6;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 const m=new T.ShaderMaterial({name:'Shaft of light',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{power:{value:0},tint:{value:new T.Color(1,.95,.82)},t:{value:0}},
  vertexShader:'varying vec2 u;varying vec3 n,e;varying float d;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;e=normalize(-v.xyz);gl_Position=projectionMatrix*v;}',
  fragmentShader:`uniform float power,t;uniform vec3 tint;varying vec2 u;varying vec3 n,e;varying float d;void main(){float edge=pow(abs(dot(normalize(n),normalize(e))),2.2),f=edge*smoothstep(.6,3.4,d)*(1.-u.y*.8)*smoothstep(0.,.03,u.y)*(.86+.14*sin(u.x*44.+t*.4)*sin(u.x*19.-t*.23))*power;gl_FragColor=vec4(tint*f,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const o=new T.Mesh(g,m);o.renderOrder=5;o.release=()=>{g.dispose();m.dispose()};kit.root.add(o);return o
}
export function* voices(kit){
 const {b,ground:G,lights,root}=kit,dark=0x6f675f,tint=i=>[0x7f766c,0x6f675f,0x8b8277,0x625b54][i%4]
 // --- the crag. It cooled slowly, and cracked into posts, as such places do.
 const post=(x,z,r,y0,y1,k,shade=1)=>{const n=6,o=hash(k,1)*.35,tilt=[(hash(k,2)-.5)*.16,(hash(k,3)-.5)*.16],R=i=>r*(.97+.13*(hash(k,i+5)-.5)),P=(i,y,e=1)=>{const a=(i+.5)*tau/n+o*.3,q=R(i%n)*e;return [x+q*sin(a),y+(y===y1?tilt[0]*q*sin(a)+tilt[1]*q*cos(a):0),z+q*cos(a)]},c=tint(floor(hash(k,9)*4))
  const lip=.07;for(let i=0;i<n;i++){const u=.74+.26*hash(k,i+20);let y=y0;for(let j=0;y<y1-lip-.01;j++){const e=min(y1-lip,y+1.1+1.5*hash(k,j+30)),w=1-.03*hash(k,j+40);b.face('rock',c,P(i,y,w),P(i+1,y,w),P(i+1,e,w),P(i,e,w),shade*u);y=e}const A=P(i,y1-lip),B=P(i+1,y1-lip),C=P(i+1,y1,.93),D=P(i,y1,.93);b.face('rock',c,A,B,C,D,shade*1.06);b.face(y1<9&&hash(k,8)<.45?'moss':'rock',c,D,C,[x,y1,z],undefined,shade)}}
 {const S=.86,H=S*sqrt(3);let k=0;for(let i=-26;i<=26;i++){for(let j=-24;j<=24;j++){const x=i*S*1.5,z=(j+(i&1)/2)*H,r=hypot(x,z);k++;if(r>20.5)continue
   const a=atan2(x,z),north=abs(atan2(sin(a-PI),cos(a-PI)))*r
   if(r<10.2){if(r<1.75||holes.some(h=>hypot(h.x-x,h.z-z)<h.r+.42))continue;post(x,z,S*.985,top-.9,top-.05+.05*hash(k,4),k);continue}
   const g=G(x,z);if(north<3.2&&r>11.6)continue
   const e=r<13?10.56+.1*hash(k,6)-(r>12.2?.5*hash(k,7):0):10.5-10*soft(r,12.4,20.5)**.8*(.72+.5*hash(floor(i/3)+90,floor(j/3)))-1.6*hash(k,7),y=min(10.7,max(e,g+.12+.5*hash(k,8)));if(y<-.2&&g<-2.6)continue
   post(x,z,S*.985,min(g,y-1)-1.2,y,k,r>12?.94:1)}if(i%9===0)yield}}
 // Pieces of it that have already gone, and are lying where they stopped.
 for(let i=0;i<34;i++){const a=PI+.55+(tau-1.1)*hash(i,1),r=19+6*hash(i,2),x=r*sin(a),z=r*cos(a),g=G(x,z),w=1.1+2.2*hash(i,3);if(g<-3)continue;boulder(b,x,g+w*.1,z,w,w*.66,w*.8,{seed:i,a:i,moss:g<.6?0:.4,tint:tint(i),fine:2,planes:9})}
 yield
 for(const [i,h] of [...holes,{x:0,z:0,r:1.55,id:'throat'}].entries()){
  const big=h.id==='throat',m=b.at(h.x,top,h.z),n=big?15:9,r=h.r
  // The pipe itself, polished by three hundred years of being shouted through.
  const ring=(R,y)=>(a=>[R*sin(a),y,R*cos(a)]),A=[[r*1.12,.1],[r*.96,-.25],[r*.86,-.9],[r*.8,-2.4]];for(let k=0;k<A.length-1;k++)for(let q=0;q<20;q++){const a=q*tau/20,c=(q+1)*tau/20;m.face('rock',[0x5a534c,0x37322d,0x171412][k],ring(...A[k])(c),ring(...A[k])(a),ring(...A[k+1])(a),ring(...A[k+1])(c),[1,.6,.3][k])}
  if(!big)for(let q=0;q<20;q++)m.face('plain',0x050404,ring(r*.8,-2.4)((q+1)*tau/20),ring(r*.8,-2.4)(q*tau/20),[0,-2.4,0])
  for(let k=0;k<n;k++){const a=k*tau/n+hash(k,i)*.2,w=(big?1.0:.52)*(.8+.5*hash(k,i+3)),R=r+w*.36;boulder(m,R*sin(a),w*.16,R*cos(a),w,w*.72,w*.9,{seed:k+i*7,a:k,moss:0,tint:tint(k+i),fine:2,planes:10})}
 }
 yield
 // Things people left behind when it spoke to them. Mostly boots.
 const boot=(m,x,y,z,a,tone=0x4a3226)=>{const q=m.at(x,y,z,a);q.round('plain',tone,0,.06,.0,.062,.26,.07,9);q.round('plain',tone,0,.0,0,.066,.08,.064,9);q.box('plain',tone,0,.02,.1,.105,.085,.19);q.round('plain',tone,0,.02,.19,.054,.075,.04,9);q.box('plain',0x1f1814,0,0,.07,.12,.022,.3)}
 {const c=holes[4];for(const f of [-1,1])boot(b,c.x*1.42+f*.11,top+.0,c.z*1.42-.1*f,PI+c.a);boot(b,-1.4,G(-1.4,-19)+.02,-19,2.6);boot(b,.9,G(.9,-31)+.02,-31,3.3,0x2f2a26);boot(b,1.5,G(1.5,-38)+.02,-38,3.0,0x5a4030)}
 b.put('basket',3.2,top+.02,-7.2,.4,1);b.put('lantern',-2.4,top+.02,-7.6,1,1,null,1.4);b.put('stool',holes[3].x*1.45,top+.1,holes[3].z*1.45,1,1,null,1.45)
 {const h=holes[0],q=b.at(h.x*1.5,top-.1,h.z*1.5,h.a);log(q,[0,0,0],[.05,1.5,0],.05,{tint:peeled[1]})}
 // A way down, for whoever has a reason.
 {const q=b.at(0,top,-2.45);log(q,[-.5,-.4,0],[-.44,.75,-.05],.06,{tint:peeled[0]});log(q,[.5,-.4,0],[.44,.75,-.05],.06,{tint:peeled[2]});log(q,[-.7,.55,0],[.7,.58,0],.05,{tint:peeled[1]});for(const f of [-1,1])b.cord([[f*.22,top+.56,-2.42],[f*.22,top+.42,-1.7],[f*.22,top-.3,-1.32],[f*.22,lung.y+.05,-1.5]],.018,0xb59a6a,5);for(let i=0;i<24;i++)b.beam('oak',peeled[i%4],[-.25,top-.5-i*.38,-1.35-.006*i],[.25,top-.5-i*.38,-1.35-.006*i],.035,.05)}
 yield
 // --- under it
 const wall=cavern(b,0,lung.y-.35,0,lung.r-.05,lung.h,{seed:4,gaps:[],tint:0x57504a,rows:11,n:46});yield
 // Wet shingle underfoot, down to the edge of the pool.
 {const n=52,R=[0,1,2,3,4,5,6,6.9,7.7],P=(i,j)=>{const a=i*tau/n,r=R[j],x=r*sin(a),z=r*cos(a),d=hypot(x-tide.x,z-tide.z),k=min(1,max(0,(d-tide.r+.55)/.6));return [x,lung.y+.035+.05*hash(i%n,j)*(j>0)-(1-k)*.9+.25*soft(r,6.2,7.7),z]};for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const q=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)],cx=(q[0][0]+q[2][0])/2,cz=(q[0][2]+q[2][2])/2;if(hypot(cx-tide.x,cz-tide.z)<tide.r-.62)continue;const wet=1-.35*soft(tide.r+1.4-hypot(cx-tide.x,cz-tide.z),0,1.4);b.face('rock',[0x6b635a,0x625b53,0x746b61][floor(hash(i%n,j+3)*3)],q[0],q[1],q[2],j?q[3]:undefined,wet,(j?q:q.slice(0,3)).flatMap(p=>[p[0]/1.5,p[2]/1.5]))}
  for(let i=0;i<120;i++){const a=hash(i,31)*tau,r=6.9*sqrt(hash(i,32)),x=r*sin(a),z=r*cos(a),w=.07+.16*hash(i,33);if(hypot(x-tide.x,z-tide.z)<tide.r-.1)continue;boulder(b,x,lung.y+.05,z,w*1.2,w*.7,w,{seed:i,fine:1,moss:0,a:i,tint:[0x8d857a,0x5f574f,0xa39a8c][i%3],unit:1})}}
 for(let i=0;i<58;i++){const a=i*2.39996,r=7.1-.7*hash(i,1)-(i%3?0:.9*hash(i,6)),x=r*sin(a),z=r*cos(a),w=.35+1.0*hash(i,2);if(hypot(x-tide.x,z-tide.z)<tide.r-.2)continue;boulder(b,x,lung.y+w*.1,z,w,w*.62,w*.86,{seed:i,a:i,moss:0,tint:tint(i),fine:w>.9?2:1})}
 for(let i=0;i<30;i++){const a=i*tau/30,r=tide.r+.1+.35*hash(i,1),w=.3+.3*hash(i,2);boulder(b,tide.x+r*sin(a),lung.y+.02,tide.z+r*cos(a),w,w*.5,w*.8,{seed:i,a:i,moss:0,tint:0x4f4a45,fine:1})}
 // Everything that was ever lost. The chairs are with the chairs.
 const L=lung.y+.02;for(const [i,[x,z,a,p,r]] of [[5.6,.9,1.9,0,0],[5.9,1.9,2.1,0,0],[5.7,2.9,2.3,0,0],[5.3,3.9,2.5,0,0],[4.6,4.7,2.7,0,0],[6.6,.1,1.6,0,0]].entries())chair(b,x*.94,L,z*.94,a+PI,{s:1.04-.035*i,broken:i<4})
 for(let i=0;i<13;i++){const t=i/12,x=-5.9+1.0*sin(t*2.2),z=-3.6+t*4.6,s=1.15-.55*t;for(const f of [-1,1]){const q=b.at(x-.0,L,z,PI/2);const e=new Mason(q.batches,q.fx,q.x,q.y,q.z,q.a,q.goods);boot(e,f*.1*s,0,.1,0,[0x4a3226,0x2f2a26,0x5a4030,0x6b4a32,0x3a3a3f][i%5])}}
 for(let i=0;i<17;i++)b.put('spoon',-3.1+i*.17,L+.02,-5.55-.06*abs(i-8)*.6,PI/2,.8+.03*i)
 for(let i=0;i<6;i++)b.put('lantern',2.2+i*.42,L,-5.2+.12*i*i*.35,i,1.05-.06*i);for(let i=0;i<7;i++){const a=2.42+i*.1;lathe(b,'plain',[0x3a332c,0x5a4632,0x27323a,0x6b2f28,0x4a4a3a,0x2a2622,0x7a6648][i],6.2*sin(a),L,6.2*cos(a),[[.2,0],[.21,.015],[.11,.03],[.1,.14],[.08,.17],[.001,.17]],14)}
 for(const [n,x,z,a,s] of [['chest',-4.8,3.5,2.3,.9],['chest',-4.1,4.4,2.6,.74],['case',-3.2,5.1,2.8,.9],['keg',-6.1,1.7,0,.9],['bucket',-5.5,2.4,1,1],['pot',2.9,-3.9,1,.7],['clock',-6.4,-.4,PI/2,.96],['anchor',-1.4,5.7,.4,.55],['bell',.3,6.2,0,.9],['frame',-2.2,6.0,2.8,1]])b.put(n,x,L,z,a,s)
 for(let i=0;i<3;i++){const x=1.6+i*.32,z=6.35-.1*i;log(b,[x,L,z],[x+.1,L+1.9,z+.45],.022,{tint:0xb08a5c,sides:6});b.at(x,L+.02,z,.2).box('oak',0x8a6a45,0,0,0,.42,.05,.05)}
 for(let i=0;i<24;i++){const a=hash(i,1)*tau,r=.7*sqrt(hash(i,2));b.round('brass',gilt,-4.0+r*sin(a),L+.012*i*.4,1.5+r*cos(a),.045,.012,.045,9)}
 // The crack: no wider than a hand, and it goes on down.
 {const {at,n}=wall,i0=floor(atan2(5.1,-2.6)/tau*n),M=17,W=(u,t)=>{const j=min(4.99,t*4.2),k=floor(j),v=j-k,m=(p,q,e)=>p.map((c,i)=>c+(q[i]-c)*e);return m(m(at(i0,k),at(i0+1,k),u),m(at(i0,k+1),at(i0+1,k+1),u),v)}
  const spine=t=>.52+.17*sin(t*9.5)+.13*sin(t*23+1)+.22*(t-.5),wide=t=>(.105+.05*sin(t*14))*(1-t**3),into=(p,d)=>{const r=hypot(p[0],p[2]);return [p[0]*(1-d/r),p[1],p[2]*(1-d/r)]}
  const row=t=>{const c=spine(t),w=wide(t),o=(k)=>.09*(hash(floor(t*M+.5),k)-.5),r=(k)=>.09+.13*hash(floor(t*M+.5),k+4)*(1-t);return [into(W(c-w-.34+o(1),t),.02),into(W(c-w,t),r(1)),into(W(c-w*.45,t),.045),into(W(c+w*.45,t),.045),into(W(c+w,t),r(2)),into(W(c+w+.34+o(2),t),.02)]}
  for(let j=0;j<M;j++){const A=row(j/M),B=row((j+1)/M);for(let i=0;i<5;i++){const dark=i>0&&i<4;b.face('rock',dark?(i===2?0x030303:0x15120f):0x57504a,A[i+1],A[i],B[i],B[i+1],dark?1:.62+.3*hash(j,i+9))}}}
 const rays=[shaft(kit,0,0,10.2,lung.y+.1,1.3,1.75,[.3,.7]),...holes.map(h=>shaft(kit,h.x*.82,h.z*.82,9.05,lung.y+.1,h.r*.8,h.r*1.25,[.25,.6]))]
 const eyes=[{x:0,z:0,y:10.15,r:1.36},...holes.map(h=>({x:h.x*.82,z:h.z*.82,y:9.0,r:h.r*.86}))].map(({x,y,z,r},i)=>{const g=new T.CircleGeometry(r,18),m=new T.MeshBasicMaterial({name:'Sky, from below',color:0xffffff}),o=new T.Mesh(g,m);o.rotation.x=PI/2;o.position.set(x,y,z);o.release=()=>{g.dispose();m.dispose()};root.add(o);for(let k=0;k<(i?8:13);k++){const n=i?8:13,a=k*tau/n+i,w=(i?.5:.8)*(.8+.4*hash(k,i));boulder(b,x+(r+w*.22)*sin(a),y+.1,z+(r+w*.22)*cos(a),w,w*.8,w*.8,{seed:k+i,fine:1,moss:0,a:k,tint:0x4f4943})}return o})
 const lamp={x:.2,y:5.4,z:.6,power:26,colour:0xcfe2ff,on:()=>true};lights.push(lamp,{x:-3.6,y:3.6,z:1.2,power:13,colour:0xbfd6e8},{x:4.2,y:3.4,z:-1.6,power:11,colour:0xbfd6e8})
 const air=breaths(kit,[...holes.map((h,i)=>({x:h.x,y:top+.1,z:h.z,r:h.r*1.05,every:[11,14.5,6.2,9.4,23][i],at:i*3.7})),{x:0,y:top+.1,z:0,r:2.0,every:8.6,at:1}])
 let next=[4,7,2,5,17],hum=9
 return {update(o){
   const book=o.state,still=!!book.open['voices.quiet']&&!book.open['grand.kept'],dead=k=>k&&silenced(book,k)
   air.m.uniforms.t.value=o.t;air.m.uniforms.tint.value.setRGB(.9,.95,1).multiplyScalar(.08+.8*o.day);air.m.uniforms.power.value=still?.22:1.15;air.o.visible=o.d<900
   const day=.05+.95*o.day,under=o.d<60&&o.camera.position.y<top;for(const e of eyes){e.visible=under;e.material.color.setRGB(.82,.95,1.05).multiplyScalar(.06+1.7*o.day)}for(const r of rays){r.visible=under;r.material.uniforms.power.value=day*.2;r.material.uniforms.t.value=o.t}
   lamp.power=5+30*o.day
   // Each of them has something to say now and then.
   if(o.d<130)for(const [i,h] of holes.entries()){next[i]-=o.dt;if(next[i]>0)continue;next[i]=[13,19,8,12,41][i]*(.8+.5*hash(o.t,i))
     if(dead({miner:'crater.pump',oldman:'lots.hinge',fiddler:'grand.organ'}[h.id])||still&&h.id==='caller')continue
     const w=kit.toWorld(h.x,h.z);o.g.sound?.emit(h.sound,{at:{x:w.x,y:top+.4,z:w.z},v:still?.4:.8})}
   if(!still&&o.d<70&&(hum-=o.dt)<0){hum=8.6;const w=kit.toWorld(0,0);o.g.sound?.emit('isle-breath',{at:{x:w.x,y:top,z:w.z},v:.8})}
  },event(){}}
}

// --- The mine that filled up
function headframe(b,G){
 // Two legs on the rim and a back that has started to go. It hangs out over the hole.
 const F=[[5.4,-15],[-1.6,-15.4]],T0=[[4.0,11.8,-6.4],[-.2,12.3,-6.6]],oak=[0x8a7d6c,0x7b6f60,0x968977]
 for(const [i,[x,z]] of F.entries()){b.beam('oak',oak[i],[x,G(x,z)-.6,z],T0[i],.42,.42);const q=i?-5.4:9;b.beam('oak',oak[2],[q,G(q,-20)-.6,-20.4],mix([x,0,z],T0[i],.86),.34,.34);b.box('rock',0x8d857a,q,G(q,-20)-.5,-20.4,1.5,.9,1.5);b.box('rock',0x9b9388,x,G(x,z)-.5,z,1.5,.8,1.5)}
 for(let k=0;k<5;k++){const t=.12+k*.19,A=mix([5.4,0,-15],T0[0],t),B=mix([-1.6,0,-15.4],T0[1],t),C=mix([5.4,0,-15],T0[0],t+.19),D=mix([-1.6,0,-15.4],T0[1],t+.19);b.beam('oak',oak[k%3],A,B,.22,.22);if(k!==2)b.beam('oak',oak[(k+1)%3],A,k%2?D:mix(A,D,.96),.16,.16);if(k===3)b.beam('oak',oak[0],B,[B[0]+1.4,B[1]-3.6,B[2]+1],.15,.15);else b.beam('oak',oak[(k+2)%3],B,C,.16,.16)}
 b.beam('oak',oak[0],[-1.1,12.4,-6.5],[4.8,11.7,-6.3],.4,.4);b.box('oak',oak[1],1.9,12.3,-6.4,3.4,.16,2.2);for(const x of [.6,3.2])b.beam('oak',oak[2],[x,12.4,-7.2],[x+.1,14.4,-6.2],.2,.2)
 const S=[1.95,13.7,-6.2],wheel=[];for(let i=0;i<=26;i++){const a=i*tau/26;wheel.push([S[0],S[1]+1.15*cos(a),S[2]+1.15*sin(a)])}b.tube('plain',0x5a3f30,wheel,.075,7);for(let i=0;i<6;i++){const a=i*tau/6;b.tube('plain',0x5a3f30,[S,[S[0],S[1]+1.12*cos(a),S[2]+1.12*sin(a)]],.035,5)}b.round('plain',0x3a2c24,S[0],S[1]-.1,S[2],.16,.2,.16,10)
 b.cord([[S[0],S[1],S[2]+1.18],[1.98,6,-4.9],[2.0,-4,-4.9],[2.0,-12,-4.9]],.032,0x4a3a30,6);b.cord([[S[0],S[1]+.2,S[2]-1.15],[2.2,7,-14],[3.4,1.4,-22]],.032,0x4a3a30,6)
 // The cage, just under the surface, for whoever looks.
 const c=b.at(2,-7.4,-4.9,.3);for(const x of [-.6,.6])for(const z of [-.6,.6])c.box('plain',0x4a3426,x,0,z,.07,2.1,.07);for(const y of [0,1,2.08])for(const [x,z,w,d] of [[0,.6,1.27,.07],[0,-.6,1.27,.07],[.6,0,.07,1.27],[-.6,0,.07,1.27]])c.box('plain',0x4a3426,x,y,z,w,.07,d)
}
export function* crater(kit){
 const {b,ground:G,lights,part,root}=kit
 headframe(b,G);yield
 // The lip, and what is still sliding off it.
 for(let i=0;i<40;i++){const a=i*tau/40+.1*hash(i,1),r=14.4+1.6*hash(i,2),x=r*sin(a),z=r*cos(a);if(abs(x-pump.x)<1.6&&z>0||abs(x+10.4)<2.6&&z<0)continue;const w=.7+1.7*hash(i,3);boulder(b,x,G(x,z)+w*.1,z,w,w*.62,w*.86,{seed:i,a:i,moss:.2,tint:[0x8b8378,0x7a6a58,0x9a9184][i%3],fine:2})}
 for(let i=0;i<26;i++){const a=i*2.4,r=9+3.6*hash(i,1),x=r*sin(a),z=r*cos(a),w=1.2+1.8*hash(i,2);boulder(b,x,G(x,z)+.1,z,w,w*.6,w*.8,{seed:i,a:i,moss:0,tint:[0x6b6258,0x7a6a58,0x5f574e][i%3],fine:2})}
 for(const [p,q,r] of [[[-7,3.4,-13],[-3.5,-3,-5],.16],[[9.6,.2,9.8],[4.2,-6.5,5.6],.18],[[12.6,.3,-3],[6.2,-5.4,-3.8],.15],[[-13,.2,4.6],[-6.4,-5.6,2.2],.17]])log(b,p,q,r,{tint:0x7b6f60})
 // A walk out to the pump, on what legs it has.
 dock(b,[pump.x,16.2],[pump.x,4],1.15,.42,G,{posts:3.1,seed:4,rail:0});{const m=b.at(pump.x,0,pump.z);for(let i=0;i<15;i++){const x=-1.75+i*.25;for(const [z0,z1] of abs(x)<.4?[[-1.8,-.86],[-.14,1.8]]:[[-1.8,1.8]])m.box('oak',grey[i%4],x,.37,(z0+z1)/2,.235,.05,z1-z0,.75)}
  for(const [x,z] of [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]){const g=G(pump.x+x,pump.z+z);log(m,[x*1.12,g-.4,z*1.1],[x,x<0&&z<0?1.5:.4,z],.12,{tint:0x7b6f60})}
  for(const f of [-1,1]){log(m,[f*.55,.3,-.5],[f*.5,3.4,-.5],.1,{tint:0x8a7d6c});m.beam('oak',0x7b6f60,[f*.55,.42,.4],[f*.52,1.7,-.45],.1,.12)}m.beam('oak',0x8a7d6c,[-.72,3.3,-.5],[.72,3.3,-.5],.2,.22);m.box('plain',iron,0,3.0,-.5,.5,.3,.16)}
 const rod=part(m=>{log(m,[0,-9,0],[0,2.7,0],.12,{tint:0x968977});for(const y of [-2,.3,1.6])m.box('plain',0x4a3426,0,y,0,.32,.12,.32);m.box('plain',iron,0,2.62,0,.3,.22,.3);m.tube('plain',0x6b4a32,[[-.2,1.68,.02],[.26,1.68,.02]],.03,6)},pump.x,.4,pump.z-.5);rod.userData.moves=true
 yield
 // The shed.
 {const m=b.at(shed.x,shed.y,shed.z,shed.a),{w,d}=shed,h=2.5;for(let i=0;i<w/.24;i++){const x=-w/2+(i+.5)*.24;m.box('oak',grey[i%4],x,-.4,-d/2,.23,h+.4,.05);if(abs(x-.4)>.62)m.box('oak',grey[(i+1)%4],x,-.4,d/2,.23,h+.4,.05);else m.box('oak',grey[i%4],x,2.15,d/2,.23,h-2.15,.05)}for(const f of [-1,1])for(let i=0;i<d/.24;i++){const z=-d/2+(i+.5)*.24,t=1-abs(z)/(d/2);if(f>0&&abs(z)<.45){m.box('oak',grey[i%4],f*w/2,-.4,z,.05,1.5,.23);m.box('oak',grey[i%4],f*w/2,1.9,z,.05,h-1.9+.9*t,.23)}else m.box('oak',grey[i%4],f*w/2,-.4,z,.05,h+.4+.9*t,.23)}
  for(let i=0;i<round(w/.26);i++)m.box('oak',grey[(i+2)%4],-w/2+(i+.5)*.26,-.05,0,.25,.05,d,.7)
  for(const f of [-1,1]){const E=[[-w/2-.3,h-.12,f*(d/2+.35)],[w/2+.3,h-.12,f*(d/2+.35)],[-w/2-.3,h+.98,0],[w/2+.3,h+.98,0]];shingles(m,...E,{seed:6+f,colours:[0x7a4a32,0x8a5638,0x6b4430,0x5f4a3c]});m.face('oak',0x5a4a3a,...(f>0?[E[2],E[3],E[1],E[0]]:[E[3],E[2],E[0],E[1]]),.6)}
  // One wall of hooks. All the tags are on the right hand side.
  const q=m.at(1.2,0,-d/2+.06);q.box('oak',0x4a3a2c,0,1.0,0,1.5,.95,.04);for(let i=0;i<31;i++){const x=.08+(i%8)*.08,y=1.76-floor(i/8)*.19;q.round('brass',brass,x,y,.03,.026,.014,.026,8);q.box('plain',iron,x-.69,y+.02,.03,.008,.03,.03)}q.box('plain',0xe9e4d6,-.36,1.86,.024,.2,.05,.004);q.box('plain',0xe9e4d6,.36,1.86,.024,.26,.05,.004)
  m.box('oak',0x5a4a3a,-1.3,0,-1.2,1.5,.85,.6);m.put('can',-1.6,.86,-1.2,.3,1);m.put('jar',-1.1,.86,-1.3,0,1);m.put('bolts',-.8,.86,-1.15,1,.7)
  m.box('oak',0x6b4d33,-.1,0,-1.42,.6,.7,.42);m.box('oak',0x7a5a3c,-.1,.7,-1.42,.44,.3,.3);m.round('brass',brass,-.1,.98,-1.42,.09,.03,.09,12);m.put('helmet',1.6,0,.9,.4,1);m.put('pick',1.95,.05,-.3,1.4,1,null,-.3);m.put('pick',1.95,.05,-.6,1.5,1,null,-.24);m.put('spade',1.98,.05,-.9,1.5,1,null,-.2);m.put('bench',-1.4,0,.9,0,1);m.lamp(.4,2.3,.1,.7,{glow:0})
  sign(kit,'NUMBER ONE SHAFT',{x:shed.x+sin(shed.a)*(d/2+.06)+cos(shed.a)*.4,y:shed.y+2.38,z:shed.z+cos(shed.a)*(d/2+.06)-sin(shed.a)*.4,a:shed.a,w:1.7,h:.3,size:.66,double:false})}
 // Two tanks. One of them has let go.
 for(const [i,[x,z]] of [[17,-9],[21.5,-6.4]].entries()){const y=G(x,z),n=26,h=3.6;for(let k=0;k<n;k++){if(i&&k>3&&k<8)continue;const a=(k+.5)*tau/n;b.at(x+1.85*sin(a),y,z+1.85*cos(a),a).box('oak',grey[k%4],0,-.2,0,.46,h+.2*hash(k,i),.07)}for(const e of [.4,1.5,2.7]){const pts=[];for(let k=0;k<=24;k++){const a=(i?.34*tau:0)+k*(i?.78:1)*tau/24;pts.push([x+1.91*sin(a),y+e-(i?.05*k*.3*(e>2):0),z+1.91*cos(a)])}b.tube('plain',0x5a3f30,pts,.03,5)}if(!i)plate(b.at(x,0,z),'oak',0x7b6f60,0,1.8,y+h-.05);else for(let k=0;k<5;k++)b.at(x-1.9-.3*k,y+.03,z+1.2-.5*k,.6+k*.3).box('oak',grey[k%4],0,0,0,.44,.07,3.3)}
 yield
 // What came up out of it, in rows, with numbers. Some of it is not quite dark at night.
 const warm=[];for(const [i,[x,z]] of [[17.6,4.6],[21,5.6]].entries()){const y=G(x,z),m=b.at(x,y,z,-.3);for(const f of [-1,1])for(const e of [-1,1])m.box('oak',0x6b5a48,f*.52,-.2,e*2.2,.09,1.6,.09);for(let s=0;s<3;s++){m.box('oak',grey[s],0,.25+s*.45,0,1.1,.04,4.6);for(let k=0;k<7;k++)for(let c=0;c<4;c++){const hot=(k*7+c*3+s*5+i)%9===0;m.tube('rock',hot?0xb8b04a:[0x9a9184,0x8b8378,0x7a736a][(k+c)%3],[[-.5,.33+s*.45,-2.1+k*.6+c*.13],[.5,.33+s*.45,-2.1+k*.6+c*.13]],.045,6);if(hot)warm.push([x+cos(-.3)*0+sin(-.3)*(-2.1+k*.6+c*.13),y+.36+s*.45,z+cos(-.3)*(-2.1+k*.6+c*.13)])}}}
 {const m=b.at(19.3,G(19.3,5.2),5.2);for(let i=0;i<22;i++){const a=i*2.4,r=.9*sqrt(hash(i,1)),w=.16+.22*hash(i,2);boulder(m,r*sin(a),.08+.3*max(0,.6-r)*hash(i,3),r*cos(a),w,w*.75,w,{seed:i,fine:1,moss:0,a:i,tint:i%3?0x8b8378:0xc2b84e,unit:1})}warm.push([19.3,G(19.3,5.2)+.35,5.2])}
 b.put('barrel',13.6,G(13.6,11),11,0,1);b.put('barrel',14.5,G(14.5,11.6),11.6,1,1,null,1.5);b.put('crate',-14.6,G(-14.6,13.4),13.4,.4,1);b.put('wheelbarrow',-13.6,G(-13.6,7.4),7.4,2,1)
 {const x=-3.6,z=18.4,y=G(x,z);for(const f of [-1,1])log(b,[x+f*.9,y-.5,z],[x+f*.9,y+1.9,z],.06,{tint:peeled[1]});sign(kit,'DANGER\nTHE MIDDLE HAS GONE',{x,y:y+1.35,z:z+.08,w:2.1,h:.86,size:.52,wood:['#efe6d0','#d9ccaf'],ink:'#8a2a1c'})}
 const glow=warm.map(([x,y,z])=>{const o=glowball(0xbfff3a,.9);o.position.set(x,y,z);o.visible=false;root.add(o);return o});lights.push({x:19.3,y:G(19.3,5.2)+1.1,z:5.2,power:5,colour:0xc8ff4a,on:g=>(g.day??1)<.3})
 let beat=0,said=0,drop=0
 return {update(o){
   const off=silenced(o.state,'crater.pump')
   for(const l of glow){l.visible=o.night>.4;l.material.uniforms.power.value=(o.night-.4)*.5*(.8+.2*sin(o.t*1.3+l.position.x*9))}
   // One. And then two. The swell lifts it, and lets it go.
   const T_=7.4,t=o.t%T_,fall=at=>{const u=t-at;return u<-.85?0:u<0?soft(u,-.85,-.05)*.34:0};drop=T.MathUtils.damp(drop,off?1:0,1.1,o.dt)
   rod.position.y=.4+(off?0:fall(1)+fall(3.6)+fall(4.75))-drop*7.5
   const n=off?0:t<1?0:t<3.6?1:t<4.75?2:3;if(n!==said){if(n>0&&n>said&&o.d<120){const w=kit.toWorld(pump.x,pump.z);o.g.sound?.emit('knock',{at:{x:w.x,y:kit.site.y+1,z:w.z},v:.9});o.g.sound?.emit('thump',{at:{x:w.x,y:kit.site.y-2,z:w.z},v:.7})}said=n}
  }}
}

// --- Twenty-nine cottages
export function* lots(kit){
 const {b,ground:G,lights,part,root}=kit
 // Stakes, down both sides of a street that never was.
 for(let i=0;i<29;i++){const f=i%2?1:-1,x=-42+floor(i/2)*6.1,z=-3+f*4.4;if(f<0&&(abs(x+22)<4.4||abs(x-2)<3.2||abs(x-24)<4.6)){}const y=G(x,z),lean=(hash(i,4)-.5)*.3;const m=b.at(x,y,z,lean);log(m,[0,-.3,0],[lean*.4,.86,0],.035,{tint:peeled[i%4],sides:6});m.box('oak',i===6?0xc9a24a:0xe0d8c4,lean*.3,.6,.035,.32,.22,.03)
  const n=String(i+1),seg={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'},p={a:[0,.075,.06,.012],b:[.03,.04,.012,.07],c:[.03,-.03,.012,.07],d:[0,-.07,.06,.012],e:[-.03,-.03,.012,.07],f:[-.03,.04,.012,.07],g:[0,.003,.06,.012]};for(const [k,c] of [...n].entries())for(const s of seg[c]){const [u,v,w,h]=p[s];m.box('plain',0x2a2420,lean*.3+(k-(n.length-1)/2)*.1+u,.705+v-h/2,.052,w,h,.004)}}
 for(let x=-44;x<44;x+=4.4)for(const f of [-1,1]){const z=-3+f*2;b.cord([[x,G(x,z)+.3,z],[x+2.2,G(x+2.2,z)+.22,z],[x+4.4,G(x+4.4,z)+.3,z]],.008,0xb59a6a,4)}
 yield
 // Lot 7. Somebody was about to sit down.
 {const c=cabin,m=b.at(c.x,c.y,c.z,c.a);house_(m,{w:c.w,d:c.d,h:2.5,holes:[{side:'f',at:-1.2,w:1.15,y0:0,y1:2.08,kind:'door',dye:0x3f5f6b,ajar:-1.9},{side:'f',at:1.7,w:1.1,y0:.95,y1:1.95,kind:'window',lit:false,dye:0x3f5f6b},{side:'r',at:.3,w:1,y0:.95,y1:1.9,kind:'window',lit:false,dye:0x3f5f6b},{side:'l',at:.4,w:1,y0:.95,y1:1.9,kind:'window',lit:false,dye:0x3f5f6b}],chimney:{x:c.w/2-.2,z:-1.2},porch:1.5,seed:5,lit:false,tints:[0x9a8a72,0x8c7d66,0xa3937a,0x7f715c]})
  m.put('table',1.2,0,-.3,0,1.15);for(const f of [-1,1]){m.put('plates',1.2+f*.55,.58,-.3,0,1);m.put('goblet',1.2+f*.4,.58,-.55,0,1)}m.put('candlestick',1.2,.58,-.3,0,1.1);m.put('loaf',1.1,.58,-.08,.6,1,0x8a8578);chair(m,2.25,0,-.2,-PI/2-.5);chair(m,-.1,.2,-.1,1.2,{pitch:1.5});m.put('tomes',1.3,.58,.12,.2,.9)
  m.put('bed',-2.3,0,-1.4,PI,.95);m.put('jug',2.5,1.15,-1.9,1,1);m.put('frame',-.4,1.5,-2.33,0,1);m.put('broom',.4,0,-2.2,.2,1);m.lamp(-1.2,2.1,4.1,.55,{glow:0});m.put('bucket',-2.6,0,3.3,1,1)}
 yield
 // Lot 12. A chimney, and the front door.
 chimney(b,2,-15,5.2,{w:1.7,d:1.3,hearths:[.1],broken:1.1,seed:31});for(let i=0;i<14;i++){const x=-1.2+6.4*hash(i,1),z=-15.6+5*hash(i,2);log(b,[x,G(x,z)+.08,z],[x+2*(hash(i,3)-.5),G(x,z)+.12+.3*hash(i,4),z+2*(hash(i,5)-.5)],.07,{tint:char[i%4],end:0x1c1714,sides:6})}
 {const y=G(4.6,-10.8),m=b.at(4.6,y+.06,-10.8,.5);m.box('oak',0x3f6b5a,0,0,0,1.0,.07,2.1);for(const z of [-.5,.5])for(const x of [-.24,.24])m.box('oak',0x35594b,x,.07,z,.34,.012,.78)}
 const knob=part(m=>m.round('brass',gilt,0,0,0,.055,.09,.05,12),4.6+.4*cos(.5)+.05*sin(.5),G(4.6,-10.8)+.12,-10.8-.4*sin(.5))
 set(kit,ironbed(b,-.6,G(-.6,-11.6),-11.6,.7,{roll:.1}));b.put('pot',2.1,G(2.1,-13.8)+.02,-13.8,1,.8)
 // Lot 19. They got as far as the rafters, and a tree got further.
 {const f=frame,y=G(f.x,f.z),m=b.at(f.x,y,f.z,f.a),W=3.4,D=2.6,H=2.7,t=[0xa8987e,0x9a8b72,0xb0a085];for(const [i,[x,z]] of [[-W,-D],[0,-D],[W,-D],[-W,D],[0,D],[W,D]].entries())m.box('oak',t[i%3],x,-.3,z,.16,H+.3,.16);for(const z of [-D,D])m.box('oak',t[1],0,H,z,2*W+.3,.18,.18);for(const x of [-W,W])m.box('oak',t[2],x,H-.18,0,.16,.18,2*D);for(let i=0;i<6;i++){const x=-W+i*W/2.5;m.beam('oak',t[i%3],[x,H+.1,-D-.3],[x,H+2.1,.02],.1,.16);if(i!==3)m.beam('oak',t[(i+1)%3],[x,H+.1,D+.3],[x,H+2.1,-.02],.1,.16)}for(const x of [-W,W])m.beam('oak',t[0],[x,.2,-D],[x,H-.2,-D*.1],.1,.12)
  m.put('ladder',-W-.1,0,.6,PI/2,1.3);m.put('hammer',-1.4,.03,1.2,.8,1,null,PI/2);m.put('saw',.9,.05,1.7,2,1,null,0,PI/2);for(let i=0;i<7;i++)m.at(1.7,.05+.06*i,-1.4,.06*(hash(i,1)-.5)).box('oak',t[i%3],0,0,0,.24,.05,3)
  // The birch in the middle of the parlour.
  const birch=(p,q,r0,r1)=>m.tube('birch' in m.batches?'birch':'plain',0xe4ddd0,[p,mix(p,q,.5).map((v,i)=>v+(i-1?.08:0)),q],s=>r0+(r1-r0)*s,8);birch([.6,-.3,-.4],[.9,6.2,-.6],.15,.06);birch([.8,3.2,-.5],[2.1,5.4,.4],.06,.025);birch([.85,3.9,-.5],[-.6,5.9,-1.4],.055,.02);for(let i=0;i<14;i++)m.box('plain',0x2f2a26,.6+.045*i*.3+.1*(hash(i,1)-.5),.3+i*.4,-.26,.13*hash(i,3)+.05,.025,.02)
  for(let i=0;i<130;i++){const k=hash(i,1)*tau,r=1.9*sqrt(hash(i,2)),x=.9+r*sin(k),z=-.5+r*cos(k),yy=4.2+2.9*hash(i,3)-.3*r,s=.42+.25*hash(i,4),a=hash(i,5)*tau;{const q=m.at(x,yy,z,a),l=(hash(i,6)-.5)*1.5,e=(hash(i,7)-.5)*.9;q.face('bough',[0x8aa04e,0x9ab05a,0x7a9244][i%3],[-s*.6,-s*.5+e*s*.5,-l*s*.5],[s*.6,-s*.5-e*s*.5,-l*s*.5],[s*.6,s*.5-e*s*.5,l*s*.5],[-s*.6,s*.5+e*s*.5,l*s*.5])}}}
 yield
 // The boathouse, and its door.
 {const H=house,y=H.y,W=H.w/2,D=H.d/2,hgt=3.2
  for(const x of [-W+.9,W-.7])for(const z of [-3,0,3]){const X=H.x+x,Z=H.z+z,g=G(X,Z);crib(b,X,Z,1.5,1.8,g-.3,y-.2,{seed:round(x*3+z)})}
  const m=b.at(H.x,y,H.z);for(let i=0;i<round(H.d/.24);i++){const z=-D+(i+.5)*H.d/round(H.d/.24);m.box('oak',grey[i%4],-W+1.02,-.05,z,1.95,.05,.23,.74);m.box('oak',grey[(i+2)%4],W-.72,-.05,z,1.4,.05,.23,.74);for(const f of [-1,1])m.box('oak',[0x7d4a3a,0x74443a,0x85523f][(i*5+f)%3]||0x7d4a3a,f*W,-.7,z,.06,hgt+.7,.235,.8)}for(let i=0;i<8;i++)m.box('oak',grey[i%4],0,-.05,-D+.1+i*.22,H.w,.05,.21,.74)
  for(let i=0;i<round(H.w/.24);i++){const x=-W+(i+.5)*H.w/round(H.w/.24),t=1-abs(x)/W;m.box('oak',[0x7d4a3a,0x74443a,0x85523f][i%3],x,abs(x)<1.05?2.2:-.5,-D,.235,abs(x)<1.05?hgt-2.2+1.7*t:hgt+.5+1.7*t,.06,.8);m.box('oak',[0x7d4a3a,0x74443a,0x85523f][(i+1)%3],x,abs(x)<2.1?2.7:-.7,D,.235,abs(x)<2.1?hgt-2.7+1.7*t:hgt+.7+1.7*t,.06,.8)}
  for(const f of [-1,1]){const E=[[f*(W+.4),hgt-.18,-D-.5],[f*(W+.4),hgt-.18,D+.5],[0,hgt+1.78,-D-.5],[0,hgt+1.78,D+.5]];shingles(m,...E,{seed:3+f});m.face('oak',0x5f4f3e,...(f>0?[E[0],E[1],E[3],E[2]]:[E[1],E[0],E[2],E[3]]),.6);m.beam('oak',0xe0d8c4,[f*(W+.42),hgt-.2,D+.5],[0,hgt+1.8,D+.5],.05,.2)}
  for(const z of [-2.6,.4,3.2])m.beam('oak',0x6b5a48,[-W,hgt-.2,z],[W,hgt-.2,z],.14,.16);for(let i=0;i<3;i++)m.beam('oak',0xb08a5c,[-.9+i*.3,hgt-.02,-3],[-.8+i*.3,hgt-.02,3.4],.07,.05);m.put('coil',-W+.5,0,-2.6,1,.9);m.put('netheap',W-.6,0,-1.6,.4,.8);m.put('anchor',W-.5,0,2,.6,.5);m.lamp(-W+.35,2.3,1.6,.6,{glow:0})
  rowboat(kit,H.x+.5,H.z+.3,.02,{L:4.4,paint:0xb9b19c,trim:0x7d4a3a,y:-2.34,oars:false})
  dock(b,[H.x,H.z-D-5.2],[H.x,H.z-D],2,.02,G,{posts:2.4,seed:2,y1:y});dock(b,[H.x-2.7,H.z+D],[H.x-2.7,H.z+D+5],1.8,y,G,{cribs:3.4,seed:7})}
 const leaf=part(m=>{const w=2.05,h=3.0;for(let i=0;i<9;i++)m.box('oak',[0x8a5442,0x7d4a3a,0x935d49][i%3],(i+.5)*w/9,-.75,0,w/9-.012,h,.05,.8);for(const y of [-.45,1.75])m.box('oak',0x5f3a2d,w/2,y,.05,w-.06,.14,.05);m.beam('oak',0x5f3a2d,[.1,-.4,.05],[w-.1,1.8,.05],.05,.13);for(const y of [-.4,1.82])m.box('plain',iron,.5,y,.085,1,.06,.012)},house.x-2.08,house.y,house.z+house.d/2+.02);leaf.userData.moves=true
 {const m=b.at(house.x+2.08,house.y,house.z+house.d/2+.02,.5);const w=2.05;for(let i=0;i<9;i++)m.box('oak',[0x8a5442,0x7d4a3a,0x935d49][i%3],-(i+.5)*w/9,-.75,0,w/9-.012,3-.3*hash(i,2),.05,.8);m.beam('oak',0x5f3a2d,[-.1,1.8,.05],[-w+.1,-.4,.05],.05,.13)}
 {const x=8,z=15,y=G(x,z);for(const f of [-1,1])log(b,[x+f*1.3,y-.5,z-.1],[x+f*1.3,y+2.4,z-.1],.07,{tint:peeled[0]})
  sign(kit,'CALDER ISLAND ESTATES\n29 LOTS',{x,y:y+1.75,z,w:3,h:1.05,size:.5,wood:['#efe6d0','#dccfb2'],ink:'#2f5a4a',double:false});sign(kit,'ONLY A FEW LEFT',{x:x+.15,y:y+1.0,z:z+.05,a:.03,w:1.9,h:.32,size:.68,wood:['#c8503a','#a03c2c'],ink:'#fff3dc',double:false})}
 let creak=3,swing=0
 return {update(o){
   const off=silenced(o.state,'lots.hinge'),v=-.95+.42*sin(o.t*.62)+.12*sin(o.t*1.37+1);leaf.rotation.y=v;knob.visible=!o.found('knob')
   creak-=o.dt;if(!off&&creak<0&&o.d<150){creak=5.1+2*hash(o.t,3);const w=kit.toWorld(house.x-2,house.z+house.d/2);o.g.sound?.emit('isle-oldman',{at:{x:w.x,y:kit.site.y,z:w.z},v:.85})}
  }}
}

// --- By Order
export function* notice(kit){
 const {b,ground:G}=kit;for(const f of [-1,1]){log(b,[f*.78,G(f*.78,0)-.6,0],[f*.8,2.25,0],.07,{tint:peeled[1]});b.box('oak',0x4a3a2c,f*.8,2.22,0,.2,.05,.2)}
 b.box('oak',0x6b5a48,0,.82,-.03,1.62,1.36,.05);b.box('oak',0x4a3a2c,0,2.2,0,1.9,.07,.3)
 const o=sign(kit,'',{x:0,y:1.5,z:.03,w:1.56,h:1.26,wood:['#e9dfc6','#d3c5a4'],double:false,px:640,draw(g,W,H){
  g.fillStyle='#7a2418';g.textAlign='center';g.font='700 104px Cinzel, Georgia';g.fillText('NOTICE',W/2,92);g.fillRect(W*.14,142,W*.72,5);g.fillStyle='#2f2620';g.font='600 47px Cinzel, Georgia'
  ;['PERSONS ARE ADVISED','NOT TO LAND ON, CAMP ON,','BUILD ON, OR SPEAK ILL OF','THESE ISLANDS'].forEach((s,i)=>g.fillText(s,W/2,204+i*62,W*.9));g.font='italic 40px Lora, Georgia';g.fillText('By Order',W/2,470)
  g.save();g.translate(W/2,H-72);g.rotate(-.03);g.fillStyle='#4a5560';g.font='italic 50px "Segoe Print", "Bradley Hand", Georgia';g.fillText({great:'They mean it',little:'Then it did',newman:'Left boot still there',calder:'29 LOTS FOR SALE',rankin:'Nothing has EVER happ—'}[kit.site.isle],0,0,W*.86);g.restore()
  g.globalAlpha=.16;for(let i=0;i<60;i++){g.fillStyle=i%2?'#5a4428':'#fff';g.beginPath();g.ellipse(W*hash(i,1),H*hash(i,2),4+26*hash(i,3),3+14*hash(i,4),i,0,7);g.fill()}g.globalAlpha=1}})
 return {update(){}}
}
