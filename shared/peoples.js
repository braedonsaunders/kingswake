// The seven peoples of the lake. Everything that differs between them hangs on
// an id from this table: bodies and clothes, how they build, what they ride, what
// they sell and how they take to a stranger. A place says whose it is and nothing
// more. The first four can be chosen in the mirror when it is unlocked.
const {atan2,PI,floor}=Math
export const peoples={
 human:{name:'Human',many:'Humans',keeps:'harbours, fields and market towns',dye:0x8f3a2c,trim:0xe2b763},
 elf:{height:1.06,width:.94,name:'Elf',many:'Elves',keeps:'old pine and cedar, and islands nobody else could find',dye:0x2f6b57,trim:0xcfd8c4},
 dwarf:{height:.78,width:1.06,name:'Dwarf',many:'Dwarves',keeps:'granite, and whatever is under it',dye:0x34506b,trim:0xc98d3f},
 orc:{height:1.1,width:1.16,name:'Orc',many:'Orcs',keeps:'burned timber, hard coves and rough water',dye:0x7a2a20,trim:0xd9cdb0},
 vesk:{height:1.005,width:.905,seatTurn:1.54,name:'Vesk',many:'Vesk',common:'Reed-Walkers',keeps:'reeds, black water and fog',dye:0x5a6a32,trim:0xb9a05a,wild:true},
 gral:{height:1.209,width:1.34,name:'Gral',many:'Gral',common:'Keel-Biters',keeps:'the deep, and the underside of the ice',dye:0x2d5666,trim:0x9fc3bd,wild:true},
 krell:{height:1.055,width:.89,seatTurn:1.54,name:'Krell',many:'Krell',common:'Swoopers',keeps:'cliffs, and the air in front of them',dye:0x6b5a44,trim:0xe6dcc6,wild:true}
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
 if(port.id==='powder'){
  if(z>48)return 'vesk'
  if(x< -76)return 'dwarf'
  if(x< -36)return 'orc'
  if(z> -6)return 'human'
  if(x< -17)return 'orc'
  return x<0?'elf':'human'
 }
 if(list.length===7){
  // Keep the inn, stores and square facing the same streets. The low
  // streets on either shore trade by water, the high ones by air.
  // The two outer shop doors at High-Anchor stand 29.1 m off centre.
  if(Math.abs(x)<30)return x<0?(z>-6?list[0]:list[1]):z>-6?list[3]:list[2]
  if(z>-26)return x<0?'vesk':'gral'
  if(port.id==='crown'){
   if(z<-119)return x< -95?'krell':x<0?'elf':x>95?'orc':'human'
   if(x< -96)return 'orc'
   if(x>95)return 'dwarf'
   return x<0?'human':'elf'
  }
  if(z<-72)return 'krell'
  return x<0?'elf':'dwarf'
 }
 return list[floor((atan2(x,-z-22)/(2*PI)+.5)*list.length)%list.length]
}
// Whoever lives in a house is mostly of the people who built it.
const visitors=Object.keys(peoples)
export function dweller(port,p,roll){
 if(p?.fare)return 'elf'
 // Ivy and Kit at the Soft Shoe are locals, even when a new street
 // changes the draw for the passing guests on their bench.
 if(port.id==='powder'&&(p?.host||p?.rival))return 'human'
 // Innkeepers keep their original build and reach across the bar.
 if(port.people?.length===7){
  if(!p.host)return port.people[floor(roll*7)%7]
  port={...port,people:port.people.slice(0,4)}
 }
 const own=quarter(port,p.x,p.z),town=mixed(port)
 if(roll<(town?.86:.94))return own
 if(!town)return settled[floor(roll*997)%settled.length]
 // The street uses evenly spaced rolls. Mix their low bits so
 // neighbours travelling from afar do not all hail from one port.
 const n=floor(roll*4294967296)
 return visitors[(Math.imul(n^n>>>16,2246822519)>>>0)%visitors.length]
}

// The door is in town coordinates. Only a mixed harbour needs its position.
export function household(d,p,seed){
 return p.keeper?.people||dweller(d.port,mixed(d.port)?p:d.port,(Math.imul(seed^d.seed,2654435761)>>>0)/4294967296)
}
