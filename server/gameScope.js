import {AsyncLocalStorage} from 'node:async_hooks'
import {scopeFrom} from '../shared/gameScope.js'
const current=new AsyncLocalStorage()
scopeFrom(()=>current.getStore())

export function gameScope(){
 const state={towns:new WeakMap()}
 return fn=>current.run(state,fn)
}
