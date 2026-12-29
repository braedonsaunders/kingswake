import {offset} from './navy.js'

// Local z points inland. The two bastions command the boom. The gate faces the gap.
export const fort={id:'haven-mortice',name:'Fort Mortice',x:27619,z:5780,yaw:3.53429,facing:-3.53429,rank:3,seed:771,fort:true,
 members:['musketeer','corsair','vanguard','musketeer','captain','duelist'],
 names:['Ellen Grubb','August Reed'],hulls:['brig','gunscow','schooner'],bounty:135,
 bell:[-2.8,-4.4],dog:[2.2,-1.5,-1.5,-1.5],
 prisoner:[-4.2,6.2,'Lightkeeper','Grubb’s men locked me off the point. Thank you!'],
 objects:[['tent',6.8,-1.8,0,0,-1.57],['tent',6.8,3.6,0,0,-1.57],['cover',1.2,-3.8,1.8,1,1.1],['ale',5.6,-.6,2,1,1.1]],
 story:'Grubb’s payroll is in the black timber house on Lonely Island. Break the boom and put out both guns.'}
fort.berths=[-59,52].map(x=>({...offset(fort,x,-81),yaw:fort.yaw}))
export const emplacements=[-13,4].map(x=>({...offset(fort,x,-10),u:x}))
export const boom={...offset(fort,-6,-49),w:38,d:.85,a:fort.yaw,material:'boom'}
export const chest=offset(fort,-9,4.7)
const cos=Math.cos(fort.yaw),sin=Math.sin(fort.yaw)
export const across=(x,z)=>(x-fort.x)*cos+(z-fort.z)*sin
export const inland=(x,z)=>(z-fort.z)*cos-(x-fort.x)*sin
export function blockedFort(x,z,w){
 if(Math.abs(x-fort.x)>30||Math.abs(z-fort.z)>30||w.encounters?.[fort.id]?.retired)return false
 const u=across(x,z),v=inland(x,z)
 if(Math.abs(v+10)<3.1&&emplacements.some(o=>Math.abs(u-o.u)<3.45))return true
 if(Math.abs(v+9)<.54&&u>-13&&u<4&&Math.abs(u+4.5)>1.8)return true
 const d=Math.abs(u+9)
 if(d>3.7||v<.42||v>7.4)return false
 return d>2.94||v>6.65||v<1.22&&(d>1.05||!w.encounters?.[fort.id]?.cleared)
}
