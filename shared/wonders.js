// Plans for the great places of the lake. Local metres, +Z being the front.
// Heights are above the site's own datum, y.
import {nightglass} from './siteNightglass.js'
import {ferrymen} from './siteNarrows.js'
import {camp} from './siteCamp.js'
import {music} from './siteMusic.js'
import {gullrock,duchesnay,wasi,sisters} from './sitesEast.js'
import {haven} from './siteHaven.js'
import {lavase,sturgeon,gold,fraser,wisps} from './sitesIsles.js'
import {mine,brigade} from './sitesDeep.js'
import {balloons} from './siteBalloons.js'
import {curios} from './curios.js'
import {fleche} from './siteArchery.js'
import {manitou} from './sitesManitou.js'
import {waySites} from './waySites.js'
import {settleSites} from './settle/index.js'
export const wonders=[nightglass,ferrymen,camp,music,haven,gullrock,duchesnay,wasi,sisters,lavase,sturgeon,gold,fraser,wisps,mine,brigade,...balloons,...curios,fleche,...manitou,...waySites,...settleSites]

import {from} from './plan.js'
import {weatherAt} from './skies.js'

const {sin,cos,PI}=Math
const replies=[
 ['“Come in.”','“Mind the cat.”','“Did you let the cat out?”'],
 ['There is a knock at the back.','There is a knock at the front.'],
 ['A chair scrapes.','The chair goes back.'],
 ['“I am out.”','“Still out.”'],
 ['A dog wakes up.','Two dogs wake up.','“For pity’s sake.”'],
 ['“Just leave it on the step.”','“Have you brought a step?”'],
 ['Somebody draws the curtains.'],
 ['“Who is it?”','“I thought so.”']
]
// The same doors in the plan and the picture. Leave an aisle into the middle.
export const doors=Array.from({length:23},(_,i)=>{
 const a=i<15?(i+.5)*PI*2/15:(i-14.5)*PI/4,r=(i<15?11:5.8)+sin(i*7)*.65
 return {x:r*sin(a),z:r*cos(a),a:a+.4*sin(i*13),id:'door-'+(i+1)}
})
export const wonderHeight=(s,o)=>o.level!=null?o.level-s.y:(s._ground?.(o.x,o.z)??0)+(o.y??(o.do==='sit'?.45:0))
export function available(d,s,w){
 const h=((w.time+620)%2400+2400)%2400/100
 if(d.hours){
  const [a,b]=d.hours
  if(!(a>b?h>=a||h<b:h>=a&&h<b))return false
 }
 return !d.clear||weatherAt(w.time,s.x,s.z).rain<.1
}

export function planWonders(s){
 const {props=[],doings=[]}=s.settle,built=new Map()
 for(const pr of props){
  if(pr.custom==='doors')for(const [i,o] of doors.entries()){
   const p={...from(pr,o.x,o.z),a:(pr.a||0)+o.a}
   s.solids.push({...p,w:1.38,d:.2,y:0,top:2.5,_prop:pr})
   s.clear.push({...p,r:2,lawn:true})
   built.set(o.id,{...p,id:o.id,do:'knock',label:i?'Knock':'Knock back',first:!i,answer:i%3===2?0:1+i%3,lines:replies[i%8]})
  }
 }
 for(const d of doings)built.set(d.id,{...built.get(d.id),...d})
 for(const d of built.values()){
  const mark={id:'do.'+d.id,doing:d,x:d.x,z:d.z,label:d.label,reach:d.reach||2.4,
   at:()=>({x:d.x,z:d.z,y:wonderHeight(s,d)}),when:(_book,_night,w)=>available(d,s,w)}
  s.marks.push(mark)
  if(d.first)s.knocker=mark
 }
}

for(const s of settleSites)planWonders(s)
