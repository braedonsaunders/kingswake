// Most tests are about people who have a ship. This is a lake where everybody
// new steps onto the pier at Still Water with Daybreak bought and paid for.
// The beginning itself, at Shanty Bay with a canoe, is in start.test.js.
import {World as Lake} from '../server/world.js'
import {ownId} from '../shared/skiffs.js'
import {emptyJobs,storyStart} from '../shared/jobs.js'
function sailor(world,p){
 p.gear.sword=1;p.angling.rod=true;p.belt[3]='sword'
 delete p.shipless;delete p.gear.skiff;delete world.w.province.skiffs?.[ownId(p)]
 p.jobs=emptyJobs();if(storyStart())p.jobs.done[storyStart().id]=1;p.ship.total=1;p.travel=null;p.atYard=false
 world.action(p,{type:'expedition',op:'land',port:'west'})
 return p
}
export class World extends Lake{
 constructor(...args){super(...args);this.w.shanty.phase='after'}
 add(key,name){const fresh=!Object.hasOwn(this.people,key),p=super.add(key,name);return fresh?sailor(this,p):p}
}
