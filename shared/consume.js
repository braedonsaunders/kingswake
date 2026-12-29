import {isMeal,dishes} from './meals.js'
import {isMedicine} from './medicine.js'

// Food that can be eaten without using a recipe. Roasting and cooking
// are worth doing for the greater food value and timed benefits.
export const portions={food:32,berries:12,sugar:9,grain:6,fish:12,meat:10}
const drinks=['tonic','laudanum','sprucebeer','willowtea','cordial','charcoal','nightdrops']
export const consumeLabel=k=>drinks.includes(k)?'Drink':k==='stew'||k==='trailbread'||Object.hasOwn(portions,k)||isMeal(k)?'Eat':k==='dressing'||isMedicine(k)?'Use':''
export const quickFood=p=>['trailbread','stew',...Object.keys(dishes),...Object.keys(portions)].find(k=>p?.goods?.[k]>0)||''
