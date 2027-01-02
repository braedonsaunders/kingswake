import {setRank} from '../shared/growth.js'
// Repeatable bouts with a starter's gear, rank and health. Only player
// decision time, aim and timing vary. Full watch AI and server collision.
import {World} from './sailors.js'
import {resetCombat} from '../server/combat.js'
import {tickMarches} from '../server/marches.js'
import {distance} from '../shared/rules.js'

const {sin,cos,atan2}=Math
let seed
const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const w=new World(),p=w.add('player','Finch')
w.action(p,{type:'expedition',op:'land'});w.tick()
const post=w.watch.posts.values().next().value,{d}=post,q=p.travel
const roster=post.guards.slice(0,2)
const face=g=>atan2(g.x-q.x,q.z-g.z)
function duel(n,skill,i){
 seed=i*349+1
 resetCombat(w.marches,p);w.cool.clear()
 const now=w.w.time
 p.tool='sword';p.hp=p.stamina=100;setRank(p,'oneHanded',1)
 p.justice={level:3,port:d.port.id,grace:0,pursuit:true}
 Object.assign(q,d.world(0,18),{y:d.level(0,18),yaw:0,pitch:0})
 post.reserve=0;post.quiet=now+99
 post.guards=roster.slice(0,n).map((g,k)=>{
  const a=(k?2.36:0)+roll()*.65,r=1.7+roll()*.48
  const x=q.x+r*sin(a),z=q.z-r*cos(a)
  return {...g,x,z,y:d.ground(x,z),angle:Math.PI-a,target:p.id,beat:Math.floor(roll()*6),next:now+roll()*.6}
 })
 let next=0,guard=0,seen,reply=0
 const think=[6,4,2][skill],limit=think*[.17,.24,.54][skill]
 for(let t=0;t<240;t++){
  const live=post.guards.filter(g=>g.hp>0)
  if(!live.length)return 1
  if(p.justice.how==='caught')return 0
  const when=w.w.time
  const foe=live.find(g=>g.wind)||live[0]
  if(t%think===0){
   const turn=face(foe)-q.yaw
   q.yaw+=Math.max(-limit,Math.min(limit,atan2(sin(turn),cos(turn))))+(roll()-.5)*[1.4,.9,.32][skill]
   if(foe.wind&&foe.wind!==seen){
    seen=foe.wind
    if(skill&&roll()<[0,.6,.9][skill]){
     guard=foe.wind-(.07+roll()*(skill===1?.34:.2))
     reply=foe.wind+think*.1
    }else guard=reply=0
   }
  }
  p.guard=when>=guard&&when<reply
  if(t>=next&&!p.guard&&!(p.stagger>when)&&(!skill||!foe.wind||when>=reply)){
   const heavy=skill&&foe.block&&p.stamina>=26&&!foe.wind&&distance(q,foe)<2.4
   w.action(p,{type:'combat',move:heavy?'heavy':'attack'})
   next=t+(heavy?10:6)
  }
  w.w.time=+(when+.1).toFixed(2)
  tickMarches(w)
 }
 return 0
}
const rounds=Number(process.argv[2]||24)
for(const n of [1,2])for(const [skill,name] of ['swinging','careful','practised'].entries()){
 let wins=0
 for(let i=0;i<rounds;i++)wins+=duel(n,skill,i)
 console.log(name,n,wins+'/'+rounds)
}
