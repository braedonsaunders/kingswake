import {isMeal,dishes} from './meals.js'
import {isMedicine,medicines} from './medicine.js'

// Food that can be eaten without using a recipe. Roasting and cooking
// are worth doing for the greater food value and timed benefits.
export const portions={food:32,berries:12,sugar:9,grain:6,fish:12,meat:10}
const drinks=['tonic','laudanum','sprucebeer','willowtea','cordial','charcoal','nightdrops']
export const consumeLabel=k=>drinks.includes(k)?'Drink':k==='stew'||k==='trailbread'||Object.hasOwn(portions,k)||isMeal(k)?'Eat':k==='dressing'||isMedicine(k)?'Use':''
export const quickFood=p=>['trailbread','stew',...Object.keys(dishes),...Object.keys(portions)].find(k=>p?.goods?.[k]>0)||''
export function consumeEffects(k){
 if(k==='dressing')return 'Health +35 · Hunger +0.'
 if(k==='trailbread')return 'Health +32 over 5 s · Hunger +46.'
 if(k==='stew')return 'Health +0 · Hunger +65.'
 if(Object.hasOwn(portions,k))return `Health +0 · Hunger +${portions[k]}.`
 if(isMeal(k)){
  const d=dishes[k],hp=d.effect==='mend'?`+1/2 s (${d.seconds/60} min)`:'+0'
  return `Health ${hp} · Hunger +${d.fill}.`
 }
 if(isMedicine(k)){
  const m=medicines[k],hp=m.heal?`+${m.heal} over ${Math.round(m.heal/m.rate)} s`:'+0'
  return `Health ${hp} · Hunger +0.`
 }
 return ''
}
