// Two people at a bandit camp. One goes down and is helped up; then it is the
// other one's turn, and nobody comes. node tests/fallen.mjs
process.env.VITE_DIAG='1'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {voyage,wait} from './harness.mjs'
import {friend} from './friend.mjs'
import {marches} from '../shared/marches.js'
const key=t=>createHash('sha256').update(t.repeat(32)+'ab'.repeat(12)).digest('hex')
const mine=process.env.WHO==='me'
const c=marches[+(process.env.CAMP||0)]
const v=await voyage('fallen',({world,w,p})=>{
 w.time=+(process.env.T||640)
 const spot=(p,r,i)=>{p.travel={x:c.x+r*Math.sin(i),z:c.z+r*Math.cos(i),y:0,yaw:-i,pitch:0,steps:0};p.travel.y=world.atlas.height(p.travel.x,p.travel.z);p.district='';p.ship.active=false}
 const b=world.add(key('b'),'Iris');spot(b,3.4,.4);b.hp=4;world.remove(b)
 spot(p,30,.62);p.god=true;if(mine){spot(p,30,.62);p.god=false;p.hp=4;spot(b,33,.62);b.god=true;b.hp=100};p.gear.steel=p.gear.coat=true;p.skills.fighting=6
},{width:1280,height:800,quality:process.env.Q||'balanced'})
const st=v.state,me=()=>v.page.evaluate(()=>{const p=window.kw.p;return {hp:p.hp,down:p.down,lifting:p.lifting,prompt:document.querySelector('#prompt').innerText,fallen:document.querySelector('#fallen').innerText,shown:!document.querySelector('#fallen').hidden}})
try{
 const f=await friend(v)
 if(mine){
  await v.walk(c.x+1,c.z+1,{near:2.4,t:20000,run:true}).catch(()=>{})
  const end=Date.now()+40000;let m;while(!(m=await me()).down&&Date.now()<end)await wait(200)
  await wait(1700);m=await me();console.log(JSON.stringify([m.shown,m.fallen,m.hp]));assert.ok(m.shown);await v.snap('4-me-down')
  const t=(await st()).travel;f.pose.tool='hands';await f.go(t.x,t.z,1.5,5);const id=f.state.players.find(p=>p.id!==f.id).id
  f.send('fallen',{op:'lift',id});await wait(1500);await v.snap('5-being-helped');console.log((await me()).fallen.replace(/\n/g,' '))
  for(let i=0;i<40&&(await me()).down;i++)await wait(300);m=await me();console.log('after',m.hp,!!m.down);assert.ok(!m.down&&m.hp>0);await wait(400);await v.snap('6-back')
  // And once more, without anybody.
  const e2=Date.now()+60000;while(!(await me()).down&&Date.now()<e2)await wait(200)
  if((await me()).down){await wait(1200);const was=(await st()).travel;await v.key('Space',1700);await wait(1700);await v.snap('7-dark');await wait(4500);const now=(await st()).travel;console.log('home',(await me()).hp,Math.hypot(now.x-was.x,now.z-was.z).toFixed(0)+' m');assert.ok(Math.hypot(now.x-was.x,now.z-was.z)>20);await v.snap('8-home')}
  else console.log('never went down again')
  assert.deepEqual(v.errors,[]);console.log('ok fallen me');f.close();await v.close();process.exit(0)
 }
 await f.until(p=>p.down,40000);await wait(700)
 let q=(await st()).travel;await v.face(Math.atan2(f.me.travel.x-q.x,q.z-f.me.travel.z),-.2);await v.snap('1-friend-down');console.log('tag',await v.page.innerText('#crew-tags'),'|',await v.page.innerText('#party'))
 await v.walk(f.me.travel.x,f.me.travel.z,{near:1.5,t:22000,run:true}).catch(e=>console.log(e.message.slice(0,90)))
 q=(await st()).travel;await v.face(Math.atan2(f.me.travel.x-q.x,q.z-f.me.travel.z),-.6);const a=await me();console.log(a.prompt.replace(/\n/g,' '),a.hp,JSON.stringify(a.down||''))
 for(let i=0;i<9&&f.me.down&&!(await me()).down;i++){await v.page.keyboard.down('KeyE');await wait(1000);if(!i){await v.snap('2-lifting');console.log((await me()).prompt.replace(/\n/g,' '))}await wait(1300);await v.page.keyboard.up('KeyE');await wait(120)}
 console.log('friend',f.me.hp,!!f.me.down,'me',(await me()).hp);assert.ok(!f.me.down&&f.me.hp>0||(await me()).down,'nobody was helped');await v.snap('3-up')
 assert.deepEqual(v.errors,[]);console.log('ok fallen');f.close()
}catch(e){await v.snap('failed');throw e}finally{await v.close()}
process.exit(0)
