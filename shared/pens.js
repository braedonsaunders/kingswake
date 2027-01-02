export const nestX=-1.24,nestZ=2.36
// A gate faces local +Z. Feed and water are put in from the outside.
// A working farm sells pairs to be delivered to a finished pen.
export const breeds={
 henHouse:{name:'Hen house',one:'hen',many:'hens',price:9,max:10,produce:'Eggs',yield:4,meat:2,cost:{wood:10}},
 pigsty:{name:'Pigsty',one:'pig',many:'pigs',price:18,max:7,produce:'Meat on request',yield:0,meat:14,cost:{wood:14,stone:3}},
 sheepfold:{name:'Sheepfold',one:'sheep',many:'sheep',price:23,max:6,produce:'Cloth and cheese',yield:2,meat:9,cost:{wood:16}},
 byre:{name:'Cow byre',one:'cow',many:'cows',price:38,max:4,produce:'Milk and cheese',yield:6,meat:20,cost:{wood:22,stone:6}}
}
export const pens=Object.fromEntries(Object.entries(breeds).map(([kind,b])=>[kind,{
 name:b.name,group:'work',w:12,d:12,cost:b.cost,jobs:1,job:'herder',
 desc:'Holds '+b.max+' '+b.many+'. '+b.produce+'. Talk to a keeper at a farm or harbour for a pair.',
 solids:[[0,0,11.9,9.8,2.6]],spots:[[0,5.72,Math.PI,'tend']]
}]))
export const isPen=b=>b&&Object.hasOwn(breeds,b.kind)
export const pairPrice=(kind,id)=>{
 let h=0
 for(const letter of id)h=(h*31+letter.charCodeAt(0))>>>0
 return Math.round(breeds[kind].price*(.83+h%36/100))
}
export function gate(b,d=5.72){
 const a=b.a??b.r*Math.PI/2
 return {x:b.x+Math.sin(a)*d,z:b.z+Math.cos(a)*d,y:b.y,a}
}
export function nearGate(p,b){
 const q=gate(b)
 return !!p&&Math.hypot(q.x-p.x,q.z-p.z)<3.35&&Math.abs(p.y-q.y)<2.6
}

export const fitsPen=(f,b)=>f.heads.every(h=>h.kind===breeds[b.kind].one)
export function stockCount(f){
 const n=f.heads.length,kind=f.heads[0].kind
 return n+' '+(n===1?kind:Object.values(breeds).find(b=>b.one===kind).many)
}
// Scale the bedding, deck clearance and rail height together.
export const stallScale=kind=>kind==='cow'?1.55:kind==='hen'?.68:1
export function countIn(flock,b){
 const latch=gate(b)
 return flock.heads.filter(a=>Math.hypot(a.x-latch.x,a.z-latch.z)<9&&Math.abs(a.y-latch.y)<2.65).length
}
