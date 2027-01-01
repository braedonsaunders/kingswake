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
