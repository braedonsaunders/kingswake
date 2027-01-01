// A prop can supply a seat without loading the supper, ship and crew renderers.
export const book=new Set()
// list: x, y of the seat itself, z, the way it faces, how long it is, and what sort.
export function seated(root,list){if(list?.length)book.add({root:new WeakRef(root),list})}
