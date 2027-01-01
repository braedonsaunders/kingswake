// The crossing belongs to the visitor. Keep the ground the same on both shores.
export const pool='still-pool',northLip=[-49,-40],southLip=[-49,-21],gap=[-50,-13]
export const crossed=p=>!!p?.jobs?.done?.['tide.crossing']
export const crossing=p=>p?.jobs?.open?.['tide.crossing']?.s??-1
export const piers=[-12,-6,0,6,12].flatMap(x=>[-9,9].map(z=>({x,z,r:.54,y:-2,top:6})))

// A shoulder pinned up, the heavy cuff hanging down. The same slit
// and cut show through the borrowed light on the plaster.
export const sleeve=[[.026,.51],[.1,.6],[.246,.63],[.43,.48],[.762,-.16],[.51,-.32],[.321,.17],[.32,-.28],[.415,-.77],[0,-.8]]
export const shirtEdge=[[0,.29],...sleeve,...sleeve.slice(0,-1).reverse().map(([x,y])=>[-x,y]),[0,.29]]
