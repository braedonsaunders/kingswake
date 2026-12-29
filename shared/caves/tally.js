// Invented. See docs/land.md, Thibeault Hill, for the kyanite in the gneiss.
export default {
 id:'tally',name:'Tally Lake',kind:'Cave',x:29284,y:99.69,z:-12058,
 text:'A line of white stones goes down into the hill. Somebody has numbered them in blue.',
 bounds:[-27,-32,-146,38,17,6],
 mouths:[
  {id:'main',kind:'arch',x:0,y:0,z:-2.7,dir:[0,-1],w:2.35,d:3.2,floor:[0,-3.5],h:2.85,brow:2.1,seed:17},
  {id:'upper',kind:'arch',x:-16,y:12.42,z:-138.8,dir:[0,1],w:2.2,d:3.0,floor:[12.42,8.8],h:2.85,brow:2.0,seed:43}
 ],
 passages:[
  // Narrow winding descent from the lower hillside mouth down to the great hall shore.
  {r:2.35,h:3.6,shape:'natural',rough:1.0,path:[
   [0,-3.5,-5.9],[0,-6.4,-11.2],[2.4,-10.2,-17.8],
   [5.4,-14.6,-24.6],[4.0,-19.6,-31.8],[2.0,-24.68,-39.0],[2.0,-24.68,-44.2]
  ]},
  // Tall dramatic threshold arch after the descent levels out at the cathedral shore.
  {r:3.8,h:8.8,shape:'natural',rough:1.05,path:[[2.0,-24.68,-42.5],[2.0,-24.68,-45.5]]},
  // High cliff fissure pouring the underground waterfall out of the east wall.
  {r:2.2,h:3.8,shape:'natural',rough:1.1,path:[[17.6,-8.8,-92.0],[23.8,-7.6,-92.0]]},
  // Hidden dry rock way passing behind the waterfall curtain into the secret grotto.
  {r:2.2,h:3.6,shape:'natural',rough:1.0,path:[[17.2,-24.68,-85.8],[20.6,-24.55,-89.0],[21.5,-24.45,-92.0],[26.2,-24.35,-92.0]]},
  // Stepped northwest shore terrace carved cleanly from far beach to rope ladder foot.
  {r:2.8,h:5.8,shape:'natural',rough:1.0,path:[[-2.5,-24.68,-109.5],[-10.5,-24.68,-109.5],[-12.4,-22.4,-105.2],[-12.2,-20.2,-101.2],[-12.2,-20.2,-99.2]]},
  // Second-level cliff balcony gallery carved along the west wall overlooking the entire 74 m hall.
  {r:3.6,h:5.6,shape:'natural',rough:1.05,path:[[-16.2,-12.4,-100.0],[-16.0,-12.4,-91.5],[-15.6,-12.4,-83.0],[-15.0,-12.4,-75.0]]},
  // Upper rising fissure leaving the balcony level before climbing to the high ridge exit mouth.
  {r:2.35,h:3.6,shape:'natural',rough:1.0,path:[
   [-16.2,-12.4,-99.5],[-19.2,-12.4,-103.5],[-21.2,-8.4,-110.5],[-20.6,-3.4,-118.5],
   [-18.4,1.6,-126.0],[-16.0,5.6,-132.5],[-16.0,8.8,-135.8]
  ]}
 ],
 rooms:[
  // Dry near pebble cove where the skiff is moored.
  {x:2.0,y:-24.68,z:-44.2,rx:7.2,rz:4.8,h:12.5,shape:'vault',rough:1.0},
  // Great cathedral hall: ~68 m long (z -44..-112), ~34 m wide, 30.2 m high (26.2 m above lake).
  {x:3.5,y:-28.8,z:-58.0,rx:14.5,rz:16.5,h:27.6,shape:'vault',rough:1.15},
  {x:4.0,y:-29.2,z:-76.5,rx:17.5,rz:20.5,h:30.2,shape:'dome',rough:1.1},
  {x:4.5,y:-28.8,z:-96.0,rx:16.5,rz:17.5,h:28.8,shape:'vault',rough:1.15},
  // Dry far north pebble beach at the foot of the cliff ledges.
  {x:-2.5,y:-24.68,z:-109.5,rx:7.2,rz:5.0,h:11.5,shape:'dome',rough:1.0},
  // Secret dry grotto tucked behind the east waterfall.
  {x:27.5,y:-24.35,z:-92.0,rx:5.8,rz:5.2,h:7.2,shape:'dome',rough:1.05}
 ],
 shafts:[
  // High oculus piercing Thibeault Hill: daylight beam shifts by hour, stars visible at night.
  {id:'oculus',x:3.5,z:-72.0,r:4.0,y0:-5.0,y1:5.55,sky:true},
  // Open cliff climbing alcove keeping the 8 m hanging rope ladder proud & visible from terrace to balcony.
  {id:'climb_well',x:-11.4,z:-99.2,r:2.35,y0:-20.3,y1:-7.2}
 ],
 pillars:[
  {x:-5.8,y:-30.0,z:-63.0,r:2.1,top:0.5},
  {x:12.2,y:-30.0,z:-66.0,r:2.3,top:0.5},
  {x:-6.8,y:-30.0,z:-86.0,r:2.1,top:0.5},
  {x:11.5,y:-30.0,z:-100.0,r:1.9,top:0.0}
 ],
 levels:[
  // Near pebble beach landing shelf.
  {x:2.0,y:-24.68,z:-44.6,r:4.2,thick:5.5,kind:'ledge'},
  // Central mossy granite islet bathed directly under the skylight shaft.
  {x:2.5,y:-24.68,z:-73.0,r:4.3,thick:5.5,kind:'ledge',islet:true},
  // East cove rock landing beside the waterfall spray.
  {x:17.2,y:-24.68,z:-85.5,r:3.8,thick:5.5,kind:'ledge',shore:true},
  // Far north pebble landing at the foot of the stepped ledges.
  {x:-2.5,y:-24.68,z:-107.2,r:4.6,thick:5.5,kind:'ledge',shore:true},
  // Solid granite terrace shelf directly under the foot of the hanging rope ladder.
  {x:-12.2,y:-20.2,z:-99.2,r:2.1,thick:9.5,kind:'ledge'},
  // Cantilevered second-level rock balcony shelf jutting out into the cathedral hall.
  {x:-14.8,y:-12.4,z:-87.5,w:4.4,d:26.0,thick:2.4,kind:'ledge'}
 ],
 pools:[
  {id:'lake',x:4.0,y:-25.2,z:-76.0,rx:24.0,rz:36.0,deep:-30.0,clear:true}
 ],
 falls:[
  {id:'cascade',at:[20.4,-7.8,-92.0],to:[18.2,-25.2,-92.0],w:3.6,flow:1.0}
 ],
 boats:[
  {id:'skiff',kind:'skiff',at:[2.2,-25.2,-51.0],yaw:0.08}
 ],
 ladders:[
  {id:'balcony',kind:'rope',at:[-12.2,-20.2,-99.2],top:[-14.2,-12.4,-99.2],yaw:-1.57}
 ],
 lamps:[
  // Entry storm lantern: anybody arriving without a lantern can take one here.
  {id:'wick',kind:'lantern',at:[1.65,-6.3,-10.8],lit:true,take:true,mount:'cairn'},
  {id:'bend',kind:'lantern',at:[4.1,-14.1,-24.2],lit:true,mount:'cairn'},
  {id:'landing',kind:'lantern',at:[-0.5,-24.65,-43.8],lit:true,mount:'cairn'},
  {id:'islet',kind:'lantern',at:[4.2,-24.68,-73.8],lit:false,mount:'cairn'},
  {id:'cove',kind:'lantern',at:[16.0,-24.65,-85.8],lit:true,mount:'cairn'},
  {id:'grotto',kind:'lantern',at:[25.8,-24.3,-90.4],lit:true,mount:'cairn'},
  {id:'north',kind:'lantern',at:[-4.2,-24.68,-106.8],lit:true,mount:'cairn'},
  {id:'terrace',kind:'lantern',at:[-10.9,-20.2,-100.4],lit:true,mount:'cairn'},
  {id:'balcony_s',kind:'lantern',at:[-14.2,-12.38,-77.5],lit:true,mount:'cairn'},
  {id:'balcony_n',kind:'lantern',at:[-14.6,-12.38,-97.0],lit:true,mount:'cairn'},
  {id:'upper_bend',kind:'lantern',at:[-18.8,1.5,-125.6],lit:false,mount:'cairn'},
  // Embedded blue kyanite crystal veins snapped flush onto the gneiss walls.
  {id:'ky1',kind:'crystal',at:[-1.5,-6.9,-14.4],wall:[1,.15,0],color:0x2a66b0,r:.9},
  {id:'ky2',kind:'crystal',at:[20.6,-21.8,-70.0],wall:[-1,.1,0],color:0x2e74c8,r:1.35},
  {id:'ky3',kind:'crystal',at:[32.9,-21.8,-92.4],wall:[-1,.05,0],color:0x3686e0,r:1.45},
  {id:'ky4',kind:'crystal',at:[-10.0,-17.04,-64.0],wall:[1,.1,0],color:0x2a68ba,r:1.25},
  {id:'ky5',kind:'crystal',at:[15.76,-17.94,-109.65],wall:[-.4,.1,.9],color:0x3078cc,r:1.2}
 ],
 things:[
  {id:'tin',kind:'tin',at:[4.4,-24.68,-43.4],label:'Open the surveyor’s tin',
   text:'A rusted biscuit tin weighted with blue kyanite. Inside is a folded tally slip: “No. 14. The dark water runs seventy paces north under the ridge. The old cedar skiff still holds dry. Sound the middle rock first.”',
   give:{gold:6},once:'player'},
  {id:'lead',kind:'lead',at:[2.2,-24.66,-72.8],label:'Inspect the sounding lead',
   text:'A notched lead weight tied to waxed hemp line beside a slate tally. Chalk marks read: “Twelve foot at the oar. Hole overhead opens clean to the pines. Look east behind the white water.”',
   give:{gold:4},once:'player'},
  {id:'ledger',kind:'satchel',at:[28.4,-24.3,-92.2],label:'Open the waxed-canvas satchel',
   text:'Dry behind the roar of the falls: a brass pocket transit, six rough sapphire-blue kyanite blades, and a surveyor’s ledger. The last page is dated October 1889: “Cut the rope ladder up the west wall and broke through the high ridge before frost. Left the skiff for whoever follows the numbered stones.”',
   give:{gold:24},once:'player'},
  {id:'hammer',kind:'hammer',at:[-14.6,-12.38,-76.2],label:'Inspect the geologist’s hammer',
   text:'A worn rock hammer wedged into a vein of blue kyanite overlooking the whole cavern. Scratched into the handle: “Tally 1889. North way out.”',
   give:{gold:8},once:'player'}
 ],
 texts:[
  {id:'post',kind:'sign',at:[-3.2,0,3.2],yaw:.32,title:'Tally Lake',
   text:'A cedar stake driven between two boulders. Blue paint on the flat face: “1. KEEP TO THE STONES.”'},
  {id:'upper_post',kind:'sign',at:[-13.2,12.42,-143.6],yaw:2.85,title:'Tally Ridge',
   text:'A weathered cedar stake beside the upper fissure. Blue paint faded by rain: “19. WAY DOWN TO THE WATER.”'}
 ],
 approach:{
  path:[[0,12],[0,6],[0,.5]],
  stones:[[.9,9.8],[-.75,7.8],[.85,5.7],[-.65,3.5],[.75,1.5]],
  mist:true,
  bats:true,
  echo:{size:.9,wet:.62}
 }
}
