import {ventures,terms} from '../shared/ventures.js'
import {ventureEntries} from './ventureBook.js'
import {crowns,amountOf,copper,pileOf} from '../shared/purse.js'
import {barKeys} from '../shared/banking.js'
import {valuables} from '../shared/goods.js'

const compact=n=>crowns(amountOf(n),true)
const fundText='Gifts are permanent. Ship orders, shot, officer wages, repairs and captain’s errands will draw only on this fund.'
export function bankEntries(groups,s,p,w){
 const box=p.bank?.boxes[s.id]||{},account=p.bank?.gold||0,fund=p.fleetFund?.gold||0
 const transfer=(operation,key)=>{
  const coin=key==='gold',item=valuables[key],take=operation==='withdraw',gift=operation==='donate'
  const n=coin?copper(take?account:p.gold):(take?box:p.goods)[key]||0
  const art=coin?pileOf(n):key,verb=take?'Withdraw':gift?'Pledge':'Deposit'
  const name=coin?'coin':item.name
  return {id:operation+'-'+key,key,operation,art,name:verb+' '+name,
   limit:coin?n:1,formatQty:coin?compact:null,actions:{buy:verb,sell:false},
   badge:gift&&!coin?'+'+item.silver+' silver':coin?compact(n):'×'+n,
   disabled:n?'':take?'Empty':coin?'Empty purse':'None in pack',
   text:gift?fundText:coin?'Draw on this account at all three banks. Type an amount like 12s 50c.':
    'Bars stay in this strongbox. Return here for the same weight of metal.'}
 }
 for(const [name,op] of [['Deposit','deposit'],['Withdraw','withdraw'],['Fleet fund','donate']]){
  groups.set(name,['gold',...barKeys].map(k=>transfer(op,k)))
 }
 ventureEntries(groups,s,p,w)
 const stored=barKeys.map(k=>(box[k]||0)+' '+valuables[k].name+((box[k]||0)===1?'':'s'))
 const last=p.bank?.receipt,receipt=[]
 if(last){
  const v=ventures[last.id],t=terms(v,last.k)
  receipt.push('Last return',v.name,(last.success?t.rich:t.wet)+' silver total')
 }
 return ['Account',crowns(account),'Strongbox here',...stored,'Fleet fund',crowns(fund),...receipt].join('\n')
}
