// The one-off buildings and landmarks each region has of its own, by name.
// On its own so that the regions can put theirs in while index.js is still loading.
export const customBuildings=new Map(),customProps=new Map()
export const registerBuilding=(name,fn)=>customBuildings.set(name,fn)
export const registerProp=(name,fn)=>customProps.set(name,fn)
