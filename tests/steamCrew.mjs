// Two people on one steamer, and two people seen from their own ship: OUT=dir node tests/steamCrew.mjs
process.env.VITE_DIAG='1'
const {voyage,wait,pulse}=await import('./harness.mjs')
import {createHash} from 'node:crypto'
import {loadAtlas} from '../server/atlas.js'
import {shipOf,steamAt} from '../shared/steamers.js'
import {toWorld} from '../shared/steamDeck.js'
const A=loadAtlas(),S=shipOf.get('augusta'),code='ab'.repeat(12),other='b'.repeat(32)
const v=await voyage('steam-crew',({world,p,w})=>{
 w.time=560;w.stock.gold=80;const s=steamAt(A,S,560),q=world.add(createHash('sha256').update(other+code).digest('hex'),'Iris')
 for(const [o,x,z,y,yaw] of [[p,.4,12.9,4.72,0],[q,.4,9.2,4.72,Math.PI]]){const a=toWorld(s,x,z);o.travel={x:a.x,z:a.z,y,yaw:s.yaw+yaw,pitch:-.05,steps:0,deck:{id:'augusta',x,z,y,yaw}};o.district='';o.line={paid:'augusta'};o.hp=100}
},{width:1280,height:760,quality:'balanced'})
try{
 const c=await v.page.context().browser().newContext({viewport:{width:1280,height:760}}),b=await c.newPage(),errors=[]
 b.on('pageerror',e=>errors.push(e.message));b.on('console',m=>m.type()==='error'&&!/vite|24678|404/.test(m.text())&&errors.push(m.text().slice(0,300)))
 await b.addInitScript(pulse);await b.addInitScript(({code,token})=>{localStorage.kwLake=code;localStorage.kwToken=token;localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})},{code,token:other})
 await b.goto(new URL('/',v.page.url()).href);await b.click('[data-do="continue"]');await wait(12000)
 const snap=n=>b.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:92})
 await v.snap('1-rowan');await snap('1-iris')
 await b.keyboard.down('KeyW');await wait(700);await b.keyboard.up('KeyW');await wait(300);await v.snap('2-rowan');await snap('2-iris')
 console.log(JSON.stringify(await v.page.evaluate(()=>({deck:window.kw.walker.deck,others:(window.kw.w.players||window.kw.players||[]).length}))))
 console.log('errors',v.errors.length,errors.length,errors.slice(0,3))
}finally{await v.close()}
