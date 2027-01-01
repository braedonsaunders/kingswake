// The signal locker belongs to the sailor. Only one cloth can fly on the
// ship they are actually steering. Paint and captured pennants stay put.
export const colours={
 elf:{name:'Elven fir',mark:'fir'},
 human:{name:'Harbour sun',mark:'sun'},
 orc:{name:'Paired tusks',mark:'tusks'},
 dwarf:{name:'Forge anvil',mark:'anvil'},
 gral:{name:'Sounding rings',mark:'rings'},
 krell:{name:'Split feather',mark:'quill'},
 vesk:{name:'Reed knot',mark:'reeds'}
}
export const validFlag=id=>typeof id==='string'&&Object.hasOwn(colours,id)
export const hasFlag=(p,id)=>validFlag(id)&&!!p?.jobs?.flags?.includes(id)
export const flying=s=>validFlag(s?.ensign)?s.ensign:''

// A rummage is part of working the thing, never a second chest on top of it.
export const flagFinds={
 'la-vase-divide.do.divide-bucket':['human','Tip the bucket at the Carrying Divide.','The bail snags on a fold of red wool. A sun comes up dripping.'],
 'wanigan-village.do.pump-forge':['orc','Work the deck bellows on Booth’s Floating Wanigan.','Under the leather patch, two white tusks. There’s a burn on the left one.'],
 'stop-rail-anvil.do.ring-rail':['dwarf','Strike the Wagon Iron Anvil with the bolt.','The block shifts. A blue flag lies folded under the short leg.'],
 'stop-smoked-bell.do.trim-wick':['vesk','Sound the iron and tend the light at Fog-Bell Rock.','The oil jar is wrapped in green silk. The knot comes loose on the wet side.'],
 'survey-barge.do.cast-lead':['gral','Take a sounding on the Manitou Shoal Tender.','A second line comes up with the lead. Silver rings sewn into deep blue.'],
 'escarpment-signal-tower.do.ground-bell':['krell','Ring the foot bell at Escarpment Signal Tower.','Down comes the answer on a pulley. A feather in two halves. Mind your head.']
}
