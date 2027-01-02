// What stands where the human memories happened. The plan, with its paths and
// clearings, is in shared/shoreScenes.js. Everything is measured from the
// quest's own work piece, with +z towards whoever is handling it.
import * as T from 'three'
import {bough,sward} from './foliage.js'
import {hash} from './timbers.js'
import {log,boulder,campfire,bench,canoe,paddle,tent,peeled,grey} from './backwoods.js'
import {tau,sides} from './portsMason.js'
import {stool,sack} from './shoreWork.js'
import {carry,carryRests} from '../shared/shoreScenes.js'

const {sin,cos,PI,min,max,hypot,floor}=Math
const bark=[0x9a7d62,0xab8a6b,0x87705c,0xb0956f],char=[0x2e2825,0x3a322c,0x25211f,0x453a32]
const ash=0x8d877d,tar=0x332b25,flax=0xcfbb94,linen=0xd8c9a2,madder=0x9a4534,woad=0x4f6a78,pine=0xc59359,oak=0x845438

const unit=(x,y,z)=>{const l=hypot(x,y,z)||1;return [x/l,y/l,z/l]}
const pick=(list,k)=>list[floor(hash(k,3.7)*list.length)%list.length]
const along=(a,c,t)=>a.map((v,i)=>v+(c[i]-v)*t)

// Blades of the same grass that grows underfoot, set against what has stood
// here long enough for it to creep up to.
const blades=new Map(),hues=new Map()
function tuft(b,x,y,z,s=.4,seed=1){
 const kind=seed%5
 let g=blades.get(kind)
 if(!g)blades.set(kind,g=sward(kind+3,34,{width:.024,reach:.52,wild:1.1}))
 const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,a=hash(x,z)*tau,k=cos(a),q=sin(a)
 const turn=(px,pz)=>[px*k+pz*q,pz*k-px*q],made=[]
 for(let i=0;i<p.count;i++){
  const key=[0,1,2].map(j=>Math.round(c.array[i*3+j]*48)).join()
  let hex=hues.get(key)
  if(hex===undefined){const [r,gr,bl]=key.split(',').map(v=>v/48);hues.set(key,hex=new T.Color().setRGB(r,gr,bl).getHex())}
  const [px,pz]=turn(p.getX(i),p.getZ(i)),[nx,nz]=turn(n.getX(i),n.getZ(i))
  made.push(b.vertex('tuft',hex,[x+px*s,y+p.getY(i)*s,z+pz*s],unit(nx,n.getY(i),nz),0,0,1))
 }
 const ix=g.index.array
 for(let i=0;i<ix.length;i+=3)b.link('tuft',made[ix[i]],made[ix[i+1]],made[ix[i+2]])
}
// A ragged skirt of grass and small stones round the foot of something.
function foot(b,ground,x,z,r,seed=1,n=7){
 for(let i=0;i<n;i++){
  const a=tau*(i+hash(seed,i))/n,d=r*(1+.5*hash(i,seed+2)),u=x+d*sin(a),v=z+d*cos(a),y=ground(u,v)
  if(y<-ground.level+.02)continue
  tuft(b,u,y-.03,v,.3+.35*hash(i,seed+5),seed+i)
  if(i%3===0)boulder(b,u+.2,y+.03,v-.1,.22+.2*hash(i,8),.16,.26,{seed:i+seed,fine:1,moss:.3})
 }
}
// One textured spray of leaves, lit with the rest of its crown.
function leaves(b,from,to,wide,centre,shade,form=10,tint=0xdcf2c8){
 const d=[to[0]-from[0],to[1]-from[1],to[2]-from[2]],s=unit(d[2],.25*d[0],-d[0])
 let last
 for(let j=0;j<3;j++){
  const t=j/2,pair=sides.map(e=>{
   const p=[0,1,2].map(k=>from[k]+d[k]*t+s[k]*wide*.5*e)
   p[1]+=wide*.22*t*(1-t)
   return b.vertex('bough',tint,p,unit(p[0]-centre[0],p[1]-centre[1]+.4,p[2]-centre[2]),...bough(form,.5+.5*e,t),shade*(.76+.24*t))
  })
  if(j)b.link('bough',last[0],last[1],pair[1],last[0],pair[1],pair[0])
  last=pair
 }
}
// A hawthorn grown to a small tree: crooked stems, each carrying its own
// heap of leaves down nearly to the ground on the light side, with white
// blossom in flat heads and last autumn's haws.
function hawthorn(b,x,y,z,size,seed){
 const clumps=[[0,2.75,0,1.15]]
 for(let i=0;i<6;i++){const a=tau*(i+.6*hash(seed,i))/6,r=(.75+.75*hash(i,seed+1))*size;clumps.push([r*sin(a)/size,1.35+1.15*hash(seed+2,i),r*cos(a)/size,.62+.36*hash(i,seed+3)])}
 for(const [k,[cx,cy,cz,cr]] of clumps.entries()){
  const c=[x+cx*size,y+cy*size,z+cz*size],R=cr*size,a=tau*hash(k,seed)
  // A stem that wanders on its way out.
  const root=[x+.17*cos(seed+k*2.4),y-.4,z+.17*sin(seed+k*2.4)],bend=[x+cx*size*.25+.22*cos(a),y+.95*size,z+cz*size*.25+.22*sin(a)],elbow=along(bend,c,.55);elbow[0]+=.18*sin(a*3);elbow[1]-=.12
  b.tube('bark',k%2?0x6d5c4c:0x7d6a58,[root,bend,elbow,c],t=>(k?.085:.14)*size*(1-.78*t),7)
  const n=k?30:54
  for(let j=0;j<n;j++){
   const up=1-2*(j+.5)/n,flat=Math.sqrt(1-up*up),q=j*2.39996+seed+k
   const out=.55+.7*hash(seed+k,j),d=[flat*cos(q)*R*out,up*R*.72*out,flat*sin(q)*R*out]
   const from=[c[0]+d[0]*.35,c[1]+d[1]*.35,c[2]+d[2]*.35],to=[c[0]+d[0],c[1]+d[1],c[2]+d[2]]
   if(j%5===0)b.tube('bark',0x5e4e41,[c,from,to],t=>.028*size*(1-.85*t),5)
   leaves(b,from,to,(.44+.28*hash(j,seed+k))*size,c,.8+.4*hash(seed+3,j+k),j%4?10:1,j%4?0xdcf2c8:0xc4e0b0)
   const head=along(from,to,1.04)
   if(up>-.15&&j%2===0)for(let i=0;i<9;i++)b.facets('plain',i%3?0xf6f2e2:0xe2dfca,head[0]+.22*(hash(i,j)-.5),head[1]+.05+.06*hash(j,i+k),head[2]+.22*(hash(i+j,seed)-.5),.036,.022,.018,5)
   else if(up<.1&&j%7===1)for(let i=0;i<6;i++)b.facets('plain',i%2?0x8f2d20:0xb23a24,head[0]+.13*(hash(i,j+1)-.5),head[1]-.09*hash(j+1,i),head[2]+.13*(hash(i+j,seed+1)-.5),.03,.052,.022,6)
  }
 }
}
// Loops of hide round two crossing timbers.
function lashing(b,x,y,z,r,turns=3){
 for(let i=0;i<turns;i++){
  const u=x+(i-1)*.07
  b.cord(Array.from({length:13},(_,k)=>{const a=tau*k/12;return [u+.05*sin(a),y+r*cos(a),z+r*sin(a)]}),.014,flax)
 }
}
// A sheet hung between two points, bellied by the wind. Seen from both faces.
function cloth(b,left,right,drop,colour,{belly=.3,rag=0,seed=1,cols=8,rows=5}={}){
 const at=(i,j)=>{
  const u=i/cols,v=j/rows,p=along(left,right,u)
  const torn=rag&&j===rows?rag*drop*hash(i,seed):0
  return [p[0],p[1]-drop*v+torn-.12*sin(PI*u)*(1-v),p[2]+belly*sin(PI*u)*sin(PI*v*.9)]
 }
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  if(rag&&j>rows-3&&hash(i*7+seed,j)<rag*.45)continue
  const q=[at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j)],shade=.9+.1*cos(i*1.9+seed)
  b.face('canvas',colour,...q,shade);b.face('canvas',colour,q[1],q[0],q[3],q[2],shade*.82)
 }
}
// Cold ash and cinders lying flat on the ground.
function cinders(b,ground,x,z,r,seed,n=60){
 for(let i=0;i<n;i++){
  const a=tau*hash(seed,i),d=r*Math.sqrt(hash(i,seed+1)),u=x+d*sin(a),v=z+d*cos(a),y=ground(u,v)
  if(y<-ground.level+.03)continue
  b.facets('plain',i%7===0?ash:i%3?0x211d1b:0x3c3531,u,y-.01,v,.05+.16*hash(i,seed+4),.02+.03*hash(i,seed+6),.03,6)
 }
}
const stump=(b,ground,x,z,r,seed)=>{
 const y=ground(x,z)
 b.round('bark',pick(bark,seed),x,y-.3,z,r*1.15,.7,r,11)
 b.round('oak',0xd9b98b,x,y+.39,z,r*.96,.02,r*.96,11)
 b.round('oak',0xa97f55,x,y+.405,z,r*.42,.012,r*.4,9)
 for(let i=0;i<5;i++){const a=tau*hash(seed,i);b.beam('bark',0x6f5a48,[x+r*sin(a),y+.15,z+r*cos(a)],[x+2.1*r*sin(a),ground(x+2.1*r*sin(a),z+2.1*r*cos(a))-.05,z+2.1*r*cos(a)],.14,.1)}
}

// --- the raft
function raft(b,ground,lights){
 const deck=.45
 // Eleven trunks, barked, their butts to the shore.
 for(let i=-5;i<=5;i++){
  const x=i*.5,r=.255+.04*hash(i,2),near=1.55+.55*hash(i,5),far=-13.4-1.1*hash(i,9),y=deck-r
  log(b,[x+.02*(hash(i)-.5),y-.02,near],[x+.05*(hash(i,4)-.5),y-.03,far],r,{top:r*.86,m:'bark',tint:pick(bark,i+9),end:0xd6b488,sides:12})
  // A hand's width of bark skinned off where the load dragged.
  log(b,[x,deck-.04,-3-4*hash(i,7)],[x,deck-.045,-6-5*hash(i,8)],.055,{tint:pick(peeled,i+3),end:null,sides:7})
 }
 for(const [k,z] of [1.5,-2.7,-7.8,-12.5].entries()){
  log(b,[-3.05,deck+.04,z+.07*k],[3.05,deck+.04,z-.05*k],.1,{tint:pick(grey,k),sides:9})
  for(let i=-5;i<=5;i++)lashing(b,i*.5,deck-.01,z+.012*(i+5)*(k%2?-1:1),.14,3)
 }
 // The mast: a young pine, and the best blanket for a sail.
 const mx=-.1,mz=-8.9
 log(b,[mx,deck-.5,mz],[mx+.05,6.6,mz-.12],.13,{top:.065,tint:pick(peeled,1),sides:11})
 log(b,[mx-1.9,5.45,mz+.02],[mx+1.95,5.75,mz-.1],.06,{tint:pick(grey,2)})
 cloth(b,[mx-1.75,5.43,mz+.12],[mx+1.8,5.7,mz+.02],3.15,linen,{belly:.55,seed:3,cols:10,rows:7})
 // Two patches from older clothes.
 for(const [u,v,col,w] of [[-.9,3.6,madder,.85],[.55,4.6,woad,.7]]){
  const q=[[mx+u,v,mz+.66],[mx+u+w,v+.04,mz+.64],[mx+u+w-.05,v+w*.8,mz+.58],[mx+u+.03,v+w*.78,mz+.6]]
  b.face('canvas',col,...q,.95);b.face('canvas',col,q[1],q[0],q[3],q[2],.75)
 }
 for(const f of sides){
  b.cord([[mx,6.5,mz-.1],[f*2.7,deck+.1,-7.8]],.017,flax)
  b.cord([[mx+f*1.75,5.5,mz+.06],[mx+f*2.1,3,mz+1],[f*2.6,deck+.12,-5.4]],.013,flax)
 }
 b.cord([[mx,6.55,mz-.12],[0,deck+.1,-13.2]],.017,flax)
 b.face('canvas',madder,[mx,6.58,mz-.12],[mx+1.25,6.42,mz-.12],[mx+.02,6.24,mz-.12],null,.95);b.face('canvas',madder,[mx+1.25,6.42,mz-.12],[mx,6.58,mz-.12],[mx+.02,6.24,mz-.12],null,.75)
 // Everything they owned: five chairs, the bed in its shelter, the table legs up.
 for(const [x,z,a,i] of [[-1.85,-1.5,2.4,0],[1.9,-2,-2.2,1],[-2.05,-4.3,1.3,2],[2,-4.6,-1.1,3],[-1.4,-5.7,3.5,4]])stool(b,x,deck,z,a)
 const table=b.at(.75,deck,-6.25,.12)
 for(let i=0;i<5;i++)table.box('oak',i%2?oak:pine,-.52+i*.26,0,0,.25,.09,1.5)
 for(const x of [-.5,.5])for(const z of [-.58,.58])table.beam('oak',oak,[x,.08,z],[x*1.04,.82,z*1.04],.09,.09)
 table.cord([[-.52,.78,-.6],[.52,.78,.6],[.52,.4,-.6],[-.5,.09,.62]],.015,flax)
 for(const [name,x,z,a,s] of [['chest',1.75,-6.3,.5,1.25],['barrel',-1.9,-7,0,1.1],['barrel',-1.35,-7.55,1,1],['crate',1.9,-7.4,.3,1.15],['crate',1.75,-7.5,-.2,.8],['basket',-2.2,-5.4,.6,1.2],['cauldron',-.75,-4.1,0,1.1],['bedroll',.9,-9.6,.4,1.3],['coil',-2.2,-12,0,1.4],['bucket',2.35,-1,0,1.1],['netheap',2,-11.6,1.2,1.2]])b.put(name,x,deck+(name==='crate'&&s<1?.62:.01),z,a,s)
 sack(b,2.2,deck,-9,.34,.75);sack(b,1.6,deck,-8.75,.3,.62);sack(b,2.05,deck,-8.35,.27,.55)
 tent(b.at(0,deck,-10.8,0),{w:2.1,d:2.4,h:1.65,dye:0xb3a07a,open:.8})
 // The long sweep in its crutch at the far end.
 for(const f of sides)b.beam('oak',oak,[f*.32,deck,-12.9],[-f*.14,deck+1.05,-12.9],.11,.11)
 b.tube('oak',pine,[[.9,deck+1.2,-10.2],[0,deck+.93,-12.9],[-.95,.1,-16.2]],.055,8)
 b.beam('oak',oak,[-.95,.12,-16.1],[-1.22,-.28,-17.2],.52,.07)
 // The mooring line, run up the bank to a stake.
 const sx=-3.7,sz=3.1,sy=ground(sx,sz)
 b.tube('oak',0x6d5a47,[[sx,sy-.3,sz],[sx-.22,sy+.8,sz+.2]],t=>.085-.02*t,8)
 b.cord([[-2.5,deck+.06,1.5],[-3.1,deck-.18,2.4],[sx-.12,sy+.42,sz+.11]],.032,flax)
 // Camp: the first fire on this side.
 const fx=-3.6,fz=5,fy=ground(fx,fz)
 campfire(b,fx,fy,fz,1.15,{lit:true,smoke:.75})
 lights.push({x:fx,y:fy+.7,z:fz,colour:0xff9a4a,power:11})
 const top=[fx,fy+1.85,fz]
 for(const a of [.3,2.4,4.5]){const u=fx+.95*sin(a),v=fz+.95*cos(a);b.tube('bark',0x5e4e40,[[u,ground(u,v)-.1,v],along([u,ground(u,v),v],top,1.08)],.04,7)}
 b.cord([top,[fx,fy+1.12,fz]],.009,tar)
 b.put('cauldron',fx,fy+.75,fz,.4,.9)
 bench(b,fx+1.9,ground(fx+1.9,fz+.4),fz+.4,-1.45,1.9)
 bench(b,fx-.3,ground(fx-.3,fz+2),fz+2,.12,1.7)
 // A lean-to of sailcloth on two crossed poles, its back to the wind.
 const lx=-6.6,lz=6.4,ly=ground(lx,lz),m=b.at(lx,ly,lz,.9)
 for(const f of sides){m.beam('bark',0x5e4e40,[f*1.45,-.4,.9],[f*1.38,2.15,.75],.13,.13);m.beam('bark',0x6d5a47,[f*1.38,2.12,.75],[f*1.5,ground(lx,lz)-ly,-1.35],.09,.09)}
 log(m,[-1.65,2.15,.75],[1.65,2.15,.75],.065,{tint:pick(grey,1)})
 for(let i=0;i<8;i++){
  const a=-1.45+i*.3625,c=a+.3625,q=[[a,2.2,.75],[c,2.2,.75],[c,.12,-1.35],[a,.12,-1.35]]
  m.face('canvas',i%3?0xc8b48a:0xb7a177,...q,.72);m.face('canvas',i%3?0xc8b48a:0xb7a177,q[1],q[0],q[3],q[2],.95)
 }
 m.put('bedroll',-.4,0,-.4,1.4,1.3);m.put('basket',.9,0,-.5,0,1);m.put('jug',.5,0,.1,0,1.2)
 // Washing on a line: the river got into everything.
 const a=[1.9,ground(1.9,5.2),5.2],c=[6.2,ground(6.2,6.6),6.6]
 for(const p of [a,c])b.tube('bark',0x6d5a47,[[p[0],p[1]-.3,p[2]],[p[0],p[1]+1.95,p[2]]],t=>.07-.02*t,8)
 const line=t=>{const p=along(a,c,t);p[1]+=1.85-.18*sin(PI*t);return p}
 b.cord(Array.from({length:13},(_,i)=>line(i/12)),.011,flax)
 for(const [t0,t1,h,col] of [[.07,.27,1.05,linen],[.34,.46,.65,madder],[.54,.8,.85,0xbfb7a2],[.85,.94,.55,woad]])cloth(b,line(t0),line(t1),h,col,{belly:.22,rag:.14,cols:6,rows:5,seed:floor(t0*90)})
 // Where the timber came from: stumps, lopped boughs pointing the way it was dragged.
 for(const [x,z,r,k] of [[4.6,7.4,.36,1],[6.4,3.8,.31,2],[3.4,10.6,.28,3],[-7.8,1.6,.34,4],[7.6,9.2,.3,5]])stump(b,ground,x,z,r,k)
 for(let i=0;i<26;i++){
  const x=2.6+4.2*hash(i,11),z=.8+7*hash(i,12),y=ground(x,z),to=[x-.9-.5*hash(i),ground(x-.9,z-1)+.16,z-1-.4*hash(i,2)]
  b.tube('bark',0x6a5646,[[x,y+.04,z],to],t=>.035-.022*t,5)
  for(let j=0;j<4;j++){
   const from=along([x,y+.06,z],to,.2+.2*j),tip=[from[0]-.5+(j%2?.55:-.05)*hash(i,j),from[1]+.06+.2*hash(j,i),from[2]-.55+.4*hash(i+j,3)]
   // The outer ones have already turned brown.
   leaves(b,from,tip,.42+.18*hash(i,j+7),[x,y-.6,z],.72+.3*hash(j,i+1),i%3?8:13,i%4?0xc8d8a0:0xd8a868)
  }
 }
 for(const i of [0,1,2])log(b,[3.7-i*.1,ground(3.7,3.4)+.12+i*.19,2.9+i*.17],[5.9,ground(5.9,4.3)+.12+i*.19,4+i*.1],.13,{m:'bark',tint:pick(bark,i),end:0xd6b488})
 b.put('axe',4.6,ground(4.6,7.4)+.52,7.4,.6,1.3,null,0,.9);b.put('saw',6.2,ground(6.2,3.8)+.42,3.8,.2,1.2)
 for(let i=0;i<80;i++){const x=3+4.5*hash(i,21),z=2.5+6.5*hash(i,22);b.box('oak',i%2?0xd9b98b:0xc4a073,x,ground(x,z),z,.05+.1*hash(i,3),.012,.04+.05*hash(i,4))}
 // Unloaded and not yet carried up.
 for(const [name,x,z,a,s] of [['barrel',-1.5,3,0,1.05],['crate',-1.9,3.9,.5,1],['crate',-1.85,3.8,.1,.72],['sack',-1.1,3.9,0,1.2],['chest',-.9,4.8,2,1],['trough',-5.6,3.6,1.9,1]])b.put(name,x,ground(x,z)+(name==='crate'&&s<.8?.5:0),z,a,s)
 for(const [x,z,r,k,n] of [[sx,sz,.35,1,6],[fx-.3,fz+2,1.1,2,9],[lx,lz,2,3,14],[a[0],a[2],.3,4,6],[c[0],c[2],.3,5,6],[-2.6,1.9,1,6,9],[2.7,2,1,7,8],[4.6,7.4,.7,8,7],[6.4,3.8,.6,9,6]])foot(b,ground,x,z,r,k,n)
}

// --- the burnt pier
function belle(b,ground){
 const deck=.62
 // Piles in pairs, burnt to points, with what is left of the lamp hooks.
 const piles=[]
 for(let k=0;k<8;k++){
  const z=1-k*3.2+.2*hash(k,3)
  for(const f of sides){
   const x=f*(1.55+.08*hash(k,f+4)),bed=min(ground(x,z),.4),top=k===0?1.5:.85+1.25*hash(k,f+2)**2
   log(b,[x+f*.04,bed-.5,z],[x,top,z],.2,{top:.17,m:'bark',tint:pick(char,k+f+9),end:null,sides:10})
   // The burnt head: uneven splinters, grey at the tips.
   for(let i=0;i<5;i++){const a=tau*i/5+k,u=x+.09*sin(a),v=z+.09*cos(a);b.tube('bark',i%2?char[2]:0x57504a,[[u,top-.08,v],[u+.02*sin(a),top+.06+.26*hash(k*5+i,f),v]],t=>.075*(1-t)+.006,5)}
   piles.push([x,z,top,k,f])
   if(ground(x,z)>.02)foot(b,ground,x,z,.34,k*3+f,6)
  }
 }
 for(const [x,z,top,k,f] of piles)if((k+f+9)%3===0&&top>1.1){
  b.tube('plain',0x5a3b28,[[x,top-.24,z],[x+f*.3,top-.16,z],[x+f*.42,top-.28,z],[x+f*.38,top-.38,z]],.022,6)
 }
 for(const f of sides){
  log(b,[f*1.12,deck-.17,3],[f*1.12,deck-.17,-12.4],.12,{m:'bark',tint:char[1],end:0x1d1815})
  log(b,[f*1.12,deck-.17,-12.4],[f*1.5,-.3,-17.6],.12,{m:'bark',tint:char[0],end:0x1d1815})
 }
 // Planking: whole by the shore, then burnt through, then gone.
 for(let i=0;i<56;i++){
  const z=2.85-i*.29,far=max(0,(-z-6)/8),h=hash(i,6)
  if(h<far*.85&&z<-8.8)continue
  const w=z<-8.8?1+1.7*hash(i,8):2.92+.14*hash(i,9),x=z<-8.8?(hash(i,10)-.5)*(3-w):(hash(i,11)-.5)*.1
  const col=z>.2&&h>.35?pick([0x6b513c,0x7c5f45,0x57432f],i):pick(char,i)
  b.box('oak',col,x,deck-.09-(z<-8.8?.05*h:0),z,w,.075,.265)
 }
 for(let i=0;i<9;i++){
  const z=-7.6-i*1.05,x=(hash(i,14)-.5)*3.6,dip=-.25-.5*hash(i,15)
  b.beam('oak',pick(char,i),[x,deck-.14,z],[x+.8*(hash(i,16)-.5)+(x>0?.9:-.9),dip,z-.7*hash(i,17)],.24,.07)
 }
 // The step up from the strand.
 b.box('oak',0x5d4734,0,.28,3.55,2.3,.1,.42)
 // Her ribs, standing out of the shallows along the pier.
 const keelX=6.4,from=-3.6,to=-18.6,n=14,keel=-.3
 log(b,[keelX,keel,from+.3],[keelX,keel-.05,to],.19,{m:'bark',tint:char[0],end:0x191513})
 const half=i=>2.35*Math.sin(PI*(i+.9)/(n+.8))**.55
 const rib=(i,f,t)=>{const w=half(i),z=from+(to-from)*(i+.5)/n;return [keelX+f*w*Math.sin(t*PI/2)**.7,keel+(2.65-.2*hash(i,2))*t**1.75,z+.05*hash(i,f+3)*t]}
 const reach=(i,f)=>{const h=hash(i*3+f,13);return h<.18?.42+h:h<.45?.74:1}
 for(let i=0;i<n;i++)for(const f of sides){
  const top=reach(i,f),pts=Array.from({length:9},(_,j)=>rib(i,f,top*j/8))
  b.tube('bark',pick(char,i+f+3),pts,t=>.125-.045*t,8)
  const p=pts[8]
  b.tube('bark',0x5f574f,[p,[p[0]+.05*f,p[1]+.18*hash(i,f+8),p[2]]],t=>.07*(1-t)+.004,5)
 }
 // A few strakes still fastened to them, on the side away from the fire.
 for(const [t,a,c,f] of [[.3,0,13,1],[.46,2,11,1],[.62,5,9,1],[.3,1,8,-1],[.47,3,6,-1]])for(let i=a;i<c;i++){
  const p=rib(i,f,t),q=rib(i+1,f,t+.012*hash(i,t*9))
  if(reach(i,f)<t||reach(i+1,f)<t)continue
  b.beam('oak',pick(char,i+2),p,q,.07,.27)
 }
 // Stem and sternpost, and the iron that did not burn.
 b.tube('bark',char[0],[[keelX,keel,to+.4],[keelX,.4,to-.5],[keelX,1.9,to-1.1],[keelX-.05,3.7,to-1]],t=>.2-.08*t,9)
 b.tube('bark',char[1],[[keelX,keel,from],[keelX,1,from+.35],[keelX,2.4,from+.42]],t=>.18-.05*t,9)
 for(const y of [1,1.8,2.7])b.tube('plain',0x6a3f28,Array.from({length:15},(_,i)=>{const a=tau*i/14,z=to-(y>2.5?1.04:y>1.4?.95:.72);return [keelX+.15*sin(a),y,z+.17*cos(a)]}),.022,6)
 // The mast, snapped, with her yard hanging and a rag of sail on it.
 const mast=[keelX-.1,6.9,-10.2]
 log(b,[keelX,keel,-10.5],mast,.2,{top:.13,m:'bark',tint:char[3],end:null,sides:11})
 for(let i=0;i<6;i++){const a=tau*i/6;b.tube('bark',i%2?char[2]:0x6b625a,[[mast[0]+.08*sin(a),6.7,mast[2]+.08*cos(a)],[mast[0]+.1*sin(a),7+.45*hash(i,4),mast[2]+.1*cos(a)]],t=>.07*(1-t)+.004,5)}
 const ya=[keelX-2.5,3.7,-9.75],yb=[keelX+2,5.9,-10]
 log(b,ya,yb,.085,{m:'bark',tint:char[1],end:0x1a1614})
 cloth(b,along(ya,yb,.06),along(ya,yb,.6),2.1,0x6e6354,{belly:.4,rag:.85,seed:8,cols:9,rows:7})
 for(const [p,q] of [[mast,[keelX,1.9,to-1.1]],[mast,[keelX+2,.9,-6]],[ya,[1.55,1.1,-5.4]]])b.cord([p,along(p,q,.5).map((v,i)=>i===1?v-.5:v),q],.019,tar)
 // Fallen timber all lies the way the wind took the fire: out into the lake.
 for(let i=0;i<22;i++){
  const x=-4.5+9*hash(i,31),z=.4+3.4*hash(i,32)-(i%3?0:5*hash(i,33)),y=max(-.06,ground(x,z))
  if(Math.abs(x)<1.9&&z<3)continue
  const len=.5+1.7*hash(i,34),a=2.5+.55*(hash(i,35)-.5)
  b.beam('oak',pick(char,i),[x,y+.06,z],[x+len*sin(a),max(-.12,ground(x+len*sin(a),z+len*cos(a)))+.09,z+len*cos(a)],.09+.1*hash(i,36),.09)
 }
 cinders(b,ground,-2.9,1.4,2.6,3,90);cinders(b,ground,2.9,1.7,2.1,5,60)
 // The capstan she was warped in by, on the shore, half burnt.
 const cx=-3.4,cz=2.2,cy=ground(cx,cz),m=b.at(cx,cy,cz)
 m.round('bark',char[1],0,-.15,0,.46,.3,.44,14);m.round('oak',0x4a3a2d,0,.14,0,.26,.62,.32,14);m.round('bark',char[0],0,.75,0,.42,.24,.4,14)
 for(let i=0;i<6;i++){m.round('plain',0x6a3f28,0,.2+i*.002,0,.3,.04,.3,14);const a=tau*i/6,len=i%3?1.35:.55;m.beam('oak',i%3?0x3a2f27:char[0],[.34*sin(a),.87,.34*cos(a)],[len*sin(a),.87-(i===4?.6:0),len*cos(a)],.08,.08)}
 m.cord([[.3,.35,0],[.7,.04,.5],[1.5,.05,.4],[1.72,-cy+ground(cx+1.72,cz-.5)+.06,-.5]],.035,tar)
 b.put('anchor',-2.4,ground(-2.4,4.6)+.02,4.6,.7,1.6,null,-1.35)
 b.put('coil',-4.4,ground(-4.4,1.2),1.2,0,1.5,0x4b4038);b.put('coil',1.9,ground(1.9,3.9),3.9,1,1,0x4b4038)
 for(const [x,z,r,t] of [[-1.9,5.2,.33,.1],[-2.5,5.5,.3,1.2],[3.4,2.6,.36,.5]]){
  const y=ground(x,z)+.03
  b.tube('plain',0x6a3f28,Array.from({length:19},(_,i)=>{const a=tau*i/18;return [x+r*sin(a),y+.16*sin(t)*sin(a),z+r*cos(a)]}),.014,5)
 }
 for(const [x,z,r,k,count] of [[cx,cz,.65,11,9],[-2.4,4.6,.5,12,6],[3.3,2,1,13,8],[-5,3.5,1.4,14,11],[1.7,4.6,.8,15,7]])foot(b,ground,x,z,r,k,count)
 rocks(b,ground,[[-6.5,1,1.3],[-5.6,.2,.8],[4.6,3.4,1.1],[5.5,2.8,.7],[-3.8,6.4,.9]])
}
const rocks=(b,ground,list)=>{for(const [i,[x,z,w]] of list.entries())boulder(b,x,ground(x,z)+w*.16,z,w,w*.62,w*.85,{seed:i+4,a:i*1.9,moss:.35})}

// --- the long carry
// A lob pine: the paddlers stripped a tall tree to a tuft, so the landing
// could be picked out from across the water.
function lobPine(b,x,y,z,H,seed){
 const top=[x+.35*(hash(seed,1)-.5),y+H,z+.35*(hash(seed,2)-.5)]
 log(b,[x,y-.5,z],top,.34,{top:.09,m:'bark',tint:pick(bark,seed),end:null,sides:12})
 // The stubs of what was lopped.
 for(let i=0;i<22;i++){
  const t=.2+.62*i/22,a=i*2.4+seed,p=along([x,y,z],top,t),r=.34-.25*t
  b.tube('bark',0x6a5646,[[p[0]+r*sin(a),p[1],p[2]+r*cos(a)],[p[0]+(r+.34)*sin(a),p[1]+.14,p[2]+(r+.34)*cos(a)]],u=>.055*(1-.55*u),6)
 }
 const crown=[top[0],top[1]-.7,top[2]]
 for(let i=0;i<54;i++){
  const t=i/54,a=i*2.39996+seed,reach=(3.1-2.4*t)*(.7+.5*hash(seed,i)),h=top[1]-3+3.5*t
  const from=[top[0],h,top[2]],to=[top[0]+reach*sin(a),h+.25-.6*hash(i,seed),top[2]+reach*cos(a)]
  if(i%4===0)b.tube('bark',0x5e4e41,[from,to],u=>.05*(1-.8*u),5)
  leaves(b,from,to,1.4-.5*t,crown,.8+.35*hash(i,seed+3),12,0xcfe6c0)
 }
}
function thorn(b,ground){
 const at=(x,z,up=0)=>[x,ground(x,z)+up,z]
 // Skids laid into both waters so a loaded canoe would not scrape.
 for(const [a,c] of [[carry[1],carry[0]],[carry.at(-2),carry.at(-1)]]){
  const yaw=Math.atan2(c[0]-a[0],c[1]-a[1]),dx=sin(yaw),dz=cos(yaw)
  for(let i=0;i<6;i++){
   const x=c[0]+dx*(i*.75-1.8),z=c[1]+dz*(i*.75-1.8),y=max(-ground.level-.06,ground(x,z))+.06
   log(b,[x-dz*1.25,y,z+dx*1.25],[x+dz*1.25,y+.02,z-dx*1.25],.12,{m:'bark',tint:pick(bark,i),end:0xc9a779})
  }
 }
 // A blaze post at each end: a canoe cut in it and painted, and a red rag.
 for(const [x,z,face] of [[3.6,-17.6,.2],[-43,-18.6,1.9]]){
  const y=ground(x,z),m=b.at(x,y,z,face)
  log(m,[0,-.5,0],[.06,5.6,.03],.19,{top:.11,tint:pick(peeled,2),sides:12})
  m.round('oak',0x3a2c22,.056,5.58,.03,.14,.2,.02,8)
  const hull=[[-.52,2.55,.17],[.52,2.55,.17],[.34,2.34,.17],[-.34,2.34,.17]]
  m.face('oak',0x8f3a2b,hull[3],hull[2],hull[1],hull[0],.95)
  for(const f of sides)m.beam('plain',tar,[f*.34,2.34,.18],[f*.62,2.68,.18],.04,.02)
  m.beam('plain',tar,[-.34,2.34,.18],[.34,2.34,.18],.035,.02);m.beam('plain',0xf0e6cc,[-.4,2.45,.182],[.4,2.45,.182],.03,.02)
  cloth(m,[.12,5.25,.06],[2.1,4.9,.55],1.05,0xb4472f,{belly:.16,cols:7,rows:4,rag:.35,seed:5})
  m.cord([[.12,5.25,.06],[-.05,5.2,.17],[-.14,5.26,0],[.08,5.3,-.12],[.17,5.25,.06]],.018,flax)
  for(let i=0;i<5;i++)boulder(b,x+.45*sin(i*1.3),y+.1,z+.45*cos(i*1.3),.5,.36,.45,{seed:i+2,fine:1,moss:.35})
  foot(b,ground,x,z,.7,i32(x),9)
 }
 for(const [x,z,k] of [[8.4,-15.6,2],[-46.5,-14.5,5]]){
  lobPine(b,x,ground(x,z),z,17,k)
  foot(b,ground,x,z,.55,k*9,11)
 }
 // The canoe rack, with one turned over on it out of the weather.
 const rack=b.at(-14,0,6.5),ry=ground(-14,6.5),bar=ry+1.5
 for(const f of sides){
  const x=f*2.5
  for(const s of sides)log(rack,[x,ground(-14+x,6.5+s*.62)-.35,s*.62],[x,bar+.2,-s*.1],.085,{m:'bark',tint:pick(bark,f+s+4),end:0xc9a779})
  log(rack,[x,bar,-.9],[x,bar,.9],.075,{tint:pick(grey,f+2),sides:10})
  rack.cord([[x,bar+.04,-.16],[x+.06,bar+.2,0],[x,bar+.04,.16]],.022,flax)
  log(rack,[x,ry+.62,-.48],[-x*.2,ry+.62,-.48],.05,{tint:grey[1]})
 }
 canoe(turned(b.at(-14,0,6.5,PI/2),bar+.075+.62),{L:7.6,B:1.35,D:.56})
 for(const [x,a,lean] of [[-1.5,.1,-.25],[-1.1,-.2,-.31],[1.7,.25,-.28]]){
  paddle(turnedLean(b,-14+x,ry+1.05,7.3,a,lean))
 }
 // Resting places: two forked posts and a pole to set a load on without stooping.
 for(const [i,[x,z]] of carryRests.entries()){
  const next=carry.reduce((best,p,j)=>hypot(p[0]-x,p[1]-z)<hypot(carry[best][0]-x,carry[best][1]-z)?j:best,0)
  const a=carry[max(0,next-1)],c=carry[min(carry.length-1,next+1)],yaw=Math.atan2(c[0]-a[0],c[1]-a[1])
  // Beside the trail, off to its right hand.
  const ox=x+cos(yaw)*1.75,oz=z-sin(yaw)*1.75,y=ground(ox,oz),m=b.at(ox,y,oz,yaw)
  for(const f of sides){
   log(m,[0,-.5,f*.95],[0,1.02,f*.95],.1,{m:'bark',tint:pick(bark,i+f+2),end:null})
   for(const s of sides)log(m,[0,.98,f*.95],[s*.17,1.35,f*.95],.055,{m:'bark',tint:pick(bark,i+s+5),end:0xc9a779})
   foot(b,ground,ox+sin(yaw)*f*.95,oz+cos(yaw)*f*.95,.24,i*7+f,6)
  }
  log(m,[0,1.13,-1.3],[0,1.16,1.3],.075,{tint:pick(peeled,i)})
  if(i!==1){sack(m,.34,0,-.45,.34,.8);sack(m,.5,0,.18,.28,.6)}
  else{
   m.put('crate',.45,0,.3,.4,1);m.put('barrel',-.4,0,-.35,0,.95)
   m.cord([[0,1.24,-.2],[.3,.7,0],[.62,.05,.2],[.9,.04,-.3]],.028,0x8a6a48)
  }
 }
 // The second rest had a fire: dried meat and haws, and the stones spat out.
 const fx=-19.6,fz=7.2,fy=ground(fx,fz)
 campfire(b,fx,fy,fz,.9,{lit:false});cinders(b,ground,fx,fz,.8,7,40)
 bench(b,fx+1.5,ground(fx+1.5,fz),fz,-1.5,1.8)
 for(let i=0;i<70;i++){const x=fx+.4+2*hash(i,41),z=fz-1+2*hash(i,42);b.facets('plain',i%4?0xb99a72:0x8f2d20,x,ground(x,z),z,.022,.022,.015,5)}
 b.put('basket',fx+1.2,ground(fx+1.2,fz-1),fz-1,0,1.1);b.put('jug',fx-1,ground(fx-1,fz+.4),fz+.4,0,1.3)
 // A load that broke at the crest and was never gathered up.
 sack(b,2.7,ground(2.7,1.6),1.6,.33,.7)
 const s=b.at(3.6,ground(3.6,1.1)+.17,1.1,.7)
 s.tube('canvas',0xbfa77f,[[-.4,0,0],[-.1,.06,0],[.22,.02,0],[.45,-.08,.02]],t=>.22-.13*t,12)
 for(let i=0;i<90;i++){const x=3.8+1.5*hash(i,51)**1.6,z=1+1.1*(hash(i,52)-.5)*(1+hash(i,51));b.facets('plain',i%3?0xe8dcc0:0x8f2d20,x,ground(x,z)-.005,z,.03+.05*hash(i,53),.012,.02,6)}
 b.put('basket',4.4,ground(4.4,2.5)+.18,2.5,.5,1,null,1.45)
 // A second canoe, run up at the north landing.
 const cx=7.2,cz=-16.6
 canoe(b.at(cx,max(0,ground(cx,cz))-.06,cz,-.45),{L:6.4,B:1.25,D:.52,end:0x355a62})
 paddle(turnedLean(b,cx-1.1,ground(cx-1.1,cz+1)+1,cz+1,.3,.2))
 // The white trees along the bend.
 for(const [x,z,size,k] of [[-4.4,2.2,1,1],[-7.4,6.2,1.18,2],[-19.5,7,.95,3],[-25,-1.6,1.12,4],[3.2,1.4,.82,5],[-31,1,.9,6],[5.4,-5.6,1.05,7]]){
  hawthorn(b,x,ground(x,z),z,size,k)
  foot(b,ground,x,z,.65,k*5,11)
 }
 // Cairns where the way bends, and the worn edges of it.
 for(const [x,z,h] of [[4.4,-9.4,1],[-10.6,.4,1.25],[-31,-7.4,1],[-1.8,-3.4,.7]]){
  const y=ground(x,z)
  for(let i=0;i<5;i++){const w=.75*h*(1-.16*i);boulder(b,x+.05*(hash(i,x)-.5),y+(.09+.2*i)*h,z,w,.24*h,w*.85,{seed:i*3+floor(h*10),fine:1,moss:i?0:.4,a:i*2.1})}
  foot(b,ground,x,z,.55*h,floor(h*31),8)
 }
 for(let k=1;k<carry.length;k++){
  const [x0,z0]=carry[k-1],[x1,z1]=carry[k],L=hypot(x1-x0,z1-z0),nx=(z1-z0)/L,nz=-(x1-x0)/L
  for(let d=0;d<L;d+=.75){
   const f=hash(k,d)<.5?-1:1,off=1.35+.9*hash(d,k),x=x0+(x1-x0)*d/L+nx*f*off,z=z0+(z1-z0)*d/L+nz*f*off,y=ground(x,z)
   if(y<-ground.level+.04)continue
   tuft(b,x,y-.04,z,.26+.4*hash(k+1,d),floor(d*7)+k)
   if(hash(d+3,k)<.14)boulder(b,x+nx*f*.4,y+.05,z+nz*f*.4,.3+.5*hash(d,k+4),.24,.4,{seed:floor(d)+k,fine:1,moss:.35})
  }
 }
}
const i32=x=>Math.abs(Math.round(x))
// The same canoe, keel up: every face mirrored about a height.
function turned(b,h){
 const flip=p=>[p[0],h-p[1],p[2]]
 return {
  face:(m,c,a,q,r,d,shade,uv)=>d?b.face(m,c,flip(d),flip(r),flip(q),flip(a),shade,uv):b.face(m,c,flip(r),flip(q),flip(a),null,shade),
  tube:(m,c,points,r,n,shade)=>b.tube(m,c,points.map(flip),r,n,shade),
  box:(m,c,x,y,z,w,tall,d,shade)=>b.box(m,c,x,h-y-tall,z,w,tall,d,shade),
  at:(x,y,z,a)=>turned(b.at(x,h-y,z,a),0),
 }
}
// A frame tipped over sideways, for a paddle propped against something.
function turnedLean(b,x,y,z,a,lean){
 const m=b.at(x,y,z,a),c=cos(lean),s=sin(lean),tip=p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]]
 return {
  face:(mat,col,p,q,r,d,shade)=>m.face(mat,col,tip(p),tip(q),tip(r),d&&tip(d),shade),
  tube:(mat,col,points,r,n,shade)=>m.tube(mat,col,points.map(tip),r,n,shade),
 }
}

const drawings={raft,belle,thorn}
export function* shorescene(kit){
 const {b,site,palette}=kit
 palette.tuft??=new T.MeshLambertMaterial({name:'Shore · grass',vertexColors:true,side:T.DoubleSide})
 const ground=(x,z)=>kit.ground(x,z)
 ground.level=site.y
 yield
 drawings[site.scene](b,ground,kit.lights)
}
