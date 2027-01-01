import * as T from 'three'
import {sides,iron} from './portsMason.js'
import {hash} from './timbers.js'
import {log,grey,peeled,sign} from './backwoods.js'
import {plant} from './portsGreens.js'
import {makeFolk} from './folk.js'
import {straw} from './farmYard.js'
import {each,boards,trim,door,roofZ,rails,strawFloor,hayHeap,fork,collar,bridle,saddle,wheelOff,barnRed,silver,sawn,dimmed} from './wayKit.js'
import {stable} from '../shared/wayPlans.js'
// Where horses are sold: the houses round them, and
// what a trade leaves lying about.
const {PI,abs,round}=Math
const muck=[0x5a4427,0x6b5230,0x4a3720,0x7d6236,0x54401f]
const looks={'livery.west':{tone:barnRed,trim:0xe6dcc6,roof:[0x6f665c,0x645b52,0x7b7166,0x5c544b],dog:'cat'},'livery.elm':{tone:silver,trim:0x8a2f28,roof:[0x7a6a56,0x6c5d4b,0x877660,0x625443]},'livery.salt':{tone:[0x5f7f86,0x567479,0x6b8b90,0x4f6b70],trim:0xe9e2d0,roof:[0x6f665c,0x645b52,0x7b7166,0x5c544b],dog:'cat'},'livery.crown':{tone:[0x46583f,0x3e4f38,0x4e6147,0x384733],trim:0xf0e6cc,roof:[0x5b626b,0x525860,0x666d76,0x4a5058]},'livery.bell':{tone:[0xb98a45,0xa97c3b,0xc79650,0x9b7034],trim:0xf0e6cc,roof:[0x6f665c,0x645b52,0x7b7166,0x5c544b],dog:'cat'},'livery.pine':{tone:silver,trim:0x3f5a44,roof:[0x6a5e4e,0x5d5243,0x776a58,0x534939]}}
// Striped cloth windsock on a swivel at the masthead; bends and ripples downwind.
export function* livery(kit){
 const {b,site:s,palette,ground,root,lights}=kit;straw(palette)
 const L=looks[s.id]||looks['livery.west'],{tone,trim:T,roof}=L,B=stable,m=b.at(B.x,0,B.z),X=B.w/2,Z=B.d/2,H=B.h,top=B.ridge,kink=3.5,yk=6.15,seed=s.index||1
 const slope=x=>{x=abs(x);return x>kink?H+(X-x)/(X-kink)*(yk-H):yk+(kink-x)/kink*(top-yk)-.04}
 // Footings, a floor of trodden earth, a planked aisle that has been washed down every night.
 for(const [x,z,w,d] of [[-X,0,.42,B.d],[X,0,.42,B.d],[0,-Z,B.w,.42],[-(X+1.85)/2,Z,X-1.85,.42],[(X+1.85)/2,Z,X-1.85,.42]])m.box('rock',0xaca496,x,-1.1,z,w,1.18,d,.8)
 m.box('plain',0x5d4a34,0,-.2,0,B.w-.2,.24,B.d-.2,.8);each(64,i=>m.box('oak',grey[(i*7)%4],0,.04,-Z+.12+i*.2166,3.62,.03,.2,.66+.2*hash(i,3)))
 m.box('oak',0x8b7557,0,-.35,Z+.62,3.9,.38,1.2,.8)
 // Boards. The front has its big doors, a door for the hay and a window each side.
 const pane=[[-4.7,-3.7,1.35,2.35],[3.7,4.7,1.35,2.35]],front=[[-1.85,1.85,-.1,3.4],[-.85,.85,4.55,6.15],...pane]
 boards(m.at(0,0,Z),B.w,slope,front,tone,{seed});yield
 boards(m.at(0,0,-Z,PI),B.w,slope,[[-.7,.7,4.4,5.7]],tone,{seed:seed+1});yield
 const light=[[-5.4,-4.6,1.8,2.5],[-2.3,-1.5,1.8,2.5],[.8,1.6,1.8,2.5],[3.9,4.7,1.8,2.5]]
 boards(m.at(-X,0,0,-PI/2),B.d,H,light,tone,{seed:seed+2});boards(m.at(X,0,0,PI/2),B.d,H,light,tone,{seed:seed+3})
 for(const f of sides)for(const o of light)trim(m.at(f*X,0,0,f*PI/2),o,T,{bars:1})
 {const q=m.at(0,0,Z);for(const o of pane)trim(q,o,T,{bars:1,pane:'lit'});trim(q,front[0],T,{w:.17});trim(q,front[1],T,{w:.13,sill:true});for(const f of sides)q.box('oak',T,f*(X-.02),0,.02,.17,H,.09);q.box('oak',T,0,H+.42,.03,B.w-.9,.11,.05)}
 yield
 // The frame.
 const beam=0x7c6044;for(const z of [-Z+.14,-4.65+B.d/2-7+.0,-1.55,1.55,4.65,Z-.14].map((v,i)=>[-Z+.14,-2.65-1.95,-1.55,1.45,4.45,Z-.14][i])){for(const f of sides){m.box('oak',beam,f*(X-.13),0,z,.18,H,.18);m.box('oak',beam,f*1.85,.04,z,.17,3.32,.17);m.beam('oak',beam,[f*(X-.1),H,z],[f*kink,yk-.12,z],.13);m.beam('oak',beam,[f*kink,yk-.12,z],[0,top-.16,z],.13);m.beam('oak',beam,[f*1.85,2.7,z],[f*1.2,3.3,z],.1)}m.box('oak',beam,0,3.34,z,B.w-.2,.19,.17);m.box('oak',beam,0,yk-.3,z,kink*2,.15,.12)}
 // A loft over the stalls on both sides, full.
 for(const f of sides){each(12,i=>m.box('oak',sawn[(i*3)%4],f*(1.9+(i+.5)*.32),3.53,0,.31,.035,B.d-.25,.55));m.box('oak',beam,f*1.9,3.5,0,.09,.2,B.d-.2);each(5,i=>hayHeap(m,f*(3.62+.2*hash(i,seed)),3.55,-Z+1.75+i*2.62,1.3+.2*hash(i,2),1.15+.55*hash(i,4),i+seed*3+(f>0?5:0)))}
 yield
 roofZ(m,[[X+.5,H-.42],[kink,yk+.05],[0,top+.04]],-Z-.55,Z+.55,{seed,colours:roof,edge:T});m.box('oak',0x5b5249,0,top+.05,0,.34,.07,B.d+1.1);yield
 // A beam for hoisting hay, its block, and what is on the rope at the moment.
 m.box('oak',beam,0,top-.75,Z+.75,.16,.18,1.7);m.round('oak',0x5a4028,0,top-1.05,Z+1.35,.09,.2,.09,10);m.cord([[0,top-1.0,Z+1.35],[.02,4.9,Z+1.38],[.0,4.35,Z+1.36]],.017);for(const f of sides){const q=m.at(0,4.55,Z+.05);door(q,f*.85,.83,1.58,tone[0],{f:-f,a:2.35,y:0,strap:false})}
 hayHeap(m,0,4.45,Z-.75,.85,1.1,seed+4)
 // Two doors as tall as a load, run back along an iron rail.
 m.box('plain',iron,0,3.52,Z+.1,7.7,.07,.05);for(const f of sides){const q=m.at(f*2.86,.05,Z+.1);each(8,i=>q.box('oak',tone[(i+1)%4],-.92+(i+.5)*.23,0,0,.222,3.36,.04,.82));for(const y of [.08,1.62,3.12])q.box('oak',T,0,y,.035,1.84,.15,.03);for(const g of sides)q.box('oak',T,g*.86,0,.035,.14,3.34,.03);q.beam('oak',T,[-f*.8,.2,.045],[f*.8,1.64,.045],.12,.02);q.beam('oak',T,[-f*.8,3.14,.045],[f*.8,1.76,.045],.12,.02);for(const g of sides)q.round('plain',iron,g*.6,3.42,.03,.08,.03,.08,10)}
 sign(kit,s.name.toUpperCase(),{x:B.x,y:4.02,z:B.z+Z+.12,w:5.4,h:.72,size:.56,double:false,ink:'#f3e3bb',wood:tone===silver?['#5a3a26','#432a1b']:['#33271d','#241b14']})
 yield
 // Stalls. Planks as high as a shoulder, a post with a ring, a manger, deep straw.
 const stall=(f,z,used)=>{const x0=f*1.95,x1=f*(X-.1),mid=(x0+x1)/2;for(const v of [-1.55,1.55]){each(5,i=>m.box('oak',sawn[(i+round(z))%4&3],mid,.1+i*.29,z+v,abs(x1-x0),.275,.05,.7));m.beam('oak',beam,[x0,1.6,z+v],[x1,2.1,z+v],.09)}
  // The bar across, low enough to lean on.
  m.box('oak',beam,x0,.98,z,.09,.13,3.0);each(3,i=>m.box('oak',sawn[i],x0,.2+i*.25,z,.05,.22,3.0,.75))
  m.box('oak',0x7b5634,f*(X-.42),.82,z-.75,.55,.07,1.2);m.box('oak',0x7b5634,f*(X-.68),.82,z-.75,.05,.34,1.2);if(used)hayHeap(m,f*(X-.42),.86,z-.75,.42,.42,z*3)
  strawFloor(m,mid,z,abs(x1-x0)-.3,2.9,{y:.075,seed:z*7+f+20});m.put('bucket',f*(X-.45),.06,z+.95,hash(z,f)*6,1)}
 stall(-1,5.1,true);yield;stall(-1,2,true);stall(-1,-1.1,true);yield;stall(1,2,true);stall(1,-1.1,false);yield
 // The tack room is a corner with a desk in it: her side of the business.
 {const x0=2.0,x1=X-.12,z0=3.72,z1=Z-.12,mid=(x0+x1)/2,w=x1-x0;boards(m.at(mid,0,z0,PI),w,3.3,[],sawn,{seed:seed+8});boards(m.at(x0,0,(z0+z1)/2,-PI/2),z1-z0,3.3,[[-1.2,.9,1.05,2.6]],sawn,{seed:seed+9});m.box('oak',0x7b5634,x0-.16,1.0,z0+1.75,.52,.06,2.2);m.put('ledger',x0-.14,1.06,z0+1.5,1.3,1);m.put('mug',x0-.1,1.06,z0+2.25,.4,1)
  const wall=m.at(x0-.03,0,z0,-PI/2);for(const [i,x] of [.25,.7].entries())bridle(wall,x+.0,2.95,.02);for(const x of [2.95,3.1])bridle(wall,x-.15,2.9,.02)
  const back=m.at(mid,0,z0-.03,PI);each(3,i=>collar(back,-1.1+i*.75,2.0,.02));each(2,i=>saddle(back,1.0,1.05+i*.85,.42))}
 // Down at the far end: loose hay, oats, and whoever lives on what is spilt.
 hayHeap(m,-3.9,.03,-5.1,1.75,2.1,seed);hayHeap(m,-2.9,.03,-4.2,.8,.6,seed+2);fork(m.at(-2.1,0,-4.4,.6),0,0,0,-.35);m.put('ladder',-1.55,.0,-5.6,PI/2,1.15)
 {const q=m.at(4.75,0,-5.6);q.box('oak',0x7b5634,0,.02,0,1.8,.92,1.2,.75);q.at(0,.94,-.6).face('oak',0x8a633c,[-.95,0,0],[.95,0,0],[.95,1.0,-.05],[-.95,1.0,-.05],.9);q.box('straw',0xc9a85c,0,.8,0,1.62,.06,1.0,.8);q.put('sack',-.4,0,1.0,.3,1);q.put('sack',.35,0,1.05,1.8,1);q.put('sack',0,.34,1.02,.9,.95)}
 m.put('broom',1.6,.0,-4.0,.3,1,null,-.12);m.put('wheelbarrow',2.9,.05,-4.0,-.8,1)
 strawFloor(m,0,0,3.3,13,{n:150,seed:seed+30});each(3,i=>{const z=[4.2,-1,-5][i];m.lamp(1.62*(i%2?-1:1),2.85,z,.85,{glow:2.4});lights.push({x:B.x+1.5*(i%2?-1:1),y:2.6,z:B.z+z,power:i?8:12})})
 // Only a real barn has one of these in it.
 if(L.dog)m.put('cat',-2.2,3.56,4.9,.8,1);yield
 // The lean-to: carriages, and everything that comes off carriages.
 {const A=B.lean,x0=X+B.x,x1=A.x1;for(const z of [A.z0,-6,-2.2,A.z1]){log(b,[x1,-.4,z],[x1,3.12,z],.1,{tint:peeled[1]});b.beam('oak',beam,[x0+.05,3.72,z],[x1+.35,3.12,z],.12);b.beam('oak',beam,[x1,2.5,z],[x1-.55,3.18,z],.08)}log(b,[(x0+x1)/2,-.4,A.z1],[(x0+x1)/2,3.42,A.z1],.095,{tint:peeled[2]})
  log(b,[x1,3.14,A.z0-.3],[x1,3.14,A.z1+.3],.09,{tint:peeled[0]});const q=b.at((x0+x1)/2,0,A.z0,PI);boards(q,x1-x0,x=>3.45-x*-.085,[],tone,{seed:seed+12});boards(b.at(x1,0,-5.8,PI/2),7.5,1.15,[],tone,{seed:seed+13,wide:.17})
  roofZ(b.at(0,0,0),[[x1+.5,3.14],[x0-.02,3.86]],A.z0-.35,A.z1+.4,{f:1,seed:seed+14,colours:roof,edge:T})
  wheelOff(b,x1-.95,0,A.z0+.22,.55,{lie:-.14});wheelOff(b,x1-2.0,0,A.z0+.26,.48,{lie:-.2,tone:0x9a3a2c});collar(b,x0+1.1,2.1,A.z0+.06);collar(b,x0+1.6,2.05,A.z0+.06);b.put('can',x1-.45,0,A.z0+1.5,.4,1.1);b.put('barrel',x0+.6,0,A.z0+.6,.7,1)}
 yield
 // The yard, with a rail round it and the gate off its hinges since the spring.
 {const Y=B.yard,g=Y.gate;rails(b,ground,[[B.x-X,1.6],[Y.x0,1.6],[Y.x0,Y.z1],[g[0],Y.z1]],{seed});rails(b,ground,[[B.lean.x1,1.6],[Y.x1,1.6],[Y.x1,Y.z1],[g[1],Y.z1]],{seed:seed+1})
  for(const x of g){const y=ground(x,Y.z1);b.box('oak',peeled[3],x,y-.4,Y.z1,.26,2.6,.26);b.box('oak',T,x,y+2.2,Y.z1,.38,.08,.38);b.lamp(x,y+2.18,Y.z1+.28,.7,{glow:2});b.beam('oak',peeled[3],[x,y+2.12,Y.z1],[x,y+2.16,Y.z1+.34],.05)}lights.push({x:g[1],y:1.9,z:Y.z1,power:8})
  const y=ground(-9.9,6.3);b.put('trough',-9.9,y,6.3,PI/2,1.2);b.round('oak',peeled[3],-10.5,y-.3,6.3,.09,1.5,.08,8);b.tube('plain',iron,[[-10.5,y+1.05,6.3],[-10.1,y+1.1,6.3],[-10.0,y+.85,6.3]],.03,6);b.tube('plain',iron,[[-10.5,y+1.2,6.3],[-10.6,y+1.5,6.35],[-10.7,y+.9,6.7]],.018,5)
  b.box('oak',0x7a5a3a,1.3,.44,2.75,1.7,.06,.42);for(const f of sides)b.box('oak',0x6b4d33,1.3+f*.7,0,2.75,.08,.44,.36);b.seat(1.3,.5,2.75,0,1.6,'bench');b.put('bucket',2.4,ground(2.4,2.6),2.6,.3,1);b.put('broom',.25,.0,2.2,.2,1,null,-.16)
  // What the horses leave, and what thinks well of it.
  hayHeap(b,8.3,ground(8.3,4.4)-.06,4.4,1.25,.85,seed+7,muck);hayHeap(b,7.5,ground(7.5,3.9)-.06,3.9,.7,.4,seed+8,muck);strawFloor(b,8.3,4.4,2.6,2.2,{y:ground(8.3,4.4)+.35,n:60,seed:seed+5});fork(b.at(7.3,ground(7.3,5.2),5.2,.4),0,0,0,.3)
  for(const [x,z,a] of [[6.4,6.2,.4],[7.2,7.0,2.5],[6.9,3.6,-1]])b.put('hen',x,ground(x,z),z,a,1)
  strawFloor(b,B.x,5,5.5,6,{y:ground(B.x,5)+.02,n:90,seed:seed+6});each(9,i=>{const f=i%2?1:-1,x=f>0?Y.x1+.35:Y.x0-.35,z=2.5+i*1.25;plant(b,[2,10,4][i%3],x,ground(x,z)-.03,z,.7,.7+.3*hash(i,2),i+seed,{shade:.95})})}
 const folk=makeFolk(kit,s.folk);const dim=dimmed(lights);return {update(o){folk.update(o);dim(o)},dispose(){folk.dispose()}}
}
