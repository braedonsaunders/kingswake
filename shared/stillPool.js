// The crossing belongs to the visitor. Keep the ground the same on both shores.
export const pool='still-pool',northLip=[-49,-40],southLip=[-49,-21],gap=[-50,-13]
export const crossed=p=>!!p?.jobs?.done?.['tide.crossing']
export const crossing=p=>p?.jobs?.open?.['tide.crossing']?.s??-1
export const piers=[-12,-6,0,6,12].flatMap(x=>[-9,9].map(z=>({x,z,r:.54,y:-2,top:6})))
