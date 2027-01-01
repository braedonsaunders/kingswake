import {vendorsOf} from '../shared/citizens.js'
import {household} from './wardrobe.js'

// Use the keeper's actual wardrobe roll, even in a visiting merchant's shop.
// The people who supplied the wares can live on another shore.
export function counterPeople(d,c){
 const list=vendorsOf(d),i=list.findIndex(o=>o.keeper===c.keeper)
 return household(d,list[i],d.npc.length+d.paths.length+i+109)
}

// The town's market speaker and the fish counter have different stories.
export function counterTrade(shop,c){
 if(shop.kind==='market')return 'fish'
 if(shop.kind==='general'&&c.role===2)return 'herbs'
 return shop.kind
}
