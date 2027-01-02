import {perk} from './growth.js'
export const digSkill=p=>perk(p,'deepPick')?80:perk(p,'ironWedge')?20:0
import {starter} from './equipment.js'
import {guns,loadText} from './arms.js'
import {suppliesAt} from './stores.js'
import {tools,names,built,afford} from './rules.js'
import {supplies as meals} from './meals.js'
import {supplies as armoury,arms,thrown} from './weapons.js'
import {supplies as medicines} from './medicine.js'

export const supplies={
 dressing:{name:'Linen dressing',skill:'Field medicine',icon:'hp',cost:{food:1,wood:1},batch:2,desc:'Wrap a wound. Restores 35 health on the spot.'},
 trailbread:{name:'Trail bread',skill:'Cookery',icon:'food',cost:{food:1},batch:1,desc:'A loaf for the road. Restores 32 health over 5 seconds and 46 hunger.'},
 stew:{name:'Hunter’s stew',skill:'Cookery',icon:'food',cost:{food:3},batch:2,desc:'Eat a hot meal. Restore 65 hunger. For two minutes you heal faster and get your breath back sooner in a fight.'},
 wedge:{name:'Splitting wedge',skill:'Stonecraft',icon:'ore',cost:{ore:1,wood:1},batch:3,desc:'Drive a wedge into the next ironstone seam. The next three pick strokes break twice as much rock.'},
 oil:{name:'Beacon oil',skill:'Glasswork',icon:'lantern',cost:{wood:2,food:1},batch:2,desc:'Pour into the lantern. Extend its throw for three minutes.'},
 ...meals,...medicines,...armoury
}
export const toolUse={
 ...Object.fromEntries(Object.entries({...arms,...thrown}).map(([k,o])=>[k,o.use])),
 ...Object.fromEntries(Object.entries(guns).map(([k,g])=>[k,['Fighting',g.desc+' '+(g.holds>1?'Holds '+g.holds+' rounds. ':'')+g.range+' m range, '+loadText(k)+'. Uses Ammo.']])),
 axe:['Logging','Set the fall with your final stroke. Wait for the trunk to settle, then split it for timber.'],
 pick:['Mining','Chip into bare rock. Outcrops give stone and iron. Wedges speed the work. For a passage you can walk through, use the spade’s Tunnel shape.'],
 shovel:['Mining','Dig earth or cut a tunnel through rock. Press R for shapes. Face a slope and advance as you cut. Right click in Dig to fill. Level follows your feet or a height you set.'],
 sword:['Fighting','Chain three cuts. Time your guard to parry. Dodge with V, then counter before your foe recovers.'],
 hammer:['Building','Stand within reach of a plan and drive each piece into place. Your crew can finish the rest.'],
 bow:['Fighting','Hold guard to take aim, then fire. Allow for drop over long distances.'],
 drill:['Mining','Bore a passage through rock. Advance after each cut.'],
 lantern:['Exploration','Carry a flame into darkness. Beacon oil gives a wider pool of light.'],
 grain:['Livestock','Hold grain near a pen to call the animals over to the fence.']
}
// A few tools everybody has. The rest are made or bought, and some are used up.
export const owns=(p,k)=>!!(tools.includes(k)&&(Object.hasOwn(thrown,k)||k==='grain'?p.goods?.[k]>0:Object.hasOwn(starter,k)&&(!p.issued||p.issued[k])||k==='sword'&&p.gear.steel||p.gear[k])||Object.hasOwn(supplies,k)&&p.goods?.[k]>0)
export const title=(p,k)=>k==='hands'?'Empty hands':k==='spear'&&p.kingSpear?'The King’s old spear':k==='bow'&&p.elfbow?'Elven bow':k==='sword'&&p.gear.steel?'Refitted cutlass':k==='axe'&&p.gear.axe?'Hardwood axe':names[k]||supplies[k]?.name
// Empty hands are a stance. They never consume a slot or count as equipment.
export function holdTool(p,k){
 if(k==='hands'){
  if(tools.includes(p.tool))p.stowed=p.tool
 }else if(!tools.includes(k)||!owns(p,k))return false
 if(p.tool!==k){p.guard=false;p.aim=false}
 p.tool=k
 return true
}
export function cargo(p){
 return [...tools.filter(k=>owns(p,k)),...Object.keys(supplies).filter(k=>owns(p,k))]
}
export function initKit(p){
 p.issued=Object.fromEntries(Object.keys(starter).map(k=>[k,1]))
 p.worn={}
 p.belt=['axe','pick','shovel',null,'hammer',null,null,'lantern']
}
export function newItem(p,k){
 if(!owns(p,k)||p.belt.includes(k))return
 const free=p.belt.indexOf(null)
 if(free===-1)return
 const index=tools.indexOf(k)
 p.belt[index!==-1&&p.belt[index]===null?index:free]=k
}
export function bindSlot(p,k,index){
 if(!Number.isInteger(index)||index<0||index>=8||k!==null&&(typeof k!=='string'||!owns(p,k)))return false
 const from=p.belt.indexOf(k)
 if(k&&from!==-1)p.belt[from]=p.belt[index]
 p.belt[index]=k
 return true
}
export function needs(w,p,k){
 if(supplies[k]?.station)return supplies[k].station
 if(k==='wedge'&&!perk(p,'ironWedge'))return 'Requires Gathering 10'
 if(k==='oil'&&!built(w,'cottage'))return 'Requires a hearth hall'
 if(!afford(suppliesAt(w,p),supplies[k].cost))return 'Not enough materials'
 return ''
}
