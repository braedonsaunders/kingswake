import {specialities} from './tradeGoods.js'
import {marketRate} from './regard.js'
import {refined,localTrade} from './refining.js'
import {ingredients} from './meals.js'
import {expendables} from './weapons.js'
import {herbs} from './medicine.js'
import {markets} from './ladder.js'
import {finds,stock} from './materials.js'
import {deepFinds} from './resources.js'
// What the harbours make, what they want, and what they pay. Prices are
// crowns for a hundred, which is one crate. A load moves the price a little and it
// settles again within a day or so, so a second route is worth having.
// Nothing here ticks: a price is worked out from the moment it is asked for.
import {shores} from './harbors.js'
const {exp,floor,ceil,round,max,min,log}=Math
export const lot=100
export const wares={
 wood:{name:'Timber',base:20,from:'Felled trees'},
 stone:{name:'Stone',base:20,from:'Outcrops and boulders'},
 ore:{name:'Iron',base:50,from:'Outcrops and boulders'},
 food:{name:'Rations',base:30,from:'Gardens, game and kitchens'},
 grain:{name:'Grain',base:30,from:'Good soil'},
 fish:{name:'Fish',base:40,from:'The lake'},
 sugar:{name:'Maple sugar',base:70,from:'Maples in early spring'},
 cloth:{name:'Cloth',base:80,from:'Looms'},
 furs:{name:'Furs',base:100,from:'Hunting foxes, hares and raccoons'},
 tools:{name:'Tools',base:120,from:'A forge'},
 ammo:{name:'Ammo',base:95,from:'Gunsmith’s bench'},
 gunparts:{name:'Gun parts',base:280,from:'Gunsmith’s bench'},
 ...Object.fromEntries(Object.entries(expendables).map(([k,{name,base,station}])=>[k,{name,base,from:({table:'Crafting table',kiln:'Bellows furnace',bench:'Weapons bench',gunsmith:'Gunsmith’s bench'})[station]}])),
 ...ingredients,...herbs,...finds,...refined,...deepFinds,...stock,...specialities,
 forgeCoal:{name:'Sledge charcoal',base:52,from:'Bellows furnace, Stone Keel or High-Anchor'}
}
// Older market books store a row of prices without the names.
const additions=['heartwood','resin','bark','ribs',...Object.keys(stock),'goldOre','silverOre',...Object.keys(specialities),'forgeCoal']
export const wareKeys=[...Object.keys(wares).filter(k=>!additions.includes(k)),...additions]
// Made here, cheap. Wanted here, dear. Anything else they will take off your
// hands for less, and never have to sell.
export const trades={
 west:[['wood','cloth'],['fish','stone','grain','ammo']],
 oak:[['wood','furs'],['food','tools','grain','ammo']],
 veil:[['food','furs'],['wood','cloth','tools','gunparts']],
 thorn:[['ore','tools','ammo'],['food','cloth','sugar']],
 cairn:[['stone','grain'],['furs','fish','sugar']],
 elm:[['food','cloth','gunparts'],['ore','furs','tools','ammo']],
 lamp:[['stone','tools'],['wood','food','grain']],
 saint:[['food','sugar'],['cloth','ore','stone']],
 salt:[['food','fish'],['wood','furs','grain','gunparts']],
 kiln:[['stone','tools','ammo'],['wood','fish','food','gunparts']],
 rook:[['ore','furs','ammo'],['food','cloth','sugar']],
 white:[['stone','cloth'],['wood','fish','sugar']],
 crown:[['food','cloth','tools'],['furs','sugar','fish','ore']],
 bell:[['ore','grain','gunparts'],['stone','wood','cloth']],
 pine:[['wood','sugar'],['tools','cloth','grain']],
 tarn:[['food','fish','grain'],['wood','tools','furs','ammo']],
 drift:[['wood','fish'],['stone','food','sugar']],
 ash:[['ore','tools','ammo'],['wood','fish','food']],
 powder:[['ammo','tools','gunparts'],['wood','ore','grain']]
}
export const day=2400
const settle=day*.45,cheap=.65,dear=1.5,plain=.8,cut=.12
// How far one crate moves the price. A capital hardly notices.
const give={capital:.014,market:.017}
const depth=id=>give[shores[id]?.kind]||.02
// Small specialist trades alongside the staple cargoes. Two suppliers
// and three distinct buyers, distributed along the lake.
const specialist=Object.fromEntries(Object.entries(specialities).map(([k,v])=>[k,v.ports]))
specialist.forgeCoal=['lamp','crown','powder','saint','kiln']
// Keep the old routes stable when a new quay opens. The oak market
// sells timber by the tree through its own shop counters.
const routes=Object.keys(trades).filter(id=>id!=='powder')
for(const [i,k] of Object.keys({...expendables,...ingredients,...herbs,...finds}).entries()){
 specialist[k]=[0,5,9,12,15].map(n=>routes[(i*7+n)%routes.length])
}
for(const [k,m] of Object.entries(stock)){
 const ports=routes,t=m.pattern
 const origins=ports.filter(id=>markets[id]?.includes(t))
 const partner=['','drift','drift','cairn','west','oak','thorn','saint','rook','ash','kiln','saint','crown','crown','crown','pine'][t]
 if(origins.length===1)origins.push(partner)
 const buyers=ports.filter(id=>!origins.includes(id))
 specialist[k]=[...origins.slice(0,2),...Array.from({length:3},(_,i)=>buyers[(t+i*5)%buyers.length])]
}
for(const [k,[supply,demand]] of Object.entries(localTrade))specialist[k]=[...supply,...demand]
// Mine samples go after all older quotes, which are positional in saves.
// Workshops buy them, but no harbour produces them for resale.
const buyers={goldOre:['kiln','crown','bell'],silverOre:['thorn','elm','rook'],mouldstone:['kiln','west','crown'],wheelstone:['thorn','lamp','saint'],concentrate:['oak','rook','white']}
export const minedOnly=k=>Object.hasOwn(buyers,k)
export const role=(id,k)=>{
 const t=trades[id]
 if(!t||!Object.hasOwn(wares,k))return null
 if(minedOnly(k))return buyers[k].includes(id)?'wants':'takes'
 const i=specialist[k]?.indexOf(id)??-1
 return i>=0?(i<(localTrade[k]?.[0].length??2)?'makes':'wants'):t[0].includes(k)?'makes':t[1].includes(k)?'wants':'takes'
}
// ---- What the pilots say ------------------------------------------------------
// Every day one harbour runs short of something it wants and another has made too
// much. It follows from the day alone, so everybody hears the same news.
const ids=Object.keys(trades)
// A local glut or shortage also reaches the pilots' slate. Leave the
// staple manifests alone: they decide the regular harbour cargoes.
const bulletins=Object.fromEntries(ids.map(id=>[id,trades[id].map((list,i)=>
 [...list,...Object.keys(localTrade).filter(k=>localTrade[k][i].includes(id))])]))
const roll=(d,s)=>{let h=Math.imul(d+1,0x9e3779b1)^Math.imul(s+7,0x85ebca6b);h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);return (h^h>>>15)>>>0}
export const dayOf=t=>floor((t+110)/day)
export function news(time){
 const d=dayOf(time),a=ids[roll(d,1)%ids.length],rest=ids.filter(i=>i!==a),b=rest[roll(d,2)%rest.length]
 const want=bulletins[a][1],make=bulletins[b][0]
 return {day:d,short:{id:a,k:want[roll(d,3)%want.length]},glut:{id:b,k:make[roll(d,4)%make.length]},ends:(d+1)*day-110}
}
export function word(time){
 const {short,glut}=news(time),n=id=>shores[id].name
 return [n(short.id)+' has run short of '+wares[short.k].name.toLowerCase()+' and pays half as much again until morning.',
  n(glut.id)+' has too much '+wares[glut.k].name.toLowerCase()+' and sells it cheaper until morning.']
}
// ---- Prices -------------------------------------------------------------------
const calm=(id,k,time)=>{
 const r=role(id,k);if(!r)return 0
 const {short,glut}=news(time)
 return wares[k].base*(r==='makes'?cheap*(glut.id===id&&glut.k===k?.8:1):r==='wants'?dear*(short.id===id&&short.k===k?1.5:1):plain)
}
// How far trade has pushed a price from where it rests, as a power of e.
export const push=(w,id,k)=>{const m=w.market?.[id]?.[k];return m?m[0]*exp(-max(0,w.time-m[1])/settle):0}
export const sells=(id,k)=>role(id,k)==='makes'
// The whole price of n, summed over the way the price moves while they are
// counted out. Buying and selling back can never leave anybody richer.
function sum(w,id,k,n,way){
 const s=depth(id)/lot,mid=calm(id,k,w.time)/lot*exp(push(w,id,k))
 return way>0?mid*(1+cut)*(exp(s*n)-1)/s:mid*(1-cut)*(1-exp(-s*n))/s
}
const whole=n=>Number.isInteger(n)&&n>0&&n<=2000
export const costs=(w,id,k,n,p)=>whole(n)&&sells(id,k)?max(1,ceil(sum(w,id,k,n,1)*(1-marketRate(p,id))-1e-9)):null
export const pays=(w,id,k,n,p)=>whole(n)&&role(id,k)?floor(sum(w,id,k,n,-1)*(1+(sells(id,k)?min(0,marketRate(p,id)):marketRate(p,id)))+1e-9):null
// As many as this purse can buy.
export function afford(w,id,k,gold,p){
 if(!sells(id,k)||gold<1)return 0
 const s=depth(id)/lot,mid=calm(id,k,w.time)/lot*exp(push(w,id,k))*(1+cut)*(1-marketRate(p,id))
 let n=min(2000,floor(log(1+gold*s/mid)/s)+1)
 while(n>0&&costs(w,id,k,n,p)>gold)n--
 return n
}
// Counts it over the table. Whoever calls this moves the goods and the crowns.
export function strike(w,id,k,n,way,p){
 const crowns=way>0?costs(w,id,k,n,p):pays(w,id,k,n,p)
 if(!crowns)return null
 moveStock(w,id,k,n,way)
 return crowns
}
export function moveStock(w,id,k,n,way){
 const now=push(w,id,k)+way*depth(id)*n/lot
 ;((w.market??={})[id]??={})[k]=[round(now*1e4)/1e4,round(w.time*10)/10]
}
// Prices that have come to rest are not worth keeping in the save.
export function tidy(w){
 for(const id in w.market||{}){for(const k in w.market[id])if(Math.abs(push(w,id,k))<.004)delete w.market[id][k];if(!Object.keys(w.market[id]).length)delete w.market[id]}
}
// ---- The board ----------------------------------------------------------------
// The cargoes a town lives by come first, and what one shop has after them.
export function board(w,id,p){
 if(!trades[id])return []
 const {short,glut}=news(w.time),order={makes:0,wants:1,takes:2}
 return wareKeys.map(k=>{
  const r=role(id,k),lean=push(w,id,k)
  return {k,role:r,buy:costs(w,id,k,lot,p),sell:pays(w,id,k,lot,p),news:short.id===id&&short.k===k?'short':glut.id===id&&glut.k===k?'glut':'',
   // Which way the price has been pushed, once it is enough to notice.
   lean:lean>.08?1:lean<-.08?-1:0}
 }).sort((a,b)=>order[a.role]-order[b.role]||!!specialist[a.k]-!!specialist[b.k]||wares[b.k].base-wares[a.k].base)
}
// Owned saleable stacks first with actual crown payouts, regional harbour list below.
export function marketBoard(w,p,id,ship){
 const rows=board(w,id,p),have=k=>(p.goods?.[k]||0)+(ship?.goods?.[k]||0)
 const owned=rows.map(r=>{const n=have(r.k);return n>0?{...r,have:n,payout:pays(w,id,r.k,n)||0}:null}).filter(Boolean).sort((a,b)=>b.payout-a.payout||b.have-a.have)
 return {owned,makes:rows.filter(r=>r.role==='makes'),wants:rows.filter(r=>r.role==='wants')}
}
// ---- What somebody remembers --------------------------------------------------
// The last prices a player saw in a harbour. Keep the day and all crate
// prices in one compact base-36 row, in append-only catalogue order.
// Keep one reserved column where the second gun good used to be.
// Later prices must line up even for a port nobody has revisited yet.
const columns=wareKeys.slice()
columns.splice(columns.indexOf('ammo')+1,0,null)
// Capital letters never occur in an older price. Let
// the smallest amounts take just one character, including the empty column.
const pennies='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export function remember(p,w,id){
 if(!trades[id])return
 // Most hundred-unit quotes fit two digits. Escape unusually high prices.
 const quote=n=>n<pennies.length?pennies[n]:n<1296?n.toString(36).padStart(2,'0'):'!'+n.toString(36)+'.'
 ;(p.prices??={})[id]='~'+dayOf(w.time).toString(36)+'.'+columns.map(k=>k?quote(pays(w,id,k,lot,p)):quote(0)).join('')+
  '/'+wareKeys.filter(k=>sells(id,k)).map(k=>quote(costs(w,id,k,lot,p))).join('')
}
function prices(value){
 if(Array.isArray(value))return value
 if(!value.startsWith('~'))return value.split('.').map(n=>parseInt(n,36))
 value=value.split('/')[0]
 let i=value.indexOf('.')
 const row=[parseInt(value.slice(1,i++),36)]
 while(i<value.length){
  const small=pennies.indexOf(value[i])
  if(small>=0){row.push(small);i++;continue}
  const long=value[i]==='!',end=long?value.indexOf('.',i):i+2
  if(end<=i)break
  row.push(parseInt(value.slice(i+(long?1:0),end),36))
  i=end+(long?1:0)
 }
 return row
}
// Retain the actual asking prices, including shortages and the effect
// of other cargoes. Older observations only contain the buying side.
export function harbourNotes(p,id){
 const value=p.prices?.[id]
 if(!value||!trades[id])return null
 const row=prices(value),extra=typeof value==='string'&&value.split('/')[1]
 const asks=extra?prices('~0.'+extra):[]
 const buys=[],offers=[]
 let n=1
 for(const [i,k] of columns.entries()){
  if(!k)continue
  if(sells(id,k))offers.push({k,n:asks[n++]})
  else if(role(id,k)==='wants'&&row[i+1]!=null)buys.push({k,n:row[i+1]})
 }
 return {day:row[0],buys,offers}
}
// The best price for this good in the other harbours they have been to.
export function best(p,k,not){
 const i=columns.indexOf(k)+1;let top=null
 for(const [id,value] of Object.entries(p.prices||{})){
  if(id===not||!i)continue
  const row=prices(value)
  if(row[i]>(top?.pays||0))top={id,pays:row[i],day:row[0]}
 }
 return top
}
export const about=id=>{const [m,n]=trades[id],s=l=>l.map(k=>wares[k].name.toLowerCase()).join(', ').replace(/, ([^,]*)$/,' and $1');return {makes:s(m),wants:s(n)}}


export function manifest(line){
 return [line.load,line.got].filter(c=>c?.n>0).map(({n,k})=>n+' '+(k==='folk'?(n===1?'passenger':'passengers'):wares[k]?.name.toLowerCase()||k)).join(' · ')||'Empty'
}
