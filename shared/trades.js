// New doors are appended. The four old trades and their tills keep their numbers.
// Row, trade, original keeper roll and number, people supplying the counter.
export const trades={
 crown:[
  ['L1','baker','glasshouse',1,'human'],
  ['L2','chandler','bellows',4],
  ['L3','charts','glasshouse',0,'krell'],
  ['L4','jeweller','bellows',0],
  ['R1','healer','bellows',2,'elf'],['B','bank']
 ],
 salt:[['L0','market','deux',1],['R1','stable','deux',4]],
 lamp:[['L2','jeweller','bellows',3],['R1','chandler','glasshouse',4]],
 pine:[['L1','fletcher','vieux',0],['R3','healer','vieux',2]],
 kiln:[['L2','tanner','bellows',1],['L3','market','deux',0]],
 elm:[['L1','charts','vieux',3,'elf'],['R1','stable','deux',3,'elf'],['R2','tanner','vieux',4,'orc'],['L3','chandler','glasshouse',3,'dwarf'],['B','bank']],
 saint:[['L2','market','vieux',1,'elf'],['L3','healer','deux',2,'vesk'],['L4','baker','glasshouse',2,'elf'],['R3','fletcher','lake',0,'krell'],['B','bank']],
 drift:[['L0','chandler','lake',1],['R0','charts','lake',2,'human']],
 west:[['R2','baker','lake',3]],
 oak:[['R1','tanner','lake',4]],
 veil:[['R2','healer','lake',5]],
 thorn:[['L2','stable','lake',6]],
 cairn:[['R1','jeweller','lake',7]],
 rook:[['L2','fletcher','lake',8]],
 white:[['L1','chandler','lake',9]],
 bell:[['R2','jeweller','lake',10]],
 tarn:[['L0','market','lake',11]],
 powder:[['R0','chandler','lake',13,'orc'],['L2','healer','lake',14,'vesk'],['R3','baker','lake',15,'human']],
 ash:[['L2','chandler','lake',12]]
}
// Five back streets with level doorways, keyed to the surveyed house.
export const backRows={
 saint:{4138181579:'L3',2701705114:'L4',1906162982:'R3'},
 kiln:{514912222:'L3'},pine:{836616951:'R3'}
}
export const tradeNames={
 bank:'Bank',baker:'Bakehouse',chandler:'Chandlery',charts:'Charts',jeweller:'Jeweller',healer:'Herbalist',
 market:'Fish & Game',stable:'Stables',tanner:'Tannery',fletcher:'Fletcher'
}
const welcomes={
 baker:'Take the end with the crust.',chandler:'What broke?',charts:'Wet hands off the paper.',
 jeweller:'Show me in daylight.',healer:'Sit down before you fall down.',
 market:'I buy my fish from the worst liars on the lake.',stable:'Mind the back end.',
 tanner:'Hair side down.',fletcher:'Hold it up. Sight along it.'
}
export const tradeIntro=kind=>welcomes[kind]

// Each workshelf also gives the art department a list of goods to lay out.
// Quantities are per lot. Local supply and demand come from the cargo trade.
export const benches={
 fletcher:[
  ['broadhead','quiver',5,8],['bodkin','quiver',7,8],['firearrow','torch',7,6],
  ['hemlockarrow','herbs',9,6],['stave','woodpile',12],['oil','jug',3]
 ],
 tanner:[
  ['leather','bolts',6],['hide','pelt',5],['pelt','pelt',7],['furs','bedroll',5],['grease','jar',4]
 ],
 market:[
  ['fish','perch',3,3],['meat','ham',3,2],['mapletrout','trout',5],['whitefish','herring',5],
  ['chowder','bowl',5],['roast','chicken',4],['venison','stockpot',4]
 ],
 stable:[
  ['grain','sack',2],['leather','bolts',6],['peg','hammer',2,6],['pemmican','handbasket',5],['dressing','case',3]
 ],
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
 stave:'Carve a bow at the bench.',leather:'Stitch clothing and armour.',hide:'Tan for two pieces of leather.',
 pelt:'Tan for three pieces of leather.',furs:'Line winter clothing.',fish:'Roast on a fire or cook chowder.',meat:'Roast or keep for stew.',
 ribs:'Load in the hold for repairs at sea.',peg:'Join timbers at a workbench.',wood:'Frame a house or feed the fire.',
 ink:'Supply a writing desk.',garnet:'A northern stone for fine work and trade.',nickel:'Smelt with iron for nickel steel.',
 soapstone:'A soft stone for carving and trade.',bar:'Forge tools and armour.',nsteel:'Temper an edge at a furnace.'
}

// The packing list is the item sold. A crew can split the contents on board.
export const packs={
 orc:['Boarding party',{firepot:2,dressing:3,venison:2},23],
 vesk:['Reed boat',{gum:3,hemlockarrow:6,willowtea:1},16],
 gral:['Under the keel',{grease:2,nightdrops:1,tonic:2},23],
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

// Width, depth, height, offset towards the work wall, projection into the room.
// All marks below are local to the lot, as are the walking obstacles.
const benchesAt={
 baker:[2.65,.89,.94,-.48,.42],chandler:[2.16,.92,.92,.64,.57],charts:[3.2,1.02,.92,0,.65],
 jeweller:[1.94,.91,.97,.34,.33],healer:[2.26,.82,.96,-.6,.29],market:[3.45,.96,.86,0,.52],
 stable:[1.64,.76,.91,-.8,.83],tanner:[2.4,.91,.92,.44,.1],fletcher:[2.9,.76,.95,.27,.28]
}
export function fitTrade(s,l){
 const X=l.w/2,Z=l.d/2,c=s.counters[0],f=s.f
 const [width,d,h,shift,push]=benchesAt[s.kind]
 const w=Math.min(width,l.w-1.7),x=f*Math.sign(shift)*Math.min(Math.abs(shift),Math.max(0,X-w/2-1.32))
 const z=Math.min(Z-2.4,c.z+push)
 Object.assign(c,{w,x,z,d,h,reach:d*.5+.33})
 // The working aisle belongs to the keeper. A row of equipment runs across
 // the back. Leave room to stand in front of it and at either end of the till.
 s.solid.length=0
 s.solid.push({x,z:z-.56,w,d:d+1.12},{x:0,z:-Z+.9,w:l.w,d:1.8})
 const stall=s.kind==='stable',wide=X>=3.38
 const span=stall?Math.min(1.74,X-1.62):wide?1.04:.71
 const run=Math.min(l.d-1.4,stall?4.65:3.5)
 s.side={x:f*(X-.36-span/2),z:stall?-Z+.55+run/2:0,w:span,d:run}
 s.solid.push(s.side)
 if(wide){
  s.wing={x:-f*(X-.92),z:.08,w:1.1,d:2.34}
  s.solid.push(s.wing)
 }
 // The stock book and the objects that can be pointed at share these marks.
 const items=s.list.filter(o=>o.prop)
 for(const [i,{k,prop}] of items.entries()){
  const n=Math.ceil(items.length/2),j=i%2?1:-1
  const u=Math.floor(i/2),step=(w/2-.23)/n
  s.displays.push({k,prop,x:x+j*(.22+(u+.5)*step),z:z+d*(.35-.2*(u%2)),y:h+.1,span:step})
 }
}
