// Numeric sRGB for the shared surface. The key is also the cargo id.
// Keep this leaf table usable by the yard, the forge and the spell book.
export const BEST=15
export const tiers=[null]
function row(region,wood,metal,cloth,w,m,c,roughness){
 const n=tiers.length
 const part=(kind,name,colour,r)=>({key:kind+n,name,colour,roughness:r,pattern:n,region})
 tiers.push({region,wood:part('wood',wood,w,.5+roughness*.4),metal:part('metal',metal,m,roughness),cloth:part('cloth',cloth,c,.71+roughness*.3)})
}
row('West Arm','White pine','Flint','Cattail and hemp weave',0xe6c994,0x494643,0x927959,.78)
row('West Arm','Spruce','Bone and antler','Rabbit and squirrel pelt',0xb99257,0xdac69d,0xa3a199,.65)
row('West Arm','Red pine','Iron','Muskrat and beaver pelt',0xb96440,0x414043,0x65402a,.53)
row('West Bay','Cedar','Nickel','Fox and raccoon pelt',0xbd7862,0xb5afa2,0xd36131,.43)
row('West Bay','Aspen','Bronze','Woven linen',0xebdcaf,0x936c42,0xb1a991,.39)
row('Vesk marshes','White birch','Vesk resin','Vesk marsh-weave',0xddd6c6,0x50392b,0x4c593e,.32)
row('Krell cliffs','Sugar maple','Krell tin','Krell pinion-down',0xd59b4b,0xa8a8a4,0x6289ae,.36)
row('Main lake','Red maple','Steel','Deer and elk hide',0xa24627,0x84929e,0x745339,.29)
row('Gral shoals','White oak','Gral scale','Gral silt-skin',0xb9a581,0x203937,0x1d606c,.32)
row('Ash Isle','Red oak','Orcish iron','Wolf and bear pelt',0x613e2c,0x292726,0x433841,.57)
row('Crown Shore','Black ash','Highborne steel','Highborne velvet',0x574231,0xa5afba,0x343988,.25)
row('Valnairia','Black walnut','Elvish silver-steel','Elvish forest-silk',0x46271f,0xc2cfd4,0x255545,.19)
row('Stone Keel','Ironwood','Dwarven alloy','Dwarven hearth-weave',0x493934,0x796251,0x713d33,.28)
row('Drowned Reach','Drowned heartwood','Obsidian','Barrow-shroud silk',0x191c21,0x17151e,0x74558f,.16)
row('Far south-east','Runed heartwood','Relic alloy','Relic bloodline-weave',0x342720,0xc3bcaa,0x552130,.21)

export const tierOf=(p,key)=>Math.max(1,Math.min(BEST,p?.gear?.[key==='sword'&&p.gear.steel?'steel':key]|0))
export const powerAt=n=>1+.075*(n-1)
// Cloak power is an additive bonus (0.05 = five percent).
export function cloakPower(p){
 const will=p?.worn?.cloak==='cloak'&&p.gear?.cloak?8+2*tierOf(p,'cloak'):0
 return {will,power:will/200}
}
export function focusPower(p){
 const kind=p?.tool
 if((kind!=='staff'&&kind!=='wand')||!p.gear?.[kind])return {kind:'hand',tier:0,power:1,thrift:1}
 const tier=tierOf(p,kind),staff=kind==='staff'
 return {kind,tier,power:(staff?1.32:1.16)*powerAt(tier),thrift:(staff?.76:.89)-.012*(tier-1)}
}

// A crew can skip straight to the material they brought home.
// Each hunt, dive or salvage trip brings back the three parts together.
export const trails=[null,'Fell white pine, knap flint and weave rushes','Split spruce and hunt hares','Dive for the pilot’s chest','Dive for the shipwright’s chest','Dive for the chandler’s seal','Hunt the Reed-Hold snapper','Hunt in the rushes by Sturgeon’s Gate','Recover a main lake wreck','Hunt Old Iron-Jaw','Salvage off Ash Isle','Recover a Crown Shore wreck','Hunt Old Sedge-Maw','Defeat the Quarry-Warden','Hunt the Drowned Warden','Hunt the Frost-Barrow King']
export const markets={west:[1,2,3],drift:[3,4],bell:[4,5],cairn:[4,5],oak:[5,6],thorn:[5,6],veil:[6],elm:[6,7,8],saint:[7,8],rook:[8,9],ash:[9,10],kiln:[10],salt:[11],pine:[12],lamp:[13],tarn:[9],white:[14],crown:[13,14,15],powder:[9,10]}
export const localTier=id=>markets[id]?.at(-1)||1
export function regionTier(x,z){
 if(x>32000&&z>2500)return 15
 if(x>22000&&x<27000&&z<0)return 14
 if(x>26000&&z>8000)return 12
 if(x>20000)return 11
 if(x< -18000&&x> -23000&&z< -6500)return 13
 if(x< -32000)return z<0?4:3
 // The Reed-Hold marsh runs west along the north side of West Bay.
 if(x> -30000&&z>=0&&z<1300&&x< -24500)return 6
 if(x< -24500)return 5
 if(x< -15000)return 6
 if(x< -9000)return 7
 if(z< -8000)return x< -5000?7:11
 if(x> -2200&&x<6000&&z>0)return 10
 return x>12000?9:8
}
export const bundle=(tier,n=3)=>({['wood'+tier]:n,['metal'+tier]:n,['cloth'+tier]:n})
export const tierLabels=tiers.map((_,n)=>n?'Tier '+n:'')
export const enemyPower=(tier=1)=>1+.025*(tier-1)
