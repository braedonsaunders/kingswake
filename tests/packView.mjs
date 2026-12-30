// The pack with more in it than anybody should carry.
import {voyage,wait} from './harness.mjs'
const v=await voyage('pack-view',({p,ashore,world})=>{p.first={s:9};ashore(-21000,383);world.w.time=900;Object.assign(p.goods,{wood:71,stone:22,food:9,powder:13,shot:28,fish:3,cloth:4});Object.assign(p.gear,{musket:1,pistol:2,coat:1,helm:3,axe:1});p.condition={musket:64,pistol:22};p.worn={body:'coat',head:'helm'};p.lay=null},{width:1512,height:900,dpr:2})
const {page}=v
try{
 await page.waitForFunction(()=>window.kw?.mode==='play',null,{timeout:60000});await wait(1500)
 await page.screenshot({path:v.out+'/hud.png',clip:{x:900,y:0,width:612,height:160}})
 await page.keyboard.press('KeyI');await wait(1500)
 await page.screenshot({path:v.out+'/pack.png'});console.log(JSON.stringify(v.errors||[]))
}finally{await v.close()}
