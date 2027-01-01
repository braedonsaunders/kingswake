// The old blood remembers the kill even if the hunter has yet to hear the story.
export const gifts={
 stoneskin:{name:'Stone-Skin',cost:13,line:'Hold comma to turn claws, arrows and cold. Your feet weigh a ton.'},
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
const bark={kind:'barkback',name:'Barkback',wood:true,scale:.56,r:30,voice:'huff',
 hint:'Watch the long arm. A barkback sleeps by day.',
 moves:['swipe','maul','stamp','swipe'],
 quarry:{hp:225,body:[1.09,.94,3.75],head:[1.19,3.24,.54],warn:14,run:2.54,goods:{wood:6,stone:2}}}
export const dens={
 quarrywarden:{name:'Quarry-Warden',gift:'stoneskin',wood:true,x:-20525,z:-7411,r:36,voice:'fall',
  hint:'Fire dries the moss. A maul or a heavy cut breaks the plates. Hide behind fallen stone.',
  moves:['heave','scythe','quake','rockfall'],
  quarry:{hp:810,body:[1.16,1.04,3.81],head:[1.21,3.24,.55],warn:18,run:1.62}},
 barkback:{...bark,x:-12730,z:4738},
 longridge:{...bark,x:20440,z:-14976},
 highfir:{...bark,x:20448,z:-14978},
 oldbank:{...bark,x:-24666,z:-813},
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
// The cut is already there in the survey. Only the drilled slabs and
// the loose blocks on its floor can move. Keep the whole place off claims.
export const cut=dens.quarrywarden
export const wildGround=(v,a)=>!v.holds?.some(h=>Math.hypot(h.x-a.x,h.z-a.z)<=400+a.r+5)&&
 !v.builds?.some(b=>Math.abs(b.x-a.x)<a.r+16&&Math.abs(b.z-a.z)<a.r+16)
export const wall={x:cut.x-4,z:cut.z}
export function granite(v,x,z,r,y){
 if(Math.abs(x-cut.x)>42||Math.abs(z-cut.z)>42||!wildGround(v,cut))return false
 const q=v.quarry
 if(!q?.fell&&Math.abs(x-wall.x)<1.18+r&&Math.abs(z-wall.z)<5.45+r&&(y==null||y<12.4))return true
 return q?.blocks?.some(b=>(y==null||y<b.y+1.98&&y>b.y-.28)&&(x-b.x)**2+(z-b.z)**2<(1.07+r)**2)
}
export const greatBlows={
 heave:{wind:2.65,lock:1.42,reach:31,damage:36,rest:2.54,label:'Thrown stone',sound:'fall',heavy:true},
 scythe:{wind:1.52,lock:.82,reach:4,damage:31,rest:1.85,label:'Long arm',sound:'huff',arc:-.41},
 quake:{wind:1.88,lock:1.1,reach:4.4,damage:39,rest:2.35,label:'Stamp',sound:'stomp',arc:-1,heavy:true},
 rockfall:{wind:3.1,lock:2.4,reach:13,damage:48,rest:3.5,label:'Falling wall',sound:'fall',heavy:true},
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
