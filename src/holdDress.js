// What a building gets when it has been done up, and again when it is the
// finest thing for miles: flowers first, because they are free, then paint,
// pennants and a vine that somebody waters. And what the town makes for
// whoever founded it.
import {fittings as craft} from './peoples/fittings.js'
import {Mason,sides,brass,iron} from './portsMason.js'
import {trunk,holdPalette,glow} from './holdWorks.js'
import {stock} from './props.js'
import {plant,windowBox,creeper} from './portsGreens.js'
import {homes,fittings} from '../shared/homes.js'
import {plans,seeded} from '../shared/rules.js'
const {PI,sin,cos,max,hypot,floor,round}=Math
const ash=0xc7a67c,old=0x8d7a66,stone=[0xa7a096,0x928b80,0xb6ab9b,0x857f78],tau=PI*2
export const paints={rust:0xa8412f,lake:0x2d6278,moss:0x4d7a4b,ochre:0xc98a35,plum:0x6b4470,chalk:0xe4dac2}
const cloths=[[paints.rust,0xe6d3a0],[paints.lake,0xe9dcb8],[paints.moss,0xd9b45a],[paints.ochre,0x6b2f28],[paints.plum,0xe0c27a]]
const fresh=(o)=>{o.traverse(m=>{if(m.isMesh)m.userData.localGeometry=true});return o}

// Small flags on a sagging line.
export function bunting(m,a,b,sag,colours,step=.34){
 const L=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=max(3,round(L/step)),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]
 m.cord(Array.from({length:n+1},(_,i)=>at(i/n)),.009)
 for(let i=0;i<n;i++){
  const p=at((i+.14)/n),q=at((i+.86)/n),r=at((i+.5)/n),c=colours[i%colours.length];r[1]-=.27;const off=.02*sin(i*2.1);r[2]+=off;r[0]+=off
  m.face('canvas',c,r,q,p,null,.96);m.face('canvas',c,p,q,r,null,.8)
 }
}
// A lit garland: little lamps between the leaves.
export function garland(m,a,b,sag,every=1.15){
 const L=hypot(b[0]-a[0],b[2]-a[2]),n=max(8,round(L/.22)),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t],ux=(b[0]-a[0])/L,uz=(b[2]-a[2])/L
 m.cord(Array.from({length:n+1},(_,i)=>at(i/n)),.012)
 for(let i=0;i<n*2;i++){const p=at((i+.5)/(n*2)),k=i%2?1:-1,h=.13+.05*sin(i*3.7);m.spray(9,p,[p[0]+k*uz*.1+ux*.05,p[1]-h,p[2]-k*ux*.1+uz*.05],[ux*.14,0,uz*.14],[k*uz,.5,-k*ux],{steps:1,color:0x9fbf72,shade:.95})}
 for(let i=1,k=round(L/every);i<k;i++){const p=at(i/k);m.lamp(p[0],p[1]-.02,p[2],.42,{glow:1.5})}
}
// A log chair with a high back, made by people who had never made one.
export function throne(m,rnd,dye=paints.rust){
 for(const s of sides){trunk(m,[s*.29,-.12,-.24],[s*.31,1.34,-.33],.042,rnd,{peeled:true});trunk(m,[s*.29,-.12,.25],[s*.29,.71,.25],.04,rnd,{peeled:true});m.beam('oak',ash,[s*.3,.72,-.27],[s*.3,.7,.33],.1,.035);for(const y of [.18,.4])m.tube('oak',ash,[[s*.29,y,-.24],[s*.29,y,.25]],.02,6)}
 for(const y of [.2,.42])for(const z of [-.24,.25])m.tube('oak',ash,[[-.29,y,z],[.29,y,z]],.022,6)
 for(let i=0;i<4;i++)m.box('oak',i%2?ash:0xb99468,0,.43,-.17+i*.13,.6,.03,.12,.92)
 for(let i=0;i<5;i++){const x=-.2+i*.1,top=1.12+.2*(1-(x/.26)**2);m.box('oak',i%2?ash:0xb99468,x,.52,-.3+.005*i%2,.088,top-.52,.022,.92)}
 m.box('canvas',dye,0,.46,.02,.5,.07,.46,.95);m.box('canvas',dye,0,.62,-.255,.4,.34,.06,.95)
 for(let i=0;i<8;i++){const a=i/8*tau;m.beam('brass',brass,[0,1.13,-.283],[.055*sin(a),1.13+.055*cos(a),-.283],.012)}
}
// Kinds of plant, by their place on the garden sheet.
const [geranium,blush,marigold,snapdragon,daisy,petunia,ivy,,rose,foxglove,hosta,nasturtium]=Array(12).keys()
const beds=[[geranium,daisy,hosta],[petunia,blush,daisy],[marigold,nasturtium,snapdragon],[rose,daisy,foxglove],[blush,snapdragon,hosta]]
// Something climbing a post, or a rope of it hanging from one.
function vine(m,x,y,z,h,rnd){
 m.tube('oak',0x6d5a42,Array.from({length:9},(_,i)=>[x+.075*sin(i*1.5),y-.1+i*h/8,z+.075*cos(i*1.5)]),t=>.016*(1.1-t*.6),5)
 for(let i=0,n=round(h*13);i<n;i++){const a=i*2.4+rnd()*.7,Y=y+.18+h*(i+rnd())/n,s=.26+.16*rnd(),S=sin(a),C=cos(a);m.spray(ivy,[x+.06*S,Y,z+.06*C],[x+.15*S,Y-s,z+.15*C],[C*s*1.05,.1*(rnd()-.5),-S*s*1.05],[S,.35,C],{steps:1,shade:.78+.34*rnd()})}
}
const boxed=(m,x,y,z,w,colour,rnd)=>windowBox(m.at(x,y,z).at(0,0,0),rnd,{dye:colour},w)
// Half a barrel, and what grows in it.
function tub(m,x,y,z,bed,rnd,tall){
 m.put('tub',x,y,z,rnd()*tau,.92)
 for(let i=0;i<9;i++){const a=i*tau/9+rnd()*.4,R=.17,k=bed[i%3],h=(k===hosta?.26:k===foxglove?.62:.36)*(.85+.3*rnd());plant(m,k,x+R*sin(a),y+.24,z+R*cos(a),h,h*(k===hosta?1.6:1.2),a,{lean:.09,shade:.84+.26*rnd(),cross:i%2})}
 if(tall)for(let i=0;i<3;i++)plant(m,i?snapdragon:foxglove,x+(rnd()-.5)*.12,y+.26,z+(rnd()-.5)*.12,.78+.2*rnd(),.52,i*2,{shade:1})
}
const border=(m,g,x,z,bed,rnd,i)=>{const k=bed[(i+floor(rnd()*2))%3],h=(k===hosta?.32:k===foxglove?.85:k===rose?.6:.42)*(.8+.4*rnd());plant(m,k,x,g(x,z)-.04,z,h,h*(k===hosta?1.7:k===foxglove?.7:1.2),rnd()*tau,{shade:.8+.3*rnd()})}
const kerb=(m,g,list,rnd)=>{for(const [x,z,a] of list)m.at(x,g(x,z)-.07,z,a+(rnd()-.5)*.25).box('rock',stone[floor(rnd()*4)],0,0,0,.27+rnd()*.09,.15+rnd()*.05,.17,.86)}
function lamppost(m,g,x,z,h,rnd,out=1){
 const y=g(x,z);trunk(m,[x,y-.4,z],[x,y+h,z],.052,rnd,{peeled:true});m.tube('plain',iron,[[x,y+h-.12,z],[x+out*.16,y+h+.04,z],[x+out*.31,y+h-.03,z]],.014,6);m.lamp(x+out*.31,y+h-.06,z,.78,{glow:2.3})
}

// The front of a house, whose floor stands above the ground.
function house(m,g,b,rnd,dye,bed){
 const plan=homes[b.kind],W=plan.w/2,D=plan.d/2,near=plan.door/2,[main,trim]=dye,fine=b.level>1,roof=(b.kind==='cabin'?2.48:b.kind==='tavern'?2.95:plan.ceiling-.12)
 if(b.kind==='cabin')bunks(m,b.level,rnd)
 // Tubs on either side of the door, and a border along the wall.
 const spots=b.kind==='smithy'?[W-.3,-W+.3]:b.kind==='cabin'?[near+.36,-near-.36]:[near+1.05,-near-1.05]
 for(const x of spots)tub(m,x,g(x,D+.42),D+(b.kind==='tavern'||b.kind==='cottage'?.42:.36),bed,rnd,fine)
 for(const s of sides){const line=[],from=b.kind==='cabin'&&s<0?W:near+.8;for(let x=from;x<W+.1;x+=.31)line.push([s*x,D+.62,0]);kerb(m,g,line,rnd);let i=0;for(let x=from;x<W;x+=.2)border(m,g,s*x+(rnd()-.5)*.08,D+.26+rnd()*.22,bed,rnd,i++)}
 // Round the corner, where the rain comes off the roof.
 for(const s of sides)for(let z=D-.2;z>D-1.5;z-=.24)border(m,g,s*(W+.2+rnd()*.12),z,bed,rnd,floor(z*7)&3)
 // The way in, laid with flat stones.
 for(let i=0;i<5;i++)for(const s of i%2?[-.34,.3]:[0]){const X=s+(rnd()-.5)*.1,Z=D+.5+i*.42+(b.steps||0)*.32;m.at(X,g(X,Z)-.055,Z,rnd()*tau).box('rock',stone[floor(rnd()*4)],0,0,0,.42+rnd()*.14,.09,.34+rnd()*.12,.9)}
 if(b.kind==='cabin'){boxed(m,1.62,.66,D+.22,.8,main,rnd);m.put('bench',-W+.62,g(-W+.6,D+.4),D+.34,0,.95)}
 if(b.kind==='tavern')for(const x of [-2.4,2.4])boxed(m,x,.7,D+.2,1.1,main,rnd)
 if(b.kind==='cottage')boxed(m,1.72,.7,D+.24,.76,main,rnd)
 if(!fine)return
 for(const s of sides)creeper(m.at(s*(W-.24),g(s*W,D)-.1,D+.03),rnd,-.42,.42,roof+.55)
 bunting(m,[-W-.05,roof+.08,D+.3],[0,roof+.02,D+.36],.2,[main,trim]);bunting(m,[0,roof+.02,D+.36],[W+.05,roof+.08,D+.3],.2,[main,trim])
 lamppost(m,g,near+.5,D+1.42,1.75,rnd,-1);lamppost(m,g,-near-.5,D+1.42,1.75,rnd,1)
 if(b.kind==='cabin')m.put('cat',-W+.42,g(-W+.6,D+.4)+.43,D+.36,.5,.82)
}
// Two more beds over the two that were there, and a way up to them.
function bunks(m,level,rnd){
 const f=fittings.cabin
 for(const [i,key] of ['bed','bunk'].entries()){
  if(i>=level)continue
  const [x,z,l,d]=f[key],y=1.42,a=x-l/2,b=x+l/2
  for(const X of [a+.05,b-.05])for(const s of sides)m.box('oak',old,X,0,z+s*(d/2-.05),.085,X<x?2.02:1.86,.085,.86)
  for(const s of sides)m.box('oak',ash,x,y-.03,z+s*(d/2-.03),l-.06,.15,.05,.9)
  for(const X of [a+.05,b-.05])m.box('oak',ash,X,y-.03,z,.05,X<x?.5:.24,d-.1,.86)
  for(let k=0;k<9;k++)m.box('oak',0xb99468,a+.14+k*(l-.28)/8,y,z,.09,.025,d-.1,.8)
  m.box('canvas',0xe6d3ab,x,y+.03,z,l-.12,.15,d-.12,.95);m.box('canvas',0xf0e6cf,a+.24,y+.15,z,.3,.1,d-.26,1)
  const s=i?-1:1,Z=z+s*(d/2+.03),X=b-.42
  for(const q of [-.17,.17])m.beam('oak',old,[X+q,.02,Z+s*.2],[X+q,y+.32,Z],.05,.04);for(let k=0;k<5;k++)m.beam('oak',ash,[X-.19,.26+k*.27,Z+s*(.17-k*.032)],[X+.19,.26+k*.27,Z+s*(.17-k*.032)],.045,.035)
 }
}
// A yard: a kerb round the front of it, a pair of posts with the trade's own
// colours between them, and something growing wherever nobody walks.
function open(m,g,b,rnd,dye,bed){
 const {w,d}=plans[b.kind],W=w/2,D=d/2,fine=b.level>1,[main,trim]=dye,line=[]
 for(let x=-W+.15;x<W-.05;x+=.31)if(Math.abs(x)>.95)line.push([x,D-.04,0])
 for(const s of sides)for(let z=D-.35;z>D-1.7;z-=.31)line.push([s*(W-.04),z,PI/2])
 kerb(m,g,line,rnd)
 for(const s of sides){const x=s*(W-.4);tub(m,x,g(x,D-.45),D-.44,bed,rnd,fine);let i=0;for(let X=W-.8;X>1;X-=.2)border(m,g,s*X,D-.24-rnd()*.1,bed,rnd,i++);for(let z=D-.85;z>D-1.7;z-=.22)border(m,g,s*(W-.2),z,bed,rnd,i++)}
 lamppost(m,g,-W+.18,D-.12,2.05,rnd,1)
 if(!fine)return
 const h=2.75,ya=g(-W+.1,D),yb=g(W-.1,D),top=max(ya,yb)+h
 for(const [s,y] of [[-1,ya],[1,yb]]){const X=s*(W-.02);trunk(m,[X,y-.4,D],[X,top+.24,D],.062,rnd,{peeled:true});m.round('brass',brass,X,top+.24,D,.05,.11,.012,8);vine(m,X,y,D,2.1,rnd)}
 bunting(m,[-W+.02,top,D],[W-.02,top,D],.05*w+.12,[main,trim])
}
export function dressing(b,ground=()=>0){
 const fx={},goods=[],m=new Mason({},fx,0,0,0,0,goods,craft(b.builders)),rnd=seeded(b.id*977+31),dye=m.style.id==='human'?cloths[(b.id*7)%cloths.length]:[m.style.cloth,m.style.rim],bed=beds[(b.id*3)%beds.length];rnd()
 if(b.kind==='well'){for(let i=0;i<26;i++){const a=i/26*tau,R=1.3+rnd()*.14;if(Math.abs(sin(a*2))<.24)continue;border(m,ground,R*sin(a),R*cos(a),bed,rnd,i)}if(b.level>1){for(const s of sides)vine(m,s*.8,ground(s*.8,0),0,2,rnd);lamppost(m,ground,1.25,-1.1,2.1,rnd,-1)}}
 else(homes[b.kind]?house:open)(m,ground,b,rnd,dye,bed)
 const list=m.goods.splice(0),root=fresh(m.finish(holdPalette()));root.name='Done up'
 if(list.length)root.add(stock(list));const lights=glow(Object.entries(fx).flatMap(([k,l])=>l.map(a=>[k,...a])));if(lights)root.add(lights)
 return root
}
