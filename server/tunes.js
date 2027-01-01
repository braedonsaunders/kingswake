import {crowns} from '../shared/purse.js'
import {give as credit} from './goods.js'
import {townAt} from '../shared/lakeside.js'
import {tunes} from '../shared/keeps.js'

// An old lute, played wherever its owner likes. Where they are and what they
// play goes out with everything else, so whoever is near hears the same tune.
export function tuneAction(world,p){
 const {w}=world,q=p.travel
 if(!q||p.hp<=0||q.swim||!p.keeps.includes('lute'))return
 if(world.cool.get('tune'+p.id)>w.time)return
 world.cool.set('tune'+p.id,w.time+.6)
 if(p.tuneEnd>w.time){p.tuneEnd=0;return}
 const n=p.tuneN=((p.tuneN??-1)+1)%tunes.length
 p.tune=tunes[n].id;p.tuneEnd=w.time+tunes[n].t;p.tuneFrom=w.time
 world.emit({type:'tune',id:p.id,n})
}
export function tickTunes(world){
 const {w}=world
 if(Math.floor(w.time)===Math.floor(w.time-.1))return
 for(const p of world.active.values()){
  if(!p.tune||p.tuneEnd>w.time)continue
  const q=p.travel,whole=p.tuneEnd>0
  p.tune=null
  // A tune played to the end in a street is worth something. Not much.
  if(!whole||!q||!townAt(world.atlas,q.x,q.z)||world.cool.get('hat'+p.id)>w.time)continue
  world.cool.set('hat'+p.id,w.time+240)
  const n=3+p.id%3
  credit(p,{gold:n});p.food=Math.min(100,p.food+10)
  world.msg('Somebody puts '+crowns(n)+' down by your foot, and half a pie','coin',p.id)
 }
}
