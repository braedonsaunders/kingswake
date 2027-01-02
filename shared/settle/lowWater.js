// Face the lake. Keep the undercroft open to swimmers and the landing
// on each side clear of the travelling balance.
export default [{
 id:'low-water',name:'Low Water',size:'camp',kind:'Shoalwalkers’ house',race:'gral',on:'island',fixed:true,
 previous:{x:13118,z:4589,y:1.3815090720786836,yaw:-2.269},
 x:-21484,z:1213,yaw:.96,r:44,view:540,detail:205,
 text:'A net mender’s bench on the shore. Two weighing floors ride on a salvaged axle above the slip.',
 paths:[[0,3,0,9,1.2],[-8,5,0,8,.95],[0,8,8,5,.95],[-4,12,0,8,.85],[4,12,0,8,.85]],
 open:[{x:0,z:0,w:34,d:20},{x0:0,z0:4,x1:0,z1:34,r:7}],
 buildings:[
  {id:'loft',type:'netshed',name:'The weighing house',x:0,z:0,a:0,seed:463,open:true,yard:false},
  {id:'sleep',type:'bunkhouse',name:'Off the books',x:-11,z:-2,a:.29,seed:121,open:true,yard:false},
  {id:'dry',type:'boathouse',name:'The dry locker',x:11,z:-2,a:-.29,seed:257,open:true,yard:false}
 ],
 props:[
  {id:'west',type:'jetty',x:-4,z:10,to:[-4,34],w:2.85},
  {id:'east',type:'jetty',x:4,z:10,to:[4,34],w:2.85},
  {id:'bench',type:'bench',x:2,z:6,a:-1.57},
  {id:'seine',type:'nets',x:-7,z:9,a:1.57},
  {id:'corks',type:'barrels',x:6,z:8},
  {id:'gig',type:'rowboat',x:7,z:30,a:.04},
  {id:'light',type:'lantern',x:2,z:4}
 ],
 beacons:[{x:0,y:5.5,z:3,colour:0xffaf27,size:2.6,night:true,far:true}],
 people:[],finds:[],beasts:[],
 doings:[{id:'bench',do:'sit',x:2,z:6,a:-1.57,label:'Rest by the weighing floor',lines:['The bench rises a finger’s breadth. Someone has sat down at the other end.']}]
}]
