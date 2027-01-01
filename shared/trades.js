// New doors are appended. The four old trades and their tills keep their numbers.
// Row, trade, original keeper roll and number, people supplying the counter.
export const trades={
 crown:[
  ['L1','baker','glasshouse',1,'human'],
  ['L2','chandler','bellows',4],
  ['L3','charts','glasshouse',0,'krell'],
  ['L4','jeweller','bellows',0],
  ['R1','healer','bellows',2,'elf']
 ]
}
export const tradeNames={
 baker:'Bakehouse',chandler:'Chandlery',charts:'Charts',jeweller:'Jeweller',healer:'Herbalist'
}
const welcomes={
 baker:'Take the end with the crust.',chandler:'What broke?',charts:'Wet hands off the paper.',
 jeweller:'Show me in daylight.',healer:'Sit down before you fall down.'
}
export const tradeIntro=kind=>welcomes[kind]

// Each workshelf also gives the art department a list of goods to lay out.
// Quantities are per lot. Local supply and demand come from the cargo trade.
export const benches={
 baker:[
  ['bannock','loaf',3],['tourtiere','pie',5],['oatcakes','grain',5],['grunt','bowl',5],
  ['grain','sack',2],['sugar','jar',2],['peasoup','stockpot',4]
 ],
 chandler:[
  ['ribs','block',28],['cloth','bolts',2],['oil','shiplamp',3],['peg','hammer',2,6],
  ['tools','coil',3],['food','sack',3,2],['wood','woodpile',5,8]
 ],
 charts:[
  ['ink','bottle',4],['oil','lantern',3],['cloth','scrolls',2],['charcoal','jar',6]
 ],
 jeweller:[
  ['garnet','chalice',12],['nickel','scale',9],['soapstone','bust',8],['bar','anvil',4,2],['nsteel','hammer',10]
 ],
 healer:[
  ['yarrow','herbs',3,3],['willow','jar',3,3],['juniper','flowers',3,3],['dressing','bolts',3],
  ['poultice','bowl',5],['tonic','bottle',5],['willowtea','pitcher',6],['surgeon','case',14],['salve','pot',5],['gum','beaker',3,3]
 ]
}
export const uses={
 ribs:'Load in the hold for repairs at sea.',peg:'Join timbers at a workbench.',wood:'Frame a house or feed the fire.',
 ink:'Supply a writing desk.',garnet:'A northern stone for fine work and trade.',nickel:'Smelt with iron for nickel steel.',
 soapstone:'A soft stone for carving and trade.',bar:'Forge tools and armour.',nsteel:'Temper an edge at a furnace.'
}

// The packing list is the item sold. A crew can split the contents on board.
export const packs={
 human:['Night watch', {oil:2,peasoup:2,dressing:1},16],
 elf:['Grove dressing',{thornward:1,salve:1,yarrow:3},17],
 dwarf:['Slipway chest',{ribs:1,bar:2,peg:6},34],
 krell:['Cloud post',{ink:2,cloth7:1,nightdrops:1},25]
}

// The back shelf in the first new room records what happened in town.
// Store only a prop key with the job change. No dialogue in state packets.
export function keepsakes(w,s){
 if(!s.keeps)return []
 const id=s.id.split('.')[0]
 return Object.values(w?.province?.jobs?.changes||{}).filter(o=>o.place===id&&o.keep)
}
