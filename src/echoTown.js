import {lathe,tau,soul,house,barrel,crate,horse,WOOD,DARK,PALE,STEEL,RED,CREAM,BRICK,SNOW,NAVY} from './echoKit.js'
import {soft,turn,H} from './echoScenes.js'
const {sin,cos,PI,min,max,hypot,floor,round,atan2}=Math
export const town={
 'ferguson-nails'(kit){
  const y=kit.ground(0,0);kit.part(b=>{house(b,0,0,-1,8,6,2.9,{log:true,wall:0xc7a26c,roof:0xc9ab78,rise:2.9,holes:[[-2.6,.9,.9,1],[2.6,.9,.9,1]],door:0});for(let i=0;i<9;i++)b.beam('g',PALE,[-4.3+i*1.07,2.9,2.1],[-4.3+i*1.07,5.9,-1],.1);b.at(5.6,0,2,.3).beam('g',WOOD,[0,0,0],[0,3.1,-1.4],.08);b.at(6.1,0,2,.3).beam('g',WOOD,[0,0,0],[0,3.1,-1.4],.08)
   for(let i=0;i<12;i++)b.at(-5.5,.12*i,1.8,0).box('g',PALE,.05*sin(i*3),0,0,1.4,.1,3.4)},{y})
  // The keg, bigger than life because of what it did.
  const keg=kit.part(b=>{barrel(b,0,0,0,1.7);for(let i=0;i<20;i++){const a=i*2.4,r=.7+.6*H(i);b.beam('g',STEEL,[r*sin(a),.02,r*cos(a)],[r*sin(a)+.2*sin(i*5),.05,r*cos(a)+.2*cos(i*5)],.025)}},{x:2.6,z:4.6,y:kit.ground(2.6,4.6),motes:2});kit.letters('to the\nNORTH BAY\nof Lake Nipissing',.95,.72,{to:keg,y:.8,z:.6,ink:'#2c1a10',font:'600 {}px Lora,serif'});kit.lamp(0,1.9,.3,{to:keg,size:1.6})
  const f=kit.people([{as:'smith',x:-2.4,z:2.9,y:kit.ground(-2.4,2.9),a:PI,pose:'tend'},{as:'merchant',x:1,z:5,y:kit.ground(1,5),a:.9}]);return {sound:'echo-wind',quiet:.5}
 },
 'cache-bay-name'(kit){
  const y=kit.ground(0,0);kit.part(b=>{house(b,0,0,-3,22,8,3.6,{log:true,wall:0xb28e60,roof:0x7a6446,rise:3.4,holes:[[-8,1.2,1,1],[-4.4,1.2,1,1],[4.4,1.2,1,1],[8,1.2,1,1]],door:0});for(let j=0;j<3;j++)for(let i=0;i<8-j;i++)barrel(b,-9+i*.75+j*.37,j*.84,3.4,1);for(let i=0;i<14;i++)crate(b,4.2+(i%5)*1.05,floor(i/5)*.68,3.1+.2*H(i),.95,.2*sin(i));for(let i=0;i<6;i++)b.tube('g',CREAM,[[9.6,.2+.3*(i%3),1.6+i*.35],[10.6,.2+.3*(i%3),1.6+i*.35]],.24,8)},{y});
  kit.letters('THE CACHE',7,.8,{x:0,y:y+3.5,z:1.35,ink:'#fff0cc',ground:'#3c2a1c'});
  const o=kit.empty(9,kit.ground(9,6.8),6.8,PI/2)
  kit.part(b=>{
   for(let i=-4;i<=4;i++)b.box('g',WOOD,0,.8,i*.54,2.25,.12,.52)
   for(const f of [-1,1]){
    b.beam('g',DARK,[f*.9,.74,-5.1],[f*.9,.74,2.5],.12)
    for(let i=0;i<3;i++)b.box('g',0x904832,f*1.1,.92+i*.23,0,.08,.21,4.8)
    for(const z of [-1.58,1.58]){
     const x=f*1.18,point=a=>[x,.7+.66*cos(a),z+.66*sin(a)]
     b.tube('g',DARK,Array.from({length:17},(_,i)=>point(i*PI/8)),.062,6)
     for(let i=0;i<10;i++)b.beam('g',PALE,[x,.7,z],point(i*PI/5),.036)
     b.beam('g',STEEL,[-1.3,.7,z],[1.3,.7,z],.1)
    }
   }
   for(let i=0;i<10;i++)barrel(b,i%2?.46:-.46,.92,-1.82+floor(i/2)*.9,1.22)
  },{to:o})
  kit.people([{as:'clerk',x:-1.6,z:3.4,y,a:.3},{as:'docker',x:3.2,z:4.4,y,a:1.2,pose:'tend'}]);kit.lamp(-1.2,y+2.7,1.6)
 },
 jackladder(kit){
  // Up out of the bay, a hundred and fifty feet of it, with the logs still coming.
  const top=26,foot=-20,path=u=>{const x=foot+(top-foot)*u,z=-4-3*u;return [x,0,z]},n=36,ys=[];let y=-.4
  const ends=[max(-.5,kit.ground(foot,-4)),max(...Array.from({length:6},(_,i)=>kit.ground(top-i*2,-7+i*.2)))+2.4];for(let i=0;i<=n;i++){const u=i/n;ys.push(max(ends[0]+(max(ends[1],ends[0]+11)-ends[0])*u,kit.ground(...[path(u)[0],path(u)[2]])+.8*soft(u*4)))}
  const P=u=>{const k=min(n-1e-3,max(0,u*n)),i=floor(k),q=path(u);return [q[0],ys[i]+(ys[i+1]-ys[i])*(k-i),q[2]]}
  kit.part(b=>{for(let i=0;i<n;i++){const p=P(i/n),q=P((i+1)/n);for(const f of [-1,1]){b.beam('g',WOOD,[p[0],p[1]+.1,p[2]+f*.72],[q[0],q[1]+.1,q[2]+f*.72],.14,.6);b.beam('g',0x9c7c56,[p[0],p[1]-.24,p[2]+f*.34],[q[0],q[1]-.24,q[2]+f*.34],.7,.08)}if(i%3===0){const g=kit.ground(p[0],p[2]);for(const f of [-1,1])b.beam('g',DARK,[p[0],p[1]-.3,p[2]+f*.7],[p[0],min(g,p[1]-.6)-.2,p[2]+f*(1+.12*(p[1]-g))],.2);b.beam('g',DARK,[p[0],p[1]-.4,p[2]-1],[p[0],p[1]-.4,p[2]+1],.18)}}
   const t=P(1);house(b,t[0]+3.4,t[1]-2.4,t[2],5,6,4,{wall:0xb7a384,holes:[[-1.2,1.4,.9,1],[1.2,1.4,.9,1]],rise:2})},{motes:.6})
  // The falling water drives the hoist through a rope around the rim.
  const center=P(.23),cx=center[0],cy=center[1]+2,cz=center[2]+3.5
  const wheel=kit.part(b=>{
   for(let i=0;i<24;i++){
    const a=i*tau/24,point=(t,z,r=3)=>[r*cos(t),r*sin(t),z]
    for(const f of [-.76,.76]){
     b.beam('g',DARK,point(a,f),point(a+tau/24,f),.2)
     if(i%3===0)b.beam('g',WOOD,[0,0,f],point(a,f),.16)
    }
    b.beam('g',PALE,point(a,-.92,3.11),point(a,.92,3.11),.42,.14)
   }
   b.tube('g',DARK,[[0,0,-3.55],[0,0,1.5]],.32,10)
  },{x:cx,y:cy,z:cz})
  kit.every(({t})=>wheel.rotation.z=-t*.54)
  kit.part(b=>{
   for(const z of [cz-1.25,cz+1.25])for(const x of [-1.7,1.7])b.beam('g',WOOD,[cx+x,kit.ground(cx+x,z)-.35,z],[cx,cy+.14,z],.25)
   for(const f of [-1,1])b.beam('g',DARK,[cx,cy+f*.31,cz-3.5],P(.34),.06)
  })
  // Hooks and logs share the chain.
  const logs=[...Array(8)].map((_,i)=>kit.part(b=>{b.tube('g',i%2?0xa98256:0x8b6a47,[[-2.1,0,0],[2.1,0,0]],.36+.08*H(i),10);for(const f of [-1,1])b.round('g',PALE,f*2.1,-.36,0,.01,.72,.36,4)},{motes:.8}));kit.every(({t})=>logs.forEach((o,i)=>{const u=turn(t+i*3.6,28.8),p=P(u),q=P(min(1,u+.03));o.position.set(p[0],p[1]+.36,p[2]);o.rotation.set(0,-atan2(q[2]-p[2],q[0]-p[0]||.01),atan2(q[1]-p[1],hypot(q[0]-p[0],q[2]-p[2])||.01))}))
  const p0=P(0);kit.part(b=>{for(let i=0;i<16;i++){const x=p0[0]-4-9*H(i),z=-4+13*(H(i,2)-.5);b.tube('g',i%2?0xa98256:0x8b6a47,[[x-2,.05,z],[x+2,.08,z+.8*(H(i,3)-.5)]],.3,8)}soul(b,p0[0]-3,.3,-2,-1,{pose:'push',hat:1,tone:0xb8573d});soul(b,p0[0]-5.4,.3,-5.4,.6,{pose:'push',hat:1,tone:0x58734f})},{y:-kit.e.y});kit.lamp(P(.5)[0],P(.5)[1]+2.4,P(.5)[2]);kit.lamp(P(1)[0]+1,P(1)[1]+2.2,P(1)[2]+3);return {sound:'echo-chain'}
 },
 'cache-bay-fire'(kit){
  const y=(x,z)=>kit.ground(x,z),spots=[...Array(15)].map((_,i)=>[-22+(i%5)*11+3*H(i),-22+floor(i/5)*10+3*H(i,2)]),houses=spots.map(([x,z],i)=>kit.part(b=>house(b,0,0,0,6+2*H(i,3),5,i%3?3:4.8,{wall:0xc9b48a,rise:2.2,holes:[[-1.7,1,.8,1],[1.7,1,.8,1]],door:0}),{x,z,y:y(x,z),motes:.5}));kit.part(b=>{for(const [i,[x,z]] of spots.entries()){b.at(0,y(x,z),0).box('g',BRICK,x+1.4,-.2,z-.4,.9,5.6+1.2*H(i,5),.9);b.box('g',0x6b3a2c,x+1.4,y(x,z)+5.4+1.2*H(i,5),z-.4,1.1,.24,1.1)}})
  const f=kit.fire(spots.flatMap(([x,z],i)=>[['flame',x,y(x,z)+1.2,z,4.4,7+2*H(i)],['flame',x-1.6,y(x,z)+.6,z+1.2,3,4.6],['halo',x,y(x,z)+3,z,20],...(i%2?[['spark',x,y(x,z)+3,z,3,16]]:[])])),k=kit.fire(spots.filter((_,i)=>i%3===0).map(([x,z])=>['smoke',x,y(x,z)+6,z,3,.8]))
  kit.every(({s,rest})=>{const u=rest?1:soft((s-9)/8);f.power=rest?.12:soft(s/4)*(1-.86*u);k.power=.5+.5*(1-u);houses.forEach((o,i)=>{o.visible=u<.98;o.scale.y=max(.001,1-soft(u*1.6-i*.04))});kit.u.burn.value=0});return {sound:'echo-blaze',feel:.15}
 },
 'house-over-ice'(kit){
  kit.sheet('ice',170,110,{y:.1,edge:34});kit.swarm(700,70,16,60,{fall:.7,wild:.7});const o=kit.empty();kit.part(b=>{for(const f of [-1,1]){b.beam('g',WOOD,[-7,.35,f*2.6],[6.2,.35,f*2.6],.5,.5);b.beam('g',WOOD,[-7,.35,f*2.6],[-7.9,.9,f*2.6],.45,.5)}for(let x=-5;x<=5;x+=2.5)b.box('g',DARK,x,.6,0,.4,.35,6.6);house(b,0,.95,0,9.4,7,5.6,{wall:0xe6dcc0,roof:0x59656a,rise:3,holes:[[-3.2,1,1,1.5],[3.2,1,1,1.5],[-3.2,3.8,1,1.3],[0,3.8,1,1.3],[3.2,3.8,1,1.3]],door:0,chimney:2.8,porch:1.6});for(const x of [-3.2,3.2])for(const y of [1.95,4.75])for(const f of [-1,1])b.box('g',CREAM,x+f*.34,y,3.62,.26,1.3,.04)},{to:o});kit.fire([['smoke',2.8,10.2,-.2,.6,.1]],{to:o})
  for(let i=0;i<6;i++)horse(kit,{to:o,x:-12.4-floor(i/2)*3.6,z:i%2?1.1:-1.1,y:.1,a:-PI/2+PI,colour:[0x6b4a34,0x8a6a48,0x4a3a30][floor(i/2)],speed:1.5}).rotation.y=-PI/2;kit.part(b=>{for(const f of [-1,1])b.beam('g',DARK,[-7.8,.9,f*2.4],[-11,1.1,f*.9],.06);soul(b,-10,.1,3,-PI/2,{hat:1,pose:'haul'});soul(b,-4,.1,5,-PI/2,{skirt:true,tone:0x6d2f38});soul(b,-3,.1,5.6,-PI/2,{h:1.2,hat:2})},{to:o,motes:.7});for(const x of [-3.2,3.2])kit.lamp(x,3,3.9,{to:o,size:1.6});kit.every(({s,t})=>{o.position.x=16-min(30,s*.62);o.position.y=.02*sin(t*2)});return {sound:'echo-ice',feel:.08}
 },
 'nurse-dogteam'(kit){
  const y=kit.ground(2,-5);kit.swarm(800,50,12,40,{fall:.9,wild:.7});kit.part(b=>{house(b,3,0,-7,8.4,6.4,3.2,{wall:0xd6cdb4,roof:SNOW,rise:2.6,holes:[[-3,1,1,1.3],[-1.4,1,1,1.3],[3.2,1,1,1.3]],door:1,chimney:-2.6});b.box('g',0xf0ebdc,4,5.4,-5,1,1.2,1);b.facets('g',SNOW,4,6.6,-5,.8,.8,.02,4)},{y});kit.letters('SCHOOL',1.8,.4,{x:4,y:y+2.75,z:-3.68,ink:'#2b2a28',ground:'#e9e2cc'});kit.fire([['smoke',.4,y+6.4,-7.2,.5,.1]])
  const sled=kit.empty();kit.part(b=>{for(const f of [-1,1])b.tube('g',WOOD,[[f*.3,.05,1],[f*.3,.04,-1],[f*.3,.3,-1.4]],.03,5);b.box('g',WOOD,0,.2,0,.62,.05,2);for(const f of [-1,1])b.beam('g',WOOD,[f*.3,.2,.9],[f*.26,1.1,1.05],.04);b.beam('g',WOOD,[-.26,1.1,1.05],[.26,1.1,1.05],.05);b.box('g',0xf0ebdc,0,.24,-.2,.5,.34,.9);b.box('g',RED,0,.33,-.66,.05,.18,.01);b.box('g',RED,0,.4,-.66,.18,.05,.01);b.beam('g',DARK,[0,.25,-1.3],[0,.42,-6.4],.02);soul(b,0,.12,1.3,PI,{pose:'haul',lean:.1,skirt:true,tone:NAVY,hat:2})},{to:sled})
  const dogs=[...Array(5)].map((_,i)=>{const d=kit.beast('wolf',{to:sled,scale:.72,seed:i*.37});d.group.position.set(i%2?.4:-.4,0,-2.4-i*.95);return d});let was=30;kit.every(({t,dt,s,camera})=>{const x=26-turn(t,15)*52,z=3+1.6*sin(x*.1);sled.position.set(x,kit.ground(x,z)+.02,z);sled.rotation.y=PI/2;for(const d of dogs)d.update(t,dt,6,{},6)});return {sound:'echo-dogs'}
 },
 'fallen-chimneys'(kit){
  const y=kit.ground(0,-2),h=kit.part(b=>{house(b,0,0,-3,9,7,5.4,{wall:0xc9bfa6,roof:0x5b5550,rise:3,holes:[[-3,1,1,1.4],[3,1,1,1.4],[-3,3.6,1,1.3],[0,3.6,1,1.3],[3,3.6,1,1.3]],door:0,porch:2.2});lathe(b,'g',0xe07a28,2.6,.16,1.7,[[.1,0],[.24,.08],[.27,.2],[.2,.34],[.05,.36]],10);b.panel('lit',0xffa034,2.52,.26,1.98,.07,.07);b.panel('lit',0xffa034,2.68,.26,1.98,.07,.07);b.panel('lit',0xffa034,2.6,.2,1.985,.2,.04)},{y}),stack=[...Array(44)].map((_,i)=>[3+((i%4)%2-.5)*.4,7.2+floor(i/4)*.27,-3+(floor((i%4)/2)-.5)*.4]),bricks=kit.crowd(b=>b.box('g',BRICK,0,0,0,.4,.25,.4),44,i=>[stack[i][0],y+stack[i][1],stack[i][2]]);kit.lamp(2.6,y+.4,2.4,{hex:0xff9a34,size:1.4});let done=0
  kit.every(({s,rest,t,shake})=>{const T=rest?99:s,q=T>3&&T<9?sin((T-3)/6*PI):0;h.rotation.z=.012*q*sin(t*31);h.position.x=.05*q*sin(t*37);if(q>.05)shake?.(q*.5);for(let i=0;i<44;i++){const d=max(0,T-4.6-(43-i)*.045),[x,yy,z]=stack[i],Y=max(yy>0?(z+d*2.6>.8?4.9-(z+d*2.6-.6)*.5:9e9):0,0),fall=yy-4.9*d*d,Z=z+min(d*2.6,4.6+H(i)*1.3),floorY=Z<-.2?6:Z<2.3?4.6:.12+.2*H(i,3);bricks.put(i,x+(H(i,2)-.5)*min(1.6,d*1.6),y+max(min(yy,floorY),fall),Z,d?H(i,4)*6*min(1,d):0,1,min(1,d)*H(i,5)*3)}});return {sound:'echo-quake'}
 },
 'dafoe-house'(kit){
  const y=kit.ground(0,-1);kit.part(b=>{house(b,0,0,-4,9,7,5.4,{wall:0xefe8d6,roof:0x4f5a52,rise:2.8,holes:[[-3,1,1.1,1.5],[-3,3.7,1,1.3],[0,3.7,1,1.3],[3,3.7,1,1.3]],door:.2,chimney:3.4});
   // The waiting room, with the wall left off.
   b.box('g',0x8a6a48,3.4,.0,.6,4.4,.1,3.2);for(let i=0;i<4;i++){const x=1.8+i*1.0;b.box('g',WOOD,x,.5,.2,.5,.05,.5);b.box('g',WOOD,x,.5,-.03,.5,.7,.05);for(const f of [-1,1])for(const q of [0,.4])b.beam('g',WOOD,[x+f*.2,.1,.02+q],[x+f*.2,.5,.02+q],.04)}b.round('g',CREAM,4.4,2.5,-.42,.26,.06,.26,16);b.box('g',CREAM,2.6,1.6,-.42,.6,.4,.03)},{y});kit.letters('PHYSIC',1.5,.4,{x:-1.7,y:y+2.35,z:-.42,ink:'#25323a',ground:'#efe6cc'});kit.letters('Please wait\nyour turn',.56,.36,{x:2.6,y:y+1.8,z:-.39,ink:'#7a2438',ground:'#fff6e2',font:'italic 500 {}px Lora,serif'})
  kit.people([{as:'settler',x:2.8,z:.25,y:y+.06,a:.05,pose:'sit'},{as:'goodwife',x:4.8,z:.25,y:y+.06,a:-.1,pose:'sit'},{as:'elder',x:-.9,z:.9,y,a:.3}]);kit.lamp(3.3,y+2.8,.6,{size:2});return {quiet:.3}
 },
 'caviar-king'(kit){
  const y=max(.05,kit.ground(0,0));kit.part(b=>{house(b,0,0,-3.6,9,5.4,3,{wall:0xb8b09a,roof:0x6b6258,holes:[[-3,1,1,1],[3.2,1,1,1]],door:-.8});b.box('g',WOOD,0,.82,1,4,.09,1.3);for(const f of [-1,1])for(const q of [-1,1])b.beam('g',WOOD,[f*1.8,0,1+q*.5],[f*1.8,.84,1+q*.5],.1);for(let j=0;j<4;j++)for(let i=0;i<6-j;i++){lathe(b,'g',[0x3f6f9a,0xc9a23c][(i+j)%2],-1.4+i*.27+j*.13,.91+j*.1,.8,[[.11,0],[.12,.01],[.12,.08],[.11,.09],[0,.09]],12)}b.box('g',CREAM,1,.92,1.1,.7,.05,.5);b.box('g',0x7a2438,1.5,.92,.8,.34,.1,.26);for(let i=0;i<4;i++)barrel(b,-4+i*.7,0,1.6,.9)
   // One of the reasons nobody ever forgot them.
   },{y});kit.letters('For the\nPrincess',.9,.42,{x:.2,y:y+1.35,z:1.3,ink:'#3b2410',ground:'#f7ecd2',font:'italic 500 {}px Lora,serif'});kit.people([{as:'merchant',x:.6,z:.1,y,a:.1},{as:'cook',x:-1.5,z:-.0,y,a:.2,pose:'tend'}]);kit.lamp(0,y+2.7,.4,{size:2});return {quiet:.4}
 }
}
