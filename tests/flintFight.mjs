import {setRank} from '../shared/growth.js'
// Best armour, a steel sword and a loaded pistol. The player advances
// along the deck and counters, saving headshots for the captain.
import {World} from './sailors.js'
import {tickMarches} from '../server/marches.js'
import {tickCombat} from '../server/combat.js'
import {tickBoarders,storm} from '../server/boarders.js'
import {standOn} from '../server/decks.js'
import {vessel,supply,offset,beamOf,specs,range} from '../shared/navy.js'
import {hullPlan} from '../shared/hullDeck.js'
import {chartDeck,wayTo} from '../shared/deckChart.js'
const plan=hullPlan('twodeck'),nav=chartDeck(plan)
function fight(i){
 const world=new World(),p=world.add('test','Test'),w=world.w,s=p.ship,f=w.fleet
 w.time=700;p.travel=null;p.atYard=p.god=false;p.shipless=false;p.district=''
 s.hull='frigate';supply(s)
 const e=vessel(-++f.seq,{x:17200,z:-4500,yaw:.35*i},'twodeck')
 Object.assign(e,{name:'The Keel-Ripper',active:true,lock:s.id,company:1,hunt:'warden',post:0,crew:11,rig:0})
 f.enemies.push(e)
 const side=i%2?1:-1
 Object.assign(s,offset(e,-side*((beamOf(specs(s))+beamOf(specs(e)))*.5+1.6),0),{yaw:e.yaw,active:true,anchor:true,board:{enemy:e.id,side,how:''}})
 p.worn={head:'helm',body:'coat',hands:'plates',feet:'greaves'}
 for(const k of Object.values(p.worn))p.gear[k]=1
 p.gear.pistol=p.gear.steel=1;p.loaded={pistol:6};setRank(p,'marksman',75);p.stamina=100;p.tool='sword'
 storm(world,p)
 tickMarches(world)
 const q=p.travel,a=world.marches
 a.hunt=null
 let next=0,k=0
 const act=move=>world.action(p,{type:'combat',move,seed:53+i})
 for(;k<950&&p.travel===q&&p.hp>0&&!p.down&&!s.board?.clear;k++){
  const list=w.province.enemies.filter(o=>o.sailor&&o.hp>0).sort((a,b)=>range(a,q)-range(b,q))
  const foe=list[0]
  if(!foe)break
  const d=range(foe,q),now=w.time
  const goal=foe.deck,me=q.deck
  me.yaw=Math.atan2(goal.x-me.x,me.z-goal.z)
  const gun=p.loaded.pistol&&(foe.flagCaptain&&d>2.6||!foe.flagCaptain&&d>4&&p.loaded.pistol>4)&&Math.abs(me.y-goal.y)<1
  p.tool=gun?'pistol':'sword';p.aim=!!gun
  p.guard=!gun&&foe.wind>now&&foe.wind-now<.26
  if(!gun&&d>1.75&&!(p.stagger>now)){
   const step=wayTo(nav,me,goal)?.[1]||goal
   const l=Math.max(.34,range(me,step))
   plan.pacing(me,.34*(step.x-me.x)/l,.34*(step.z-me.z)/l)
  }
  standOn(p,e)
  q.pitch=gun?Math.atan2(goal.y-me.y+(foe.flagCaptain?1.65*foe.size-1.61:-.36),d):-.14
  if(next<=k&&!p.guard&&(gun||d<2.38&&(!foe.wind||foe.wind-now>.5))){
   const power=!gun&&foe.guard&&p.stamina>=26
   act(power?'heavy':'attack');next=k+(power?11:7)+i%3
  }
  w.time=+(now+.1).toFixed(2);tickCombat(a);tickBoarders(world)
 }
 console.log(i,s.board?.clear?'clear':p.travel===q?'timeout':'lost',k/10,p.hp)
}
for(let i=0;i<10;i++)fight(i)
