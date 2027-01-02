import {lathe,tau,soul,house,barrel,crate,horse,stack,bucket,WOOD,DARK,PALE,STEEL,SOOT,CREAM,SNOW,NAVY,CLOTH} from './echoKit.js'
import {soft,turn,fish,H} from './echoScenes.js'
const {sin,cos,PI,abs,min,max,hypot,floor,sqrt,atan2}=Math
export const town={
 'ferguson-nails'(kit){
  const y=kit.ground(0,0);kit.part(b=>{house(b,0,0,-1,8,6,2.9,{log:true,wall:0xc7a26c,roof:0xc9ab78,rise:2.9,holes:[[-2.6,.9,.9,1],[2.6,.9,.9,1]],door:0});for(let i=0;i<9;i++)b.beam('g',PALE,[-4.3+i*1.07,2.9,2.1],[-4.3+i*1.07,5.9,-1],.1);b.at(5.6,0,2,.3).beam('g',WOOD,[0,0,0],[0,3.1,-1.4],.08);b.at(6.1,0,2,.3).beam('g',WOOD,[0,0,0],[0,3.1,-1.4],.08)
   for(let i=0;i<12;i++)b.at(-5.5,.12*i,1.8,0).box('g',PALE,.05*sin(i*3),0,0,1.4,.1,3.4)},{y})
  // The keg, bigger than life because of what it did.
  const keg=kit.part(b=>{barrel(b,0,0,0,2.3);for(let i=0;i<20;i++){const a=i*2.4,r=.7+.6*H(i);b.beam('g',STEEL,[r*sin(a),.02,r*cos(a)],[r*sin(a)+.2*sin(i*5),.05,r*cos(a)+.2*cos(i*5)],.025)}},{x:2.6,z:4.6,y:kit.ground(2.6,4.6),motes:2});kit.letters('to the\nNORTH BAY\nof Lake Nipissing',1.3,.98,{to:keg,y:1.1,z:.82,ink:'#2c1a10',font:'600 {}px Lora,serif'});kit.lamp(0,2.6,.3,{to:keg,size:1.6})
  const f=kit.people([{as:'smith',x:-2.4,z:2.9,y:kit.ground(-2.4,2.9),a:PI,pose:'tend'},{as:'merchant',x:1,z:5,y:kit.ground(1,5),a:.9}]);return {sound:'echo-wind',quiet:.5}
 },
 'cache-bay-name'(kit){
  const y=kit.ground(0,0);kit.part(b=>{house(b,0,0,-3,22,8,3.6,{log:true,wall:0xb28e60,roof:0x7a6446,rise:3.4,holes:[[-8,1.2,1,1],[-4.4,1.2,1,1],[4.4,1.2,1,1],[8,1.2,1,1]],door:0});for(let j=0;j<3;j++)for(let i=0;i<8-j;i++)barrel(b,-9+i*.75+j*.37,j*.84,3.4,1);for(let i=0;i<14;i++)crate(b,4.2+(i%5)*1.05,floor(i/5)*.68,3.1+.2*H(i),.95,.2*sin(i));for(let i=0;i<6;i++)b.tube('g',CREAM,[[9.6,.2+.3*(i%3),1.6+i*.35],[10.6,.2+.3*(i%3),1.6+i*.35]],.24,8)},{y});
  kit.part(b=>{b.beam('g',DARK,[0,3.45,1],[0,3.45,2.5],.13);b.beam('g',DARK,[0,2.8,1.05],[0,3.4,1.9],.08);for(const f of [-1,1])b.beam('g',SOOT,[f*.2,3.4,2.3],[f*.2,3.05,2.3],.03);barrel(b,0,2.3,2.3,.86)},{y});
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
  kit.people([{as:'clerk',x:-1.6,z:3.4,y,a:.3}]);kit.lamp(-1.2,y+2.7,1.6)
  // Sacks off the wagon and in at the door.
  const porters=[0,1,2].map(i=>kit.part(b=>{soul(b,0,0,0,0,{pose:'carry',hat:i%2+1,tone:[0x6b7f94,0xb8573d,0x58734f][i]});b.tube('g',CLOTH,[[-.3,1.62,.06],[.32,1.66,.04]],.24,8)},{motes:.4}))
  kit.every(({t})=>porters.forEach((o,i)=>{const u=turn(t+i*3,9),x=7.6*(1-u),z=6.2-4.6*u;o.position.set(x,kit.ground(x,z)+.06*abs(sin(t*7+i)),z);o.rotation.y=atan2(-7.6,-4.6)}))
 },
 jackladder(kit){
  // Up out of the bay, a hundred and fifty feet of it, with the logs still coming.
  const top=26,foot=-20,path=u=>{const x=foot+(top-foot)*u,z=-4-3*u;return [x,0,z]},n=36,ys=[];let y=-.4
  const ends=[max(-.5,kit.ground(foot,-4)),max(...Array.from({length:6},(_,i)=>kit.ground(top-i*2,-7+i*.2)))+2.4];for(let i=0;i<=n;i++){const u=i/n;ys.push(max(ends[0]+(max(ends[1],ends[0]+11)-ends[0])*u,kit.ground(...[path(u)[0],path(u)[2]])+.8*soft(u*4)))}
  const P=u=>{const k=min(n-1e-3,max(0,u*n)),i=floor(k),q=path(u);return [q[0],ys[i]+(ys[i+1]-ys[i])*(k-i),q[2]]}
  kit.part(b=>{for(let i=0;i<n;i++){const p=P(i/n),q=P((i+1)/n);for(const f of [-1,1]){b.beam('g',WOOD,[p[0],p[1]+.1,p[2]+f*.72],[q[0],q[1]+.1,q[2]+f*.72],.14,.6);b.beam('g',0x9c7c56,[p[0],p[1]-.24,p[2]+f*.34],[q[0],q[1]-.24,q[2]+f*.34],.7,.08)}if(i%3===0){const g=kit.ground(p[0],p[2]);for(const f of [-1,1])b.beam('g',DARK,[p[0],p[1]-.3,p[2]+f*.7],[p[0],min(g,p[1]-.6)-.2,p[2]+f*(1+.12*(p[1]-g))],.2);b.beam('g',DARK,[p[0],p[1]-.4,p[2]-1],[p[0],p[1]-.4,p[2]+1],.18)}}
   const t=P(1);house(b,t[0]+3.4,t[1]-2.4,t[2],5,6,4,{wall:0xb7a384,holes:[[-1.2,1.4,.9,1],[1.2,1.4,.9,1]],rise:2.9})},{motes:.6})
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
  const logs=[...Array(8)].map((_,i)=>kit.part(b=>{const r=.58+.1*H(i);b.tube('g',i%2?0x5e3c22:0x4a2f1c,[[-2.3,0,0],[2.3,0,0]],r,10);for(const f of [-1,1])b.tube('g',0xf0d8a8,[[f*2.3,0,0],[f*2.42,0,0]],r*.9,10)},{motes:.5}));kit.every(({t})=>logs.forEach((o,i)=>{const u=turn(t+i*3.6,28.8),p=P(u),q=P(min(1,u+.03));o.position.set(p[0],p[1]+.6,p[2]);o.rotation.set(0,-atan2(q[2]-p[2],q[0]-p[0]||.01),atan2(q[1]-p[1],hypot(q[0]-p[0],q[2]-p[2])||.01))}))
  const p0=P(0);kit.part(b=>{for(let i=0;i<16;i++){const x=p0[0]-4-9*H(i),z=-4+13*(H(i,2)-.5);b.tube('g',i%2?0xa98256:0x8b6a47,[[x-2,.05,z],[x+2,.08,z+.8*(H(i,3)-.5)]],.3,8)}soul(b,p0[0]-3,.3,-2,-1,{pose:'push',hat:1,tone:0xb8573d});soul(b,p0[0]-5.4,.3,-5.4,.6,{pose:'push',hat:1,tone:0x58734f})},{y:-kit.e.y});kit.lamp(P(.5)[0],P(.5)[1]+2.4,P(.5)[2]);kit.lamp(P(1)[0]+1,P(1)[1]+2.2,P(1)[2]+3);return {sound:'echo-chain'}
 },
 'cache-bay-fire'(kit){
  const y=(x,z)=>kit.ground(x,z),spots=[...Array(15)].map((_,i)=>[-22+(i%5)*11+3*H(i),-22+floor(i/5)*10+3*H(i,2)])
  // Walls and roof apart, so that a roof can fall in and leave them standing.
  const houses=spots.map(([x,z],i)=>{
   const w=6+2*H(i,3),h=i%3?3:4.8,holes=[[-1.7,1,.9,1.1],[1.7,1,.9,1.1],...h>4?[[-1.7,3,.9,1.1],[1.7,3,.9,1.1]]:[]]
   const part=only=>kit.part(b=>house(b,0,0,0,w,5,h,{wall:0xc9b48a,rise:2.8,holes,door:0,...only}),{x,z,y:y(x,z),motes:.4})
   return {i,x,z,w,h,holes,g:y(x,z),walls:part({top:false}),roof:part({walls:false})}
  })
  kit.part(b=>{for(const {i,x,z,g} of houses)stack(b,x+1.4,g-.2,z-.4,.9,5.6+1.2*H(i,5))})
  // It starts upwind and goes along the street: out of the windows, along the eaves, then the whole roof.
  const blaze=(q,high)=>{
   const {i,x,z,w,h,holes,g}=q,front=z+2.9
   if(high)return [
    ['flame',x+(H(i,11)-.5)*w*.5,g+h+.5,z+.9,w*.55,3.6+2.6*H(i,12)],
    ...H(i,13)>.35?[['flame',x+(H(i,14)-.5)*w*.8,g+h+.2,z+1.9,2.3,2.4+H(i,15)]]:[],
    ['spark',x,g+h+2,z,3,16],['halo',x,g+h+1.5,z+1,13]]
   return [
    ...holes.filter((_,j)=>H(i,j+20)>.3).map(([hx,hy],j)=>['flame',x+hx+.15,g+hy+.3,front,1.7+.5*H(i,j),2.3+1.3*H(i,j+4)]),
    ...H(i,16)>.4?[['flame',x+(H(i,17)-.5)*w*.6,g+h-.45,front+.35,w*.5,1.3+H(i,18)]]:[],
    ['halo',x,g+h*.6,front+1,9]]
  }
  const cols=[0,1,2,3,4],of=col=>houses.filter(q=>q.i%5===col)
  const low=cols.map(col=>kit.fire(of(col).flatMap(q=>blaze(q,false))))
  const high=houses.map(q=>kit.fire(blaze(q,true)))
  // The smoke all leans the one way.
  const reek=cols.map(col=>kit.fire(of(col).filter(q=>q.i<10).flatMap(({i,x,z,h,g})=>[[.4,.9,1.3,1],[1.5,2.6,1.7,.8],[2.9,4.6,2.3,.65],[4.6,6.4,2.9,.5],[6.6,8.6,3.5,.35]].map(([dx,up,w,heat],k)=>
   ['smoke',x+dx+2.4*(H(i,k+30)-.5),g+h+up+1.8*(H(i,k+33)-.5),z-.6+2.2*(H(i,k+36)-.5),w*(.8+.4*H(i,k+39)),heat]))))
  // Buckets, hand to hand from the water side, and others running with them.
  const at=u=>[-13+11*u,11-7*u]
  kit.part(b=>{for(let i=0;i<7;i++){const [x,z]=at(i/6);soul(b,x,y(x,z),z,2.14+(i%2?.5:-.4),{pose:i===6?'cheer':'push',hat:i%3,tone:[0xb8573d,0x6b7f94,0x58734f,0xbba070][i%4],skirt:i%3===1})}},{motes:.3})
  const pails=[0,1,2,3].map(()=>kit.part(b=>bucket(b,0,0,0),{motes:.2}))
  const runners=[0,1,2].map(i=>kit.part(b=>{soul(b,0,0,0,0,{pose:'push',hat:i,tone:[0x8a4438,0x41566b,0xb98a4c][i],skirt:i===1});bucket(b,0,.86,.55)},{motes:.3}))
  kit.every(({s,rest,t})=>{
   const T=rest?99:s
   low.forEach((f,col)=>{f.power=soft((T-1-col*1.4)/3)*(1-.85*soft((T-27-col)/8))})
   reek.forEach((f,col)=>{f.power=soft((T-2-col*1.4)/5)})
   for(const {i,walls,roof,h,g} of houses){
    const d=soft((T-12-(i%5)*2.2-4*H(i,9))/1.8)
    roof.position.y=g-(h-.5)*d*d;roof.rotation.set(.13*d,0,(i%2?.12:-.12)*d);roof.scale.y=1-.5*d
    walls.scale.y=1-.45*soft((T-27-(i%5))/6)
    // The roof takes a little after the windows, flares as it goes, and burns on where it lands.
    high[i].position.y=-(h-.5)*d*d;high[i].power=soft((T-6-(i%5)*1.4-3*H(i,21))/3)*(1+.5*sin(PI*d))*(1-.8*soft((T-28)/8))
   }
   kit.u.burn.value=.34*soft((T-5)/10)*(rest?.3:1)
   pails.forEach((o,i)=>{const u=turn(t*1.6+i,4),[x,z]=at(u);o.position.set(x,y(x,z)+.95+.16*abs(sin(u*6*PI)),z+.45);o.visible=!rest})
   runners.forEach((o,i)=>{const u=turn(t+i*2.6,7.8),back=u>.5,k=soft(back?2-2*u:2*u),x=13-i*3.5-k*(7-i),z=11-k*9.5;o.position.set(x,y(x,z)+.07*abs(sin(t*9+i)),z);o.rotation.y=atan2(-(7-i),-9.5)+(back?PI:0);o.visible=!rest})
  });return {sound:'echo-blaze',feel:.15}
 },
 'house-over-ice'(kit){
  kit.sheet('ice',170,110,{y:.1,edge:34});kit.swarm(700,70,16,60,{fall:.7,wild:.7});const o=kit.empty();kit.part(b=>{for(const f of [-1,1]){b.beam('g',WOOD,[-7,.35,f*2.6],[6.2,.35,f*2.6],.5,.5);b.beam('g',WOOD,[-7,.35,f*2.6],[-7.9,.9,f*2.6],.45,.5)}for(let x=-5;x<=5;x+=2.5)b.box('g',DARK,x,.6,0,.4,.35,6.6);house(b,0,.95,0,9.4,7,5.6,{wall:0xe6dcc0,roof:0x59656a,rise:3,holes:[[-3.2,1,1,1.5],[3.2,1,1,1.5],[-3.2,3.8,1,1.3],[0,3.8,1,1.3],[3.2,3.8,1,1.3]],door:0,chimney:2.8,porch:1.6});for(const x of [-3.2,3.2])for(const y of [1.95,4.75])for(const f of [-1,1])b.box('g',CREAM,x+f*.34,y,3.62,.26,1.3,.04)},{to:o});kit.fire([['smoke',2.8,10.2,-.2,.6,.1]],{to:o})
  for(let i=0;i<6;i++)horse(kit,{to:o,x:-12.4-floor(i/2)*3.6,z:i%2?1.1:-1.1,y:.1,a:-PI/2+PI,colour:[0x6b4a34,0x8a6a48,0x4a3a30][floor(i/2)],speed:1.5}).rotation.y=-PI/2;kit.part(b=>{for(const f of [-1,1])b.beam('g',DARK,[-7.8,.9,f*2.4],[-11,1.1,f*.9],.06);soul(b,-10,.1,3,-PI/2,{hat:1,pose:'haul'});soul(b,-4,.1,5,-PI/2,{skirt:true,tone:0x6d2f38});soul(b,-3,.1,5.6,-PI/2,{h:1.2,hat:2})},{to:o,motes:.7});for(const x of [-3.2,3.2])kit.lamp(x,3,3.9,{to:o,size:1.6});kit.every(({s,t})=>{o.position.x=16-min(30,s*.62);o.position.y=.02*sin(t*2)});return {sound:'echo-ice',feel:.08}
 },
 'nurse-dogteam'(kit){
  const y=kit.ground(2,-5);kit.snow(30,19,{z:-1});kit.swarm(1300,50,12,40,{fall:.9,wild:.7});
  kit.part(b=>{for(let i=0;i<14;i++){const x=-22+i*3.4,z=-11-4*H(i)+(i%2?0:21*(abs(x)>10));b.facets('g',SNOW,x,kit.ground(x,z),z,1.2+H(i,2),.5+.5*H(i,3),.9+H(i,4),9,true,.9)}for(const f of [-.28,.28])for(let i=0;i<40;i++){const x=-24+i*1.25,q=x+1.25,zz=v=>3+1.6*sin(v*.1)+f;b.beam('g',0x8fa6bd,[x,kit.ground(x,zz(x))+.3,zz(x)],[q,kit.ground(q,zz(q))+.3,zz(q)],.07,.02)}},{motes:.3});kit.part(b=>{house(b,3,0,-7,8.4,6.4,3.2,{wall:0xd6cdb4,roof:SNOW,rise:2.6,holes:[[-3,1,1,1.3],[-1.4,1,1,1.3],[3.2,1,1,1.3]],door:1,chimney:-2.6});},{y});kit.fire([['smoke',.4,y+6.4,-7.2,.5,.1]])
  const sled=kit.empty();kit.part(b=>{for(const f of [-1,1])b.tube('g',DARK,[[f*.38,.08,1.3],[f*.38,.06,-1.2],[f*.38,.5,-1.75]],.07,6);b.box('g',WOOD,0,.34,0,.86,.1,2.3);for(const f of [-1,1])b.beam('g',DARK,[f*.38,.34,1.05],[f*.34,1.25,1.3],.08);b.beam('g',DARK,[-.34,1.25,1.3],[.34,1.25,1.3],.09);b.box('g',0x8a2f3a,0,.44,.15,.7,.16,1.2);b.box('g',0x6a4630,0,.6,-.6,.56,.4,.5);b.beam('g',DARK,[0,.5,-1.4],[0,.62,-6.6],.05)},{to:sled})
  const nurse=kit.part(b=>{soul(b,0,0,0,0,{pose:'haul',lean:.1,skirt:true,tone:NAVY,hat:2,h:1.86})},{motes:.4}),bag=kit.part(b=>{b.box('g',0x6a4630,0,0,0,.4,.32,.26);b.tube('g',DARK,[[-.12,.32,0],[0,.46,0],[.12,.32,0]],.03,5)},{motes:.3})
  const dogs=[...Array(5)].map((_,i)=>{const d=kit.beast('wolf',{to:sled,scale:.95,seed:i*.37,dim:true});d.group.position.set(i%2?.55:-.55,.1,-2.7-i*1.05);return d})
  kit.part(b=>soul(b,4.9,kit.ground(4.9,-2.9),-2.9,.1,{pose:'wave',tone:0x8a4438,skirt:true}),{motes:.3});kit.lamp(4,y+2.4,-3,{size:1.8})
  kit.every(({t,dt,s,rest})=>{
   // In from the dark side of the road, up before the house, and she takes her bag to whoever is waiting.
   const T=rest?99:s,u=soft((T-1)/11),x=24-23*u,z=3.6+1.4*sin(x*.14),going=u<.98
   sled.position.set(x,kit.ground(x,z)+.12,z);sled.rotation.y=PI/2+.08*sin(x*.14);for(const d of dogs)d.update(t,dt,going?6:0,{},going?6:0)
   const walk=soft((T-13)/5),nx=x+1.4+(4-x-1.4)*walk,nz=z+(-2.4-z)*walk
   nurse.position.set(going?x+1.35:nx,kit.ground(going?x+1.35:nx,going?z:nz)+(going?.4:.1)+.06*abs(sin(t*8))*(walk>0&&walk<.99),going?z:nz)
   nurse.rotation.y=going||!walk?-PI/2:atan2(4-x-1.4,-2.4-z)
   bag.visible=walk>0;bag.position.set(nurse.position.x+.34,nurse.position.y+.62,nurse.position.z)
  });return {sound:'echo-dogs',time:28}
 },
 'fallen-chimneys'(kit){
  const y=kit.ground(0,-2),ridge=8.4,N=46
  kit.part(b=>{house(b,0,0,-3,9,7,5.4,{wall:0xc9bfa6,roof:0x5b5550,rise:3,holes:[[-3,1,1,1.4],[3,1,1,1.4],[-3,3.6,1,1.3],[0,3.6,1,1.3],[3,3.6,1,1.3]],door:0})
   for(const x of [-4.4,-1.5,1.5,4.4])b.beam('g',DARK,[x,.1,2.5],[x,4.45,2.5],.22)
   b.box('g',WOOD,0,-.02,1.55,9.2,.16,2.1)
   for(const x of [-3.2,3.2])stack(b,x,ridge-.9,-3,1.5,.4)},{y})
  // A porch roof in two halves, each ready to give way.
  const porch=[-1,1].map(f=>kit.part(b=>{b.face('g',0x5b5550,[0,-.95,2.45],[f*4.8,-.95,2.45],[f*4.8,0,0],[0,0,0]);for(let i=1;i<5;i++)b.beam('g',0x3a332c,[0,-.19*i+.03,.49*i],[f*4.8,-.19*i+.03,.49*i],.07,.05);b.beam('g',DARK,[0,-.95,2.45],[f*4.8,-.95,2.45],.18)},{x:0,y:y+5.3,z:.55}))
  // Two stacks. One goes at the first shock and the other at the second.
  const sides=[[3.2,8,1],[-3.2,14.5,0]].map(([x,at,half],n)=>{
   const foot=kit.part(b=>stack(b,0,0,0,1.5,1.7),{x,y:y+ridge-.5,z:-3}),head=kit.part(b=>stack(b,0,0,0,1.34,2.1),{x,y:y+ridge+1.2,z:-3})
   const stones=kit.crowd(b=>b.box('g',0xb7a58c,0,0,0,.66,.46,.58),N,()=>[0,-40,0])
   const dust=kit.fire([['smoke',x,y+.2,3.4,.95,.15],['smoke',x+1.4,y+.2,4.2,.95,.15],['smoke',x-1.4,y+.2,4.4,.95,.15],['smoke',x*.6,y+4.6,2,.95,.15],['smoke',x,y+7.6,-1.4,.95,.15]])
   return {x,at,half,foot,head,stones,dust,n}
  })
  kit.part(b=>{b.box('g',WOOD,2.6,.16,1.7,.5,.2,.4);b.panel('lit',0xffa034,2.6,.4,1.79,.14,.2);b.box('g',SOOT,2.6,.66,1.7,.24,.05,.24)},{y});kit.lamp(2.6,y+.55,2.2,{hex:0xff9a34,size:1.4})
  // Out of the door in their nightclothes, arms over their heads, and round to look.
  const folk=[[-5.4,6.6,0xeee8d6,true],[-1.7,8.4,0xdfe3e8,false],[1.9,7,0xe8dcc6,true],[5.6,7.8,0xf0ebdc,false]].map(([x,z,tone,skirt],i)=>({x,z,i,o:kit.part(b=>soul(b,0,0,0,0,{pose:'cheer',tone,skirt,h:i===3?1.25:1.74}),{motes:.5})}))
  kit.every(({s,rest,t,shake})=>{
   const T=rest?99:s,q=T>5&&T<12?sin((T-5)/7*PI):T>14&&T<18?.7*sin((T-14)/4*PI):0;if(q>.05)shake?.(q*.55)
   for(const {x,at,half,foot,head,stones,dust,n} of sides){
    // It cracks at the waist, the head goes over, and comes apart over the porch.
    const k=min(1,max(0,(T-at)/2.4))**2,gone=T-at-2.4
    foot.visible=T<at+3.4;foot.rotation.set(.32*soft((T-at-1.2)/1.4),0,q*.04*sin(t*29+n))
    head.visible=gone<0;head.rotation.set(1.5*k,.2*k,q*.07*sin(t*23+n));head.position.set(x+.25*k,y+ridge+1.2-1.1*k,-3+1.9*k)
    for(let i=0;i<N;i++){
     if(gone<0){stones.put(i,0,-40,0);continue}
     const r=H(i,n),from=[x+(H(i,2+n)-.5)*1.2,ridge+.1+1.4*H(i,3+n),-3+.4+2.6*r],vz=2.1+2.6*H(i,3+n)*(.4+r),vx=(H(i,4+n)-.5)*3,floor=.22+.75*H(i,5+n)
     const land=(.3+sqrt(.09+19.6*max(0,from[1]-floor)))/9.8,d=min(gone*.62,land),z=from[2]+vz*d
     const roof=z<.85?ridge-.1-(z+3)*.8:-9
     stones.put(i,from[0]+vx*d,y+max(floor,from[1]+.3*d-4.9*d*d,roof),z,H(i,6)*6,.7+.6*H(i,7),min(1,d)*H(i,8)*4,min(1,d)*H(i,9)*3)
    }
    const broke=soft((T-at-3)/.45);porch[half].rotation.set(1.05*broke,0,(half?-.16:.16)*broke)
    dust.power=T<90?soft((T-at-2.8)/.4)*(1-soft((T-at-6)/3)):0
   }
   for(const {x,z,i,o} of folk){
    const out=T-6.4-i*.6,u=soft(out/3.4)
    o.visible=out>0;o.position.set(x*u,y+.06*abs(sin(t*10+i))*(u<.98),-.1+(z+.1)*u);o.rotation.y=u<.98?atan2(x,z):PI+atan2(-x,z+3)
   }
  });return {sound:'echo-quake',time:30}
 },
 'dafoe-house'(kit){
  const y=kit.ground(0,-1)
  // The famous one: furs, a gold chain and a feather, on the same bench as everybody else, with a groom and a fine horse kept waiting.
  kit.part(b=>{soul(b,3.8,y+.06,.25,0,{pose:'sit',tone:0x5a2470,hat:2,h:1.9});b.tube('g',0xe8dcc0,[[3.56,y+1.3,.2],[3.8,y+1.06,.46],[4.04,y+1.3,.2]],.07,8);b.tube('g',0xe8c050,[[3.64,y+1.24,.34],[3.8,y+.98,.47],[3.96,y+1.24,.34]],.03,6);b.tube('g',0xc8402c,[[3.9,y+1.55,.22],[4.15,y+2,.1],[4.4,y+2.05,-.02]],t=>.07*(1-t*.7),6);soul(b,-6.2,y,3.6,1.1,{pose:'stand',tone:0x6b4a34,hat:1})},{motes:.4})
  const steed=horse(kit,{x:-5,z:4,y,a:PI/2,colour:0xe6e0d2,speed:0});steed.go=0
  kit.part(b=>{b.box('g',0x8a2432,0,1.62,0,.76,.1,.9);for(const f of [-1,1]){b.box('g',0x8a2432,f*.38,1.05,0,.05,.62,.9);b.box('g',0xe8c050,f*.41,1.08,0,.02,.06,.9)}},{to:steed})
  kit.part(b=>{house(b,0,0,-4,9,7,5.4,{wall:0xefe8d6,roof:0x4f5a52,rise:2.8,holes:[[-3,1,1.1,1.5],[-3,3.7,1,1.3],[0,3.7,1,1.3],[3,3.7,1,1.3]],door:.2,chimney:3.4});
   // The waiting room, with the wall left off.
   b.box('g',0x8a6a48,3.4,.0,.6,4.4,.1,3.2);for(let i=0;i<4;i++){const x=1.8+i*1.0;b.box('g',WOOD,x,.5,.2,.5,.05,.5);b.box('g',WOOD,x,.5,-.03,.5,.7,.05);for(const f of [-1,1])for(const q of [0,.4])b.beam('g',WOOD,[x+f*.2,.1,.02+q],[x+f*.2,.5,.02+q],.04)}b.box('g',DARK,4.4,2.2,-.36,.8,.07,.3);for(const f of [0,.52])b.box('g',WOOD,4.4,2.27+f,-.34,.34,.05,.24);for(const f of [-1,1])b.beam('g',WOOD,[4.4+f*.14,2.3,-.28],[4.4+f*.14,2.82,-.28],.03);lathe(b,'g',0xd9e4e6,4.4,2.32,-.34,[[.11,0],[.1,.1],[.02,.235],[.1,.37],[.11,.47]],10);lathe(b,'lit',0xe6c27a,4.4,2.32,-.34,[[.085,0],[.01,.13]],8)
   b.beam('g',DARK,[-2.5,2.5,-.36],[-.9,2.5,-.36],.08);for(let i=0;i<6;i++){const q=-2.35+i*.26;b.beam('g',PALE,[q,2.5,-.33],[q,2.34,-.33],.02);lathe(b,'g',[0x5f7a48,0x7d8a4a,0x8a6a86][i%3],q,1.92,-.33,[[.11,0],[.09,.16],[.02,.42]],7)}},{y})
  kit.people([{as:'settler',x:2.8,z:.25,y:y+.06,a:.05,pose:'sit'},{as:'goodwife',x:4.8,z:.25,y:y+.06,a:-.1,pose:'sit'},{as:'elder',x:-.9,z:.9,y,a:.3}]);kit.lamp(3.3,y+2.8,.6,{size:2});return {quiet:.3}
 },
 'caviar-king'(kit){
  const y=max(.05,kit.ground(0,0))
  // The sturgeon it came out of hangs by the door, and a rider has brought the letter.
  kit.part(b=>{for(const x of [-6.4,-4.4])b.beam('g',DARK,[x,0,1.2],[x,3.9,1.2],.18);b.beam('g',DARK,[-6.6,3.8,1.2],[-4.2,3.8,1.2],.14);b.beam('g',PALE,[-5.4,3.8,1.2],[-5.4,3.4,1.2],.05);soul(b,3.4,0,2.4,-1.9,{pose:'point',tone:0x8a2432,hat:2});b.box('g',0xf4ecd8,2.74,1.24,2.22,.5,.34,.04);b.round('lit',0xc03020,2.74,1.33,2.25,.07,.14,.01,8)},{y})
  fish(kit,3,{x:-5.4,y:y+1.9,z:1.25}).rotation.x=-PI/2
  const steed=horse(kit,{x:5.2,z:2.6,y,a:PI/2,colour:0x4a3a30,speed:0});steed.go=0
  kit.part(b=>{house(b,0,0,-3.6,9,5.4,3,{wall:0xb8b09a,roof:0x6b6258,holes:[[-3,1,1,1],[3.2,1,1,1]],door:-.8});b.box('g',WOOD,0,.82,1,4,.09,1.3);for(const f of [-1,1])for(const q of [-1,1])b.beam('g',WOOD,[f*1.8,0,1+q*.5],[f*1.8,.84,1+q*.5],.1);for(let j=0;j<4;j++)for(let i=0;i<6-j;i++){const q=-1.4+i*.27+j*.13;lathe(b,'g',[0xa2683f,0x80543a][(i+j)%2],q,.91+j*.18,.8,[[.08,0],[.125,.05],[.12,.12],[.085,.16]],10);lathe(b,'g',CLOTH,q,1.065+j*.18,.8,[[.1,0],[.07,.03],[0,.04]],10)}b.box('g',CREAM,1,.92,1.1,.7,.05,.5);b.box('g',0x7a2438,1.5,.92,.8,.34,.1,.26);for(let i=0;i<4;i++)barrel(b,-4+i*.7,0,1.6,.9)
   // One of the reasons nobody ever forgot them.
   },{y});kit.letters('For the\nPrincess',.9,.42,{x:.2,y:y+1.35,z:1.3,ink:'#3b2410',ground:'#f7ecd2',font:'italic 500 {}px Lora,serif'});kit.people([{as:'merchant',x:.6,z:.1,y,a:.1},{as:'cook',x:-1.5,z:-.0,y,a:.2,pose:'tend'}]);kit.lamp(0,y+2.7,.4,{size:2});return {quiet:.4}
 }
}
