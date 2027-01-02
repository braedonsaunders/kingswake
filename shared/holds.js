import {crowns} from './purse.js'
import {band} from './regard.js'
import {settled} from './peoples.js'
import {fishingTrip} from './fishingTrip.js'
// A town of one's own: who comes to live in it, what they want, and what makes
// it grow. Both sides read this; only the server decides anything.
import {rooms} from './rooms.js'
import {works,berths,roleOf,isPier} from './works.js'
import {plans,distance,seeded,inside} from './rules.js'
import {places} from './gazetteer.js'
import {reserveAt} from './reserves.js'
import {nearbyGrove} from './grove.js'
import {siteAt} from './sites.js'
const {min,max,hypot,sin,cos,floor,atan2,PI}=Math
import {reach,holdAt,landAt,landOf} from './stores.js'
export {reach,holdAt,landAt,landOf}
// A falling standing never tears down anything already built.
export const canHireBuilders=(p,id)=>id==='human'||settled.includes(id)&&['Welcome','Kin'].includes(band(p.standing?.[id]||0))
export const DAY=2400,apart=420,towns=40
// The metres round a fire that feet are counted on, and how worn a count looks.
export const feet={R:132,W:265}
export const wornBy=n=>n<2?0:n<5?1:n<9?2:n<15?3:n<23?4:n<34?5:n<47?6:7
// Hours of the day, in seconds from noon-ish zero. Night runs from 1440.
export const hours={rise:2290,work:2330,rest:1370,fire:1390,bed:1590}
export const span=time=>((time%DAY)+DAY)%DAY
export const partOf=time=>{const h=span(time);return h>=hours.work||h<hours.rest?'work':h<hours.bed?'evening':h<hours.rise?'night':'morning'}

export const grades=[
 {name:'Camp',most:3,line:'A fire on the shore. Somebody could still mistake it for a picnic.'},
 {name:'Landing',most:6,gold:10,line:'Boats slow down now when they pass. That is how a place begins.'},
 {name:'Hamlet',most:11,gold:20,line:'There is a path between the doors, and nobody remembers making it.'},
 {name:'Village',most:18,gold:35,line:'Somebody has complained about the noise. You have made it.'},
 {name:'Town',most:26,gold:60,line:'The pilots have pencilled you in on their charts. In ink, says one of them.'},
 {name:'Free Town',most:34,gold:120,line:'The nineteenth harbour of the lake. It did not exist until you came ashore with an axe.'}
]
// What it takes to rise from each grade to the next. Every line is something
// that can be walked up to and looked at.
const has=(kind,n=1)=>({id:kind+n,kind,n,text:n>1?n+' '+(kind==='lamp'?'candle posts':kind==='cabin'?'cabins':plans[kind].name.toLowerCase()+'s'):'A '+(plans[kind].name).toLowerCase(),done:t=>t.count(kind),of:n})
const souls=n=>({id:'folk'+n,text:n+' people',done:t=>t.folk,of:n})
const roofs={id:'roofs',text:'A bed for everybody',done:t=>min(t.beds,t.folk),of:t=>t.folk}
const store=(k,n,word)=>({id:k+n,text:n+' '+word+' in store',done:t=>t.stock[k],of:n})
const atWork=n=>({id:'jobs'+n,text:n+' people with work of their own',done:t=>t.working,of:n})
const wishes=n=>({id:'wishes'+n,text:n===1?'One person staying for good':n+' people staying for good',done:t=>t.granted,of:n})
export const ladder=[
 [has('store'),has('cabin'),{id:'work1',text:'Somebody at work in a yard of their own',done:t=>t.working,of:1}],
 [souls(5),{id:'food',text:'A fishing stage or a garden',done:t=>t.count('fishery')+t.count('garden'),of:1},store('food',12,'rations'),wishes(1)],
 [souls(9),roofs,has('well'),has('kitchen'),has('lamp',3)],
 [souls(15),has('tavern'),has('market'),has('watchtower'),wishes(5)],
 [souls(24),has('beacon'),has('smithy'),wishes(10),atWork(14)]
]

// ---- People ----------------------------------------------------------------
const first={
 m:['Tibbet','Larkin','Pippin','Jackdaw','Wilfred','Tobiah','Linus','Silas','Clement','Barnaby','Remy','Etienne','Anselm','Cuthbert','Gideon','Jasper','Alphonse','Basile','Ivo','Ignace','Humphrey','Ambrose','Ferdinand','Augustin'],
 f:['Wren','Sorrel','Nim','Hester','Agnes','Marta','Ottilie','Greta','Winifred','Dorcas','Harriet','Josephine','Celeste','Mathilde','Rosalie','Beatrix','Philippa','Lettice','Cecily','Mabel','Rowena','Delphine','Clothilde','Tansy']
}
const last=['Hawthorn','Pickering','Thistle','Marsh','Fallow','Reedy','Alder','Brook','Finch','Heron','Yarrow','Burdock','Sedge','Plover','Curlew','Birchall','Cooper','Fuller','Chandler','Carter','Weaver','Thatcher','Teasel','Bramble','Candlewick','Twill']
const wear={m:['docker','sailor','rover','elder','clerk','merchant','cook','smith'],f:['goodwife','maid','crone','deckhand','goodwife','deckhand']}
// What somebody is like. Each one can be noticed.
export const traits={
 strong:{name:'Strong back',line:'I can take a whole trunk. It is getting it off again that is the trouble.',load:1.5},
 quick:{name:'Quick on their feet',line:'Walking slowly makes me nervous.',pace:1.28},
 early:{name:'Early riser',line:'You miss the best of it, all of you, every single day.',up:-60},
 singer:{name:'Sings at work',line:'I do not know that I am doing it. Please do not tell me which song.',near:1.15},
 careful:{name:'Careful',line:'Measured it twice. Then I measured the thing I measured it with.',craft:1.25},
 green:{name:'Green fingers',line:'You put it in the ground and leave it alone. People cannot leave things alone.',grow:1.4},
 angler:{name:'Born in a boat',line:'My mother says I rocked the cradle myself.',fish:1.5},
 cheery:{name:'Good company',line:'If they are going to be cold and wet, they can at least be laughing.',mood:4},
 gloomy:{name:'Expects the worst',line:'It is a lovely day. That is usually how it starts.',mood:-2,craft:1.15},
 curious:{name:'Curious',line:'What is on the other side of that hill? No, do not tell me.',finds:1},
 tidy:{name:'Tidy',line:'Everything in this yard has a place, and none of it is on the floor.',craft:1.1,mood:1},
 old:{name:'Has done this before',line:'This is the fourth place I have helped to begin. The third one is still there.',craft:1.3,pace:.86}
}
// One wish each. Where things stand matters, and that is what makes them ask.
// test: t is the state of the town, q the settler, home their cabin or null.
const close=(t,q,home,kind,r)=>home&&t.builds.some(b=>b.done&&b.kind===kind&&b.id!==home.id&&distance(b,home)<r)
export const wants={
 lamp:{needs:'lamp',ask:'A light by my own door. I have fallen over the same root three nights running.',hint:'A candle post within 9 m of the cabin where they sleep',thanks:'I could see my own door from the shore, in the dark. I stood there like a fool, looking at it.',test:(t,q,h)=>close(t,q,h,'lamp',9)},
 view:{ask:'I would like to wake up and see water. That is all. I grew up behind a wall.',hint:'A bed in a cabin within 30 m of the lake',thanks:'It is the first thing I see. I was late for work, looking at it, and nobody said a word.',test:(t,q,h)=>h&&t.shore(h.x,h.z)<30},
 garden:{needs:'garden',ask:'It does not have to be big. Four rows of something green that nobody caught or shot.',hint:'A kitchen garden',thanks:'I put a bean in when nobody was looking. Do not tell them which one it is.',test:t=>t.count('garden')>0},
 well:{needs:'well',ask:'Water that has not had a boat in it.',hint:'A well',thanks:'Cold, clear and tastes of nothing whatever. I had three cups.',test:t=>t.count('well')>0},
 supper:{ask:'Come and sit at the fire one evening. You are always off somewhere.',hint:'Stand at the founding fire with them in the evening',thanks:'You came. I had a whole story ready and then I forgot it.',evening:true},
 table:{needs:'table',ask:'A proper table. You find out who people are when they have to pass the salt.',hint:'A long table',thanks:'Somebody has carved a name in it already. It was me.',test:t=>t.count('table')>0},
 neighbour:{ask:'Somebody next door. Not too near. Near enough to borrow a pan.',hint:'Another cabin within 14 m of theirs',thanks:'They lent me a pan. I have not given it back. That is how you make a friend.',test:(t,q,h)=>t.builds.some(b=>b.done&&roleOf(b)?.beds&&h&&b.id!==h.id&&distance(b,h)<14)},
 quiet:{ask:'Put me somewhere I cannot hear an axe.',hint:'A bed at least 28 m from any yard',thanks:'You know what I can hear from my door? Nothing. Then an owl. Then nothing.',test:(t,q,h)=>h&&!t.builds.some(b=>b.done&&['woodyard','masonry','mine','smelter','smithy'].includes(b.kind)&&distance(b,h)<28)},
 tree:{ask:'When you build me a roof, leave a tree by it. A big one. I like something to lean my thoughts on.',hint:'A standing tree within 7 m of their cabin',thanks:'I have named it. No, I am not going to say what.',test:(t,q,h)=>h&&t.tree(h.x,h.z,7)},
 pier:{ask:'Somewhere to sit with my feet over the edge.',hint:'A pile deck over the water',thanks:'I sat there till my feet went numb. Best evening I have had since I came.',test:t=>t.pier()},
 bread:{needs:'kitchen',ask:'Bread. Real bread, that you can hear when you break it.',hint:'A cookhouse',thanks:'I ate the crust first. My mother would be furious.',test:t=>t.count('kitchen')>0},
 bell:{ask:'Every place I ever lived had a bell. You do not notice it until there is not one.',hint:'A bell arch, from the carpentry',thanks:'It is a bit flat. I would not change it for the world.',test:t=>t.count('arch')>0},
 pike:{ask:'I have not had pike since I was nine. I dream about it. I am not joking.',hint:'Land a northern pike anywhere on the lake',thanks:'It was exactly as bony as I remembered. Thank you. I mean it.',fish:'pike'},
 fence:{needs:'wall',ask:'A bit of wall on the land side. Just so that I can stop listening for things.',hint:'A rampart',thanks:'I slept through the night. My husband says I snored. I have no husband.',test:t=>t.count('wall')>0},
 trophy:{ask:'Something on a wall. A place without anything on its walls is only waiting to leave.',hint:'A stag trophy, from the carpentry',thanks:'It looks surprised. So would you be.',test:t=>t.count('trophy')>0},
 company:{ask:'There are not enough of us to have a proper argument.',hint:'Nine people in the town',thanks:'We argued till midnight about whether a pike is clever. It was wonderful.',test:t=>t.folk>=9},
 harbour:{needs:'harbour',ask:'I want to see a ship come in here on purpose. Not lost. Not sinking. Coming here.',hint:'A ship pier',thanks:'She came straight in and threw us a rope. I caught it. Me.',test:t=>t.count('harbour')>0}
}
export const jobs={
 sawyer:{name:'Sawyer',verb:'cuts wooden pins'},smoker:{name:'Fish smoker',verb:'smokes whitefish'},
 militia:{name:'Militia',verb:'mans the gun · '+crowns(6)+' to hire once'},
 herder:{name:'Animal keeper',verb:'feeds the animals'},
 miner:{name:'Miner',verb:'mines the seam'},woodcutter:{name:'Woodcutter',verb:'fells timber'},mason:{name:'Mason',verb:'breaks stone'},fisher:{name:'Fisher',verb:'fishes the bay'},grower:{name:'Gardener',verb:'keeps the garden'},
 cook:{name:'Cook',verb:'keeps the oven going'},trader:{name:'Trader',verb:'keeps the stall'},keeper:{name:'Tavern keeper',verb:'keeps the tavern'},smith:{name:'Smith',verb:'works the forge'},bargeman:{name:'Bargeman',verb:'loads the barge and sails her'},harbourmaster:{name:'Harbourmaster',verb:'keeps the pier and collects the dues'},carpenter:{name:'Carpenter',verb:'builds what is planned, twice as fast'},guard:{name:'Watch',verb:'keeps the watch'}
}
export const helper={name:'Helping hand',verb:'does whatever needs doing'}

export function newcomer(id,taken=[],fresh=()=>true){
 const r=seeded(id*2654435761>>>0||7);for(let i=0;i<5;i++)r()
 const pick=l=>l[floor(r()*l.length)%l.length],sex=r()<.5?'m':'f'
 let n='',tries=0
 do n=pick(first[sex])+' '+pick(last);while(tries++<30&&taken.some(q=>q.n===n||q.n.split(' ')[0]===n.split(' ')[0]))
 const used=new Set(taken.map(q=>q.w)),keen=Object.keys(wants).filter(fresh),open=keen.filter(k=>!used.has(k)),old=new Set(taken.slice(-6).map(q=>q.t))
 return {id,n,k:pick(wear[sex]),s:floor(r()*1e6),t:pick(Object.keys(traits).filter(k=>!old.has(k))),w:pick(open.length?open:keen.length?keen:Object.keys(wants)),g:0,j:0,h:0,m:62}
}

// ---- Ground ----------------------------------------------------------------
const plain=n=>n.replace(/\b(Big|Little|North|South|East|West|Upper|Lower)\s+(?=\S+\s)/,'').replace(/\s+(Bay|Island|Islands|Point|Narrows?|Rocks?|River|Creek|Lake|Cliff|Beach|Falls|Shoal|Reef|Cut|Marsh|Group|Channel)s?$/i,'').replace(/^The\s+/,'')
export function placeName(x,z,taken=[]){
 const near=places.map(p=>({p,d:max(0,hypot(p.x-x,p.z-z)-p.r*.6)})).sort((a,b)=>a.d-b.d).slice(0,6)
 for(const end of ['Landing','Harbour','Hearth','Cross'])for(const {p} of near){const n=plain(p.name)+' '+end;if(n.length<26&&!taken.includes(n))return {name:n,near:p,far:max(0,hypot(p.x-x,p.z-z)-p.r)}}
 return {name:'New Landing',near:near[0].p,far:near[0].d}
}
// Metres to the lake, looking no further than it is worth walking.
function shoreFrom(chart,x,z,far=90){
 const wet=(a,b)=>chart.height(a,b)<-.35&&(chart.water?.(a,b)??true)
 if(wet(x,z))return 0
 for(let r=3;r<=far;r+=3)for(let i=0;i<16;i++){const a=i*PI/8;if(wet(x+r*sin(a),z+r*cos(a)))return r}
 return Infinity
}
const kindSoil={none:'thin',rock:'bare rock',sand:'sand',clay:'heavy clay',gravel:'gravel',peat:'black peat',till:'stony loam'},yields={none:.6,rock:.35,sand:.75,clay:1.15,gravel:.7,peat:1.3,till:1}
export const soilAt=(chart,x,z)=>{const land=(chart.source||chart).country,k=land?.soil?.(x,z)||'till',field=['field','meadow'].includes(land?.cover?.(x,z));return {kind:k,name:kindSoil[k],yield:(yields[k]||1)*(field?1.25:1)}}
// What there is to live on round about.
export const maple=n=>n.name==='Sugar maple'||n.name==='Red maple'
export function layOfLand(chart,x,z){
 const source=chart.source||chart,near=nearbyGrove(source,x,z,72);let trees=0,rocks=0,maples=0
 for(const n of near)if(n.type==='tree'){trees++;if(maple(n))maples++}else rocks++
 const soil=soilAt(chart,x,z),shore=shoreFrom(chart,x,z,75)
 let deep=0;if(shore<75)for(let i=0;i<12;i++){const a=i*PI/6;deep=max(deep,-chart.height(x+(shore+22)*sin(a),z+(shore+22)*cos(a)))}
 return {trees,rocks,maples,soil,shore,deep:min(deep,14),town:source.nearest(x,z)}
}
export function holdError(w,chart,b){
 const own=reserveAt(b.x,b.z)
 if(own)return own+' is reserve land. It is somebody’s home already.'
 const {holds=[]}=w
 if(b.kind==='camp'){
  if(holds.length>=towns)return 'There are '+towns+' towns on the lake already, and that is the most it can hold'
  if(holds.some(h=>distance(h,b)<apart))return 'Too close to '+holds.find(h=>distance(h,b)<apart).name
  const source=chart.source||chart,port=source.nearest(b.x,b.z)
  if(hypot(port.landX-b.x,port.landZ-b.z)<(port.kind==='capital'?700:430))return 'Too close to '+port.name+'. Find a shore of your own.'
  if(siteAt(b.x,b.z,30))return 'This ground is spoken for'
  // The same settlers who walk in over ice can reach an inland fire.
  // However small the island: whoever runs out of ground can lay a floor.
  return ''
 }
 const role=roleOf(b)
 if(!works[b.kind]||works[b.kind].capacity)return ''
 const h=landOf(w,b)||landAt(w,b.x,b.z)
 if(!h)return 'Light a founding fire first'
 if((role.grade||0)>h.grade)return plans[b.kind].name+' · when '+h.name+' is a '+grades[role.grade].name.toLowerCase()
 if(isPier(b.kind)){
  const count=w.builds.filter(q=>q.kind===b.kind&&landOf(w,q)===h).length
  if(b.kind==='wharf'&&count>=berths(h.grade))return 'This town can have '+count+' barge landing'+(count===1?'':'s')+' at its current size.'
  if(b.kind==='harbour'&&w.builds.some(q=>q.kind===b.kind&&distance(q,b)<8))return 'One ship pier per berth. Leave room between them.'
 }
 if(role.needs==='shore'&&shoreFrom(chart,b.x,b.z,18)>16)return 'Closer to the water'
 return ''
}

// ---- State -----------------------------------------------------------------
// Everything the goals and wishes ask about, gathered once.
// Settlers have no way to carry supplies down a shaft.
export const onSurface=b=>!Number.isFinite(b.mine)
const drawn=new WeakMap()
export const forgetRooms=(chart,hold)=>drawn.get(chart)?.delete(hold)
// The buildings of a town: what was planned whole, and the houses people drew.
export function buildsOf(v,hold,chart){
 const list=v.builds.filter(b=>onSurface(b)&&distance(b,hold)<reach+8)
 let key='';for(const b of list)if(b.kind==='deck'&&b.done)key+=b.id+'.'+(b.joinRev||0)+'.'+(b.furniture?.map(f=>f.id+':'+(f.rev||0)+(f.keep?'k':'')+(f.for||'')).join('+')||'')+(b.upper?Object.values(b.upper).flat().map(f=>'^'+f.id+':'+(f.rev||0)+(f.keep?'k':'')+(f.for||'')).join(''):'')+' '
 let mine=drawn.get(chart);if(!mine)drawn.set(chart,mine=new WeakMap())
 let o=mine.get(hold);if(!o||o.key!==key)mine.set(hold,o={key,list:key?rooms(list,{ground:(x,z)=>chart.height(x,z),wet:(x,z)=>chart.height(x,z)<-.45}):[]})
 return o.list.length?[...list,...o.list]:list
}
// A hand-built home can be L-shaped and can have a workshop too.
// Test each actual floor, never the bounding box or a prefab plan.
export const lodging=b=>b.done&&!!(roleOf(b)?.beds||b.ownBeds||b.kind==='tavern'||b.as==='tavern')
export const underRoof=(b,q,pad=0)=>lodging(b)&&(b.bays?b.bays.some(a=>inside(a,q,pad)):inside(b,q,pad))
export const isKind=(b,k)=>b.kind===k||b.as===k||k==='cabin'&&(b.kind==='cottage'||b.kind==='room'&&(b.beds>0||b.ownBeds>0))
export function census(v,hold,folk,stock,chart){
 const builds=buildsOf(v,hold,chart),done=builds.filter(b=>b.done),count=k=>{let n=0;for(const b of done)if(isKind(b,k))n++;return n}
 const beds=done.reduce((n,b)=>n+(roleOf(b)?.beds||0),0)
 return {builds,done,count,beds,folk:folk.length,stock,granted:folk.filter(q=>q.g).length,working:folk.filter(q=>q.j).length,
  shore:(x,z)=>shoreFrom(chart,x,z,40),tree:(x,z,r)=>nearbyGrove(chart.source||chart,x,z,r).some(n=>n.type==='tree'&&!v.felled[n.id]),
  pier:()=>done.some(b=>(b.kind==='deck'||b.kind==='balcony')&&chart.height(b.x,b.z)<-.4)}
}
// The same conditions let a boat leave and tell a captain why it hasn't.
export function nextSettlers(h,d,t,now){
 const b=d.boat,n=d.folk.length
 if(b?.k==='settlers'&&!b.ok&&now<b.in)return {in:b.in,aboard:b.n}
 if(n>=grades[h.grade].most)return {need:'grade'}
 if(n&&t.beds<=n)return {need:'beds'}
 if(n&&t.stock.food<n)return {need:'food',short:Math.ceil(n-t.stock.food)}
 if(n&&d.folk.reduce((sum,q)=>sum+q.m,0)<=40*n)return {need:'mood'}
 if(d.call||b&&b.k!=='settlers'&&b.k!=='trade')return {need:'busy'}
 const free=b?b.in+b.stay+(b.in-b.at)+2:0,at=Math.ceil(max(free,d.next||0)/5)*5
 const seats=min(grades[h.grade].most-n,n?t.beds-n:2,h.grade>2?3:2)
 return {seats,at,in:d.crossing==null?null:max(now,at)+d.crossing}
}
export function goalsOf(t,grade){
 const handCottage=t.done?.some(b=>b.kind==='room'&&(b.beds>0||b.ownBeds>0))&&!t.done?.some(b=>b.kind==='cabin')
 return (ladder[grade]||[]).map(g=>{
  const of=typeof g.of==='function'?g.of(t):g.of,n=min(of,floor(g.done(t)))
  const text=g.kind==='cabin'&&g.n===1?(handCottage?'A cottage':'A cabin or cottage'):g.text
  return {id:g.id,kind:g.kind,text,n,of,ok:n>=of&&of>0}
 })
}
export const slotsOf=(builds,folk)=>builds.filter(b=>b.done&&roleOf(b)?.jobs).map(b=>({b,job:roleOf(b).job,most:roleOf(b).jobs,has:folk.filter(q=>q.j===b.id)}))

// ---- Where somebody is -----------------------------------------------------
// q.a is what they are at; q.p a path of x,z pairs begun at q.at with speed q.v.
export function whereIs(q,time,out={}){
 if(q.a==='skiff'&&q.cast)return fishingTrip(q,time,out)
 const p=q.p,o=q.held
 if(o&&time<o.e+.3){out.x=o.x;out.z=o.z;out.a=o.f;out.run=max(0,time-o.at);out.walking=false;return out}
 if(p&&p.length>3){
  let run=max(0,(time-q.at)*q.v),x=p[0],z=p[1],k=0
  for(k=2;k<p.length;k+=2){
   const dx=p[k]-x,dz=p[k+1]-z,d=hypot(dx,dz)
   if(run<=d||k===p.length-2){
    const f=d?min(1,run/d):1
    out.x=x+dx*f;out.z=z+dz*f;out.a=atan2(-dx,-dz);out.run=(time-q.at)*q.v;out.walking=run<d
    if(!out.walking){out.a=q.f??out.a;out.run=max(0,time-q.at-lengthOf(p)/q.v)}
    return out
   }
   run-=d;x=p[k];z=p[k+1]
  }
 }
 out.x=q.x;out.z=q.z;out.a=q.f||0;out.run=max(0,time-q.at);out.walking=false
 return out
}
export function lengthOf(p){let d=0;for(let i=2;i<p.length;i+=2)d+=hypot(p[i]-p[i-2],p[i+1]-p[i-1]);return d}
// What a task looks like: the movement and the thing in the hands.
export const looks={
 walk:['walk',null],home:['walk',null],log:['shoulder','log'],stone:['crate','crate'],fish:['crate','fishbasket'],crop:['crate','grain'],plank:['shoulder','plank'],sack:['sling','sack'],cart:['barrow','wheelbarrow'],basket:['walk','handbasket'],
 chop:['chop','axe'],split:['chop','axe'],pick:['dig','pick'],hammer:['hammer','hammer'],saw:['saw','saw'],angle:['angle','rod'],hoe:['hoe','hoe'],sow:['sow','seed'],reap:['reap','scythe'],water:['tend',null],mend:['mend',null],
 stir:['stir','pan'],tend:['tend',null],tally:['tally',null],draw:['draw',null],lift:['lift',null],warm:['warm',null],sit:['sit',null],chat:['chat',null],hear:['hear',null],lean:['lean',null],gaze:['gaze',null],idle:['idle',null],
 lute:['lute','lute'],dance:['dance',null],clap:['clap',null],wave:['wave',null],browse:['browse',null],sweep:['sweep','broom'],sleep:[null,null],
 run:['run',null],creep:['walk',null],loot:['run','sack'],pans:['clap','pan'],whack:['hammer','pan'],charge:['run','pan'],dazed:['idle',null],cheers:['cheer',null],sorry:['ahoy',null]
}
