// A journey runs up one side and back down the other. Only time lost
// (or made up) in company needs to be remembered when the road is empty.
import {roadLines} from './roads.js'
import {ports} from './harbors.js'
import {profile} from './roadLines.js'
import {weatherAt} from './skies.js'
import {seeded} from './rules.js'
const {sin,cos,min,max,round,floor,atan2,PI}=Math
const mod=(v,n)=>(v%n+n)%n
// Party, speaker, voice, conveyance, business, greeting, call from the road.
const roster=`carrier|Ada Muir|f|44|businesslike|carriage|Carrier’s wagon|Bundles on top, people inside. I’ll give you a shout before we start.|The wagon won’t wait for either of us.
pair|Bruno Costa|m|26|amused|horse|Brothers|My brother’s been on that horse since dawn. He’s forgotten how to get off.|Room for two, please!
hay|Louis Côté|m|58|dry|buggy|Hay cart|Good second cut. The first one drowned in three weeks of rain.|Move over, or the mare will eat your hat!
healer|Esther Lowe|f|39|urgent|horse|Healer|A baby on the way at the charcoal burners’. Which turn for the cottages?|Let me through, there’s a child coming!
pedlar|Alma Lehto|f|41|brisk|buggy|Pedlar|Needle through the cuff, see? That’s how close this cloth is woven.|I’ve a market to catch.
timber|Eino Harju|m|45|calm|buggy|Timber hauler|Every stick has a blue end. Count them if you like, the shipwright will.|Mind the ends of those poles.
cattle|Mick Reilly|m|24|weary|horse|Cattle drover|Two miles back they got a taste for cabbage. I owe a woman a garden.|Give the red one a little room.
flock|Aino Mäkelä|f|33|gentle|walk|Shepherd|They’ll follow that bell even through a kitchen door.|Stand still till the last one passes.
pack|Jos Martin|m|22|hopeful|walk|Ore seeker|Quartz in the sack. The dwarves at Hammer Point will tell me if I’m rich.|I can’t see my feet under all this.
children|Ida Mills|f|11|curious|walk|Children|We’re measuring the lake in steps. I said we’d need more than six.|The big bell’s about to go!
wedding|Alice Gray|f|25|elated|carriage|Wedding|See the blue ribbon? My sister sent it all the way from Crown Shore.|They’re waiting for me on the hall steps!
funeral|Ruth Denis|f|56|solemn|carriage|Funeral procession|His old team knew the way. We haven’t touched the reins all morning.|Please stop and let us go by.
minstrels|Tony Bellini|m|33|breathless|walk|Minstrels|They’ve started the feast without a single horn.|Make way for the horns!
patrol|Serjeant Ward|m|40|watchful|horse|Road wardens|Lost a green trunk? There’s one in the ditch with a wedding dress in it.|Keep the middle of the road clear.
tramp|Will Cotton|m|64|wry|walk|Tramp|I mend pots on wet days. On dry days I mend my boots.|Which side do you fancy?
hunter|Leona Page|f|38|practical|horse|Deer hunter|A clean shot and a long drag uphill. Pass me that end of the rope.|Easy there, she’s carrying a buck.
axle|Gordon Mills|m|36|frustrated|buggy|Split axle|That wheel’s loose again. A block of timber would hold it till town.|Careful, that wheel could come right off.
bolted|Pearl Woods|f|29|shaken|horse|Runaway mare|Something howled and she took the bit between her teeth. Hold her a moment?|Take her bridle if you can!
fish|Claude Blais|m|47|cheery|buggy|Fishmonger|Fresh pickerel! Wrap her in wet moss and she keeps right till supper.|Let me pass, my ice is melting faster than my patience!
eggs|Ellen Horne|f|48|anxious|buggy|Egg carrier|Eight dozen left. That last rut cost me breakfast for a family of five.|One sudden stop and that’s an omelette!
masons|Borin Greyhand|m|37|precise|walk|Road masons|That red stake’s where the old road ran. We’ve been arguing over half an inch.|Just past the cord, if you please.
milk|Jean Duval|m|20|sleepy|buggy|Milk round|First call is the inn. Their cook tells the hour by my milk cans.|Let me roll by, my cream is turning to butter in this sun!
seam|Nellie Carr|f|54|confiding|walk|Dressmaker|It took me a week to sew those pearls on. Today she wants them off.|A little space for the train, please.
messenger|Saelis Fern|f|29|laconic|horse|Messenger|Lothalen to Lungehold, and nobody is to read it. I have not read it.|I ride for three towns. Stay to one side.
honey|Fiona Grant|f|61|warm|buggy|Beekeeper|Have a spoonful. You can taste the basswood in this batch.|The bees are getting restless.
gang|Sandro Vita|m|34|tired|walk|Causeway gang|The cook’s promised hot pie if we’re back before dark.|Let the gang through to supper.
recruit|Pat Dunn|m|21|eager|walk|Recruit|New boots, new spear. My father packed six pairs of socks.|Leave a gap for my kit.
racer|Kit Brodie|f|27|competitive|horse|Fair rider|I took second in the hurdles. Today we’re practising the turn for home.|Hold the line, I’m coming past!
locks|Dagna Coalwright|f|55|meticulous|buggy|Locksmith|Put your ear to the box. Seven locks, and no two of them alike.|Gently now, the springs are wound.
pilgrim|Brother Paul|m|59|kind|walk|Pilgrim|There’s a stone at the end of this road that my order has been walking to for two hundred years. Nobody wrote down which.|May I pass on your left?
quilt|Mae Ford|f|35|pleased|walk|Weavers|All these scraps came from feast day dresses. There’s a whole village in this bag.|Mind the bundle, it’s pinned.
crier|Owen Hale|m|17|loud|horse|Town crier|They found the missing silver under a bench! That one costs nothing. The next one does.|News coming through!
rover|Mabel Orr|f|42|quiet|horse|Lake rider|See the white mark on that birch? That’s where the snow came up to in March.|My horse likes a wide berth.
laundry|Bea Pratt|f|31|laughing|buggy|Laundry cart|Sheets from the inn. I could sail to the other shore on this lot.|Don’t splash the linen!
baker|Pietro Rossi|m|43|generous|buggy|Bread round|I wrapped the warm ones in a blanket. There’s a heel going spare.|The second batch is in the oven.
orcs|Gorza Splitoak|f|46|blunt|walk|Ice cutters|We cut it in March, we sell it in July. You people call that clever. We call it a shed.|Heavy. Move.
guide|Ed Roy|m|53|observant|horse|Fishing guide|Watch the swallows skimming low on the water. That’s where the big trout rise.|Mind the rod tied to my saddle!`.split('\n').map(row=>{
 const [role,name,sex,age,temper,kind,title,hello,blocked]=row.split('|')
 return {role,name,sex,age:+age,temper,kind,title,hello,blocked}
})
export const travellers=new Map(roster.map(o=>[o.role,o]))
travellers.set('ore',{role:'ore',name:'Tharn Ashpot',sex:'m',age:55,kind:'buggy',title:'Ore hauler',temper:'dry',
 hello:'She hauls the ore. I carry her apples.',blocked:'Stand clear of the antlers.'})
travellers.set('mews',{role:'mews',name:'Silrin Reed',sex:'f',age:33,kind:'horse',title:'Fish hawker',temper:'quiet',
 hello:'She brings me pike. I bring her home.',blocked:'Softly. She can hear you through the hood.'})
export const wares={ore:['ore',3],pedlar:['cloth',3],fish:['fish',2],honey:['food',2],baker:['food',1],clock:['tools',6]}
export const journeys=[],byRoad=new Map(),byId=new Map()
const map=new Map(),cell=n=>floor(n/320)
export const roadsHere=q=>map.get(cell(q.x)+cell(q.z)*2048)||[]
// Local deliveries belong to the closest through road by each town.
// Their midpoint is an actual station, never a line to the harbour.
const calls=new Map()
for(const p of ports){
 const role=['oak','bell','pine'].includes(p.id)?'mews':['cairn','lamp'].includes(p.id)?'ore':['salt','west','rook'].includes(p.id)?'patrol':null
 if(!role)continue
 let best=1800
 for(const [road,r] of roadLines.entries())if(r.traffic){
  for(let i=0;i<r.S.length;i++){
   const d=Math.hypot(p.landX-r[3][2*i],p.landZ-r[3][2*i+1])
   if(d<best){best=d;calls.set(p.id,{road,role,at:r.S[i]})}
  }
 }
}
for(const [road,r] of roadLines.entries()){
 if(!r.traffic)continue
 const random=seeded(781037+road*11717),list=[],length=r.length_-42
 byRoad.set(road,list)
 for(let i=0;i<r[3].length;i+=2){
  const a=cell(r[3][i]),b=cell(r[3][i+1])
  const c=i?cell(r[3][i-2]):a,d=i?cell(r[3][i-1]):b
  for(let u=min(a,c)-1;u<=max(a,c)+1;u++)for(let v=min(b,d)-1;v<=max(b,d)+1;v++){
   const key=u+v*2048
   if(!map.has(key))map.set(key,new Set())
   map.get(key).add(road)
  }
 }
 const n=max(1,round(length/815))
 const path=r[2]<3,folk=roster.filter(o=>o.role!=='carrier'&&(!path||o.kind==='walk'||o.role==='rover'))
 for(let i=0;i<n;i++){
  const id=-(road*100+i),roll=random()
  const who=!path&&!i?travellers.get('carrier'):folk[floor(roll*folk.length)]
  const {kind,role}=who
  const slow=role==='funeral'||role==='flock'||role==='cattle'
  const speed=(slow?1.6:role==='healer'?10:({walk:1.52,horse:6,buggy:4,carriage:5})[kind])*(.86+.34*random())
  const j={id,road,length,role,kind,speed,phase:2*length*random(),seed:floor(random()*100000),duty:role==='carrier'?0:random()}
  if(role==='carrier'||wares[role]){
   // Five game hours between mail stops, including a twenty minute stay.
   j.stop=role==='carrier'?20:36
   j.leg=length/max(1,round(length/(role==='carrier'?1450:640)))
   j.period=role==='carrier'?300:200
   j.speed=j.leg/(j.period-j.stop)
   j.phase=role==='carrier'?0:floor(j.phase/j.leg)*j.leg
  }
  list.push(j);journeys.push(j);byId.set(id,j)
 }
 // The last mile into town. Keep their own turnarounds and market stops
 // on the same road clock as the longer journeys.
 let slot=92
 for(const [port,call] of calls){
  if(call.road!==road)continue
  const {role,at}=call,id=-(road*100+slot++),ore=role==='ore'
  const j={id,road,role,port,kind:travellers.get(role).kind,base:min(length-840,max(0,at-441)),length:840,
   speed:ore?3:4.2,phase:at>length/2?840:0,seed:Math.abs(id),duty:.21,...ore&&{stop:40,period:320,leg:840}}
  list.push(j);journeys.push(j);byId.set(id,j)
 }
 // Errands turn back within sight of the outskirts.
 if(!path&&r.class!=='lane')for(const side of [0,1]){
  const role=['milk','crier','rover','pack','seam','eggs','quilt'][(road*2+side)%7]
  const {kind}=travellers.get(role),id=-(road*100+90+side)
  const j={id,road,role,kind,base:side?length-940:0,length:940,speed:kind==='walk'?1.52:4.7,phase:1880*random(),seed:floor(random()*100000),duty:.3+.6*random()}
  list.push(j);journeys.push(j);byId.set(id,j)
 }
}
export function travelling(j,t,p){
 const hour=mod(t,2400)
 if(j.role==='children'&&!(hour<290||hour>=810&&hour<1090))return false
 if(j.duty>(hour>1400&&hour<2300?.16:1))return false
 return j.duty<=1-.68*weatherAt(t,p.x,p.z).storm
}
export function elapsed(j,t){
 if(!j.period)return t
 return t-min(j.stop,mod(t,j.period))-floor(t/j.period)*j.stop
}
export const progress=(j,t,delay=0)=>mod(j.phase+elapsed(j,t-delay)*j.speed,j.length*2)
export const waiting=(j,t)=>j.period?max(0,j.stop-mod(t,j.period)):0
export function roadClock(t){
 const m=floor(mod(t+620,2400)*.6+.001)
 return (floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m>=720?' pm':' am')
}
function point(r,d,out,road){
 const S=r.S,line=r[3]
 let l=0,h=S.length-1
 while(h-l>1){const i=(l+h)>>1;if(S[i]>d)h=i;else l=i}
 const k=(d-S[l])/(S[h]-S[l]||1)
 out.x=line[l*2]+(line[h*2]-line[l*2])*k
 out.z=line[l*2+1]+(line[h*2+1]-line[l*2+1])*k
 out.y=profile(road,l,k,out.x,out.z,r[4][l]+(r[4][h]-r[4][l])*k)
 out.bridge=r[5].some(([a,b])=>l>=a&&l<b)
 return out
}
// Average the tangent over the wheelbase. On a hairpin the nose starts
// coming round before the front axle crosses the survey peg.
const left={},right={}
export function station(j,phase,lane=1,out={}){
 const r=roadLines[j.road],p=mod(phase,2*j.length),dir=p<j.length?1:-1,from=21+(j.base||0),d=from+(dir===1?p:2*j.length-p)
 const end=min(d-from,j.length+from-d),offset=min(1.13,r[2]*.255)*lane
 point(r,d,out,j.road);point(r,d-dir*3,left,j.road);point(r,d+dir*3,right,j.road)
 const yaw=atan2(right.x-left.x,left.z-right.z),k=min(1,end/2)
 out.yaw=yaw+(1-k)*PI*.5*(d<from+j.length/2?-dir:dir)
 out.x+=cos(yaw)*offset*k;out.z+=sin(yaw)*offset*k
 out.pitch=atan2(right.y-left.y,6);out.roll=0
 out.end=end;out.at=d;out.dir=dir
 return out
}
// Before the traffic comes into view the quicker walker steps towards
// the middle to pass. Allow for the short errands at either end.
export function walkingLane(j,t){
 if(j.kind!=='walk')return 1
 const p=progress(j,t),up=p<j.length,at=(j.base||0)+(up?p:2*j.length-p)
 let gap=5
 for(const o of byRoad.get(j.road)){
  if(o.kind!=='walk'||o.speed>j.speed||o.speed===j.speed&&o.id>=j.id)continue
  const q=progress(o,t)
  if((q<o.length)!==up)continue
  gap=min(gap,Math.abs(at-(o.base||0)-(up?q:2*o.length-q)))
 }
 return 1-min(1,(5-gap)/4)*.86/min(1.13,roadLines[j.road][2]*.255)
}
export function placement(j,time,delay=0){
 return station(j,progress(j,time,delay),walkingLane(j,time-delay))
}
export const livery=j=>j.role==='patrol'?{team:'charger'}:j.role==='mews'?{mount:'buck'}:j.role==='ore'?{mount:'moose'}:({coat:['chestnut','black','dun','grey','bay','cream','roan','liver'][j.seed%8]})
