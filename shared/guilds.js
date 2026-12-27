// Quotes are shared by the book and the harbor master. Only the server settles
// them. Store the terms of a job or bill of lading when it is signed so a
// treaty change, promotion or new season cannot alter a shipment in transit.
import {built,goods,distance,dock,destination} from './rules.js'
import {landmark} from './discover.js'

export const wares={keel:'Oak keel',pane:'Crown glass',barrel:'Salt fish',pitch:'Pine tar',chain:'Chain'}
export const goodName=k=>wares[k]||goods[k]
export const titles=['','Apprentice','Adept','Master']
export const bonds=['Wary','Settled','Loyal','Devoted']
export const ports={
 north:{name:'North Landing',speaker:'Ansel',role:'Harbormaster',rival:'bell',imports:['keel','pane'],
  story:'“The king’s barges rot at anchor. Put my people back on the water.”',
  treaty:'Two extra crowns and four timber on every bill of lading.'},
 bell:{name:'Bell Rock',speaker:'Fenna',role:'Warden of the nets',rival:'wick',imports:['barrel','pitch'],
  story:'“The herring run turned west. Our boats must stay out overnight.”',
  treaty:'Two rations on every guild shift. Applies to new orders.'},
 wick:{name:'Wick Isle',speaker:'Silas',role:'Keeper of the fire',rival:'north',imports:['chain','ore'],
  story:'“Three nights we’ve burned our own chairs to keep the lantern bright.”',
  treaty:'One iron on every guild shift. Applies to new orders.'}
}
export const portIds=Object.keys(ports)
export function berth(id){
 if(id==='home')return {...dock,name:'South landing'}
 const {x,z}=id==='north'?destination:landmark(id==='bell'?'ship':'light')
 return {x,z,name:ports[id].name}
}
export const inPort=(p,id)=>distance(p,berth(id))<=8
export const atHall=(w,p)=>w.builds.some(b=>b.done&&['cottage','keep'].includes(b.kind)&&distance(b,p)<=8)
export const departure=(w,p,id)=>inPort(p,'home')||atHall(w,p)&&distance(p,berth(id))>=24

export const artisans={
 boatwright:{
  name:'Torren',guild:'Boatwrights',role:'Shipwright',kind:'settler',port:'north',
  line:'“I bent my first ribs in the steam over a cookpot. They’re still afloat.”',
  ware:'keel',skill:'sailing',recipe:{wood:5,ore:1},hire:{wood:12,gold:8},
  gather:['Salvage driftwood',{wood:6}],joint:['Float a timber raft',{keel:1,pitch:1},{wood:32,stone:6}],
  oath:'Open the Narrows or raise a pile deck',met:w=>w.route||built(w,'deck'),
  gift:{ore:3,wood:8},result:'“We’ll leave a berth open for the last boat out.”'
 },
 glass:{
  name:'Elin',guild:'Glassmakers',role:'Glassblower',kind:'smith',port:'north',
  line:'“A thousand little windows. Imagine every one of them lit on a winter evening.”',
  ware:'pane',skill:'mining',recipe:{stone:4,wood:2},hire:{stone:12,gold:8},
  gather:['Quarry pale sand',{stone:6}],joint:['Silver a mirror',{pane:1,chain:1},{gold:16,stone:9}],
  oath:'Light the beacon or find the mirror on Wick Isle',met:w=>w.lit||w.found?.light,
  gift:{stone:8,ore:3},result:'“Every boat that makes it home bears a little of our light.”'
 },
 fisher:{
  name:'Mira',guild:'Netmakers',role:'Herring fisher',kind:'merchant',port:'bell',
  line:'“The old roads stop at the water. From where I sit, that’s where they start.”',
  ware:'barrel',skill:'sailing',recipe:{wood:2,food:2},hire:{wood:5,food:1},
  gather:['Haul the nets',{food:4}],joint:['Provision a hunt',{barrel:1,keel:1},{food:15,gold:6}],
  oath:'Bring a cargo to Bell Rock or find the sounding line',met:w=>w.council.ports.bell.sales||w.found?.ship,
  gift:{wood:6,food:3},result:'“My daughters can set their own nets here. I’ll fetch them at dawn.”'
 },
 forester:{
  name:'Iven',guild:'Foresters',role:'Pitch burner',kind:'settler',port:'bell',
  line:'“That smoke you saw was a tar pit. The lords took the pines. We dug up the roots.”',
  ware:'pitch',skill:'logging',recipe:{wood:6},hire:{stone:5,gold:4},
  gather:['Split cedar',{wood:8}],joint:['Fire a limekiln',{pitch:1,pane:1},{stone:28,ore:5}],
  oath:'Raise a guard tower or find the tally at Old Watch',met:w=>built(w,'watchtower')||w.found?.oak,
  gift:{food:3,stone:6},result:'“A watchman who counts trees instead of taxes. That I could get used to.”'
 },
 smith:{
  name:'Bryn',guild:'Chainmakers',role:'Anchor smith',kind:'smith',port:'wick',
  line:'“They wanted chains for the gate. I made an anchor and slipped out on the flood.”',
  ware:'chain',skill:'building',recipe:{ore:3,wood:1},hire:{ore:3,gold:5},
  gather:['Wash bog iron',{ore:3}],joint:['Outfit a pit crew',{chain:1,barrel:1},{ore:14,stone:10}],
  oath:'Build a citadel or find the die at Ember Cairn',met:w=>built(w,'keep')||w.found?.forge,
  gift:{ore:4,gold:4},result:'“The first link belongs to the hands that made it.”'
 }
}
export const artisanIds=Object.keys(artisans)
export const rivalGuild=w=>w.guild==='glass'?'boatwright':'glass'
export const beds=w=>Math.min(5,2*w.builds.filter(b=>b.done&&b.kind==='cottage').length+Number(w.lit||!!built(w,'keep')))
export const residents=w=>Object.keys(w.council.members)
export function villagers(w){
 if(!w?.guild)return []
 const members=w.council?.members||{}
 return [w.guild,...Object.keys(members).filter(k=>k!==w.guild)].map(id=>{
  const {name,kind,role}=artisans[id],m=members[id]
  return {id,name,kind,role,loyalty:m?.loyalty??1,job:m?.job?.name||''}
 })
}
export function invitation(w,id){
 const c=w.council,folk=artisans[id],foreign=id===rivalGuild(w)
 return {cost:folk.hire,why:
  c.members[id]?'Already settled':
  foreign&&!w.lit?'Light the beacon':
  foreign&&c.ports.north.trust<2?'Earn 2 trust at North Landing':
  id==='smith'&&!built(w,'smithy')?'Raise a forge':
  id==='forester'&&!(w.trades||w.found?.oak)?'Open northern trade or search Old Watch':
  residents(w).length>=beds(w)?'Build another hearth hall for two beds':''}
}
export function oath(w,id){
 const folk=artisans[id],m=w.council.members[id]
 return {cost:folk.gift,why:m.sworn?'Oath taken':!folk.met(w)?folk.oath:''}
}
export function promotion(w,id){
 const c=w.council,m=c.members[id],master=m.level===2,n=master?6:2
 return {cost:master?{[artisans[id].ware]:2,gold:10,ore:3}:{gold:4,stone:5},
  why:m.level>=3?'Master of the craft':!c.stage?'Finish the sail loft':
   master&&c.stage<3?'Launch the night ferry':master&&!m.sworn?'Seal a personal oath':
   m.work<n?'Complete '+n+' shifts ('+m.work+'/'+n+')':''}
}
export const stockpile=w=>({...w.stock,...w.council.wares})
export function shortage(w,cost){
 const s=stockpile(w)
 return Object.entries(cost).filter(([k,n])=>s[k]<n)
  .map(([k,n])=>(n-s[k])+' '+goodName(k).toLowerCase()).join(', ')
}
export const multiply=(goods,n)=>Object.fromEntries(Object.entries(goods).map(([k,v])=>[k,n*v]))
export const bundle=items=>Object.entries(items).map(([k,n])=>n+' '+goodName(k).toLowerCase()).join(' · ')
export const workTypes=['gather','make','joint']
export function workOrder(w,id,task,qty){
 const c=w.council,m=c.members[id],a=artisans[id]
 const [name,cost,reward,base]=task==='make'
  ?[wares[a.ware],a.recipe,{[a.ware]:m.level===3?2:1},18]
  :task==='joint'?[...a.joint,28]:[a.gather[0],{},a.gather[1],24]
 const gain={...reward}
 if(task==='gather'&&m.level>1){
  const k=Object.keys(gain)[0]
  gain[k]+=Math.floor(gain[k]*(m.level-1)/3)
 }
 if(c.ally==='bell')gain.food=(gain.food||0)+2
 if(c.ally==='wick')gain.ore=(gain.ore||0)+1
 // A disaffected artisan still works. No subsistence drains or loyalty decay.
 const seconds=Math.ceil(base*(1.12-.12*m.loyalty-.09*(m.level-1)))
 return {name,cost:multiply(cost,qty),reward:gain,seconds,
  why:task==='joint'&&m.level<2?'Promote to adept':m.job?'Shift in progress':''}
}
export function handcraft(w,p,id){
 const a=artisans[id],m=w.council.members[id]
 return {cost:a.recipe,reward:{[a.ware]:1},why:m.level<2?'Promote to adept':
  p.skills[a.skill]<3?'Reach '+a.skill+' rank 3':!atHall(w,p)?'Visit a hall or citadel':''}
}

export const chapters=[
 {name:'The sail loft',gain:'Adept training and fine cargo',
  text:'The last sailmaker brought her needles in the hem of her coat. Give her a dry place to sew and she’ll teach the guilds.'},
 {name:'The long jetty',gain:'An extra builder and reserve duty',
  text:'The first barge is waiting outside the shallows. Run a pier out past the reeds so its crew can come ashore.'},
 {name:'The night ferry',gain:'Master training, heirlooms and hired ferries',
  text:'A bell answers the beacon. More families have crossed the barricades on foot. Send a boat for them.'},
 {name:'The divided seal',gain:'Double the prize for winning a season',
  text:'The two halves of the old seal have travelled on different boats since the city fell. Bring the founders together again.'},
 {name:'A fleet of our own',gain:'Open the Three Bells regatta',
  text:'A message from the last free quays. Carry their bells together around the lake, under a flag of your own.'}
]
export function project(w,chapter=w.council.stage){
 const c=w.council,n=residents(w).length,allies=portIds.filter(k=>c.ports[k].trust>=3).length
 const total=residents(w).reduce((v,k)=>v+c.members[k].work,0)
 const adept=residents(w).filter(k=>c.members[k].level>=2).length
 const master=residents(w).some(k=>c.members[k].level===3)
 const first=artisans[w.guild].ware
 // [met, instruction, book page, selected worker/harbor]. A missing page
 // means the player has to act in the world, outside the book.
 const steps=[
  [{wood:6,ore:2},[[total,'Finish a guild shift','crew',w.guild]]],
  [{[first]:1,wood:10,stone:6},[[w.trades,'Take the northern charter','pin','north'],[n>=2,'Settle a second guild','crew','fisher'],[built(w,'deck')||built(w,'canopy'),'Build a pile deck or pavilion with B']]],
  [{keel:1,barrel:1,gold:8},[[w.lit,'Light the harbour beacon'],[c.sales,'Deliver a contract','trade','north'],[adept,'Train an adept','crew',w.guild]]],
  [{pane:2,chain:2,pitch:2,gold:15},[[c.members[rivalGuild(w)],'Recruit '+artisans[rivalGuild(w)].name,'crew',rivalGuild(w)],[allies>=2,'Earn 3 trust at two ports ('+Math.min(2,allies)+'/2)','pacts'],[built(w,'smithy'),'Raise a forge with B']]],
  [{keel:3,pane:3,pitch:3,chain:3,barrel:3,gold:24},[[n===5,'Seat all five guilds ('+n+'/5)','crew'],[master,'Train a master','crew'],[allies===3,'Earn 3 trust at every port ('+allies+'/3)','pacts'],[c.sales>=6,'Deliver six contracts ('+Math.min(6,c.sales)+'/6)','trade']]]
 ]
 const step=steps[chapter]
 if(!step)return null
 const [cost,tasks]=step
 return {...chapters[chapter],cost,tasks,why:tasks.find(([met])=>!met)?.[1]||''}
}

// A season advances with actual sales, never with wall time. One open bill
// per harbor, shared by all players. Every buyer also takes ordinary stores.
export const seasons=[
 {name:'Ice out',boom:'north',premium:5,weather:'New crews need boats',pace:0},
 {name:'Herring run',boom:'bell',premium:6,weather:'A glut of fish draws buyers',pace:-5},
 {name:'Long nights',boom:'wick',premium:7,weather:'Lamp oil is scarce',pace:-7},
 {name:'High water',boom:'north',premium:8,weather:'Floods strand the carts',pace:-10},
 {name:'The gathering',boom:'bell',premium:8,weather:'The nets come in for winter',pace:-12},
 {name:'First snow',boom:'wick',premium:9,weather:'The last boats head home',pace:-15}
]
const requests={
 north:[
  ['A roof for the exiles',{wood:8},{pitch:1},{stone:7,food:2}],
  ['Lanterns for the quay',{ore:4},{pane:2},{wood:12,stone:6}],
  ['Feed the longboats',{food:5},{barrel:2},{ore:5,wood:8}],
  ['Replace the sluice',{stone:10},{chain:2},{food:5,wood:7}],
  ['A race to the bar',{wood:12},{keel:2},{ore:6,stone:8}],
  ['The toll house',{ore:3,stone:6},{pane:1,barrel:1},{food:4,wood:10}]
 ],
 bell:[
  ['The broken weir',{stone:8},{keel:1},{food:5,wood:4}],
  ['A wedding flotilla',{wood:10},{pane:1,pitch:1},{food:6,ore:3}],
  ['Anchors for the nets',{ore:4},{chain:1},{food:5,stone:8}],
  ['Smoke for the shoals',{wood:8},{pitch:2},{food:6,ore:2}],
  ['Mud in the channel',{stone:10},{keel:1,chain:1},{food:5,wood:12}],
  ['The island wake',{wood:6,ore:2},{barrel:2},{food:6,stone:10}]
 ],
 wick:[
  ['Storm shutters',{wood:9},{pane:1},{ore:5,stone:5}],
  ['The keeper’s supper',{food:4},{barrel:1},{ore:4,wood:6}],
  ['Caulk the tender',{wood:6,stone:4},{pitch:2},{ore:5,food:4}],
  ['Winter moorings',{wood:8},{chain:1,keel:1},{stone:12,ore:4}],
  ['A second reflector',{stone:12},{pane:2},{ore:5,wood:8}],
  ['A watch till dawn',{food:3,wood:4},{barrel:1,pitch:1},{ore:6,stone:7}]
 ]
}
export const season=w=>seasons[Math.floor(w.council.sales/4)%seasons.length]
export function prize(w){
 const purse=w.council.stage>=4?{gold:24,ore:10}:{gold:12,ore:5}
 if(w.council.colors?.[2])for(const key in wares)purse[key]=1
 return purse
}
export function portLock(w,id){
 if(id==='north'&&!w.trades)return 'Visit North Landing and accept the charter with E'
 if(!w.trades&&!w.found?.[id==='bell'?'ship':'light'])return 'Take the northern charter or search '+ports[id].name
 return ''
}
export function offer(w,id){
 const c=w.council,f=c.ports[id],s=season(w)
 const [name,cost,fine,reward]=requests[id][f.sales%requests[id].length]
 const premium=s.boom===id?s.premium:0
 const cleared={north:'thorn',bell:'cinder',wick:'rook'}[id]
 const escort=w.encounters?.[cleared]?.cleared?2:0
 const gold=7+premium+escort+(f.trust>=3?2:0)+(w.route&&id==='north'?3:0)+(built(w,'keep')?2:0)
 const bonus=c.ally==='north'?{wood:(reward.wood||0)+4,gold:2}:{gold:0}
 if(c.colors?.[0])bonus.ore=(reward.ore||0)+2
 return {name,cost,fine,reward:{...reward,...bonus,gold:gold+bonus.gold},
  premium,escort,time:(id==='north'?48:54)+s.pace+(w.lit?4:0),
  extra:Object.values(fine).reduce((a,b)=>a+b,0)*8}
}
export function crossing(w,p,id,fine,ferry){
 const c=w.council,deal=offer(w,id)
 const reward={...deal.reward,gold:deal.reward.gold+(fine?deal.extra:0)-(ferry?5:0)}
 return {name:deal.name,cost:fine?{...deal.cost,...deal.fine}:deal.cost,reward,
  seconds:ferry?(w.route?38:58)-(c.colors?.[1]?12:0):deal.time,
  why:portLock(w,id)||(c.ports[id].cargo?'Already laden':
   fine&&!c.stage?'Finish the sail loft':ferry&&c.stage<3?'Launch the night ferry':
   !ferry&&!departure(w,p,id)?'Pack at the south landing or a distant hall':'')}
}
// The Red Sails earn one pennant on every run, two if they arrive first.
// Running honest cargo builds alliances. Taking an exclusive bounty cuts a
// rival port out of the sale and upsets its artisans unless they have sworn.
export function receipt(w,id,bounty){
 const c=w.council,load=c.ports[id].cargo
 const late=!load.ferry&&w.time>load.end
 return {late,points:load.ferry?0:Number(load.fine)+(late?0:1),red:late?2:1,
  reward:{...load.reward,gold:load.reward.gold+(bounty?8:0)},
  trust:bounty?0:load.ferry?1:2}
}
export const standing=n=>n>=5?'Kin':n>=3?'Ally':n>=1?'Friend':'Stranger'
export function accord(w,id){
 const c=w.council,f=c.ports[id]
 return {cost:{gold:c.ally?10:5},why:c.ally===id?'Treaty in force':f.trust<3?'Earn 3 trust here':''}
}
export function relief(w,id){
 const f=w.council.ports[id]
 return {cost:({north:{food:3,wood:5},bell:{wood:6,stone:4},wick:{wood:5,food:3}})[id],
  why:portLock(w,id)||(f.trust>=2?'Further trust takes a delivery':'')}
}
export function imports(w,p,id,k){
 const f=w.council.ports[id],near=inPort(p,id)
 const price=k==='ore'?7:9
 return {reward:{[k]:k==='ore'?4:1},cost:{gold:price+(near?0:3)-(f.trust>=3?2:0)-(f.trust>=5?1:0)},why:portLock(w,id)}
}

// A character can learn all patterns, but can take only one tool into the
// field at a time. Track skill gains from play, never client-reported counts.
export const patterns={
 logging:{name:'The river tooth',guild:'forester',cost:{pitch:2,chain:1,gold:8},desc:'Every trunk you split yields four more timber.'},
 mining:{name:'Prospector’s loupe',guild:'glass',cost:{pane:2,chain:1,gold:8},desc:'One extra iron for every two ranks of mining.'},
 fighting:{name:'Iron ransom',guild:'smith',cost:{chain:2,pitch:1,gold:8},desc:'Recover four extra crowns for each foe you defeat.'},
 sailing:{name:'The trawling hook',guild:'fisher',cost:{barrel:2,keel:1,gold:8},desc:'Haul in a ration for every two ranks of sailing.'},
 building:{name:'The long square',guild:'boatwright',cost:{keel:2,pane:1,gold:8},desc:'An extra crew works on your plans every half second while you are here.'}
}
export function heirloom(w,p,key){
 const {cost,guild}=patterns[key],owned=p.council?.learned[key]
 return {cost:owned?{}:cost,why:p.council?.tool===key?'Equipped':owned?'':w.council.stage<3?'Launch the night ferry':
  !(w.council.members[guild]?.level>=2)?'Train '+artisans[guild].name+' to adept':
  p.skills[key]<3?'Reach '+key+' rank 3':!atHall(w,p)?'Forge at a hall or citadel':''}
}

// Winning a new course flies its colors on the fleet permanently. Best
// times are tracked separately since the target falls on each return.
export const flags=[
 ['Silver thread','Two extra iron on every contract.'],
 ['Night sail','Hired ferries arrive 12 seconds sooner.'],
 ['Convoy bell','A season win brings one of each guild ware.']
]
const routes=[
 ['The silver circuit',['north','wick','bell'],{pane:2,keel:1,barrel:1},{gold:30,ore:9,wood:16}],
 ['The lantern watch',['wick','north','bell'],{chain:2,pitch:1,pane:1},{gold:32,food:12,stone:20}],
 ['The last convoy',['bell','wick','north'],{barrel:2,keel:1,chain:1},{gold:36,stone:24,ore:10}]
]
export function regatta(w){
 const c=w.council,index=c.runs%routes.length
 const [name,order,cost,reward]=routes[index]
 const time=[85,79,74][index]-Math.min(20,Math.floor(c.runs/3)*4)
 return {index,name,order:[...order,'home'],cost,reward,time,medal:{gold:18,pane:1,keel:1}}
}
// A crew can meet at a bell, or come back for the signal after a disconnect.
// Posting a character at each destination doesn't count as sailing the leg.
export function relay(w,p){
 const race=w.council.race
 if(!race)return null
 const {order}=regatta(w)
 const from=order[race.leg-1]||'home',to=order[race.leg]
 const carrying=!p||p.council?.relay===race.stamp
 return {from,to,carrying,target:carrying?to:from}
}
export function councilObjective(w,p){
 const c=w.council
 if(!c||!w.guild)return ['Free waters','Open the council  ·  G']
 if(c.race){
  const {carrying,target}=relay(w,p),goal=berth(target)
  const task=!carrying?'Join the relay at '+goal.name:p&&inPort(p,target)?'Ring the bell now':'Ring at '+goal.name
  return ['Three Bells',task+'  ·  G',goal]
 }
 const loads=portIds.filter(k=>c.ports[k].cargo&&!c.ports[k].cargo.ferry)
 const id=p?loads.find(k=>inPort(p,k)&&hasCargo(p,k,c.ports[k].cargo))||
  loads.find(k=>hasCargo(p,k,c.ports[k].cargo))||loads[0]:loads[0]
 if(id&&p&&!hasCargo(p,id,c.ports[id].cargo))return ['Collect freight','Visit a hall or the south landing  ·  G',berth('home')]
 if(id)return [c.ports[id].cargo.name,p&&inPort(p,id)?'Deliver cargo now  ·  G':'Deliver at '+ports[id].name+'  ·  G',berth(id)]
 const next=project(w)
 return next?[next.name,(next.why||'Fund the project')+'  ·  G']:
  ['Free fleet',regatta(w).name+'  ·  G',berth('home')]
}

// Each change in demand brings another decision to the hall. There is no
// penalty for leaving a letter unanswered. Both outcomes are in the open.
const letters=[
 ['The empty pier','Ansel','The Red Sails offer good silver to use our only dry quay. My people are still unloading by hand.',
  ['Lend it to the families','north',{wood:6},{food:3},1],['Lease it to the Red Sails','bell',{}, {gold:12},-2]],
 ['The silver shoal','Fenna','Herring thick enough to walk on, and a gale two days away. Salt the catch or send the boats out again?',
  ['Put up winter stores','wick',{barrel:1},{food:12},0],['Set more nets','bell',{keel:1},{gold:6},2]],
 ['A light on the reef','Silas','We have one spare flame. The merchant pilots want a channel light. The island children want it in the school.',
  ['Light the school','wick',{pane:1},{ore:7},1],['Sell it to the pilots','north',{wood:4},{gold:14},-1]],
 ['The bridge goes out','Torren','The old road is gone. Do we haul the stranded grain by river or let the Red Sails take the job?',
  ['Rig a ferry','bell',{pitch:1,wood:6},{food:8},2],['Sell them the soundings','north',{}, {gold:16},-2]],
 ['A widow’s share','Mira','A crew lost on the shoals leaves five families a timber claim. The glassworks will take it today for half its value.',
  ['Buy them out fairly','bell',{gold:9},{wood:28},1],['Broker the sale','north',{food:3},{pane:2},0]],
 ['Last ship home','Elin','Ice on the ropes already. Dispatch a last boat for the smiths or winter the crews on the island?',
  ['Bring them home','north',{keel:1,chain:1},{gold:14},2],['Send winter fuel','wick',{wood:12},{ore:9},0]]
]
export function petition(w){
 const c=w.council
 if(!c.stage||!w.trades)return null
 const [name,from,text,...options]=letters[seasons.indexOf(season(w))]
 return {name,from,text,choices:options.map(([title,port,cost,reward,point])=>({title,port,cost,reward,point}))}
}

export function reserve(w,id){
 const m=w.council.members[id],item=Object.keys(artisans[id].gather[1])[0]
 const goal={wood:24,stone:24,ore:10,food:12}[item]
 const why=w.council.stage<2?'Finish the long jetty':!m.sworn?'Seal a personal oath':''
 return {item,goal,why}
}

export const hasCargo=(p,id,load)=>load&&!load.ferry&&p.council?.bills?.[id]===load.stamp
