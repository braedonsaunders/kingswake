// Invented. The haulage track runs in a straight line from the Split Pines'
// yard to a second portal in the woods. Two stopes open off that decline.
const dx=Math.sin(1.3225),dz=-Math.cos(1.3225)
const at=(s,y,u=0)=>[dx*s-dz*u,y,dz*s+dx*u]
function mouth(id,s,sign,lip){
 const [x,y,z]=at(s,0)
 return {id,kind:'arch',x,y,z,dir:[sign*dx,sign*dz],w:1.95,d:3.5,floor:[lip,-3.3],h:3.3,brow:1.9,seed:s*2,timber:true}
}
function room(s,u){
 const [x,y,z]=at(s,-3.8,u)
 return {x,y,z,rx:4.3,rz:4.1,h:3,shape:'stope',rough:.42,wet:.23}
}
const drift=path=>({r:2,h:2.85,shape:'mine',timber:true,path})
export default {
 id:'secondShaft',name:'The Second Shaft',kind:'Old mine',x:-29022,y:4.25,z:2469,
 text:'The Split Pines hide their winter stores below the cart track. Follow the rails to the yard or take the back way out into the trees.',
 bounds:[8,-10,-25,52,6,25],
 mouths:[mouth('yard',14.5,1,-.13),mouth('woods',41.5,-1,-.43)],
 passages:[
  drift([at(17.6,-3.3),at(19,-3.8),at(37,-3.8),at(38.4,-3.3)]),
  drift([at(24,-3.8),at(25,-3.8,9)]),
  drift([at(31,-3.8),at(31,-3.8,-8)])
 ],
 rooms:[room(25,9),room(31,-8)],
 lamps:[
  {id:'yard',kind:'lantern',at:at(19,-3.79,-1.37),lit:true,take:true},
  {id:'stores',kind:'lantern',at:at(26.55,-3.8,6),lit:true},
  {id:'pay',kind:'lantern',at:at(29.35,-3.8,-6),lit:true},
  {id:'woods',kind:'lantern',at:at(37,-3.79,1.37),lit:true}
 ],
 things:[
  {id:'rations',kind:'chest',at:at(25,-3.8,10),yaw:Math.atan2(dz,-dx),label:'Open the biscuit chest',text:'Ship’s biscuit, lamp oil and two rather oily bandages.',give:{food:8,oil:1,dressing:2},once:'player'},
  {id:'pay',kind:'chest',at:at(31,-3.8,-9),yaw:Math.atan2(-dz,dx),label:'Lift the false bottom',text:'The pay for six crews. All six signed with the same thumb.',give:{gold:36,ore:5,ammo:3},once:'cycle'}
 ]
}
