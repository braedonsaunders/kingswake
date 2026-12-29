import {melee,isThrown} from './weapons.js'
// A charge is one round in the pack. Damage and timing are in game units.
export const guns={
 pistol:{name:'Flintlock pistol',range:25,damage:57,spread:.055,reload:2.8,pellets:1,sound:'pistol-fire',desc:'A quick sidearm. Fire once, then draw your sword.'},
 musket:{name:'Infantry musket',range:46,damage:84,spread:.041,reload:4.6,pellets:1,sound:'musket-fire',desc:'A hard opening shot. Fit a bayonet for close quarters.'},
 scatter:{name:'Blunderbuss',range:14,damage:15,spread:.18,reload:4.1,pellets:7,sound:'scatter-fire',desc:'Seven pellets from one charge. Best up close.'},
 rifle:{name:'Hunting rifle',range:78,damage:96,spread:.012,reload:5.8,pellets:1,sound:'rifle-fire',desc:'A long sight and a narrow spread. The slowest to reload.'}
}
export const isGun=k=>typeof k==='string'&&Object.hasOwn(guns,k)
export const gunGoods={powder:'Powder',shot:'Shot',gunparts:'Gun parts'}
export const armedTool=k=>melee(k)||isThrown(k)||k==='bow'||isGun(k)
export const bayonet=p=>p.tool==='musket'&&p.gear?.bayonet
export const loadStages=[[0,'paper-charge','Opening charge'],[.2,'powder-pour','Loading'],[.51,'rod-seat','Seating shot'],[.86,'lock-cock','Cocking']]
