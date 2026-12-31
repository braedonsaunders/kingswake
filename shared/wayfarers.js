// A journey runs up one side and back down the other. Only time lost
// (or made up) in company needs to be remembered when the road is empty.
import {roadAt,roadLines} from './roads.js'
import {cities} from './cities/blocks.js'
import {weatherAt} from './skies.js'
import {seeded} from './rules.js'
const {sin,cos,min,max,round,floor,atan2,PI}=Math
const mod=(v,n)=>(v%n+n)%n
// Party, speaker, voice, conveyance, business, greeting, call from the road.
const roster=`mail|Ada Muir|f|44|businesslike|carriage|Mail coach|Letters up top, people inside. I’ll give you a shout before we start.|The post won’t wait for either of us.
pair|Bruno Costa|m|26|amused|horse|Brothers|My brother’s been on that horse since dawn. He’s forgotten how to get off.|Room for two, please!
hay|Louis Côté|m|58|dry|buggy|Hay cart|Good second cut, at least! The first one, ostie de câlisse de météo, she drowned in three weeks of rain!|Envoye, move over! The mare, crisse, she eats my whole profit while we stand here!
doctor|Dr Esther Lowe|f|39|urgent|horse|Doctor|A baby on the way at the sawmill. Please, which turn for the cottages?|Let me through, it’s a confinement!
proud|Nora Bain|f|32|delighted|car|Steam enthusiast|Listen to her idle. I fitted that valve myself with a pair of kitchen tongs.|Would you mind stepping clear of my paint?
nerves|Gus Kean|m|51|alarmed|car|New motorist|My daughter showed me how to start it. I wish she’d stayed for the rest.|I’m standing on the brake!
pedlar|Alma Lehto|f|41|brisk|buggy|Peddler|Needle through the cuff, see? That’s how close this cloth is woven.|I’ve a market to catch.
timber|Eino Harju|m|45|calm|buggy|Timber hauler|Every stick has a blue end. Count them if you like, the foreman will.|Mind the ends of those poles.
cattle|Mick Reilly|m|24|weary|horse|Cattle drover|Two miles back they got a taste for cabbage. I owe a woman a garden.|Give the red one a little room.
flock|Aino Mäkelä|f|33|gentle|walk|Shepherd|They’ll follow that bell even through a kitchen door.|Stand still till the last one passes.
pack|Jos Martin|m|22|hopeful|walk|Prospector|Quartz in the sack and a letter to the assay office tucked in my boot.|I can’t see my feet under all this.
school|Ida Mills|f|11|curious|walk|Schoolchildren|We’re measuring the lake in spelling books. I said we’d need more than six.|The big bell’s about to go!
wedding|Alice Gray|f|25|elated|carriage|Wedding|See the blue ribbon? My sister sent it all the way from Montréal.|The groom’s waiting on the church steps!
funeral|Ruth Denis|f|56|solemn|carriage|Funeral procession|His old team knew the way. We haven’t touched the reins all morning.|Please stop and let us go by.
band|Tony Bellini|m|33|breathless|walk|Brass band|We missed the train. They’ve started the parade without a single horn.|Make way for the cornet section!
patrol|Constable Ward|m|40|watchful|horse|Mounted patrol|Lost a green trunk? There’s one in the ditch with a wedding dress in it.|Keep the middle of the road clear.
tramp|Will Cotton|m|64|wry|walk|Tramp|I mend umbrellas on wet days. On dry days I mend my boots.|Which side do you fancy?
hunter|Leona Page|f|38|practical|horse|Deer hunter|A clean shot and a long drag uphill. Pass me that end of the rope.|Easy there, she’s carrying a buck.
axle|Gordon Mills|m|36|frustrated|buggy|Split axle|That wheel’s loose again. A block of timber would hold it till town.|Careful, that wheel could come right off.
bolted|Pearl Woods|f|29|shaken|horse|Runaway mare|She heard a whistle and took the bit between her teeth. Hold her a moment?|Take her bridle if you can!
fish|Claude Blais|m|47|cheery|buggy|Fishmonger|Fresh lake pickerel, mon ami! Wrap her in wet newsprint and she keeps right till supper, c’est garanti!|Attention, tabarnac! Let me pass, my ice is melting faster than snow in April!
eggs|Ellen Horne|f|48|anxious|buggy|Egg carrier|Eight dozen left. That last rut cost me breakfast for a family of five.|One sudden stop and that’s an omelette!
survey|Mr Greene|m|37|precise|walk|Survey crew|That red stake’s the township line. We’ve been arguing over half an inch.|Just past the chain, if you please.
milk|Jean Duval|m|20|sleepy|buggy|Milk run|First round is for the hotel, mon vieux! Their cook sets her clock by my milk cans, pas de blague.|Hey, câlisse! Let me roll by, my cream is turning to butter in this sun!
seam|Nellie Carr|f|54|confiding|walk|Dressmaker|It took me a week to sew those pearls on. Today she wants them off.|A little space for the train, please.
wire|Hector Stone|m|29|laconic|horse|Line repairer|Somewhere up here a poplar’s sitting on six miles of telegraph wire.|Line down. Stay to one side.
honey|Fiona Grant|f|61|warm|buggy|Beekeeper|Have a spoonful. You can taste the basswood in this batch.|The bees are getting restless.
rails|Sandro Vita|m|34|tired|walk|Track gang|The cook’s promised hot pie if we’re back before the eastbound freight.|Let the gang through to supper.
lumber|Pat Dunn|m|21|eager|walk|Camp recruit|New boots, new axe. My father packed six pairs of socks.|Leave a gap for my kit.
racer|Kit Brodie|f|27|competitive|horse|Fair rider|I took second in the hurdles. Today we’re practising the turn for home.|Hold the line, I’m coming past!
clock|Emil Stern|m|55|meticulous|buggy|Clock repairer|Put your ear to the box. Seven clocks and every tick together.|Gently now, the springs are wound.
priest|Father Paul|m|59|kind|horse|Visiting priest|Mrs Auld’s expecting me for tea and a very thorough game of draughts.|May I pass on your left?
quilt|Mae Ford|f|35|pleased|walk|Quilting circle|All these scraps came from Sunday dresses. There’s a whole parish in this bag.|Mind the bundle, it’s pinned.
news|Owen Hale|m|17|loud|horse|Newspapers|Extra edition! They found the missing payroll under a bench.|Hot off the press, coming through!
rover|Mabel Orr|f|42|quiet|horse|Lake rider|See the white mark on that birch? That’s where the snow came up to in March.|My horse likes a wide berth.
cab|Clarence Kent|m|46|sociable|car|Hotel driver|I’ve a guest who paid to see a moose. We’re on our fourth lap.|Hotel car coming through!
coach|Rose Boyle|f|49|no nonsense|carriage|Stage driver|Left a hat on the stage? I’ve got three under my seat.|Stand back from the traces.
laundry|Bea Pratt|f|31|laughing|buggy|Laundry cart|Hotel sheets. I could sail to the other shore on this lot.|Don’t splash the linen!
baker|Pietro Rossi|m|43|generous|buggy|Bread round|I wrapped the warm ones in a blanket. There’s a heel going spare.|The second batch is in the oven.
guide|Ed Roy|m|53|observant|horse|Fishing guide|Watch the swallows skimming low on the water, mon ami! That’s where the big trout rise, c’est sûr.|Attention, ostie! Mind the bamboo rod tied to my saddle, she’s worth two horses!`.split('\n').map(row=>{
 const [role,name,sex,age,temper,kind,title,hello,blocked]=row.split('|')
 return {role,name,sex,age:+age,temper,kind,title,hello,blocked}
})
export const travellers=new Map(roster.map(o=>[o.role,o]))
export const wares={pedlar:['cloth',3],fish:['fish',2],honey:['food',2],baker:['food',1],clock:['tools',6]}
export const journeys=[],byRoad=new Map(),byId=new Map()
const map=new Map(),cell=n=>floor(n/320)
export const roadsHere=q=>map.get(cell(q.x)+cell(q.z)*2048)||[]
// Any city declaring a coachStop puts a mail coach on its road and aligns a stop there.
const coachStops=new Map()
for(const c of cities)if(c.coachStop){
 const hit=roadAt(c.coachStop.x,c.coachStop.z,45)
 if(hit)(coachStops.get(hit.road)??coachStops.set(hit.road,[]).get(hit.road)).push(hit.at-21)
}
for(const [road,r] of roadLines.entries()){
 if(!r[4])continue
 const random=seeded(781037+road*11717),list=[],length=r.length_-42-(road===47?12:0)
 const stops=coachStops.get(road)||[]
 byRoad.set(road,list)
 for(let i=0;i<r[3].length;i+=2){
  const a=cell(r[3][i]),b=cell(r[3][i+1])
  for(let u=a-1;u<=a+1;u++)for(let v=b-1;v<=b+1;v++){
   const key=u+v*2048
   if(!map.has(key))map.set(key,new Set())
   map.get(key).add(road)
  }
 }
 const n=max(1,round(length/815))
 const path=road>=47&&road<52,rich=road>=52||[33,34,38,39,40,41,42,43,44].includes(road)
 const folk=path?roster.filter(o=>o.kind==='walk'||o.role==='rover'):roster.filter(o=>o.role!=='mail'&&(rich||o.kind!=='car'))
 for(let i=0;i<n;i++){
  const id=-(road*100+i),roll=random()
  const who=r.street?travellers.get(r.street):(road<47||stops.length)&&!i?travellers.get('mail'):folk[floor(roll*folk.length)]
  const {kind,role}=who
  const slow=role==='funeral'||role==='flock'||role==='cattle'
  const speed=(slow?1.6:role==='doctor'?10:({walk:1.52,car:12,horse:6,buggy:4,carriage:5})[kind])*(.86+.34*random())
  const j={id,road,length,role,kind,speed,phase:2*length*random(),seed:floor(random()*100000),duty:role==='mail'?0:random()}
  if(role==='mail'||wares[role]){
   // Five game hours between mail stops, including a twenty minute stay.
   j.stop=role==='mail'?20:36
   const base=max(1,round(length/(role==='mail'?1450:640)))
   let legs=base
   if(role==='mail'&&stops.length){
    let best=Infinity
    for(let m=max(1,base-4);m<=base+4;m++){
     const leg=length/m,err=stops.reduce((top,at)=>max(top,Math.abs(round(at/leg)*leg-at)),0)
     if(err<best){best=err;legs=m}
    }
   }
   j.leg=length/legs
   j.period=role==='mail'?300:200
   j.speed=j.leg/(j.period-j.stop)
   j.phase=role==='mail'?0:floor(j.phase/j.leg)*j.leg
  }
  list.push(j);journeys.push(j);byId.set(id,j)
 }
 // Errands turn back within sight of the outskirts.
 if(road<47)for(const side of [0,1]){
  const role=['milk','news','rover','pack','seam','eggs','quilt'][(road*2+side)%7]
  const {kind}=travellers.get(role),id=-(road*100+90+side)
  const j={id,road,role,kind,base:side?length-940:0,length:940,speed:kind==='walk'?1.52:4.7,phase:1880*random(),seed:floor(random()*100000),duty:.3+.6*random()}
  list.push(j);journeys.push(j);byId.set(id,j)
 }
}
export function travelling(j,t,p){
 const hour=mod(t,2400)
 if(j.role==='school'&&!(hour<290||hour>=810&&hour<1090))return false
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
function point(r,d,out){
 const S=r.S,line=r[3]
 let l=0,h=S.length-1
 while(h-l>1){const i=(l+h)>>1;if(S[i]>d)h=i;else l=i}
 const k=(d-S[l])/(S[h]-S[l]||1)
 out.x=line[l*2]+(line[h*2]-line[l*2])*k
 out.z=line[l*2+1]+(line[h*2+1]-line[l*2+1])*k
 out.y=r[4][l]+(r[4][h]-r[4][l])*k
 out.bridge=r[5].some(([a,b])=>l>=a&&l<b)
 return out
}
// Average the tangent over the wheelbase. On a hairpin the nose starts
// coming round before the front axle crosses the survey peg.
const left={},right={}
export function station(j,phase,lane=1,out={}){
 const r=roadLines[j.road],p=mod(phase,2*j.length),dir=p<j.length?1:-1,from=21+(j.base||0),d=from+(dir===1?p:2*j.length-p)
 const end=min(d-from,j.length+from-d),offset=min(1.13,r[2]*.255)*lane
 point(r,d,out);point(r,d-dir*3,left);point(r,d+dir*3,right)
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
export const livery=j=>j.kind==='car'?{paint:['cream','plum','red','black','green','blue'][j.seed%6]}:{coat:['chestnut','black','dun','grey','bay','cream','roan','liver'][j.seed%8]}

// A show moves between two pitches from eight until five. Distances here
// run on past the turn, so the last horse comes round after the first.
import {reserveAt} from './reserves.js'
const trail=road=>({road,length:roadLines[road].length_-42})
const show=trail(59),removal=trail(63)
const clamp=x=>min(1,max(0,x))
const ease=x=>{const k=clamp(x);return k*k*(3-2*k)}
const pitches=[620,2880,5310,7650,9730,11940],back=[10870,8650,6200,4130,1605]
const camp=i=>{
 const n=pitches.length,k=mod(i,n+back.length)
 return k<n?pitches[k]:show.length*2-back[k-n]
}
export const companies=['circus','house','band','moose','race','postman']
export function companyAt(id,w){
 const shift=w.roadShift?.[id]||0
 const t=w.time,days=floor((t-180)/2400),hour=mod(t-180,2400)
 const last=w.province?.sites?.state?.['road.'+id],age=t-(last?.at??-1e5)
 if(id==='circus'){
  const a=camp(days),b=a+mod(camp(days+1)-a,show.length*2),k=clamp(hour/900)
  const phase=a+(b-a)*k,stopped=hour>=900||!hour
  const rig=ease((hour-900)/9)*ease((2400-hour)/9)
  const part=i=>station(show,phase+i*7.6,1.12+rig*.85)
  const act=rig>.99?min(hour-909,age):0
  return {...part(0),id,part,phase,rig,act,age,v:stopped?0:(b-a)/900,
   ask:rig>.99?'Ring for the wire walker':'Ring the show bell',answer:rig>.99?'He takes his shoes off. His mother takes her glasses off.':'Five o’clock. Look up.',sound:'bell-ship'}
 }
 if(id==='house'){
  // Each fresh roller earns six metres, including on tomorrow’s journey.
  const extra=(last?.gain||0)-(last?6*(1-ease(age/12)):0)
  const phase=2170+t*.089+extra+shift,part=i=>station(removal,phase+i,1.32)
  return {...part(0),id,phase,part,age,v:.089+(age<12?3*age/12*(1-age/12):0),
   ask:'Put a fresh roller under the house',answer:'Easy at the back. There’s a cake in.',sound:'wood'}
 }
 return otherCompany(id,t,days,hour,last,age,shift)
}
export function canHelpCompany(q,o){
 // A concert can be close enough to hear from the wheel or the ladder.
 // Leave the use button to the ship until both feet are back on the pier.
 if(!q||!o||q.aboard||q.gang||q.deck||q.swim)return false
 if(o.age<({circus:32,race:37,band:31,moose:38}[o.id]||12)||Math.abs(q.y-o.y)>4||reserveAt(q.x,q.z)||reserveAt(o.x,o.z))return false
 if(o.packet||o.id==='moose'&&!o.wait)return false
 if(o.id==='band')return Math.hypot(q.x-o.x,q.z-o.z)<17
 if(o.id==='circus')return [-2,-1,0,1,2].some(i=>{const p=o.part(i);return Math.hypot(q.x-p.x,q.z-p.z)<6})
 return Math.hypot(q.x-o.x,q.z-o.z)<7
}

// The concert boat uses the packet lanes. Leave the middle of the pier
// to the ferry and play off its right hand end.
import {lanes} from './lanes.js'
const tour='west oak veil thorn west cairn lamp saint salt ash rook white crown bell pine tarn kiln drift elm'.split(' ')
function passage(a,b,concert=false){
 const [from,,line]=lanes.find(([u,v])=>u===a&&v===b||u===b&&v===a)
 const p=[],S=[]
 let length=0
 for(let i=0;i<line.length;i+=2){
  const k=from===a?i:line.length-2-i
  p.push(line[k],line[k+1])
 }
 // The waiting places sit a boat length off the packet track.
 if(concert){
  const seats={west:[-22117,-398],oak:[-26890,979],veil:[-28610,609],thorn:[-28192,3414],cairn:[-19277,-3171],elm:[-15300,1439],
   lamp:[-15984,-7921],saint:[-7947,-12347],salt:[-2158,-9007],kiln:[5065,2652],rook:[12141,-12605],white:[25054,-3247],
   crown:[33126,-8438],bell:[41269,1420],pine:[28361,9184],tarn:[16776,4101],drift:[-5929,1646],ash:[7421,-7668]}
  p.unshift(...seats[a]);p.push(...seats[b])
 }
 if(!concert&&a==='tarn')p.unshift(16784,4110)
 if(!concert&&b==='west')p.push(-22128.4,-396.3)
 for(let i=0;i<p.length;i+=2){
  if(i)length+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])
  S.push(length)
 }
 const r=[a,b,0,p,new Float32Array(S.length),[]]
 r.S=S
 return {length,at(d){
  const q=point(r,d,{})
  point(r,max(0,d-4),left);point(r,min(length,d+4),right)
  q.yaw=atan2(right.x-left.x,left.z-right.z)
  return q
 }}
}
let gigs
function concert(day,hour){
 gigs??=tour.map((a,i)=>passage(a,tour[(i+1)%tour.length],true))
 const n=mod(day,tour.length),leg=gigs[n],k=min(1,hour/1030)
 return {...leg.at(leg.length*k),port:tour[(n+1)%tour.length],playing:k===1&&hour<1610,v:k<1?leg.length/1030:0}
}
const crossing=trail(64),delivery=trail(69)
function otherCompany(id,t,days,hour,last,age,shift){
 if(id==='moose'){
  const step=mod(t,185),aside=ease(age/3)*ease((38-age)/4)
  const start=900+floor(t/185)*146
  const detour=k=>{
   for(let offset=0;offset<=80;offset+=8)if(!station(crossing,k+offset,0).bridge)return offset
   return -80
  }
  const a=start+detour(start),b=start+146+detour(start+146)
  const phase=a+(b-a)*clamp(step/100)+shift
  const p=station(crossing,phase,aside*2.53)
  return {...p,id,age,v:step<100?(b-a)/100:0,aside,wait:step>=100&&aside<.68,
   ask:'Shake the willow at the verge',answer:'The coachman puts his watch away.',sound:'wood'}
 }
 if(id==='postman'){
  const dir=last?.dir||1,phase=last?last.phase+dir*1.48*max(0,age-1):2720+t*1.48
  const p=station(delivery,phase,1.85)
  p.yaw+=(dir<0?PI:0)-(last?PI*(1-ease(age)):0)
  return {...p,id,age,phase,dir,v:age<1?0:1.48,ask:'“The yellow house with a red chimney?”  ·  Point back up the road',
   answer:last?'It was here on Tuesday. I saw the washing.':'There’s only the one letter. I’ve worn out two bags.',sound:'page'}
 }
 if(id==='band'){
  const p=concert(days,hour)
  return {...p,id,age,solo:age<31,ask:'Ask to hear the bass horn',answer:'The little fellow stands on his case.',sound:'bell-ship'}
 }
 if(id==='race'){
  const phase=t*5.4+13000+shift,p=circuit(phase)
  const lead=(3.8*sin(t*.047)+10*ease(age/4)*ease((37-age)/6))*p.room
  const mule=circuit(phase+lead)
  return {...p,id,age,mule,lead,v:5.4,ask:'Call “Come on, Daisy”',answer:'She had understood they were going for a walk.',sound:'horse'}
 }
}

// Through the gate and down the centre of the pier. Keep the changes
// of grade at the steps between the town's streets.
function portage(a,b,y){
 const length=Math.hypot(b.x-a.x,b.z-a.z)
 return {length,ramp:true,at(d){
  const k=d/length,u=k*(y.length-1),i=min(y.length-2,floor(u))
  return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,y:y[i]+(y[i+1]-y[i])*(u-i)}
 }}
}
// The southern road ends short of a circuit. Both fares are paid all
// the way to West, including one bicycle at the rate for a trunk.
let course
function lap(){
 const legs=[]
 for(const [i,a=0,b=roadLines[i].length_] of [
  [39,0,17951],[40,0,18151.6],[52],[53],[41,1842.6,6126.4],[54],[55],[56],
  [42,21315.3,21711.3],[57],[43,3836,8539.8],[58,0,5731.9],[65],[67],[44,7175.8,17675.5],[45]
 ]){
  const r=roadLines[i]
  legs.push({length:b-a,at:d=>point(r,a+d,{})})
 }
 const east={x:16784,z:4110},west={x:-22128.4,z:-396.3}
 legs.push(portage(legs.at(-1).at(legs.at(-1).length),east,[6.8,6.8,6.6,7.7,7.7,7.6,4.9,4.9,4.9,4,2.1,1.7,1.4,1.3,1.3,1.3,1.3]))
 for(const [a,b] of [['tarn','kiln'],['kiln','drift'],['drift','west']])legs.push({...passage(a,b),packet:true})
 legs.push(portage(west,legs[0].at(0),[1.3,1.3,1.3,1.3,1.4,2.1,2.4,4.6,6.1,6.1,6.1,7.2,7.2,7.2,6.9,7.3,7.5]))
 return {legs,length:legs.reduce((l,q)=>l+q.length,0)}
}
function circuit(d){
 const {legs,length}=course??=lap()
 d=mod(d,length)
 for(const leg of legs){
  if(d>leg.length){d-=leg.length;continue}
  const p=leg.at(d)
  if(leg.packet)return {...p,packet:true,room:0}
  // Come alongside to board together.
  p.room=leg.ramp?ease(min(d,leg.length-d)/28):1
  const a=leg.at(max(0,d-2)),b=leg.at(min(leg.length,d+2))
  p.yaw=atan2(b.x-a.x,a.z-b.z)
  p.pitch=atan2(b.y-a.y,4)
  return p
 }
}
