import {loadPenalty} from './armour.js'
import {awake} from './greatBeasts.js'

// What grows by the lake that is good for something, and what a kettle, a still
// or two clean hands can make of it. Yarrow, willow and juniper were in every
// northern medicine bag. The doses here belong to the game, not to a doctor.
export const herbs={
 yarrow:{name:'Yarrow',base:34,weight:.1,from:'Meadows and open woods, spring to autumn'},
 willow:{name:'Willow bark',base:32,weight:.2,from:'Bushes beside water'},
 juniper:{name:'Juniper berries',base:36,weight:.1,from:'Rock and sand'},
 hemlock:{name:'Water hemlock',base:52,weight:.1,from:'Marshes, spring to autumn. Deadly poison'},
 gum:{name:'Spruce gum',base:48,weight:.1,from:'Splitting spruce and fir'}
}
// guard: what it holds off, and for how many seconds. The clock stops while
// somebody is away, the same as it does for a good meal.
const make=(name,desc,cost,batch,o)=>({name,desc,cost,batch,weight:.3,...o})
export const medicines={
 thornward:make('Thorn ward','Rub on the resin. Ordinary beasts leave you alone for two minutes.',{resin:1,bark:1,gum:1},2,{station:'still',tech:'herb',guard:['beasts',120]}),
 poultice:make('Yarrow poultice','Stops bleeding at once and heals 60 health over 20 seconds.',{yarrow:2,cloth:1},2,{stops:['bleeding'],heal:60,rate:3}),
 salve:make('Spruce gum salve','You cannot bleed for 5 minutes. Stops a cut that is bleeding now.',{gum:2,food:1},2,{stops:['bleeding'],guard:['bleeding',300]}),
 willowtea:make('Willow bark tea','Take 15% less damage for 4 minutes.',{willow:3},2,{station:'pot',tech:'salt',guard:['pain',240]}),
 grease:make('Bear grease','Swim without getting cold for 6 minutes.',{meat:3},2,{station:'pot',tech:'salt',guard:['wet',360]}),
 charcoal:make('Charcoal draught','Clears poison at once and keeps it off for 3 minutes.',{wood:2,spirit:1},3,{station:'still',tech:'herb',stops:['poison'],guard:['poison',180]}),
 cordial:make('Juniper cordial','Warms you at once. You get cold at half speed for 8 minutes.',{juniper:3,sugar:1,spirit:1},2,{station:'still',tech:'tonic',stops:['cold'],guard:['cold',480]}),
 nightdrops:make('Night drops','See much better in the dark for 5 minutes.',{berries:3,spirit:1},2,{station:'still',tech:'tonic',guard:['night',300]}),
 tonic:make('Restorative tonic','Restores 60 stamina and speeds recovery for two minutes.',{berries:3,sugar:1,spirit:1},2,{station:'still',tech:'tonic',guard:['energy',120]}),
 laudanum:make('Laudanum','Heals 80 in eight seconds but blurs sight and slows walking for 45 seconds.',{spirit:2,willow:3},1,{station:'still',tech:'tonic',guard:['drowsy',45],heal:80,rate:10}),
 surgeon:make('Surgeon’s kit','Stops bleeding and poison and heals you completely in 8 seconds.',{bar:1,cloth:2,spirit:2,yarrow:3},1,{station:'table',tech:'tonic',weight:1.5,stops:['bleeding','poison'],heal:100,rate:12})
}
export const isMedicine=k=>Object.hasOwn(medicines,k)
// What each guard is called on the screen while it lasts, and whose picture it wears.
export const guardNames=Object.fromEntries(Object.entries(medicines).filter(([,m])=>m.guard).map(([k,m])=>[m.guard[0],[{beasts:'Thorn ward',energy:'Energised',drowsy:'Drowsy',pain:'Less pain',wet:'Greased',poison:'No poison',cold:'Warmed',night:'Night sight',bleeding:'Sealed'}[m.guard[0]],k]]))
export const guarded=(p,k)=>p?.guards?.[k]>0
export const walkingFactor=(p,now)=>p.travel?.bound>now?0:p.travel?.cord>now?.38:awake(p,'stoneskin',now)?.49:(1-.12*loadPenalty(p))*(guarded(p,'drowsy')?.58:1)*(1-.16*Math.max(0,((p.chill||0)-38)/62))
export const supplies={},recipes={}
for(const [k,{name,desc,cost,batch,station,tech}] of Object.entries(medicines)){
 supplies[k]={name,desc,cost,batch,skill:'Medicine',icon:'hp',...(station&&{station:{pot:'Make it at a copper range.',still:'Make it at an apothecary still.',table:'Make it at a crafting table.'}[station]})}
 if(station)recipes['mix'+k]=[station,name,tech,cost,k,batch,desc]
}
const all={...herbs,...medicines}
export const medicineNames=Object.fromEntries(Object.entries(all).map(([k,o])=>[k,o.name.toLowerCase()]))
export const medicineWeights=Object.fromEntries(Object.entries(all).map(([k,o])=>[k,o.weight]))
