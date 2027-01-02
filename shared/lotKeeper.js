import {names} from './names.js'
import {defaultVoice} from './voiceBase.js'

// Each household keeps its family name, even when the shop changes trade.
// Use a second given name to distinguish all the smiths along one street.
// The three members take different steps through the same name roll.
export function lotKin(lot,i,sex){
 const pool=names[lot.people]??names.human,given=pool[sex],n=lot.seed>>>0
 const first=given[((n>>>8)+i*5)%given.length]
 const middle=given[((n>>>16)+i*5)%given.length]
 const last=pool.last[(n>>>2)%pool.last.length]
 return first+(middle===first?' ':' '+middle+' ')+last
}

export function lotKeeper(lot){
 const {seed,people}=lot,sex=seed&32?'f':'m'
 const as=sex==='f'?seed&64?'goodwife':'deckhand':lot.kind==='smithy'?'smith':lot.kind==='inn'?'cook':'merchant'
 const p={as,people,sex,name:lotKin(lot,0,sex),seed,age:24+(seed>>>10)%34,generated:true}
 p.voice=defaultVoice({...p,id:lot.id+'.keeper'})
 return p
}

// The quays send traders up to the square. Their parts follow the stall
// number, including after another awning goes up between two of them.
const traders=['human','dwarf','human','orc','elf','human','gral','human','vesk','krell','human']
export function stallKeeper(o){
 const key=(o.market||'anchor-market')+'.booth'+o.trader
 const salt=o.market?Math.imul(Math.round(o.x),7919)^Math.round(o.z):0
 const seed=Math.imul(o.trader+31+salt,0x9e3779b1)>>>0
 const people=o.people||traders[o.trader%traders.length]
 const p=lotKeeper({id:key,people,kind:'market',seed})
 p.voice=defaultVoice({...p,id:key})
 return {...p,key}
}
