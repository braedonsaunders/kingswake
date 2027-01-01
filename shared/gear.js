import {armour,isArmour,armourTier} from './armour.js'
import {rounds} from './arms.js'
import {weaponTier} from './weapons.js'
import {owns} from './kit.js'
import {starter,stowable,hasGear} from './equipment.js'
export * from './equipment.js'

export function stow(p,b,k){
 if(!stowable(k)||!hasGear(p,k))return 'You do not have one of those.'
 if(b.rack?.[k])return 'There is one of those in there already.'
 const tier=isArmour(k)?armourTier(p,k):weaponTier(p,k)||1
 const used=p.condition?.[k]
 const entry=[Math.max(tier,p.reservedGear?.[k]||0)]
 if(p.reservedGear)delete p.reservedGear[k]
 if(used!=null)entry.push(used)
 if(!p.gear[k])entry[2]=true
 if(rounds(p,k))entry[3]=rounds(p,k)
 if(k==='spear'&&p.kingSpear){entry[4]=true;delete p.kingSpear}
 if(k==='bow'&&p.elfbow){entry[4]=true;delete p.elfbow}
 if(p.stitches?.[k]){
  entry[5]=p.stitches[k];delete p.stitches[k]
  if(k==='cloak'&&p.wisp)delete p.wisp.tucked
  if(p.cold?.key===k)delete p.cold
  if(p.braced?.key===k)delete p.braced
  if(p.gutter?.key===k)delete p.gutter
 }
 if(p.loaded)delete p.loaded[k]
 ;(b.rack??={})[k]=entry
 delete p.gear[k]
 if(p.issued)delete p.issued[k]
 if(p.condition)delete p.condition[k]
 if(isArmour(k)){const {at}=armour[k];if(p.worn?.[at]===k)p.worn[at]=null}
 const hand=k==='steel'?'sword':k
 if(!owns(p,hand)){
  for(const [i,o]of p.belt.entries())if(o===hand)p.belt[i]=null
  if(p.tool===hand){p.tool='hands';p.guard=p.aim=false}
  if(p.stowed===hand)p.stowed='hands'
 }
 return ''
}
export function draw(p,b,k){
 const have=b.rack?.[k];if(!stowable(k)||!have)return 'Somebody already took that.'
 if(hasGear(p,k)&&!(Object.hasOwn(starter,k)&&!p.gear[k]&&!have[2]))return 'You have one of those already.'
 if(have[5])(p.stitches??={})[k]=have[5]
 if(have[2])(p.issued??={})[k]=1
 else p.gear[k]=have[0]
 if(have[1]!=null)(p.condition??={})[k]=have[1]
 if(k==='spear'&&have[4])p.kingSpear=true
 if(k==='bow'&&have[4])p.elfbow=true
 if(have[3])(p.loaded??={})[k]=have[3]
 delete b.rack[k];if(!Object.keys(b.rack).length)delete b.rack
 return ''
}
