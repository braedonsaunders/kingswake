// Where the rest of the crew is, in lake metres. Somebody at the homestead is
// not on the lake at all.
export const whereabouts=o=>o.travel?{x:o.travel.x,y:o.travel.y,z:o.travel.z,foot:true}
 :o.ship&&(o.ship.active||o.atYard)?{x:o.ship.x,y:0,z:o.ship.z,ship:true,yard:!o.ship.active}:null
// Who has the wheel of a ship: whoever it was handed to, for as long as they
// are aboard, and otherwise the one who owns her.
export const aboard=o=>!o.travel&&!o.flight&&!!(o.ship?.active||o.atYard)
export const shipmates=(g,s=g.p.ship)=>(g.players||[]).filter(o=>o.id!==g.p.id&&o.ship?.id===s.id)
export function helmOf(players,s){const q=s.wheel&&(players||[]).find(o=>o.id===s.wheel);return q&&q.ship?.id===s.id&&aboard(q)?q.id:s.id}
export const mates=g=>(g.players||[]).filter(o=>o.id!==g.p.id)
export const apart=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'
