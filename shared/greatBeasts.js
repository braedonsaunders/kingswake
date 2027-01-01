// The old blood remembers the kill even if the hunter has yet to hear the story.
export const gifts={
 bloodcurrent:{name:'Blood-Current',cost:4,line:'Hold comma to swim, paddle and ram harder.'},
 packscent:{name:'Pack-Scent',cost:2.3,line:'Hold comma to follow fresh scent. Tap it to scatter beasts and rally friends.'},
 beastward:{name:'Beast-Ward',cost:1.6,line:'Hold comma to feel wild animals and pass among them in peace.'}
}
const bear={kind:'warbear',name:'War-bear',voice:'bear',r:33,handler:true,
 hint:'The handler watches the road. Keep clear of the saddle.',
 moves:['rush','swipe','maul','stamp'],
 quarry:{hp:245,body:[.52,.96,1.5],head:[.99,1.3,.35],warn:14,run:6,meat:12,skin:['bearskin',2]}}
const hound={kind:'barrowhound',name:'Barrow-hound',voice:'dog-bark',dark:true,r:32,
 hint:'Something in the mist is wearing a collar.',
 moves:['leap','tear','rake','savage'],
 quarry:{hp:104,body:[.32,.63,1.09],head:[.7,1.08,.25],warn:18,run:8.2,pelt:1}}
export const dens={
 ironjaw:{name:'Old Iron-Jaw',gift:'bloodcurrent',x:15460,z:-1435,r:172,water:true,deep:true,voice:'slap',
  hint:'A wake against the wind. Lead her south onto the shoal. Throw when she rolls.',
  moves:['upstrike','rakeOars'],
  quarry:{hp:940,body:[.78,4.92,1.06],head:[4.4,.14,.75],warn:80,run:11}},
 warbear:{...bear,x:-28314,z:3300},
 pound:{...bear,x:-33454,z:-3064},
 barrowhound:{...hound,x:-25436,z:-769,rare:true},
 pines:{...hound,x:-13398,z:926,fog:true},
 vesksnapper:{name:'Reed-Hold snapper',x:-28696,z:513,r:78,water:true,voice:'slap',
  hint:'Keep beside the shell for shelter. Pull hard at the oars to break free.',
  moves:['surge','snap','lash','buck'],
  quarry:{hp:192,body:[.73,1.03,.96],head:[1.22,.82,.25],warn:24,run:3.6,meat:9,hide:2}},
 irontusk:{name:'Iron-Tusk',gift:'beastward',x:-28348,z:3154,r:60,
  hint:'He lowers his head before the charge. Lead him into heavy timber and cut at his flank.',
  moves:['gore','sweep','stamp','toss'],voice:'moose',
  quarry:{hp:850,body:[.58,1.34,2.4],head:[1.49,2.29,.41],warn:34,run:8.6,meat:20,skin:['moosehide',3]}},
 redthroat:{name:'Red-Throat',gift:'packscent',x:-27381,z:2287,r:53,dark:true,pack:3,
  hint:'She waits for a turned back. Hold a lantern against the pack. Strike while she calls.',
  moves:['bound','tear','rake','savage'],voice:'wolf',
  quarry:{hp:690,body:[.38,.82,1.35],head:[.92,1.34,.34],warn:31,run:8.8,meat:3,pelt:3}}
}
export const remembered=(p,kind)=>p?.gifts?.[dens[kind]?.gift]
export const awake=(p,key,now)=>p?.blood===key&&p.untilBlood>now
// Each section falls separately. Leave a cart-width gap where the road ran.
export const stakes=[[-4,-7],[0,-7],[4,-7],[-4,7],[4,7]].map(([x,z],i)=>({
 x:dens.irontusk.x+x,z:dens.irontusk.z+z,id:'tusk'+i
}))
export function timber(v,x,z,r){
 if(Math.abs(x-dens.irontusk.x)>9||Math.abs(z-dens.irontusk.z)>10)return
 return stakes.find(o=>!v.felled?.[o.id]&&Math.abs(o.x-x)<2+r&&Math.abs(o.z-z)<.19+r)
}
export const greatBlows={
 upstrike:{wind:2.65,reach:3.4,damage:21,rest:4.6,label:'Below the keel! Pull clear or brace.',sound:'slap'},
 rakeOars:{wind:2.9,reach:4.6,damage:13,rest:4,label:'Along the oars! Turn away.',sound:'slap'},
 surge:{pose:'rush',wind:1.34,lock:.63,reach:2.18,damage:22,rest:1.87,label:'Surge',sound:'slap',speed:5.6},
 lash:{pose:'sweep',wind:1.24,lock:.63,reach:2.65,damage:18,rest:1.54,label:'Sweep',sound:'slap',arc:-.52},
 buck:{pose:'stamp',wind:1.37,lock:.71,reach:2.45,damage:22,rest:1.64,label:'Heave',sound:'slap',arc:-1},
 snap:{pose:'rush',wind:1.18,lock:.53,reach:2.28,damage:21,rest:1.88,label:'Snap',sound:'slap'},
 gore:{pose:'charge',wind:1.55,lock:.74,reach:2.54,damage:41,rest:2,label:'Charge',sound:'moose',speed:12,heavy:true},
 sweep:{pose:'sweep',wind:1.13,lock:.5,reach:3.04,damage:23,rest:1.32,label:'Antlers',sound:'huff',arc:-.52},
 stamp:{pose:'stamp',wind:1.26,lock:.65,reach:2.72,damage:29,rest:1.58,label:'Stomp',sound:'stomp',arc:-1,heavy:true},
 toss:{pose:'toss',wind:.98,lock:.48,reach:2.91,damage:26,rest:1.46,label:'Toss',sound:'moose',arc:.55},
 bound:{pose:'leap',wind:1.1,lock:.52,reach:2.15,damage:24,rest:1.53,label:'Spring',sound:'huff',speed:10},
 tear:{pose:'rush',wind:.85,lock:.44,reach:2.25,damage:17,rest:1.18,label:'Bite',sound:'dog-bark'},
 rake:{pose:'swipe',wind:1,lock:.48,reach:2.55,damage:22,rest:1.32,label:'Rake',sound:'huff',arc:-.14},
 savage:{pose:'maul',wind:1.42,lock:.64,reach:2.39,damage:34,rest:1.94,label:'Throat',sound:'wolf',heavy:true}
}
