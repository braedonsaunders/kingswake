import {lathe,soul,crate,barrel,horse,house,WOOD,DARK,PALE,SOOT,STEEL,RED,CREAM,SNOW,NAVY} from './echoKit.js'
import {interOcean,gator,booth,belle,tug,chief,cruiser} from './echoShips.js'
import {soft,bob,H} from './echoScenes.js'
const {sin,cos,PI,abs,min,max,floor}=Math

// The boats, each on the day it is remembered for. Bows are built at -Z, so a
// boat turned by a goes towards (-sin a, -cos a).
const ground=(kit,x,z)=>max(.04,kit.ground(x,z))
// Planks out from the shore, for whoever came down to look.
function quay(kit,x0,x1,z,{w=3.4,y=.75}={}){
 kit.part(b=>{b.box('g',WOOD,(x0+x1)/2,y-.14,z,x1-x0,.14,w);for(let x=x0+.4;x<x1;x+=1.1)b.box('g',DARK,x,y-.02,z,.05,.03,w);for(let x=x0+.6;x<x1;x+=4.2)for(const f of [-1,1])b.beam('g',DARK,[x,-1.6,z+f*w*.44],[x,y+(f<0?.7:0),z+f*w*.44],.26)},{motes:.5})
 return y
}
const splash=(kit,x,z,w=3)=>kit.fire([['smoke',x,.1,z,w,.1]],{kind:'smoke'})

export const fleet={
 'inter-ocean'(kit){
  const o=kit.empty(-3,kit.ground(-3,-3)+2,-3,PI/2);interOcean(kit,o)
  // Her engine, by road. Four horses and bad language.
  const g=(x,z)=>kit.ground(x,z),cart=kit.empty();kit.part(b=>{
   b.box('g',WOOD,0,.95,0,1.7,.2,5);for(const f of [-1,1])for(const z of [-1.7,1.7]){const m=b.at(f*1,0,z);for(let i=0;i<10;i++){const a=i*PI/5,c=(i+1)*PI/5;m.beam('g',DARK,[0,.75+.7*sin(a),.7*cos(a)],[0,.75+.7*sin(c),.7*cos(c)],.1);m.beam('g',WOOD,[0,.75,0],[0,.75+.7*sin(a),.7*cos(a)],.06)}}
   b.tube('g',SOOT,[[0,1.95,-2],[0,1.95,1.5]],.78,16);for(let i=0;i<4;i++)b.tube('g',STEEL,[[0,1.95,-1.6+i],[0,1.95,-1.54+i]],.81,16);lathe(b,'g',SOOT,0,2.6,-1.4,[[.24,0],[.24,1.1],[.32,1.2]],12);b.box('g',PALE,0,1.1,2,1.4,.9,.8);soul(b,0,1.1,-2.5,PI,{pose:'sit',hat:1,tone:0x7f4a34})
  },{to:cart});const team=[[-.62,-4.6],[.62,-4.6],[-.62,-7.4],[.62,-7.4]].map(([x,z],i)=>horse(kit,{to:cart,x,z,a:PI,colour:[0x7a5638,0x54402c,0x8f6a48,0x6b4a34][i]}))
  kit.every(({s,rest})=>{const u=rest?1:min(1,s/24),v=u<1?1-(1-u)*(1-u)*.6-.4*(1-u):1,x=30-24*max(0,v),z=6.4,y=g(x,z),y2=g(x-5,z);cart.position.set(x,y,z);cart.rotation.set(Math.atan2(y2-y,5),PI/2,0,'YXZ');for(const h of team)h.go=u<1?1:.0})
  kit.part(b=>{for(let i=0;i<14;i++)b.at(-15+.3*H(i),g(-15,3)+.12*floor(i/2),3+(i%2)*.7,.02*i).box('g',PALE,0,0,0,6,.1,.5);crate(b,-10,g(-10,6.6),6.6,.9,.3);barrel(b,-8.6,g(-8.6,7),7);for(const [x,z,p,a] of [[-7,5,'point',1.8],[4,2.4,'haul',PI],[-12,.6,'bend',.4]])soul(b,x,g(x,z),z,a,{pose:p,hat:1})})
  kit.lamp(-1,g(0,1)+3.4,1,{size:1.8});return {sound:'echo-saw'}
 },
 'first-alligator'(kit){
  const z0=5,rails=kit.part(b=>{
   // A siding run out over the shallows, and one flat car on it.
   b.box('g',DARK,-15.5,.5,z0,15,.24,3.2);for(let x=-22;x<-8;x+=2.4)for(const f of [-1,1])b.beam('g',DARK,[x,-1.8,z0+f*1.3],[x,.5,z0+f*1.1],.26);for(const f of [-1,1])b.beam('g',STEEL,[-23,.84,z0+f*.72],[-8.2,.84,z0+f*.72],.08,.14)
   b.box('g',0x7a3b2c,-15,1.5,z0,12,.26,2.8);for(const f of [-1,1])for(const x of [-19.4,-18.2,-11.8,-10.6])b.tube('g',SOOT,[[x,1.26,z0+f*.66],[x,1.26,z0+f*.84]],.4,12)
   for(const f of [-1,1])b.beam('g',PALE,[-9.2,1.72,z0+f*1.3],[-1.5,-.7,z0+f*1.3],.3,.2)
   for(const [x,z,a,p] of [[-17,z0+3.4,PI,'wave'],[-13,z0+3.2,PI,'point'],[-11,z0-3,0,'haul']])soul(b,x,.62,z,a,{pose:p,hat:1});b.box('g',WOOD,-14.5,.5,z0+3.2,9,.12,1.6);b.box('g',WOOD,-11,.5,z0-3,3,.12,1.6)})
  const o=kit.empty();gator(kit,o,{name:'ALLIGATOR'});const wet=splash(kit,0,z0);wet.power=0
  kit.every(({s,t,rest})=>{
   const T=rest?99:s,slide=soft((T-7)/4.2);o.wheel.go=T<12?0:1
   if(T<13){const x=-15+15*slide,y=x<-9.2?2.4:x<-1.5?2.4-(x+9.2)*.27:max(.02,.32*(1-(x+1.5)));o.position.set(x,y+(T>11?bob(t):0),z0);o.rotation.set(0,-PI/2,0);o.rotation.x=x>-9.2&&x<-1?-.26:0;wet.power=T>9.6?1.6*max(0,1-(T-9.6)/3):0;return}
   wet.power=0;const w=rest?t*.09:(T-13)*.11,rx=15,rz=12;o.position.set(rx*sin(w),bob(t),z0-rz+rz*cos(w));o.rotation.set(0,w-PI/2,.02*sin(t))
  });return {sound:'echo-gator'}
 },
 'booth-ii'(kit){
  const o=kit.empty(0,0,-6,PI/2);booth(kit,o);quay(kit,-20,20,1.4,{w:3.2})
  // The picnic going aboard, and the week's work waiting behind.
  kit.part(b=>{for(let i=0;i<15;i++){const x=-15+i*2.1+H(i);soul(b,x,.75,1.2+1.1*H(i,2),PI+(H(i,3)-.5)*1.4,{skirt:i%2===0,hat:i%3===1?1:0,h:i%5===4?1.2:1.7,pose:i%4===2?'wave':'stand',tone:[0xe9dfc6,0x8f3f38,0x48627a,0xc9a24a,0xf0e6d0][i%5]})}
   for(let i=0;i<4;i++)crate(b,-18+i*.8,.75,2.2,.6,i);b.beam('g',WOOD,[4,.75,0],[4,1.5,-2.2],1.2,.08)})
  kit.part(b=>{for(let i=0;i<70;i++){const a=H(i)*6.28,r=9*Math.sqrt(H(i,2)),x=38+r*sin(a)*1.3,z=-12+r*cos(a);b.tube('g',i%3?0xa98256:0x8b6a47,[[x-2,.04,z],[x+2,.06,z+.9*(H(i,3)-.5)]],.24,7)}for(let i=0;i<22;i++){const a=i/22*6.283,c=(i+.86)/22*6.283;b.tube('g',DARK,[[38+12.6*sin(a),.08,-12+9.8*cos(a)],[38+12.6*sin(c),.08,-12+9.8*cos(c)]],.26,7)}},{motes:.4})
  kit.every(({t})=>{o.position.y=bob(t)*.6;o.rotation.z=.006*sin(t*.8)});return {sound:'echo-paddles'}
 },
 'northern-belle'(kit){
  const o=kit.empty(0,0,-3,PI/2);belle(kit,o);quay(kit,-17,17,2.6)
  kit.part(b=>{for(let i=0;i<8;i++)soul(b,-9+i*2.6+H(i),.75,2.4+H(i,2),PI,{skirt:i%2===0,hat:i%2,tone:[0x3f4f5f,0x7a3b34,0x5b6b4c,0xc0b08c][i%4],pose:i%3===1?'point':'stand'})})
  // Told, she burns. Left alone afterwards, she has her lamps lit and is going out.
  const fires=[kit.fire([['flame',0,2.6,6,2.6,3],['flame',1,4.2,2,2.2,3.4],['halo',0,5,4,16]],{to:o}),kit.fire([['flame',-.8,4.2,-3,2.4,4],['flame',.4,6.5,-1,2.6,4.6],['flame',0,6.6,5,2.6,4.4],['spark',0,7,1,2.4,16],['halo',0,7,0,34]],{to:o}),kit.fire([['flame',0,8,-5.6,2,4],['flame',0,2.6,-9,2.2,3],['flame',0,2.4,12,2.6,3.6],['spark',0,8,-4,3,20]],{to:o}),kit.fire([['smoke',0,8,1,4,1.2],['smoke',0,7,-6,3,1.2]],{to:o,kind:'smoke'})]
  for(const f of fires)f.power=0
  kit.every(({s,t,rest,k})=>{const T=rest?0:s,f=[(T-9)/5,(T-12)/6,(T-15)/6,(T-10)/8];fires.forEach((m,i)=>{m.power=soft(f[i])*(1-.8*soft((T-31)/6))});kit.u.burn.value=soft((T-11)/9)*.92
   const down=soft((T-27)/14);o.position.y=bob(t)*.6-2.1*down;o.rotation.z=.006*sin(t*.8)+.1*down;o.rotation.x=.03*down});return {sound:'echo-blaze',feel:.15}
 },
 screamer(kit){
  const o=kit.empty(0,0,-2,PI/2-.2);tug(kit,o,{L:17,B:5.6,name:'SCREAMER',colour:0x5d4a3a,lit:false})
  const w=kit.empty(-17,0,-7,PI/2-.5);gator(kit,w,{L:9.5,B:3,name:'WOODCHUCK',wheel:false,steel:true});kit.part(b=>b.tube('g',SOOT,[[-12.6,1.1,-4.6],[-10.6,.5,-3.8],[-8.2,1.3,-3]],.05,5))
  kit.part(b=>{for(const [x,z,a,p] of [[-3,11,PI,'stand'],[1.4,12,PI+.2,'point'],[5,11.4,PI-.3,'stand']])soul(b,x,ground(kit,x,z),z,a,{pose:p,hat:1});for(let i=0;i<5;i++)b.box('g',RED,3+i*.42,ground(kit,3,10),10+.2*(i%2),.3,.42,.2)})
  const fires=[kit.fire([['flame',0,1.6,2,2.2,3],['flame',.6,1.4,5,1.8,2.6],['halo',0,3,3,14]],{to:o}),kit.fire([['flame',0,3.2,0,2.2,4.6],['flame',0,1.6,-4,2.2,3.2],['spark',0,4,0,2,16],['halo',0,4,0,26]],{to:o}),kit.fire([['smoke',0,5,1,3,1.3]],{to:o,kind:'smoke'})]
  kit.every(({s,t,rest})=>{const T=rest?0:s;fires.forEach((m,i)=>{m.power=soft((T-9-i*3)/4)});kit.u.burn.value=.8*soft((T-11)/8);o.position.y=bob(t)*.5-.5*soft((T-24)/12);o.rotation.z=-.07-.05*sin(t*.5);w.position.y=bob(t,2);w.position.x=-17-3*soft((T-6)/6)});return {sound:'echo-blaze',feel:.12}
 },
 'chief-commanda'(kit){
  const o=kit.empty(0,0,-4,PI/2);chief(kit,o);quay(kit,-14,14,1.6)
  // Home again, and the children know what she has aboard.
  kit.part(b=>{for(let i=0;i<13;i++){const kid=i%3!==2,x=-10+i*1.65+H(i);soul(b,x,.75,1.1+1.2*H(i,2),PI+(H(i,3)-.5)*.8,{h:kid?1.05+.25*H(i,4):1.68,skirt:i%2===0,hat:!kid&&i%2?1:0,pose:kid?(i%2?'cheer':'wave'):'stand',tone:[0xd9a441,0x4f7a9a,0xb8573d,0xe9e0c8,0x58734f][i%5]})}
   b.box('g',WOOD,12,.75,1.8,1.6,1,1);b.face('g',CREAM,[11,2.7,2.7],[13,2.7,2.7],[13,2.95,1],[11,2.95,1]);for(const f of [-1,1])b.beam('g',CREAM,[12+f*.75,1.75,2.2],[12+f*.75,2.8,2.2],.07)})
  kit.letters('ICE CREAM',1.5,.45,{x:12,y:1.35,z:2.33,ink:'#7a2438',ground:'#f7ecd2'})
  kit.every(({s,t,rest})=>{const u=rest?1:soft(s/19);o.position.set(70*(1-u),bob(t)*.6,-4-7*(1-u));o.rotation.set(0,PI/2+.12*(1-u)*sin(u*PI),.012*sin(t*.9))});return {sound:'echo-horn'}
 },
 'seagull-ii'(kit){
  const y=max(kit.ground(0,-1),kit.ground(-5,-1),kit.ground(5,-1));kit.part(b=>{
   // A stand made for her, a plaque, flower beds, and nobody's boat.
   for(const x of [-5,-1.7,1.7,5]){b.box('g',0x9a948a,x,-.4,-1,.7,1.1,3.4);for(const f of [-1,1])b.beam('g',DARK,[x,.6,-1+f*1.5],[x,1.7,-1+f*2.1],.2)}for(const x of [-6.6,6.6])for(let i=0;i<5;i++)b.beam('g',CREAM,[x,kit.ground(x,-4+i*1.8)-y,-4+i*1.8],[x,kit.ground(x,-4+i*1.8)-y+.9,-4+i*1.8],.09)
   b.box('g',WOOD,0,.2,3.2,.16,.9,.16);b.box('g',0x4c3a2a,0,1,3.2,1.7,.8,.1);for(const [x,z,a,p,q] of [[-3.4,5,PI+.4,'stand',1],[-2.4,5.4,PI,'point',0],[3,5,PI-.3,'cheer',1]])soul(b,x,kit.ground(x,z)-y,z,a,{pose:p,hat:q,skirt:!q,tone:q?0x4f6a7a:0xb8573d})},{y});kit.letters('SEAGULL II',1.5,.6,{y:y+1.4,z:3.27,ink:'#ffe9c4'})
  const far=kit.apart(),o=kit.empty(0,y+1.2,-1,PI/2);tug(far,o,{L:13,B:3.8,name:'',lit:false,colour:0x35506b})
  // There, and then not.
  kit.every(({s,t,k,rest})=>{far.k.value=k*(rest?.5+.16*sin(t*.5):1-.86*soft((s-13)/5)+.1*sin(t*1.1)*soft((s-18)/3))});return {sound:'echo-bell',quiet:.5}
 },
 aletis(kit){
  const o=kit.empty(0,0,0,.35);cruiser(kit,o);kit.sheet('ice',86,86,{y:.09,edge:16,cut:2.6})
  // What the lake pushed up against her.
  const slabs=kit.crowd(b=>b.facets('g',SNOW,0,0,0,1,.16,.8,5),46,i=>[0,-3,0]),at=Array.from({length:46},(_,i)=>{const f=i%2?1:-1,z=-10+20*H(i),out=2.4+2.2*H(i,2)*(1-.4*abs(z)/10);return [cos(.35)*f*out+sin(.35)*z,-sin(.35)*f*out+cos(.35)*z,f,i]})
  kit.swarm(900,70,16,70,{fall:1.5,size:1.1,wild:.6});kit.part(b=>{for(const [x,z,a] of [[9,7,-2.4],[10.4,6,-2.1]])soul(b,x,.12,z,a,{hat:2,tone:0x35506b})})
  kit.every(({s,t,rest})=>{const T=rest?14:s,press=soft((T-3)/12),down=soft((T-20)/14);for(const [x,z,f,i] of at){const u=soft((T-2-9*H(i,5))/5),e=1.35-.35*u;slabs.put(i,x*e,-.3+.55*u*H(i,3)+.12,z*e,H(i,4)*6,.7+.9*H(i,6),.5*u*(H(i,7)-.3),f*(.25+.55*H(i,8))*u)}
   o.position.y=(1-press)*bob(t)-2.5*down;o.rotation.z=.05*press*sin(1+T*.3)+.2*down;o.rotation.x=-.07*down});return {sound:'echo-ice',feel:.1}
 }
}
