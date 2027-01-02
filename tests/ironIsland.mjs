// Follow Benji's invitation up the bank, through the door and to the pool.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {pool,poolPoint,northLip,ironBank} from '../shared/stillPool.js'
const game=await voyage('iron-island',({at,w,p})=>{
 w.time=1350
 p.jobs.orders={tidecallers:{state:'joined',standing:1}}
 p.jobs.done['tide.kettle']=1
 p.jobs.track='tide.crossing'
 p.jobs.open[p.jobs.track]={s:0,b:[],n:0}
 p.awakened=true;p.spell='light';p.focus='hand'
 at(pool,...northLip,undefined,-Math.PI/2)
},{width:1600,height:940,quality:'high'})
const {page,snap,key,face}=game
async function view(name,x,y,z,u,v,r){
 await page.evaluate(({x,y,z,u,v,r,X,Z})=>{
  window.savedPose??=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(X+x,y,Z+z);cam.lookAt(X+u,v,Z+r)
   return false
  }
 },{x,y,z,u,v,r,X:ironBank.x,Z:ironBank.z})
 await wait(1800)
 await snap(name)
}
async function walk(u,v){
 const {x,z}=poolPoint(u,v)
 await game.walk(x,z,{near:.46,t:13000})
}
try{
 await wait(1300)
 await key('F2')
 await view('water',-158,2,-75,12,38,-7)
 await view('spire',-96,2.1,-28,19,43,0)
 await page.evaluate(()=>kw.night.pose=window.savedPose)
 await face(-Math.PI/2,-.19)
 await key('Slash')
 await page.waitForFunction(()=>kw.p.jobs.open['tide.crossing']?.s===1,null,{timeout:6500})
 await face(-2.05,-.2);await wait(1500);await snap('inlet')
 await walk(-49,-21);await face(-1.6,-1.1);await game.look(-1.6,-1.1,8)
 await key('Slash');await page.waitForFunction(()=>kw.p.jobs.open['tide.crossing']?.s===2,null,{timeout:6500})
 await walk(-50,-13)
 await page.waitForFunction(()=>kw.p.jobs.done['tide.crossing'],null,{timeout:6000})
 await face(1.81,.17);await wait(900);await snap('steps')
 await walk(-24,-5.13);await walk(-17,-5.13);await walk(-11,-5.13);await walk(-6,-4)
 assert.ok(Math.abs((await game.state()).travel.y-ironBank.y)<.1)
 await face(2.16,-.08);await wait(800);await snap('inside')
 await view('basin',-5.9,7.4,-4.6,1,6.65,.8)
 assert.deepEqual(game.errors,[])
}catch(e){await snap('failed');console.error((await game.state()).travel);throw e}
finally{await game.close()}
