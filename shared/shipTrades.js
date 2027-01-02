import {powderName} from './settle/powder.js'
import {tiers} from './ladder.js'
import {hulls} from './navy.js'
import {learned,tech} from './workshop.js'

export const powderLearned=ws=>!!(ws?.known?.locks&&ws.blackPowder)

export function buildLock(ws,s,d){
 const hull=hulls[d.hull],k=hull?.need
 if(ws?.needsKeel&&hull?.tier===5&&hulls[s.hull]?.tier<5&&!s.owned.some(id=>hulls[id]?.tier>=5))
  return 'Lay a keel with Rusk at '+powderName+' to commission tier five ships.'
 if(!k||d.hull===s.hull||s.owned.includes(d.hull)||learned(ws,k))return ''
 return 'Research '+tech[k].name+' in the workshop to commission this ship.'
}

export function timbers(h){
 const rows=[]
 for(const [kind,n] of [['wood',Math.ceil(h.L*h.B/6)],['metal',Math.ceil(h.mass/(h.steam?4:9))]]){
  const tier=h[kind]
  if(tier)rows.push({...tiers[tier][kind],tier,n})
 }
 return rows
}
// A new hull can be ordered with the yard's stock or built round the
// existing keel. Only a complete set from the pack earns the materials credit.
export function rebuild(s,d,stock){
 const h=hulls[d.hull]
 if(h.tier<=hulls[s.hull].tier||s.owned.includes(d.hull)||!h.cost)return null
 const rows=timbers(h),own=rows.every(o=>stock?.[o.key]>=o.n)
 const credit=Math.min(h.cost*.3,hulls[s.hull].cost*.5+5)
 return {gold:d.cost-Math.floor(credit+(own?h.cost*.5:0)),...own&&Object.fromEntries(rows.map(o=>[o.key,o.n]))}
}

// One tender per registered keel. The captain's current ship id moves
// between hulls, the uid stays with the boat and her chocks.
export const loweringSeconds=3.4
export const carriesBoat=hull=>hulls[hull]?.tier>=4
export const jollyId=s=>s?.uid&&carriesBoat(s.hull)?'jolly.'+s.uid:null
export const readyToLower=s=>jollyId(s)&&s.active&&s.hp>0&&s.anchor&&Math.abs(s.speed)<.65&&
 !s.board&&!s.fire&&!s.lost&&!s.pilotage&&!s.eta&&!s.winterCamp&&!s.ballast&&!s.lift&&!s.turnIn
export function alongside(s,boat){
 const a=Math.sin(s.yaw),b=Math.cos(s.yaw),dx=boat.x-s.x,dz=boat.z-s.z,h=hulls[s.hull]
 return Math.abs(dx*b+dz*a)<h.B/2+3.3&&Math.abs(dz*b-dx*a)<h.L/2+1
}

// Cut into this keel. Changing sails or fitting a prize leaves the mark alone.
export const hullRunes={
 tell:['Tell','Lights the last seam struck for twelve seconds.'],
 breathe:['Breathe','Shows the pump hand the leaking seam until the bilge runs dry.'],
 even:['Even Keel','Weigh the two halves of the hold at the blocks. Move stacks across the middle to trim her.']
}
export const visitingBenches={
 salt:'Full-size scales',pine:'Bending hearth',lamp:'Swivel patterns',kiln:'Pump casting',
 tarn:'Wet lashings',white:'Diver’s ladder',crown:'High rigging'
}
export function markedSide(s,time){
 if(s.rune==='tell'&&s.hitAt>0&&s.hitAt+12>time||s.rune==='breathe'&&s.flood>0)return s.hitSide||0
 return 0
}
export function reading(s,time){
 const side=markedSide(s,time)
 if(!side)return ''
 const seam=s.hitZ>2?'quarter':s.hitZ< -2?'bow':'amidships'
 return hullRunes[s.rune][0]+' · '+(side===1?'Starboard ':'Port ')+seam+(s.rune==='breathe'?' · '+Math.ceil(s.flood)+' to pump':'')
}
