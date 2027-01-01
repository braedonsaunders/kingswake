import {purse as balance} from './stores.js'
import {quests} from './questsStories.js'
import {realmNPC,shores} from './realm.js'
import {siteById} from './sites.js'
import {distance,inside} from './rules.js'
import {district} from './streets.js'
import {byRoad,roadThreat} from './marches.js'
import {armed,reaction} from './justice.js'

export {quests}
export const emptyJournal=()=>({rev:0,track:'',open:{},done:{},stays:[]})

// Derive the transcript and every consequence from the server's saved path.
// Dialogue, rewards and map geometry never travel in state packets.
export function readQuest(id,book){
 const story=quests[id],record=book.open[id]
 const path=book.done[id]||record?.path||[]
 let page=story.pages.start,last
 const history=[]
 for(const choice of path){
  last=page.choices[choice]
  history.push({page,reply:last})
  page=story.pages[last.to]
 }
 return {story,page,last,history,record,id}
}
export function unlocked(story,book,p,w){
 return !story.requires||story.requires(book,p,w)
}
export const counts=p=>({
 logging:p.skills.logging,mining:p.skills.mining,
 landed:p.angling.landed,released:p.angling.released
})
// The town somebody would name to say where a thing is.
const near=s=>Object.values(shores).reduce((b,o)=>Math.hypot(o.landX-s.x,o.landZ-s.z)<Math.hypot(b.landX-s.x,b.landZ-s.z)?o:b)
export function place(at){
 const [port,role]=at.split('.')
 if(port==='site'){const s=siteById.get(role);return {port,role,area:near(s).name,name:s.name}}
 if(port==='field')return {port,area:'On the trail',name:'Any safe shore'}
 const who=realmNPC(port,role)
 const name=who?.name||({inn:'Quayside inn',pier:'End of the pier',road:byRoad.get('road-'+port).name})[role]
 return {port,role,who,area:shores[port].name,name}
}
// One survey drives the client pin and server range check. Avoid constructing
// distant towns just to list their rumours in the journal.
export function locate(at,p,chart){
 const info=place(at),{port,role}=info,q=p.travel||p
 const result={...info,here:false,range:Infinity}
 if(p.atYard||!p.travel&&p.ship?.active)return result
 if(port==='field')return {...result,here:!q.swim,range:0}
 if(!p.travel&&port!=='site')return result
 let target,radius=5
 if(port==='site'){
  const s=siteById.get(role);target={x:s.x,z:s.z};radius=11
  if(!p.travel)return {...result,target,range:distance(q,target)}
 }else if(role==='road'){
  target=byRoad.get('road-'+port)
  radius=12
 }else{
  const shore=shores[port],near={x:shore.landX,z:shore.landZ}
  if(!chart||distance(q,near)>650)return {...result,target:near,range:distance(q,near)}
  const town=district(chart,shore)
  if(role==='inn'){
   const inn=town.lots.find(l=>l.room)
   target={...town.world(inn.x,inn.z+.8),y:inn.y}
   const local=town.local(q.x,q.z)
   radius=Math.abs(local.x-inn.x)<inn.w/2&&Math.abs(local.z-inn.z)<inn.d/2?inn.w:0
   // From the street it is the door that matters.
   if(!radius)result.door={...town.world(inn.x,inn.z+inn.d/2+.9),y:inn.y+.9}
  }else if(role==='pier')target=town.spawn
  else target=town.npc.find(n=>n.role===role)
 }
 const range=distance(q,target)
 return {...result,target,range,here:range<radius&&(target.y==null||Math.abs(q.y-target.y)<3)&&!q.swim}
}
const names={
 marks:['crown','crowns'],food:['ration','rations'],wood:['timber'],ore:['iron'],stone:['stone'],
 gold:['crown','crowns'],dressing:['linen dressing','linen dressings'],stew:['hunter’s stew'],
 wedge:['splitting wedge','splitting wedges'],oil:['beacon oil']
}
// Coin is coin, whichever purse it came out of.
const purse=items=>{const {marks=0,gold=0,...rest}=items||{};return marks+gold?{gold:marks+gold,...rest}:rest}
export const rewardText=items=>Object.entries(purse(items)).map(([k,n])=>
 n+' '+(names[k][+(n!==1)]||names[k][0])).join(' · ')

// A completed local tale earns one night on the house in its home port.
// The bed belongs to this traveller. Companions cannot spend the favour.
export function hospitality(book,port){
 if(!shores[port]||book.stays?.includes(port))return
 return Object.keys(book.done).find(id=>quests[id].pages.start.at.startsWith(port+'.'))
}
export function impediment(w,p,spot){
 if(p.hp<=0||p.justice?.until>w.time)return 'Wait until you are free.'
 if(!spot.here)return 'Go to '+spot.name
 if(p.travel&&p.justice?.level)return 'Settle your warrant with the watch first.'
 if(p.travel&&roadThreat(w,p.travel))return 'Get clear of the fighting.'
 if(spot.role==='road'&&!w.province.encounters?.['road-'+spot.port]?.cleared)return 'Clear the camp before searching it.'
 if(p.travel&&spot.role!=='road'&&!['field','site'].includes(spot.port)){
  if(armed(p))return 'Press R to put your weapon away.'
  const alert=reaction(w.province,spot.port,spot.target.x,spot.target.z,w.time)
  if(alert&&alert.state!=='relief')return 'Give the street time to settle.'
 }
 return ''
}
export function requirement(w,p,entry,choice){
 const {need,cost}=choice
 const tool=({lantern:'lantern',pick:'pick',hammer:'mallet',shovel:'spade',hands:'empty hands',roof:'mallet',climb:'empty hands'})[need]
 const key=({roof:'hammer',climb:'hands'})[need]||need
 if(tool&&p.tool!==key)return key==='hands'?'Press R to free both hands':'Equip your '+tool
 if(need==='climb'&&(p.travel?.steps||0)<55)return 'Walk another '+Math.ceil(55-(p.travel?.steps||0))+' m'
 if(need==='record'&&!p.justice?.record)return 'Only for those with a watch record'
 if(need==='roof'&&!w.province.builds.some(b=>b.done&&inside(b,p.travel,3)))return 'Stand beside a finished building'
 const task=({logging:'Split a fresh trunk with your axe',mining:'Mine stone or dig with a spade',
  landed:'Land a new fish with K',released:'Release a new catch with K'})[need]
 if(task&&counts(p)[need]<=entry.record.base[need])return task
 if(need==='twoFinds'||need==='threeFinds'){
  const n=need==='twoFinds'?2:3,found=Object.keys(w.salvage||{}).length
  if(found<n)return 'Underwater finds · '+found+' / '+n+' recovered by the crew'
 }
 if(need==='stars'&&!p.quests?.done.star)return 'Follow the nine stars to Hammer Point'
 if(need==='quiet'||need==='public'){
  const quiet=readQuest('bowls',p.quests).last.ending==='A quiet table'
  if(quiet!==(need==='quiet'))return quiet?'You kept the children off the rolls':'The children are on the rolls'
 }
 if(cost)for(const [key,n] of Object.entries(cost))
  if(balance(p,key)<n)return 'Need '+rewardText({[key]:n-balance(p,key)})+' to continue'
 return ''
}
