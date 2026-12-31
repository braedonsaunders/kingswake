import {from} from '../plan.js'

// Bellows Fork sits astride the old Corvenne road. These are the same
// local metres as the plots. The third ordinate is the finished grade.
export const forkOrigin={x:36581.3,z:-7183.1,a:-.49}
export const schoolHill=[
 [-101.94,-5.59,19.62],[-103,23,20.1],[-107,50,21.87],[-105,75,21.79],
 [-102,101,21.63],[-103,129,21.56],[-108,151,21.51],[-115,157,21.32],
 [-127,160,21.1],[-173,160,19.97],[-192,157,19.38],[-201,152,19.18],
 [-206,142,19.05],[-206,114,18.58],[-201,96,18.77],[-196,84,18.97],[-194.5,75,19.17]
]
export const chapelRow=[
 [-194.5,75,19.17],[-177,73,19.7],[-152,72,20.65],[-129,75,21.45],
 [-105,75,21.79],[-79,73,21.07],[-53,72,18.6],[-31,65,16.41],[-6,55,15.98],
 [16,53,16.12],[38,50,15.54],[55,49,15.13],[65,45,15.31],[66,36,15.45],[66,26.9,16.12]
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
 street('Back Lane','tramp',3.1,[[-76,-3.04,18.03],[-76,17,17.7],[-73.5,24,17.52],[-67,26.9,17.09],[-40,26.9,15.69],[-10,26.9,17.4],[20,26.9,17.71],[46,26.9,16.53],corner,[82,27.5,15.64]]),
 street('Wagon Yard','eggs',4.2,[[82,27.5,15.64],[83,-.59,14.91],[84,-32,12.85],[88,-54,11.15],[93.33,-63.02,10.97]]),
 street('Chapel Hill','laundry',4.2,[chapel,[-197,58,18.79],[-206,40,18.36],[-212,20,18.45],[-215.3,-14.5,18.49]])
]

// Government Dock cartway: joins the Tall House land door to Road 42
// south of Corvenne's camp clearing, keeping clear of reserves and dealers.
const dockPoints=[
 [32980.8,-8656.3,6.12],[32990.9,-8667.5,6.95],[33004.2,-8682.3,7.62],
 [33024,-8704,8.88],[33052,-8728,9.5],[33086,-8748,9.88],
 [33122,-8760,10.25],[33146,-8763,10.67],[33164.1,-8761.5,11.04]
]
export const dockRoad=Object.assign(
 ['crown','government',4.2,dockPoints.flatMap(([x,z])=>[x,z]),dockPoints.map(p=>p[2]),[]],
 {street:'timber',ends:{start:'door'}}
)
