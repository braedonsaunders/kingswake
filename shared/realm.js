import {purse} from './stores.js'
// Stories live here, never in the save or in a client-submitted price.
// A port owns its court, its export and one resident's unfinished business.
import {ports} from './harbors.js'
import {supplies} from './kit.js'
import {marches} from './marches.js'
import {goods,crafts,built} from './rules.js'

export const shores=Object.fromEntries(ports.map(p=>[p.id,p]))
export const ids=Object.keys(shores)
export const isPort=id=>typeof id==='string'&&Object.hasOwn(shores,id)
export const realmHelp='Meet a resident for a favour, buy a parcel at market or petition the court. Carry letters in person. Friends can collect another copy where the letter began. The crew shares stores, verdicts and the succession.'
export const houses={
 keel:{name:'Free Keels',color:'#79cab5',seat:'west',motion:'Seat the ferrymen',
  law:'Every quay elects a pilot for a year. The chair passes from boat to boat.',
  benefit:'Each parcel sold abroad brings 2 more crowns.',
  ending:'By the second ballot there are seventeen different spellings of Gannet. She borrows the king’s pen to draw a bird. At first light she has the doors taken off the audience chamber. Two of them make a good table for the quay.'},
 march:{name:'Iron March',color:'#f29a72',seat:'rook',motion:'Crown Lady Vey',
  law:'The forts swear to one queen. The barrier chains go to the forges. She takes the first six links for her guard.',
  benefit:'The forts lift tolls. Gear and supply orders cost 2 fewer crowns.',
  ending:'Vey takes her oath standing in a wash tub. An old law says her feet must touch the lake. The garrison laughs until she calls for their arrears of pay to be brought out of the vaults. A long line of mothers comes forward.'},
 light:{name:'Lantern Vow',color:'#f0ce86',seat:'saint',motion:'Keep the vacancy',
  law:'The abbeys hold the seal in trust. Any hungry shore may draw on a royal storehouse.',
  benefit:'Relief boats earn 3 crowns.',
  ending:'They move the chair to the hospital landing. For a week nobody sits in it. Then a man with a shattered knee, waiting for a boat home, puts his foot on the cushion. The abbess brings him the matching stool.'}
}
const person=([name,title,look])=>({name,title,look})
const town=(house,bench,court,market,local,petition,work,cost,deed,done,
 [ware,input,staple,near,far,line],item)=>({
 house,bench,court:person(court),market:person(market),local:person(local),
 petition,work,cost,deed,done,ware,input,staple,near,far,line,item
})
// Portrait direction, hair, complexion and headwear are assigned by hand.
// The same people also witness petitions brought here from other ports.
export const towns={
 west:town('keel','The Oar Court',
  ['Kit Gannet','First pilot','braid silver 1 cap'],
  ['Osric Grey','Beach auctioneer','fork black 2 hat'],
  ['Nell Hake','Ferry cook','coil copper 0 scarf'],
  'See those oars along the wall? One for every boat still missing out of High-Anchor. I turn them blade down when I hear good news.',
  'Raise a board for the missing',{wood:4},'hall','Three families have chalked their new berths beside the old ones.',
  ['Cedar bailers',{food:2},'wood','cairn','lamp','Take one in either hand. A man bailing hard puts a fine price on a good handle.'],'dressing'),
 oak:town('keel','The Coppice',
  ['Moss Pellar','Reeve of stumps','beard chestnut 2 bare'],
  ['Hester Wick','Raft measurer','crop silver 1 cap'],
  ['Dory Pell','Maul maker','braid black 2 bare'],
  'An oak takes a man’s whole life. When we vote on cutting one, a child gets the last word. Mine said yes before I’d finished speaking.',
  'Fence the seed grove',{stone:5,wood:2},'oak','Sprouts are up through the old axe handles.',
  ['Bent knees',{wood:4},'wood','thorn','drift','Look for the crook where root meets trunk. Cut a knee out of straight plank and it splits on the first hard beaching.'],'axe'),
 veil:town('light','The Floating Chapter',
  ['Ulla Greyfen','Reed mother','veil dark 3 hood'],
  ['Dar Willet','Leech keeper','crop black 0 bare'],
  ['Bess Flint','Fen midwife','coil silver 2 hood'],
  'In the west reeds even a whisper will set a bittern going. When the patrol comes we fill our mouths with water. Try yelling an order then.',
  'Float a birthing room',{wood:6,food:1},'deck','The cradle swings on a line between two rafts. Nobody sleeps, but everyone gets a turn.',
  ['Wound moss',{food:2},'food','oak','elm','Hang the sacks in the rigging. One wet corner and the whole lot begins to grow.'],'dressing'),
 thorn:town('march','The Barbed Gate',
  ['Lord Thorn','Baron of the weir','fork silver 1 mail'],
  ['Silke Haw','Booth farmer','braid black 3 hat'],
  ['Jon Brack','Gate drummer','crop copper 0 cap'],
  'A crown is a promise to pay. The king died owing this garrison eleven months. Until I see the coin, everything with wheels pays at my gate.',
  'Pay the gate widows',{gold:6},'thorn','One by one the widows take their stools out of the toll line.',
  ['Pike heads',{ore:2},'ore','veil','cairn','The guards want six feet of ash behind these. The eel men want ten. Guess who pays on time.'],'coat'),
 cairn:town('keel','The Bench of Stones',
  ['Jan Sedge','Weigher in common','coil black 2 hat'],
  ['Bram Tilt','Small weights','beard copper 0 cap'],
  ['Lark Cotton','Ballad printer','crop silver 3 scarf'],
  'All our weights are stones off the bottom, with a cut through the middle. I keep one half. The other half goes to a woman who hates me.',
  'Reset the public scales',{ore:2,stone:3},'cairn','A fishwife weighs the weigher’s dinner and sends a boy running for the difference.',
  ['Stamped weights',{stone:4},'stone','west','salt','Throw a weight overboard? Bring me up a stone from the same bed and we’ll bargain.'],'wedge'),
 elm:town('march','The Elm Assize',
  ['Lord Alder','Master of road warrants','crop dark 1 mail'],
  ['Nan Plumb','Army sutler','veil chestnut 1 cap'],
  ['Giles Fir','Prison tailor','fork black 3 bare'],
  'I keep the road shut. I have seen what an army eats in a single mile. Think hard about whose army you’ll let through first.',
  'Fit a ferry for prisoners',{wood:5,ore:2},'elm','A guard has to count the returning shackles. He keeps losing his place.',
  ['Waxed capes',{food:2},'food','west','ash','Red side out for the forts. Brown side for slipping past them. Keep the ties under your chin.'],'bow'),
 lamp:town('light','The Long Wick',
  ['Els Catlow','Mistress of lights','braid copper 0 diadem'],
  ['Tom Little','Chimney blower','beard silver 2 bare'],
  ['Sola Vir','Night tender','crop black 2 scarf'],
  'The first light we ever sold is still burning. We send a new glass up every spring. There are a hundred years of broken ones at the foot of that rock.',
  'Glaze the low light',{stone:5,wood:3},'lamp','Boats can pick out the lower channel by the green bubble in the glass.',
  ['Green chimneys',{stone:4},'stone','saint','rook','A chimney should ring high when you tap it. Hear that? That’s a whole winter indoors.'],'oil'),
 saint:town('light','Hospice of the Wake',
  ['Mother Linnet','Abbess of Sturgeon’s Gate','veil silver 2 hood'],
  ['Albi Lamb','Guest brother','crop dark 3 hood'],
  ['Rufus Clay','Grave digger','beard dark 1 cap'],
  'Old Orra, who founded this house, went out on the ice for a stranger. When people ask what became of the stranger I point at the front door. They still come in all day.',
  'Lay a floor in the fever ward',{wood:7,food:2},'beacon','For the first time the beds stand on dry boards. It smells like a new boat.',
  ['Winter tonics',{food:2},'food','salt','white','One drop makes a grown man curse. Two and he remembers his mother’s name for him.'],'stew'),
 salt:town('light','The Brine Lease',
  ['Vanna Tin','Steward of salt','coil silver 3 diadem'],
  ['Sim Senn','Cask broker','fork chestnut 1 hat'],
  ['Adel March','Pickler','braid dark 0 cap'],
  'Our salt came overland. Now we boil down old pickle and knock the white bloom off cellar walls. My cuffs taste of a fortune.',
  'Repair the brine pans',{ore:3,wood:2},'smithy','The last winter barrel goes to the hospice at cost.',
  ['Pickled eggs',{food:2},'food','lamp','kiln','A keg for the outbound crews. Send back the vinegar. I’ll know if you’ve added lake water.'],'stew'),
 kiln:town('march','The Brick Moot',
  ['Mag Crowle','Kiln captain','crop silver 0 mail'],
  ['Arthur Loam','Clay treader','beard black 2 scarf'],
  ['Pip Cole','Brick counter','coil copper 1 bare'],
  'Four men tried to buy my vote with a house in High-Anchor. I asked them who made the house. Lovely silence.',
  'Line the communal oven',{stone:7,wood:2},'kiln','A loaf the size of a bolster is going round on a plank.',
  ['Firebrick',{stone:5},'stone','ash','pine','We mark each course on the end. Any fool can put the oven back together. Have you met our sergeant?'],'drill'),
 rook:town('march','The Black Perch',
  ['Lady Vey','Marshal of the north','braid black 2 mail'],
  ['Ames Drake','Ransom clerk','crop copper 0 hat'],
  ['Hollis Row','Falconer','fork silver 1 hood'],
  'I stood at the king’s right hand for twenty years. When he fell they took his rings, his horse, his very teeth. I took the payroll.',
  'Endow the empty saddles',{gold:7,food:1},'rook','A silver penny hangs on the harness of every rider lost on the road.',
  ['Raven fletching',{wood:4},'ore','ash','crown','Rooks moult by the thousand up on the north shore. You’d swear the snow had gone bad.'],'bow'),
 white:town('light','House of the Climb',
  ['Orrin Chime','Warden of steps','beard silver 0 hood'],
  ['Rain Crow','Pilgrim outfitter','braid chestnut 2 cap'],
  ['May Dove','Stone carver','crop dark 3 bare'],
  'The lords climb on their knees in full view of the lake. Behind the stairs is a perfectly good path. I came up that way today.',
  'Set the worn treads',{stone:8,ore:1},'keep','A procession of people on crutches makes the climb before breakfast.',
  ['Chalk votives',{stone:4},'stone','crown','tarn','We make them hollow so the poorest pilgrim can have as big a saint as the richest.'],'wedge'),
 crown:town('light','The Vacant Chair',
  ['Clemency Vale','Keeper of the keys','veil silver 1 diadem'],
  ['Odo Penn','Palace purveyor','fork black 2 hat'],
  ['Iris Quill','Royal laundress','coil black 0 scarf'],
  'On the morning he died I laid out two spoons. For twenty years we set a place for an heir. Now I have a drawer full of silver and nobody to feed.',
  'Open the palace kitchens',{food:4,wood:4},'crown','The first apprentice back in the city makes a pan of buns in the shape of little boats.',
  ['Cutlery rolls',{ore:2},'food','white','saint','One fork missing. Always the little one for fruit. I suspect there’s a chest of them under the palace floor.'],'glass'),
 bell:town('keel','The Echo Chamber',
  ['Fara Nine','Voice of the blowers','coil copper 2 hat'],
  ['Colm Rust','Scrap buyer','beard dark 3 cap'],
  ['Joy Bell','Chime tuner','braid silver 1 bare'],
  'A vote here is a note struck on a glass. A good quarrel can last all evening. We had a beautiful one in the spring over a privy.',
  'Hang a fog bell',{ore:3,wood:3},'bell','When the wind is east the sound reaches past the palace gardens.',
  ['Singing bowls',{stone:4},'ore','pine','rook','Pack a sock inside each one. Otherwise the boat will hum all the way along the eastern shore.'],'oil'),
 pine:town('march','The Mast Yard',
  ['Hart Oxley','Surveyor of pines','beard copper 0 hat'],
  ['Dot Kett','Rosin grader','veil black 2 scarf'],
  ['Will Tern','Tree climber','crop chestnut 1 bare'],
  'My predecessor marked every straight pine for the king. I kept the crooked ones. When the snow came down it was my trees that held it.',
  'Buy out the timber marks',{gold:5,wood:4},'pine','Little squares of bark sail out into the bay. The royal cuts are gone.',
  ['Spar blanks',{wood:5},'wood','tarn','bell','The south wind here puts a bow in a growing tree. Turn the bow forward when you step the mast.'],'axe'),
 tarn:town('keel','The Rush Parliament',
  ['Tamsin Gill','Elected eel wife','braid black 3 scarf'],
  ['Bay Red','Trap mender','fork copper 0 cap'],
  ['Win Reed','Decoy painter','coil dark 2 hood'],
  'Our lane markers float. When a tax boat comes we pull up the whole street and tow it three bends south.',
  'Weave a nursery for fry',{wood:4,food:2},'tarn','A pike as long as my arm noses the netting and goes away hungry.',
  ['Rush mattresses',{wood:4},'food','kiln','bell','Keep one aboard. Even wet through, it’ll hold a head above water.'],'dressing'),
 drift:town('keel','The House of Strays',
  ['Pike Summer','Salvage judge','fork chestnut 1 hat'],
  ['Lew Hart','Wreck bidder','crop silver 3 bare'],
  ['Rue Moss','Ship’s fiddler','veil dark 0 scarf'],
  'Anything washed up belongs to the finder. People own themselves. That last part took us a small war with the forts.',
  'Mark a shelter for castaways',{stone:5,food:2},'drift','An upturned red hull shelters six men, two dogs and a large, affronted goose.',
  ['Salvaged blocks',{wood:4},'wood','elm','kiln','Each pulley off a different wreck. Rig them together and you’ve got the beginnings of a navy.'],'stew'),
 ash:town('march','The Cinder Table',
  ['Edra Flint','Provost of iron','crop copper 2 diadem'],
  ['Old Kitto','Nail seller','beard silver 1 hood'],
  ['Ren Ash','Apprentice founder','braid chestnut 3 cap'],
  'Count the sparks on my sleeves. Each is a little burn where a man of rank has leaned across my anvil and told me how to do my work.',
  'Cast fire buckets',{ore:2,wood:5},'ash','A bucket passes hand to hand. By sundown everyone on the spit knows the drill.',
  ['Clench nails',{ore:2},'ore','rook','drift','Drive a bent nail twice. Bend a cold nail once. Ask to see my thumb if you want the rest of the lesson.'],'steel')
}
export function realmNPC(id,role){
 return isPort(id)&&['market','court','local'].includes(role)?towns[id][role]:null
}

// Approximate kilometres under sail, including headlands. Measured over
// the province's pilot routes in both directions. Use the longer track for
// the market quote. This stays independent of the vessel and navigator.
const crossings={
 west:{oak:5,veil:6.7,thorn:7.6,cairn:18.9,elm:8.4,lamp:20.3,saint:25.8,salt:25.3,kiln:29.5,rook:40.7,white:50.5,crown:58.2,bell:66.2,pine:54.2,tarn:41.9,drift:18.6,ash:33},
 oak:{veil:2.5,thorn:4.2,cairn:22.3,elm:11.7,lamp:23.8,saint:29.2,salt:28.6,kiln:33.2,rook:43.9,white:53.3,crown:62,bell:69.6,pine:57.6,tarn:45.1,drift:21.9,ash:36.1},
 veil:{thorn:6.9,cairn:23.8,elm:13.5,lamp:26,saint:30.9,salt:30.4,kiln:35,rook:46.6,white:54.8,crown:63.8,bell:71.9,pine:59.2,tarn:46.7,drift:23.5,ash:38.1},
 thorn:{cairn:24.2,elm:13.6,lamp:25.6,saint:30.9,salt:30.5,kiln:35.3,rook:47,white:54.8,crown:63.4,bell:71.2,pine:59.4,tarn:46.7,drift:23.7,ash:38.3},
 cairn:{elm:10.7,lamp:6.6,saint:18.8,salt:18.8,kiln:27.3,rook:35.7,white:44.3,crown:52.9,bell:62.6,pine:50.2,tarn:37.4,drift:14.8,ash:28.1},
 elm:{lamp:12.2,saint:17.5,salt:17.2,kiln:21.7,rook:32.4,white:41.4,crown:50.4,bell:58.1,pine:45.9,tarn:33.4,drift:10.5,ash:24.7},
 lamp:{saint:15.5,salt:15.5,kiln:24.5,rook:32.4,white:41.6,crown:50.1,bell:60.9,pine:47.7,tarn:34.9,drift:14.3,ash:24.7},
 saint:{salt:10.5,kiln:22.6,rook:28.6,white:37.5,crown:45.2,bell:55.2,pine:44.2,tarn:31.6,drift:14.4,ash:20.1},
 salt:{kiln:14.9,rook:18.4,white:28.2,crown:35.9,bell:45.8,pine:36,tarn:23,drift:11.3,ash:10.7},
 kiln:{rook:17,white:20.9,crown:30.2,bell:37.2,pine:24.6,tarn:12,drift:11.4,ash:10.8},
 rook:{white:15.9,crown:21.4,bell:34.5,pine:27.1,tarn:17.6,drift:24.1,ash:7.8},
 white:{crown:10.2,bell:18.7,pine:12.9,tarn:11,drift:32,ash:18.1},
 crown:{bell:17,pine:19.2,tarn:20.9,drift:40.6,ash:25.8},
 bell:{pine:18,tarn:25,drift:48,ash:37.3},
 pine:{tarn:12.7,drift:35.8,ash:27},
 tarn:{drift:23.2,ash:15},
 drift:{ash:16.3}
}
export const distanceKm=(a,b)=>a===b?0:crossings[a]?.[b]??crossings[b]?.[a]??directKm(a,b)
export const directKm=(a,b)=>Math.hypot(shores[a].x-shores[b].x,shores[a].z-shores[b].z)/1000
export const bundle=cost=>Object.entries(cost).map(([k,n])=>n+' '+(n===1?({gold:'crown',food:'ration'})[k]||goods[k].toLowerCase():goods[k].toLowerCase())).join(' · ')
export function missing(p,cost){
 const lack={}
 for(const [k,n] of Object.entries(cost))if(!(purse(p,k)>=n))lack[k]=n-(purse(p,k)||0)
 return Object.keys(lack).length?'Need '+bundle(lack):''
}
const cleared=(w,id)=>w.province.encounters?.['road-'+id]?.cleared
export const deedBook={
 hall:['Raise a hearth hall',w=>built(w,'cottage')],
 deck:['Raise a pile deck',w=>built(w,'deck')],
 beacon:['Raise a harbour light',w=>built(w,'beacon')],
 smithy:['Build a forge',w=>built(w,'smithy')],
 keep:['Raise a citadel',w=>built(w,'keep')],
 garden:['Plant a kitchen garden',w=>built(w,'garden')],
 ...Object.fromEntries(marches.map(c=>[c.port.id,['Clear the bandit camp near '+c.port.name,w=>cleared(w,c.port.id)]]))
}
export const chapter=id=>towns[id].house
export const sealCount=(r,h)=>Object.keys(r.seals).filter(k=>!h||chapter(k)===h).length
export const influence=(r,h)=>(r.voice[h]||0)+sealCount(r,h)
export const disposition=n=>n>=2?'Loyal':n<=-2?'Offended':n===0?'Neutral':n>0?'Friendly':'Uneasy'
export const rank=f=>['Stranger','Welcome','Trusted','Sworn friend','Family'][Math.min(4,f)]
export function regard(r,id){
 const mediated=Object.keys(r.tales).some(k=>stories[k].to===id&&r.tales[k].choice===2)
 return Math.min(4,Math.min(2,r.calls[id]||0)+Number(!!r.seals[id])+Number(!!r.tales[id]?.closed)+
  Number(r.tales[id]?.choice!=null)+Number(mediated))
}
export function petition(w,id,p){
 const r=w.realm,t=towns[id],[how,met]=deedBook[t.deed],credit=!!met(w)
 const cost=credit?{}:t.cost
 return {credit,how,cost,why:r.seals[id]?'Seal held':credit?'':
  !regard(r,id)?'Deliver a parcel here or answer the resident’s favour':missing(p,cost)}
}
export function toll(w,id){
 const r=w.realm,fort=shores[id].kind==='fort'
 if(r.seals[id]||fort&&(r.rule==='march'||deedBook[towns[id].deed][1](w)))return 0
 return Math.max(0,Number(fort)+Number(influence(r,chapter(id))<=-2)-Number(fleetPort(r)==='pilots'))
}
export const openRealmState=()=>({rev:0,voice:{keel:0,march:0,light:0},calls:{},seals:{},tales:{},shrines:{},rule:'',sales:0,store:{},log:[]})
export const traveler=()=>({seen:[],letters:{},friends:[],bale:null,track:'',delivered:0})
export function counter(w,p,id){
 const t=towns[id],r=w.realm,f=regard(r,id),duty=toll(w,id)
 const key=t.item,kit=supplies[key],item=kit||crafts[key]
 const price=(kit?4:({bow:9,axe:10,glass:10,steel:13,coat:14,drill:14})[key])+duty
 const cost={gold:Math.max(2,price-Number(p.realm?.friends.includes(id))-(r.rule==='march'?2:0))}
 const block=!kit&&p.gear?.[key]?'Already equipped':''
 const why=block||(!kit&&!r.seals[id]&&!p.realm?.friends.includes(id)?'Earn the court seal or hear the resident’s ending':'')||missing(p,cost)
 return {duty,order:{key,cost,why,name:item.name,desc:item.desc,batch:kit?.batch}}
}
// Each market tide lasts three completed deliveries. Sign a fixed price before
// leaving the quay. Neither a tariff nor another crew's sale can change it.
export const tide=r=>Math.floor(r.sales/3)%3
export function quote(w,p,id,route,coin=false){
 const t=towns[id],r=w.realm,to=t[route],levy=toll(w,id)
 const discount=Number(influence(r,t.house)>=2||!!r.seals[id])
 const cost=coin?{gold:4+levy-discount}:{...t.input,...(levy?{gold:levy}:{})}
 const fair=(ids.indexOf(to)+tide(r))%3===0?2:0
 const bonus=(r.rule==='keel'?2:0)+Number((p.realm?.friends.length||0)>=3)
 const pay=6+Math.min(7,Math.floor(distanceKm(id,to)/5))+fair+bonus
 return {from:id,to,cost,pay,fair,why:p.realm?.bale?'Deliver or store your current parcel':missing(p,cost)}
}
export function sale(w,bale,id,relief=false,p){
 const {from,to,pay}=bale,back=id===from,match=id===to
 const reward=back?bale.cost:relief?w.realm.rule==='light'?{gold:3}:{}:{gold:match?pay:2}
 if(!back&&!relief&&match&&fleetPort(w.realm)==='commons')reward.food=1
 if(match&&!back&&!relief&&p){
  const gift=welcome(p,id)
  for(const [key,n] of Object.entries(gift||{}))reward[key]=(reward[key]||0)+n
 }
 return {back,match,reward,why:relief&&back?'Relief needs a different shore':''}
}

export function nextLetter(r,p,id){
 const tale=r.tales[id],story=stories[id]
 if(!tale||tale.closed)return {at:id,role:'local',title:tale?'Hear the ending':'Meet '+towns[id].local.name}
 const answered=tale.choice!=null,from=answered?story.to:id,to=answered?id:story.to
 const carry=p.realm?.letters[id]===(answered?2:1)||p.district===from
 return !carry?{at:from,role:answered?story.role:'local',title:'Collect a copy'}:
  {at:to,role:answered?'local':story.role,title:answered?'Bring word home':'Speak to '+towns[to][story.role].name}
}
export const finished=r=>Object.values(r.tales).filter(t=>t.closed).length
export const rites=['west','saint','ash','white']
export function succession(r,h){
 const tasks=[
  ['Read the four testimonies',Object.keys(r.shrines).length,rites.length],
  ['Earn court seals',sealCount(r),5],
  ['Bring answers home',finished(r),2]
 ]
 if(h)tasks.push([houses[h].name+' seals',sealCount(r,h),2])
 const unmet=tasks.find(([,n,goal])=>n<goal)
 return {tasks,why:r.rule?'The succession is settled':unmet?unmet[0]+' · '+unmet[1]+'/'+unmet[2]:
  h&&influence(r,h)<0?'Restore '+houses[h].name+' to neutral with relief or seals':''}
}
const nearest=(from,list)=>list.reduce((best,id)=>!best||distanceKm(from,id)<distanceKm(from,best)?id:best,'')
export function objectiveFor(w,p,key){
 const r=w?.realm,a=p?.realm
 if(!r||!a)return null
 const here=isPort(p.district)?p.district:a.seen.at(-1)||'west'
 if(key==='bale'&&a.bale)return [towns[a.bale.from].ware,'Sell at '+shores[a.bale.to].name,a.bale.to,'market']
 if(key==='moths'){
  const {end,target,carry,role}=convoyStep(r,p)
  if(!end)return ['The moth boats',p.district===target?'Speak to '+towns[target][role].name:
   (carry?'Escort to ':'Join at ')+shores[target].name,target,role]
 }
 if(key?.startsWith('table-')){
  const id=key.slice(6)
  if(Object.hasOwn(tables,id)&&!supper(p,id).chosen&&!supper(p,id).absent.length)
   return [tables[id].name,'Supper in '+shores[id].name,id,'local']
 }
 if(key==='wake'&&!r.rule){
  const at=nearest(here,rites.filter(id=>!r.shrines[id]))
  if(at)return ['The king’s wake',p.district===at?'Hear '+towns[at].court.name+' · King’s wake':'Hear testimony at '+shores[at].name,at,'wake']
  if(finished(r)<2)return ['The king’s wake','Bring two answers home · '+finished(r)+'/2','','book']
  if(sealCount(r)<5)return ['The king’s wake','Petition five courts · '+sealCount(r)+'/5','','ports']
  const heir=Object.keys(houses).some(h=>!succession(r,h).why)
  return heir?['The vacant chair','Choose a future in High-Anchor','crown','wake']:
   ['The vacant chair','Win two seals and neutral standing from one house','','wake']
 }
 if(isPort(key)){
  const t=r.tales[key]
  if(!t||t.closed&&a.friends.includes(key))return null
  const {at,title,role}=nextLetter(r,p,key)
  return [stories[key].name,title+' · '+shores[at].name,at,role]
 }
 if(key?.startsWith('port-')&&isPort(key.slice(5))){
  const id=key.slice(5)
  return [shores[id].name,id===p.district?'Visit the court':'Make landfall',id,'court']
 }
 return null
}
export function realmObjective(w,p,town){
 const a=p?.realm,r=w?.realm
 if(!r||!a)return ['The eighteen shores','Meet the people of the lake',null]
 const list=[a.track,'bale',...(r.moths?['moths']:[]),...Object.keys(r.tales),'wake']
 for(const key of list){
  const q=objectiveFor(w,p,key)
  if(!q)continue
  const [title,detail,id,role]=q
  const speaker=id&&town?.port?.id===id&&town.npc?.find(n=>n.role===(role==='wake'?'court':role))
  return [title,detail,speaker||shores[id]||null]
 }
 return ['The eighteen shores','Visit the market or court',null]
}
export const realmTarget=(w,p)=>realmObjective(w,p)[2]?.id||''

// Every circuit can be sailed in either order. A choice belongs to the whole
// company. The last conversation, and the keepsake, belong to each listener.
function favor(name,to,role,token,opening,reply,...options){
 return {name,to,role,token,opening,reply,options:options.map(([label,side,answer,home])=>({label,side,answer,home}))}
}
export const stories={
 west:favor('The blue spoon','cairn','market','A blue spoon',
  'Somebody left a little blue spoon in my washing up, the kind Bram sells up in Hammer Point. Nobody off the boat will own to it, and they were all very quick to say so. I’ve got enough stew to keep a secret. I need to know how many to feed.',
  'My little girl paints those. Blue means a child the forts won’t let through. There’s a dozen hiding under my scales right now. With a proper list, the hospice could take them. Mind you, a list can change hands.',
  ['Give the names to the hospice','light','I’ll write small. You can sew the paper into your cuff. Don’t take that coat off for anyone.',
   'Twelve clean beds and some very dirty children. This morning one of them came all the way down here to complain about the soup. Imagine feeling that safe.'],
  ['Keep them off the rolls. Ask for twelve bowls.','keel','Tell Nell to hang a wet apron on the rail. The pilots know what that means. I’ll put the small ones in the first boat.',
   'I spent the night spooning stew through a hole in a sail. Little voices underneath, all saying please. We’ll need a bigger pot. Keep the spoon.']),
 oak:favor('My father’s height','thorn','court','A notched shaving',
  'My father marked my height on the kitchen post every winter. Thorn’s men took the whole house down for gate timbers. There’s a notch up near the top. I stood on a stool for that one.',
  'The post with the cuts? It holds the south leaf. Take it out and I have to close the gate for a week. I can spare you the face of it. Or I can spare the workmen if you’ll answer to the carters.',
  ['Take a thin plank with every notch','march','Use a long saw and follow the grain. There’s another set of marks round the back.',
   'He was measuring himself too. Look here, the year I turned twelve he’d already begun to shrink. Why didn’t I notice?'],
  ['Bring the post out whole','keel','I’ll tell the carters to put their goods on boats. If they ask whose boats, give them your name.',
   'We planted it in the earth where the kitchen stood. Children have been by with a knife. There’s a whole class on it now.']),
 thorn:favor('The long roll','veil','local','A twist of red cord',
  'Three quick taps and a long roll. That was how I called the patrol into the reeds. I thought I was calling them home. Ask the midwife at Reed-Hold if anyone got out.',
  'Jon’s drumming woke the babies. That’s how the riders found us. I took the mothers through chest-deep water. We lost every blanket. Now he wants a signal that means the riders are gone.',
  ['Teach him the mothers’ lullaby','light','Three slow beats. A rest long enough to draw breath. Then three more. He can practise on a pillow.',
   'The first time I played it, a voice carried up from the dark. Then another. I stayed on the gate till I knew all the words.'],
  ['Tell him to break his drum','keel','There’s a hollow willow by the landing. Tell him to leave the skin there. It’ll make soles for three pairs of shoes.',
   'The captain made me beat time on my knees till the bruises went black. Yesterday I saw a little boy running in red shoes.']),
 veil:favor('The second cradle','oak','market','A curl of maple',
  'Two cradles ordered, one delivered. I paid Hester in good pelts. I’d go round the point myself but the second child has her hand round my finger.',
  'My other cradle has been out on the water all week. A man carried his old mother in it when they shut the road. He’s here now with an empty cradle and his cap in his hands.',
  ['Send it back just as it is','light','I’ll tell him the name of the little girl who gets to sleep there. He’d like that.',
   'There was lavender in the joints. The baby has slept straight through two nights. I’m going to take her round to meet that man.'],
  ['Give him time. Hollow out a fresh log.','keel','I can spare a piece off the end of the school raft. It’ll float, which is a good thing in Bess’s house.',
   'I went out to hang the washing and came back to find the girls floating about the kitchen. Spring’s early. Lovely bit of work.']),
 cairn:favor('A verse too many','elm','local','A scrap of broadside',
  'Someone in Narrow Port has been adding a last verse to my song about the king. It scans beautifully. It also gives the names of six men awaiting the rope. Find the prison tailor.',
  'They’ve taken away our ink. I stitched the names inside my coat and sang them out the window. If you print them, the guards will know whose work it is.',
  ['Print every name and sign it Lark','keel','I’ll teach the men the rest of the song. Nobody here ever heard how the king came to lose his boots.',
   'The guards came for me at noon. By then every stall had a verse pinned up. They spent all day taking down the market.'],
  ['Send the coat to the abbess in silence','light','She’ll have to pick the lining out. Tell her I’ve left the last stitch loose.',
   'Six names went into a prayer book. Six women heard them read aloud. I sold my last sheet today and put the type away.']),
 elm:favor('A coat for spring','west','court','Two unmatched buttons',
  'A prisoner gets a coat on release. One man keeps sending his back. Too big, too short, too blue. Kit at Still Water was supposed to meet him. Ask her what happened.',
  'We found his boat. There was ice all the way up inside the mast. His brother had gone out to fetch him and never came back. I haven’t had the heart to write.',
  ['Offer him his brother’s place at the oar','keel','I’ll come up myself. Leave the coat long. He’ll need to sit on the hem in a wet boat.',
   'He took the blue one after all. Walked out with his hands deep in the pockets, feeling for a penny I’d sewn into the corner.'],
  ['Arrange a burial before he leaves','light','We can bury a piece of the mast. On this shore that counts for a body.',
   'We stood on either side of the gate in black, him and me. When the bell stopped I’d somehow got hold of his hand.']),
 lamp:favor('The blind light','saint','court','A blackened lens',
  'There’s a lamp in the hospice I can see from the north walk. Every night it goes dark for the time it takes to row a mile. All the other tenders say I’ve got a sweetheart up there. I’d settle for an explanation.',
  'The man in that bed saw a boat go down by his own light. He can sleep if I put a bucket over it. Now someone’s blaming us for a lost fishing smack.',
  ['Turn the bed towards the wall','keel','I’ll trade him my room. There’s a sparrow in the eaves that will keep him company.',
   'A steady light. I thought I’d be glad. Now I’m awake at the wrong hour wondering how a man I’ve never met is sleeping.'],
  ['Burn a companion light down on the beach','light','Will Sola take the first watch? Tell her to bring her heaviest coat. It’s a long hour on those stones.',
   'He came down to warm his feet at my light. We watched the other one go out together. I’ve got a sweetheart up there.']),
 saint:favor('What the ice kept','salt','local','A wooden plum',
  'We buried a man last autumn and the frost has given him back. In his fist is a plum carved from wood. I’ve seen the like on a pickle stall in Crown Shore.',
  'My brother. When we were small we’d hide one in the other’s pocket. Whoever had it at supper did the dishes. There’s a place for him here, next to Mother. He ran off the day we buried her.',
  ['Take him to the family plot','light','I’ll go out with the handcart. I can pull him the last mile if someone will walk with me.',
   'His sister pulled and I pushed. She talked to him the whole way, telling him who’d married who and how the price of onions went up.'],
  ['Keep him by the water he chose','keel','Then plant a plum above him. If it takes, I’ll send you the first jar.',
   'I put a sapling in the hole he left. I’ve done a lot of digging in my time. I liked that bit best.']),
 salt:favor('The measure of thirst','lamp','market','A glass egg',
  'Salt a barrel right and an egg floats nose up. Someone is selling hollow eggs to the inspectors. Three families are ill. Ask Tom what his boys have been blowing at night.',
  'I taught them myself. A glass egg holds a spoonful of clean water for a sickbed. Hard to get a cup between a fevered man’s teeth. Show me one of the bad ones.',
  ['Have every glass egg blown green','light','We’ll run the furnace all night. Green for the sick. Come back in daylight and I’ll show you a basket of emeralds.',
   'My boy’s fever broke. There’s a little green egg on the sill and he likes to look through it at the boats.'],
  ['Give the inspectors a list of buyers','march','I’ll do it. There’s a name on here I know better than my own. They’ll come for my eldest first.',
   'Three stalls shut on market day. The guild paid for the spoiled fish. Nobody will sell me a cup now.']),
 drift:favor('The dancing floor','kiln','court','A button of clay',
  'There’s a tune I only know with my feet. I learned it on the floor of a brick shed in Ash Isle. Ask Mag if the hollow tile is still there, three steps in from the door.',
  'I’ve got two hundred hungry men asleep on that floor. One of them can knock the whole tune out with the stump of his leg. He’d like to go home but the gate is barred to deserters.',
  ['Call a dance. Slip him out with the band.','keel','Tell Rue the last turn goes to the left. I’ll keep the guards busy with my two dreadful feet.',
   'We played till the rosin came off the bow. It was my father. I’d forgotten how tall he was sitting down.'],
  ['Put his name on the rolls of the injured','march','He’ll have a pension. I’ll have to say where he lost the leg, and a few officers will sweat over that.',
   'A letter came in a military hand. Dear daughter, it says. There’s money in it for lessons. I’m forty-one.']),
 kiln:favor('Finger marks','ash','local','A little red hand',
  'Every brick in the fort bears my thumb. A new load came in from Ashen Spit with prints half the size. Ren used to sleep on the same bunk as me. Find out who’s doing the work.',
  'I made a little hand out of iron. Press it in the clay and out comes a child’s wage. The paymaster pockets the rest. If you take the stamp, I lose the only work I’ve got.',
  ['Carry the stamp to the pay court','march','Wrap it up. It’s still warm. If they ask, tell them I’ve been at this since I was nine.',
   'They paid us the difference in copper. It took three trips with the barrow. I left Ren’s share under the old bunk.'],
  ['Cast a grown hand for every worker','keel','Give me yours. Hold it still. When you go you’ll leave a hundred hands behind you.',
   'All across the yard, thousands of bricks drying in the sun. Every one of them waving at me.']),
 ash:favor('The weight of a song','drift','market','A pea of bronze',
  'I found a bell in the scrap from Lungehold. There’s a pea rattling round in it and a name scratched inside. Before I melt it I’d like to know if somebody’s listening for it.',
  'A diver ties that round her ankle. We lower a bucket and put our heads in it to hear if she’s still kicking. She walked away from the trade after her sister drowned.',
  ['Return it to the divers’ boat','keel','They’ll scratch out the name. She was the best of them. Could feel a brass buckle with her toes.',
   'I made them a second bell, one note higher. Now two can go down at once.'],
  ['Melt it into a nameplate for her sister','light','I’ll write both names down for you. Please get them the right way round.',
   'The woman came to watch me pour it. When the mould broke she touched the letters too soon. I put her fingers in my mouth.']),
 rook:favor('A bird in the hand','white','local','A hood of kid leather',
  'My best hawk came home with a pilgrim ribbon on her foot. I put a message under it. Now I need to know whether May got it. A man my age feels a proper fool asking this.',
  'He wants me to marry him. I wrote yes three times on pieces of rabbit skin. I fear that bird has eaten every answer. There’s the small matter of his oath to the garrison.',
  ['Petition for a wedding on the battlements','march','They’ll have to let my whole family in. We’ve got a stone yard full of big, loud uncles.',
   'The marshal gave us the south tower. All night long the great stones hummed with the sound of her family snoring.'],
  ['Buy out the oath with the hawk','keel','He’ll part with his bird? Then tell him I have a wild pair nesting under the high stair. No hoods allowed.',
   'Funny thing. The minute I let her go she was back on my wrist. Had to walk to my wedding with one arm held out.']),
 white:favor('Under the tongue','crown','court','A rubbing in charcoal',
  'The king’s tomb came back from the palace. I’d left a hollow under the tongue, as we do for the name of the heir. Someone has put a common iron key in it.',
  'I put it there. It’s the key to the little door by the water. The guilds went out that way. The first claimant who finds it can lock the rest of us in.',
  ['Cut the wards off it','keel','I’ll have the lock picked out of the door tonight. Let the next one in by the same gap as the rats.',
   'I carved the key in relief on his tongue. Children rub it for luck before they go away from home.'],
  ['Entrust the key to the sisters','light','Then they’ll be responsible for every soul that comes knocking. See that they understand.',
   'A sister came for it with a cord about her neck. There must have been fifty keys there already.']),
 crown:favor('The last clean shirt','rook','court','A pearl stud',
  'He died in my arms. I washed him, put him in his best shirt and went home to sleep. By morning the shirt was on a rider bound for Pine-Reach. What on earth did she want with it?',
  'My mother sewed the names of her troop into those cuffs. The men died getting him out of an ambush. He promised to read their names aloud every time he dressed. Look at the thread. Almost worn through.',
  ['Lay the cuffs before the garrison','march','I can still feel her stitches blind. I’ll let the children feel them too before we put it under glass.',
   'The marshal sent back the collar. Under the fold was my name. I used to think he didn’t know it.'],
  ['Send the shirt back for the funeral','light','Then I want a place by the bier. If he can’t read the names, I can.',
   'When she got to the end I found myself joining in. All those years ironing the cuffs. I knew the whole troop by heart.']),
 bell:favor('The silent peal','pine','market','A bead of rosin',
  'At noon every glass in my shop starts to sing. Yesterday four cracked at once. Dot on the south shore buys great lumps of my waste glass. I’d like a word with her.',
  'We drag a glass wheel over the saw teeth at noon. The pitch tells me which teeth need setting. Wind must be carrying the sound clean across the bay.',
  ['Tune the saw a step lower','march','I’ll file the teeth myself. Might cut a little slower. The boys will be glad of the rest.',
   'At noon I heard a low hum in my chest. The bowls stayed quiet. I put my hand there and let it go on.'],
  ['Ask for the hour before dawn','keel','Half the yard will curse you. I’ll wake them with a jug of something hot.',
   'I take my glasses down every night. In the morning I sit in the dark and listen to an empty shop singing.']),
 pine:favor('A nest of letters','tarn','local','A wooden wing',
  'At the top of a great white pine I found a duck made of wood. Inside it, letters from my wife. She’s been dead three summers. Win at Silt-Fang painted the eyes.',
  'She asked me for ten birds while she was ill. One for each of the next ten winters. I’ve been paying a boy to climb that tree. This was the first time Will ever beat him to it.',
  ['Let Will have the whole flock','keel','Seven letters left. I hope he opens them on different days. I’d give a good deal to have someone write to me like that.',
   'I read the last one first. She knew I’d do it. Go back to the beginning, you great ox, it says.'],
  ['Keep her winter appointments','light','Tell him to bring a bag of seed when he climbs. The live birds are getting jealous.',
   'I thought I’d never see another winter worth waiting for. I’ve got a new pair of climbing irons on order.']),
 tarn:favor('A flock of mirrors','bell','court','A silver eye',
  'The pilots want mirror eyes in my decoys to lead boats through the reeds. A boy held one up yesterday and a bolt took it out of his hand. Ask the blowers who else buys their mirrors.',
  'The gunners. A flash is their mark for range. The pilots like clear glass, the guns like green, and in a fog you can’t tell the two apart.',
  ['Reserve the flash for the pilots','keel','I’ll stop the green order. They paid in advance, so you might hear a little thunder out of the east.',
   'A string of boats came through on the first clear night. Every one had a little mirror winking back at me.'],
  ['Give the guns the day. Light the flock at night.','march','Take these red cups. There’s room for a candle inside. Watch your thumbs on the rims.',
   'A hundred red birds on the water. The boy with the bandaged hand sat beside me till the last one went out.'])
}

// The four witnesses can be heard in any order. Each puts something in your
// hands and asks what you would do with it. Nobody is ever wrong.
export const witnesses={
 west:{name:'The overturned cup',place:'Under the pilot’s bench',relic:'An empty cup',
  voice:'We buried his cup upside down. The wake lasts till someone can put it right side up. Royal kin have first claim. He had none. Under the cup I found a line scratched into the wood.',
  clue:'“When blood fails, call the hands that drew me from the water.” The marks below it fit an oar, worn smooth on one side.',
  question:'The cup is in your hands',choices:[
   ['Set it the right way up.','You did it yourself, and nothing fell from the sky. Kit has been waiting since the funeral for somebody to just do it.'],
   ['Fill it first.','Kit found a bottle. It was very good, and nobody asked where it came from. You each had a mouthful, and left him the rest.'],
   ['Give it to one of the pilots who pulled him out.','She held it for a long time. Then she set it down as if it were asleep.']],
  reading:'There. Cup’s the right way up. The pilots may call an assembly. To speak there you need five seals and two people willing to say you kept a promise.'},
 saint:{name:'The wet book',place:'In the hospice laundry',relic:'A pressed reed',
  voice:'He came here once in a plain coat. There were six beds, all taken. He slept sitting up on the stairs. In the morning he wrote his name in the book for strangers.',
  clue:'An old rule in the margin reads “First by need, last by name.” The king’s name is at the foot of a page headed The Well.',
  question:'A sick prisoner and a healthy prince come in from the ice. There is one bed',choices:[
   ['The prisoner has it.','Linnet wrote your answer in the margin, under the old rule. It is in ink.'],
   ['The prince has it.','Linnet wrote that down too. “He may have it when he is sick,” she said. “Everybody gets a turn.”'],
   ['Both of them, end to end.','“We tried that with two bishops,” said Linnet. “Somebody was bitten.” She wrote it down all the same.']],
  reading:'The leaves are still wet. For three hundred years, between reigns, the hospices have held the keys to the granaries. They could hold them a little longer.'},
 ash:{name:'The missing link',place:'Beside the quench trough',relic:'A broken link',
  voice:'The old crown was made here. We kept the mould. Look close at the inside. The iron ran into the space between two things and you can still see the join.',
  clue:'Each of the seven impressions is an oval, worn thin at both ends. The smith’s bill records the lowering of the barrier across the harbour on the same day.',
  question:'It was a harbour chain, before it was a crown. What should it be next?',choices:[
   ['A chain again. It worked.','“It did work,” said Edra. “That was what was wrong with it.” But she kept the mould warm.'],
   ['A plough.','Edra laughed so loudly that the bellows boy came to look. Then she measured the mould, twice.'],
   ['Nothing. Leave it broken.','Edra put the link in your hand and closed your fingers on it. “Then somebody should carry the piece that is missing.”']],
  reading:'Hold out your hand. Two links of the chain. A new sovereign must surrender the tolls of the forts to take the crown. Vey has agreed. Thorn has yet to hear.'},
 white:{name:'The stone tongue',place:'On the upper landing',relic:'A bone whistle',
  voice:'Every ruler leaves one line for the next, cut into the underside of a step. The last step was still blank when he died. Then we thought to turn over the very first.',
  clue:'“Give my chair to the one who brings me home.” Three figures follow a boat carrying a body. A rider and a priest stand ashore. A third wears the short coat of a ferryman.',
  question:'The last step is still blank. What would you leave for the next one?',choices:[
   ['Mind the step.','Orrin had to sit down. “He wrote eleven drafts,” he said, when he could. “Not one of them was as good.”'],
   ['Keep the lamps lit.','Orrin had it cut before the tide turned. The mason charged by the letter, and gave you the last one free.'],
   ['Ask whoever rowed you here.','Orrin read it twice, and then went down all the steps to shake hands with your boatman.']],
  reading:'You have an eye, friend. The dead man on the boat is the first king. A ferryman can sit in the vacant chair. The pilots have quietly been taking nominations.'}
}

// A single convoy for the entire voyage. Each fork changes the actual ports
// ahead. Friends who missed the departure can take over at the last stop.
function quay(role,title,voice,...legs){
 return {role,title,voice,legs:legs.map(([to,label,cost,credit,detail])=>({to,label,cost,credit,detail}))}
}
export const flotilla={
 crown:quay('local','The moth boats',
  'I hang a sheet out at night and the little boats come up to it like moths. Seventeen guild families tonight. The lords have a list of sixteen. I want the last family out as badly as the first. Will you lead?',
  ['white','Wrap the oars and go north',{food:3},'dressing','Spend a dressing to muffle each pair. The sisters will hide us.'],
  ['pine','Tow them under empty lumber rafts',{wood:6},'axe','A hardwood axe will cut the poles in one watch.']),
 white:quay('court','A false bottom',
  'The last boat was leaking ink. Under the boards I found a press, a boy called Kess and his father in a very fine wig. The old man claims the marshal owes him a debt.',
  ['rook','Trust the old man. Ask for an escort.',{gold:5},'seal','My seal will get you an audience.'],
  ['tarn','Hide the press in a bale of rushes',{food:3},'friend','May Dove knows a lighterman going south.']),
 pine:quay('local','The paper mill',
  'That heavy boat at the back has a press in the bilge. A boy named Kess printed our passes on scraps of birch. His father, the king’s own printer, spent the night shaking with cold.',
  ['tarn','Hire a shallow boat for the printer',{gold:4},'friend','I can borrow one from a friend in the mast yard.'],
  ['kiln','Build a warm berth over the coals',{stone:7},'mining','A practiced miner can split the slabs here.']),
 rook:quay('court','The counterfeit',
  'I owe the old man my title. His press made every officer’s warrant in this province. His son, it seems, has made himself a little army of bakers and seamstresses. I’d like to hire them.',
  ['saint','Put the guilds on the hospital payroll',{gold:6},'seal','I’ll cover the earnest for a sworn ally.'],
  ['drift','Pay for a clean release',{ore:3},'steel','Show your steel blade and give your word as escort.']),
 tarn:quay('market','A fog of little flags',
  'The patrol has copies of every pass. Your boy Kess made sixteen of them and printed the same name on every one. Bright lad. Which boat do you suppose the officers are going to stop?',
  ['saint','Scatter the fleet under hospice flags',{wood:5},'oil','A single shuttered lantern can bring them back together.'],
  ['drift','Lead the patrol away in a decoy',{gold:5},'sailing','A practiced sailor could manage the turn.']),
 kiln:quay('court','The furnace door',
  'The printer asked me to melt down the type. His son sat in the furnace door with the letters in his lap. Either of them would risk his neck to spare the other. What a tiresome family.',
  ['saint','Send the type ahead in medicine jars',{stone:6},'seal','Show my seal for the pick of the yard.'],
  ['drift','Bury the cases in a load of bricks',{wood:6},'building','A builder can brace the floor with the timber aboard.']),
 saint:quay('local','Burial at first light',
  'The old man died before we could get him up the steps. His boy has set his father’s name in type in a little frame. He’s staying till we put it on the grave.',
  ['west','Give up a day’s provisions to wait',{food:4},'stew','Pass the stew round after the burial.'],
  ['west','Hire a fast boat to follow with Kess',{gold:6},'friend','I’ll take him myself if you’ll trust me.']),
 drift:quay('court','A fine black wig',
  'We held court on the beach. The printer died in the crossing and his son claimed the press. One creditor claimed the press too. I awarded him the wig. Kess is sleeping on the cases.',
  ['west','Pay the creditor to leave them alone',{gold:6},'seal','My seal makes the judgment binding.'],
  ['west','Stay the night and stand guard',{food:3},'fighting','A watchman with a little experience can get the families to take turns.']),
 west:quay('local','Room at the table',
  'Sixteen families eating supper. I found the seventeenth, what’s left of it, outside on a stump. Kess has made a pass for every child in camp. There’s a blank line where the destination goes. Who’s to fill it in?',
  ['commons','Give the press to the families',{},'','A ration for shared stores on each future sale to a named buyer.'],
  ['pilots','Put Kess on the pilots’ books',{},'','The first crown of duty is waived at every quay.'])
}
export const postscripts={
 commons:'Kess teaches the younger children to set their own names in type. The first thing they print together is a menu. For many years the ferry cooks keep a place at every table for a guest of the press.',
 pilots:'On his first voyage west, Kess is sick over the rail all the way to the weir. He goes below and sets a whole page of insults in perfect type. Lord Thorn frames it.'
}
const skillNames={fighting:'Fighting',mining:'Mining',sailing:'Sailing',building:'Building'}
export const fleetLeg=r=>r.moths?.length||0
export const fleetPort=r=>r.moths?.at(-1)?.to||'crown'
export function convoyStep(r,p){
 const leg=fleetLeg(r),at=fleetPort(r),from=r.moths?.at(-1)?.from
 const end=!flotilla[at]
 const carry=!leg||p.realm?.leg===leg||p.district===from
 const target=carry?at:from
 return {at,leg,from,end,carry,target:end?'':target,role:end?'':flotilla[target].role}
}
export function passage(w,p,index){
 const r=w.realm,{at,end,carry}=convoyStep(r,p)
 const step=flotilla[at]?.legs[index]
 if(!step||end)return null
 const k=step.credit,skill=skillNames[k],consume=!!supplies[k]
 const condition=skill?skill+' 3':k==='seal'?shores[at].name+' seal':k==='friend'?stories[at].token:
  consume?supplies[k].name:k?crafts[k].name:''
 const met=skill?p.skills?.[k]>=3:k==='seal'?r.seals[at]:k==='friend'?p.realm?.friends.includes(at):
  consume?p.goods?.[k]>0:k&&p.gear?.[k]
 const cost=met?{}:step.cost
 const why=!finished(r)?'Bring one resident’s answer home':p.district!==at||!carry?'Join the convoy at the last stop':missing(p,cost)
 return {...step,cost,why,condition,met:!!met,consume:met&&consume?k:''}
}

// A craft, a discovery or a previous act of hospitality can keep the two
// houses out of a dispute. In that case the receiving town owes the favor.
export const bridges={
 west:['hall','I’ve a roof for twelve. Give me their spoons.',
  'Let them pick their own patterns for the handles. Makes it harder for a big one to take a little one’s supper.',
  'They’ve invented a game. All the spoons go into one mug. Whoever draws the blue one gets to tell us what we’re having tomorrow. Third day of pie.'],
 oak:['logging','Splice in a new post while the gate hangs',
  'I can lend you every strong back on this side of the river. Leave a cut at my height before you fit the new one.',
  'Thorn sent a shaving from the new post with his mark on it. I put it against Father’s. An inch between them, and I know which one wore heels.'],
 veil:['building','Split one cradle into two berths',
  'A strip of cedar down the middle. Mind you leave a little gap where they can reach each other.',
  'There’s a fist through the gap every morning. The man with the other cradle came and sat in the kitchen with us a while.'],
 thorn:['thorn','Show her the patrol’s broken colours',
  'You took them off the road? Good. Let the boy play what he likes then. I’ll send a basket of dry clothes to the gate.',
  'I took the drum apart and put it back together again. All the sand out of it. Listen. Hasn’t sounded like this since I was small.'],
 cairn:['cairn','Print the old right of passage beside the names',
  'No road, gate or crown. I remember learning it before I knew what a crown was. Petition the assize under that line.',
  'The judge read the verse twice and let them go. I’ve been asked to do the rest of the law in couplets. Can you think of a rhyme for trespass?'],
 elm:['sailing','Offer to teach him on your boat',
  'Take him out where the water turns dark. He needs to see how deep it is before he believes us about the mast.',
  'He came back for a second coat for wet days. First customer ever to pay me with a fish he caught.'],
 lamp:['glass','Angle a silvered mirror over the sill',
  'I see. Let the boatmen see a reflection of the lamp in the hall. I’ll paint the window behind it black for him.',
  'There’s a little wobble in the light when anyone walks the hall. I can tell when the breakfast trolley goes by.'],
 saint:['garden','Plant a plum on either shore from the same stock',
  'Are you sure you can graft them? He tried every spring. I thought it was some joke about us being twins.',
  'His sister asked me to watch which tree blossoms first. She’d like to know who gets the dishes.'],
 salt:['glass','Cut a maker’s notch into clean glass',
  'I know that wheel cut. One of the last blowers out of the city taught you. You’ll have to teach me twice, my hands aren’t steady.',
  'I felt the first notch with my thumbnail. Now I can pick a good egg out of a barrel in the dark. I sent the recipe to Tom’s boys.'],
 kiln:['smithy','Match the stamp to the broken die',
  'There. The old guild cut, hidden in the palm. With that on a summons, every founder on the spit has to come.',
  'We voted with our hands up. I couldn’t see the sky. I’d never been in a room that full of people who do what I do.'],
 rook:['beacon','Answer him in signal flashes',
  'A proposal by hawk, an answer in fire. Put one long light at the end. That means he can take his time.',
  'It was my turn on the wall. Four hundred witnesses to the happiest ten minutes of my life. They won’t let me forget it.'],
 white:['drill','Bore a second keyhole. Give each side half the lock.',
  'Make a place on the walk for two people to stand together. Leave enough room in case they can’t stand the sight of one another.',
  'The sister and the guard have to meet twice a day. I’m carving something else for them now. A pair of little doves and a date in the spring.'],
 crown:['rook','Read the names at the ridge where they fell',
  'You made that road safe? Bring a needle and some thread. Put a stitch in each cuff as you read it. I’ll do the first.',
  'Fresh thread against worn linen. I’ve put away the starch. You could wrap a baby in that shirt now.'],
 bell:['mining','Dress the grinding wheel with softer stone',
  'Go ahead. I’ll stand at the other end and catch the filings. I can use them on the path when it freezes.',
  'Quiet all day. I had to ring a bowl just to be sure I still could. Then I sat down and made a lovely racket.'],
 pine:['oak','Cut a notch for each safe winter to come',
  'Leave a notch half made and the knife in the tree. He’ll know where to look when he comes back to finish it.',
  'There’ll be a year when the last one comes. I think after that I’ll make a bird of my own and leave it for the next fellow up.'],
 tarn:['bow','Teach the pilots a fletcher’s mark',
  'Two lines for wind and one for distance. From a gun boat it’ll look like three birds abreast. I’ll show the cutters.',
  'The boy drew the marks with his good hand. We gave each turn in the channel a different little flight of birds.'],
 drift:['elm','Bring word that the patrol has fallen',
  'Then he can walk out on his own two feet, counting the wooden one. I’ll see to it the men hear his tune before he leaves.',
  'An old man knocked on the cabin with the turn of the tune I’d forgotten. I opened the door and there was my father with my nose and my laugh.'],
 ash:['smithy','Split the casting. One half for each sister.',
  'The diver always said the sound of a bell carries through the rock. I’d like to hear this one for myself.',
  'I took the second bell up to the grave. The one in my pocket chimed when I set it down. I’ve tried it again since and nothing.']
}
export function mediation(w,p,key){
 const [k,label,answer,home]=bridges[key],deed=deedBook[k],skill=skillNames[k]||k==='logging'&&'Logging'
 const met=deed?deed[1](w):skill?p.skills?.[k]>=3:p.gear?.[k]
 const why=met?'':deed?deed[0]:skill?'Reach '+skill+' 3':'Bring '+crafts[k].name.toLowerCase()
 return {label,answer,home,why}
}
export function resolution(id,index){
 if(index===2){
  const [,label,answer,home]=bridges[id]
  return {label,answer,home}
 }
 return stories[id].options[index]
}

// Each table closes one triangle of letters with a scene shared by three
// households. Two sailors can hear different endings on the same voyage.
function table(guests,name,scene,first,second){
 return {guests,name,scene,toasts:[first,second].map(([label,line,gift])=>({label,line,gift}))}
}
export const tables={
 west:table(['west','cairn','elm'],'The long bench',
  'Giles has stitched a blue pocket to the back of every chair. As Nell clears the plates, Lark takes a letter from each pocket and hands it to the next person along. Mine’s blank. I thought you might tell me what to write.',
  ['Write a promise to the next child through the gate.','Nell prints slowly, sounding the words out. There will be a hot bowl. You may ask for another.',{food:1}],
  ['Draw the road home.','Giles puts a stitch through every turning. A child can follow it in the dark with a finger.',{wood:2}]),
 veil:table(['veil','oak','thorn'],'The drumskin table',
  'Dory cut us a table out of the first tree that came down in the gale. Hear the ring when Jon taps it? That’s the sound a hollow tree makes before it falls. We still need to put a mark on it.',
  ['A notch for every year of peace','The first notch takes all evening. In the end they make it together, three hands on the knife.',{wood:2}],
  ['An open gate','Jon cuts the gate. Bess gives it hinges and goes to work on the road beyond.',{stone:2}]),
 salt:table(['salt','saint','lamp'],'Three places laid',
  'Rufus brought the first blossom off the tree nearest the water. Sola’s had a little glass made to keep it in. They’re arguing over who gets to keep it. I’m content to have them here at all.',
  ['Keep it where the sick can see spring.','By dawn the glass hangs over the hospice door. No two visitors agree on the colour of the flower.',{food:1}],
  ['Pass it back and forth with the seasons.','Adel turns the case over to show a map of the three harbours cut into its base. Someone had an idea you’d say that.',{stone:2}]),
 drift:table(['drift','ash','kiln'],'A little noise',
  'Ren has made a triangle of iron with the corners open. Pip’s got a floor tile and a pair of shoes. We can give you a good supper or a full evening of music. There’s only so much a cook can do with a fiddle under her chin.',
  ['Play until the cook begs for mercy.','The cook gets hold of the fiddle and plays them all under the table. Rue falls asleep with her feet tapping.',{ore:1}],
  ['I’ll do the cooking.','There are burnt bits in the stew. Nobody mentions them. When the pot goes round again they’ve all been picked out.',{food:1}]),
 white:table(['white','rook','crown'],'Names for a stair',
  'Iris has a list of people the king owed a living. Hollis knows a bird for every name. I’ve got a bare wall that catches the sun in the morning. Give me something worth getting up early for.',
  ['Cut the names into the stone.','When the east light hits them the letters stand taller than a man. Iris reaches out and traces one shadow with her hand.',{stone:2}],
  ['Carve a flock taking flight.','Hollis finds his own bird right up at the top, flying ahead of the others. May has given it a little ribbon.',{ore:1}]),
 tarn:table(['tarn','pine','bell'],'A bird for winter',
  'Will found a log with just enough good wood in it for one bird. Joy brought the glass eyes wrapped up in her apron. We’ve been talking about a bird that would come in winter when the water is hard.',
  ['Make a great grey owl.','It stands above the door, quiet and dreadful. Nobody has to shoo mice out of the flour barrel again.',{food:1}],
  ['Make a little black cap that will eat from your hand.','A child puts a little seed in its bill. By first light there are forty of the real thing on the sill.',{wood:2}])
}
export const tableAt=id=>Object.keys(tables).find(k=>tables[k].guests.includes(id))
export function supper(p,key){
 const t=tables[key],a=p.realm,choice=a?.tables?.[key]
 const absent=t.guests.filter(id=>!a?.friends.includes(id))
 return {absent,chosen:t.toasts[choice],why:choice!=null?'A toast was made':absent.length?'Collect all three keepsakes':
  p.district!==key?'Meet at '+shores[key].name:''}
}
export function welcome(p,id){
 const k=tableAt(id)
 return k&&supper(p,k).chosen?.gift
}

// Responses to the compact are heard on the old circuit. A rider in one
// town can be a missing son in the next. Preserve the earlier audience in
// the town record rather than having a court speak of a vote still to come.
const responses={
 west:['I got my first petition before I’d sat down. A boy wants the right to name his own boat. I’ve sent the matter to the full assembly.',
  'Vey wants one of my pilots on each of her boats. She’ll pay them twice what I can. I keep turning the oars blade up again.',
  'The first sacks out of the granary arrived damp. We sowed them along the beach. A whole green stitch at the edge of the water.'],
 oak:['Our pilot is nine. Every time the grown men go off to argue he puts another tree under protection.',
  'They came for six straight oaks. We made the quartermaster tell the school what each one was to become.',
  'The sisters sent us enough seed to plant the old cart road. We’ll have to walk round it in the autumn.'],
 veil:['The pilots brought their long table out on the rafts. The first time they all voted the same way we nearly tipped over.',
  'The new queen asks how many of us live out here. I’ve sent her an estimate of the bitterns.',
  'A nun with a little boat comes round now to weigh the babies. She sings the weights so we can hear across the reeds.'],
 thorn:['Every night a boat with a different flag comes by to tell me what the law is. I have a fine collection of flags.',
  'Vey has her links. She can leave the hook. I want to hang the names of my men where she can see them.',
  'A sister stopped me on the road to ask what I’d eaten. I gave her a good sharp answer. She unpacked a second bowl.'],
 cairn:['Kit’s new weights arrived. They match both halves of every stone. I sat here a long time feeling thoroughly put out.',
  'The new coins have Vey’s nose. Stacked face to face they wobble. We’ll be arguing about this for years.',
  'I’m paid to weigh grain going out of the royal bins. The woman with the other weights is paid to watch me do it.'],
 elm:['They’ve taken the warrant desk for a school. I taught the children the difference between a seal and a thumbprint.',
  'I thought she’d send me a banner. She sent two men with long files to take down the staples that held the chain.',
  'Five grain wagons today. Each with a sister walking behind it kicking the wheels to see if the axles are sound.'],
 lamp:['Pilots vote by the light of our lamps now. The darker the quarrel gets, the better we do out of it.',
  'The queen wants a lamp that can take a fall from a horse. I asked if she’d considered a shorter horse.',
  'Every night there’s another window lit up the coast. A fresh delivery of oil opens a little more of the lake.'],
 saint:['I went down to the landing to meet our new rulers. They were up to their knees in bilge water looking for the minutes.',
  'The first thing Vey did was pay the widows. The second was ask their sons to enlist. We’re still speaking.',
  'I had the keys for an hour before a hungry woman asked how one applies. We’ve taken the locks off the doors.'],
 salt:['Gannet sent for a barrel of salt to swear the pilots over. I sent her the empty barrel and the bill for its journey.',
  'The salt road is open again to wagons bearing the queen’s mark. She gets the top inch of every cask.',
  'The granary gave me a room for the last of the salt. We keep the door unlocked. Nobody takes more than a pinch.'],
 kiln:['I’ve never seen so many pilots in a brick yard. They want a hall that can be taken apart at the end of a sitting.',
  'There was a young woman here in a plain coat asking how to fix a stove. I recognized the hands on the coins.',
  'The sisters have ordered a thousand ovens small enough to fit in a boat. Come back in a year and ask how my back is.'],
 rook:['I’ve handed the muster book to the ferrymen. They went straight to the page with the dead on it.',
  'All those years at his right hand and I never noticed how cold it is on the other side of that chair.',
  'The abbess and I still meet at dawn to count the sacks. I’ve begun carrying a few just to keep my hands warm.'],
 white:['They carried the first step down to the water. Every pilot taking office has to stand on it, even in winter.',
  'She came up the back way with a bucket and a brush. By noon every stair was white again.',
  'Two sisters share the keys. They’re never in the same place at the same time. A boy with a good pair of legs has found work.'],
 crown:['The doors have gone. I find myself turning a key in the empty air every night before bed.',
  'The queen has a prodigious appetite. One place at table, two helpings. I think I can live with that.',
  'We let the old men bring their checkerboard into the audience chamber. The hour of judgment is after lunch.'],
 bell:['I sent Kit a set of voting glasses. One broke in transit. She’s asked for the pieces too, for dissent.',
  'We’ve cast a single note for the coronation. My ears rang for a week after we struck it. All down the eastern shore, children sang it back.',
  'We ring when the grain comes in. The sisters insist we ring again when the last of it goes out.'],
 pine:['They asked for a mast that would pass under every bridge. I sent a hinge and waited. Today a great cheer went up from the yard.',
  'There’s a new mark for the queen’s timber. Small enough that my thumb can cover it. I like her better already.',
  'The sisters pay in oats now. My horse has put on weight and I’ve had to take in my belt.'],
 tarn:['We sent a woman who can stay under for two minutes without breathing. She’ll do well in a long debate.',
  'The queen has sent a surveyor in a boat with a little desk. I think he likes it here. We’ve moved him twice.',
  'Rations for the whole street and a parcel for the tax man who went missing last year. I suppose I’ll have to let him out.'],
 drift:['The new court has asked me who owns a crown that washes up on an empty shore. I hate a trick question.',
  'I gave Vey the first ship to come off the rocks under her flag. She sent back the crew and kept the timber.',
  'The sisters have put a roof over the red hull. The goose has taken to standing on top of it like a weathercock.'],
 ash:['The pilots brought me their little iron voting box. They’ve worn the hinge out already.',
  'Six links went to the queen. The rest came to us. I have never had a better season for making ploughshares.',
  'We’ve been casting spoons all month. When I close my eyes at night I see that little hollow full of light.']
}
export function audienceLine(w,id){
 const r=w.realm
 if(r.rule)return responses[id][['keel','march','light'].indexOf(r.rule)]
 if(id==='thorn'&&cleared(w,id))return 'I know who took my patrol off the road. You can keep your weapon. Anyone who got past those three is dangerous with a spoon.'
 if(id==='elm'&&cleared(w,id))return 'My men came home on foot. You can cross for free. You can also explain to me what you propose to do about the next army down that road.'
 if(id==='rook'&&cleared(w,id))return 'I’ve read the report from the ridge. You took out that nest for a handful of crowns? I could find a place for you here.'
 return towns[id].petition
}

export const realmHashes=/*__KW_REALM__*/null
export function hydrateRealmPort(id,d){
 if(!d)return
 const t=towns[id];if(t&&d.town)Object.assign(t,d.town)
 const s=stories[id];if(s&&d.story){s.opening=d.story.opening;s.reply=d.story.reply;d.story.options?.forEach((o,i)=>{if(s.options[i])Object.assign(s.options[i],o)})}
 const w=witnesses[id];if(w&&d.witness)Object.assign(w,d.witness)
 const f=flotilla[id];if(f&&d.flotilla){f.voice=d.flotilla.voice;d.flotilla.legs?.forEach((l,i)=>{if(f.legs[i])Object.assign(f.legs[i],l)})}
 const b=bridges[id];if(b&&d.bridge){b[1]=d.bridge[0];b[2]=d.bridge[1];b[3]=d.bridge[2]}
 const tb=tables[id];if(tb&&d.table){tb.scene=d.table.scene;d.table.toasts?.forEach((x,i)=>{if(tb.toasts[i])Object.assign(tb.toasts[i],x)})}
 if(d.responses&&responses[id])responses[id]=d.responses
}
