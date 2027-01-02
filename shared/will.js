import {maxWill} from './growth.js'
import {cloakPower} from './ladder.js'
// Spells and the old blood draw on the same reserve. A hunter can use an
// earned gift before the Cut wakes their hand. Spells require awake.
export function will(p){
 const max=maxWill(p)+cloakPower(p).will
 return {now:Math.min(max,Math.max(0,p.will??max)),max,awake:!!p.awakened}
}
export function spend(p,n){
 if(!Number.isFinite(n)||n<=0)return false
 const {now,awake}=will(p)
 if(!awake&&!p.gifts?.[p.blood]||n>now)return false
 p.will=now-n
 return true
}
