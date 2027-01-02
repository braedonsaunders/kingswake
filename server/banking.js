import {amountOf,copper,crowns} from '../shared/purse.js'
import {barKeys,metalPrices} from '../shared/banking.js'
import {pack,move} from './goods.js'

// Coin follows the account. A deposited bar stays behind that grille.
// The fleet book belongs to the captain, even on a change of ship or clan.
const account=coins=>({goods:{},coins,limit:0})
export const fleetAccount=p=>account(p.fleetFund)
export function fleetPayFrom(p){
 return p.fleetFund?[fleetAccount(p),{...pack(p),coins:null}]:p
}
export function bankAction(world,p,s,a,ring){
 const {op,k,lots}=a
 if(!Number.isSafeInteger(lots)||lots<1||k!=='gold'&&!barKeys.includes(k))return
 const tell=line=>world.msg(line,'',p.id)
 const settled=line=>{ring(k==='gold'?'coin':'metal');tell(line)}
 const coin=k==='gold',gold=coin?amountOf(lots):amountOf(metalPrices(k).Bank)
 if(coin?copper(gold)!==lots:lots!==1)return
 const amount=coin?{gold}:{[k]:1}
 const label=coin?crowns(gold):k==='goldBar'?'Gold bar':'Silver bar'
 if(op==='donate'){
  // Credit the exact bank price without temporarily turning a donation
  // into spendable cash. The fund account cannot hold goods.
  const fund=p.fleetFund||{gold:0}
  if(!move(p,account(fund),amount,{gold}))return tell('Check your purse and your pack.')
  p.fleetFund=fund
  return settled('Pledged '+crowns(gold)+' · Fleet fund '+crowns(fund.gold))
 }
 const bank=p.bank??={gold:0,boxes:{}}
 const vault={coins:bank,goods:bank.boxes[s.id]??={},limit:Infinity}
 const put=op==='deposit'
 if(!move(put?p:vault,put?vault:p,amount))return tell('Check your balance and the room in your pack.')
 settled((put?'Deposited · ':'Withdrew · ')+label+' · Account '+crowns(bank.gold))
}
