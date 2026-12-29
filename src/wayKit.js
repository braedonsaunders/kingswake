import {sides,iron,brass} from './portsMason.js'
import {hash,add,norm,lathe} from './timbers.js'
import {log,shingles,grey,peeled} from './backwoods.js'
import {haystack,fork} from './farmYard.js'
import {plant} from './portsGreens.js'
import {seeded} from '../shared/rules.js'
// What is needed again and again along the roads: board walls with holes in
// them, roofs, rail fences, straw, wheels, harness, a line of washing.
const {sin,cos,PI,min,max,abs,floor,round,hypot,ceil}=Math
export const each=(n,f)=>{for(let i=0;i<n;i++)f(i)}
export const barnRed=[0x8e3f30,0x823829,0x994a38,0x7a3527],silver=grey,tarred=[0x4a4038,0x413830,0x544a40,0x3a322b],white=[0xe9e2d2,0xded6c4,0xf0eadb,0xd6cdba],sawn=[0xc79c66,0xb98c56,0xd3aa75,0xaf8350]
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
export function roofX(b,profile,x0,x1,o={}){roofZ(b.at(0,0,0,PI/2),profile,x0,x1,o)}
// One slope: its eave runs along z at ax,ay and its top at bx,by.
export function lean(b,[ax,ay,az],[bx,by,bz],{seed=1,colours}={}){
 const L=[[ax,ay,az],[ax,ay,bz],[bx,by,az],[bx,by,bz]]
 shingles(b,L[0],L[1],L[2],L[3],{seed,colours})
 const under=[L[0],L[1],L[3],L[2]],n=(L[1][2]-L[0][2])*(L[2][0]-L[0][0]);n>0?b.face('oak',0x6b5a45,...under,.6):b.face('oak',0x6b5a45,...[...under].reverse(),.6)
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
// Washing on a line between two poles, x and z of each.
export function washing(b,ground,[x0,z0],[x1,z1],{n=6,seed=1,colours=[0xf6f1e4,0xe9e2d0,0xb9473a,0x55738c,0xf3ecdc,0x8a9a62]}={}){
 const h=2.0,y0=ground(x0,z0),y1=ground(x1,z1),L=hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),at=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t+h-.24*sin(t*PI),z0+(z1-z0)*t]
 for(const [x,z,y] of [[x0,z0,y0],[x1,z1,y1]]){log(b,[x,y-.3,z],[x,y+h+.16,z],.05,{tint:peeled[1],sides:7});}
 b.cord(Array.from({length:15},(_,i)=>at(i/14)),.008);const d=[(x1-x0)/L,(z1-z0)/L]
 each(n,i=>{const t=(i+.65+.2*hash(i,seed))/(n+.4),w=.45+.45*hash(i,seed+3),H=.55+.55*hash(i,seed+5),c=colours[floor(hash(i,seed+7)*colours.length)],p=at(t),q=at(min(1,t+w/L)),A=[p[0],p[1],p[2]],B=[q[0],q[1],q[2]],C=[q[0]+.02,q[1]-H,q[2]],D=[p[0]-.02,p[1]-H*(.92+.08*hash(i,2)),p[2]]
  for(const [Q,s] of [[[D,C,B,A],.95],[[C,D,A,B],.8]])b.face('washing',c,...Q,s,[s>.9?0:1,1,s>.9?1:0,1,s>.9?1:0,0,s>.9?0:1,0]);for(const e of [A,B])b.box('oak',0xb98d59,e[0],e[1]-.05,e[2],.018,.08,.03)})
}
// Split wood, stacked between two stakes under a strip of bark. L along x.
export function woodstack(b,x,y,z,a,L=3,{h=1.25,seed=1,tones=[0xc79c66,0xb98c56,0xd3aa75,0xaf8350,0x9a7a52]}={}){
 const m=b.at(x,y,z,a),rows=round(h/.15);for(const f of sides)log(m,[f*(L/2+.07),-.3,0],[f*(L/2+.1),h+.2,0],.04,{tint:peeled[2],sides:6})
 for(let j=0;j<rows;j++){let u=-L/2;const o=j%2*.07;while(u<L/2-.05){const r=.062+.03*hash(u*9,j+seed),X=u+r+o*.4;if(X>L/2)break;m.facets('bark',0x7d6a55,X,j*.15,0,.01,.01,.01,3,false);log(m,[X,j*.15+r,-.4+.05*hash(u,j)],[X,j*.15+r,.4+.05*hash(j,u)],r,{tint:0x7d6a55,end:tones[floor(hash(u*5,j)*5)],sides:hash(u,j+2)<.5?4:6,m:'bark'});u+=r*2.02}}
 each(4,i=>m.box('bark',0x8a7862,-L/2+(i+.5)*L/4,rows*.15+.03+.02*(i%2),0,L/4+.08,.03,.95))
}
// A plot of vegetables with a fence that has never stopped a hen.
export function garden(b,ground,x,z,w,d,{seed=1,gate=true}={}){
 for(const [u0,v0,u1,v1] of [[-w/2,-d/2,w/2,-d/2],[-w/2,d/2,w/2,d/2],[-w/2,-d/2,-w/2,d/2],[w/2,-d/2,w/2,gate?-.6:d/2],...(gate?[[w/2,.6,w/2,d/2]]:[])]){const L=hypot(u1-u0,v1-v0),n=round(L/.17);each(n+1,i=>{const t=i/n,u=x+u0+(u1-u0)*t,v=z+v0+(v1-v0)*t,y=ground(u,v);b.round('oak',grey[(i*3)%4],u,y-.1,v,.022,1.02+.16*hash(i,seed),.014,5)});for(const h of [.3,.76]){const A=[x+u0,ground(x+u0,z+v0)+h,z+v0],B=[x+u1,ground(x+u1,z+v1)+h,z+v1];b.beam('oak',grey[1],A,B,.045,.03)}}
 const beds=max(2,round(d/1.1));each(beds,j=>{const v=z-d/2+.7+j*(d-1.2)/(beds-1||1);b.box('plain',0x3a2818,x,ground(x,v)-.04,v,w-.7,.1,.5,.8);each(floor((w-.9)/.55),i=>{const u=x-w/2+.6+i*.55,y=ground(u,v)+.05,k=(j+seed)%5;if(k===0)b.put('cabbage',u,y,v,hash(i,j)*6,1.2+.4*hash(j,i));else if(k===1)plant(b,10,u,y-.03,v,.34,.36,i,{shade:1.1});else if(k===2){if(i%2===0)b.put('pumpkin',u,y,v,hash(i,j)*6,1+.5*hash(i,3))}else plant(b,k===3?2:4,u,y-.03,v,.5+.25*hash(i,j),.5,i,{shade:1})})})
}
// Boards laid lengthwise, each lapping the one below. top is a height or, for a
// gable, [eave,peak]. holes are [x0,x1,y0,y1].
export function clap(m,L,top,holes=[],colour=0xe9e2d2,{z=0,pitch=.17,seed=1,k:tone=1}={}){
 const [h,peak]=Array.isArray(top)?top:[top,top],rows=ceil(peak/pitch)
 each(rows,j=>{
  const y=j*pitch,t=min(peak,y+pitch),half=y<h-.01?L/2:L/2*(1-(y-h)/(peak-h||1)),k=(.9+.12*hash(j,seed))*tone;if(half<.06)return
  let runs=[[-half,half]];for(const o of holes)if(t>o[2]+.02&&y<o[3]-.02)runs=runs.flatMap(([p,q])=>[[p,min(q,o[0])],[max(p,o[1]),q]].filter(([u,v])=>v-u>.03))
  const up=y<h-.01?half:max(0,L/2*(1-(t-h)/(peak-h||1)))
  for(const [p,q] of runs){const P=p===-half?-up:p,Q=q===half?up:q;m.face('plain',colour,[p,y,z+.034],[q,y,z+.034],[Q,t,z+.008],[P,t,z+.008],k);m.face('plain',colour,[p,y,z],[q,y,z],[q,y,z+.034],[p,y,z+.034],k*.5)}
 })
}
// A window in a frame house, and a door that is shut.
export function sash(m,x,y,w,h,{trim:c=0xf5efe0,lit=true,shutters,dye=0x3a5a3c,z=0,broken}={}){
 m.box('oak',c,x,y-.09,z+.03,w+.24,.08,.15);m.box('oak',c,x,y+h,z+.03,w+.24,.11,.11);for(const f of sides)m.box('oak',c,x+f*(w/2+.05),y,z+.03,.1,h,.09)
 m.panel(lit?'lit':'pane',lit?0xffcf98:0x6f8a92,x,y,z+.012,w,h);m.box('oak',c,x,y,z+.025,.035,h,.03);m.box('oak',c,x,y+h/2-.02,z+.03,w,.04,.04);if(broken)m.box('oak',grey[1],x,y+h*.35,z+.07,w+.3,.16,.03)
 if(shutters)for(const f of sides){const X=x+f*(w/2+.1+w*.25);m.box('oak',dye,X,y-.02,z+.03,w*.47,h+.04,.035,.86);each(5,i=>m.box('oak',dye,X,y+.06+i*h*.19,z+.05,w*.34,h*.12,.02,.66))}
}
export function shutDoor(m,x,w,h,colour,{trim:c=0xf5efe0,z=0,light=0,panels=true}={}){
 m.box('oak',c,x,0,z+.02,w+.28,h+.14,.08);m.box('oak',colour,x,.02,z+.05,w,h,.08)
 if(panels)for(const f of sides)for(const [y,H] of [[.16,.7],[1.05,h-1.35-light]])if(H>.1)m.box('oak',colour,x+f*w*.24,y,z+.085,w*.36,H,.025,.66)
 if(light)m.panel('lit',0xffcf98,x,h-light-.08,z+.093,w-.2,light);m.round('brass',brass,x+w/2-.12,.98,z+.12,.035,.05,.03,8);m.box('rock',0xa9a093,x,-.22,z+.32,w+.4,.24,.55)
}
// A frame house: a ridge along x or along z, lapped boards, corner posts, a
// stone footing. holes: {side:'f|b|l|r',at,w,y0,y1,kind:'door'|'window'|'open'}
export function* frameHouse(b,{w,d,h=2.8,rise=2.2,along='x',wall=0xe9e2d2,trim:c=0xf5efe0,roof=[0x6f665c,0x645b52,0x7b7166,0x5c544b],holes=[],dye=0x3a5a3c,shutters=true,lit=true,over=.4,base=.4,seed=1,chimneys=[],brick=false}){
 const X=w/2,Z=d/2;b.box('rock',0xaca496,0,-base-1,0,w+.12,base+1,d+.12,.76)
 const hollow=holes.some(o=>o.kind==='open');if(!hollow)b.box('plain',0x4a4036,0,0,0,w-.06,h,d-.06,.6)
 for(const [side,L,D,a] of [['f',w,Z,0],['b',w,Z,PI],['l',d,X,-PI/2],['r',d,X,PI/2]]){
  const m=b.at(0,0,0,a).at(0,0,D),mine=holes.filter(o=>o.side===side),gable=along==='x'?a%PI!==0:a%PI===0
  clap(m,L,gable?[h,h+rise]:h,mine.map(o=>[o.at-o.w/2,o.at+o.w/2,o.y0||0,o.y1]),wall,{seed:seed+L})
  for(const f of sides)m.box('oak',c,f*(L/2-.05),0,.025,.15,h,.07);m.box('oak',c,0,-.04,.03,L+.08,.16,.09)
  for(const o of mine)if(o.kind==='door')shutDoor(m,o.at,o.w,o.y1,o.dye||dye,{trim:c,light:o.light||0});else if(o.kind==='open')trim(m,[o.at-o.w/2,o.at+o.w/2,o.y0||0,o.y1],c,{sill:false});else sash(m,o.at,o.y0,o.w,o.y1-o.y0,{trim:c,lit:lit&&o.lit!==false,shutters:shutters&&!o.plain,dye,broken:o.broken})
 }
 yield
 const k=along==='x'?Z:X,E=along==='x'?X:Z,m=along==='x'?b.at(0,0,0,PI/2):b,s=rise/k;roofZ(m,[[k+.5,h-.5*s+.06],[0,h+rise+.06]],-E-over,E+over,{seed,colours:roof,edge:c});m.box('oak',0x5f564c,0,h+rise+.06,0,.3,.06,E*2+over*2)
 for(const [x,z,y] of chimneys){b.box('brick',0x9a5a44,x,h*.6,z,.62,h*.4+rise+(y||.9),.62,.8);b.box('brick',0x8a4f3c,x,h+rise+(y||.9)-.02,z,.74,.12,.74,.8);b.round('plain',0x15110e,x,h+rise+(y||.9)+.11,z,.16,.03,.16,8);if(lit)b.effect('smoke',x,h+rise+(y||.9)+.25,z,.38,.28)}
}
// A gallery along the front of a house: floor, posts, a rail, a roof.
export function gallery(b,w,z0,deep,{h=2.35,wall=3,trim:c=0xf5efe0,roof,posts=4,step=0,gap=1.5,floor:y=0,rail=true,seed=1,down=.5}={}){
 const X=w/2,n=round(w/.2);each(n,i=>b.box('oak',grey[i%4],-X+(i+.5)*w/n,y-.07,z0+deep/2,w/n-.012,.065,deep));b.box('oak',c,0,y-.28,z0+deep-.02,w,.21,.05)
 const at=Array.from({length:posts},(_,i)=>-X+.1+i*(w-.2)/(posts-1));for(const x of at){b.box('oak',c,x,y-1.2,z0+deep-.08,.13,h+1.2,.13);for(const f of sides)if(abs(x+f*.4)<X)b.beam('oak',c,[x,y+h-.42,z0+deep-.08],[x+f*.34,y+h-.05,z0+deep-.08],.07)}
 b.box('oak',c,0,y+h-.05,z0+deep-.08,w+.2,.15,.13)
 if(rail)for(let i=0;i+1<at.length;i++){const [p,q]=[at[i],at[i+1]],mid=(p+q)/2;if(abs(mid-step)<gap*.6||step>p&&step<q)continue;for(const v of [.14,.84])b.box('oak',c,mid,y+v,z0+deep-.08,q-p-.12,.07,.07);each(floor((q-p)/.2),k=>b.box('oak',c,p+.18+k*.2,y+.18,z0+deep-.08,.045,.68,.035))}
 const a=[-X-.35,y+h+.08,z0+deep+.4],e=[X+.35,y+h+.08,z0+deep+.4],p=[-X-.35,y+wall,z0],q=[X+.35,y+wall,z0];shingles(b,a,e,p,q,{seed:seed+9,colours:roof});b.face('oak',0x8a7a64,p,q,e,a,.6)
 if(step!==null)each(ceil(down/.2),i=>b.box('oak',grey[i%4],step,y-.24-.2*i,z0+deep+.18+.27*i,gap,.055,.3))
}
// Lamps are for the evening. By day they only keep the corners from going black.
export const dimmed=lights=>{const all=lights.filter(l=>!l.sun).map(l=>[l,l.power||9]);return ({night=0})=>{for(const [l,p] of all)l.power=p*(.22+.78*night)}}
