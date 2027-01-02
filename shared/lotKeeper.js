import {names} from './names.js'
import {defaultVoice} from './voiceBase.js'

// Each household keeps its family name, even when the shop changes trade.
// Use a second given name to distinguish all the smiths along one street.
// The three members take different steps through the same name roll.
export function lotKin(lot,i,sex){
 const pool=names[lot.people],given=pool[sex],n=lot.seed>>>0
 const first=given[((n>>>8)+i*5)%given.length]
 const middle=given[((n>>>16)+i*5)%given.length]
 const last=pool.last[(n>>>2)%pool.last.length].replaceAll('~',' ')
 return first+(middle===first?' ':' '+middle+' ')+last
}

export function lotKeeper(lot){
 const {seed,people}=lot,sex=seed&32?'f':'m'
 const as=sex==='f'?seed&64?'goodwife':'deckhand':lot.kind==='smithy'?'smith':lot.kind==='inn'?'cook':'merchant'
 const p={as,people,sex,name:lotKin(lot,0,sex),seed,age:24+(seed>>>10)%34,generated:true}
 p.voice=defaultVoice({...p,id:lot.id+'.keeper'})
 return p
}
