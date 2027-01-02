import {setRank} from '../shared/growth.js'
// From the wheel all the way to the enemy colours, using the same
// paths as the crew and ordinary sword, guard, walking and use inputs.
import {setTimeout as wait} from 'node:timers/promises'
import {trial,boats} from './prizeTrials.mjs'
import {chartDeck,wayTo} from '../shared/deckChart.js'
import {hullPlan} from '../shared/hullDeck.js'
import {bearing,range,hulls} from '../shared/navy.js'
import {armour} from '../shared/armour.js'
import {zoneOf} from '../shared/duel.js'
export async function boardTrial(id,boat,observe){
 const tier=boats[id]?2*hulls[boat||boats[id][0]].tier-1:id==='night'&&boat!=='skiff'?4:7
 const {g,p,e,s,stats}=await trial(id,'board',0,{boat,perfect:boat==='skiff',observe({j,p}){
  if(j)return
  setRank(p,'blade',Math.min(100,1+6*(tier-1)));p.gear.sword=tier
  if(boats[id]&&tier>=7){
   const shield=tier===7||tier===11?'heater':'buckler'
   p.gear[shield]=tier;(p.worn??={}).shield=shield
  }
  for(const [key,item] of Object.entries(armour))if(item.make===(boats[id]&&tier>=7?'mail':tier>=5?'hide':'quilt')){
   p.gear[key]=tier;(p.worn??={})[item.at]=key
  }
 }})
 if(!p.travel?.deck)return stats
 const plan=hullPlan(e.hull,e),chart=chartDeck(plan),queue=[],seen=new Map()
 const {w}=g,start=w.time,wall=performance.now(),due=[]
 let attack=0,low=p.hp,captain
 for(let j=0;j<750&&p.travel?.deck&&p.hp>0;j++){
  if(process.env.LIVE)due.push(performance.now()+250)
  const d=p.travel.deck,t=w.time,foes=w.province.enemies.filter(o=>o.deck?.id===d.id&&o.hp>0)
  foes.sort((a,b)=>range(a.deck,d)-range(b.deck,d))
  const enemy=foes[0],at=enemy?.deck||plan.colours,gap=range(d,at),yaw=bearing(d,at)
  captain??=foes.find(o=>o.kind==='captain')?.name
  observe?.({w,p,s,e,foes,gap})
  // The guard goes up on the line the blow is coming on.
  const blow=foes.find(o=>{
   if(o.wind<=t||o.target!==p.id)return false
   const key=o.id+'/'+o.wind
   if(!seen.has(key))seen.set(key,boat==='skiff'||seen.size%3!==1)
   return seen.get(key)&&o.wind-t<.6
  }),guard=!!blow
  const close=gap<2.25&&Math.abs(d.y-at.y)<.78&&plan.unwalled(d,at)
  const step=!close&&!guard&&wayTo(chart,d,at)?.find(o=>o.at>.15)
  const u=step?Math.min(1,.36/range(d,step)):0
  // A heavy blow only with breath to spare, or there is none left to guard with.
  const move=close&&!guard&&enemy&&attack<=t&&p.stamina>30?((enemy.guard||enemy.plate>0)&&p.stamina>55?'heavy':'attack'):null
  if(move)attack=t+(move==='heavy'?1:.6)
  queue.push({yaw,guard,zone:blow&&zoneOf(blow),move,dx:step?(step.x-d.x)*u:0,dz:step?(step.z-d.z)*u:0,lower:!enemy&&close&&s.board.clear})
  if(process.env.DEBUG&&j%10===0)console.log(j,p.hp,p.tool,d.x.toFixed(2),d.z.toFixed(2),gap.toFixed(2),foes.map(a=>[a.kind,a.hp]),!!step)
  if(queue.length>2){
   if(process.env.LIVE)await wait(Math.max(0,Math.ceil(due.shift()-performance.now())))
   const a=queue.shift(),to={...d,yaw:a.yaw}
   chart.pacing(to,a.dx,a.dz)
   g.action(p,{type:'expedition',op:'move',tool:'sword',pitch:-.15,guard:a.guard,zone:a.zone,deck:to})
   if(a.move)g.action(p,{type:'combat',move:a.move})
   if(a.lower)g.action(p,{type:'boarders',op:'colours'})
  }
  if(process.env.LIVE)await wait(Math.max(0,wall+100*(j+1)-performance.now()))
  g.tick()
  low=Math.min(p.hp,low)
 }
 return {...stats,captain,prisoner:s.prizeChoice?.captain,low,defence:[seen.size,[...seen.values()].filter(o=>!o).length],deckWall:Math.round(performance.now()-wall),deckSeconds:Math.round((w.time-start)*10)/10,result:p.seaPrizes?.[id]?'won':'failed'}
}
if(import.meta.main)for(const id of process.argv.length>2?process.argv.slice(2):['night','tongs'])console.log(JSON.stringify(await boardTrial(id,process.env.BOAT)))
