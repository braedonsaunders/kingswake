import {from} from '../plan.js'

// Bellows Fork sits astride the old Corvenne road. These are the same
// local metres as the plots. The third ordinate is the finished grade.
export const forkOrigin={x:36581.3,z:-7183.1,a:-.49}
export const schoolHill=[
 [-101.94,-5.59,19.28],[-103,23,19.68],[-107,50,21.82],[-105,75,21.63],
 [-102,101,21.75],[-103,129,21.9],[-108,151,21.61],[-115,157,21.34],
 [-127,160,21.06],[-173,160,20.06],[-192,157,19.59],[-201,152,19.49],
 [-206,142,19.5],[-206,114,19.33],[-201,96,19.54],[-196,84,19.75],[-194.5,75,19.88]
]
export const chapelRow=[
 [-194.5,75,19.88],[-177,73,20.38],[-152,72,21.32],[-129,75,21.75],
 [-105,75,21.63],[-79,73,20.5],[-53,72,18.61],[-31,65,16.53],[-6,55,15.83],
 [16,53,15.92],[38,50,15.28],[55,49,14.82],[65,45,14.95],[66,36,15.05],[66,26.9,15.17]
]
const chapel=chapelRow[0],corner=chapelRow.at(-1)
const street=(name,role,width,points)=>{
 const line=[],y=[]
 for(const [u,v,h] of points){
  const p=from(forkOrigin,u,v)
  line.push(p.x,p.z);y.push(h)
 }
 return Object.assign(['bellows',name,width,line,y,[]],{street:role})
}
// Every town street meets a highway or another street at both ends,
// keeping the chapel yard and shop backs clear for carts and cars.
export const forkRoads=[
 street('School Hill','milk',4.4,schoolHill),
 street('Chapel Row','seam',4.4,chapelRow),
 street('Back Lane','tramp',3.1,[[-76,-3.04,18.08],[-76,17,17.8],[-73.5,24,17.68],[-67,26.9,17.32],[-40,26.9,16.08],[-10,26.9,16.81],[20,26.9,16.86],[46,26.9,15.79],corner,[82,27.5,14.3]]),
 street('Wagon Yard','eggs',4.2,[[82,27.5,14.3],[83,-.59,14.06],[84,-32,12.96],[88,-54,11.75],[93.33,-63.02,11.25]]),
 street('Chapel Hill','laundry',4.2,[chapel,[-197,58,19.64],[-206,40,19.05],[-212,20,18.92],[-215.3,-14.5,18.97]])
]

// Government Dock cartway: joins the Tall House land door to Road 42
// south of Corvenne's camp clearing, keeping clear of reserves and dealers.
const dockPoints=[
 [32980.8,-8656.3,6.22],[32990.9,-8667.5,7.15],[33004.2,-8682.3,7.82],
 [33024,-8704,8.52],[33052,-8728,9.4],[33086,-8748,9.97],
 [33122,-8760,10.45],[33146,-8763,10.76],[33164.1,-8761.5,10.96]
]
export const dockRoad=Object.assign(
 ['crown','government',4.2,dockPoints.flatMap(([x,z])=>[x,z]),dockPoints.map(p=>p[2]),[]],
 {street:'timber',ends:{start:'door'}}
)
