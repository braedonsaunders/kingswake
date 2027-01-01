// Every fish in the angler's hand, in its net and on the line, one after another.
// OUT=dir ONLY=perch,gar SHOW=card,net,line,book node tests/catches.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
import {realmLand} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'
import {species} from '../shared/angling.js'
const atlas=realmLand(loadAtlas()),town=district(atlas,atlas.ports.find(p=>p.id===(process.env.PORT||'rook'))),show=(process.env.SHOW||'card').split(','),only=(process.env.ONLY||Object.keys(species).join()).split(',')
const typical=s=>{const cm=+(s.min+.52*(s.max-s.min)).toFixed(1);return {cm,g:Math.round(s.body*cm**3/100)}}
const v=await voyage('catches',o=>{const q=town.spawn;o.w.time=+(process.env.HOUR||620);o.p.shipless=false;o.ashore(q.x,q.z,q.y,town.yaw+Math.PI);o.p.angling={xp:90,landed:41,released:12,best:{},catch:null};for(const k of only)o.p.angling.best[k]={...typical(species[k]),trophy:false}},{width:1440,height:860}),{page}=v
try{
 await wait(5200);await page.keyboard.press('k');await page.waitForSelector('#angling[data-phase=ready]',{timeout:9000})
 // What the server would have said, had it been this fish.
 await page.evaluate(()=>{let p=window.kw.p;Object.defineProperty(window.kw,'p',{configurable:true,get(){if(p?.angling&&window.fake){p.angling.catch=window.fake.catch||null;p.fishing=window.fake.fishing||null}return p},set(n){p=n}})})
 for(const id of only){
  const s=species[id],fish={id,...typical(s),trophy:false,points:500,place:s.inland?'A cold creek':'Still Water',lure:s.bait.indexOf(Math.max(...s.bait)),personal:true,champion:false,xp:5,at:1,worked:true,precise:true}
  const line=(phase,run=0)=>page.evaluate(([f,phase,run])=>{const q=window.kw.walker,t=window.kw.w.time,d=8.4;window.fake={fishing:{phase,at:t,until:t+30,id:f.id,cm:f.cm,run,side:1,tension:.5,energy:.4,reeling:true,lean:0,range:d,distance:9,depth:2.4,lure:1,place:'Still Water',x:q.x+Math.sin(q.yaw)*d,z:q.z-Math.cos(q.yaw)*d,turn:t}}},[fish,phase,run])
  if(show.includes('line'))for(let i=0;i<+(process.env.SHOTS||3);i++){await line('fight',1);await wait(330+i*90);await v.snap(id+'-line'+i)}
  if(show.includes('net')){await line('net');await wait(500);await page.evaluate(f=>{window.fake={catch:f}},fish);await wait(1050);await v.snap(id+'-net');await wait(900)}
  if(show.includes('card')){await page.evaluate(f=>{window.fake={catch:f}},fish);await page.waitForSelector('#angling[data-phase=caught] .fish-plate canvas',{timeout:5000});await wait(350);await v.snap(id+'-card')}
  await page.evaluate(()=>{window.fake={}});await wait(120)
 }
 if(show.includes('book')){await page.keyboard.press('Tab');await wait(200);await page.keyboard.press('ArrowRight');await wait(300);for(let i=0;i<+(process.env.DOWN||1);i++)await page.keyboard.press('ArrowDown');await wait(400);await v.snap('book')}
 console.log(only.length+' fish, '+v.errors?.length+' errors')
}finally{await v.close()}
