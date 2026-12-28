import {Mason,sides,iron} from './portsMason.js'
import {hash} from './timbers.js'
import {log,grey,peeled} from './backwoods.js'
import {fork,haystack} from './farmYard.js'
import {plant} from './portsGreens.js'

// Everything about a farmyard that is not a building.
const {sin,cos,PI,floor}=Math,each=(n,f)=>{for(let i=0;i<n;i++)f(i)}
export function* yardOf(kit){
 const {b,home:h,ground}=kit,m=h.m,G=(u,v)=>ground(m*u,v),at=(u,v,a=0,y=0)=>b.at(m*u,G(u,v)+y,v,a)
 // Washing day.
 {const y=G(-19.5,1),z0=-3.2,z1=4.6;for(const z of [z0,z1]){const q=at(-19.6,z);q.round('oak',peeled[1],0,-.3,0,.06,2.3,.05,7);q.beam('oak',peeled[2],[-.5,1.88,0],[.5,1.88,0],.06)}
  for(const f of sides){const line=t=>[m*-19.6+f*.42,y+1.86-.22*sin(t*PI),z0+(z1-z0)*t];b.cord(Array.from({length:13},(_,i)=>line(i/12)),.007);each(6,i=>{const t=(i+.7+.2*hash(i,f+h.seed%7))/6.6,p=line(t),w=.55+.5*hash(i,3+f),d=.62+.6*hash(i,f+h.seed%5),c=[0xf6f1e4,0xe9e2d0,0xb9473a,0x55738c,0xf3ecd8,0xc9a24a,0x7c8f6a][floor(hash(i,f+h.seed%11)*7)],q=b.at(p[0],p[1],p[2],PI/2);const n=5;each(n,k=>{const a=k/n,e=(k+1)/n,z=s=>.07*sin(s*6+i)*.9;q.face('flag',c,[-w/2,-d*e,z(e)*e],[w/2,-d*e,z(e+.3)*e],[w/2,-d*a,z(a+.3)*a],[-w/2,-d*a,z(a)*a],1,[0,0,.02,0,.02,1,0,1]);q.face('flag',c,[w/2,-d*e,z(e+.3)*e],[-w/2,-d*e,z(e)*e],[-w/2,-d*a,z(a)*a],[w/2,-d*a,z(a+.3)*a],.9,[.02,0,0,0,0,1,.02,1])})})}}
 b.put('tub',m*-18.2,G(-18.2,5.6),5.6,.4,1.1);b.put('basket',m*-18.9,G(-18.9,4.2),4.2,1,1)
 // The kitchen garden, with a fence round it that has never stopped a hen.
 {const X=-17.5,Z=17.6,W=8,D=6;for(const [u0,v0,u1,v1] of [[-W/2,-D/2,W/2,-D/2],[-W/2,D/2,W/2,D/2],[-W/2,-D/2,-W/2,D/2],[W/2,-D/2,W/2,-.7],[W/2,.7,W/2,D/2]]){const L=Math.hypot(u1-u0,v1-v0),n=Math.round(L/.16);for(let i=0;i<=n;i++){const t=i/n,u=X+u0+(u1-u0)*t,v=Z+v0+(v1-v0)*t;at(u,v).round('oak',grey[i%4],0,-.1,0,.026,.98+.12*hash(i,W),.02,5)}for(const y of [.28,.72])b.beam('oak',grey[1],[m*(X+u0),G(X+u0,Z+v0)+y,Z+v0],[m*(X+u1),G(X+u1,Z+v1)+y,Z+v1],.045)}
  each(5,j=>{const v=Z-D/2+.8+j*1.1;each(12,i=>{const u=X-W/2+.6+i*.62,y=G(u,v),k=['cabbage','carrots','pumpkin','potato','cabbage'][j];if(j===3)plant(b,2,m*u,y-.03,v,.62+.2*hash(i,j),.6,i,{shade:1});else if(j===1)plant(b,10,m*u,y-.02,v,.3,.32,i,{shade:1.1});else if(k==='pumpkin'?i%2===0:true)b.put(k,m*u,y-.02,v+.1*(hash(i,j)-.5),i*2,(k==='pumpkin'?1.05:1.1)*(.8+.4*hash(i,j+3)))})})
  each(16,i=>plant(b,[9,3,9][i%3],m*(X+W/2+.5),G(X+W/2+.5,Z-D/2+i*.4)-.02,Z-D/2+i*.4,.9+.4*hash(i,8),.6,i,{lean:.1,shade:.95+.2*hash(i,1)}))}
 yield
 // Gate posts, open for as long as anybody remembers.
 for(const f of sides){const q=b.at(f*3.6,ground(f*3.6,28),28);q.round('oak',peeled[3],0,-.4,0,.13,2.1,.11,8);q.box('oak',peeled[1],0,1.68,0,.34,.07,.34)}
 {const q=b.at(3.5,ground(3.5,28),28,1.9);for(const y of [.2,.62,1.05,1.35])q.box('oak',grey[1],-1.65,y,0,3.2,.1,.05);for(const x of [-.1,-1.6,-3.2])q.box('oak',grey[0],x,.16,.04,.09,1.32,.05);q.beam('oak',grey[2],[-.15,.2,.05],[-3.1,1.36,.05],.09,.03)}
 // Something to do with the horse, who is out.
 {const q=at(5.2,-1.2,m*.3);q.put('trough',0,0,0,0,1.15)}b.put('hay',m*4.6,G(4.6,-7),-7,.5,1);b.put('hay',m*4.4,G(4.4,-8.2),-8.2,.1,1);b.put('hay',m*4.5,G(4.5,-7.6)+.44,-7.6,.9,1)
 b.put('woodpile',m*-17.4,G(-17.4,10),10,PI/2,1.35);b.put('woodpile',m*-17.4,G(-17.4,12.6),12.6,PI/2,1.35);{const q=at(-6.3,2.2,.4);q.put('stump',0,-.03,0,0,.9);}
 b.put('wheelbarrow',m*2.6,G(2.6,-6),-6,m*2,1);b.put('can',m*1.9,G(1.9,4.6),4.6,.2,1);b.put('bucket',m*1.8,G(1.8,2.9),2.9,1,1);b.put('barrel',m*-7.1,G(-7.1,4.6)+.0,4.6,0,1);b.put('barrel',m*4.55,G(4.55,-4.6),-4.6,1,1);b.put('grindstone',m*-11,G(-11,-9),-9,.7,1)
 {const q=at(17.6,2.5,m*-.5);fork(q,0,0,0,.05);haystack(q.at(m*-1.2,-.05,-.6),1.3,1.35,0,{seed:h.look+4})}
 yield
 return null
}
