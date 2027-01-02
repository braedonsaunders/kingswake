// A man of the watch as he is dressed, alive on his beat or lying where he fell.
import * as T from 'three'
import {uniform} from './watchPath.js'
import {uniformOf} from '../shared/armourRack.js'
import {makes} from '../shared/armour.js'
import {watches} from '../shared/justice.js'
import {dressArmour} from './armourFit.js'
import {makePerson} from './people.js'
import {dyed} from './figures.js'

// The garrison wears its own red over everything, whichever town called it out.
const garrison={soldier:1,captain:1,marksman:1}
export function guardFigure(e){
 const coat=garrison[e.as]?0x7a2a22:new T.Color(watches[e.port].colour).offsetHSL(0,-.22,-.08).getHex()
 const {kind,look,height}=uniform(e.id,coat)
 const a=makePerson('vanguard',kind)
 a.group.scale.setScalar(height)
 a.group.children[0].material=dyed(kind,look)
 // The officer on the first beat wears the local outfitter's best work.
 const suit=Object.entries(makes).find(([,m])=>m.port===e.port)?.[0]
 if(e.as==='captain'||e.as==='sergeant')dressArmour(a,uniformOf(e.as==='captain'?'storm':'lakeguard',3))
 else if(suit&&Math.abs(e.id)%100===1)dressArmour(a,uniformOf(suit,3))
 return a
}
