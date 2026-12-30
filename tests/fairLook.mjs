// The Noelville fair as somebody walking in sees it: everybody faces the way they go.
import {voyage,wait} from './harness.mjs'
import {siteById} from '../shared/sites.js'
import '../shared/wonders.js'
const s=siteById.get('noelville-fairground')
const v=await voyage('fair-look',({p,world})=>{p.first={s:5};world.w.time=900;p.god=true},{width:1280,height:720})
const {page}=v
try{
 await page.waitForFunction(()=>['nav','play'].includes(window.kw?.mode)&&window.kw.walker,null,{timeout:60000})
 console.log(await page.evaluate(()=>Object.keys(window.kw).filter(k=>/go|jump|soar|teleport|visit/i.test(k)).join(' ')))
}finally{await v.close?.()}
