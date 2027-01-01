// The seven peoples of the lake. Everything that differs between them hangs on
// an id from this table: bodies and clothes, how they build, what they ride, what
// they sell and how they take to a stranger. A place says whose it is and nothing
// more. Four of them keep towns. The other three hold their ground against everybody.
const {atan2,PI,floor}=Math
export const peoples={
 human:{name:'Human',many:'Humans',keeps:'harbours, fields and market towns',dye:0x8f3a2c,trim:0xe2b763},
 elf:{height:1.06,width:.94,name:'Elf',many:'Elves',keeps:'old pine and cedar, and islands nobody else could find',dye:0x2f6b57,trim:0xcfd8c4},
 dwarf:{height:.78,width:1.06,name:'Dwarf',many:'Dwarves',keeps:'granite, and whatever is under it',dye:0x34506b,trim:0xc98d3f},
 orc:{height:1.1,width:1.16,name:'Orc',many:'Orcs',keeps:'burned timber, hard coves and rough water',dye:0x7a2a20,trim:0xd9cdb0},
 vesk:{name:'Vesk',many:'Vesk',common:'Reed-Walkers',keeps:'reeds, black water and fog',dye:0x5a6a32,trim:0xb9a05a,wild:true},
 gral:{name:'Gral',many:'Gral',common:'Keel-Biters',keeps:'the deep, and the underside of the ice',dye:0x2d5666,trim:0x9fc3bd,wild:true},
 krell:{name:'Krell',many:'Krell',common:'Swoopers',keeps:'cliffs, and the air in front of them',dye:0x6b5a44,trim:0xe6dcc6,wild:true}
}
export const isPeople=id=>Object.hasOwn(peoples,id)
export const settled=Object.keys(peoples).filter(k=>!peoples[k].wild)

// A town of one people is theirs throughout. A mixed one is cut like a cake round
// its square, a slice each in the order the town lists them, and the first of them
// built the walls, the gate and the hall. x, z are in the plan of the town.
export const mixed=port=>(port.people?.length||0)>1
export const founders=port=>port.people?.[0]||'human'
export function quarter(port,x,z){
 const list=port.people
 if(!mixed(port))return founders(port)
 return list[floor((atan2(x,-z-22)/(2*PI)+.5)*list.length)%list.length]
}
// Whoever lives in a house is mostly of the people who built it.
export const dweller=(port,p,roll)=>{const own=quarter(port,p.x,p.z);return roll<.86||!mixed(port)&&roll<.94?own:settled[floor(roll*997)%settled.length]}
