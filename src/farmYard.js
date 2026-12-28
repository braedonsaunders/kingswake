import * as T from 'three'
import {Mason,tau,sides,iron,brass} from './portsMason.js'
import {hash,mix,add,norm,lathe} from './timbers.js'
import {log,shingles,rubble,grey,peeled} from './backwoods.js'
import {skin} from './surfaces.js'
import {seeded} from '../shared/rules.js'

// What the people of the clay plain built, and what they leave lying in their
// fields. Metres, standing on 0, +z the front.
const {sin,cos,PI,min,max,abs,floor,round,hypot}=Math
const each=(n,f)=>{for(let i=0;i<n;i++)f(i)}
const straws=[0xd9b25c,0xcaa14c,0xe6c676,0xbf9440,0xd3aa58],hays=[0xa9a058,0x968f4a,0xbcae68,0x87843f,0xb1a35a]

// Straw is all lines. One small picture of it, drawn here, is enough.
export function straw(palette){
 if(palette.straw)return palette
 const W=256,H=256,data=new Uint8Array(W*H*4),r=seeded(77),row=new Float32Array(W*H)
 each(900,()=>{const x=r()*W,y=r()*H,L=60+r()*170,s=(r()-.5)*.22,v=.45+.85*r(),w=1+r()*1.6;for(let k=0;k<L;k++){const X=x+s*k,Y=floor(y+k)%H;for(let e=0;e<w;e++)row[(floor(X+e+W*4)%W)+Y*W]=v*(1-.35*abs(e/w-.5))}})
 each(W*H,i=>{const v=min(255,(row[i]||.3)*205);data[i*4]=v;data[i*4+1]=v*.985;data[i*4+2]=v*.93;data[i*4+3]=255})
 const map=new T.DataTexture(data,W,H);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 palette.straw=new T.MeshStandardMaterial({name:'Farm · straw',map,color:new T.Color(1.75,1.72,1.6),vertexColors:true,roughness:.92,side:T.DoubleSide})
 return palette
}
// A loose blade: one thin triangle from p along d.
const blade=(b,c,p,d,w,n,shade)=>{const a=hash(p[0]*9,p[2]*7+p[1])*tau,s=[cos(a)*w,0,sin(a)*w],i=b.vertex('straw',c,add(p,s,-1),n,.1,0,shade*.8),j=b.vertex('straw',c,add(p,s),n,.14,0,shade*.8),k=b.vertex('straw',c,add(p,d),n,.12,.4,shade*1.12);b.link('straw',i,j,k)}
// One bound sheaf from its foot to its ears.
function sheaf(b,foot,top,level,seed,tones=straws){
 const d=add(top,foot,-1),L=hypot(...d),u=norm(d),s=norm([u[1],-u[0],.001]),t=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]],n=level===0?9:5,rings=level===0?[[0,.17],[.3,.125],[.55,.085],[.62,.085],[.82,.15],[1,.17]]:[[0,.17],[.58,.085],[1,.18]]
 const c=tones[floor(hash(seed,3)*tones.length)];let last
 for(const [h,r] of rings){const row=[];for(let i=0;i<=n;i++){const a=i/n*tau,k=r*(1+.16*(hash(i%n+seed,h*9)-.5)),q=[0,1,2].map(m=>s[m]*cos(a)+t[m]*sin(a));row.push(b.vertex('straw',c,add(add(foot,d,h),q,k),norm(add(q,[0,.25,0])),i/n*.9+hash(seed),h*L*.9,.5+.5*min(1,h*1.6)))}
  if(last)for(let i=0;i<n;i++)b.link('straw',last[i],last[i+1],row[i+1],last[i],row[i+1],row[i]);last=row}
 if(level===0){
  const at=(h,r,a)=>add(add(foot,d,h),[0,1,2].map(m=>s[m]*cos(a)+t[m]*sin(a)),r)
  // The band, a twist of the straw itself.
  b.tube('straw',0xe9cf8c,Array.from({length:9},(_,i)=>at(.585,.098,i/8*tau)),.017,4)
  each(44,i=>{const a=i*2.4,h=.8+.2*hash(i,seed),q=add(at(h,.15,a),at(h,0,a),-1);blade(b,tones[i%5],at(h,.12*hash(i,2+seed),a),add(add([0,0,0],u,.24+.16*hash(i,seed+1)),q,1.3*hash(i,seed+5)),.02,norm(add(q,[0,.12,0])),1.15)})
  each(12,i=>{const a=i*2.1;blade(b,tones[(i+2)%5],at(.12,.15,a),add(add([0,0,0],u,-.14),add(at(0,1,a),at(0,0,a),-1),.12),.012,[0,1,0],.7)})
 }
}
// Eight sheaves on their feet, leaning on each other, and two across the top.
function stook(b,level,seed=1){
 if(level===2){lathe(b,'straw',0xd2ac5a,0,0,0,[[.62,0],[.36,.62],[.42,1.02],[.0001,1.2]],6);return}
 each(8,i=>{const f=i%2?1:-1,x=((i>>1)-1.5)*.31,j=.06*(hash(i,seed)-.5);sheaf(b,[x*1.25+j,-.02,f*(.44+j)],[x*.8,1.04+.06*hash(i,seed+2),f*.07],level,i+seed*9)})
 if(level===0)for(const f of sides)sheaf(b,[f*.2,1.0,f*.08],[f*-.62,.86,f*.1],0,40+f+seed)
}
// Loose hay, forked up as high as one man can reach and combed down so that the rain runs off.
export function haystack(b,R,H,level,{seed=1,tones=hays,x=0,y=0,z=0}={}){
 const n=level===0?22:level===1?11:7,m=level===0?12:level===1?5:3;let last
 const P=(i,j)=>{const t=j/m,a=i/n*tau,r=R*(1-t**2.3)**.62*(1+.09*sin(a*3+seed)+(level===0?.05*(hash(i%n+seed*3,j)-.5):0))*(t<.14?.93+.5*t:1);return [x+r*sin(a),y+t*H,z+r*cos(a)]}
 for(let j=0;j<=m;j++){const row=[];for(let i=0;i<=n;i++){const a=i/n*tau,t=j/m,p=P(i,j);row.push(b.vertex('straw',tones[floor(hash(i%n,j+seed)*tones.length)],p,norm([sin(a),.35+1.6*t*t,cos(a)]),i/n*R*3.2,t*H*.8,.5+.5*min(1,t*3+.1)))}
  if(last)for(let i=0;i<n;i++)b.link('straw',last[i],last[i+1],row[i+1],last[i],row[i+1],row[i]);last=row}
 if(level===0)each(round(170*R*H/2.2),k=>{const j=hash(k,seed)*m*.96,i=hash(k,seed+1)*n,p=P(i,j),a=i/n*tau,q=[sin(a),.4,cos(a)];blade(b,tones[k%5],add(p,q,-.02),[q[0]*(.1+.14*hash(k,3))+.16*(hash(k,8)-.5),-.1-.24*hash(k,4),q[2]*(.1+.14*hash(k,3))+.16*(hash(k,9)-.5)],.013,norm(q),1.05)})
}
// Split cedar, laid corner on corner. No nails, no posts, and it can be moved.
function snake(b,level,down){
 const L=3.24,sn=level===0?5:3
 if(down){each(4,i=>log(b,[-L/2+.2*i,.07+.05*(i%2),-.3+i*.22],[L/2-.3+.1*i,.08+.1*(i>1),.35-i*.12],.055,{tint:grey[i%4],end:level?null:0xa89880,sides:sn}));return}
 if(level===2){for(const y of [.36,.98])b.box('oak',grey[1],0,y,0,L,.16,.07);return}
 each(5,i=>{const y=.1+i*.24,r=.062+.012*hash(i,4);log(b,[-L/2,y+.02*hash(i,1),.02],[L/2,y+.03*hash(i,2),-.02],r,{tint:grey[(i*3+1)%4],end:level?null:0xb3a48c,sides:sn,top:r*.86})})
 if(level<2)for(const f of sides)for(const g of level?[1]:sides)log(b,[f*(L/2-.16)-.05*g,-.05,g*.46],[f*(L/2-.16)+.04*g,1.52,g*-.2],.034,{tint:grey[g>0?0:3],end:level?null:0xa89880,sides:sn})
}
function scarecrow(b){
 b.round('oak',grey[1],0,0,0,.05,1.9,.04,7);b.beam('oak',grey[2],[-.8,1.44,0],[.82,1.5,.03],.055)
 lathe(b,'canvas',0x7a5b3c,0,.72,0,[[.34,0],[.28,.1],[.23,.4],[.24,.7],[.13,.84],[.0001,.86]],12)
 for(const f of sides){b.beam('canvas',0x7a5b3c,[f*.16,1.44,0],[f*.64,1.48,0],.2,.16);each(9,i=>blade(b,straws[i%5],[f*.62,1.46+.02*(i-4),.03*(i%3-1)],[f*(.18+.05*(i%3)),.03*(i-4)-.06,.04*(i%3-1)],.012,[0,.5,1],1));b.beam('canvas',0x4a5668,[f*.13,.82,0],[f*.17,.2,.02],.17,.15);each(7,i=>blade(b,straws[i%5],[f*.17,.22,.02],[.05*(i-3)*f,-.18,.05*(i%2)],.012,[0,.3,1],1))}
 b.round('canvas',0xd2bb8e,0,1.62,0,.15,.2,.13,10);b.round('canvas',0xd2bb8e,0,1.82,0,.13,.05,.03,10)
 // Whoever made the face was four.
 for(const f of sides)b.at(f*.055,1.735,.138).round('plain',0x14100e,0,0,0,.02,.03,.018,7);b.tube('plain',0x5a1f18,[[-.07,1.67,.137],[-.02,1.65,.146],[.03,1.652,.146],[.08,1.69,.135]],.008,4)
 lathe(b,'straw',0xc8a050,0,1.8,0,[[.36,-.03],[.34,.0],[.17,.02],[.15,.16],[.0001,.19]],14)
 b.put('crow',.62,1.52,.02,.7,1);b.put('crow',-.05,1.99,0,-2.2,1);b.put('crow',-.95,0,.6,.4,1)
}
function plough(b){
 b.tube('oak',peeled[1],[[-1.5,.95,.1],[-.9,.6,.06],[-.1,.34,0],[1.3,.42,0]],.045,7);b.tube('oak',peeled[0],[[-1.55,.93,-.42],[-.9,.58,-.3],[-.15,.3,-.05]],.04,7);b.beam('oak',peeled[2],[-.95,.6,.07],[-.95,.6,-.31],.05)
 b.face('plain',0x5a5c60,[-.35,.02,.02],[.42,-.03,.0],[.12,.34,.08],[-.5,.42,.3],.9);b.face('plain',0x3c3d40,[-.5,.42,.3],[.12,.34,.08],[.42,-.03,0],[-.35,.02,.02],.7)
 b.beam('plain',iron,[.55,.4,0],[.62,-.02,0],.03,.09);b.tube('plain',iron,Array.from({length:13},(_,i)=>[1.28+.2*sin(i/12*tau),.2+.2*cos(i/12*tau),0]),.022,5);b.cord([[1.35,.42,0],[1.9,.16,.12],[2.5,.05,.3],[3.0,.04,.1]],.018)
}
export function wheel(b,x,y,z,r,a=0){const m=b.at(x,y,z,a);m.tube('oak',0x7b5634,Array.from({length:21},(_,i)=>[0,r*sin(i/20*tau),r*cos(i/20*tau)]),.045,6);m.tube('plain',iron,Array.from({length:21},(_,i)=>[0,(r+.04)*sin(i/20*tau),(r+.04)*cos(i/20*tau)]),.018,4);each(10,i=>m.beam('oak',0x8a633c,[0,0,0],[0,r*sin(i/10*tau),r*cos(i/10*tau)],.05,.035));m.at(-.1,0,0,PI/2).at(0,0,0).tube('oak',0x5f4128,[[0,0,-.02],[0,0,.22]],.085,9)}
// A hay wagon with its racks on, as full as it will go.
export function wagon(b,load=1){
 const W=1.9,L=3.8,y=.86
 each(8,i=>b.box('oak',grey[i%4],0,y,-L/2+(i+.5)*L/8,W,.05,L/8-.01));for(const f of sides){b.box('oak',0x7b5634,f*.55,y-.13,0,.1,.13,L+.3);wheel(b,f*.98,.52,-1.12,.5);wheel(b,f*.98,.52,1.12,.5)}
 for(const z of [-1.12,1.12])b.beam('oak',0x6b4a2c,[-.95,.52,z],[.95,.52,z],.09);b.beam('oak',0x8a633c,[0,.55,1.9],[0,.12,4.4],.09)
 for(const f of sides){const Z=f*L/2;for(const x of [-.8,-.27,.27,.8])b.beam('oak',0x8a633c,[x,y,Z],[x*1.12,y+1.35,Z+f*.34],.05);for(const t of [.35,.7,1])b.beam('oak',0x9a7348,[-.98,y+1.35*t,Z+f*.34*t],[.98,y+1.35*t,Z+f*.34*t],.055)}
 if(load){const m=b.at(0,y,0);haystack(m.at(0,0,-.62),1.24,1.35*load+.2,0,{seed:3});haystack(m.at(0,0,.72),1.2,1.2*load+.2,0,{seed:8});m.put('axe',.9,.1,1.7,.3,.9,null,-.2)}
 fork(b.at(1.35,0,.3),0,0,0,-.3)
}
export function fork(b,x,y,z,lean=.2){const m=b.at(x,y,z);m.tube('oak',0xb88a54,[[0,.36,0],[lean*.5,1.0,0],[lean,1.72,0]],.018,6);for(const f of [-1,0,1])m.tube('oak',0xa97c48,[[lean*.02,.42,0],[f*.09,.26,.02],[f*.11,-.02,.06]],.011,5)}
function skep(b){
 for(const f of sides)b.box('oak',grey[0],f*.3,0,0,.08,.42,.4);b.box('oak',grey[2],0,.4,0,.86,.05,.56)
 const p=[];each(11,k=>{const t=k/10;p.push([max(.0001,.33*Math.sqrt(max(0,1-t**2.6))+.012*(k%2)),t*.58])});lathe(b,'straw',0xe0b868,0,.45,0,p,18);b.round('plain',0x1c1208,0,.46,.31,.07,.05,.05,8)
}
function stones(b){const r=seeded(5),l=[];each(26,i=>{const a=i*2.4,q=1.25*Math.sqrt(i/26);l.push([q*sin(a)*1.2,q*cos(a),.75-.02*i+.2*r(),.4+.2*r(),.24-.0*i])});rubble(b,(x,z)=>.42*max(0,1-hypot(x/1.5,z/1.25)),l)}

// --- buildings --------------------------------------------------------------------
// w across, d deep, boards one over the other, and a roof that turns up at the
// eaves, which nobody else on this lake can do. Shut, so nothing inside.
const looks=[
 {wall:0xf3ead8,trim:0x2f5f4a,door:0x9b2f28,roof:[0x8f3a2c,0x7f3226,0x9c4636,0x87382b]},
 {wall:0xd8b26a,trim:0xf2ead6,door:0x3a5a3c,roof:[0x7b7168,0x6d645c,0x89807a,0x756a5e]},
 {wall:0xb9ccd0,trim:0xf5efe0,door:0x2b4a68,roof:[0x5b6b5a,0x4f5f50,0x68786a,0x566655]},
 {wall:0xc9785c,trim:0xf0e4cc,door:0x243a34,roof:[0x776a5c,0x695d50,0x867a6b,0x71634f]}
]
export const farmhouse={w:8.6,d:6.6,h:2.75}
export function* house(b,look){
 const {w,d,h}=farmhouse,X=w/2,Z=d/2,c=looks[look],rise=3.5
 b.box('rock',0xb5ada0,0,-1.6,0,w+.16,1.58,d+.16,.75)
 b.box('plain',c.wall,0,0,0,w-.1,h,d-.1,.7)
 const rows=16,s=h/rows
 for(let j=0;j<rows;j++){const k=.93+.09*hash(j,look);for(const f of sides){b.at(0,0,0,f>0?0:PI).box('plain',c.wall,0,j*s,Z,w+.04,s+.012,.05-.018,k);b.at(0,0,0,f*PI/2).box('plain',c.wall,0,j*s,X,d+.04,s+.012,.032,k);b.at(0,0,0,f>0?0:PI).face('plain',c.wall,[-X,j*s,Z+.045],[X,j*s,Z+.045],[X,(j+1)*s,Z+.018],[-X,(j+1)*s,Z+.018],k);b.at(0,0,0,f*PI/2).face('plain',c.wall,[-Z,j*s,X+.045],[Z,j*s,X+.045],[Z,(j+1)*s,X+.018],[-Z,(j+1)*s,X+.018],k)}}
 for(const f of sides)for(const g of sides)b.box('oak',c.trim,f*(X+.02),0,g*(Z+.02),.17,h,.17)
 for(const f of sides){b.box('plain',c.wall,0,h,f*(Z-.1),w-.12,.62,.16,.9);b.box('oak',c.trim,0,h-.02,f*(Z+.02),w,.13,.1)}
 yield
 // The roof, in three pitches: gallery, bell-cast and the steep of it.
 const pitch=[[Z+1.75,2.52],[Z+.55,2.98],[Z*.62,h+1.42],[0,h+rise]]
 for(const f of sides){
  for(let k=0;k<3;k++){const [z0,y0]=pitch[k],[z1,y1]=pitch[k+1],o=.42,a=[-X-o,y0,f*z0],e=[X+o,y0,f*z0],p=[-X-o,y1,f*z1],q=[X+o,y1,f*z1];if(f<0&&k===0){const y=2.9;shingles(b,[-X-o,2.74,f*(Z+.75)],[X+o,2.74,f*(Z+.75)],[-X-o,2.98,f*(Z+.55)],[X+o,2.98,f*(Z+.55)],{seed:5,colours:c.roof,rows:2});b.face('oak',c.trim,p,q,[X+o,2.72,f*(Z+.75)],[-X-o,2.72,f*(Z+.75)],.7);continue}
   shingles(b,a,e,p,q,{seed:look*7+k+f+3,colours:c.roof});f>0?b.face('oak',c.trim,p,q,e,a,.55):b.face('oak',c.trim,q,p,a,e,.55)
   for(const g of sides)b.beam('oak',c.trim,[g*(X+o),y0-.05,f*z0],[g*(X+o),y1-.05,f*z1],.05,.17)}
  yield
 }
 b.box('oak',c.trim,0,h+rise-.03,0,w+.9,.07,.26)
 for(const f of sides){const m=b.at(0,0,0,f*PI/2),n=17;for(let j=0;j<n;j++){const y=h+j*rise/n,half=t=>{const Y=h+t*rise/n;return Y<h+1.42?Z*.62+(h+1.42-Y)/1.2*(Z*.38):Z*.62*(1-(Y-h-1.42)/(rise-1.42))};const A=min(Z,half(j)),B=min(Z,half(j+1));m.face('plain',c.wall,[-A,y,X+.045],[A,y,X+.045],[B,y+rise/n,X+.018],[-B,y+rise/n,X+.018],.92+.09*hash(j,look+f))}
  pane(m,0,h+.55,X+.03,.72,1.0,c);if(f>0)m.box('oak',c.trim,0,h+2.35,X+.05,.34,.34,.04)}
 yield
 for(const x of [-2.75,2.75]){pane(b,x,.78,Z+.03,.98,1.35,c,true)}
 pane(b.at(0,0,0,PI),-2.1,.85,Z+.03,.9,1.2,c,true);pane(b.at(0,0,0,PI),2.1,.85,Z+.03,.9,1.2,c,true)
 for(const f of sides){const m=b.at(0,0,0,f*PI/2);pane(m,-1.5,.82,X+.03,.85,1.25,c);pane(m,1.5,.82,X+.03,.85,1.25,c)}
 // Two dormers, each with somebody's bedroom behind it.
 for(const x of [-2.1,2.1]){const m=b.at(x,h+.72,Z*.86);m.box('plain',c.wall,0,0,-.75,1.06,1.05,1.6,.85);pane(m,0,.14,.07,.66,.82,c);const pts=[[-.68,1.0],[0,1.62],[.68,1.0]];m.face('oak',c.trim,[-.53,1.05,.055],[.53,1.05,.055],[0,1.52,.055],undefined,.95)
  for(const f of sides)shingles(m,f>0?[.72,.97,.16]:[-.72,.97,-1.7],f>0?[.72,.97,-1.7]:[-.72,.97,.16],f>0?[0,1.62,.16]:[0,1.62,-1.7],f>0?[0,1.62,-1.7]:[0,1.62,.16],{rows:4,seed:x+f,colours:c.roof})}
 // Door, gallery, and the chair where the news is discussed.
 b.box('oak',c.trim,0,0,Z+.02,1.22,2.28,.09);b.box('oak',c.door,0,.02,Z+.045,.94,2.1,.08);for(const y of [.24,1.18])b.box('oak',c.door,0,y,Z+.08,.62,.68,.03,.7);b.round('brass',brass,.36,1.02,Z+.12,.035,.05,.035,8)
 const G=1.62;each(38,i=>b.box('oak',grey[i%4],-X+(i+.5)*w/38,-.08,Z+.05+G/2,w/38-.012,.07,G));b.box('oak',c.trim,0,-.3,Z+G+.03,w,.22,.05);for(const x of [-X+.1,-1.05,1.05,X-.1]){b.box('oak',c.trim,x,-1.2,Z+G-.05,.13,3.72,.13);for(const f of sides)b.beam('oak',c.trim,[x,2.1,Z+G-.05],[x+f*.3,2.45,Z+G-.05],.07)}
 b.box('oak',c.trim,0,2.4,Z+G-.05,w+.2,.14,.12)
 for(const f of sides){for(const y of [.12,.82])b.box('oak',c.trim,f*(X+1.05)/2,y,Z+G-.05,X-1.2,.07,.07);each(11,i=>b.box('oak',c.trim,f*(1.2+i*.29),.15,Z+G-.05,.05,.7,.035));for(const y of [.12,.82])b.box('oak',c.trim,f*(X-.08),y,Z+G/2,.07,.07,G);each(5,i=>b.box('oak',c.trim,f*(X-.08),.15,Z+.25+i*.3,.035,.7,.05))}
 each(3,i=>b.box('oak',grey[i],0,-.3-.22*i,Z+G+.2+.28*i,1.9,.06,.3));for(const f of sides)b.beam('oak',0x6b4d33,[f*.85,-.2,Z+G+.05],[f*.85,-.95,Z+G+.95],.07,.2)
 b.put('chair',2.2,-.01,Z+.75,.35,.56);b.put('basket',3.1,-.01,Z+.55,1,.9);b.put('potato',3.12,.2,Z+.55,1,1);b.put('potato',3.02,.19,Z+.6,2,1);b.lamp(-.92,2.05,Z+.3,.7,{glow:1.8});b.put('can',-3.7,-.01,Z+.5,.4,1);b.seat(-2.1,.44,Z+.45,0,1.7,'bench');b.box('oak',0x7a5a3a,-2.1,.38,Z+.42,1.8,.06,.4);for(const f of sides)b.box('oak',0x6b4d33,-2.1+f*.75,0,Z+.42,.08,.38,.36)
 // Field stone up the gable end.
 for(const [x,t] of [[X-.55,h+rise+.85],[-X+.6,h+rise+.55]]){b.box('rock',0xaea393,x,h+1.4,0,.92,t-h-1.4,.86,.8);b.box('rock',0x968b7c,x,t-.04,0,1.1,.16,1.04,.9);b.round('plain',0x15110e,x,t+.1,0,.24,.03,.24,10)}
 b.effect('smoke',X-.55,h+rise+1.1,0,.4,.3)
}
function pane(b,x,y,z,w,h,c,shutters){
 b.box('oak',c.trim,x,y-.09,z,w+.2,.08,.14);b.box('oak',c.trim,x,y+h,z,w+.2,.11,.1);for(const f of sides)b.box('oak',c.trim,x+f*(w/2+.045),y,z,.09,h,.08)
 b.panel('lit',0xdcc6a6,x,y,z+.012,w,h);b.box('oak',c.trim,x,y,z+.02,.035,h,.03);for(const t of [.33,.66])b.box('oak',c.trim,x,y+h*t-.015,z+.02,w,.03,.03)
 if(shutters)for(const f of sides){const X=x+f*(w/2+.1+w*.24);b.box('oak',c.door,X,y-.02,z+.02,w*.46,h+.04,.04,.86);each(5,i=>b.box('oak',c.door,X,y+.08+i*h*.19,z+.04,w*.34,h*.12,.02,.66))}
}
// Thirteen metres of grey boards with the light coming through them.
export const barnSize={w:13.4,d:9.4,h:3.7,ridge:7.7}
export function* barn(b,look){
 const {w,d,h,ridge}=barnSize,X=w/2,Z=d/2,red=look%2===0,tone=red?[0x8e3f30,0x823829,0x994a38,0x7a3527]:grey,rng=seeded(look*31+7)
 for(const [x,z,W,D] of [[-4.2,Z,5.0,.46],[4.2,Z,5.0,.46],[0,-Z,w,.46],[X,0,.46,d],[-X,0,.46,d]])b.box('rock',0xaca496,x,-1.1,z,W,1.2,D,.8)
 b.box('oak',0x6d5a44,0,-.09,0,w-.2,.07,d-.2,.7);each(30,i=>b.box('oak',[0x9a8263,0x8b7557,0xa58c6b][i%3],-X+.1+(i+.5)*(w-.2)/30,-.03,0,(w-.2)/30-.014,.035,d-.24,.75))
 const skinOf=(m,L,top,holes,at=0)=>{let x=-L/2,i=0;while(x<L/2-.02){const W=min(.19+.13*rng(),L/2-x),mid=x+W/2,t=top(mid),o=holes.find(o=>mid>o[0]&&mid<o[1]);if(!o)m.box('oak',tone[floor(rng()*4)],mid,-.02,at,W-.013,t+.02+.0*i,.035,.6+.25*rng());else if(t-o[2]>.05)m.box('oak',tone[floor(rng()*4)],mid,o[2],at,W-.013,t-o[2],.035,.7+.2*rng());x+=W;i++}}
 skinOf(b.at(0,0,Z),w,()=>h,[[-1.8,1.8,3.25]]);skinOf(b.at(0,0,-Z,PI),w,()=>h,[[-.85,.85,2.35]]);yield
 const slope=z=>{z=abs(z);return z>Z*.58?h+(Z-z)/(Z*.42)*(6.15-h):6.15+(Z*.58-z)/(Z*.58)*(ridge-6.15)-.06}
 for(const f of sides)skinOf(b.at(f*X,0,0,f*PI/2),d,slope,f>0?[]:[]);yield
 // The frame, pinned, not nailed.
 for(const x of [-X+.16,-2.95,2.95,X-.16])for(const z of [-Z+.16,Z-.16]){b.box('oak',0x8a6a48,x,0,z,.2,h,.2);b.beam('oak',0x8a6a48,[x,h-.7,z],[x,h-.02,z*.8],.12)}
 for(const x of [-X+.16,-2.95,2.95,X-.16]){b.box('oak',0x8a6a48,x,h-.12,0,.2,.2,d-.3);for(const f of sides){b.beam('oak',0x7f6142,[x,h,f*(Z-.1)],[x,6.05,f*Z*.58],.14);b.beam('oak',0x7f6142,[x,6.05,f*Z*.58],[x,ridge-.12,0],.14)}b.box('oak',0x7f6142,x,5.9,0,.13,.15,d*.58)}
 for(const f of sides)b.box('oak',0x8a6a48,0,h-.1,f*(Z-.12),w-.2,.18,.18)
 for(const f of sides){
  const o=.4;let [z0,y0]=[Z+.5,h-.28];for(const [z1,y1] of [[Z*.58,6.2],[0,ridge+.02]]){const a=[-X-o,y0,f*z0],e=[X+o,y0,f*z0],p=[-X-o,y1,f*z1],q=[X+o,y1,f*z1];shingles(b,a,e,p,q,{seed:look+f+y1,rows:round(hypot(y1-y0,z1-z0)/.36)});f>0?b.face('oak',0x6b5a45,p,q,e,a,.6):b.face('oak',0x6b5a45,q,p,a,e,.6);for(const g of sides)b.beam('oak',red?0xe9dcc0:0x7b6c5a,[g*(X+o),y0-.06,f*z0],[g*(X+o),y1-.06,f*z1],.05,.2);z0=z1;y0=y1;yield}
 }
 b.box('oak',0x6e5f50,0,ridge+.02,0,w+.9,.08,.3)
 // Two doors as wide as a load of hay, run back along their rail.
 const white=red?0xefe4cc:0xb9ad98
 b.box('plain',iron,0,3.34,Z+.07,7.6,.07,.05)
 for(const f of sides){const m=b.at(f*2.78,.02,Z+.09);each(8,i=>m.box('oak',tone[(i+1)%4],-.92+(i+.5)*.23,0,0,.222,3.28,.04,.8));for(const y of [.08,1.6,3.06])m.box('oak',white,0,y,.035,1.84,.15,.03);for(const g of sides){m.box('oak',white,g*.86,0,.035,.14,3.26,.03)}m.beam('oak',white,[-.8,.2,.04],[.8,1.62,.04],.12,.02);m.beam('oak',white,[-.8,1.72,.04],[.8,3.1,.04],.12,.02);for(const g of sides){m.box('plain',iron,g*.6,3.2,.02,.06,.24,.05)}}
 b.box('oak',white,0,3.27,Z+.03,3.8,.14,.06);for(const f of sides)b.box('oak',white,f*1.87,0,Z+.03,.14,3.3,.06);b.at(0,0,-Z,PI).box('oak',white,0,2.36,.03,1.95,.13,.06)
 // Loft door under the ridge, its beam and its rope.
 {const m=b.at(X,0,0,PI/2);m.box('oak',0x241a12,0,4.3,.03,1.5,1.5,.02);for(const f of sides)m.at(f*.78,0,.05,f*1.9).box('oak',tone[0],f*-.0,4.28,.36,.05,1.54,.74);m.box('oak',white,0,4.2,.04,1.7,.1,.05);m.box('oak',0x6b4d33,0,ridge-.62,.6,.14,.16,1.4);m.cord([[0,ridge-.6,1.15],[0,2.2,1.15]],.018);haystack(m.at(0,4.32,-.28),.6,.85,1,{seed:4})}
 // Weathercock.
 b.round('plain',iron,0,ridge+.08,0,.02,.9,.012,6);b.at(0,ridge+.95,0,.6).face('plain',0x4a3a24,[-.3,0,0],[.25,0,0],[.1,.3,0],[-.38,.34,0]);b.at(0,ridge+.95,0,.6).face('plain',0x4a3a24,[-.38,.34,.002],[.1,.3,.002],[.25,0,.002],[-.3,0,.002])
 yield
 // Inside: the mow on the left up to the beams, stalls on the right.
 {const W=3.4,D=6.5,x=-4.9,z=-1.35;b.box('straw',0x8f8848,x,0,z,W,2.5,D,.55);const nx=9,nz=14,P=(i,j)=>{const u=i/nx-.5,v=j/nz-.5,e=min(1,min(.5-abs(u),.5-abs(v))*5);return [x+u*(W+.2)+.1*(hash(i,j)-.5),2.35+.55*e+.22*hash(i+3,j),z+v*(D+.2)+.1*(hash(j,i)-.5)]};each(nx,i=>each(nz,j=>b.face('straw',hays[(i*3+j)%5],P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j),.9)))
  for(let k=0;k<520;k++){const side=k%3,t=hash(k,1),y=.1+2.4*hash(k,2),p=side===0?[x+W/2,y,z+(t-.5)*D]:side===1?[x+(t-.5)*W,y,z+D/2]:[x+(t-.5)*W,2.75+.2*hash(k,5),z+(hash(k,6)-.5)*D],n=side===0?[1,.1,0]:side===1?[0,.1,1]:[0,1,0];blade(b,hays[k%5],p,side===2?[.2*(hash(k,7)-.5),.12,.2*(hash(k,8)-.5)]:[n[0]*.12+.1*(hash(k,7)-.5),-.16-.2*hash(k,8),n[2]*.12+.1*(hash(k,9)-.5)],.013,n,.95)}}
 haystack(b.at(-4.7,0,3.05),1.35,.72,0,{seed:12});b.seat(-4.3,.5,3.1,PI/2,1.1,'log')
 for(const z of [-4.5,-.62])b.box('oak',0x8a6a48,2.9,0,z,.14,1.5,.14);each(4,i=>b.box('oak',peeled[i%4],4.95,.28+i*.3,-2.6,.05,.24,4));b.box('oak',0x8a6a48,4.95,1.5,-2.6,.12,.1,4);for(const x of [3.9,5.8]){b.box('oak',0x7b5634,x,.42,-4.2,1.5,.06,.5);b.box('oak',0x7b5634,x,.42,-3.96,1.5,.3,.05);haystack(b.at(x,.44,-4.2),.4,.34,1,{seed:x})}
 each(60,k=>blade(b,straws[k%5],[3+3.4*hash(k,1),.02,-4+3.4*hash(k,2)],[.3*(hash(k,3)-.5),.05,.3*(hash(k,4)-.5)],.016,[0,1,0],.8))
 b.put('barrel',5.9,.0,3.9,.4,1);b.put('sack',5.0,.0,4.0,1.2,1);b.put('sack',4.5,.0,3.8,.2,1);b.put('grain',5.85,.0,3.0,.5,1);b.put('bucket',3.3,.0,-.2,.5,1);b.put('grindstone',5.7,.0,.9,-1.2,1);b.put('saw',X-.2,1.75,1.5,-PI/2,1,null,0,.1);b.put('shovel',X-.3,.0,2.2,0,1,null,0,.12);b.put('wheelbarrow',-1.7,0,-3.6,2.6,1);b.put('cat',-4.7,.68,2.9,.8,1)
 fork(b.at(-2.7,0,2.7,.9),0,0,0,-.35);b.lamp(-2.95+.24,2.55,2.6,.8,{glow:2.2});b.beam('oak',0x6b4d33,[-2.9,2.6,2.6],[-2.62,2.6,2.6],.05);
 // A ramp of trodden earth and planks.
 b.face('oak',0x8b7557,[-1.8,-.52,Z+2.6],[1.8,-.52,Z+2.6],[1.8,.012,Z+.08],[-1.8,.012,Z+.08],.85);for(const f of sides)b.face('oak',0x6b5a45,...(f>0?[[1.8,-1,Z+2.6],[1.8,-1,Z],[1.8,.012,Z+.08],[1.8,-.52,Z+2.6]]:[[-1.8,-1,Z],[-1.8,-1,Z+2.6],[-1.8,-.52,Z+2.6],[-1.8,.012,Z+.08]]),.6)
}
export function shed(b,look){
 const w=4.4,d=3.6,X=w/2,Z=d/2,h=2.1,tone=look%2?grey:[0x8e3f30,0x823829,0x994a38,0x7a3527],rng=seeded(look+3)
 b.box('rock',0xaca496,0,-.9,0,w+.1,.95,d+.1,.8);b.box('oak',0x3a2e22,0,0,0,w-.1,h,d-.1,.7)
 for(const [L,D,a] of [[w,Z,0],[w,Z,PI],[d,X,PI/2],[d,X,-PI/2]]){const m=b.at(0,0,0,a),tall=a===0?h+.75:a===PI?h:null;let x=-L/2;while(x<L/2-.02){const W=min(.2+.1*rng(),L/2-x),q=x+W/2;m.box('oak',tone[floor(rng()*4)],q,0,D,W-.012,tall??h+.75*(.5+(a>0?-q:q)/L),.035,.7+.25*rng());x+=W}}
 shingles(b,[-X-.3,h+.02,-Z-.35],[X+.3,h+.02,-Z-.35],[-X-.3,h+.98,Z+.35],[X+.3,h+.98,Z+.35],{seed:look});b.face('oak',0x6b5a45,[-X-.3,h+.0,-Z-.35],[X+.3,h+.0,-Z-.35],[X+.3,h+.95,Z+.35],[-X-.3,h+.95,Z+.35],.6)
 b.box('oak',0xe9dcc0,-.9,.05,Z+.03,.95,1.9,.05);b.box('oak',tone[1],-.9,.08,Z+.055,.8,1.8,.04);b.box('oak',0x1c140d,1.0,1.1,Z+.03,.9,.5,.03);each(5,i=>b.box('oak',grey[1],.66+i*.17,1.1,Z+.05,.03,.5,.03))
 // The hens go in by their own ladder.
 b.box('plain',0x0e0a08,1.0,.35,Z+.045,.34,.4,.02);b.at(1.0,.0,Z+.4).face('oak',grey[2],[-.14,-.0,.5],[.14,-.0,.5],[.14,.34,-.36],[-.14,.34,-.36],.9)
}
export function oven(b){
 // For twelve loaves at a time, twice a week.
 const g=seeded(9);b.box('rock',0xb0a797,0,-.6,0,2.0,1.25,2.3,.75);b.box('rock',0x9a9080,0,.62,0,2.2,.1,2.5,.9)
 let last;for(let j=0;j<=8;j++){const t=j/8,a=t*PI/2,row=[];for(let i=0;i<=20;i++){const q=i/20*tau,r=cos(a)**.8*(1+.03*sin(q*5));row.push(b.vertex('lime',0xd9c2a0,[.92*r*sin(q),.7+.98*sin(a),1.08*r*cos(q)-.05],norm([sin(q)*cos(a),sin(a),cos(q)*cos(a)]),i/6,t,.72+.3*t))}if(last)for(let i=0;i<20;i++)b.link('lime',last[i],last[i+1],row[i+1],last[i],row[i+1],row[i]);last=row}
 b.box('plain',0x17100c,0,.78,1.0,.62,.5,.1);b.box('plain',iron,.42,.76,1.12,.34,.52,.03);b.box('oak',0x7a5a3a,0,.62,1.35,1.5,.07,.42);for(const f of sides)b.put('batard',f*.32,.72,1.35,f,1.5);b.effect('ember',0,.86,.95,.2,.1)
 for(const f of sides)for(const z of [-1.2,1.55])b.round('oak',peeled[1],f*1.2,-.4,z,.06,2.6+(z>0?.3:0),.05,7);shingles(b,[-1.5,2.15,-1.45],[1.5,2.15,-1.45],[-1.5,2.62,1.85],[1.5,2.62,1.85],{seed:4,rows:11});b.face('oak',0x6b5a45,[-1.5,2.12,-1.45],[1.5,2.12,-1.45],[1.5,2.58,1.85],[-1.5,2.58,1.85],.6)
}
export function well(b){
 for(const [k,y] of [0,.24,.48].entries())each(11,i=>{const a=(i+.5*(k%2))/11*tau;b.at(.66*sin(a),y-.12,.66*cos(a),a).box('rock',[0xb3aa9b,0xa0978a,0xc2b9a8][(i+k)%3],0,0,0,.38,.25,.24,.75)})
 b.round('spring',0x24443f,0,.08,0,.55,.01,.55,14);for(const f of sides)b.box('oak',0x7a5a3a,f*.8,-.2,0,.12,2.2,.12)
 b.tube('oak',0x8a633c,[[-.86,1.5,0],[.98,1.5,0]],.075,8);b.tube('plain',iron,[[.98,1.5,0],[1.1,1.5,0],[1.1,1.22,0],[1.28,1.22,0]],.02,5);b.cord([[.1,1.44,.08],[.1,.95,.08]],.014);b.put('bucket',.1,.62,.08,.3,.9)
 for(const f of sides)shingles(b,f>0?[-1.1,1.86,.7]:[1.1,1.86,-.7],f>0?[1.1,1.86,.7]:[-1.1,1.86,-.7],f>0?[-1.1,2.42,0]:[1.1,2.42,0],f>0?[1.1,2.42,0]:[-1.1,2.42,0],{rows:4,seed:f+2})
}
// From across the plain: walls, roof, and a light in the window.
export function far(b,what,look){
 if(what==='house'){const {w,d,h}=farmhouse,c=looks[look],X=w/2+.4,Z=d/2;b.box('plain',c.wall,0,-1,0,w,h+1,d,.8)
  for(const f of sides){const s=[[Z+(f>0?1.7:.75),f>0?2.5:2.7],[Z*.62,h+1.42],[0,h+3.55]];for(let k=0;k<2;k++){const [a,p]=s[k],[e,q]=s[k+1];f>0?b.face('oak',c.roof[0],[-X,p,a],[X,p,a],[X,q,e],[-X,q,e],.8):b.face('oak',c.roof[0],[X,p,-a],[-X,p,-a],[-X,q,-e],[X,q,-e],.8)}
   const m=b.at(0,0,0,f*PI/2);m.face('plain',c.wall,[-Z,h,w/2],[Z,h,w/2],[Z*.62,h+1.42,w/2],[-Z*.62,h+1.42,w/2],.95);m.face('plain',c.wall,[-Z*.62,h+1.42,w/2],[Z*.62,h+1.42,w/2],[0,h+3.5,w/2],undefined,.95);m.panel('lit',0xdcc6a6,0,h+.55,w/2+.04,.72,1);for(const x of [-1.5,1.5])m.panel('lit',0xdcc6a6,x,.82,w/2+.04,.85,1.25);b.box('rock',0xaea393,f*(w/2-.55),h+1.4,0,.92,3,.86,.8)}
  for(const x of [-2.75,2.75])b.panel('lit',0xdcc6a6,x,.78,Z+.04,.98,1.35);b.panel('oak',c.door,0,0,Z+.05,1,2.1);for(const x of [-2.1,2.1]){b.box('plain',c.wall,x,h+.72,Z*.62,1.06,1.05,1.4,.85);b.panel('lit',0xdcc6a6,x,h+.86,Z*.62+.72,.66,.8)}
  for(const x of [-4.2,-1.05,1.05,4.2])b.box('oak',c.trim,x,-.6,Z+1.55,.13,3.1,.13);b.box('oak',grey[1],0,-.3,Z+.85,w,.25,1.6);return}
 if(what==='barn'){const {w,d,h,ridge}=barnSize,red=look%2===0,c=red?0x8e3f30:grey[1],X=w/2,Z=d/2;b.box('oak',c,0,-1,0,w,h+1,d,.75);b.panel('plain',0x17110c,0,0,Z+.02,3.6,3.25)
  for(const f of sides){const s=[[Z+.5,h-.28],[Z*.58,6.2],[0,ridge]];for(let k=0;k<2;k++){const [a,p]=s[k],[e,q]=s[k+1];f>0?b.face('oak',0x7b6a57,[-X-.4,p,a],[X+.4,p,a],[X+.4,q,e],[-X-.4,q,e],.8):b.face('oak',0x7b6a57,[X+.4,p,-a],[-X-.4,p,-a],[-X-.4,q,-e],[X+.4,q,-e],.8)}
   const m=b.at(0,0,0,f*PI/2);m.face('oak',c,[-Z,h,X],[Z,h,X],[Z*.58,6.15,X],[-Z*.58,6.15,X],.95);m.face('oak',c,[-Z*.58,6.15,X],[Z*.58,6.15,X],[0,ridge,X],undefined,.95)}return}
 const c=look%2?grey[1]:0x8e3f30;b.box('oak',c,0,-.8,0,4.4,3,3.6,.8);b.face('oak',0x7b6a57,[-2.5,3.05,2.15],[2.5,3.05,2.15],[2.5,2.1,-2.15],[-2.5,2.1,-2.15],.8)
}

// --- the shapes, for drawing by the hundred ------------------------------------------
const forms={stook:[b=>stook(b,0),b=>stook(b,1),b=>stook(b,2)],cock:[b=>haystack(b,1.28,1.85,0),b=>haystack(b,1.28,1.85,1),b=>haystack(b,1.28,1.85,2)],
 snake:[b=>snake(b,0),b=>snake(b,1),b=>snake(b,2)],down:[b=>snake(b,0,true),b=>snake(b,1,true)]}
export const singles={scarecrow,plough,wagon:b=>wagon(b),skep,stones}
export function shapes(name){return forms[name].map(draw=>{const b=new Mason({},{});draw(b);return Object.entries(b.batches).map(([m,q])=>[m,q.geometry()])})}
// What one person can get their arms round, ten times as large, for the eye that carries it.
const bundled=(palette,draw)=>{const b=new Mason({},{});draw(b);const o=b.finish(palette);o.scale.setScalar(10);return o}
// A forkful laid across two arms: thousands of thin things, none of them straight, and most of them pointing the way they were raked.
function forkful(b,seed=4){
 const X=.6,Y=.24,Z=.27,on=(u,v,k=1)=>{const a=v*tau,r=Math.sqrt(max(0,1-u*u))**.8;return [X*u*k,Y*r*cos(a)*k,Z*r*sin(a)*k]}
 for(let i=0;i<14;i++)for(let j=0;j<12;j++){const P=(i,j)=>on(-1+2*i/14,j/12,.8);b.face('straw',hays[(i*5+j*3)%5],P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),.42)}
 each(1500,k=>{const u=-1+2*hash(k,seed),v=hash(k,seed+1),p=on(u*.97,v,.8+.2*hash(k,seed+2)),n=norm([p[0]*.5,p[1]*2.6,p[2]*2.2]),L=.14+.24*hash(k,seed+3),a=1.15*(hash(k,seed+4)-.5)+(hash(k,seed+9)<.5?0:PI),d=[cos(a)*L,(hash(k,seed+5)-.62)*.1-(1-abs(u))*.02,sin(a)*L];blade(b,k%7?hays[k%5]:straws[k%5],add(p,d,-.5),d,.0034+.0026*hash(k,seed+6),n,.72+.6*max(0,n[1])*hash(k,seed+7)+.15)})
 each(110,k=>{const u=-1+2*hash(k,31),v=hash(k,32),p=on(u,v,.92),n=norm([p[0]*.6,p[1]*2,p[2]*2]);blade(b,hays[k%5],p,[n[0]*.12+.16*(hash(k,33)-.5),n[1]*.08+.06*hash(k,34)-.05,n[2]*.1+.12*(hash(k,35)-.5)],.0032,n,1.15)})
}
// A sheaf as it looks to whoever has it under their chin: every straw of it, and the ears on the end.
function gathered(b,o,seed,waist=.02){
 const f=(t,a,r)=>{const g=t<0?1+1.15*min(1,-t/.5)**1.3:1+1.55*min(1,t/.42)**1.25;return [o[0]+t,o[1]+r*g*cos(a)+waist*t,o[2]+r*g*sin(a)*.92]}
 for(let i=0;i<12;i++)for(let j=0;j<10;j++){const P=(i,j)=>f(-.52+i/12*.98,j/10*tau,.072);b.face('straw',straws[(i+j*2)%5],P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),.4)}
 each(760,k=>{const a=hash(k,seed)*tau,r=.072+.022*hash(k,seed+1),out=k%2?1:-1,p=f(out*.02*hash(k,seed+2),a,r),L=out>0?.36+.12*hash(k,seed+3):.4+.16*hash(k,seed+3),q=f(out*L,a+.22*(hash(k,seed+4)-.5),r*(.96+.12*hash(k,seed+5))),d=add(q,p,-1),n=norm([0,cos(a)+.25,sin(a)]);blade(b,straws[k%5],p,d,.0042+.002*hash(k,seed+6),n,.62+.5*hash(k,seed+7))
  if(out>0&&k%4===1){const u=norm(d);each(5,m=>{const s=m%2?1:-1,z=add(q,u,-.05+m*.022);blade(b,[0xd9a648,0xc99238,0xe6bd66][k%3],z,add(add([0,0,0],u,.04),[0,s*.012*cos(a+1.6),s*.012*sin(a+1.6)]),.0065,n,1.1)});blade(b,0xe8cc84,add(q,u,.05),add([0,0,0],u,.09),.0016,n,1.2)}})
 b.tube('straw',0xd9bd78,Array.from({length:15},(_,i)=>[o[0]+.012*sin(i*2.4),o[1]+.1*cos(i/14*tau),o[2]+.095*sin(i/14*tau)]),.012,6);b.tube('straw',0xe6cc8c,[[o[0]-.01,o[1]+.1,o[2]+.01],[o[0]+.03,o[1]+.125,o[2]+.05],[o[0]+.07,o[1]+.09,o[2]+.09]],.008,5)
}
export const armfuls={
 stook:p=>bundled(p,b=>{gathered(b,[.02,0,.02],3);gathered(b,[-.06,.03,-.19],40,.05)}),
 cock:p=>bundled(p,b=>forkful(b))
}
