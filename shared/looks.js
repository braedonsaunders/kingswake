// Who a player is to look at. Every body is one of the people of the lake, with
// clothes, hair and skin of their own choosing.
export const bodies=[['rover','Rover'],['deckhand','Deckhand'],['sailor','Old hand'],['captain','Skipper'],['docker','Docker'],['maid','Weaver'],['archer','Hunter'],['goodwife','Baker'],['smith','Smith'],['merchant','Factor'],['clerk','Clerk'],['raider','Rogue']]
const known=new Set(bodies.map(b=>b[0])),dye=v=>Number.isInteger(v)&&v>=0&&v<=0xffffff?v:null
export const parts=['top','bottom','second','hair']
export function tidyLook(a){
 if(!known.has(a?.as))return null
 const o={as:a.as};for(const k of parts){const v=dye(a[k]);if(v!==null)o[k]=v}
 if(Number.isInteger(a.skin)&&a.skin>0&&a.skin<6)o.skin=a.skin
 return o
}
// Whoever has not looked in a mirror yet still looks like somebody, and not
// like their friend. The one who began the lake is the rover.
export function lookOf(p,first=true){
 if(p.look)return p.look
 return first?{as:'rover'}:{as:bodies[1+(p.id*5+1)%(bodies.length-1)][0],deal:p.id}
}
export const lookKey=l=>JSON.stringify(l)
