import {tiers,regionTier} from './ladder.js'
export const stock=Object.fromEntries(tiers.slice(1).flatMap(({wood,metal,cloth},i)=>[wood,metal,cloth].map(a=>[a.key,{...a,base:180+i*100,weight:.5,from:a.region}])))
const treeTier={'Eastern white pine':1,'Old white pine':1,'Black spruce':2,'Red pine':3,'White cedar':4,'Trembling aspen':5,'Paper birch':6,'Sugar maple':7,'Red maple':8,'Red oak':10,'Black ash':11,'Drowned snag':14}
export function timberParts(n){
 const t=treeTier[n.name]
 return t&&t<=regionTier(n.x,n.z)+1?{['wood'+t]:3}:{}
}
export function stoneParts(n,seam){
 const t=regionTier(n.x,n.z)
 const ore=seam==='nickel'?4:seam==='garnet'?t===15?15:t===13?13:5:seam==='soapstone'?8:t>=8?8:3
 return {metal1:2,['metal'+ore]:3}
}
const hides={hare:2,squirrel:2,beaver:3,muskrat:3,fox:4,raccoon:4,deer:8,elk:8,moose:8,bear:10,wolf:10}
export function huntParts(e){
 const t=hides[e.kind]
 if(t&&t<=regionTier(e.x,e.z)+1)return {['cloth'+t]:3,metal2:2}
 return {}
}
import {mineralAt,deepFinds} from './resources.js'
import {lakeDay} from './season.js'
// Other useful finds still go into tools, ship parts and medicines.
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
 goldOre:{name:'Gold ore',base:12,weight:4,from:'Gold threads in pale quartz'},
 silverOre:{name:'Silver ore',base:2,weight:3,from:'Silver leaves in split grey stone'},
 bark:{name:'Tough bark',base:365,weight:.5,from:'Entlings in old woods'},
 krakenink:{name:'Kraken ink',base:520,weight:.5,from:'The Deep-Maw Kraken, off Iron Island'}
}
export const findNames=Object.fromEntries(Object.entries({...finds,...deepFinds,...stock}).map(([k,o])=>[k,o.name.toLowerCase()]))
export const findWeights=Object.fromEntries(Object.entries({...finds,...deepFinds,...stock}).map(([k,o])=>[k,o.weight]))
// ---- Which rocks ----------------------------------------------------------------
export const seams={
 garnet:{name:'Garnet gneiss',gives:2},
 soapstone:{name:'Soapstone',gives:3},
 nickel:{name:'Nickel ore',gives:2},
 goldOre:{name:'Gold in quartz',gives:1,rest:30*lakeDay},
 silverOre:{name:'Native silver',gives:1,rest:30*lakeDay}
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
export const seamRest=k=>seams[k]?.rest??again
export const seamAt=(v,n,time)=>{const k=seamOf(n);return k&&!(v.picked?.['r'+n.id]>time)?k:null}
// Brighter mineral bands in the heart of a vein mark pockets that pay
// double. Rolling by rock (never by hit) also works across a restart.
export const richPocket=(n,k)=>!!k&&roll(n,4)<.21&&mineralAt(n.x,n.z,.64)===k
export const yieldOf=(n,k)=>seams[k].gives*(richPocket(n,k)?2:1)
// ---- And what else they are good for ------------------------------------------------
export const recipes={
 pourGold:['kiln','Pour a gold bar','forge',{goldOre:3,wood:2},'goldBar',1,'Skim the quartz and pour the gold into a mould.'],
 pourSilver:['kiln','Pour a silver bar','forge',{silverOre:2,wood:1},'silverBar',1,'Melt down the silver leaves and cast one bar.'],
 temper:['kiln','Temper steel','forge',{nsteel:1},'metal8',2,'Work one nickel steel billet into two tier 8 edges.'],
 deepcast:['kiln','Cast a full mould','forge',{mouldstone:1,ore:2,wood:1},'bar',8,'Cast eight steel billets at once in a single block of soapstone.'],
 wheel:['bench','Dress a grinding wheel','arms',{wheelstone:1},'edge',1800,'Sharpen a sword or bow for 30 minutes with a garnet grinding wheel.'],
 richsteel:['kiln','Smelt rich nickel','arms',{concentrate:1,bar:1},'nsteel',2,'Makes two nickel steel billets with only one steel billet.'],
 nsteel:['kiln','Nickel steel','arms',{nickel:1,bar:2},'nsteel',2,'Hard, bright and slow to rust. Used in the shipyard.'],
 mould:['kiln','Cast in soapstone','forge',{ore:2,wood:1,soapstone:1},'bar',6,'A soapstone mould loses nothing. Six billets for two iron.'],
 mouldshot:['gunsmith','Ammo from a mould','locks',{ore:1,soapstone:1},'ammo',30,'Thirty rounds from one iron, out of a soapstone mould.'],
 garnetedge:['bench','Grind with garnet','arms',{garnet:1},'edge',900,'Increase bow and sword damage by 20% for 15 minutes.'],
 maplepins:['table','Carve maple pins','join',{maple:1},'peg',8,'Hard maple splits true. Eight pins from one piece.'],
 tanmoose:['tanner','Tan a moose hide','hides',{moosehide:1},'leather',5,'Makes five pieces of leather.'],
 tanbear:['tanner','Tan a bear skin','hides',{bearskin:1},'leather',4,'Makes four pieces of leather.'],
 inkseal:['tanner','Seal leather with ink','hides',{krakenink:1,wood:1},'leather',6,'Kraken ink seals a hide against the wet. Six pieces of leather.']
}
// Said once, to whoever has just found their first.
export const lessons={
 goldOre:'Keep the yellow threads. Three loads smelt into a gold bar at the bellows furnace.',
 silverOre:'Two loads make one silver bar. Bring timber for the bellows furnace.',
 heartwood:'Bend ship ribs at a crafting table or make an elven bow at a weapons bench.',
 resin:'Mix a thorn ward at a still or bind an elven bow at a weapons bench.',
 bark:'Make a thorn ward at a still or bind ship ribs at a crafting table.',
 mouldstone:'Cast eight billets at a furnace with two iron and one timber.',
 wheelstone:'Use a weapons bench to sharpen your sword and bow for 30 minutes.',
 concentrate:'Smelt with one billet at a furnace for two nickel steel.',
 maple:'Makes eight pins.',
 garnet:'Keeps an edge for 15 minutes.',
 soapstone:'Used as a mould. Six billets from two iron or 30 rounds from one iron.',
 nickel:'Smelt it with steel for nickel steel. Trade it at the quay.',
 moosehide:'Makes five pieces of leather.',
 bearskin:'Makes four pieces of leather.',
 krakenink:'Seals six pieces of leather at a tannery. Traders pay well for it.'
}
