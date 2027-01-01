import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {giveFlag,believe,passes,betray} from '../server/colours.js'
import {colours,flagFinds,flying,hasFlag} from '../shared/colours.js'
import {siteById} from '../shared/sites.js'
import {doWonder} from '../server/wonders.js'
import {navyAction} from '../server/navy.js'
import {vessel} from '../shared/navy.js'

function sail(){
 const world=new World(),p=world.add('reed','Reed'),s=p.ship
 p.travel=null
 Object.assign(s,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:0},'swift'),{active:true})
 world.w.time=600
 const act=(flag,q=p)=>navyAction(world,q,{op:'ensign',flag})
 return {world,p,s,act}
}
test('a personal flag goes up at the wheel, before joining an order, and survives a save',()=>{
 const {world,p,s,act}=sail(),paint=s.fit.paint
 assert.equal(flying(s),'')
 for(const bad of ['elf','constructor','__proto__',null,[]])act(bad)
 assert.equal(flying(s),'')
 assert.ok(giveFlag(world,p,'elf'))
 assert.ok(!giveFlag(world,p,'elf'))
 assert.ok(!giveFlag(world,p,'toString'))
 act('elf')
 assert.equal(flying(s),'elf')
 const lake=new World(JSON.parse(JSON.stringify(world.save()))),other=lake.add('reed','Reed')
 assert.ok(hasFlag(other,'elf'))
 assert.equal(flying(other.ship),'elf')
 act('')
 assert.equal(s.fit.paint,paint)
 assert.equal(flying(s),'')
 const mate=world.add('mate','Mate')
 mate.travel=null;mate.ship=s;mate.mate=p.id
 giveFlag(world,mate,'elf')
 act('elf',mate)
 assert.equal(flying(s),'')
 s.hull='skiff';act('elf')
 assert.equal(flying(s),'')
})
test('six working objects around the lake yield six different flags after Still Water',()=>{
 const {world,p}=sail()
 p.travel={}
 const use=key=>{
  const [place,...ids]=key.split('.'),s=siteById.get(place),m=s.marks.find(m=>m.id===ids.join('.'))
  assert.ok(m?.doing,key)
  doWonder(world,p,s,m,{say(){},fail(msg){assert.fail(msg)},tell(){}})
 }
 for(const key in flagFinds){
  if(key.endsWith('trim-wick'))use('stop-smoked-bell.do.ring-reef')
  use(key)
 }
 assert.ok(!p.jobs.flags)
 giveFlag(world,p,'elf')
 for(const [key,[id]] of Object.entries(flagFinds)){
  use(key)
  assert.ok(hasFlag(p,id),key)
  use(key)
 }
 assert.deepEqual([...p.jobs.flags].sort(),Object.keys(colours).sort())
})
test('lookouts have separate memories and read the name only astern',()=>{
 const {world,p,s,act}=sail()
 giveFlag(world,p,'elf');act('elf')
 s.name='Daybreak'
 const stern={x:s.x,z:s.z+19},bow={x:s.x,z:s.z-19}
 function look(e,n){
  let seen
  while(n-->0){world.w.time+=.1;seen=believe(world,e,p)}
  return seen
 }
 assert.equal(look(stern,1).believed,'elf')
 assert.equal(look(stern,20).why,'Read the name on the stern')
 assert.equal(look(bow,20).believed,'elf')
 assert.equal(look(bow,16).why,'Recognised the crew')
 assert.equal(look({x:s.x+800,z:s.z},1).believed,'')
 const watch={x:s.x+64,z:s.z}
 look(watch,2);giveFlag(world,p,'orc');act('orc')
 assert.equal(look(watch,1).why,'Changed colours in sight')
})
test('a friendly cloth wins a close pass until the hull gives it away or a broadside costs standing',()=>{
 const {world,p,s,act}=sail()
 giveFlag(world,p,'elf');act('elf')
 const e={name:'Dust & Iron',company:3,fit:{paint:'elf'},x:s.x+97,z:s.z}
 assert.equal(passes(world,e,p),true)
 assert.equal(passes(world,{...e,fit:{paint:'orc'}},p),false)
 assert.equal(passes(world,{...e,hunt:'warden'},p),false)
 for(let i=0;i<235;i++){world.w.time+=.1;passes(world,e,p)}
 assert.equal(believe(world,e,p).why,'Made out the hull')
 const n=p.standing?.elf||0
 betray(world,s,p);betray(world,s,p)
 assert.equal(p.standing.elf,n-8)
 assert.equal(passes(world,{...e},p),false)
})
test('a refused shot costs nothing, a real volley under a flag ruins the ruse once',()=>{
 const {world,p,s,act}=sail(),f=world.w.fleet
 s.yaw=0
 const e=vessel(-21,{id:'west',x:s.x+58,z:s.z,yaw:0},'swift')
 f.enemies.push(e)
 const n=p.standing?.elf||0
 giveFlag(world,p,'elf');act('elf')
 const shot=bank=>navyAction(world,p,{op:'fire',bank,target:{x:e.x,z:e.z}})
 shot('left')
 assert.equal(f.shots.length,0)
 assert.equal(p.standing?.elf||0,n)
 shot('right');shot('right')
 assert.ok(f.shots.length>0)
 assert.equal(p.standing.elf,n-8)
 assert.equal(believe(world,e,p).why,'Fired under borrowed colours')
})
