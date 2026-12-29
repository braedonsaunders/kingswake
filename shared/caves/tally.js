// Invented. See docs/land.md, Thibeault Hill, for the kyanite in the gneiss.
export default {
 id:'tally',name:'Tally Lake',kind:'Cave',x:29284,y:99.69,z:-12058,
 text:'A line of white stones goes down into the hill. Somebody has numbered them in blue.',
 bounds:[-16,-19,-40,18,6,5],
 mouths:[
  {id:'main',kind:'arch',x:0,y:0,z:-2.7,dir:[0,-1],w:2.35,d:3.2,floor:[0,-3.5],h:2.85,brow:2.1,seed:17}
 ],
 passages:[
  {r:2.35,h:3.3,shape:'natural',rough:1.05,path:[[0,-1.75,-2.7],[0,-3.5,-5.9],[0,-6.2,-10.8],[1.9,-9.6,-17.8],[5.0,-12.2,-24.2]]}
 ],
 rooms:[
  {x:5.5,y:-12.2,z:-29.8,rx:7.4,rz:7.8,h:8.5,shape:'dome',rough:1.1,wet:.65},
  // Slight natural hollow on the north-east side of the chamber holding clear black water.
  {x:7.2,y:-12.85,z:-31.6,rx:4.6,rz:4.4,h:4.5,shape:'dome',rough:.7,wet:.9}
 ],
 pillars:[
  {x:3.3,y:-13.2,z:-29.8,r:1.15,top:-3.2}
 ],
 pools:[
  {id:'seep',x:6.5,y:-12.28,z:-30.8,rx:8.5,rz:8.5,deep:-13.5,clear:true}
 ],
 lamps:[
  {id:'wick',kind:'lantern',at:[1.85,-5.75,-10.2],lit:true,take:true,mount:'cairn'},
  {id:'bend',kind:'lantern',at:[0.25,-9.3,-17.5],lit:true,mount:'cairn'},
  {id:'hall',kind:'lantern',at:[4.6,-12.05,-25.6],lit:true,mount:'cairn'},
  {id:'ky1',kind:'crystal',at:[12.2,-9.8,-29.2],wall:[-1,0,0],color:0x2b6cb8,r:1.1},
  {id:'ky2',kind:'crystal',at:[3.6,-9.6,-37.1],wall:[0,0,1],color:0x3278c8,r:1.05},
  {id:'ky3',kind:'crystal',at:[-1.85,-7.6,-14.4],wall:[1,.15,0],color:0x2a66b0,r:.85}
 ],
 things:[
  {id:'tin',kind:'chest',at:[6.8,-12.18,-25.8],label:'Open the surveyor’s tin',
   text:'A rusted biscuit tin weighted with a chunk of blue kyanite. Inside is a folded slip: “No. 14: water runs north under the ridge. Bring a skiff.”',
   give:{gold:6},once:'player'}
 ],
 texts:[
  {id:'post',kind:'sign',at:[-3.2,0,3.2],yaw:.32,title:'Tally Lake',
   text:'A cedar stake driven between two boulders. Blue paint on the flat face: “1. KEEP TO THE STONES.”'}
 ],
 approach:{
  path:[[0,12],[0,6],[0,.5]],
  stones:[[.9,9.8],[-.75,7.8],[.85,5.7],[-.65,3.5],[.75,1.5]],
  mist:true,
  echo:{size:.45,wet:.45}
 }
}
