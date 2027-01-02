import {perk} from './growth.js'
import {cutAt,cutCourse} from './cuts.js'
import {trained} from './handStories.js'
import {tiers} from './ladder.js'
import {legendary} from './legendParts.js'
import {rank,muster,quarterPrice} from './officers.js'
import {weatherAt} from './skies.js'
import {founders,settled} from './peoples.js'
import {relative} from './bridgePlan.js'
import {fairways,crossings} from './roads.js'
import {bearingIce,iceHeight,iceState} from './ice.js'

// Dimensions are metres at the waterline, speeds m/s, bearings clockwise from north.
// The same figures drive the loft, the fitter's estimate and the server's integrator.
export const pi=Math.PI, tau=2*pi
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const offset=(a,x,z)=>({x:a.x+x*Math.cos(a.yaw)-z*Math.sin(a.yaw),z:a.z+x*Math.sin(a.yaw)+z*Math.cos(a.yaw)})
export const nearest=(a,list)=>list.reduce((b,c)=>!b||range(a,b)>range(a,c)?c:b,null)
// A cutter off the bow may be after another crew.
export function pursuer(s,enemies){
 let near=null
 if(s?.active)for(const e of enemies)if(e.chasing===s.id&&e.hp>0&&(!near||range(s,e)<range(s,near)))near=e
 return near
}
// Keep the save keys of the lofts. The speed engraved on a hull is the
// maximum through the water in mph. The helm and chart work in metres.
export const hulls={
 raft:{name:'Raft',tier:1,role:'cargo',people:'human',mph:10,wood:1,metal:0,kind:'small',cost:0,
  L:6.6,B:3.4,H:.34,turn:44,mass:6,hp:65,guns:0,hands:2,cargo:3,draft:.16,oared:true,masts:[],cut:{castle:0,bow:9,bluff:.12,tail:.01,sheer:0,plain:true},
  desc:'Lashed logs. Plenty of room for stone.'},
 dugout:{name:'Dugout Canoe',tier:1,role:'speed',people:'elf',mph:15,wood:2,metal:0,kind:'small',cost:8,
  L:6.8,B:2.24,H:.36,turn:68,mass:2,hp:60,guns:0,hands:2,cargo:1,draft:.18,oared:true,masts:[],cut:{castle:0,tail:.82,sheer:1.6,plain:true},
  desc:'One trunk. Slips between reefs.'},
 canoe:{name:'Heavy Canoe',tier:2,role:'war',people:'orc',mph:22,wood:3,metal:2,kind:'small',cost:16,
  L:9.6,B:2.72,H:.49,turn:56,mass:5,hp:110,guns:0,hands:6,cargo:2,draft:.26,oared:true,masts:[],cut:{castle:0,tail:.74,sheer:1.8,plain:true},
  desc:'High ends keep the bow dry. Carries six.'},
 skiff:{name:'Row-Skiff',tier:2,role:'speed',people:'human',mph:25,wood:4,metal:3,kind:'small',cost:24,
  L:8.5,B:3.08,H:.56,turn:59,mass:5,hp:95,guns:0,hands:4,cargo:4,draft:.32,oared:true,masts:[],cut:{castle:0,tail:.25,sheer:.68,plain:true},
  desc:'Two pairs of sweeps. Short enough to turn in a creek.'},
 swift:{name:'Sloop',tier:3,role:'speed',people:'human',mph:35,wood:5,metal:4,kind:'small',cost:0,
  L:14,B:4.2,H:1.3,turn:39,mass:19,hp:155,guns:2,hands:8,cargo:2,masts:[[-.08,13.6]],
  desc:'First sail and first siege bow. Aim for their rigging.'},
 trader:{name:'Trade Cog',tier:4,role:'cargo',people:'human',mph:40,wood:7,metal:6,kind:'cargo',cost:130,
  L:21,B:6.9,H:2.1,turn:27,mass:49,hp:265,guns:3,hands:14,cargo:8,tall:true,masts:[[-.11,18],[.27,12]],
  desc:'High quarters and a dry hold.'},
 mackinaw:{name:'Swift Cutter',tier:4,role:'speed',people:'elf',mph:50,wood:8,metal:7,kind:'fast',cost:90,
  L:12,B:3.7,H:1.05,turn:50,mass:11,hp:105,guns:1,hands:4,cargo:2,draft:.8,masts:[[-.2,12.8],[.12,9.6]],rake:.22,cut:{castle:.5,sheer:1.3,plain:true},
  desc:'A light helm and a fine entry.'},
 scow:{name:'Raider Longship',tier:4,role:'war',people:'orc',mph:45,wood:7,metal:6,kind:'war',cost:145,
  L:20,B:6.2,H:1.35,turn:27,mass:40,hp:245,guns:1,hands:22,cargo:13,draft:.9,fore:-.29,masts:[[-.316,15],[.17,15.6]],
  cut:{castle:.5,bow:4.6,bluff:.55,tail:.16,sheer:.5,keel:.66,flat:.42,waist:.6,plain:true},open:{at:-.02,w:.23,d:.115},
  desc:'Shoal keel and extra boarders.'},
 schooner:{name:'Skirmish Caravel',tier:5,role:'speed',people:'elf',mph:60,wood:10,metal:9,kind:'fast',cost:280,
  L:25,B:5.2,H:1.5,turn:35,mass:31,hp:205,guns:3,hands:14,cargo:4,masts:[[-.17,19.5],[.11,21]],cut:{castle:.6,bow:1.8,tail:.46},
  desc:'A long waterline and a cloud of canvas.'},
 tug:{name:'Iron-Barge',tier:5,role:'war',people:'dwarf',mph:51,wood:9,metal:8,kind:'steam',cost:430,
  L:18,B:5.85,H:1.56,turn:37,mass:52,hp:390,guns:1,hands:18,cargo:11,draft:1.35,fore:-.26,steam:true,plant:'tug',need:'forge',masts:[[-.34,8.2]],
  cut:{castle:.63,bow:3.55,bluff:.6,tail:.19,sheer:.61,waist:.81,flat:.48},house:{at:-.014,w:.298,d:.15},
  desc:'Catapult, heavy bow cannon and a tow worth 40% extra.'},
 barge:{name:'Reaver Galley',tier:5,role:'war',people:'orc',mph:55,wood:9,metal:8,kind:'war',cost:320,
  L:24,B:7.4,H:1.5,turn:21,mass:68,hp:390,guns:1,hands:28,cargo:24,draft:1,fore:-.17,masts:[[-.25,17.5]],
  cut:{castle:.5,bow:5.5,bluff:.5,tail:.14,sheer:.42,keel:.62,flat:.38,waist:.62,plain:true},open:{at:.035,w:.25,d:.15},ram:true,sweeps:true,
  desc:'Pull hard on the sweeps. Strike with the bronze beak.'},
 brig:{name:'Lake Brig',tier:5,role:'cargo',people:'human',mph:54,wood:10,metal:9,kind:'war',cost:260,
  L:25,B:6.35,H:2.05,turn:30,mass:62,hp:305,guns:5,hands:20,cargo:16,masts:[[-.22,18],[.1,21]],
  desc:'Sixteen cargo spaces below five guns a side.'},
 heron:{name:'Wind-Runner',tier:6,role:'speed',people:'elf',mph:70,wood:13,metal:12,kind:'fast',cost:620,
  L:19,B:4.35,H:1.45,turn:34,mass:24,hp:350,guns:2,hands:16,cargo:3,masts:[[-.23,15.4],[.07,20.8]],rake:.26,
  desc:'Raked yards and a cedar keel for the long reach.'},
 frigate:{name:'Frigate',tier:6,role:'war',people:'human',mph:64,wood:12,metal:11,kind:'war',cost:880,
  L:37,B:8.9,H:2.7,turn:22,mass:122,hp:600,guns:9,hands:36,cargo:8,tall:true,masts:[[-.27,23],[.01,28],[.27,20]],cut:{castle:1.5,bow:1.95,tail:.32},
  desc:'Nine ports a side. Holds her course in a gale.'},
 liner:{name:'Ironclad Ice-Breaker',tier:6,role:'war',people:'dwarf',mph:59,wood:13,metal:12,kind:'steam',cost:1060,
  L:38,B:8.65,H:2.22,turn:18,mass:141,hp:495,guns:2,hands:29,cargo:32,draft:1.65,fore:-.242,steam:true,plant:'liner',need:'master',guard:1.85,tall:true,masts:[[-.34,12.1],[.27,9.8]],
  cut:{castle:1.62,bow:2.85,bluff:.61,tail:.23,sheer:.75,waist:.93,flat:.5},house:{at:-.01,w:.268,d:.16},breaker:true,
  desc:'An iron shoe rides up on the ice and crushes it.'},
 gunscow:{name:'War-Hulk',tier:6,role:'war',people:'orc',mph:58,wood:11,metal:10,kind:'war',cost:720,
  L:19,B:6.7,H:1.4,turn:30,mass:54,hp:620,guns:4,hands:36,cargo:3,draft:.95,masts:[[-.07,9.5]],
  cut:{castle:.5,bow:4.2,bluff:.55,tail:.2,sheer:.45,keel:.68,flat:.42,plain:true},ram:true,twins:true,
  desc:'Twin catapults and an iron ram.'},
 longbarge:{name:'Merchant Galleon',tier:6,role:'cargo',people:'human',mph:56,wood:11,metal:10,kind:'cargo',cost:680,
  L:34,B:9.8,H:1.9,turn:16,mass:128,hp:540,guns:2,hands:14,cargo:44,draft:1.25,fore:-.22,masts:[[-.31,20],[.24,15]],
  cut:{castle:.6,bow:6.5,bluff:.46,tail:.12,sheer:.36,keel:.6,flat:.34,waist:.66,plain:true},open:{at:-.015,w:.27,d:.16},
  desc:'Half a town goes in the front and the other half behind it.'},
 sovereign:{name:'Deep-Water Sovereign',tier:7,role:'speed',people:'elf',mph:75,wood:14,metal:13,kind:'fast',cost:1280,
  L:32,B:8.7,H:2.8,turn:29,mass:96,hp:700,guns:7,hands:32,cargo:16,tall:true,sealed:true,masts:[[-.25,21],[0,26],[.28,17]],cut:{castle:1.75,bow:2.12,tail:.27},
  desc:'Sealed below the waterline against the Gral.'},
 crown:{name:'Man-o’-War',tier:7,role:'war',people:'human',mph:69,wood:15,metal:14,kind:'war',cost:1450,
  L:50,B:11.4,H:4.15,draft:2.46,turn:22,mass:198,hp:930,guns:11,lower:11,hands:52,cargo:6,tall:true,masts:[[-.275,34],[0,41],[.255,31]],cut:{bow:2.45,bluff:.55,tail:.22,sheer:.4,flat:.38,waist:1.34},
  desc:'A flagship with a high gallery and oak ribs two feet thick.'},
 packet:{name:'Runed Airship',tier:7,role:'cargo',people:'dwarf',mph:62,wood:15,metal:15,kind:'steam',cost:1580,
  L:31,B:6.9,H:1.8,turn:25,mass:84,hp:610,guns:2,hands:16,cargo:30,draft:1.2,fore:-.2,steam:true,plant:'airship',guard:1.75,masts:[[-.33,13]],
  cut:{castle:.7,bow:2.6,tail:.24,sheer:.7,keel:.75},house:{at:.02,w:.23,d:.17},airship:true,need:'master',
  desc:'Bring one Relic alloy for the lift rune at High-Anchor. Keep clear of storms.'},
}
for(const h of Object.values(hulls)){
 h.speed=h.mph*.44704
 h.type='Tier '+h.tier+' · '+h.people+' · '+h.role
}
// How much room she takes up beside something, paddle boxes and all.
export const beamOf=h=>h.B+2*(h.guard||0)
// Only the lake fleet commissions a two-decker. Keep her out of the
// catalogue walked by yards, berths and starter fleets.
Object.defineProperty(hulls,'twodeck',{value:{
 name:'Two-decker',tier:7,people:'human',role:'war',type:'Ship of the line',enemy:true,L:51.8,B:13,H:4.65,turn:15,mass:278,hp:1100,speed:14,guns:11,lower:11,hands:72,cargo:12,tall:true,
 masts:[[-.275,32],[0,39],[.255,30]],cut:{castle:2.42,bow:2.45,bluff:.55,tail:.22,sheer:.4,flat:.38,waist:1.34}
}})
Object.defineProperty(hulls,'dreadnought',{value:{
 name:'Dreadnought',tier:7,people:'human',role:'war',type:'Three-decker',enemy:true,L:60,B:14.4,H:6.2,turn:13,mass:361,hp:1200,speed:12,guns:12,lower:24,hands:80,cargo:12,tall:true,
 masts:[[-.279,38],[0,46],[.261,35]],cut:{castle:2.65,bow:2.48,bluff:.55,tail:.216,sheer:.31,flat:.42,waist:1.37}
}})
// Reinforced hemp resists shot. Cambric favours speed over strength.
const sailBolts=tiers.slice(1).map(({cloth},i)=>{
 const tier=i+1,speed=Math.ceil(tier*.8),guard=tier*3
 return [cloth.key,{...cloth,tier,name:'T'+tier+' · '+cloth.name,cost:2+tier*(tier+3),
  drive:1+speed/100,damage:1-guard/100,desc:cloth.region+' · +'+speed+'% sail speed, '+guard+'% less rigging damage.'}]
})
export const fittings={
 rig:{
  lug:{name:'Lake rig',cost:0,desc:'Balanced sail plan. The short yards answer quickly to the helm.'},
  lateen:{name:'Raked lateens',cost:14,desc:'Long triangular sails for beating upwind. +14% turn, weaker on a run.'},
  square:{name:'Broad yards',cost:22,desc:'Broad squares. +23% running speed, slower to tack.'}},
 cloth:{
  linen:{name:'Flax canvas',cost:0,desc:'Strong, forgiving and easy to patch.'},
  silk:{name:'Fine cambric',cost:12,drive:1.11,damage:1.5,desc:'+11% speed. Takes 50% more rigging damage.'},
  hemp:{name:'Tarred hemp',cost:9,drive:.96,damage:.5,desc:'Halves rigging damage. Costs 4% speed.'},
  ...Object.fromEntries(sailBolts)},
 frame:{
  cedar:{name:'Red cedar',cost:0,desc:'Light planking for a fast, clean entry.'},
  reedbark:{name:'Reed-bark plating',cost:0,desc:'+22% hull strength. Light as cedar.'},
  iron:{name:'Iron girdle',cost:20,desc:'+35% hull strength. Lower top speed, slower turns and slower acceleration.'},
  krakenplate:{name:'Kraken arm plating',cost:0,desc:'+28% hull strength, and a monster’s blows land a quarter lighter. Light as cedar.'},
  beak:{name:'Bronze ram',cost:16,desc:'Reinforced prow. Triple collision damage on a bow strike.'}},
 battery:{
  saker:{name:'Lake saker',cost:0,reach:240,load:4.6,dmg:22,v:205,desc:'Balanced bronze gun with a broad firing arc.'},
  drake:{name:'Short drake',cost:13,reach:150,load:3.8,dmg:32,v:178,desc:'A heavy close-range punch. Get alongside.'},
  basilisk:{name:'Long basilisk',cost:24,reach:360,load:6.4,dmg:28,v:268,desc:'Long, accurate iron guns. Slow to reload.'}},
 deck:{
  bolt:{name:'Siege crossbow',cost:0,reach:190,load:1.6,dmg:13,v:165,desc:'Cuts sailcloth and brings down diving Krell.'},
  falcon:{name:'Bow cannon',cost:12,reach:300,load:3,dmg:23,v:275,desc:'Long-range solid shot. Aim ahead of a turning target.'},
  pot:{name:'Catapult',cost:20,reach:220,load:5.6,dmg:25,v:84,desc:'Lobs burning pitch in a high arc. Blast radius 14 m.'}},
 stern:{
  fog:{name:'Smoke screen',cost:0,load:28,desc:'Hide for ten seconds or until you fire.'},
  keg:{name:'Fire casks',cost:14,load:14,desc:'Drop a floating powder charge. Detonates within 18 m of an enemy.'},
  claw:{name:'Chain claw',cost:19,load:18,desc:'Drag a pursuer within 145 m under a tangle of hooks. Breaks rigging.'}},
 hold:{
  shop:{name:'Field forge',cost:0,desc:'Three repair kits for each departure.'},
  locker:{name:'Powder room',cost:10,desc:'Twice the room for chain, grape and hot shot, and 12% faster reload. One repair kit.'},
  hammocks:{name:'Marine berths',cost:13,desc:'Four more marines and two repair kits.'},
  racks:{name:'Freight racks',cost:14,desc:'Three more cargo spaces. Two repair kits.'}},
}
export const liveries={
 human:['Human oak','#8b3321','#dda743','#edd096'],
 elf:['Elven ash','#266253','#d1d8a3','#f2ebcd'],
 dwarf:['Dwarven pine','#223444','#ce8b37','#dbab60'],
 orc:['Orcish hide','#3c2523','#e3cb98','#bc522e'],
 // Not for sale. It has to be taken off somebody.
 warden:['Warden brass','#302133','#efb747','#34283b'],
 pie:['Magpie','#15181d','#e9e3d2','#e6e0cf']
}
export const prows={yard:'Builder’s carving',human:'Hawk',elf:'Reed swan',dwarf:'Iron boar',orc:'Tusk'}
export const sails={yard:'Builder’s cloth',bands:'Stripes',chevron:'Chevrons',check:'Checks',plain:'Undyed'}
export const emblems={yard:'Builder’s mark',sun:'Rising sun',star:'North star',fir:'Pine bough',plain:'Plain',pie:'Magpie'}
export const spoils=k=>k==='pie'||k==='warden'||k==='reedbark'||k==='krakenplate'
// Round shot is ballast as much as anything, and there is always more of it.
// The rest is counted in broadsides, and bought by the lot.
export const ammo={
 round:{name:'Round',desc:'Hull shot',reach:1,dmg:1},
 chain:{name:'Chain',desc:'Cuts sails',reach:.8,dmg:.35,room:12,lot:4,cost:3,sold:'Two halves of a ball on a yard of chain. Brings down sails and slows her.'},
 grape:{name:'Grape',desc:'Sweeps decks',reach:.52,dmg:.25,room:12,lot:4,cost:3,sold:'A bag of iron walnuts. Close in, it empties a deck before you board.'},
 hot:{name:'Hot shot',desc:'Starts fires',reach:.92,dmg:.82,room:9,lot:3,cost:4,sold:'Round shot out of the oven. Sets her alight, and lights up the night.'}
}
export const salvageReach=p=>perk(p,'longHook')?60:42
export const special=Object.keys(ammo).filter(k=>ammo[k].lot)
export const lockerRoom=(s,k)=>ammo[k].room*(s.fit.hold==='locker'?2:1)
export const missing=(s,k)=>Math.max(0,lockerRoom(s,k)-(s.mag?.[k]||0))
export const priceOf=(k,n,s)=>n?quarterPrice(s,Math.max(1,Math.round(ammo[k].cost*n/ammo[k].lot))):0
export const refillCost=s=>special.reduce((n,k)=>{
 const lot=ammo[k].lot,m=missing(s,k)
 return n+Math.floor(m/lot)*priceOf(k,lot,s)+priceOf(k,m%lot,s)
},0)
export const orders={sheet:'Sailors',gun:'Gunners',pump:'Carpenters',steel:'Marines'}
export const orderInfo={sheet:'+10% speed and stronger oars',gun:'25% faster reload',pump:'Fight fire and mend the hull',steel:'Twice as strong on boarding'}
export const defaults={rig:'lug',cloth:'linen',frame:'cedar',battery:'saker',deck:'bolt',hold:'shop',stern:'fog',paint:'human',prow:'yard',sail:'yard',crest:'yard'}
export const knownKey=(t,k)=>typeof k==='string'&&Object.hasOwn(t,k)
export const fitKey=(s,includeBinding=true)=>[s.hull,!!s.powder,!!s.western,...Object.keys(defaults).map(k=>s.fit[k]),...s.raidFit?[s.raidFit,s.colour,s.raidTrim]:[],...includeBinding&&s.tideKnot?['silver-tears']:[],...s.figurehead?[s.figurehead]:[],...s.relics?[s.relics.bow,s.relics.stern,s.relics.lantern,s.relics.swivel,s.relics.siege]:[],...s.hunt?[s.hunt,s.post,s.ruse?.paint]:[]].join('/')
export const design=s=>({hull:s.hull,powder:s.powder,fit:{...s.fit},name:s.name})

// One atomic bill for the entire design. Paid parts can be swapped freely.
export function estimate(s,d){
 if(!knownKey(hulls,d?.hull)||hulls[d.hull].enemy||!d.fit||typeof d.name!=='string'||!/^[\p{L}\d '’-]{1,22}$/u.test(d.name)||!d.name.trim())return null
 const items=[],fit={}
 let cost=0
 function add(key,part){
  if(!part.cost||s.owned.includes(key))return
  items.push(key);cost+=part.cost
 }
 add(d.hull,hulls[d.hull])
 for(const [slot,table] of Object.entries({...fittings,paint:liveries,prow:prows,sail:sails,crest:emblems})){
  const k=d.fit[slot]
  if(!knownKey(table,k)||spoils(k)&&!s.owned.includes(k))return null
  fit[slot]=k
  add(k,table[k])
 }
 return {items,cost,fit,hull:d.hull,name:d.name.trim()}
}
// Hardware stays in the paid design. When there is no powder, ship
// the same bank on windlasses, including its paid reach and heavier heads.
const siege=Object.fromEntries(Object.entries(fittings.battery).map(([key,gun])=>[key,{...gun,name:'Siege crossbow',bow:true,desc:'Windlass bolts cut rigging and pierce hulls.'}]))
const heavyBow={...fittings.deck.falcon,name:'Heavy bow cannon',dmg:44}
const swivels={name:'Crow’s swivels',reach:132,load:1,dmg:4,v:218}
const thrower={...fittings.deck.pot,name:'Pitch thrower',reach:285,dmg:32}
const longGuns=Object.fromEntries(Object.entries(fittings.battery).map(([key,gun])=>[key,{...gun,reach:gun.reach*1.28,piercing:true}]))
export function specs(s){
 const h=hulls[s.hull],f=s.fit,heavy=f.frame==='iron',square=f.rig==='square',late=f.rig==='lateen'
 const powder=h.tier>=5&&(s.id<0?!s.western&&h.people!=='orc'&&h.people!=='elf':!!s.powder)
 const swivel=!h.oared&&s.ammo==='grape'&&s.mag?.grape>0&&legendary(s,'swivel')
 const pitch=!h.oared&&legendary(s,'siege')
 const deck=pitch||h.twins?'pot':h.plant==='tug'&&powder?'falcon':f.deck==='falcon'&&!powder?'bolt':f.deck
 const mass=h.mass*(heavy?1.26:1)+(f.battery==='basilisk'?1.1:.32)*h.guns+(f.deck==='pot'?1.3:.25)
 const skill=rank(s,'captain')
 const tusk=legendary(s,'ram')
 const silk=!h.oared&&!h.steam&&!s.racing&&legendary(s,'sails')
 return {...h,tusk,mass,broadside:h.guns+(s.hull==='crown'&&powder?h.lower:0),iceSkill:skill,hp:s.id<0&&s.raidFit&&s.rating||Math.round(h.hp*(heavy?1.35:f.frame==='reedbark'?1.22:f.frame==='krakenplate'?1.28:1)),speed:h.speed*(1+skill*.008)*(silk?1.22:h.steam||h.oared&&fittings.cloth[f.cloth]?.tier?1:fittings.cloth[f.cloth]?.drive??1)*(h.mass/mass)**.3,
  turn:h.turn*(1+skill*.015)*(h.steam?1:square?.87:late?1.14:1)*(h.mass/mass)**.42,hands:h.hands+(f.hold==='hammocks'?4:0),
  cargo:h.cargo+Math.ceil(rank(s,'quartermaster')/4)+(f.hold==='racks'?3:0),kits:f.hold==='shop'?3:f.hold==='locker'?1:2,
  stern:fittings.stern[f.stern||'fog'],deck,shot:h.plant==='tug'?fittings.deck.pot:powder?(legendary(s,'cannons')?longGuns:fittings.battery)[f.battery]:siege[f.battery],swivel,gun:swivel?swivels:pitch?thrower:h.plant==='tug'&&powder?heavyBow:fittings.deck[deck]}
}
// A bigger hold is worth more, but not as many times more as it is bigger.
export const travelCredit=(h,d)=>Math.round((8+d/1000*2.35)*(1+h.cargo**.8*.13)*(h.plant==='tug'?1.4:1))
// Close enough to throw lines across. The hands haul the two together after that.
// How long there is to give the hands on her deck an order, and how long it
// takes them to get there. What the others are doing is the clue: it answers to
// one order of the three, in the same place in the list.
export const clashTime=6.4,crossing=2.6
export const commands=[['Volley','into a crowd'],['Shields up','against bows, or a rush'],['Rush them','while they dither']]
export const tells=[
 ['They are bunching up by the mast, all in one piece','Shoulder to shoulder across the deck, like washing on a line','They have made a wall of themselves amidships'],
 ['Bows are coming up on the quarterdeck','Here they come, all at once, and shouting','Somebody has found the crossbows'],
 ['Two of them are arguing about who is in charge','They keep looking over their shoulders at the boat','They have stopped to look for their other shoe']]
export const grapple=70
export const flagship=s=>s.hunt==='warden'&&!s.post
// A dismasted flagship can still work her broadside. Hull damage or
// grape can silence the battery even with her sails intact.
export const boardable=s=>s.hp>0&&(s.ruse?!!s.ruse.broken:flagship(s)?s.hp<=s.rating*.18||s.crew<=16:
 s.id<0&&s.raidFit?s.hp<=s.rating*.16||s.crew<=specs(s).hands*.24||s.raidFit!=='dread'&&s.rig<=22:
 s.hp<=specs(s).hp*.38||s.crew<=specs(s).hands*.4||s.rig<=22)
export function boardCheck(s,e,now=0){
 if(!e||e.hp!=null&&!(e.hp>0)||e.fit&&!boardable(e))return {ok:false,why:'none',text:'Come within '+grapple+' m of a ship that is dead in the water'}
 const d=range(s,e)
 if(d>grapple)return {ok:false,why:'far',d,text:'Come within '+grapple+' m of a ship that is dead in the water'}
 const wait=s?.hooks>now?Math.ceil(s.hooks-now):0
 if(wait)return {ok:false,why:'hooks',d,wait,text:'Still clearing the hooks  ·  '+wait+' s'}
 if(e.ruse&&!e.ruse.hands?.includes(s?.id)||e.lock&&e.lock!==s?.id)return {ok:false,why:'lock',d,text:'Another crew has the lines'}
 return {ok:true,d}
}
// Seconds from the fatal hit until the keel disappears. The recovery
// action can still take a lone captain straight back to the yard.
export const sinkingTime=28
const playerWatch=s=>s.id>0&&!s.escort
// On a smaller hull give named hands the first hammocks. Those without
// a berth wait ashore for a refit instead of vanishing from the book.
export function fitWatch(s,h=specs(s)){
 if(!playerWatch(s)){s.crew=h.hands;return}
 const names=[...s.signed||[],...s.ashore||[]]
 s.crew=Math.min(h.hands,s.crew+(s.ashore?.length||0))
 if(names.length){
  s.signed=names.slice(0,s.crew)
  if(names.length>s.crew)s.ashore=names.slice(s.crew)
  else delete s.ashore
 }
}
export const supply=s=>{
 delete s.breaches;delete s.mastAt;delete s.mastSide;delete s.scorched
 // A new ship comes with her lockers full. After that they hold what was put in them.
 const h=specs(s),mag=Object.fromEntries(special.map(k=>[k,s.id<0?ammo[k].lot:Math.min(lockerRoom(s,k),s.mag?.[k]??lockerRoom(s,k))]))
 fitWatch(s,h)
 Object.assign(s,{rating:h.hp,hp:h.hp,rig:100,kits:h.kits,mag,ammo:'round',
  fire:0,repair:0,flood:0,breath:1,burst:false,ready:{left:0,right:0,deck:0,stern:0},shroud:0,fouled:0,board:null,brace:0})
}
export function builder(hull,port){
 if(hulls[hull].people&&hull!=='swift')return hulls[hull].people
 const town=founders(port)
 return hulls[hull].steam?'dwarf':settled.includes(town)?town:'human'
}
export function vessel(id,port,hull='swift'){
 const paint=builder(hull,port)
 const s={id,western:id<0&&port.x< -20000,name:'Daybreak',hull,fit:{...defaults,paint},port:port.id,known:[port.id],owned:[],total:0,prizes:0,victories:0,
  active:false,x:port.x,z:port.z,yaw:port.yaw||0,speed:0,sway:0,rudder:0,turn:0,heel:0,canvas:0,sail:0,oars:0,anchor:true,trim:null,
  order:'sheet',passage:false,pilot:false,warp:1,route:[],rev:0}
 if(id>0){muster(s);s.morale=75;s.crew=specs(s).hands}
 supply(s)
 return s
}
export const maxDock=85
export const tiedToPort=p=>p.ship?.bill?'Freight aboard':p.bale?'Market cargo aboard':''
export const gearNames=['Bare poles','Reefed','Cruising','Full sail'],steamNames=['Stopped','Slow ahead','Half ahead','Full ahead']
export const warpMax=32
export const windAt=t=>({yaw:wrap(.14+Math.sin(t/97)*1.14+Math.sin(t/29)*.25+Math.sin(t/5.8)*.045-.43*Math.cos(t/151)),speed:10+1.4*Math.sin(t/12)+.8*Math.cos(t/4)})
// windAt points downwind. Subtract the deck's velocity, including
// sideways leeway, in the ship's frame. Fast passage compresses time only.
export function apparentWind(s,wind){
 const rel=wind.yaw-s.yaw
 const side=Math.sin(rel)*wind.speed-(s.sway||0)
 const fore=Math.cos(rel)*wind.speed-(s.speed||0)
 return {rel:Math.atan2(side,fore),speed:Math.hypot(side,fore)}
}
// Hands on the sheets: a burst of speed for as long as they have the wind for it.
export const burst={push:1.46,spend:6.5,rest:10,again:.3}
// Local to the cloth. Neither gift changes weather for another vessel.
export function sailWind(s,t,yaw=s.yaw){
 const w=windAt(t)
 if(!s.racing){
  if(s.fairWind>t)w.speed=s.calm?0:17
  if(s.turnWind>t)w.yaw=yaw
 }
 return w
}
export function sailing(s,t,h=specs(s)){
 const w=sailWind(s,t),rel=wrap(w.yaw-s.yaw),run=(1+Math.cos(rel))*.5,reach=Math.abs(Math.sin(rel))
 const wanted=Math.sign(rel)*Math.min(75,Math.abs(rel)*31),trim=s.trim??wanted
 const efficiency=h.steam||h.oared?1:s.trim==null?.93:clamp(1.09-Math.abs(trim-wanted)*.009,.23,1.09)
 const polar=s.fit.rig==='square'?.15+1.08*run+.25*reach:s.fit.rig==='lateen'?.34+.46*run+.53*reach:.21+.79*run+.42*reach
 // The boarding master keeps a depleted watch at the braces.
 const crew=Math.max(playerWatch(s)?.8:0,1-(.34-.012*rank(s,'boarding'))*(1-s.crew/h.hands))
 // Between racing buoys it blows the same for everybody, from wherever is kindest.
 // The wind helps those who use it. It never leaves anybody standing.
 const pull=h.oared?1:h.steam?1.12:s.racing?1.06:w.speed===0?0:.76+.32*Math.min(Math.max(1.3,w.speed/10),polar*(.42+.58*w.speed/10))
 const skilled=s.stations?.trim&&s.trim!=null&&!h.steam?1+.08*clamp(1-Math.abs(trim-wanted)/15,0,1):1
 const top=(s.gripped>t?0:s.surge>t?1.6:1)*h.speed*(h.oared||h.steam||h.enemy?1:.797)*(h.iceSkill?1+.012*h.iceSkill*weatherAt(t,s.x,s.z).storm:1)*pull*efficiency*skilled*(.36+.64*s.rig/100)*crew*(s.order==='sheet'?1.1:1)*(s.gust>t?1.3:1)*(s.burst?h.sweeps?1.72:burst.push:1)
 return {wind:w,rel,trim,wanted,efficiency,skilled,top,crew,steam:!!h.steam}
}
export const damp=(a,b,r,dt)=>b+(a-b)*Math.exp(-dt*r)
// How fast she goes backwards. An engine only has to be put the other way
// round, and even a big ship under oars has to be able to leave a bad berth.
export const astern=(h,k=Math.sqrt(22/h.mass))=>h.oared?h.speed*.43:h.steam?Math.max(3.6*k,h.speed*(h.plant==='tug'?.42:.28)):Math.max(3.2,3.7*k)
// The helmsman gets leverage from sculling at low speed. Through-water
// velocity lags hull yaw, so hard over costs speed and throws the stern out.
// Work under the player's flag. Raiders and independently captained
// escorts retain their own balance. One hand can always fire a gun.
const manning=(s,h)=>!playerWatch(s)?1:
 (.35+.65*Math.min(1,s.crew/h.hands))*(1+(s.morale-75)/250)
// Even alone the skipper can tend the sheets, oars and a patch.
export const watchRate=(s,h=specs(s))=>Math.max(.55,manning(s,h))
export const repairRate=(s,h=specs(s))=>watchRate(s,h)*(trained(s,'seam')?1.2:1)
export const sheetRate=(s,h=specs(s))=>watchRate(s,h)*(trained(s,'kite')?1.15:1)
export const answering=(s,h,n=h.broadside)=>n?clamp(Math.round(n*manning(s,h)),1,n):0
export function watchLine(s,h=specs(s)){
 const guns=h.broadside?' · '+answering(s,h)+'/'+h.broadside+' guns per side':''
 return s.crew+'/'+h.hands+' hands · '+(s.morale<40?'Low':s.morale>=85?'High':'Content')+' morale '+Math.round(s.morale)+
  ' · '+Math.round(watchRate(s,h)*100)+'% work'+guns
}
export function drive(s,h,flow,helm,dt){
 const anchor=s.anchor||!!s.board,k=Math.sqrt(22/h.mass),row=s.oars*flow.crew*(s.order==='sheet'?1.25:1)
 const rudder=anchor?0:helm
 // The wheel moves first, then the whole hull follows. Keep the quicker
 // corrections used by the pilot on confined channels.
 const wheel=!h.oared&&legendary(s,'wheel')
 const gain=wheel&&!s.pilot?1.2:1
 const response=clamp(3.65*Math.sqrt(k),2.9,4.45)*gain
 s.rudder=damp(s.rudder,rudder,s.pilot?6.4*k+2:response*1.23,dt)
 // Shorten sail between the walls. Crosswind on full canvas can swing
 // the stern onto the bank even when the pilot holds the centre line.
 const reef=s.pilot&&!h.oared&&!h.steam&&cutAt(s.x,s.z)
 s.canvas=damp(s.canvas,anchor||row<0?0:reef?Math.min(s.sail,1)/3:s.sail/3,(2.2*k+.9)*sheetRate(s,h),dt)
 const side=flow.steam||h.oared||flow.wind?.speed===0?0:Math.sin(flow.rel)*s.canvas,v=s.speed
 // She turns tightest at a jog, and widest with everything set.
 const rate=gain*h.turn*pi/180*s.rudder*(.5+.5*clamp(Math.abs(v)/4.5,0,1))*(1-.3*clamp((v/h.speed-.55)/.95,0,1))*(v<-.45?-1:1)
 s.turn=damp(s.turn,anchor?0:rate,s.pilot?(rudder?5.4:6.6)*k+.5:response,dt)
 s.yaw=wrap(s.yaw+s.turn*dt)
 const push=(s.fouled>0?.15:1)*flow.top*s.canvas+(row>0?row*3.4*k/(1+Math.max(v,0)*.15):row*astern(h,k))
 // Stopping is a matter of anchors and oars. Getting going is a matter of
 // weight: canvas can only pull so hard, however much of it there is.
 const accel=anchor?(s.board||Math.abs(v)<1.2?2.4*k+.7:anchorDrag(k)+.72*(1-clamp((Math.abs(v)-1.2)/3,0,1))):row<0?1.3*k+.75:s.burst?.6*k+.2:push>v?.3*k+(playerWatch(s)&&!s.pilotage?.14:.08):.42*k+.13
 const drag=1/(1+.42*Math.abs(s.turn)+.03*Math.abs(s.sway))
 const to=damp(v,anchor?0:push*drag,accel,dt)
 // A heavy hull still gathers way in seconds, not minutes. Steam pulls
 // hardest from a standstill. So do the prize ships. Other crews,
 // and a skipper taking her off a pier, handle her gently.
 const own=(playerWatch(s)||!!s.ruse)&&!s.pilotage,pull=(own?Math.max(1.3*k,1+.42*k)*(s.burst?1.85:1):(s.burst?2.4:1.3)*k)*(h.plant==='tug'?1.65:own&&h.steam?1.35:1)
 s.speed=v>=0&&to>v?Math.min(to,v+pull*dt):to
 // The stern steps out on a hard turn and comes back as she straightens.
 const drift=wheel?.34-.22*clamp((flow.wind.speed-8)/10,0,1):.5
 s.sway=damp(s.sway,anchor?0:side*drift-v*s.turn*.4,2.7*k+.2,dt)
 s.heel=damp(s.heel,clamp(-side*.13-v*s.turn*.038,-.34,.34),2.7*k+.3,dt)
 // Cap the track, including sideways motion and bursts. Old light
 // hulls retain their faster lines up to the lake limit.
 const limit=h.enemy?75*.44704:h.mph*.44704
 const ratio=limit/Math.hypot(s.speed,s.sway)
 if(ratio<1){s.speed*=ratio;s.sway*=ratio}
 return offset(s,s.sway*dt,-s.speed*dt)
}
export const loadTime=(s,bank,h=specs(s))=>(bank==='deck'?h.gun:h.shot).load*(1-.014*rank(s,'gunner'))*(s.order==='gun'?.75:1)*(s.fit.hold==='locker'?.88:1)*(1+.65*(1-s.crew/h.hands))*(trained(s,'bell')?.9:1)
// Where along her a gun stands. A cargo boat keeps hers forward, clear of the hold.
export const gunAt=(h,i)=>(((i%h.guns+.5)/h.guns-.5)*(h.fore?.2:.53)+(h.fore||0))*h.L
export function portX(h,z){
 const t=z*2/h.L,c=h.cut
 return h.B*.5*(t<0?(1-(-t)**c.bow)**c.bluff:1-c.tail*t**2.3)
}
// The two torsion engines sit outboard, one forward, one aft.
export function tower(h,e){
 const z=e*.255*h.L
 return [e*(portX(h,z)+.27),h.H+6.56,z]
}
export const muzzle=(h,bank,i=0)=>bank==='deck'&&h.twins?tower(h,i?1:-1):
 bank==='deck'?[0,h.H+1.45,-h.L*.395-.85]:
 [(bank==='left'?-1:1)*(h.lower?portX(h,gunAt(h,i)):h.B*.48)+.65*(bank==='left'?-1:1),h.H+(h.lower>h.guns&&i>=2*h.guns?-3.28:i>=h.guns?-1.64:.68),gunAt(h,i)]
export const direction=(s,bank)=>s.yaw+(bank==='left'?-pi/2:bank==='right'?pi/2:0)
export const traverse=bank=>bank==='deck'?pi:.62
export function solution(s,bank,point){
 const h=specs(s),deck=bank==='deck',weapon=deck?h.gun:h.shot
 const max=weapon.reach*(deck?1:ammo[s.ammo].reach)
 const base=direction(s,bank),angle=point?wrap(bearing(s,point)-base):0
 return {max,weapon,angle,yaw:base+clamp(angle,-traverse(bank),traverse(bank)),distance:point?clamp(range(s,point),6,max):max}
}
// How high a shot climbs on its way over d metres.
export const loft=(kind,d)=>kind==='pot'?Math.max(9,d*.26):Math.max(.6,d*.052)
// Where every gun of a bank stands and where each of its shots will come down.
// The guide on the water and the guns themselves both ask here.
export function volley(s,bank,point,h=specs(s)){
 const aim=solution(s,bank,point),mid=offset({...s,yaw:aim.yaw},0,-aim.distance),n=answering(s,h,h.oared?0:bank==='deck'?h.twins&&!h.swivel?2:1:h.broadside)
 const guns=Array.from({length:n},(_,i)=>{
  const k=bank==='deck'?0:gunAt(h,i)*.8
  return {i:bank==='deck'&&h.swivel?aim.angle<0?2:3:i,to:{x:mid.x-Math.sin(s.yaw)*k,z:mid.z+Math.cos(s.yaw)*k}}
 })
 return {...aim,guns,mid}
}

const anchorDrag=k=>clamp(.34*k+.16,.39,.57)
// A ship reaches a mark when it enters this circle. Give the helm
// time to react before the server takes the mark off the chart.
export const shipArrival=35
// Allow two seconds to reach the anchor. At full speed drag is weakest,
// so using it for the whole stop leaves a little water beyond the bow.
export function brakeCue(chart,s,h,goal,pin){
 if(s.anchor||s.aground||s.pilotage||s.speed<=2)return ''
 const stop=s.speed*(2*(s.warp||1)+1/anchorDrag(Math.sqrt(22/h.mass)))+h.L/2
 if(!channel(chart,s,offset(s,0,-stop),draught(h)+.25))return 'Shoals ahead'
 return goal&&range(s,goal)<=stop+(pin&&range(pin,goal)<1?shipArrival:0)?'Destination close':''
}

export const draught=h=>h.draft??.7+h.L*.055

// Survey every accepted leg with the same bottom that moves the hull.
// The grid is only a cheap way to find candidates. Check both ends too:
// either can be the departure in a reverse search.
export function channel(chart,a,b,need,step=1.5){
 const n=Math.max(1,Math.ceil(range(a,b)/step))
 for(let i=0;i<=n;i++){
  if(!(chart.height(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)<=-need))return false
 }
 return true
}
// Long West Arm passages can have over a hundred soundings on the
// bends alone. The chart and the helm must accept the same courses.
export const maxWaypoints=160
export function plot(chart,start,end,h=hulls[start.hull]||hulls.swift){
 const need=draught(h)
 if(!chart.water(end.x,end.z)||!channel(chart,start,start,need)||!channel(chart,end,end,need))return []
 const through=h.tier<=4&&cutCourse(start,end,(a,b)=>channel(chart,a,b,need,.5))
 if(through)return through
 // A maintained channel can carry a keel under the leaves but fail
 // the extra offshore depth margin of the open-lake search. Sound the
 // actual beam on a short approach through an opening.
 if(range(start,end)<220&&crossings.some(o=>range(o.channel,start)<120&&range(o.channel,end)<120&&relative(o,start).across*relative(o,end).across<0)){
  const half=beamOf(h)/2+1
  const clear=(a,b)=>{
   const yaw=bearing(a,b)
   return [-half,0,half].every(d=>channel(chart,offset({...a,yaw},d,0),offset({...b,yaw},d,0),need))
  }
  if(clear(start,end)){
   const path=fairways(start,[{x:end.x,z:end.z}],beamOf(h),clear)
   if(path.length)return path
  }
 }
 const west=end.x<start.x&&end.x<-28000
 for(const reverse of [west,!west]){
  const a=reverse?end:start,b=reverse?start:end
  // A shoal can close both a 60 m grid and its half steps. Offset the
  // soundings on a final pass through the narrows.
  for(const hop of Math.min(start.x,end.x)<-28000?[120,60,30,45]:[120,60]){
   let path=search(chart,a,b,hop,need,false)
   if(!path.length)continue
   if(!path.every((q,i)=>channel(chart,path[i-1]||a,q,need))){
    path=search(chart,a,b,hop,need,true)
    if(!path.length)continue
   }
   const route=reverse?[...path.slice(0,-1).reverse(),{x:end.x,z:end.z}]:path
   const guided=fairways(start,route,beamOf(h),(a,b)=>channel(chart,a,b,need))
   if(guided.length<=maxWaypoints){
    if(guided.length)return guided
    continue
   }
   // Long runs through the narrows can have a sounding at every grid
   // point. Remove only straight-through marks, sounding the combined
   // leg again with the same keel before accepting the shortcut.
   const compact=[start]
   for(const q of guided){
    while(compact.length>1){
     const a=compact.at(-2),b=compact.at(-1)
     if(range(a,b)+range(b,q)-range(a,q)>1e-7||!channel(chart,a,q,need))break
     compact.pop()
    }
    compact.push(q)
   }
   if(compact.length-1<=maxWaypoints)return compact.slice(1)
  }
 }
 return []
}
const berth=14
function search(chart,start,end,hop,need,fine){
 const depth=chart.fast||chart.height,water=Math.max(need+.35,hop===120?4:2.5)
 const safe=(x,z)=>depth(x,z)<(hop===120?-4.6:-1.9)
 const clear=(a,b,near=false)=>channel(chart,a,b,near?need:water,fine?1.5:near?3:10)
 // The laser found the reefs, and their tips are sharp. A long leg leaves
 // each of them a few metres to either side of the hull.
 const roomy=(a,b)=>{
  if(!clear(a,b))return false
  const l=range(a,b)||1,x=(b.z-a.z)/l*berth,z=(a.x-b.x)/l*berth
  return clear({x:a.x+x,z:a.z+z},{x:b.x+x,z:b.z+z})&&clear({x:a.x-x,z:a.z-z},{x:b.x-x,z:b.z-z})
 }
 const dest={x:end.x,z:end.z}
 if(roomy(start,end))return [dest]
 const open=[],cost=new Map(),done=new Set()
 function offer(node){
  let i=open.length
  while(i){
   const p=(i-1)>>1
   if(open[p].f<=node.f)break
   open[i]=open[p];i=p
  }
  open[i]=node
 }
 function take(){
  const top=open[0],bottom=open.pop()
  if(open.length){
   let k=0
   while(k*2+1<open.length){
    let c=k*2+1
    if(open[c+1]?.f<open[c].f)c++
    if(open[c].f>=bottom.f)break
    open[k]=open[c];k=c
   }
   open[k]=bottom
  }
  return top
 }
 offer({x:start.x,z:start.z,u:0,v:0,key:0,g:0,f:0})
 const most=hop<=45?60000:18000
 while(open.length&&done.size<most){
  const q=take()
  if(done.has(q.key))continue
  done.add(q.key)
  if(range(q,end)<hop*1.55&&(clear(q,end)||range(q,end)<hop*.65&&clear(q,end,true))){
   const path=[dest]
   for(let a=q;a;a=a.prev)path.push({x:a.x,z:a.z})
   const route=[]
   for(let i=path.length-1;i>0;){
    let next=i-1
    // Expand a visible leg exponentially, then bisect its last interval.
    // This keeps very long open-water runs linear in the number of samples.
    let low=i-1
    for(let step=2;next>0;step*=2){
     low=Math.max(0,i-step)
     if(!roomy(path[i],path[low]))break
     next=low
    }
    while(next-low>1){
     const mid=(next+low)>>1
     if(roomy(path[i],path[mid]))next=mid
     else low=mid
    }
    route.push(path[next]);i=next
   }
   return route
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const u=q.u+i,v=q.v+j,key=u+2048*v
   if(done.has(key))continue
   const x=q.x+i*hop,z=q.z+j*hop
   if(!safe(x,z)||chart.height(x,z)>-water)continue
   // Short strides can creep along a shore, where a long one could not.
   if(hop===30&&!(safe(x+berth,z)&&safe(x-berth,z)&&safe(x,z+berth)&&safe(x,z-berth)))continue
   const g=q.g+(i&&j?1.4142:1)*hop
   if(cost.get(key)<=g)continue
   const p={x,z,u,v,g,key,f:g+Math.hypot(end.x-x,end.z-z)*1.12,prev:q}
   if(!clear(q,p)&&(q.prev||!clear(q,p,true)))continue
   offer(p);cost.set(key,g)
  }
 }
 return []
}

// Lower the ladder to ice alongside, including a ship caught offshore
// while her captain was logged out. Don't cross a lead to get to it.
export function iceLanding(chart,s){
 if(!iceState(chart))return
 const gap=specs(s).B*.5+1.2
 for(const a of [gap,-gap]){
  const p=offset(s,a,0)
  if(bearingIce(chart,p.x,p.z))return {...p,y:iceHeight,yaw:s.yaw+Math.sign(a)*pi/2}
 }
}
export function beach(chart,s){
 if(!s.active||!s.anchor||Math.abs(s.speed)>.65||s.fire||s.board)return false
 return !!iceLanding(chart,s)||shoreBy(chart,s,pi)
}
// Land close enough to row to, within so many radians of the bow.
function shoreBy(chart,s,arc=pi){
 for(const d of [60,43,27,14])for(let i=0;i<40;i++){
  const a=i*tau/40;if(Math.abs(wrap(a-s.yaw))>arc)continue
  if(!chart.water(s.x+d*Math.sin(a),s.z-d*Math.cos(a)))return true
 }
 return false
}
