import {courses} from './raceCourses.js'
// Four courses, buoyed, and open to anybody with a boat. Red on the right.
// The clock starts when the line is crossed. Nobody blows a whistle.
const about={
 town:{name:'The Town Round',where:'West Bay',line:'Once round the big island, in full view of everybody who knows you.'},
 arm:{name:'The Arm',where:'The West Arm',line:'Down the channel from the camp, past the hot house, and out. The channel has not moved. The rocks say otherwise.'},
 eight:{name:'The Figure Eight',where:'Callander Bay',line:'Twice through the same gap, round two islands, in the mouth of an old volcano. It has not erupted for five hundred million years, but you might be the one.'},
 goose:{name:'The Long Goose',where:'The Goose Islands',line:'Right round, in open water, with nothing to hide behind. In living memory nobody has finished it dry.'}
}
// Seconds for each cup, from what a well sailed Tern makes over the ground.
const pace=[18.4,15.8,11.8]
export const races=Object.entries(courses).map(([id,c])=>({id,...about[id],...c,cups:pace.map(v=>Math.round(c.length/v))}))
export const raceById=new Map(races.map(r=>[r.id,r]))
export const cupNames=['','bronze','silver','gold']
export const cupOf=(r,t)=>t<=r.cups[0]?3:t<=r.cups[1]?2:t<=r.cups[2]?1:0
export const prizes=[null,{gold:12,marks:2},{gold:25,marks:5},{gold:45,marks:9}]
export const gatesOf=r=>r.loop?r.gates.length+1:r.gates.length
export const gateAt=(r,i)=>r.gates[i%r.gates.length]
export const clock=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<9.95?'0':'')+s.toFixed(1)}
// Where a hull that went from a to b passed the line of a gate: how far off the
// middle, as a share of the half width. Nothing if it did not, or came the wrong way.
// The same line, met from the far side.
export const backwards=(g,a,b)=>crossed([g[0],g[1],g[2]+Math.PI,g[3]],a,b)
export function crossed(g,a,b){
 const [x,z,yaw,w]=g,fx=Math.sin(yaw),fz=-Math.cos(yaw),da=(a.x-x)*fx+(a.z-z)*fz,db=(b.x-x)*fx+(b.z-z)*fz
 if(da>=0||db<0)return null
 const t=da/(da-db),off=(a.x+(b.x-a.x)*t-x)*Math.cos(yaw)+(a.z+(b.z-a.z)*t-z)*Math.sin(yaw)
 return Math.abs(off)>w+2?null:{off:off/w,t}
}
