// Who lives at a place follows from what stands there. Nobody writes a
// population per place: the woodpile has somebody splitting it, the wharf
// somebody fishing off it, the cookhouse a cook. The named people stay as
// written and these fill the place up round them. A place may say
// `household:{size,why}` when the usual rule would be wrong for it, and
// `tongue:'fr'|'en'` when its names do not already say which it speaks.
import {isFrenchName} from './quebec.js'

const {abs,cos,sin,floor,hypot,max,min}=Math

// How many people a kind of place holds, fewest and most.
export const sizes={town:[25],city:[25],village:[14,25],hamlet:[6,12],camp:[5,10],homestead:[2,4],post:[1,1],curio:[0,0],gang:[0]}
// What a new one is filled to, before the place's own number shifts it.
const fill={village:[17,5],hamlet:[8,3],camp:[6,3],homestead:[3,1]}
const empty=new Set(['privy','lookout','bandstand','henhouse','cellar'])
export const dwellings=p=>(p.buildings||[]).filter(b=>!empty.has(b.type)).length
// Places built by hand do not list their buildings, so theirs is written down.
// The crowd at the music ground comes at dusk, so by day it is a camp.
const built={camp:'camp',brigade:'camp',music:'camp',haven:'village',fleche:'village',wasi:'hamlet',gullrock:'post',mine:'post',
 duchesnay:'post',sturgeon:'post',westair:'post',roundair:'post',eastair:'post'}

export function placeSize(s){
 if(s.city)return 'city'
 const p=s.settle
 if(p){
  // Nobody is counted where they only come with the fog.
  if(p.household||p.fogOnly)return p.household?.size||'curio'
  const n=dwellings(p)
  if(p.size==='village')return 'village'
  // Those afloat are a household, however much is built on the deck.
  if(p.floating)return 'homestead'
  if(p.size==='camp')return n?'camp':'post'
  if(p.size==='cluster'&&n>1)return 'hamlet'
  // One roof is somebody's home.
  if(n)return 'homestead'
  return p.people?.length?'post':'curio'
 }
 if(s.land)return s.house?'homestead':'curio'
 // A car or a plane found in the bush has nobody by it unless somebody does.
 return built[s.id]||(s.way&&(!s.id.startsWith('find.')||s.folk?.length)?'post':'curio')
}

// Somewhere people live, there is a dog about.
const lived=new Set(['village','hamlet','camp','homestead'])
export function houseDog(size,beasts,x,z){
 if(lived.has(size)&&!beasts.some(b=>b.kind==='dog'))beasts.push({kind:'dog',x,z,a:0,r:8})
 return beasts
}
// How far it is from a spot to the nearest thing standing.
export const roomAt=(solids,x,z)=>solids.reduce((room,o)=>{
 if(o.r)return min(room,hypot(x-o.x,z-o.z)-o.r)
 const c=cos(o.a||0),n=sin(o.a||0),u=c*(x-o.x)-n*(z-o.z),v=n*(x-o.x)+c*(z-o.z)
 return min(room,hypot(max(0,abs(u)-o.w/2),max(0,abs(v)-o.d/2)))
},9)
// A dog keeps to a patch that nothing stands in, so it never walks through a
// wall. One written into a tight corner moves to the nearest open ground.
export function dogPatch(beasts,solids){
 for(const b of beasts){
  if(b.kind!=='dog')continue
  let room=roomAt(solids,b.x,b.z),x=b.x,z=b.z
  for(let out=1;out<=9&&room<2.5;out++)for(let i=0;i<12;i++){
   const u=b.x+sin(i*Math.PI/6)*out,v=b.z+cos(i*Math.PI/6)*out,open=roomAt(solids,u,v)
   if(open>room){room=open;x=u;z=v}
  }
  b.x=x;b.z=z;b.r=max(0,min(b.r??6,room-.4))
 }
}

// Somebody for each thing that wants doing: the craft, what they are seen
// at, the English and French talk that goes with it, and who usually does it.
const works={
 cookhouse:['cook','stirs the pot','stew','vendor','f'],
 inn:['publican','serves at the counter','stew','vendor'],
 store:['storekeeper','minds the counter','fruit','vendor'],
 smithy:['smith','forges at the anvil','grinder','docker','m'],
 barn:['farmhand','pitches hay','porters','docker','m'],
 stable:['teamster','tends the horses','porters','docker','m'],
 boathouse:['boatman','caulks a hull','joiners','docker','m'],
 netshed:['net mender','mends a net','nets','docker'],
 mill:['miller','saws planks','joiners','docker','m'],
 sugarshack:['sugar maker','boils sap','stew','vendor'],
 smokehouse:['smoker','tends the smoke racks','fish','vendor'],
 depot:['clerk','writes up the bills',null,'news','m'],
 station:['clerk','writes up the bills',null,'news'],
 school:['teacher','reads over the lessons','gossip','news','f'],
 chapel:['sexton','sweeps the chapel',null,'shopper'],
 henhouse:['poultry keeper','feeds the hens','hens','shopper','f'],
 icehouse:['ice hand','tends the sawdust','porter','porter','m'],
 jetty:['fisher','angles off the wharf','angler','docker'],
 canoe:['canoe builder','caulks the canoe','joiners','docker','m'],
 rowboat:['boatman','caulks the boat','joiners','docker','m'],
 nets:['net mender','mends a net','nets','shopper'],
 fishrack:['fish drier','tends the drying racks','fish','vendor'],
 woodpile:['woodcutter','splits firewood',null,'docker','m'],
 sawhorse:['sawyer','saws planks','joiners','docker','m'],
 stump:['chopper','splits kindling',null,'docker','m'],
 well:['water carrier','draws water','gossip','shopper'],
 pump:['water carrier','draws water','gossip','shopper'],
 washing:['washer','pegs out the laundry','gossip','shopper','f'],
 garden:['gardener','hoes the garden','fruit','shopper'],
 kettle:['cook','stirs the kettle','stew','vendor'],
 grindstone:['grinder','sharpens a blade','grinder','docker','m'],
 cart:['carter','tends the wheels','porters','porter','m'],
 sledge:['teamster','tends the runners','porters','porter','m'],
 crates:['porter','tends the stores','porter','porter'],
 barrels:['cooper','tends the barrels','cooper','docker','m'],
 trough:['stable hand','tends the trough',null,'docker'],
 beehives:['bee keeper','tends the hives','flowers','vendor'],
 hides:['tanner','tends the hides',null,'docker','m'],
 trap:['trapper','tends the trap line',null,'docker','m'],
 sawmill:['sawyer','saws planks','joiners','docker','m'],
 fire:['camp tender','warms the pot','stew','shopper'],
 table:['mender','mends a coat','gossip','shopper','f'],
 bench:['whittler','sits and whittles','gossip','shopper']
}
// Where one goes to eat, to gossip and to sleep.
const sleeps=['house','cabin','bunkhouse','inn','hut','tent','bigtent','leanto','cookhouse']
const names={
 en:{m:['Albert','Angus','Bert','Charlie','Dan','Eddie','Fred','George','Hank','Isaac','Jack','Lorne','Mick','Ned','Percy','Ross','Sam','Wes'],
  f:['Ada','Bella','Clara','Dora','Edith','Flora','Grace','Hattie','Ivy','June','Lena','Mabel','Nora','Olive','Pearl','Ruby','Stella','Winnie'],
  last:['Abbott','Barlow','Carver','Doyle','Ellis','Flett','Grant','Hewitt','Ingram','Keller','Lowe','Marsh','Noble','Orr','Quill','Sorley','Tait','Wylie']},
 fr:{m:['Alphonse','Antoine','Armand','Clovis','Edmond','Félix','Gédéon','Hector','Jules','Léon','Lucien','Octave','Philibert','Rémi','Théo','Ubald','Wilfrid','Zéphirin'],
  f:['Adèle','Albina','Aurore','Blanche','Célina','Delphine','Élise','Éva','Henriette','Jeanne','Léonie','Lucie','Marie','Odile','Rose','Thérèse','Yvonne','Zélie'],
  last:['Aubin','Beaulieu','Caron','Dagenais','Fortin','Gagnon','Girard','Labelle','Larocque','Lavoie','Leduc','Martel','Mercier','Ouellet','Pilon','Poirier','Proulx','Sabourin']}
}
const seedOf=s=>Array.from(String(s)).reduce((n,c)=>(n*31+c.charCodeAt(0))%999983,7)

export const speaksFrench=p=>p.tongue?p.tongue==='fr':
 (p.people||[]).filter(o=>isFrenchName(o.name)).length*2>=(p.people?.length||1)||/^(St|Ste|Saint|Sainte)[- ]|^Rivi|^Lac |^La |^Chenal/.test(p.name||'')

// The rest of the household of a roadside house, beside whoever keeps it.
export function household(site){
 const seed=seedOf(site.id),french=speaksFrench({name:site.name,people:(site.folk||[]).filter(o=>o.name)}),pool=names[french?'fr':'en']
 const last=pool.last[seed%pool.last.length]
 return Array.from({length:1+seed%2},(_,i)=>{
  const s=seedOf(site.id+'/'+i),kid=i>0&&s%2===0,sex=s%5<3?'f':'m',age=kid?7+s%6:20+s%35
  return {id:'h'+i,name:pool[sex][s%pool[sex].length]+' '+last,as:kid?(sex==='f'?'lass':'lad'):sex==='f'?'goodwife':['docker','rover','sailor'][s%3],
   kid,size:kid?.7+(age-7)*.03:sex==='f'?.95:1,role:kid?'child':french?'shopper':'gossip',
   voice:kid?undefined:french?(sex==='f'?['qc-maude','qc-kasandra']:['qc-pierre','qc-don'])[s%2]:'folk-'+((sex==='f'?4:1)+s%3),
   seed:s%9973,saved:true,yield:false,walk:true}
 })
}

// The people a place has besides those written into it, from the place as
// it is built. The same place gives the same people on every machine.
export function residents(place){
 const size=placeSize({settle:place})
 // Open water has no streets to walk, and its few are all written down.
 if(!fill[size]||place.floating||place.on==='water'||place.fogOnly||place.crawler)return []
 const seed=seedOf(place.id),named=place.people||[],buildings=place.buildings||[],props=place.props||[]
 const [base,spread]=fill[size],child0=size==='village'&&(place.paths||[]).length?1:0
 // Named people already fill some places. Somebody must still sit up.
 const want=max(size==='homestead'?0:2,base+seed%spread-named.length-child0)
 if(want<=0)return []
 const french=speaksFrench(place),pool=names[french?'fr':'en']
 const spot=o=>o.id
 const things=[...buildings,...props].filter(o=>works[o.type]&&(!o.days))
 // What a named person already works at is theirs. Then one of everything,
 // and a second hand at whatever there is.
 const taken=new Set(named.flatMap(o=>(o.day||[]).map(d=>d[1])))
 const once=[],again=[],theirs=[],had=new Set()
 for(const o of things){if(taken.has(o.id))theirs.push(o);else (had.has(o.type)?again:once).push(o);had.add(o.type)}
 const order=k=>seedOf(place.id+'.'+k.id)
 once.sort((a,b)=>order(a)-order(b));again.sort((a,b)=>order(a)-order(b))
 const jobs=once.length+again.length?[...once,...again]:theirs
 const beds=sleeps.map(t=>buildings.filter(b=>b.type===t)).flat()
 const homes=beds.length?beds:buildings.length?buildings:props.filter(o=>o.type==='fire')
 const pick=(...types)=>{for(const t of types){const o=[...buildings,...props].filter(o=>o.type===t);if(o.length)return o}return []}
 // Somewhere out of doors on a path, for places with little standing about.
 const paths=place.paths||[],r=place.r||45
 const along=(k,side)=>{
  if(!paths.length)return [+(Math.sin(k*2.4)*min(9,r*.4)).toFixed(2),+(Math.cos(k*2.4)*min(9,r*.4)).toFixed(2)]
  const [x0,z0,x1,z1,w=1]=paths[k%paths.length],L=hypot(x1-x0,z1-z0)||1,t=.2+(seedOf(k+'.'+place.id)%60)/100
  let x=x0+(x1-x0)*t-(z1-z0)/L*(w+1.4)*side,z=z0+(z1-z0)*t+(x1-x0)/L*(w+1.4)*side
  const d=hypot(x,z);if(d>r*.8){x*=r*.8/d;z*=r*.8/d}
  return [+x.toFixed(2),+z.toFixed(2)]
 }
 // Dinner is taken out of doors where there is a place for it, so the town is
 // seen at it. Rain sends them in like anybody else.
 const open=[...buildings,...props].filter(o=>['table','fire','bench'].includes(o.type)),halls=pick('cookhouse','inn'),sits=pick('fire','bench','table','stump'),plays=pick('well','jetty','washing','garden','bench')
 const wharf=pick('jetty','sign','lantern','fire','well','cart')
 const at=(list,k)=>list.length?spot(list[k%list.length]):along(k,k%2?1:-1)
 // Four to a fire or a table. The rest have their dinner on their own step.
 const sat=new Map()
 const seat=(list,k,home)=>{
  for(let n=0;n<list.length;n++){
   const o=list[(k+n)%list.length],key=o.id,used=sat.get(key)||0
   if(used<(o.type==='cookhouse'||o.type==='inn'?8:3)){sat.set(key,used+1);return key}
  }
  return home
 }
 const kids=size==='village'?2:size==='hamlet'?1:size==='homestead'&&!(seed%3)?1:0
 // Where several live, somebody stays up, somebody plays and two sit at cards.
 const watch=size!=='homestead'?1:0,fiddler=size!=='homestead'&&(size==='village'||seed%2)?1:0,cards=size==='village'?2:size==='homestead'?0:1
 const out=[],used=new Set(named.map(o=>o.name))
 let job=0
 for(let i=0;i<want;i++){
  const s=seedOf(place.id+'/'+i),kid=i>=want-min(kids,max(0,want-2))
  const duty=kid?null:i<watch?'watch':i<watch+fiddler?'fiddle':i<watch+fiddler+cards?'cards':null
  const thing=kid||duty==='watch'?null:jobs[job++]
  const w=thing?works[thing.type]:null
  const sex=duty==='watch'?'m':w?.[4]||(s%9<4?'f':'m')
  let name
  for(let k=0;;k++){name=pool[sex][(s+k*7)%pool[sex].length]+' '+pool.last[(floor(s/19)+k*5+i)%pool.last.length];if(!used.has(name))break}
  used.add(name)
  const age=kid?7+s%6:s%11===0?59+s%14:18+s%37
  const home=homes.length?spot(homes[i%homes.length]):along(i,1)
  // Where the thing they work at is, or a patch of their own to clear.
  const work=thing?spot(thing):along(i,i%2?1:-1),doing=w?.[1]||(s%2?'clears brush':'fells a log')
  const more=jobs.length?jobs[(job+i*3)%jobs.length]:null,other=more?spot(more):along(i+3,-1),also=more?works[more.type][1]:'gathers kindling'
  const noon=seat(open,i)||seat(halls,i)||home,dusk=duty==='cards'||duty==='fiddle'?at(sits,0):seat(sits,i,home)
  const day=kid?[[6,home,'sits on the step'],[8,at(plays,i),'skips rope'],[10,along(i+1,1),'tosses pebbles'],[12,noon,'eats dinner'],
     [13,at(plays,i+1),'tosses a ball'],[16,along(i+2,-1),'skips rope'],[18,noon,'eats supper'],[20,home,'sleeps']]
   :duty==='watch'?[[5.5,home,'rests'],[12,noon,'eats dinner'],[14,work,'sharpens a blade'],[17,dusk,'sits and whittles'],
     [20,at(wharf,0),'stands watch'],[22,along(1,1),'stands watch'],[0,at(wharf,1),'stands watch'],[2,along(2,-1),'stands watch'],[4,at(sits,0),'warms at the fire']]
   :[[6,work,doing],[9.5,other,also],[12,noon,'eats dinner'],[13,work,doing],[16,other,also],
     [18,noon,'eats supper'],...duty==='fiddle'?[[19.5,dusk,'plays the fiddle'],[23,home,'sleeps']]
      :duty==='cards'?[[19.5,dusk,'sits over cards'],[23,home,'sleeps']]
      :[[19.5,dusk,'gossips'],[21,home,'sleeps']]]
  const craft=kid?'child':duty==='watch'?'watchman':duty==='fiddle'?'fiddler':w?.[0]||'hand'
  const heap=kid?'child':duty==='watch'?(french?'police':'guard'):duty==='fiddle'?(french?'music':'lute'):duty==='cards'?(french?'couple':'dice'):w?.[french?3:2]||(french?'docker':null)
  // Old people and children take their own voices from the talk itself.
  const voice=kid||age>=58?undefined:french?(sex==='f'?['qc-maude','qc-kasandra']:['qc-pierre','qc-don'])[s%2]
   :duty==='watch'?['watch-north','watch-pine','watch-gate'][s%3]:'folk-'+((sex==='f'?4:1)+s%3)
  out.push({id:'r'+i,name,sex,age,craft,heap,voice,home,day,generated:true,...(kid?{kid:true,as:sex==='f'?'lass':'lad',size:.7+(age-7)*.03}:{})})
 }
 return out
}
