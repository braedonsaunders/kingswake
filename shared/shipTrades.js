import {shores} from './harbors.js'
import {tiers} from './ladder.js'
import {hulls,fittings} from './navy.js'
import {learned,tech} from './workshop.js'

export const powderLearned=ws=>!!(ws?.known?.locks&&ws.blackPowder)

// The yard is where the keel actually lies. A plan survives cutting up the
// hull, but only a boat still on the register counts as paid in estimate().
const yards={4:'powder',5:'elm',6:'saint',7:'crown'}
export const yardCity=tier=>tier===2?'Corkwater':shores[yards[tier]||'west'].name
export function buildLock(ws,s,d,book){
 const id=d.hull,h=hulls[id]
 if(!h||id===s.hull||s.owned.includes(id)||s.plans?.[id])return ''
 const {tier,need}=h,port=yards[tier],done=book?.done
 if(tier===2&&!done?.['corkwater.line'])return 'Help the fishers at Corkwater first.'
 if(tier===3&&!done?.['still.boat'])return 'Bid at Osric Grey’s auction in Still Water.'
 if(!port)return ''
 const city=shores[port].name
 if(tier===4&&ws?.needsKeel)return 'Lay a keel with Rusk at '+city+'.'
 if(tier===7&&!done?.['stair.tow']&&!done?.['pine.lock']&&!done?.['crown.keys']&&!book?.open?.['crown.keys'])return 'Visit '+city+' in chapter VI.'
 if(need&&!learned(ws,need))return 'Research '+tech[need].name+' and order at '+city+'.'
 return s.port===port?'':'Order at '+city+'.'
}

// The yard supplies ordinary stock. The first lift rune needs one piece
// from the sailor even when the yard supplies the rest of the plating.
export function liftAlloy(s,d){
 const h=hulls[d.hull]
 if(h?.airship&&s.hull!==d.hull&&!s.owned.includes(d.hull)&&!s.plans?.[d.hull])return tiers[h.metal].metal
}
export function alloyNote(s,d,stock){
 const alloy=liftAlloy(s,d)
 return alloy&&!(stock?.[alloy.key]>=1)?'Bring 1 '+alloy.name+' from the far south-east to High-Anchor.':''
}
export function yardBill(s,d){
 const alloy=liftAlloy(s,d)
 return {gold:d.cost,...alloy&&{[alloy.key]:1}}
}
export function timbers(h,cloth){
 const rows=[]
 for(const [kind,n] of [['wood',Math.ceil(h.L*h.B/6)],['metal',Math.ceil(h.mass/(h.steam?4:9))]]){
  const tier=h[kind]
  if(tier)rows.push({...tiers[tier][kind],tier,n})
 }
 if(!h.steam&&!h.oared&&cloth?.tier)rows.push({...tiers[cloth.tier].cloth,tier:cloth.tier,n:Math.ceil(h.L/4)})
 return rows
}
// A new hull can be ordered with the yard's stock or built round the
// existing keel. Only a complete set from the pack earns the materials credit.
export function rebuild(s,d,stock){
 const h=hulls[d.hull]
 if(h.tier<=hulls[s.hull].tier||s.owned.includes(d.hull)||!h.cost)return null
 const rows=timbers(h,fittings.cloth[d.fit.cloth]),own=rows.every(o=>stock?.[o.key]>=o.n)
 const credit=Math.min(h.cost*.3,hulls[s.hull].cost*.5+5)
 return {...yardBill(s,d),gold:d.cost-Math.floor(credit+(own?h.cost*.5:0)),...own&&Object.fromEntries(rows.map(o=>[o.key,o.n]))}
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
