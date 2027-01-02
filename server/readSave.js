import {validGrowth} from '../shared/growth.js'
import {readFileSync} from 'node:fs'
import {lakeStamp} from './coinSave.js'
import {chestSize} from '../shared/goods.js'
import {validGoods} from './goods.js'
import {plans} from '../shared/rules.js'

// A new game has no file. An existing game must open at its exact path.
export function readSave(file,allowMissing=false){
 let saved
 try{
  saved=JSON.parse(readFileSync(file,'utf8'))
 }catch(err){
  if(allowMissing&&err.code==='ENOENT')return null
  throw Error('The server could not load its saved game. The file has not been changed.')
 }
 if(saved?.format!==lakeStamp)throw Error('This game needs conversion before it can open. Its file has not been changed.')
 try{
  const {w,people,earth}=saved
  const record=o=>o&&typeof o==='object'&&!Array.isArray(o)
  if(!record(w)||!Number.isFinite(w.time)||!Number.isSafeInteger(w.serial)||
     !record(people)||!Object.values(people).every(p=>record(p?.gear)&&(p.growth===undefined||validGrowth(p)))||
     !Array.isArray(earth)||!earth.every(e=>[e?.x,e?.y,e?.z,e?.r].every(Number.isFinite)&&e.r>0&&e.r<=2.16)||
     (w.province&&(!Array.isArray(w.province.builds)||!w.province.builds.every(b=>record(b?.paid)&&typeof b.kind==='string'&&Object.hasOwn(plans,b.kind))||
      !record(w.province.logs)||!record(w.province.damage)||!record(w.province.felled))))
   throw Error('Invalid lake data')
  const coins=o=>Number.isSafeInteger(o?.gold)&&o.gold>=0
  if(!Object.values(people).every(p=>coins(p)&&(!p.fleetFund||coins(p.fleetFund))&&
       (!p.bank||coins(p.bank)&&record(p.bank.boxes)&&Object.values(p.bank.boxes).every(validGoods))&&validGoods(p.goods)&&validGoods(p.held)&&validGoods(p.ship?.goods)&&(!p.own||validGoods(p.own.goods)))||
     !w.province?.builds?.every(b=>!chestSize(b)||validGoods(b.goods))||
     !Object.values(w.province.trunks||{}).every(t=>validGoods(t.goods))||
     !w.province?.piles?.every(o=>validGoods(o.goods)&&[o.x,o.y,o.z].every(Number.isFinite))||
     !Object.values(w.province.hearths||{}).every(d=>coins(d.stock)&&validGoods(d.stock)))
   throw Error('Invalid goods')
  return saved
 }catch{
  // Never replace an unreadable save with a new, empty world.
  throw Error('The server could not load its saved game. The file has not been changed.')
 }
}
