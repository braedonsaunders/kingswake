import {lathe,soul,crate,barrel,horse,house,logpile,tree,canoe,paddlers,WOOD,DARK,PALE,SOOT,STEEL,RED,CREAM,ROOF,GLASS,CLOTH} from './echoKit.js'
import {tug,gator} from './echoShips.js'
import {soft,bob,H,fish,turn} from './echoScenes.js'
const {sin,cos,PI,abs,min,max,floor,atan2}=Math

// The west end, where the lake runs out into narrows and arms, and where most
// people who come here for the first time have come from.
export const west={
 'brule'(kit){
  // Two canoes going west like any other day, and one passenger who cannot sit down.
  for(const i of [0,1]){const o=kit.empty();kit.part(b=>{canoe(b,{L:7.4,B:1.25,load:i?4:2,rise:.52});if(!i)soul(b,.02,.1,-.5,PI*.86,{pose:'point',tone:0x4a6a8a,h:1.68})},{to:o});paddlers(kit,o,i?[[.3,-2.1],[-.3,.2],[.3,2.4]]:[[.3,-2.3],[-.3,1.1],[.3,2.4]],{B:1.25,hat:0,colour:[0xb08a5c,0x9c7650,0x8a6f4c],speed:2.2});kit.lamp(0,1.1,-3,{to:o,size:1.4})
   kit.every(({s,t,rest})=>{const T=rest?s:s-1,u=min(1,max(0,T)/44),x=44-u*92+(i?10:0),z=(i?-9:-1)+4*sin(u*4+i);o.position.set(x,bob(t,i),z);o.rotation.y=PI/2+.12*sin(u*7+i)})}
  kit.swarm(160,70,5,40,{fall:-.1,size:1.2,wild:.3});return {sound:'echo-paddles',time:40}
 },
 'cosby-boats'(kit){
  const g=(x,z)=>max(.05,kit.ground(x,z)),pier=kit.part(b=>{b.box('g',WOOD,-4,.62,6,3,.14,15);for(let z=-1;z<14;z+=.42)b.box('g',DARK,-4,.75,z,3,.03,.05);for(let z=-1;z<13;z+=3)for(const f of [-1,1])b.beam('g',DARK,[-4+f*1.35,-1.6,z],[-4+f*1.35,1.3,z],.24)},{motes:.5})
  const boat=kit.empty();tug(kit,boat,{L:13,B:3.8,colour:0x39584a})
  // Everything they own, on one flat scow.
  const scow=kit.empty();kit.part(b=>{
   b.box('g',0x7d6242,0,-.2,0,4.6,.95,12);b.box('g',WOOD,0,.75,0,4.7,.09,12.1);for(const f of [-1,1]){for(let z=-5.6;z<=5.6;z+=1.87)b.beam('g',DARK,[f*2.2,.8,z],[f*2.2,1.6,z],.09);b.beam('g',PALE,[f*2.2,1.6,-5.7],[f*2.2,1.6,5.7],.08)}
   b.box('g',SOOT,-1.2,1.05,-1.2,1,.7,.8);b.tube('g',SOOT,[[-1.5,1.7,-1.4],[-1.5,3,-1.4]],.09,8);b.panel('lit',0xff8a34,-1.2,1.18,-.78,.5,.3)
   for(let i=0;i<5;i++)crate(b,1.2+.5*(i%2),.84+(i>>1)*.6,-2.6+.9*(i%2),.85,.2*i);barrel(b,-.2,.84,-3.4);barrel(b,.5,.84,-3.7);b.tube('g',CLOTH,[[-1.8,1.05,-3.6],[-.7,1.05,-3.4]],.24,8)
   // A cart, with its wheels chocked.
   b.box('g',0x9a6b42,0,1.5,3,1.7,.55,2.9);for(const f of [-1,1])for(const z of [2,4]){const m=b.at(f*1,0,z);for(let i=0;i<8;i++){const a=i*PI/4,c=a+PI/4;m.beam('g',DARK,[0,1.42+.56*sin(a),.56*cos(a)],[0,1.42+.56*sin(c),.56*cos(c)],.08);m.beam('g',WOOD,[0,1.42,0],[0,1.42+.56*sin(a),.56*cos(a)],.05)}}
   for(const [x,z,p,a,o] of [[-1.7,1.2,'stand',PI*.7,{hat:1}],[-1.1,1.7,'stand',PI*.8,{skirt:true,tone:0x7f3f42}],[-.4,1.1,'stand',PI,{h:1.1,tone:0x5d7250}],[.3,1.4,'wave',PI,{h:1.3,tone:0xb8893c}],[1.6,.4,'sit',PI,{skirt:true,tone:0x4f5f7a}],[1.4,5.2,'stand',PI,{hat:1,tone:0x6d5a44}]])soul(b,x,.84,z,a,{pose:p,...o})},{to:scow})
  horse(kit,{to:scow,x:-1.2,z:4.6,y:.84,a:.2,colour:0x9a7350}).go=0;kit.fire([['smoke',-1.5,3.1,-1.4,.35,.15]],{to:scow,kind:'smoke'});kit.lamp(-1.2,1.3,-.6,{to:scow,size:1.6});kit.lamp(1.8,2.2,-5.4,{to:scow,size:1.4})
  const line=kit.part(b=>b.tube('g',PALE,[[0,0,0],[0,-.35,3],[0,0,6]],.04,5),{motes:0})
  // Then they are only lanterns, going up into the trees.
  const walk=[...Array(9)].map((_,i)=>{const o=kit.empty();kit.part(b=>{soul(b,0,0,0,0,{hat:i%3===0?1:0,skirt:i%3===1,h:i%4===2?1.15:1.7,tone:[0x6d5a44,0x7f3f42,0x5d7250,0x4f5f7a][i%4],pose:i%3===0?'point':'stand'});if(i%2)b.tube('g',CLOTH,[[-.3,1.1,-.24],[.3,1.12,-.24]],.17,7)},{to:o,motes:.4});kit.lamp(.3,1,.4,{to:o,size:1.3});return o})
  kit.every(({s,t,rest})=>{const T=rest?99:s,u=soft((T-.5)/13),x=66*(1-u);boat.position.set(-19+x,bob(t),-1.5);boat.rotation.set(0,PI/2,.02*sin(t));scow.position.set(-2+x,bob(t,2)*.6,-1.5);scow.rotation.set(0,PI/2,.012*sin(t+1));line.position.set(-14.4+x,1.1,-1.5);line.rotation.y=PI/2;line.visible=T<15
   walk.forEach((o,i)=>{const q=(rest?(t*.05+i/9)%1:min(1,max(0,(T-15-i*1.5)/19)));o.visible=q>0&&q<1;const f=i%2?1:-1,a=q<.3?[-4+.4*f,1+q/.3*12]:[-4+f*.4+(q-.3)/.7*(f*7+5),13+(q-.3)/.7*24],e=.01,z2=a[1];o.position.set(a[0],max(a[1]<13.5?.78:0,g(a[0],z2))+.05*abs(sin(t*3+i)),z2);o.rotation.y=q<.3?0:atan2((f*7+5)/24,1)})})
  return {sound:'echo-gator',quiet:.6,time:38}
 },
 'amateewakea'(kit){
  // Trees up to their waists in a lake that was a valley last year.
  kit.part(b=>{for(let i=0;i<34;i++){const x=-34+68*H(i),z=-26+30*H(i,2);if(abs(z+3)<4.4)continue;const h=4+5*H(i,3),l=.6*(H(i,4)-.5);b.tube('g',0xb7ab98,[[x,-1.4,z],[x+l*.5,h*.5,z],[x+l,h,z+l]],k=>.2*(1-.8*k),7);for(let j=0;j<5;j++){const a=j*2.4+i,y=h*(.4+.11*j),r=1.5-.22*j;b.tube('g',0xa99c88,[[x+l*.5,y,z],[x+l*.5+r*sin(a),y+.25,z+r*cos(a)]],k=>.06*(1-.7*k),4)}}},{motes:.5})
  kit.part(b=>{b.box('g',0xb2aca0,-26,-1.2,-3,2.4,2.5,15);for(let i=0;i<5;i++)b.box('g',DARK,-26,1.2,-9+i*3,2.8,.24,.3);b.beam('g',WOOD,[-26,1.7,-10],[-26,1.7,4],.1)},{motes:.4});const spill=kit.sheet('flow',5,13,{x:-22.6,y:.5,z:-3,edge:1})
  const o=kit.empty();gator(kit,o,{name:'ALLIGATOR'});kit.lamp(0,2.6,-5,{to:o,size:2})
  // The boom: a necklace of logs, and a whole winter inside it.
  const boom=kit.empty();kit.part(b=>{for(let i=0;i<22;i++){const a=i/22*PI*2,c=(i+.86)/22*PI*2;b.tube('g',DARK,[[7*sin(a),.12,9+9*cos(a)],[7*sin(c),.12,9+9*cos(c)]],.24,7)}for(let i=0;i<74;i++){const r=.9*Math.sqrt(H(i,7)),a=H(i,8)*PI*2,x=6.2*r*sin(a),z=9+8*r*cos(a),q=(H(i,9)-.5)*1.1,L=2.4;b.tube('g',i%3?0xb08a5c:0x8b6a47,[[x-L*sin(q)*.4,.1,z-L*cos(q)],[x+L*sin(q)*.4,.1,z+L*cos(q)]],.2+.08*H(i,10),7)}},{to:boom,motes:.6})
  kit.every(({s,t,rest})=>{const u=rest?turn(t,90):min(1,s/40),x=-17+u*42;o.position.set(x,bob(t),-3);o.rotation.set(0,-PI/2,.015*sin(t));boom.position.set(x-8,.05+.04*sin(t),-3);boom.rotation.y=-PI/2;o.wheel&&(o.wheel.go=1)});return {sound:'echo-gator',time:38}
 },
 'west-bay-camps'(kit){
  const y=max(.05,kit.ground(0,-3)),g=(x,z)=>max(.03,kit.ground(x,z))
  kit.part(b=>{house(b,0,0,-6,17,7.5,3.3,{log:true,wall:0xb08a5c,roof:0x5f6a52,porch:3.2,rise:3.2,holes:[[-6.4,1,1.2,1.2],[-3.6,1,1.2,1.2],[3.6,1,1.2,1.2],[6.4,1,1.2,1.2]],door:0,chimney:5});for(const f of [-1,1])house(b,f*15,0,-8,5,4.4,2.5,{log:true,wall:0xb08a5c,roof:0x5f6a52,holes:[[1.2,.9,.8,.8]],door:-.8})
   // What they caught, on a rail between two posts.
   for(const x of [-8.6,-3.6])b.beam('g',DARK,[x,-.2,2.6],[x,2.7,2.6],.14);b.beam('g',DARK,[-8.8,2.6,2.6],[-3.4,2.6,2.6],.12);b.box('g',WOOD,7,.42,2,2.2,.08,.5);for(const f of [-1,1])b.box('g',DARK,7+f*.9,0,2,.09,.42,.45)
   // The camera, and the man under the cloth.
   for(let i=0;i<3;i++)b.beam('g',WOOD,[1.2,1.35,6.2],[1.2+.5*sin(i*2.1),0,6.2+.5*cos(i*2.1)],.045);b.box('g',DARK,1.2,1.3,6.2,.42,.42,.5);b.tube('g',0xd9b36a,[[1.2,1.52,5.96],[1.2,1.52,5.78]],.1,10);soul(b,1.2,0,6.95,PI,{lean:.45,tone:SOOT})},{y})
  for(let i=0;i<5;i++){const o=fish(kit,1.05+.32*H(i,3),{kind:'muskie',x:-8+i*.98,y:y+1.95,z:2.6});o.rotation.set(PI/2,0,0)}
  const men=kit.part(b=>{[[-1.4,'stand'],[-.4,'cheer'],[.7,'stand'],[1.7,'stand'],[2.7,'wave']].forEach(([x,p],i)=>soul(b,x,0,1.4,0,{pose:p,hat:1,tone:[0x5a6a4a,0xb98a4c,0x6b4a3a,0x41566b,0x8a4438][i],skirt:i===2}))},{y});const big=fish(kit,1.9,{kind:'muskie',x:.2,y:y+1.15,z:1.85});big.rotation.set(0,PI/2,0)
  for(const [x,z,a] of [[8,7,.5],[10,7.4,.62],[12,8,.7]]){const o=kit.empty(x,g(x,z)+.1,z,a);kit.part(b=>canoe(b,{L:4.8,B:.95,rise:.4,colour:[0x4f7a58,0xa8452f,0x55708a][(x/2|0)%3]}),{to:o,motes:.5})}
  for(const x of [-6,6])kit.lamp(x,y+2.6,-1.6,{size:1.8});kit.fire([['smoke',5,y+7.2,-6.2,.5,.1]],{kind:'smoke'})
  // And, every so often, the flash.
  const flash=kit.lamp(1.9,y+2.1,6,{hex:0xf4fbff,size:9,power:3});kit.every(({s,rest})=>{const w=(s+2)%8.5;flash.power=w<.05?0:w<.62?(1-(w-.05)/.57)**2:0;men.position.y=y});return {sound:'echo-camera',quiet:.5}
 },
 'hay-narrows-post'(kit){
  // Nobody knows what stood here, so the lake is guessing.
  const y=max(.3,kit.ground(0,kit.e.off-6)),z0=0,floor_=kit.part(b=>{b.box('g',0xbdb7aa,0,.9,z0-2,13,.35,9);for(const x of [-6,0,6])for(const z of [-6,2])b.beam('g',DARK,[x,-1.8,z0+z],[x,.95,z0+z],.4);b.tube('g',0x8a5a40,[[8.4,-.6,z0+3],[8.4,1.9,z0+3]],.11,10);lathe(b,'g',0x8a5a40,8.4,1.9,z0+3,[[.17,0],[.19,.1],[.1,.2],[0,.24]],12);b.tube('g',PALE,[[8.4,1.6,z0+3],[10,.9,z0+4.2],[11.6,.7,z0+5]],.035,5)},{motes:.8})
  const guess=[
   b=>house(b,0,1.25,z0-2,8,5.6,2.7,{log:true,wall:0xb08a5c,roof:0x6a7a62,porch:2,holes:[[-2.6,.9,1,1],[2.6,.9,1,1]],door:0,chimney:2.8}),
   b=>{house(b,0,1.25,z0-2.4,12,7,5.4,{wall:0xd9cfb4,roof:0x8a4438,porch:2.6,holes:[[-4.4,1,1,1.3],[-2.2,1,1,1.3],[2.2,1,1,1.3],[4.4,1,1,1.3],[-4.4,3.6,1,1.1],[-1.5,3.6,1,1.1],[1.5,3.6,1,1.1],[4.4,3.6,1,1.1]],door:0,chimney:4});b.box('g',CREAM,0,4.5,z0+3.6,4.4,.8,.12)},
   b=>{house(b,0,1.25,z0-2,10,7,3.2,{gable:'z',wall:0x9fae9c,roof:0x59636a,rise:3.4,holes:[[-3.4,1.4,1,.9],[3.4,1.4,1,.9]],door:undefined});b.box('g',DARK,0,1.25,z0+1.6,3.4,2.7,.1);canoe(b.at(0,1.7,z0+3.4,PI/2),{L:5.2,B:1,rise:.4})}
  ].map(draw=>{const a=kit.apart();a.part(draw);return a})
  const boat=kit.empty(12.4,0,z0+5.6,.5);kit.part(b=>canoe(b,{L:5,B:1.1,rise:.3,colour:0x4f7a58}),{to:boat});kit.lamp(0,3.2,z0+3.4,{size:2.2});kit.lamp(8.4,2.4,z0+3,{size:1.6})
  kit.every(({s,t,k})=>{const w=9,n=floor(s/w)%3,q=(s%w)/w;guess.forEach((a,i)=>{const on=i===n?soft(q/.22)*(1-soft((q-.8)/.2)):0;a.k.value=k*on});boat.position.y=bob(t,3)});return {sound:'echo-wind',quiet:.6,time:36}
 }
}
