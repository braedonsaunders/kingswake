// Official names around the lake, from the Canadian Geographical Names Data
// Base (Open Government Licence – Canada), in game metres.
//   node tools/gazetteer.mjs names.json > shared/gazetteer.js
// names.json: [{name,code,x,z}], projected from https://geogratis.gc.ca/services/geoname
import {readFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
const chart=loadAtlas(),raw=JSON.parse(readFileSync(process.argv[2]))
// weight 3 shows on the whole chart, 2 on a bay, 1 only close to.
const pick={
 // The west
 'West Arm of Lake Nipissing':['West Arm',3,'bay',2600,'A river that forgot to be one. It winds twelve miles into the rock and never hurries.'],
 'Shanty Bay':[,2,'bay',700,'The end of the water. Past here the maps say “trees” and leave it at that.'],
 'Daoust Bay':[,1,'bay',600],'Black Rock':[,2,'cliff',420,'A black wall straight out of the lake. The pilots salute it. None of them will say why.'],
 'Black Rock Bay':[,1,'bay',500],'Oak Island@-38.5':[,1,'isle'],'Coopers Island':[,1,'isle'],'Little Islands':[,1,'isle'],
 "Doster's Narrow":['Doster’s Narrow',2,'narrows',420,'Two ships cannot pass here, unless both captains are sober.'],
 'Musky Bay':[,2,'bay',650,'The weed beds hold fish as long as a man, and rather better tempered.'],'Maskinonge Island':[,1,'isle'],
 'Round Bay':[,1,'bay',600],'The Elbow':[,2,'cape',500,'The lake turns a corner. Whatever wind you had, you will not have it on the other side.'],
 'Pike Bay':[,1,'bay',450],'Gull Island@-33.6':[,1,'isle'],'Warren Bay':[,1,'bay',600],'Deer Bay@-35.8':[,1,'bay',500],'Blind Bay':[,1,'bay',500],
 'Big Cut':[,1,'narrows',400],'Little Cut':[,1,'narrows',400],
 'North Muskrat Bay':[,1,'bay',500],'South Muskrat Bay':[,1,'bay',500],'Rogers Bay':[,1,'bay',600],'Playfair Point':[,1,'cape',420],
 'Jennings Point':[,1,'cape',420],'Merganser Bay':[,1,'bay',450],"Keith's Bay":['Keith’s Bay',2,'bay',620,'On a still night the fiddles carry clear across it.'],
 'West Bay':[,3,'bay',1900,'Forty islands and as many shoals. The locals steer by which rock they hit last time.'],
 'Bear Bay@-18.9':[,2,'bay',560,'Named by someone who came ashore for blueberries and left rather quickly.'],
 'Umbrella Island@-16.6':[,2,'isle'],'Lafleche Point':[,1,'cape',420],'Hay Narrows':[,2,'narrows',640,'Hay barges went aground here so often that the moose learned to wait.'],
 'Middle West Bay':[,2,'bay',900],'Pike Point':[,1,'cape',420],'Mud Bay':[,1,'bay',500],
 'Northwest Bay':[,2,'bay',1300,'Long, shallow and quiet. Herons keep the hours here.'],
 'Gull Islands@-16.2':[,1,'isle'],'Sawbill Island':[,1,'isle'],
 'West Hardwood Island':[,2,'isle'],'Hardwood Islands':[,3,'isle',1500,'Maple and oak, red as a fox in autumn. No two crews have ever counted the same number of islands.'],
 'East Hardwood Island':[,1,'isle'],'Little Oak Island':[,1,'isle'],'Centre Island':[,1,'isle'],'Collins Bay':[,1,'bay',600],
 "Chaput's Island":['Chaput’s Island',1,'isle'],'Snake Island':[,1,'isle'],'McLeod Islands':[,1,'isle'],
 'Goulais Point':[,2,'cape',560],'Garden Island':[,1,'isle'],'Pickerel Rock':[,1,'rock',240],
 // North shore
 'Cache Bay':[,3,'bay',1500,'Traders hid their goods in the reeds here. Most of them came back for them.'],'Bev Island':[,1,'isle'],
 'Ferris Point':[,1,'cape',420],'Sturgeon River':[,2,'river',900,'Fish older than the crown come up this river in spring. The largest on record weighed as much as two oarsmen.'],
 "Dutrisac's Bay":['Dutrisac’s Bay',1,'bay',700],"Delorme's Rock":['Delorme’s Rock',1,'rock',260],
 'Dokis Point':[,2,'cape',620],'Cockburn Island':[,1,'isle'],"Toba's Little Islands":['Toba’s Little Islands',1,'isle'],
 'Jocko Point':[,3,'cape',800,'The last shelter before the Great North Bay. Good captains stop. Great captains stop sooner.'],
 'Jocko Point Islands':[,1,'isle'],'Great North Bay':[,3,'bay',3600,'Nothing between you and the weather. It can go from glass to six-foot seas in a quarter of an hour.'],
 'Laronde Creek':[,1,'river',420],'Beaucage Point':[,2,'cape',620],'Yellek Point':[,1,'cape',480],
 'Duchesnay Falls':[,3,'falls',520,'The creek comes down the escarpment in three white steps. You will hear it before you see it.'],
 // Open water
 'Bald Rocks':[,2,'rock',380,'Bare as a friar. They are easy to see in daylight, and very easy to find in the dark.'],
 'Hay Rock':[,1,'rock',260],'Gull Rock@-4.7':['West Gull Rock',1,'rock',300],
 'Iron Island':[,3,'isle',,'Compasses go strange here. The old miners said the island was listening.'],'Little Iron Island':[,1,'isle'],
 'Duck Island':[,1,'isle'],'Sandy Island':[,3,'isle',2100,'White dunes where you would swear there should be granite. Leave a footprint and the wind will tidy it away.'],
 'Burritt Island':[,3,'isle',420,'Alone in the middle of everything. When it rains and the sun is out, look here first.'],
 'Goose Islands':[,3,'isle',1500,'A supply ship burned within sight of these islands, late in the season, with winter stores for six camps aboard.'],
 'Great Manitou Island':[,3,'isle',,'The heart of the lake, and older than it. These islands are the worn-down throat of a volcano.'],
 'Little Manitou Island':[,2,'isle'],'Newman Island':[,1,'isle'],'Rankin Island':[,2,'isle'],'Calder Island':[,2,'isle'],
 'Gull Rock@20.4':[,3,'rock',420,'One rock, one light, and eleven miles of open water in every direction that matters.'],
 // South shore
 'Kervins Island':[,1,'isle'],'Coté Island':[,1,'isle'],'Coté Bay':[,1,'bay',560],'Jennings Island':[,1,'isle'],
 'Wigwam Island':[,1,'isle'],'Wigwam Bay':[,1,'bay',560],'Forestry Island':[,1,'isle'],
 'Canoe Pass':['Canoe Passage',2,'narrows',560,'The way to the French River, and from there to the sea. The brigades sang through here with the whole continent on their backs.'],
 'Little Sandy Island':[,1,'isle'],'Target Island':[,1,'isle'],'Burnt Island':[,1,'isle'],
 'Fishermans Point':['Fisherman’s Point',2,'cape',480],'Eureka Island':[,1,'isle'],
 "Frank's Bay":['Frank’s Bay',3,'bay',900,'Every canoe that ever left this lake for the west left it here.'],
 "Campbell's Point":['Campbell’s Point',1,'cape',420],'Cross Point':[,2,'cape',480],'Meadow Bay':[,1,'bay',480],
 'Rusty Rock':[,1,'rock',240],"Durrell's Bay":['Durrell’s Bay',1,'bay',480],'Muskie Bay':[,1,'bay',480],
 // South Bay
 'South Bay@25.6':[,3,'bay',2300,'A hundred islands in a teacup. Every one of them has a name, a cousin and a grudge.'],
 'Gull Islands@24.4':['South Gull Islands',1,'isle'],'Beacon Island':[,2,'isle'],'Waldemar Island':[,1,'isle'],'Commanda Island':[,1,'isle'],
 'Fish Bay':[,2,'bay',900],'South River':[,2,'river',480],'Hunters Bay':[,1,'bay',600],'Sunset Cove@28.7':[,1,'bay',360],
 'Stormy Point':[,2,'cape',460,'It has never once been calm. The spruces all lean the same way, like people waiting for a ferry.'],
 'Lonely Island':[,2,'isle',,'It is not lonely. It simply prefers it this way.'],'Hinchberger Bay':[,1,'bay',500],
 'Waltonian Bay':[,1,'bay',500],'Deepwater Point':[,1,'cape',420],
 // East shore
 'Three Sisters':[,3,'rock',420,'Three rocks just under the surface. Every keel on the lake knows them by their first names.'],
 'Heyworth Island':[,1,'isle'],'First Rocky Point':[,1,'cape',420],'Sunset Point':[,2,'cape',460],
 'La Vase River':[,3,'river',620,'Mud, the voyageurs called it, and they had carried canoes through enough of it to know.'],
 'Lighthouse Beach':[,1,'beach',420],'The Narrows':['Callander Narrows',2,'narrows',420],'Darling Island':[,1,'isle'],
 'Callander Bay':[,3,'bay',1700,'Row across it and you are crossing the mouth of a volcano. It has been quiet for five hundred million years. So far.'],
 'Smith Island':[,1,'isle'],'East Morrison Island':[,1,'isle'],
 'Garden Village':[,2,'village',520],
 'Wasi Falls':[,3,'falls',480,'The Wasi River lets go of the hills all at once.']
}
const used=[],out=[]
for(const [key,[title,weight,kind,radius,note]] of Object.entries(pick)){
 const [name,near]=key.split('@')
 const all=raw.filter(n=>n.name===name&&(near===undefined||Math.abs(n.x/1000-near)<.35))
 if(!all.length)throw Error('No official record for '+key)
 const n=all[0]
 let r=radius,x=n.x,z=n.z
 // CGNDB locates the mouth at the outer edge of the delta. Anchor
 // the label on the last unbranched reach in our shoreline survey.
 if(name==='Sturgeon River'){x=-4940;z=-9080;r=780}
 // The names base rounds this one a hundred metres off the slot in the survey.
 if(name==='Big Cut'){x=-35465;z=4899}
 if(kind==='isle'){
  // The nearest closed shoreline gives an island its true extent.
  let best=Infinity,ring
  for(const c of chart.coast){
   let d=Infinity
   for(const [a,b] of c)d=Math.min(d,(a-n.x)**2+(b-n.z)**2)
   if(d<best){best=d;ring=c}
  }
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9
  for(const [a,b] of ring){x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b)}
  if(x1-x0<6000&&Math.sqrt(best)<900){
   if(!radius){x=(x0+x1)/2;z=(z0+z1)/2}
   r=radius||Math.max(170,Math.hypot(x1-x0,z1-z0)/2+130)
  }else r=radius||300
 }
 used.push(name)
 out.push(' '+JSON.stringify([title||name,kind,weight,Math.round(x),Math.round(z),Math.round(r),...(note?[note]:[])]))
}
process.stdout.write(`// Generated by tools/gazetteer.mjs. Names and positions of real features of
// Lake Nipissing. Contains information licensed under the Open Government
// Licence – Canada (Canadian Geographical Names Data Base).
const records=[
${out.join(',\n')},
 ["French River","stream",3,-12500,10500,1300,"The old road to the west. For two hundred years, whatever moved between Montreal and the prairies moved through here on somebody’s back."],
 ["Trout Lake","lake",2,40300,-7600,2600,"Clear, cold and frightfully deep. One low ridge of rock keeps it from being part of Nipissing."],
 ["Mattawa River","stream",2,50600,-8140,990,"East to the Ottawa River. The channel winds through the hills to Turtle Lake."],
 ["Veuve River","stream",2,-14213,-16340,900,"The Widow. She winds through the best farmland on the lake and is in no hurry to leave it."],
 ["Bass Lake","lake",1,8700,13450,900],
 ["Sand Lake","lake",1,18000,15000,1500],
 ["Jack Lake","lake",1,-37500,4600,900],
 ["Number One Lake","lake",1,-14300,5150,900,"There is a Number Two, a Number Three and a Number Four. The surveyor was getting tired."],
 ["Chaudière Rapids","falls",2,-8662,13784,520,"The kettle. The water has ground round holes into the rock, and everybody going west has carried a canoe past them."]
]
// McDonald is another name for Little Manitou, not Calder to the east.
// https://northbay.ca/our-community/arts-heritage-culture/heritage-sites-in-north-bay/heritage-site/?siteKey=cy5EOLmI3UGyVGmWdDFlWg
export const places=records.map(([name,kind,weight,x,z,r,note],i)=>({
 id:name.normalize('NFD').replace(/[^A-Za-z]/g,'').toLowerCase(),name:name==='Little Manitou Island'?'Little Manitou (McDonald Island)':name,kind,weight,x,z,r,note
}))
export const placeById=new Map(places.map(p=>[p.id,p]))
export const kinds={isle:'Island',bay:'Bay',cape:'Point',rock:'Shoal',river:'River mouth',falls:'Falls',narrows:'Narrows',cliff:'Cliff',beach:'Beach',stream:'River',lake:'Lake',village:'Village'}

// The smallest feature around a point names it. A rock inside a bay inside
// a bigger bay is announced as the rock.
const grid=new Map(),cell=4096
for(const p of places)
 for(let i=Math.floor((p.x-p.r)/cell);i<=Math.floor((p.x+p.r)/cell);i++)
  for(let j=Math.floor((p.z-p.r)/cell);j<=Math.floor((p.z+p.r)/cell);j++){
   const key=i+','+j
   if(!grid.has(key))grid.set(key,[])
   grid.get(key).push(p)
  }
export function placeAt(x,z,pad=1){
 let best
 for(const p of grid.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]){
  const d=Math.hypot(p.x-x,p.z-z)
  if(d<p.r*pad&&(!best||p.r<best.r))best=p
 }
 return best
}
`)
