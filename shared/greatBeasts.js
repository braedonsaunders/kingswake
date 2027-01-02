import {rank} from './growth.js'
import {mill} from './millwright.js'
import {haul} from './lastHaul.js'
import {reserveAt} from './reserves.js'
// The old blood remembers the kill even if the hunter has yet to hear the story.
export const gifts={
 raftwood:{name:'Raftwood',cost:24,tap:true,burst:32,line:'At the water’s edge, face the shallows. Tap comma for a driftwood crossing lasting 32 seconds.'},
 lifeline:{name:'Lifeline',cost:16,tap:true,burst:8,line:'On firm ground, face a swimmer or a fallen friend. Tap comma to throw a line.'},
 borrowedstep:{name:'Borrowed Step',cost:18,tap:true,burst:4,line:'Tap comma. Your shadow walks your last four seconds again, even in a canoe.'},
 holdnote:{name:'Hold the Note',cost:21,tap:true,burst:9,line:'Tap comma to catch an arrow or spell. Aim and tap again to send it on.'},
 hatchwing:{name:'Hatch-Wing',cost:18,tap:true,burst:7,line:'Tap comma to turn the wind behind your sail. In a fall, spread wings to glide.'},
 drykeel:{name:'Dry Keel',cost:25,tap:true,burst:24,line:'At the oars tap comma. Carry the loaded boat over low ground for 24 seconds.'},
 windcall:{name:'Wind-Call',cost:30,tap:true,burst:12,line:'Tap comma to fill a sail or hold comma to calm it. Ashore it turns arrows aside.'},
 emberroar:{name:'Ember-Roar',cost:38,tap:true,line:'Tap comma to stagger foes, break ice and kindle wood and arrows.'},
 rootsnare:{name:'Root-Snare',cost:24,tap:true,burst:3,line:'Look down at soil and tap comma. Roots hold a five metre circle for three seconds.'},
 veilsight:{name:'Veil-Sight',cost:16,tap:true,burst:9,line:'Tap comma to see tracks, hidden folk and old stones within sixty metres.'},
 mistmire:{name:'Mist & Mire',cost:32,tap:true,line:'Tap comma for twenty seconds of fog. Gold water is shallow. Blue is deep.'},
 deepcurrent:{name:'Deep-Current',cost:2.4,line:'Hold comma for quiet water, long dives and sight of thin ice.'},
 bloodcurrent:{name:'Blood-Current',cost:4,line:'Hold comma to swim, paddle and ram harder.'},
 winterblood:{name:'Winter-Blood',cost:2.6,line:'Hold comma to turn the cold and break cursed ice with a blow.'},
 stoneskin:{name:'Stone-Skin',cost:13,line:'Hold comma to turn claws, arrows and cold. Your feet weigh a ton.'},
 packscent:{name:'Pack-Scent',cost:2.3,line:'Hold comma to follow fresh scent. Tap it to scatter beasts and rally friends.'},
 beastward:{name:'Beast-Ward',cost:1.6,line:'Hold comma to feel wild animals and pass among them in peace.'},
 tidegrip:{name:'Tide-Grip',cost:24,tap:true,burst:20,line:'Aboard your ship, tap comma. She stands upright and takes half the blow for 20 seconds.'}
}
// Distance to the spine, from the base of the tail to the snout.
export function mawGap(e,p){
 const dx=p.x-e.x,dz=p.z-e.z,u=Math.sin(e.yaw),v=-Math.cos(e.yaw)
 const t=Math.max(-2.8,Math.min(4.45,dx*u+dz*v))
 return Math.hypot(dx-u*t,dz-v*t)+Math.max(0,t-1)*.25
}
const bear={kind:'warbear',name:'War-bear',voice:'bear',r:33,handler:true,
 hint:'The handler watches the road. Keep clear of the saddle.',
 moves:['rush','swipe','maul','stamp'],
 quarry:{hp:245,body:[.52,.96,1.5],head:[.99,1.3,.35],warn:14,run:6,meat:12,skin:['bearskin',2]}}
const hound={kind:'barrowhound',name:'Barrow-hound',voice:'dog-bark',dark:true,r:32,
 hint:'Something in the mist is wearing a collar.',
 moves:['leap','tear','rake','savage'],
 quarry:{hp:104,body:[.32,.63,1.09],head:[.7,1.08,.25],warn:18,run:8.2,pelt:1}}
const drake={kind:'marshdrake',name:'Marsh-drake',water:true,r:64,voice:'huff',
 hint:'A ridge of scales. Turn for deep water or guard against the jaws.',
 moves:['surge','snap','lash','snap'],
 quarry:{hp:142,body:[.39,1.04,.67],head:[1.46,.48,.32],warn:24,run:5.1,meat:7,hide:3}}
const bark={kind:'barkback',name:'Barkback',wood:true,scale:.56,r:30,voice:'huff',
 hint:'Watch the long arm. A barkback sleeps by day.',
 moves:['swipe','maul','stamp','swipe'],
 quarry:{hp:225,body:[1.09,.94,3.75],head:[1.19,3.24,.54],warn:14,run:2.54,goods:{wood:6,stone:2}}}
const shepherd={wood:true,r:42,voice:'fall',hint:'Get clear of the roots. Leave the grove.',
 moves:['bough','uproot','bough','uproot'],
 quarry:{hp:920,body:[.97,1.15,8.2],head:[1.43,7.06,1.02],warn:42,run:2.7,goods:{heartwood:3,resin:3,bark:4}}}
// A double girdle of gold lichen on the surveyed stem. Names here are
// the shepherds' own, never additional map places.
export const groves={
 pineent:{...shepherd,name:'Long Shadow',x:-26484,z:-1162,mark:'8qo4xv',lines:[
  'Stand here. The wind has something to say.',
  'I knew your blood when it ran in seven hands.',
  'One hand on the rock. Six with a hold of it.',
  'The grey one passed below me. My shadow went with him.',
  'It came back in the morning. Thin.',
  'Have you all your shadow?']},
 cedarent:{...shepherd,name:'Low Bough',x:-10249,z:-11818,mark:'7gezh6',lines:[
  'Lift your foot. Thank you.',
  'There is a cedar there. Two days old.',
  'The old blood used to hear them at that age.',
  'When the rock opened, the little ones heard a child.',
  'She was counting strokes of an oar.',
  'Has she stopped counting?']},
 birchent:{...shepherd,name:'White Sleeve',x:-15227,z:4513,mark:'9f7q2t',lines:[
  'The elves left me a letter. Inside.',
  'I shall read it when I fall.',
  'Your blood can read it standing.',
  'A man in grey put his hand on the rock.',
  'He had a letter too. In his palm.',
  'Will you show me yours?']},
 islepine:{...shepherd,kind:'pineent',name:'Last Ashore',x:8498.5,z:3421.5,mark:'9ah65c',lines:[
  'Another boat. I used to count them.',
  'Three came through the rock. The night went out.',
  'I heard the old blood in the first boat.',
  'Four small heartbeats. One very slow one.',
  'I have heard that one under the lake.',
  'Which way is it going now?']}
}
const small={kind:'entling',name:'Entling',wood:true,r:21,voice:'chitter',
 quarry:{hp:24,body:[.18,.14,.59],head:[.096,.49,.098],run:4.1,goods:{heartwood:1,resin:1,bark:2}}}
const shoots={}
for(const [j,{x,z}] of [...Object.values(groves),{x:-30969,z:3098},{x:-30716,z:3299},{x:-8609,z:-13402},{x:-5078,z:-10754}].entries()){
 for(let i=0;i<3;i++)shoots[i||j?'shoot'+j+i:'entling']={...small,x:x+2.6*Math.sin(i*2),z:z+2.6*Math.cos(i*2),scale:.88+i*.09,twig:i}
}
// The animal changes its footing between attacks, never during a tell.
export const hurtStage=e=>e.hp<=.31*e.maxHp?2:e.hp<=.66*e.maxHp?1:0
export const companyHealth=(hp,n)=>Math.round(hp*(1+.42*Math.min(5,Math.max(0,n-1))))
// The survey's closed shoreline, including the two narrow arms. The
// channel between them belongs to Warren Bay, even close to shore.
export function onHaddo(chart,x,z){
 if(x< -33700||x> -33336||z<2415||z>2733)return false
 const ring=(chart.source||chart).coast?.[1563]
 if(!ring)return false
 let inside=false
 for(let i=1;i<ring.length;i++){
  const [u,v]=ring[i-1],[a,b]=ring[i]
  if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))inside=!inside
 }
 return inside
}
// The southern ridge of Haddo. Keep the forks tied to their trees.
export const roosts=[
 ['979sdh',-33525.5,2684.5,3.7],['97b6xz',-33520.5,2693.5,4.4],
 ['978dt2',-33522.5,2674.5,3.8],['97ahns',-33514.5,2689.5,3.9],
 ['97b6xx',-33527.5,2694.5,3.35]
].map(([id,x,z,h],i)=>{
 const yaw=[2.88,2.4,3.77,2.57,4.17][i]
 return {id,x,z,h,yaw,tipX:x+2.63*Math.cos(yaw),tipZ:z-2.63*Math.sin(yaw)}
})
export const dens={
 borrower:{phases:['The long shadow','The branches','The theft'],name:'The Borrower',dusk:true,gift:'borrowedstep',x:-33524,z:2684,r:26,elder:true,voice:'huff',
  hint:'Step off the long shadow. Cast Light on it to hold him.',
  moves:['longshadow','castbranch','theft'],
  quarry:{hp:1310,body:[.46,1.26,1.42],head:[1.49,1.12,.32],warn:22,run:7,furs:2}},
 millwright:mill,lasthaul:haul,
 reddrummer:{phases:['The knock','Answering wood','The last roll'],name:'The Red Drummer',gift:'holdnote',x:-2649,z:-12855,r:31,elder:true,voice:'knock',
  hint:'Jump the wave of leaves. Hit the red breast in the quiet.',
  moves:['thump','reply','roll','lastbeat'],
  quarry:{hp:3250,body:[1.12,1.9,2.58],head:[1.38,3.47,.43],warn:23,run:4,goods:{hawkfeather:12}}},
 lasthatch:{phases:['The shallows','The split shell','The turning wind'],name:'The Last Hatch',gift:'hatchwing',x:42367,z:2754,r:39,elder:true,voice:'wings',
  hint:'She turns the wind where you look. Step between the threads when they settle.',
  moves:['bankrush','slough','filaments','afterwind'],
  quarry:{hp:3590,body:[.93,1.54,1.54],head:[1.55,1.84,.63],warn:34,run:5,goods:{resin:6}}},
 longcarry:{phases:['The red wool','Between waters','The last hook'],name:'The Long Carry',gift:'drykeel',dawn:true,x:-12722,z:10718,r:84,elder:true,voice:'creak',
  hint:'One bite. Then a long breath. Strike the red wool while he rests.',
  moves:['bill','gunwale','painter'],
  quarry:{hp:2650,body:[1.96,2.58,2.62],head:[3.63,1.86,.75],warn:22,run:1.54,goods:{wood:7,cloth:2}}},
 galebreaker:{phases:['First gust','Low sweeps','Headwind'],name:'The Gale-Breaker',gift:'windcall',x:-16242,z:-4405,r:48,elder:true,voice:'eagle',
  hint:'Watch the needles. Take cover behind rock. Shoot the sailcloth.',
  moves:['crosswind','stoop','wingbeat','hookbill'],
  quarry:{hp:560,body:[.79,1.29,2.12],head:[1.88,2.45,.48],warn:37,run:4.2}},
 cinderback:{phases:['Stockade','Hot iron','Last charge'],name:'The Cinder-Back',gift:'emberroar',x:22745,z:13990,r:58,elder:true,voice:'bear',
  hint:'Plant a spear in his path. Water cools the plates. Strike when they steam.',
  moves:['breach','coalroar','caststake','clout'],
  quarry:{hp:870,body:[1.05,1.8,3.32],head:[1.76,2.64,.63],warn:32,run:4.8}},
 pineweaver:{name:'Pine-Hollow Weaver',gift:'rootsnare',hollow:true,x:1466,z:5616,r:34,voice:'rope',
  hint:'The needles stir underfoot. Step clear. Cut the cords or burn them.',
  moves:['pin','pendulum','shroud'],quarry:{hp:760,body:[1.12,1.75,3.48],head:[1.74,2.65,.68],warn:22,run:6.4}},
 hollowking:{phases:['Three stags','Circling mist','Twin charges'],name:'Hollow-King',gift:'veilsight',hollow:true,fog:true,x:31167,z:5353,r:70,voice:'bell-ship',
  hint:'Trust the tracks. Step inside his antlers.',
  moves:['whitehart','tines'],quarry:{hp:890,body:[.69,1.77,3.05],head:[2.04,3.65,.46],warn:24,run:9}},
 sedgemaw:{name:'Old Sedge-Maw',gift:'mistmire',x:26600,z:13140,r:86,water:true,elder:true,voice:'huff',
  hint:'She follows the oars. Drift on her blind side. Strike the old irons.',
  moves:['mawsnap','mawsnap','broadtail','upwell'],
  quarry:{hp:945,body:[1.27,2.89,1.34],head:[3.66,1.67,.85],warn:65,run:5.8}},
 drowned:{phases:['The well','The inner ring','The rising hand'],name:'The Drowned Warden',gift:'deepcurrent',x:24200,z:-3300,r:39,water:true,deep:true,bell:true,voice:'bell-ship',
  hint:'Stand on stone at ebb. Dive when the ring floods. Throw when he bows.',
  moves:['sound','undertow'],
  quarry:{hp:1040,body:[2.62,4.1,4.3],head:[4.8,3.86,1.64],warn:32,run:5}},
 ironjaw:{phases:['Under the keel','Across the wake','Double back'],name:'Old Iron-Jaw',gift:'bloodcurrent',x:15460,z:-1435,r:172,water:true,deep:true,voice:'slap',
  hint:'A wake against the wind. Lead her south onto the shoal. Throw when she rolls.',
  moves:['upstrike','rakeOars'],
  quarry:{hp:940,body:[.78,4.92,1.06],head:[4.4,.14,.75],warn:80,run:11}},
 frostking:{phases:['On the ferry','Broken ice','Whiteout'],name:'The Frost-Barrow King',ice:true,gift:'winterblood',voice:'collapse',r:54,
  hint:'Carved on the keel · Oswin, ferryman. He took the children across first.',
  moves:['keel','keel','hewer','keel'],
  quarry:{hp:840,body:[.64,.52,2.95],head:[.04,2.65,.4],warn:34,run:4.6}},
 icewight:{name:'Ice-wight',ice:true,voice:'collapse',r:36,
  hint:'Fire holds them. Iron breaks them.',
  moves:['hewer','hewer','keel','hewer'],
  quarry:{hp:128,body:[.42,.39,1.98],head:[.06,1.79,.26],warn:24,run:4.9}},
 underice:{name:'Gral hunter',ice:true,voice:'slap',r:62,
  hint:'Breathing holes. Keep moving.',
  moves:['hookice','hookice','hookice','hookice'],
  quarry:{hp:115,body:[.47,.44,2],head:[.07,1.78,.28],warn:16,run:5}},
 icewolf:{name:'Lake wolf',kind:'wolf',ice:true,voice:'wolf',r:31,
  hint:'Hold up a lantern or make for the ship.',moves:['leap','tear','rake','savage']},
 marshdrake:{...drake,x:-14957,z:93},
 silt:{...drake,x:15890,z:4315},
 rushes:{...drake,x:-8498,z:-12640},
 ...groves,...shoots,
 quarrywarden:{name:'Quarry-Warden',gift:'stoneskin',wood:true,x:-20525,z:-7411,r:36,voice:'fall',
  hint:'Fire dries the moss. A maul or a heavy cut breaks the plates. Hide behind fallen stone.',
  moves:['heave','scythe','quake','rockfall'],
  quarry:{hp:810,body:[1.16,1.04,3.81],head:[1.21,3.24,.55],warn:18,run:1.62}},
 barkback:{...bark,x:-13015,z:5173},
 longridge:{...bark,x:20440,z:-14976},
 highfir:{...bark,x:20448,z:-14978},
 oldbank:{...bark,x:-24884,z:-954},
 warbear:{...bear,x:-28314,z:3300},
 pound:{...bear,x:-33400,z:-3065},
 barrowhound:{...hound,x:-25436,z:-769,rare:true},
 pines:{...hound,x:-13398,z:926,fog:true},
 vesksnapper:{name:'Reed-Hold snapper',x:-29760,z:360,r:78,water:true,voice:'slap',
  hint:'Keep beside the shell for shelter. Pull hard at the oars to break free.',
  moves:['surge','snap','lash','buck'],
  quarry:{hp:192,body:[.73,1.03,.96],head:[1.22,.82,.25],warn:24,run:3.6,meat:9,hide:2}},
 irontusk:{name:'Iron-Tusk',gift:'beastward',x:-28348,z:3154,r:60,
  hint:'He lowers his head before the charge. Lead him into heavy timber and cut at his flank.',
  moves:['gore','sweep','stamp','toss'],voice:'moose',
  quarry:{hp:850,body:[.58,1.34,2.4],head:[1.49,2.29,.41],warn:34,run:8.6,meat:20,skin:['moosehide',3]}},
 redthroat:{name:'Red-Throat',gift:'packscent',x:-27381,z:2287,r:53,dark:true,pack:3,
  hint:'She waits for a turned back. Hold a lantern against the pack. Strike while she calls.',
  moves:['bound','tear','rake','savage'],voice:'wolf',
  quarry:{hp:690,body:[.38,.82,1.35],head:[.92,1.34,.34],warn:31,run:8.8,meat:3,pelt:3}}
}
// A saved sailor may know the turn without ever meeting the Last Hatch.
// Only a true kill earns the glide, the trophy and credit in the mill book.
export const knowsGift=(p,k)=>p.gifts?.[k]
export const windSeconds=p=>gifts.windcall.burst+Math.floor((Math.max(rank(p,'restoration'),rank(p,'combatMagic'))-1)/33)*3
export function giftHint(p,k){
 const line=gifts[k].line
 return k==='windcall'||k==='hatchwing'?line+' Wind lasts '+windSeconds(p)+' seconds and grows with magic.':line
}
export const remembered=(p,kind)=>p?.gifts?.[dens[kind]?.gift]
export const awake=(p,key,now)=>p?.blood===key&&p.untilBlood>now
// Each section falls separately. Leave a cart-width gap where the road ran.
export const stakes=[[-4,-7],[0,-7],[4,-7],[-4,7],[4,7]].map(([x,z],i)=>({
 x:dens.irontusk.x+x,z:dens.irontusk.z+z,id:'tusk'+i
}))
export const stockade=[[-6,-9],[-2,-9],[6,-9],[-6,9],[2,9],[6,9]].map(([x,z],i)=>({
 x:dens.cinderback.x+x,z:dens.cinderback.z+z,id:'siege'+i
}))
export function timber(v,x,z,r){
 if(Math.abs(x-dens.cinderback.x)<12&&Math.abs(z-dens.cinderback.z)<13&&wildGround(v,dens.cinderback))
  return stockade.find(o=>!v.felled?.[o.id]&&Math.abs(o.x-x)<2+r&&Math.abs(o.z-z)<.19+r)
 if(Math.abs(x-dens.irontusk.x)>9||Math.abs(z-dens.irontusk.z)>10)return
 return stakes.find(o=>!v.felled?.[o.id]&&Math.abs(o.x-x)<2+r&&Math.abs(o.z-z)<.19+r)
}
// The cut is already there in the survey. Only the drilled slabs and
// the loose blocks on its floor can move. Keep the whole place off claims.
export const cut=dens.quarrywarden
export const wildGround=(v,a)=>!reserveAt(a.x,a.z)&&!v.holds?.some(h=>Math.hypot(h.x-a.x,h.z-a.z)<=400+a.r+5)&&
 !v.builds?.some(b=>(a.hollow||a.elder)&&['cottage','harbour','claim'].includes(b.kind)&&Math.hypot(b.x-a.x,b.z-a.z)<=405+a.r||Math.abs(b.x-a.x)<a.r+16&&Math.abs(b.z-a.z)<a.r+16)
export const wall={x:cut.x-4,z:cut.z}
export function granite(v,x,z,r,y,clear=false){
 if(Math.abs(x-cut.x)>42||Math.abs(z-cut.z)>42||!clear&&!wildGround(v,cut))return false
 const q=v.quarry
 if(!q?.fell&&Math.abs(x-wall.x)<1.18+r&&Math.abs(z-wall.z)<5.45+r&&(y==null||y<12.4))return true
 return q?.blocks?.some(b=>(y==null||y<b.y+1.98&&y>b.y-.28)&&(x-b.x)**2+(z-b.z)**2<(1.07+r)**2)
}
// Surveyed leaders around the hollow. A cord goes when either tree falls.
export const stems=[
 ['9jz683',1455.5,5612.5],['9jygxx',1465.5,5608.5],['9jz687',1474.5,5613.5],
 ['9k0ksm',1468.5,5623.5],['9k0ksk',1461.5,5624.5],['9k0ksi',1452.5,5620.5],
 ['9jx2df',1454.5,5601.5],['9jx2dj',1474.5,5599.5],['9jz689',1481.5,5612.5],
 ['9k1zd4',1479.5,5633.5],['9k437p',1464.5,5643.5]
].map(([id,x,z])=>({id,x,z}))
export const cords=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4],[0,6],[6,7],[7,8],[8,9],[9,10],[10,5]].map(([a,b])=>[stems[a],stems[b]])
export const threaded=(v,e,i)=>!(e?.cut&1<<i)&&cords[i].every(n=>!v.felled[n.id])
export const procession=[[31115,5323],[31132,5333],[31150,5343], [31167,5353]].map(([x,z])=>({x,z}))
export const greatBlows={
 longshadow:{pose:'leap',wind:2.48,lock:2.48,reach:1.92,damage:15,rest:3.25,label:'Shadow · step aside',sound:'wings'},
 castbranch:{pose:'swipe',wind:2.22,lock:2.22,reach:1.55,damage:14,rest:2.35,label:'Branch · move aside',sound:'snap'},
 theft:{pose:'bite',wind:2.44,lock:2.44,reach:1.48,damage:18,rest:3,label:'Your shadow · step clear',sound:'draw-point'},
 thump:{wind:1.85,lock:1.85,reach:25,damage:22,rest:3.8,label:'Jump the leaves',sound:'knock'},
 reply:{wind:1.82,lock:1.82,reach:25,damage:21,rest:3.6,label:'Echo · Jump again',sound:'knock'},
 roll:{wind:2,lock:2,reach:25,damage:19,rest:2.5,label:'Roll · Jump',sound:'wings'},
 lastbeat:{wind:2.55,lock:2.55,reach:25,damage:25,rest:3.3,label:'Last beat · Jump',sound:'knock'},
 bankrush:{wind:2.3,lock:2.3,reach:13,damage:27,rest:4.4,label:'Step out of the white wake',sound:'slap'},
 slough:{wind:2.2,lock:2.2,reach:13,damage:28,rest:4.1,label:'Empty skins · Step aside',sound:'creak'},
 filaments:{wind:2.65,lock:2.65,reach:13,damage:28,rest:4.3,label:'Between the tails',sound:'wings'},
 afterwind:{wind:2.65,lock:2.65,reach:13,damage:28,rest:4.3,label:'Look down · Find a gap',sound:'wings'},
 bill:{wind:1.85,lock:1.35,reach:6.45,damage:53,rest:8.4,label:'Beak · Step sideways',sound:'huff'},
 gunwale:{wind:2.25,lock:1.75,reach:5.65,damage:34,rest:4.6,label:'Broadside · Back away or climb',sound:'creak'},
 painter:{wind:3.35,lock:3.35,reach:8,damage:25,rest:5,label:'Taut rope · Cut it or step clear',sound:'rope'},
 crosswind:{wind:1.65,lock:1.35,reach:48,damage:0,rest:2.75,label:'Gust · find cover',sound:'wings'},
 stoop:{wind:2.66,lock:1.58,reach:4.36,damage:39,rest:2.55,label:'Stoop · sidestep',sound:'eagle',arc:.9,heavy:true},
 wingbeat:{pose:'sweep',wind:1.64,lock:1.04,reach:5.34,damage:26,rest:2.25,heavy:true,label:'Wing · step back',sound:'wings',arc:-.15},
 hookbill:{wind:1.26,lock:.87,reach:2.91,damage:31,rest:1.75,label:'Beak · guard',sound:'eagle',arc:.64},
 breach:{pose:'charge',speed:13,wind:1.96,lock:1.31,reach:2.94,damage:42,rest:2.5,label:'Charge · step aside',sound:'bear',heavy:true},
 coalroar:{pose:'maul',wind:2.2,lock:1.28,reach:11,arc:.61,damage:28,rest:2.75,label:'Hot iron · get behind him',sound:'huff',heavy:true},
 caststake:{pose:'swipe',wind:2.74,lock:1.38,reach:31,damage:37,rest:2.74,label:'Stake · move aside',sound:'fall',heavy:true},
 clout:{pose:'swipe',wind:1.54,lock:.88,reach:3.84,damage:32,rest:1.96,label:'Forepaw',sound:'bear'},
 pin:{wind:1.2,lock:1.2,reach:32,damage:19,rest:1.67,label:'Stirring needles',sound:'rope'},
 pendulum:{pose:'leap',wind:1.55,lock:.96,reach:3.13,damage:38,rest:2.13,label:'Swing',sound:'draw-heavy',speed:12,heavy:true},
 shroud:{wind:1.67,lock:1.22,reach:26,damage:11,rest:2.64,label:'Cocoon',sound:'furl'},
 whitehart:{pose:'charge',wind:1.82,lock:1.28,reach:3.07,damage:41,rest:2.34,label:'Pale charge',sound:'bell-ship',speed:13,heavy:true},
 tines:{pose:'sweep',wind:1.31,lock:.79,reach:4.24,damage:32,rest:1.7,label:'Hook · Step in',sound:'draw-point',arc:-.26},
 mawsnap:{pose:'bite',wind:1.79,lock:1.15,reach:5.9,damage:37,rest:2.2,label:'Bow bite · turn across',sound:'huff',arc:.82},
 broadtail:{pose:'sweep',wind:2.25,lock:1.54,reach:7,damage:28,rest:2.6,label:'Tail · back away',sound:'slap',arc:-1},
 upwell:{pose:'buck',wind:2.6,lock:1.86,reach:5,damage:25,rest:2.8,label:'Rising back · pull clear',sound:'plunge',arc:.46},
 sound:{wind:2.9,reach:3.65,damage:22,rest:6.6,label:'A hand above the stone. Step aside.',sound:'bell-ship'},
 undertow:{wind:3.5,reach:3.2,damage:19,rest:7,label:'The water draws in. Swim across or dive.',sound:'plunge'},
 upstrike:{wind:2.65,reach:3.4,damage:21,rest:4.6,label:'Below the keel! Pull clear or brace.',sound:'slap'},
 rakeOars:{wind:2.9,reach:4.6,damage:13,rest:4,label:'Along the oars! Turn away.',sound:'slap'},
 keel:{pose:'crush',wind:1.57,lock:.84,reach:3.15,damage:32,rest:2.1,label:'Maul',sound:'collapse',heavy:true},
 hewer:{pose:'cut',wind:1.19,lock:.64,reach:2.47,damage:21,rest:1.55,label:'Hew',sound:'huff',arc:-.18},
 hookice:{pose:'thrust',wind:1.72,lock:1.03,reach:2.5,damage:24,rest:2,label:'From below',sound:'slap'},
 bough:{pose:'scythe',wind:1.91,lock:1,reach:6.7,damage:49,rest:2.1,label:'Low branch',sound:'fall',arc:-.3,heavy:true},
 uproot:{pose:'quake',wind:2.39,lock:1.54,reach:6.3,damage:56,rest:2.7,label:'Roots',sound:'stomp',arc:-1,heavy:true},
 heave:{wind:2.65,lock:1.42,reach:31,damage:36,rest:2.54,label:'Thrown stone',sound:'fall',heavy:true},
 scythe:{wind:1.52,lock:.82,reach:4,damage:31,rest:1.85,label:'Long arm',sound:'huff',arc:-.41},
 quake:{wind:1.88,lock:1.1,reach:4.4,damage:39,rest:2.35,label:'Stamp',sound:'stomp',arc:-1,heavy:true},
 rockfall:{wind:3.1,lock:2.4,reach:13,damage:48,rest:3.5,label:'Falling wall',sound:'fall',heavy:true},
 surge:{pose:'rush',wind:1.34,lock:.63,reach:2.18,damage:22,rest:1.87,label:'Surge',sound:'slap',speed:5.6},
 lash:{pose:'sweep',wind:1.24,lock:.63,reach:2.65,damage:18,rest:1.54,label:'Sweep',sound:'slap',arc:-.52},
 buck:{pose:'stamp',wind:1.37,lock:.71,reach:2.45,damage:22,rest:1.64,label:'Heave',sound:'slap',arc:-1},
 snap:{pose:'rush',wind:1.18,lock:.53,reach:2.28,damage:21,rest:1.88,label:'Snap',sound:'slap'},
 gore:{pose:'charge',wind:1.55,lock:.74,reach:2.54,damage:41,rest:2,label:'Charge',sound:'moose',speed:12,heavy:true},
 sweep:{pose:'sweep',wind:1.13,lock:.5,reach:3.04,damage:23,rest:1.32,label:'Antlers',sound:'huff',arc:-.52},
 stamp:{pose:'stamp',wind:1.26,lock:.65,reach:2.72,damage:29,rest:1.58,label:'Stomp',sound:'stomp',arc:-1,heavy:true},
 toss:{pose:'toss',wind:.98,lock:.48,reach:2.91,damage:26,rest:1.46,label:'Toss',sound:'moose',arc:.55},
 bound:{pose:'leap',wind:1.1,lock:.52,reach:2.15,damage:24,rest:1.53,label:'Spring',sound:'huff',speed:10},
 tear:{pose:'rush',wind:.85,lock:.44,reach:2.25,damage:17,rest:1.18,label:'Bite',sound:'dog-bark'},
 rake:{pose:'swipe',wind:1,lock:.48,reach:2.55,damage:22,rest:1.32,label:'Rake',sound:'huff',arc:-.14},
 savage:{pose:'maul',wind:1.42,lock:.64,reach:2.39,damage:34,rest:1.94,label:'Throat',sound:'wolf',heavy:true}
}

// Two broken causeways. The gaps are wide enough for a canoe. The last arch
// faces the small island. The bronze hangs below its lintel, under the lake.
export const bell={x:dens.drowned.x,z:dens.drowned.z+11,y:-1.45}
export const ringStones=[]
for(const [r,n,width] of [[11,21,3.4],[21,35,2.9]])for(let i=0;i<n;i++){
 if((r===11?[0,5,6,15]:[0,1,9,16,17,21,24,25,26,32,34]).includes(i))continue
 const a=i*2*Math.PI/n
 ringStones.push({x:r*Math.sin(a),z:r*Math.cos(a),a,r,w:2*r*Math.tan(Math.PI/n),width,y:.28+.116*Math.sin(i*31+r),high:i%5===2})
}
const protectedStone=h=>Math.hypot(h.x-dens.drowned.x,h.z-dens.drowned.z)<=425
export const ringClear=v=>!v?.holds?.some(protectedStone)&&!v?.builds?.some(b=>b.kind==='cottage'&&protectedStone(b))
export function ringPost(x,z){
 x-=dens.drowned.x;z-=dens.drowned.z
 if(Math.abs(x)>25||Math.abs(z)>25)return false
 return Math.hypot(Math.abs(x)-2.52,z-11)<1.02||ringStones.some(o=>o.high&&Math.hypot(x-o.x-(o.width*.5-.56)*Math.sin(o.a),z-o.z-(o.width*.5-.56)*Math.cos(o.a))<.9)
}
export function ringFloor(x,z,v){
 x-=dens.drowned.x;z-=dens.drowned.z
 if(Math.abs(x)>25||Math.abs(z)>25||!ringClear(v))return -Infinity
 for(const o of ringStones){
  const u=x-o.x,v=z-o.z
  if(Math.abs(u)>3||Math.abs(v)>3)continue
  const s=Math.sin(o.a),c=Math.cos(o.a),d=u*s+v*c
  if(Math.abs(d)<o.width*.5&&Math.abs(u*c-v*s)<o.w*.5*(1+d/o.r))return o.y
 }
 return -Infinity
}
export function ringLevel(x,z,tide){
 if(!tide)return 0
 const d=Math.hypot(x-dens.drowned.x,z-dens.drowned.z)
 return tide*Math.max(0,Math.min(1,(35-d)/11))
}

export const galeTrack='den:galebreaker/0'
// A high circle above the same peak, sinking into the last turn.
// At long range the lake clock alone supplies the pose.
export function overCrag(time,ground){
 const home=dens.galebreaker,a=time*.235,k=time%64
 const f=Math.sin(Math.PI*.5*Math.min(1,k/8,Math.max(0,(50-k)/8)))**2
 return {x:home.x+Math.sin(a)*40*f,z:home.z+Math.cos(a)*40*f,
  y:ground+(76+9*Math.sin(a*.5))*Math.sqrt(f),yaw:Math.PI/2-a,phase:f?'fly':'rest'}
}
