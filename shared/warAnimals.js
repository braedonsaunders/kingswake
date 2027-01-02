// An escort uses the same hit volumes, gaits and blows as a hunted animal.
// Only the training, harness and choice of blow belong to the company.
export const teams={
 scout:{people:'elf',kind:'deer',name:'Scout stag',hp:67,scale:1.34,move:'prong',mount:'buck'},
 hawk:{people:'elf',kind:'osprey',name:'Fish hawk',hp:22,scale:1.28,move:'talons',air:true},
 saddle:{people:'orc',kind:'warbear',name:'War-bear',hp:157,scale:.94},
 pack:{people:'orc',kind:'wolf',name:'Timber wolf',hp:42,scale:1.14,move:'leap',count:3},
 charger:{people:'human',kind:'horse',name:'Warhorse',hp:98,scale:1,move:'trample',mount:'horse'},
 hound:{people:'human',kind:'dog',name:'Timber-hound',hp:44,scale:1.28,move:'houndBite'},
 hart:{people:'human',kind:'elk',name:'Iron-barded elk',hp:108,scale:1.04,move:'rack',iron:true},
 bull:{people:'dwarf',kind:'moose',name:'Ironclad bull',hp:136,scale:1.05,move:'charge',iron:true},
 claw:{people:'dwarf',kind:'wolverine',name:'Tunnel wolverine',hp:38,scale:1.16,move:'ankles'}
}
export const watchBlows={
 prong:{pose:'toss',wind:.99,lock:.46,reach:2.18,damage:15,rest:2.12,label:'Toss',sound:'blow'},
 talons:{wind:1.67,lock:.82,reach:1.74,damage:11,rest:4.8,arc:-1,label:'Talons',sound:'wings'},
 trample:{pose:'charge',wind:1.38,lock:.65,reach:1.78,damage:22,rest:2.6,label:'Trample',sound:'horse',speed:9},
 houndBite:{pose:'leap',wind:.98,lock:.53,reach:1.25,damage:12,rest:1.98,label:'Bite',sound:'dog-bark',speed:7},
 rack:{pose:'sweep',wind:1.24,lock:.5,arc:-.18,reach:2.64,damage:21,rest:2.3,label:'Antler sweep',sound:'blow'},
 ankles:{pose:'leap',wind:.96,lock:.5,reach:1.04,damage:13,rest:2.1,label:'Low pounce',sound:'huff',speed:6}
}
