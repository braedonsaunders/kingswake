import {sides,iron,brass} from './portsMason.js'
import {hash,add,lathe} from './timbers.js'
import {log,shingles,grey} from './backwoods.js'
import {haystack,fork} from './farmYard.js'
import {seeded} from '../shared/rules.js'
// What is needed again and again along the roads: board walls with holes in
// them, roofs, rail fences, straw, wheels, harness, a line of washing.
const {sin,cos,PI,min,max,floor,round,hypot}=Math
export const each=(n,f)=>{for(let i=0;i<n;i++)f(i)}
export const barnRed=[0x8e3f30,0x823829,0x994a38,0x7a3527],silver=grey,sawn=[0xc79c66,0xb98c56,0xd3aa75,0xaf8350]
const straws=[0xd9b25c,0xcaa14c,0xe6c676,0xbf9440,0xd3aa58],hays=[0xa9a058,0x968f4a,0xbcae68,0x87843f,0xb1a35a]
// Nobody paints a barn on the inside.
const raw=[0x9c8468,0x8c755b,0xaa9274,0x7f694f],paint=tone=>tone===silver||tone===sawn?null:raw
function plank(m,c,back,x,y,z,w,hl,hr,d,shade){
 const l=x-w/2,r=x+w/2,f=z+d/2,k=z-d/2;if(hl<=y+.01&&hr<=y+.01)return;hl=max(hl,y+.01);hr=max(hr,y+.01)
 m.face('oak',c,[l,y,f],[r,y,f],[r,hr,f],[l,hl,f],shade);m.face('oak',back,[r,y,k],[l,y,k],[l,hl,k],[r,hr,k],shade);m.face('oak',c,[r,y,f],[r,y,k],[r,hr,k],[r,hr,f],shade*.8);m.face('oak',c,[l,y,k],[l,y,f],[l,hl,f],[l,hl,k],shade*.8);m.face('oak',c,[l,hl,f],[r,hr,f],[r,hr,k],[l,hl,k],1)
}
// Upright boards from -L/2 to L/2 in the frame's own xy. holes are [x0,x1,y0,y1].
export function boards(m,L,top,holes=[],tone=silver,{seed=1,y=-.04,at=0,wide=.2,t=.035,batten,inner=paint(tone)}={}){
 const rng=seeded(seed*7919+3),roof=typeof top==='function'?top:()=>top;let x=-L/2
 while(x<L/2-.02){
  const W=min(wide*(.8+.55*rng()),L/2-x),mid=x+W/2,H=roof(mid),c=tone[floor(rng()*tone.length)],s=.62+.24*rng()
  let from=y;const cut=holes.filter(o=>mid>o[0]&&mid<o[1]).sort((a,b)=>a[2]-b[2])
  for(const o of [...cut,null]){const back=inner?inner[floor(hash(mid*31,seed)*4)]:c;if(o){if(min(o[2],H)-from>.04)plank(m,c,back,mid,from,at,W-.013,min(o[2],H),min(o[2],H),t,s);from=max(from,o[3])}else if(H-from>.02||max(roof(x),roof(x+W))-from>.04)plank(m,c,back,mid,from,at,W-.013,roof(x),roof(x+W),t,s)}
  if(batten&&!cut.length&&x>-L/2+.1)m.box('oak',tone[floor(rng()*tone.length)],x,y,at+t*.9,.05,H-y,.022,s*.95)
  x+=W
 }
}
// A frame round a hole, on the outside.
export function trim(m,[x0,x1,y0,y1],colour=0xd9cdb4,{z=.03,w=.13,sill=y0>.1,bars=0,pane,door}={}){
 for(const x of [x0-w/2,x1+w/2])m.box('oak',colour,x,y0-.02,z,w,y1-y0+.04,.05)
 m.box('oak',colour,(x0+x1)/2,y1,z,x1-x0+w*2+.08,w,.06);if(sill)m.box('oak',colour,(x0+x1)/2,y0-.09,z+.02,x1-x0+w*2+.06,.08,.1)
 if(pane){m.panel(pane,pane==='lit'?0xffcf98:0x6f8a92,(x0+x1)/2,y0,0,x1-x0,y1-y0);const n=m.at((x0+x1)/2,0,0,PI);n.panel(pane,pane==='lit'?0xffcf98:0x6f8a92,0,y0,0,x1-x0,y1-y0)}
 for(let i=1;i<=bars;i++)m.box('oak',colour,x0+(x1-x0)*i/(bars+1),y0,.01,.035,y1-y0,.04);if(bars)m.box('oak',colour,(x0+x1)/2,(y0+y1)/2-.017,.01,x1-x0,.035,.04)
}
// A door of boards on its own hinge. a is how far open, x the hinge.
export function door(m,x,w,h,colour,{a=0,z=.04,f=1,y=.02,cross=true,strap=true}={}){
 const d=m.at(x,y,z,-f*a),n=max(3,round(w/.24));each(n,i=>d.box('oak',colour,f*(i+.5)*w/n,0,0,w/n-.01,h,.045,.74+.16*hash(i,h)))
 for(const s of [1,-1]){const q=s*.034;for(const t of [.09,.5,.88])d.box('oak',colour,f*w/2,h*t,q,w-.06,.13,.026,.95);if(cross)d.beam('oak',colour,[f*.08,h*.13,q],[f*(w-.08),h*.52,q],.11,.024)}
 if(strap)for(const t of [.13,.92])d.box('plain',iron,f*w*.32,h*t-.02,.052,w*.62,.045,.012)
 d.round('plain',iron,f*(w-.14),h*.46,.05,.03,.12,.03,7)
}
// A roof with its ridge along z. profile runs from the eave to the ridge as [x,y].
export function roofZ(b,profile,z0,z1,{seed=1,colours,under=0x6b5a45,edge=0x7a6751,f:only}={}){
 for(const f of only?[only]:sides)for(let k=0;k+1<profile.length;k++){
  const [x0,y0]=profile[k],[x1,y1]=profile[k+1],a=[f*x0,y0,z0],e=[f*x0,y0,z1],p=[f*x1,y1,z0],q=[f*x1,y1,z1]
  shingles(b,a,e,p,q,{seed:seed+k*3+f,colours});f>0?b.face('oak',under,a,e,q,p,.62):b.face('oak',under,e,a,p,q,.62)
  for(const z of [z0,z1])b.beam('oak',edge,[f*x0,y0-.05,z],[f*x1,y1-.05,z],.05,.18)
 }
}
// Posts and three rails along a line of points on the ground.
export function rails(b,ground,points,{gap=2.5,h=1.18,tone=silver,sag=true,seed=1,rows=[.3,.68,1.06]}={}){
 for(let k=0;k+1<points.length;k++){
  const [x0,z0]=points[k],[x1,z1]=points[k+1],L=hypot(x1-x0,z1-z0),n=max(1,round(L/gap)),at=i=>[x0+(x1-x0)*i/n,z0+(z1-z0)*i/n]
  each(n+1,i=>{const [x,z]=at(i),y=ground(x,z);if(i<n||k===points.length-2)log(b,[x,y-.4,z],[x+.03*(hash(i,seed)-.5),y+h+.1*hash(i,k),z],.075,{tint:tone[(i+k)%tone.length],sides:7})
   if(i<n){const [u,w]=at(i+1),v=ground(u,w);rows.forEach((r,j)=>log(b,[x,y+r+.04*(hash(i,j)-.5),z],[u,v+r+.05*(hash(i+1,j+3)-.5),w],.045,{tint:tone[(i+j)%tone.length],sides:6,end:null}))}})
 }
}
// Straw underfoot, thrown down by the armful.
export function strawFloor(b,x,z,w,d,{y=.012,n=round(w*d*16),tones=straws,seed=1}={}){
 each(n,k=>{const u=x+(hash(k,seed)-.5)*w,v=z+(hash(k,seed+1)-.5)*d,a=hash(k,seed+2)*7,l=.14+.2*hash(k,seed+3),s=[-cos(a)*.011,0,sin(a)*.011],p=[u,y+.03*hash(k,4),v],i=b.vertex('straw',tones[k%5],add(p,s,-1),[0,1,0],.1,0,.75),j=b.vertex('straw',tones[k%5],add(p,s),[0,1,0],.14,0,.75),q=b.vertex('straw',tones[k%5],[u+l*sin(a),y+.05*hash(k,5),v+l*cos(a)],[0,1,0],.12,.4,1.05);b.link('straw',i,j,q)})
}
export const hayHeap=(b,x,y,z,R,H,seed=1,tones=hays)=>haystack(b,R,H,0,{seed,x,y,z,tones})
export {fork}
// A collar on its peg, and the rest of a set of harness under it.
export function collar(b,x,y,z){const m=b.at(x,y,z);m.tube('oak',0x4a2a18,Array.from({length:15},(_,i)=>{const a=i/14*2*PI;return [.17*sin(a)*(1+.18*cos(a)),-.24+.27*cos(a),.05]}),.055,7);m.tube('brass',brass,Array.from({length:13},(_,i)=>{const a=-.4+i/12*(2*PI-2.4)+1.6;return [.19*sin(a),-.24+.29*cos(a),.1]}),.013,5);m.round('oak',0x7a5a3a,0,.02,.02,.03,.03,.12,7)}
export function bridle(b,x,y,z){const m=b.at(x,y,z);for(const f of sides)m.cord([[0,0,.04],[f*.1,-.18,.06],[f*.13,-.42,.05],[f*.07,-.62,.05],[0,-.66,.05]],.011,0x4a2a18);m.cord([[0,-.02,.05],[.05,-.5,.09],[-.02,-.95,.07],[.06,-1.1,.05]],.009,0x5a3420);m.tube('brass',brass,[[-.13,-.42,.05],[0,-.44,.1],[.13,-.42,.05]],.009,5)}
export function saddle(b,x,y,z,a=0){const m=b.at(x,y,z,a);m.beam('oak',0x7a5a3a,[0,-.06,-.34],[0,-.06,.36],.09);lathe(m,'oak',0x5a2e1a,0,-.02,0,[[.27,-.24],[.29,-.1],[.24,.03],[.1,.08],[.001,.09]],12);m.box('oak',0x4a2415,0,.05,-.2,.3,.12,.07);m.box('oak',0x4a2415,0,.05,.2,.16,.1,.06);for(const f of sides){m.cord([[f*.27,-.12,.02],[f*.31,-.48,.03]],.012,0x4a2a18);m.tube('plain',iron,[[f*.31,-.48,.09],[f*.31,-.6,.08],[f*.31,-.6,-.03],[f*.31,-.48,-.04]],.011,5)}}
// A wheel on its rim, for leaning on things. a: turned, tilt: how far over.
export function wheelOff(b,x,y,z,r,{a=0,lie=0,spokes=12,tone=0x8a633c,tyre=iron}={}){
 const m=b.at(x,y,z,a),P=(q,k,o=0)=>{const u=k*cos(q),v=k*sin(q);return [u,(lie>1.5?.06:r*cos(lie))+v*cos(lie)+o*sin(lie),-v*sin(lie)+o*cos(lie)]}
 const ring=(k,n=24)=>Array.from({length:n+1},(_,i)=>P(i/n*2*PI,k))
 m.tube('oak',tone,ring(r-.05),.045,6);if(tyre!==null)m.tube('plain',tyre,ring(r-.012),.02,5);each(spokes,i=>m.beam('oak',tone,P(i/spokes*2*PI,.05),P(i/spokes*2*PI,r-.05),.04,.03));m.beam('oak',0x5f4128,P(0,0,-.12),P(0,0,.12),.15)
}
// A window in a frame house, and a door that is shut.
// Lamps are for the evening. By day they only keep the corners from going black.
export const dimmed=lights=>{const all=lights.filter(l=>!l.sun).map(l=>[l,l.power||9]);return ({night=0})=>{for(const [l,p] of all)l.power=p*(.22+.78*night)}}
