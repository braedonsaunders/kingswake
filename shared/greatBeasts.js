// The old blood remembers the kill even if the hunter has yet to hear the story.
export const gifts={
 packscent:{name:'Pack-Scent',cost:2.3,line:'Hold comma to follow fresh scent. Tap it to scatter beasts and rally friends.'},
 beastward:{name:'Beast-Ward',cost:1.6,line:'Hold comma to feel wild animals and pass among them in peace.'}
}
export const dens={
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
 gore:{pose:'charge',wind:1.55,lock:.74,reach:2.54,damage:41,rest:2,label:'Charge',sound:'moose',speed:12,heavy:true},
 sweep:{pose:'sweep',wind:1.13,lock:.5,reach:3.04,damage:23,rest:1.32,label:'Antlers',sound:'huff',arc:-.52},
 stamp:{pose:'stamp',wind:1.26,lock:.65,reach:2.72,damage:29,rest:1.58,label:'Stomp',sound:'stomp',arc:-1,heavy:true},
 toss:{pose:'toss',wind:.98,lock:.48,reach:2.91,damage:26,rest:1.46,label:'Toss',sound:'moose',arc:.55},
 bound:{pose:'leap',wind:1.1,lock:.52,reach:2.15,damage:24,rest:1.53,label:'Spring',sound:'huff',speed:10},
 tear:{pose:'rush',wind:.85,lock:.44,reach:2.25,damage:17,rest:1.18,label:'Bite',sound:'dog-bark'},
 rake:{pose:'swipe',wind:1,lock:.48,reach:2.55,damage:22,rest:1.32,label:'Rake',sound:'huff',arc:-.14},
 savage:{pose:'maul',wind:1.42,lock:.64,reach:2.39,damage:34,rest:1.94,label:'Throat',sound:'wolf',heavy:true}
}
