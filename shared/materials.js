import {mineralAt,deepFinds} from './resources.js'
import {lakeDay} from './season.js'
// The better stuff. Anybody can make a plain thing out of what lies about. To
// have it fine, or as good as it gets, somebody has to go and find one of these.
// The rocks are the lake's own: garnet gneiss to the north of it, soapstone to
// the south, and nickel out toward Sudbury.
export const finds={
 maple:{name:'Hard maple',base:240,weight:2,from:'Splitting a sugar maple'},
 garnet:{name:'Garnet',base:900,weight:.5,from:'Rock with red crystals, mostly north of the lake'},
 soapstone:{name:'Soapstone',base:420,weight:2,from:'Pale green rock, mostly south of the lake'},
 nickel:{name:'Nickel ore',base:640,weight:3,from:'Rust-red rock, mostly west of the lake'},
 moosehide:{name:'Moose hide',base:780,weight:3,from:'Hunting moose'},
 bearskin:{name:'Bear skin',base:1100,weight:4,from:'Hunting bears'},
 heartwood:{name:'Living heartwood',base:850,weight:1,from:'Entlings in old woods'},
 resin:{name:'Amber resin',base:630,weight:.25,from:'Entlings in old woods'},
 bark:{name:'Tough bark',base:365,weight:.5,from:'Entlings in old woods'}
}
export const findNames=Object.fromEntries(Object.entries({...finds,...deepFinds}).map(([k,o])=>[k,o.name.toLowerCase()]))
export const findWeights=Object.fromEntries(Object.entries({...finds,...deepFinds}).map(([k,o])=>[k,o.weight]))
// ---- Which rocks ----------------------------------------------------------------
export const seams={
 garnet:{name:'Garnet gneiss',gives:2},
 soapstone:{name:'Soapstone',gives:3},
 nickel:{name:'Nickel ore',gives:2}
}
const {imul,min,max}=Math,rise=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const roll=(n,k)=>{let h=imul(Math.round(n.x*50)+911,0x9e3779b1)^imul(Math.round(n.z*50)-337,0x85ebca6b)^imul(k,0xc2b2ae35);h=imul(h^h>>>15,0x2c1b3c6d);h=imul(h^h>>>12,0x297a2d39);return ((h^h>>>15)>>>0)/4294967296}
// Away from a mapped vein, one good-sized rock in a dozen has something in it. What, depends on where.
export const share=1/12,again=3*lakeDay
export function seamOf(n){
 if(n.seam!==undefined)return n.seam
 if(n.type!=='rock'||n.s<.7)return n.seam=null
 const ore=mineralAt(n.x,n.z,roll(n,3))
 if(ore)return n.seam=ore
 if(roll(n,1)>share)return n.seam=null
 const w=[['nickel',.15+.85*rise((-6000-n.x)/14000)],['garnet',.15+.85*rise((1000-n.z)/7000)],['soapstone',.15+.85*rise((n.z-300)/5000)]]
 let r=roll(n,2)*w.reduce((s,[,v])=>s+v,0);for(const [k,v] of w)if((r-=v)<=0)return n.seam=k
 return n.seam='soapstone'
}
// The rock itself is back in ten minutes, the way they all are. What was in it takes three days.
export const seamAt=(v,n,time)=>{const k=seamOf(n);return k&&!(v.picked?.['r'+n.id]>time)?k:null}
// Brighter mineral bands in the heart of a vein mark pockets that pay
// double. Rolling by rock (never by hit) also works across a restart.
export const richPocket=(n,k)=>!!k&&roll(n,4)<.21&&mineralAt(n.x,n.z,.64)===k
export const yieldOf=(n,k)=>seams[k].gives*(richPocket(n,k)?2:1)
// ---- What the better ones take -----------------------------------------------------
// Fine, and then the best there is. The first cost comes again as well, but less of it.
const fine={
 quilt:['furs','moosehide'],hide:['moosehide','bearskin'],fur:['pelt','bearskin'],mail:['garnet','nsteel'],
 storm:['moosehide','nsteel'],lakeguard:['garnet','nsteel'],stove:['moosehide','nsteel'],
 warden:['pelt','bearskin'],sturgeon:['garnet','nsteel'],ranger:['maple','moosehide'],
 diver:['soapstone','nsteel'],beacon:['garnet','moosehide'],parade:['garnet','nsteel'],
 moose:['moosehide','bearskin'],crease:['maple','moosehide'],dairy:['soapstone','nsteel'],
 targe:[{maple:2},{moosehide:2}],heater:[{maple:2},{nsteel:2}],
 bow:[{maple:2},{maple:3,garnet:1}],steel:[{garnet:2},{nsteel:3}],
 boardingaxe:[{maple:2},{nsteel:2}],spear:[{maple:2},{nsteel:1,garnet:1}],knife:[{garnet:1},{nsteel:1}],maul:[{maple:3},{nsteel:3}]
}
export function betterOf(cost,grade,k,big=false){
 const f=fine[k]?.[grade-1],own=typeof f==='string'?{[f]:big?2:1}:f||{},out={...own}
 for(const m in cost)if(cost[m])out[m]=(out[m]||0)+Math.ceil(cost[m]*(.25+.25*grade))
 return out
}
// ---- And what else they are good for ------------------------------------------------
export const recipes={
 deepcast:['kiln','Cast a full mould','forge',{mouldstone:1,ore:2,wood:1},'bar',8,'Cast eight steel billets at once in a single block of soapstone.'],
 wheel:['bench','Dress a grinding wheel','arms',{wheelstone:1},'edge',1800,'Sharpen a sword or bow for 30 minutes with a garnet grinding wheel.'],
 richsteel:['kiln','Smelt rich nickel','arms',{concentrate:1,bar:1},'nsteel',2,'Makes two nickel steel billets with only one steel billet.'],
 nsteel:['kiln','Nickel steel','arms',{nickel:1,bar:2},'nsteel',2,'Hard, bright and slow to rust. The best armour and blades are made of it.'],
 mould:['kiln','Cast in soapstone','forge',{ore:2,wood:1,soapstone:1},'bar',6,'A soapstone mould loses nothing. Six billets for two iron.'],
 mouldshot:['gunsmith','Ammo from a mould','locks',{ore:1,soapstone:1},'ammo',30,'Thirty rounds from one iron, out of a soapstone mould.'],
 garnetedge:['bench','Grind with garnet','arms',{garnet:1},'edge',900,'Increase bow and sword damage by 20% for 15 minutes.'],
 maplepins:['table','Carve maple pins','join',{maple:1},'peg',8,'Hard maple splits true. Eight pins from one piece.'],
 tanmoose:['tanner','Tan a moose hide','hides',{moosehide:1},'leather',5,'Makes five pieces of leather.'],
 tanbear:['tanner','Tan a bear skin','hides',{bearskin:1},'leather',4,'Makes four pieces of leather.']
}
// Said once, to whoever has just found their first.
export const lessons={
 heartwood:'Bend ship ribs at a crafting table or make an elven bow at a weapons bench.',
 resin:'Mix a thorn ward at a still or bind an elven bow at a weapons bench.',
 bark:'Make a thorn ward at a still or bind ship ribs at a crafting table.',
 mouldstone:'Cast eight billets at a furnace with two iron and one timber.',
 wheelstone:'Use a weapons bench to sharpen your sword and bow for 30 minutes.',
 concentrate:'Smelt with one billet at a furnace for two nickel steel.',
 maple:'Used to improve bows, axes, spears and shields. Also makes eight pins.',
 garnet:'Used to improve steel armour and blades. Also keeps an edge for 15 minutes.',
 soapstone:'Used as a mould. Six billets from two iron or 30 rounds from one iron.',
 nickel:'Smelt it with steel for nickel steel. Masterwork armour and blades need it.',
 moosehide:'Used to improve leather and quilted armour. Also makes five pieces of leather.',
 bearskin:'Used for masterwork leather and fur armour. Also makes four pieces of leather.'
}
