// Invented. Abandoned three-level copper prospect mine driven into the granite bluff south of West Bay.
export default {
 id:'westbay',
 name:'Copper Vein Mine',
 kind:'Old mine',
 x:-21680,y:5.063,z:3380,
 text:'An abandoned three-level copper working south of West Bay. Timbered drifts, iron rails, a flooded sump, and lanterns moving in the deep stope.',
 bounds:[-30,-25,-6,28,12,124],

 mouths:[
  {
   id:'main',kind:'arch',
   x:0,y:0,z:3.0,dir:[0,1],
   w:2.3,d:3.5,floor:[-.2,-3.1],h:3.3,brow:1.9,seed:11,timber:true
  }
 ],

 passages:[
  // Entry timbered adit decline from hillside mouth down to Level 1 haulage.
  {r:2.3,h:3.3,shape:'mine',timber:true,path:[[0,-3.1,5.8],[0,-5.0,15]]},
  // Level 1 main haulage drift.
  {r:2.4,h:3.6,shape:'mine',timber:true,path:[[0,-5.0,15],[0,-5.0,46]]},
  // Level 1 powder magazine branch (west).
  {r:2.1,h:3.3,shape:'mine',timber:true,path:[[0,-5.0,26],[-11,-5.0,28]]},
  // Level 1 winch head landing (west).
  {r:2.3,h:3.6,shape:'mine',timber:true,path:[[0,-5.0,46],[-8.5,-5.0,46]]},
  // Stealth ladderway branch (Level 1 -> Level 2).
  {r:1.7,h:3.1,shape:'mine',timber:true,path:[[0,-5.0,39],[-5.2,-5.0,39]]},
  {r:1.7,h:3.1,shape:'mine',timber:true,path:[[-5.2,-11.5,39],[-5.2,-11.5,46],[-8.5,-11.5,46]]},
  // Sweeping steel-rail incline from Level 1 down to Level 2 Sorting Yard.
  {r:2.5,h:3.7,shape:'mine',timber:true,path:[[0,-5.0,34],[9,-7.2,46],[16,-9.8,58],[16,-11.5,68],[10,-11.5,72]]},
  // Level 2 cross-cut linking Sorting Yard, Pump Chamber, and Winch Mid Landing.
  {r:2.3,h:3.5,shape:'mine',timber:true,path:[[10,-11.5,72],[2,-11.5,64],[-3,-11.5,58],[-6.5,-11.5,51],[-8.5,-11.5,46]]},
  // Level 2 Flooded Sump Gallery (branches west off the Level 2 landing south of the hoist shaft: dive or drain with pump).
  {r:2.2,h:3.2,shape:'mine',timber:true,path:[[-6.5,-11.5,51],[-13,-11.5,51],[-18,-11.5,50]]},
  {r:2.2,h:2.45,shape:'mine',timber:true,path:[[-18,-11.5,50],[-18,-13.7,55],[-18,-13.7,66],[-18,-11.5,72]]},
  {r:2.1,h:3.3,shape:'mine',timber:true,path:[[-18,-11.5,72],[-14,-13.5,83],[-6,-15.0,91]]},
  // Level 2 Collapsed Ore Seam shortcut (sealed by blastable rock wall) down to Stope Overlook.
  {r:2.3,h:3.5,shape:'mine',timber:true,path:[[10,-11.5,72],[3,-11.5,81],[0.5,-15.0,88.6],[0,-15.0,91]]},
  // Stope Overlook gallery & east timbered descent ramp down to Level 3 stope floor.
  {r:2.6,h:4.2,shape:'mine',timber:true,path:[[-6,-15.0,91],[4,-15.0,91]]},
  {r:2.4,h:3.8,shape:'mine',timber:true,path:[[4,-15.0,91],[12,-15.0,88],[17.5,-17.8,94],[17.5,-20.5,104],[11,-20.5,106]]},
  // Level 3 Winch Bottom Drift leading from hoist shaft straight into the west stope.
  {r:2.3,h:3.6,shape:'mine',timber:true,path:[[-10,-20.5,47.5],[-10,-20.5,76],[-10,-20.5,96],[-6,-20.5,102]]}
 ],

 rooms:[
  // Level 1 Powder Magazine.
  {x:-12,y:-5.0,z:28,rx:4.5,rz:4.2,h:4.0,shape:'stope',rough:.45,wet:.2},
  // Level 2 Sorting Yard (rail terminus).
  {x:10,y:-11.5,z:72,rx:6.5,rz:6.0,h:5.2,shape:'stope',rough:.45,wet:.3},
  // Level 2 Pump Chamber.
  {x:-3,y:-11.5,z:58,rx:5.2,rz:4.8,h:4.8,shape:'stope',rough:.45,wet:.75},
  // Level 3 Great Bottom Stope (33 m x 27 m x 13.5 m high).
  {x:0,y:-20.5,z:103,rx:16.5,rz:13.5,h:13.5,shape:'stope',rough:.65,wet:.45}
 ],

 shafts:[
  // Timbered 3-level vertical winch hoist shaft.
  {id:'hoist',x:-10,z:46,y0:-20.5,y1:-1.2,r:1.7,square:true},
  // Narrow timbered ladderway shaft (Level 1 to Level 2 stealth bypass).
  {id:'manway',x:-5.2,z:39,y0:-11.5,y1:-1.8,r:1.4,square:true}
 ],

 pillars:[
  // Ore pillars inside the Great Bottom Stope for cover during combat.
  {x:-6.5,y:-20.8,z:107,r:1.35,top:-7.5},
  {x:6.5,y:-20.8,z:100,r:1.4,top:-7.5},
  {x:-1.5,y:-20.8,z:110.5,r:1.25,top:-7.8}
 ],

 levels:[
  // Solid cantilevered rock shelf for the Stope Overlook at y = -15.0.
  {x:-1,y:-15.0,z:91,w:12,d:4.6,kind:'ledge',thick:1.5}
 ],

 pools:[
  // Flooded Sump Gallery: dive under submerged roof or drain dry with the brass sump pump.
  {id:'flooded',x:-18,y:-10.8,z:61,rx:3.8,rz:13,deep:-14.2,clear:false,drain:'sump',drainedY:null}
 ],

 rails:[
  {
   id:'main',
   path:[[0,-5.0,19],[0,-5.0,34],[9,-7.2,46],[16,-9.8,58],[16,-11.5,68],[10,-11.5,72]],
   cart:{at:2.0,seats:2,brake:true}
  }
 ],

 lifts:[
  {id:'winch',x:-10,z:46,y0:-20.5,stops:[-11.5],y1:-5.0,start:-5.0,w:3.4,d:3.4}
 ],

 ladders:[
  {id:'manway',kind:'ladder',at:[-5.2,-11.5,38.1],top:[-3.8,-5.0,39.0],yaw:0}
 ],

 pumps:[
  {id:'sump',at:[-5.2,-11.5,59.5],drains:'flooded',label:'Work the brass sump pump'}
 ],

 doors:[
  {id:'seam',kind:'blast',at:[3,-11.5,81],w:4.8,h:3.6,thick:1.0,dir:[0,1],need:'powder',label:'Set powder charge on collapsed seam'}
 ],

 lamps:[
  // Takeable spare storm lantern right inside the adit mouth.
  {id:'wick',kind:'lantern',at:[1.6,-3.8,9.5],lit:true,take:true},
  // Level 1 haulage & magazine lanterns.
  {id:'l1_head',kind:'lantern',at:[-1.8,-3.2,20],lit:true},
  {id:'l1_mag',kind:'lantern',at:[-9.2,-3.2,26.0],lit:true},
  {id:'l1_winch',kind:'lantern',at:[-7.2,-3.2,44.5],lit:true},
  // Unlit lamp along rail incline so players can light their way.
  {id:'l1_rail',kind:'lantern',at:[10.5,-5.8,47],lit:false},
  // Level 2 sorting yard campfire & pump lantern.
  {id:'l2_fire',kind:'camp',at:[11.5,-11.5,74.5],lit:true},
  {id:'l2_pump',kind:'lantern',at:[-2.5,-9.8,56.5],lit:true},
  {id:'l2_seam',kind:'lantern',at:[6.5,-9.8,77.2],lit:false},
  // Level 3 Great Stope campfire, overlook lantern, and stope wall sconces.
  {id:'l3_fire',kind:'camp',at:[0,-20.5,103],lit:true},
  {id:'l3_over',kind:'lantern',at:[-1,-13.2,90.5],lit:true},
  {id:'l3_west',kind:'lantern',at:[-8.2,-18.8,95],lit:true},
  {id:'l3_box',kind:'lantern',at:[2.2,-19.0,113],lit:true},
  // Damp timber foxfire along old galleries.
  {id:'fox1',kind:'foxfire',at:[-1.9,-3.8,33],r:1.3},
  {id:'fox2',kind:'foxfire',at:[-16.2,-10.6,51],r:1.4},
  {id:'fox3',kind:'foxfire',at:[-16.2,-10.8,71],r:1.4},
  {id:'fox4',kind:'foxfire',at:[-8.2,-19.0,68],r:1.5},
  // Gleaming copper-quartz veins in the deep stope.
  {id:'ore1',kind:'crystal',at:[-14,-18.2,102],color:0x4ce0a8,r:1.7},
  {id:'ore2',kind:'crystal',at:[14,-18.0,104],color:0x58d49c,r:1.8},
  {id:'ore3',kind:'crystal',at:[1,-18.4,115.2],color:0x4ce0a8,r:1.6}
 ],

 things:[
  {
   id:'powder_tin',kind:'crate',at:[-12.6,-5.0,28.5],
   label:'Take blasting powder',
   text:'Two dry horn-stoppered charges of black powder from the old magazine shelf. Enough to clear a collapsed drift.',
   give:{powder:2},once:'cycle'
  },
  {
   id:'foreman_book',kind:'ledger',at:[-10.2,-5.0,26.2],
   label:'Read the foreman’s tally',
   text:'1884: Struck heavy chalcopyrite on the third level, then the lake broke into the west sump. Pulled the rails out in November and chained the hoist. Later hand in pencil: Bramwell’s lot moved their strongbox into the bottom stope.',
   give:{gold:3},once:'player'
  },
  {
   id:'strongbox',kind:'chest',at:[0,-20.5,113.5],
   label:'Open the paymaster’s strongbox',
   text:'Bramwell’s ironbound strongbox: stacked trade crowns, raw copper ore, and dry powder kegs stowed against the quartz vein.',
   give:{gold:45,ore:8,powder:4,shot:8},once:'cycle'
  }
 ],

 people:[
  {
   id:'watch1',role:'bandit',kind:'bandit',name:'Drift Watch',
   at:[0,-5.0,32],patrol:[[0,-5.0,22],[0,-5.0,42]],
   lamp:true,hp:58,
   lines:{idle:['Draft from the lake again.','Quiet up on the drift.'],alert:['Who goes there! Lantern in the drift!']}
  },
  {
   id:'sorter',role:'bandit',kind:'bandit',name:'Yard Lantern',
   at:[9,-11.5,72],patrol:[[11,-11.5,68],[6,-11.5,76]],
   lamp:true,hp:62,
   lines:{idle:['Rails need grease.'],alert:['Intruder in the sorting yard!']}
  },
  {
   id:'pumper',role:'bandit',kind:'archer',name:'Sump Watch',
   at:[-3,-11.5,58],patrol:[[-3,-11.5,56],[2,-11.5,63]],
   lamp:true,hp:56,
   lines:{idle:['Water is rising in the west sump.'],alert:['Someone is by the pump! Sound off!']}
  },
  {
   id:'rampguard',role:'bandit',kind:'bandit',name:'Shaft Cutthroat',
   at:[-9,-20.5,90],patrol:[[-10,-20.5,82],[-6,-20.5,100]],
   lamp:true,hp:68,
   lines:{idle:['Keep clear of the cage.'],alert:['Company coming off the hoist drift!']}
  },
  {
   id:'hearth',role:'bandit',kind:'duelist',name:'Stope Guard',
   at:[5,-20.5,104],patrol:[[6,-20.5,106],[2,-20.5,100]],
   lamp:false,hp:72,
   lines:{idle:['Warm by the embers.'],alert:['Up from the fire! Get them!']}
  },
  {
   id:'captain',role:'captain',kind:'mauler',heavy:'hammer',name:'Bramwell the Hammer',
   at:[0,-20.5,108],patrol:[[0,-20.5,108],[-4,-20.5,105],[3,-20.5,106]],
   lamp:false,hp:196,
   lines:{idle:['Nobody hauls ore out of here without my say.'],alert:['You picked the wrong pit to crawl into!']}
  }
 ],

 beasts:[
  {kind:'bats',at:[0,2.2,-1.5],dusk:true,n:14}
 ],

 texts:[
  {
   id:'post',kind:'sign',at:[-2.9,0,-2.8],yaw:2.85,
   title:'Copper Vein Mine',
   text:'Copper Vein Prospect, closed 1884. Mind the flooded sump on the second level and keep clear of the hoist shaft. Lantern smoke has been seen here of late.'
  }
 ],

 approach:{
  path:[[0,-26],[0,-14],[0,-5],[0,-.5]],
  stones:[[-1.2,-20],[1.1,-16],[-1.0,-12],[1.2,-8],[-.9,-4.5],[1.0,-1.5]],
  mist:true,
  echo:{size:.68,wet:.45}
 }
}
