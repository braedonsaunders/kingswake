import {ladderSide} from './cabins.js'
import {gangway,canBoard} from './gangway.js'
import {specs,range} from './navy.js'
import {toShip} from './galleyDeck.js'
import {ours} from './clans.js'
// A clan friend's ship is climbed like one's own: out of the water, from a
// skiff, off the beach she is anchored by or up the plank at a pier. Both sides
// ask this, and the answer says which it was.
export function wayUp(chart,v,s,q){
 if(!s||s.hp<=0||s.lost||s.board||s.pilotage||s.eta||!q||q.deck||q.aboard||q.gang||q.rung||q.cave)return ''
 if(s.active){
  if(q.swim)return !(q.depth>1.2)&&ladderSide(s,q)?'climb':''
  if(q.row){const {L,B}=specs(s),o=toShip(s,q.x,q.z);return Math.abs(s.speed||0)<3&&Math.abs(o.x)<B/2+3.2&&Math.abs(o.z)<L/2+1?'climb':''}
  return s.anchor&&q.y<.9&&range(q,s)<75?'row':''
 }
 const g=gangway(chart,v,s)
 if(!g||!canBoard(g,q,s))return ''
 if(q.swim||q.row)return 'climb'
 return g.foot?range(q,g.foot)<3?'plank':'':'row'
}
export const friendly=(o,p)=>!!o&&o!==p&&o.id!==p.id&&!o.mate&&ours(o.id,p)&&o.ship?.id!==p.ship?.id

// Where the rest of the crew is, in lake metres.
export const whereabouts=o=>o.air||(o.travel?{x:o.travel.x,y:o.travel.y,z:o.travel.z,foot:true}
 :o.ship&&(o.ship.active||o.atYard)?{x:o.ship.x,y:0,z:o.ship.z,ship:true,yard:!o.ship.active}:null)
// Compare the two positions from one snapshot. The view can be many
// metres behind the stern, even farther away when somebody zooms out.
export function crewDistance(a,b){
 const p=whereabouts(a),q=whereabouts(b)
 if(p&&q)return Math.hypot(p.x-q.x,p.z-q.z,a.air||b.air||a.travel?.ride||b.travel?.ride?(p.y??0)-(q.y??0):0)
}
// Who has the wheel of a ship: whoever it was handed to, for as long as they
// are aboard, and otherwise the one who owns her.
export const aboard=o=>!o.travel&&!o.flight&&!!(o.ship?.active||o.atYard)
// A flyer keeps a place on the ship but cannot answer a handover.
export const canTakeHelm=o=>aboard(o)&&!o.soar
export const shipmates=(g,s=g.p.ship)=>(g.players||[]).filter(o=>o.id!==g.p.id&&o.ship?.id===s.id)
export function helmOf(players,s){if(s.wheel===-1)return null;const q=s.wheel&&(players||[]).find(o=>o.id===s.wheel);return q&&q.ship?.id===s.id&&aboard(q)?q.id:s.id}
export const mates=g=>(g.players||[]).filter(o=>o.id!==g.p.id)
export const apart=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'
