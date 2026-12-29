// One serving is one item, whether packed, stored or served at the range.
export const ingredients={
 meat:{name:'Game meat',base:65,weight:1,from:'Hunting and traps'},
 hide:{name:'Deer hide',base:155,weight:2,from:'Hunting deer'},
 pelt:{name:'Wolf pelt',base:235,weight:3,from:'Hunting wolves'},
 berries:{name:'Blueberries',base:38,weight:.25,from:'Blueberry patches'}
}
export const benefits={
 mend:['Mending','Heal 1 health every 2 seconds'],
 breath:['Breath','Recover stamina 30% faster'],
 warm:['Warmth','Lose 2 cold per second'],
 carry:['Carrying','Carry 50 more weight before slowing down'],
 fish:['Fishing','Get 0.7 more seconds to hook a fish'],
 mine:['Mining','Get 1 extra iron per seam'],
 log:['Logging','Get 2 extra timber per log'],
 aim:['Steady aim','Halve gun spread']
}
const dish=(name,fill,effect,cost,look,tech='feasts')=>({name,fill,effect,cost,look,tech,seconds:tech==='feasts'?420:tech==='salt'?300:180})
export const dishes={
 roast:dish('Fire-roasted game',35,'mend',{meat:1},'steak','fire'),
 spitfish:dish('Roast fish',32,'breath',{fish:1},'trout','fire'),
 pemmican:dish('Pemmican',58,'carry',{meat:2,berries:1},'cakes','salt'),
 bannock:dish('Bannock',42,'log',{grain:2},'bread','salt'),
 mapletrout:dish('Maple-glazed trout',65,'fish',{fish:2,sugar:1},'trout'),
 venison:dish('Venison stew',72,'warm',{meat:2,grain:1},'soup','salt'),
 tourtiere:dish('Tourtière',85,'mine',{meat:2,grain:2},'pie'),
 peasoup:dish('Yellow pea soup',55,'warm',{food:1,grain:1},'pea','salt'),
 whitefish:dish('Smoked whitefish',50,'aim',{fish:2,wood:1},'smoked','salt'),
 bearstew:dish('Bear stew',90,'carry',{meat:4,berries:1,grain:1},'dark'),
 grunt:dish('Blueberry grunt',55,'mend',{berries:3,grain:1,sugar:1},'grunt'),
 sprucebeer:dish('Spruce beer',28,'breath',{sugar:1,grain:1,wood:1},'mug'),
 oatcakes:dish('Maple oatcakes',65,'log',{grain:2,sugar:1},'cakes'),
 chowder:dish('Lake chowder',76,'mend',{fish:2,grain:1,food:1},'cream')
}
export const supplies={},recipes={
 tanhide:['tanner','Tan a deer hide','hides',{hide:1},'leather',2,'Makes two pieces of leather.'],
 tanpelt:['tanner','Tan a wolf pelt','hides',{pelt:1},'leather',3,'Makes three pieces of leather.']
}
for(const [key,d] of Object.entries(dishes)){
 const fire=d.tech==='fire',station=fire?'Roast at a fire.':'Cook at a copper range.'
 const desc='Restore '+d.fill+' food. '+benefits[d.effect][1]+' for '+d.seconds/60+' minutes. Two different benefits at once.'
 supplies[key]={name:d.name,desc,station,skill:'Cookery',icon:'food',batch:1,cost:d.cost}
 if(!fire)recipes['cook'+key]=['pot',d.name,d.tech,d.cost,key,1,desc]
}
const items={...ingredients,...dishes}
export const mealNames=Object.fromEntries(Object.entries(items).map(([k,d])=>[k,d.name.toLowerCase()]))
export const mealWeights=Object.fromEntries(Object.entries(items).map(([k,d])=>[k,d.weight??.5]))
export const isMeal=k=>Object.hasOwn(dishes,k)
export const benefit=(p,effect)=>!!p.dishes?.some(d=>d.left>0&&dishes[d.k]?.effect===effect)
// Best dish first: highest food restore, then longest effect, then richer recipe.
const sumCost=c=>Object.values(c).reduce((a,b)=>a+b,0)
export const dishOrder=Object.keys(dishes).sort((a,b)=>dishes[b].fill-dishes[a].fill||dishes[b].seconds-dishes[a].seconds||sumCost(dishes[b].cost)-sumCost(dishes[a].cost))
export const canMake=(stock,k)=>!!stock&&Object.hasOwn(dishes,k)&&Object.entries(dishes[k].cost).every(([g,n])=>(stock[g]||0)>=n)
export const cookable=stock=>dishOrder.filter(k=>canMake(stock,k))
export const bestDish=stock=>cookable(stock)[0]||null
export const roastTime=4
export const browned=t=>t>=2.2&&t<=3.15
