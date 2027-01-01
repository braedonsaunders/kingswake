import {readFileSync,renameSync,existsSync} from 'node:fs'
import {chestSize} from '../shared/goods.js'
import {goodsVersion,validGoods} from './goods.js'
import {plans} from '../shared/rules.js'

export function readSave(file,archiveOld=true){
 if(!existsSync(file))return null
 try{
  const saved=JSON.parse(readFileSync(file,'utf8'))
  const {w,people,earth=[]}=saved
  const record=o=>o&&typeof o==='object'&&!Array.isArray(o)
  if(!record(w)||!Number.isFinite(w.time)||!Number.isSafeInteger(w.serial)||
     !record(people)||!Object.values(people).every(p=>record(p?.skills)&&record(p.gear)&&record(p.perks))||
     !Array.isArray(earth)||!earth.every(e=>[e?.x,e?.y,e?.z,e?.r].every(Number.isFinite)&&e.r>0&&e.r<=2.16)||
     (w.province&&(!Array.isArray(w.province.builds)||!w.province.builds.every(b=>record(b?.paid)&&typeof b.kind==='string'&&(Object.hasOwn(plans,b.kind)||b.kind==='airSlip'))||
      !record(w.province.logs)||!record(w.province.damage)||!record(w.province.felled))))
   throw Error('Invalid lake data')
  if(saved.version==null&&record(saved.w?.stock)&&['food','wood','gold','stone','ore'].every(k=>Number.isFinite(saved.w.stock[k]))||Number.isInteger(saved.version)&&saved.version>=0&&saved.version<goodsVersion){
   if(!archiveOld)return null
   const base=file.slice(0,-5)+'.before-'+new Date().toISOString().replaceAll(':','-')
   let archive=base+'.json'
   for(let n=1;existsSync(archive);n++)archive=base+'-'+n+'.json'
   renameSync(file,archive)
   console.log('Archived older lake as '+archive+'. Starting a new lake.')
   return null
  }
  const coins=o=>Number.isSafeInteger(o?.gold)&&o.gold>=0
  if(saved.currency!==undefined&&saved.currency!=='copper'||saved.version!==goodsVersion||
     !Object.values(people).every(p=>coins(p)&&(!p.fleetFund||coins(p.fleetFund))&&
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
