import * as T from 'three'
import {sides,iron,brass} from './portsMason.js'
import {hash} from './timbers.js'
import {log,grey,peeled,sign} from './backwoods.js'
import {plant} from './portsGreens.js'
import {makeFolk} from './folk.js'
import {straw} from './farmYard.js'
import {each,boards,trim,door,roofZ,rails,strawFloor,hayHeap,fork,collar,bridle,saddle,wheelOff,barnRed,silver,sawn,dimmed} from './wayKit.js'
import {stable,garage,hangarPlan,hangarRoutine} from '../shared/wayPlans.js'
import {dealerById} from '../shared/dealers.js'
import {windAt} from '../shared/navy.js'
// Where horses, motors and flying boats are sold: the houses round them, and
// what a trade leaves lying about.
const {sin,cos,PI,min,max,abs,round}=Math
const muck=[0x5a4427,0x6b5230,0x4a3720,0x7d6236,0x54401f]
const looks={'livery.west':{tone:barnRed,trim:0xe6dcc6,roof:[0x6f665c,0x645b52,0x7b7166,0x5c544b],dog:'cat'},'livery.elm':{tone:silver,trim:0x8a2f28,roof:[0x7a6a56,0x6c5d4b,0x877660,0x625443]},'livery.salt':{tone:[0x5f7f86,0x567479,0x6b8b90,0x4f6b70],trim:0xe9e2d0,roof:[0x6f665c,0x645b52,0x7b7166,0x5c544b],dog:'cat'},'livery.crown':{tone:[0x46583f,0x3e4f38,0x4e6147,0x384733],trim:0xf0e6cc,roof:[0x5b626b,0x525860,0x666d76,0x4a5058]},'livery.bell':{tone:[0xb98a45,0xa97c3b,0xc79650,0x9b7034],trim:0xf0e6cc,roof:[0x6f665c,0x645b52,0x7b7166,0x5c544b],dog:'cat'},'livery.pine':{tone:silver,trim:0x3f5a44,roof:[0x6a5e4e,0x5d5243,0x776a58,0x534939]}}
const hangarLooks={
 'hangar.drift':{tone:[0x7d9aa0,0x718e94,0x88a5aa,0x67838a],trim:0xf0e6d0,roof:[0x8a4a3a,0x7d4133,0x975444,0x71392c],door:0x2f5a6a,sign:['#1f4452','#16323d'],sock:0xc6482b,buoy:0x943626},
 'hangar.west':{tone:[0x8d6c4c,0x806043,0x997654,0x73563b],trim:0xeee3cc,roof:[0x465b50,0x3d5046,0x50675b,0x36473e],door:0x365246,sign:['#3c2d20','#2a1f16'],sock:0xd16a2a,buoy:0xa35424},
 'hangar.tarn':{tone:[0x4c6858,0x435d4e,0x567362,0x3b5245],trim:0xf2ead6,roof:[0x7c583c,0x6f4e35,0x886244,0x63452f],door:0x8c3c2e,sign:['#233b30','#182a22'],sock:0xd48a28,buoy:0x2f5848},
 'hangar.crown':{tone:[0x4d5c6c,0x445261,0x576778,0x3c4856],trim:0xf4ecd8,roof:[0x3d434b,0x343a41,0x474e57,0x2c3137],door:0x6b2824,sign:['#1a2b42','#111d2e'],sock:0xc2352c,buoy:0x223b5e}
}
let sockMat,hoopMat
// Striped cloth windsock on a swivel at the masthead; bends and ripples downwind.
function windsock(root,x,y,z,yaw,tint){
 sockMat??=new T.MeshStandardMaterial({name:'Windsock',vertexColors:true,roughness:.88,side:T.DoubleSide})
 hoopMat??=new T.MeshStandardMaterial({name:'WindsockHoop',color:iron,roughness:.45,metalness:.6})
 const piv=new T.Group();piv.position.set(x,y,z);piv.name='Windsock'
 const hoopG=new T.TorusGeometry(.36,.018,6,16),hoop=new T.Mesh(hoopG,hoopMat);hoop.position.z=-.24;piv.add(hoop)
 const geos=[hoopG],segs=[],n=5,len=.52
 let cur=piv
 for(let i=0;i<n;i++){
  const r0=.36-.23*(i/n),r1=.36-.23*((i+1)/n),g=new T.CylinderGeometry(r1,r0,len,12,1,true)
  g.rotateX(-PI/2);g.translate(0,0,-len/2)
  const col=new T.Color(i%2?0xf4ecd8:tint),cnt=g.attributes.position.count,rgb=new Float32Array(cnt*3)
  for(let k=0;k<cnt;k++)col.toArray(rgb,k*3)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));geos.push(g)
  const m=new T.Mesh(g,sockMat);m.position.z=i?-len:-.24;cur.add(m);cur=m;segs.push(m)
 }
 root.add(piv)
 return {
  update(t,time){
   const w=windAt(time??t),strong=min(1,max(0,(w.speed-4)/10)),droop=-.38*(1-strong)-.05
   piv.rotation.y=-w.yaw-yaw
   for(let i=0;i<n;i++){
    segs[i].rotation.x=(i?droop*.16:droop)+(.04+.06*strong)*sin(t*(5.2+strong*3.2)-i*1.1)
    segs[i].rotation.y=(.05+.07*strong)*cos(t*(4+strong*2.6)-i*1.2)
   }
  },
  dispose(){for(const g of geos)g.dispose();piv.removeFromParent()}
 }
}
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
// ---------------------------------------------------------------------------
const bricks=[0xd9c3ae,0xcab39d,0xe2cdb8,0xbea891]
export function* motor(kit){
 const {b,site:s,palette,ground,lights}=kit;straw(palette)
 const G=garage,X=G.w/2,D=G.d/2,H=G.h,m=b.at(G.x,0,G.z),posh=s.port==='crown'||s.id==='motor.crown',c=posh?0xf0e6cc:0xe2d8c2,paint=posh?0x2f4a3f:0x7a2f26,seed=s.index||1
 b.box('rock',0xaca496,0,-1.1,G.z,G.w+.3,1.12,G.d+.3,.8);b.box('pave',0xa59c8e,0,-.02,G.z,G.w-.5,.08,G.d-.5,.85);for(const f of G.doors)b.face('pave',0xa0978a,[f-2.4,-.25,2.3],[f+2.4,-.25,2.3],[f+2.3,.055,.9],[f-2.3,.055,.9],.9)
 // Brick piers, a brick parapet that goes up in steps, and a stone lid on it.
 const wall=(x,z,w,d,y=0,h=H,k=0)=>m.box('brick',bricks[k%4],x,y,z,w,h,d,.8)
 for(const [x,w] of [[-X+.65,1.3],[0,4.2],[X-.65,1.3]])wall(x,D-.2,w,.4);wall(0,D-.2,G.w,.42,3.35,H-3.35,1);wall(0,D-.2,G.w,.4,H,.55);wall(0,D-.2,9.6,.4,H+.55,.65,1);wall(0,D-.2,5.2,.4,H+1.2,.55)
 for(const [w,y] of [[G.w+.2,H+.55],[9.8,H+1.2],[5.4,H+1.75]])for(const f of sides)m.box('stone',0xcfc3ab,f*(w/2-(y>H+1.7?w/4:(w-(y>H+1?5.2:9.6))/4)),y,D-.2,y>H+1.7?w/2:(w-(y>H+1?5.2:9.6))/2,.12,.55,.9)
 for(const x of [-X+.2,-2.1,2.1,X-.2])m.box('brick',bricks[2],x,0,D+.04,.42,H+.1,.12,.85);for(const f of G.doors){m.box('stone',0xcfc3ab,f,3.28,D-.18,5,.24,.5,.9)}
 yield
 for(const f of sides){const L=G.d-.4;for(const [z,w] of [[-D+.7,1.4],[0,1.8],[D-.9,1.8]])wall(f*(X-.2),z,.4,w);for(const z of [-2.2,2.0]){wall(f*(X-.2),z,.4,2.5,0,1.2,1);wall(f*(X-.2),z,.4,2.5,2.9,H-2.9,1);const q=m.at(f*X,0,z,f*PI/2);trim(q,[-1.2,1.2,1.2,2.9],c,{bars:3,pane:'lit',z:-.1})}wall(f*(X-.2),0,.4,L,H,.35,2)}
 wall(0,-D+.2,G.w,.4,0,1.5);wall(0,-D+.2,G.w,.4,2.9,H-2.55);for(const [x,w] of [[-X+.9,1.8],[-1.6,1],[1.6,1],[X-.9,1.8]])wall(x,-D+.2,w,.4,1.5,1.4,1);for(const [x,w] of [[-4.2,2.1],[4.2,2.1],[0,1.1]]){const q=m.at(x,0,-D+.12);trim(q,[-w,w,1.5,2.9].map((v,i)=>i<2?v/1:v),c,{bars:4,pane:'pane',z:.2})}
 yield
 // Trusses and a skylight, black with what goes up from below.
 for(const x of [-5.4,-1.9,1.9,5.4]){m.box('oak',0x4f3c2a,x,H-.16,0,.16,.2,G.d-.4);for(const f of sides)m.beam('oak',0x4f3c2a,[x,H,f*(D-.3)],[x,H+1.05,0],.12);m.box('oak',0x4f3c2a,x,H,0,.1,1,.1)}
 for(const f of sides){const a=[-X+.1,H-.02,f*(D-.35)],e=[X-.1,H-.02,f*(D-.35)],p=[-X+.1,H+1.12,0],q=[X-.1,H+1.12,0];f>0?m.face('slate',0x5c5f66,a,e,q,p,.9):m.face('slate',0x5c5f66,e,a,p,q,.9);f>0?m.face('oak',0x5b4a38,p,q,e,a,.5):m.face('oak',0x5b4a38,q,p,a,e,.5)}
 for(const f of sides)for(const g of sides){const x=f*(X-.2+g*.2),P=[[x,H+.3,-(D-.1)],[x,H+.3,D-.1],[x,H+1.22,.25],[x,H+1.22,-.25]];m.face('brick',bricks[2],...(f*g>0?[P[1],P[0],P[3],P[2]]:P),.85)}m.box('oak',0x4f453a,0,H+1.08,0,G.w-.3,.1,.34);if(!posh){const q=m.at(3.1,H+.62,1.9);q.box('oak',sawn[0],0,-.05,0,1.5,.1,1.3);q.box('oak',sawn[2],.1,.05,.1,1.3,.05,.2)}
 // Four leaves to a door, folded away against the pier.
 for(const f of G.doors)for(const g of sides){const q=m.at(f+g*2.32,.06,D+.02);for(const [i,o] of [0,.075].entries())each(4,k=>q.box('oak',paint,-g*o,0,.16+k*.27,.05,3.2,.262,.8-.08*i));for(const y of [.3,2.7])q.box('plain',iron,g*.03,y,.6,.02,.07,1.05)}
 sign(kit,s.name.toUpperCase(),{x:0,y:H+.62,z:1.06,w:7.8,h:.86,size:.6,double:false,ink:posh?'#f6e3ae':'#f4ead2',wood:posh?['#23382f','#182822']:['#6d251e','#521a15']})
 {const o=sign(kit,'ROADSTERS',{x:-X-.55,y:2.95,z:1.0,w:1.0,h:.36,size:.5,ink:'#f4ead2',wood:['#33271d','#241b14']});b.beam('plain',iron,[-X,3.24,1.0],[-X-1.1,3.24,1.0],.04);void o}
 yield
 // The bench along the back, and one of everything on it.
 {const q=b.at(0,.06,-8.3);q.box('oak',0x7a5a3a,0,.86,0,6.4,.09,.86,.85);for(const x of [-3,-1,1,3])q.box('oak',0x5f4530,x,0,0,.12,.86,.75);q.box('oak',0x6b4d33,0,.24,0,6.2,.05,.7);q.put('vice',-2.4,.95,.2,0,1);q.put('hammer',-1.5,.95,.1,1.2,1);q.put('anvil',-3.6,0,.75,.4,1);q.put('can',.6,.95,.1,.4,.9);q.put('can',.9,.95,-.1,1.4,.75);q.put('bucket',2.2,0,.75,.4,1);q.put('chest',2.6,.29,0,0,.7);q.put('grindstone',-5.0,0,.7,.4,1)
  // A boiler with its jacket off.
  q.at(1.9,.95,0).tube('brass',0xc98a4a,[[-.55,.3,0],[.55,.3,0]],.27,18);for(const x of [-.4,0,.4])q.at(1.9,.95,0).tube('plain',iron,Array.from({length:17},(_,i)=>[x,.3+.285*sin(i/16*2*PI),.285*cos(i/16*2*PI)]),.02,5);q.at(1.9,.95,0).round('brass',brass,.3,.56,0,.05,.3,.05,10)
  const w=b.at(0,0,-8.86);each(13,i=>{const x=-1.4+i*.235,h=.22+.3*hash(i,3);w.box('plain',[0x5a5e63,0x44474b,0x777b80][i%3],x,1.6+.42-h,.02,.035,h,.02);if(i%3===0)w.round('plain',0x5a5e63,x,2.0,.03,.055,.03,.055,8);else w.box('plain',0x5a5e63,x,1.6+.34-h,.02,.09,.09,.022)})}
 // The next one, hanging in its chains where everybody can admire it.
 {const q=b.at(0,0,-4.6);for(const f of sides)for(const g of sides)log(q,[f*1.35,.02,g*.95],[f*1.1,3.1,0],.06,{tint:peeled[1],sides:8});log(q,[-1.35,3.12,0],[1.35,3.12,0],.075,{tint:peeled[0]});q.round('plain',iron,0,2.7,0,.12,.28,.12,10);for(const f of sides)q.tube('plain',iron,[[0,2.7,0],[f*.32,1.62,0]],.014,5)
  q.box('plain',0x3a3d42,0,.98,0,.95,.42,.55,.8);q.box('plain',0x4b4f55,0,1.4,0,.7,.22,.4,.85);for(const f of sides){q.tube('brass',brass,[[f*.22,1.6,.1],[f*.3,1.75,.1],[f*.52,1.7,.1],[f*.55,1.2,.12]],.03,8);q.tube('plain',0x55595f,[[f*.48,1.18,.05],[f*.62,1.18,.05]],.17,14)}q.box('oak',0x7a5a3a,0,.06,0,1.1,.12,1.2);q.box('oak',0x7a5a3a,0,.18,0,.9,.1,.16);q.effect('halo',0,1.7,0,0)}
 // A lathe, tyres, oil.
 {const q=b.at(-7.2,.06,-7.6,PI/2);q.box('plain',0x3f4a44,0,.0,0,1.9,.75,.6,.75);q.box('plain',0x4e5a53,0,.75,0,2.0,.12,.42,.85);q.box('plain',0x3f4a44,-.72,.87,0,.42,.42,.4,.85);q.tube('plain',0x8b9095,[[-.5,1.08,0],[.7,1.08,0]],.045,10);q.tube('plain',0x6a6e73,[[-.52,1.08,0],[-.42,1.08,0]],.15,14);q.box('plain',0x3f4a44,.78,.87,0,.24,.3,.32,.85);q.tube('oak',0x4a3524,[[-.72,1.28,0],[-.72,3.9,.1]],.02,5)
  const t=b.at(7.2,.06,-7.4,-PI/2);for(const f of sides){t.box('oak',0x6b4d33,f*1.05,0,0,.09,2.1,.7);}for(const y of [.35,1.3])for(const g of sides)t.box('oak',0x6b4d33,0,y,g*.25,2.1,.07,.07);for(const [j,y] of [.72,1.66].entries())each(6,i=>{const x=-.85+i*.33+.04*j;t.tube('plain',0x22201f,Array.from({length:21},(_,k)=>[x,y+.36*sin(k/20*2*PI),.36*cos(k/20*2*PI)]),.05,8)})
  const o=b.at(8.7,ground(8.7,3)+.02,3);for(const [i,z] of [-1.2,-.45,.3].entries())o.put('barrel',0,0,z,i,1);o.put('crate',0,0,1.25,.1,1);o.put('can',.05,1.0,-.85,.3,1);o.put('can',-.1,1.02,-.1,1.3,.8)
  const k=b.at(-8.9,ground(-8.9,1.6),1.6,-PI/2);k.box('oak',0x6b4d33,0,0,-.35,1.7,1.65,.05);for(const y of [.1,.7,1.3]){k.box('oak',0x7a5a3a,0,y,0,1.7,.05,.6);each(4,i=>k.round('plain',[0x8f3a2c,0xc9a24a,0x2f5a4a,0x6b7278][(i+round(y*3))%4],-.6+i*.4,y+.05,.05,.13,.34,.13,12))}for(const f of sides)k.box('oak',0x6b4d33,f*.85,0,0,.05,1.65,.62)}
 yield
 // Out front: a drum with a plank across it, a bent wheel nobody will admit to, and oil.
 {const y=ground(-.6,2.1);b.box('oak',0x7a5a3a,-.75,y+.46,1.75,2,.06,.4);for(const f of sides)b.round('oak',peeled[2],-.75+f*.75,y,1.75,.18,.46,.18,10);b.seat(-.75,y+.53,1.75,0,1.8,'bench');wheelOff(b,-.0,y,1.32,.4,{lie:-.2,tone:0x9a3a2c,tyre:0x22201f});each(11,i=>{const f=i%2?4.4:-4.4,x=f+(hash(i,2)-.5)*2.4,z=-6+6*hash(i,3),r=.07+.16*hash(i,4)**2;b.round('rock',0x2c2622,x,.056,z,r,.006,r*.9,11)})
  each(10,i=>{const f=i%2?1:-1,x=f*(8.3+.6*hash(i,1)),z=-8+i*.9;plant(b,[2,10,3][i%3],x,ground(x,z)-.03,z,.7,.6+.3*hash(i,2),i+seed,{shade:.92})})
  if(posh)for(const f of sides){const q=b.at(f*1.0,ground(f,1.6),1.5);q.box('oak',0x2f4a3f,0,0,0,.55,.5,.55);plant(q,5,0,.42,0,.95,1.1,f+4,{shade:1})}}
 for(const f of G.doors){b.lamp(f*1.0-(f>0?-2.75:2.75)*.0,3.1,1.35,.8,{glow:2.2});b.beam('plain',iron,[f,3.12,1.0],[f,3.14,1.4],.03);lights.push({x:f,y:2.8,z:1.7,power:9});m.lamp(f,3.6,-.5,.95,{glow:2.6});lights.push({x:f,y:3.2,z:G.z,power:13})}
 const puff=.4;b.effect('smoke',-6.6,H+2.4,-7.9,.5,puff);b.box('brick',bricks[1],-6.6,H-.2,-7.9,.8,2.5,.8,.8);b.box('stone',0xcfc3ab,-6.6,H+2.25,-7.9,.95,.12,.95)
 const folk=makeFolk(kit,s.folk);const dim=dimmed(lights);return {update(o){folk.update(o);dim(o)},dispose(){folk.dispose()}}
}
// ---------------------------------------------------------------------------
// A wing without its linen: spars, and every rib a different day's work.
function bareWing(b,L,c,{linen=0}={}){
 for(const x of [.12*c,.68*c])b.beam('oak',0xd3aa75,[x,.04,-L/2],[x,.04,L/2],.05,.07);const n=round(L/.32);each(n+1,i=>{const z=-L/2+i*L/n,p=t=>.02+.16*sin(PI*min(1,t*1.15)**.6)*(1-t*.55);const pts=Array.from({length:8},(_,k)=>[k/7*c,p(k/7),z]);b.tube('oak',0xc79c66,pts,.012,5);b.tube('oak',0xc79c66,[[0,.01,z],[c,.0,z]],.01,5)})
 if(linen)for(let i=0;i<7;i++){const P=(t,z)=>[t*c,.035+.16*sin(PI*min(1,t*1.15)**.6)*(1-t*.55),z],a=i/7,e=(i+1)/7;b.face('canvas',0xe9e0c6,P(a,-L/2+L*(1-linen)),P(a,L/2),P(e,L/2),P(e,-L/2+L*(1-linen)),.95)}
}
export function* hangar(kit){
 const {b,site:s,palette,ground,lights,root}=kit;straw(palette)
 const H=hangarPlan,old=!!s.wreck,L=hangarLooks[s.id]||hangarLooks['hangar.drift'],X=H.w/2,D=H.d/2,h=H.h,top=H.ridge,m=b.at(H.x,0,H.z),tone=old?silver:L.tone,T=old?0x8c8376:L.trim,roof=old?[0x7a6d5c,0x6c604f,0x887a67,0x5f5444]:L.roof,slope=x=>h-.07+(X-abs(x))/X*(top-h),seed=s.index||1
 // Piles down to the lake bed, sills, and a floor that is only planks over water.
 for(const x of [-6.2,-4.9,1.8,4,6.2])for(const z of [-7.6,-5.4,-3.2])b.round('oak',0x5a4a3a,x,-3.6,z,.14,3.55,.13,8);b.box('rock',0xaca496,0,-1.4,1.6,13.1,1.36,8.9,.78)
 each(45,i=>b.box('oak',(old?grey:sawn)[(i*3)%4],0,-.06,-2.9+(i+.5)*.2,12.8,.06,.188,.72));for(const [x,w] of [[-5.65,1.7],[4,4.8]])each(24,i=>b.box('oak',(old?grey:sawn)[(i*3+1)%4],x,-.06,-7.95+(i+.5)*.206,w,.06,.194,.7))
 // The slip runs down out of the dark into the water.
 {const S=H.slip,y=t=>S.to*t,z=t=>S.z0+(S.z1-S.z0)*t;each(44,i=>{const t=(i+.5)/44;b.face('oak',(t>.35?[0x5b5a45,0x4f5040,0x67654d]:grey)[i%3],[S.x-S.w/2,y(t+.0105),z(t+.0105)],[S.x+S.w/2,y(t+.0105),z(t+.0105)],[S.x+S.w/2,y(t-.0105),z(t-.0105)],[S.x-S.w/2,y(t-.0105),z(t-.0105)],.9)});for(const f of sides)b.beam('oak',0x6b4d33,[S.x+f*1.3,.08,S.z0],[S.x+f*1.3,S.to+.08,S.z1],.16,.14);for(const f of sides)b.beam('oak',0x5a4a3a,[S.x+f*S.w/2,-.12,S.z0],[S.x+f*S.w/2,S.to-.12,S.z1],.2,.3)}
 yield
 boards(m.at(0,0,D),H.w,slope,[[3.25,4.75,-.1,2.3],[-4.6,-3.0,1.1,2.4],[-1.1,.5,1.1,2.4]],tone,{seed});yield
 const side=[[-5.2,-3.8,1.2,2.4],[-.7,.7,1.2,2.4],[3.8,5.2,1.2,2.4]];for(const f of sides){boards(m.at(f*X,0,0,f*PI/2),H.d,h,side,tone,{seed:seed+f+2});for(const o of side)trim(m.at(f*X,0,0,f*PI/2),o,T,{bars:2,pane:old&&o[0]<-1?undefined:old?'pane':'lit'})}
 boards(m.at(0,0,-D,PI),H.w,slope,[[-6.2,6.2,-1,h-.25]],tone,{seed:seed+5});{const q=m.at(0,0,D);trim(q,[3.25,4.75,-.05,2.3],T,{});for(const o of [[-4.6,-3.0,1.1,2.4],[-1.1,.5,1.1,2.4]])trim(q,o,T,{bars:2,pane:old?'pane':'lit'});for(const f of sides)q.box('oak',T,f*(X-.02),0,.02,.17,h,.09);door(q,3.27,1.46,2.26,old?0x7f776b:L.door,{a:old?.5:2.1,f:1})}
 yield
 // King posts, and one wing hung up out of the way.
 for(const z of [-6.8,-3.4,0,3.4,6.8]){for(const f of sides){m.box('oak',0x7c6044,f*(X-.13),-.05,z,.2,h,.2);m.beam('oak',0x7c6044,[f*(X-.1),h,z],[0,top-.14,z],.15);m.beam('oak',0x7c6044,[f*(X-.15),h-1.1,z],[f*(X-1.4),h-.05,z],.12)}m.box('oak',0x7c6044,0,h-.16,z,H.w-.2,.22,.18);m.box('oak',0x7c6044,0,h,z,.15,top-h-.2,.13)}
 if(old){// The winter came in through here, and has not repaired it.
  const P=[[X+.5,h-.21],[0,top+.04]];roofZ(m,P,-D-.5,D+.5,{f:-1,seed,colours:roof,edge:T});roofZ(m,P,-D-.5,-2.6,{f:1,seed:seed+1,colours:roof,edge:T});roofZ(m,P,1.4,D+.5,{f:1,seed:seed+2,colours:roof,edge:T});roofZ(m,[[X+.5,h-.21],[3.9,h+(X-3.9)/X*(top-h)]],-2.6,1.4,{f:1,seed:seed+3,colours:roof,edge:0x5b4a38});each(6,i=>m.beam('oak',0x7a5e42,[3.9-.5*hash(i,1)*3,h+1.1+.2*hash(i,2),-2.3+i*.7],[.2+hash(i,3),top-.2-.3*hash(i,4),-2.4+i*.72],.09));each(7,i=>b.beam('oak',grey[i%4],[2.4+2*hash(i,5),.05+.03*i,-2+3*hash(i,6)],[3.6+2*hash(i,7),.1+.05*i,-1.6+3*hash(i,8)],.18,.03))
 }else roofZ(m,[[X+.5,h-.21],[0,top+.04]],-D-.5,D+.5,{seed,colours:roof,edge:T})
 m.box('oak',0x5b5249,0,top+.05,0,.34,.07,H.d+1);yield
 {const q=m.at(-1.4,h-1.0,-.6,0);bareWing(q.at(-1.0,0,0),6.4,1.7,{linen:old?.35:.55});for(const z of [-2.4,2.4])q.cord([[-1,.2,z],[-.3,1.0,z],[.7,.2,z]],.012)}
 // The bench, a boiler, a propeller with a chalk line on it.
 {const q=b.at(-5.7,0,3.2,PI/2);q.box('oak',0x7a5a3a,0,.88,0,4.4,.09,1.1,.85);for(const x of [-2,0,2])for(const f of sides)q.box('oak',0x5f4530,x,0,f*.42,.11,.88,.11);q.put('plane',-1.6,.97,.1,.3,1);q.put('saw',-.9,.97,-.2,1.4,1);q.put('scrolls',.4,.97,0,.4,1);q.put('can',1.7,.97,.2,.4,.8);q.put('lantern',1.2,.97,-.25,.4,.9)
  const t=b.at(-1.5,0,5.3);for(const x of [-1.6,1.6])t.put('trestle',x,0,0,PI/2,1);const P=k=>{const a=(k-.5)*2,u=a*1.9,w=.17*cos(a*1.35)+.03,y=.86+.02*a;return [u,w,y,a*.9]};for(let i=0;i<16;i++){const [u,w,y,tw]=P(i/16),[U,W,Y,TW]=P((i+1)/16);t.face('oak',0xb9854e,[u,y+.05*sin(tw),w],[U,Y+.05*sin(TW),W],[U,Y+.02-.05*sin(TW),-W],[u,y+.02-.05*sin(tw),-w],.95);t.face('oak',0x8a5f34,[u,y-.04-.05*sin(tw),-w],[U,Y-.04-.05*sin(TW),-W],[U,Y-.03+.05*sin(TW),W],[u,y-.03+.05*sin(tw),w],.7)}t.round('brass',brass,0,.78,0,.1,.17,.09,12)
  const k=b.at(5.9,0,-1.2,-PI/2);k.box('oak',0x7a5a3a,0,.82,0,3,.07,.75,.85);for(const x of [-1.4,1.4])for(const f of sides)k.box('oak',0x5f4530,x,0,f*.3,.1,.82,.1);if(old){k.put('mug',.2,.89,.1,.3,1,null,PI);k.put('mug',.42,.89,.05,1.6,1,null,PI)}else{k.put('mug',.2,.89,.1,.3,1);k.put('books',-.7,.89,0,.3,1);k.put('chest',.95,.89,0,.1,.55)}k.put('coil',-1.0,.0,.1,.4,1);k.put('basket',.9,0,0,.3,1)
  if(old){b.put('ledger',-1.5,.98,4.75,PI,1);each(8,i=>plant(b,[2,10][i%2],-5.6+hash(i,1)*11,.0,-2.4+hash(i,2)*2.5,.4,.4,i,{shade:.8}))}b.put('barrel',-5.8,0,-.4,.4,1);b.put('barrel',-5.75,0,-1.2,1.4,1);b.put('ladder',5.95,0,3.4,-PI/2,1.2,null,.13)}
 yield
 // A jetty to walk out on and look at her.
 {const J=H.jetty,n=round((J.z0-J.z1)/.21);each(n,i=>{const z=J.z0-(i+.5)*.21,y=z>-9.4?max(J.y,(z+9.4)/1.5*.4-.4):J.y;b.box('oak',grey[(i*7)%4],J.x+.03*(hash(i,2)-.5),y-.06,z,J.w+.06*hash(i,1),.055,.197,.8)});for(const f of sides){for(const z of [-9.4,-12.2,-15,-17.8,-20.2])b.round('oak',0x6a5a48,J.x+f*(J.w/2+.02),-4,z,.12,4.0+(z<-20?.4:-.42),.11,8);b.beam('oak',0x5a4a3a,[J.x+f*.8,J.y-.18,-9.3],[J.x+f*.8,J.y-.18,J.z1],.14,.2)}
  b.put('coil',J.x-.5,J.y,-19.4,.4,.9);if(!old){b.lamp(J.x+.95,1.15,-20.2,.75,{glow:2.4});b.box('oak',peeled[3],J.x+.95,-.1,-20.2+.0,.1,1.35,.1);lights.push({x:J.x+.9,y:.9,z:-20.2,power:8})}}
 let sock=null
 if(!old){
  // Signs on both roadward and lakeward gables; the water sign lights up after dusk.
  sign(kit,s.name.toUpperCase(),{x:0,y:4.05,z:H.z+D+.12,w:6.2,h:.76,size:.56,double:false,ink:'#f4ead2',wood:L.sign})
  sign(kit,s.name.toUpperCase(),{x:0,y:4.95,z:H.z-D-.12,a:PI,w:6.8,h:.92,size:.6,double:false,lit:true,border:true,px:384,ink:'#f6ebd2',wood:L.sign})
  // Steel fuel drums and hand pump on the lakeward deck.
  b.box('oak',0x6b533b,5.9,0,-6.3,1.05,.08,2.35)
  for(const [z,col] of [[-7.05,0x943626],[-6.35,0x4c5860],[-5.65,0x38524c]]){
   b.round('plain',col,5.85,.08,z,.28,.92,.28,12)
   for(const ry of [.34,.7])b.round('plain',iron,5.85,ry,z,.295,.04,.295,12)
  }
  b.tube('plain',iron,[[5.85,.98,-6.35],[5.85,1.48,-6.35],[5.55,1.46,-6.35],[5.48,1.28,-6.35]],.024,6)
  b.tube('brass',brass,[[5.85,1.28,-6.35],[6.06,1.28,-6.22],[6.06,1.42,-6.22]],.018,6)
  b.put('can',5.55,.08,-5.3,.7,.9)
  // Windsock mast standing clear off the west lakeward corner.
  b.round('oak',0xe5decb,-6.9,-3.4,-7.6,.11,10.9,.08,10)
  b.round('plain',iron,-6.9,0,-7.6,.14,.28,.14,10)
  b.cord([[-6.9,4.5,-7.6],[-6.4,3.8,-6.5]],.014)
  sock=windsock(root,-6.9,7.38,-7.6,s.yaw||0,L.sock)
  // Mooring buoys for the planes moored clear of the jetty.
  for(const bay of dealerById.get(s.id)?.bays||[])if(abs(bay.lx-H.jetty.x)>3){
   b.round('oak',L.buoy,bay.lx,-s.y-.18,bay.lz+4.4,.44,.56,.44,12)
   b.round('plain',0xf2ead6,bay.lx,-s.y+.06,bay.lz+4.4,.45,.14,.45,12)
   b.round('plain',iron,bay.lx,-s.y+.38,bay.lz+4.4,.06,.16,.06,8)
  }
  b.lamp(3.0,2.7,6.35,.8,{glow:2.2});lights.push({x:3.1,y:2.4,z:6.9,power:10},{x:0,y:2.9,z:0,power:12});m.lamp(0,h-.35,1.2,.95,{glow:2.6});b.effect('smoke',-4.8,top+.3,3.6,.4,.3);b.round('plain',iron,-4.8,h+.5,3.6,.11,2.4,.11,10)
  const y=ground(-2,8.5);b.put('crate',-4.6,ground(-4.6,7.4),7.4,.2,1);b.put('crate',-3.5,ground(-3.5,7.5),7.5,-.1,.9);b.put('barrel',-5.6,ground(-5.6,7.1),7.1,.3,1);b.box('oak',0x7a5a3a,1.1,y+.44,7.0,1.9,.06,.42);for(const f of sides)b.box('oak',0x6b4d33,1.1+f*.75,y,7.0,.08,.44,.36);b.seat(1.1,y+.5,7,0,1.8,'bench')
 }else{lights.push({x:3,y:4.6,z:.5,power:9,colour:0xc9d6e4,sun:true,on:g=>(g.day??1)>.25},{x:-2,y:2.4,z:-6,power:7,colour:0xc9d6e4,sun:true,on:g=>(g.day??1)>.25});each(22,i=>{const f=i%2?1:-1,x=f*(3+5*hash(i,1)),z=6.4+6*hash(i,2);plant(b,[2,10,4,3][i%4],x,ground(x,z)-.03,z,.8+.4*hash(i,3),.7+.5*hash(i,4),i,{shade:.9})})}
 const folk=makeFolk(kit,s.folk||[]),keeper=!old&&folk.all[0],dim=dimmed(lights)
 return {
  update(o){
   if(keeper){
    const at=hangarRoutine(s.id,o.g?.w?.time),fy=at.z>6.5?ground(at.x,at.z):(at.y||0)
    keeper.o.x=at.x;keeper.o.y=fy;keeper.o.z=at.z;keeper.o.a=at.a;keeper.o.pose=at.pose
    keeper.group.position.set(at.x,fy,at.z)
   }
   sock?.update(o.t,o.g?.w?.time)
   folk.update(o);dim(o)
  },
  dispose(){sock?.dispose();folk.dispose()}
 }
}
