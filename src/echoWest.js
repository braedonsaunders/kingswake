import {soul,house,canoe,WOOD,DARK,PALE} from './echoKit.js'
import {H,fish} from './echoScenes.js'
const {PI,max,floor}=Math
export const west={
 'west-bay-camps'(kit){
  const y=max(.05,kit.ground(0,-3)),g=(x,z)=>max(.03,kit.ground(x,z))
  kit.part(b=>{house(b,0,0,-6,17,7.5,3.3,{log:true,wall:0xb08a5c,roof:0x5f6a52,porch:3.2,rise:3.2,holes:[[-6.4,1,1.2,1.2],[-3.6,1,1.2,1.2],[3.6,1,1.2,1.2],[6.4,1,1.2,1.2]],door:0,chimney:5});for(const f of [-1,1])house(b,f*15,0,-8,5,4.4,2.5,{log:true,wall:0xb08a5c,roof:0x5f6a52,holes:[[1.2,.9,.8,.8]],door:-.8})
   // What they caught, on a rail between two posts.
   for(const x of [-8.6,-3.6])b.beam('g',DARK,[x,-.2,2.6],[x,2.7,2.6],.14);b.beam('g',DARK,[-8.8,2.6,2.6],[-3.4,2.6,2.6],.12);b.box('g',WOOD,7,.42,2,2.2,.08,.5);for(const f of [-1,1])b.box('g',DARK,7+f*.9,0,2,.09,.42,.45)
   // A wall of framed catches in the open end of the house.
   b.box('g',DARK,5.1,.05,.12,5.7,3.25,.19)
   for(let i=0;i<12;i++){
    const x=3.15+i%4*1.31,h=.41+floor(i/4)*.91
    b.box('g',PALE,x,h,.26,1.18,.82,.1)
    b.box('g',i%2?0x416664:0x794732,x,h+.055,.32,1.07,.71,.05)
    b.round('g',0xd6af76,x,h+.41,.36,.1,.23,.04,8)
    b.box('g',i%3?0x864939:0x244e55,x,h+.13,.36,.44,.28,.05)
    b.round('g',0xc7b77d,x,h+.26,.43,.38,.15,.05,7)
    b.face('g',0xc7b77d,[x+.26,h+.33,.46],[x+.49,h+.49,.46],[x+.49,h+.17,.46],[x+.26,h+.32,.46])
   }
   soul(b,3.6,0,3.9,PI,{pose:'point',tone:0x664131,hat:2})
  },{y})
  for(let i=0;i<5;i++){const o=fish(kit,1.05+.32*H(i,3),{kind:'muskie',x:-8+i*.98,y:y+1.95,z:2.6});o.rotation.set(PI/2,0,0)}
  kit.part(b=>{[[-1.4,'stand'],[-.4,'cheer'],[.7,'stand'],[1.7,'stand'],[2.7,'wave']].forEach(([x,p],i)=>soul(b,x,0,1.4,0,{pose:p,hat:1,tone:[0x5a6a4a,0xb98a4c,0x6b4a3a,0x41566b,0x8a4438][i],skirt:i===2}))},{y});const big=fish(kit,1.9,{kind:'muskie',x:.2,y:y+1.15,z:1.85});big.rotation.set(0,PI/2,0)
  for(const [x,z,a] of [[8,7,.5],[10,7.4,.62],[12,8,.7]]){const o=kit.empty(x,g(x,z)+.1,z,a);kit.part(b=>canoe(b,{L:4.8,B:.95,rise:.4,colour:[0x4f7a58,0xa8452f,0x55708a][(x/2|0)%3]}),{to:o,motes:.5})}
  for(const x of [-6,6])kit.lamp(x,y+2.6,-1.6,{size:1.8});kit.fire([['smoke',5,y+7.2,-6.2,.5,.1]])
  return {sound:'echo-wind',quiet:.45}
 },
}
