import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {armour,armourKeys,makes,bodyPlaces,wearing,soak,wornOf,titleOf,piecePower,setOf,dodgeShare,hunger,quiet,steady,blockShare,blockWidth,diveAir,breathing,bite,coldFor,COLD,chilled,recipes} from '../shared/armour.js'
import {tech,furniture,recipes as all,costOf,needOf,useError} from '../shared/workshop.js'
import {burden} from '../shared/goods.js'
import {kitAction} from '../server/kit.js'
import {tickBody,mend} from '../server/body.js'
import {afflict,cure,tickConditions} from '../server/conditions.js'
import {matter} from '../shared/conditions.js'
const bare=()=>({gear:{},worn:{},goods:{},parts:{},hp:100,food:100})
const kit=(make,tier=1)=>{const p=bare();for(const k of armourKeys)if(armour[k].make===make){p.gear[k]=tier;p.worn[armour[k].at]=k}return p}

test('every material has a piece for every place, and somewhere to make it',()=>{
 for(const m in makes)for(const at of bodyPlaces)assert.equal(armourKeys.filter(k=>armour[k].make===m&&armour[k].at===at).length,1,m+' '+at)
 for(const [k,r] of Object.entries(recipes)){
  assert.ok(furniture[r[0]],k+' bench');assert.ok(tech[r[2]],k+' trade');assert.equal(all[k],r);assert.ok(Object.keys(r[3]).length,k)
 }
})
test('a whole suit does what its label says, and no material is best at everything',()=>{
 for(const m in makes){
  const w=wearing(kit(m));for(const k of ['guard','shot','warm','weight'])assert.ok(Math.abs(w[k]-makes[m][k])<.2,m+' '+k+' '+w[k])
  assert.equal(w.set,m)
  const parts=armourKeys.filter(k=>armour[k].make===m).map(k=>piecePower(k));assert.ok(Math.abs(parts.reduce((n,o)=>n+o.guard,0)-makes[m].guard)<.3)
 }
 for(const a in makes)for(const b in makes)if(a!==b)assert.ok(makes[a].guard>makes[b].guard?makes[a].warm<makes[b].warm||makes[a].weight>makes[b].weight:true,a+' '+b)
})
test('wearing it is what counts, not owning it',()=>{
 const p=kit('mail');assert.equal(soak(p),1-.62);assert.equal(soak(p,'arrow'),1-.46)
 p.worn={};assert.equal(soak(p),1);assert.equal(wearing(p).weight,0)
 p.worn={head:'helm',body:'jerkin'};assert.equal(wornOf(p,'body'),null);assert.equal(setOf(p),null)
 p.worn={head:'coat',body:'__proto__'};assert.equal(wornOf(p,'head'),null);assert.equal(wornOf(p,'body'),null)
})
test('each full set has its own benefit and a mixture has none',()=>{
 assert.ok(dodgeShare(kit('quilt'))<1);assert.ok(quiet(kit('hide'))<1);assert.ok(hunger(kit('fur'))<1);assert.ok(steady(kit('mail')))
 const p=kit('quilt');p.gear.helm=1;p.worn.head='helm';assert.equal(dodgeShare(p),1);assert.equal(steady(p),false)
 assert.ok(breathing(kit('mail'))<breathing(kit('quilt')));assert.equal(breathing(bare()),1)
})
test('each tier stops more, up to the protection limit',()=>{
 const p=kit('mail');assert.equal(titleOf(p,'helm'),'Tier 1 War helm')
 const one=soak(p),cost=costOf(p,'coat');for(const k in p.gear)p.gear[k]=2
 assert.equal(titleOf(p,'helm'),'Tier 2 War helm');assert.ok(soak(p)<one);assert.equal(costOf(p,'coat').metal3,cost.metal2)
 for(const k in p.gear)p.gear[k]=3
 assert.ok(soak(p)>=.25);assert.equal(needOf({gear:{coat:10}},'coat'),'master');assert.equal(needOf({gear:{coat:1}},'coat'),'arms')
 assert.equal(useError({workshop:{known:{}}},{gear:{coat:15},parts:{},goods:{}},{},'coat'),'This is as good as it gets')
 assert.deepEqual(costOf({gear:{}},'coat'),{metal1:2,cloth1:1})
})
test('shields: everyone has the oak one, and a better one spares the arm',()=>{
 const p=bare();assert.equal(wornOf(p,'shield'),'buckler');assert.equal(blockShare(p),1)
 p.gear.heater=1;assert.equal(wornOf(p,'shield'),'buckler');p.worn.shield='heater';assert.equal(blockShare(p),.5)
 p.gear.heater=3;assert.ok(blockShare(p)<.5)
})
test('put on and take off, and only what one owns',()=>{
 const g=new World(),p=g.add('one','Ash');const w=(kind,o)=>kitAction(g,p,{type:'wear',kind,...o})
 w('coat');assert.equal(p.worn.body,undefined)
 p.gear.coat=1;w('coat');assert.equal(p.worn.body,'coat');assert.equal(burden(p).weight,burden({...p,worn:{}}).weight);assert.equal(burden(p).weight-burden({...p,gear:{...p.gear,coat:0}}).weight,makes.mail.weight*.45)
 w('coat');assert.equal(p.worn.body,null);w('constructor');w('axe');w(null);assert.deepEqual(Object.keys(p.worn),['body'])
 p.gear.targe=1;w('targe');assert.equal(p.worn.shield,'targe');w('targe');assert.equal(wornOf(p,'shield'),'buckler')
 const again=new World(JSON.parse(JSON.stringify(g.save()))).add('one','Ash');assert.equal(again.gear.coat,1)
})
test('cold comes to whoever is out in it undressed, and never to somebody by a fire',()=>{
 let worst=0,at=0;for(let t=0;t<24e3;t+=50){const b=bite(t,{x:0,z:0});assert.ok(b>=0&&b<=100);if(b>worst){worst=b;at=t}}
 assert.ok(worst*1.25>=COLD);assert.ok(coldFor(at,{x:0,z:0},kit('fur'))<COLD);assert.ok(coldFor(at,{x:0,z:0},kit('mail'))>coldFor(at,{x:0,z:0},kit('quilt')))
 const noon=[...Array(40)].map((_,i)=>i*2400+900);assert.ok(noon.some(t=>coldFor(t,{x:0,z:0},bare())<COLD))
})
test('cold and wounds slow somebody down, wear off, and kill nobody',()=>{
 const g=new World(),p=g.add('one','Ash'),said=[];g.on?.(m=>said.push(m));const spot=g.w.holds?.[0]
 p.travel={x:4000,y:3,z:9000,yaw:0,pitch:0,swim:false};p.district='';p.hp=30
 assert.ok(afflict(g,p,'bleeding',2));afflict(g,p,'poison',80);assert.equal(matter(p).length,2)
 for(let i=0;i<600;i++){g.w.time=Math.round((g.w.time+.5)*10)/10;tickBody(g)}
 assert.ok(p.hp>=10,'bled to '+p.hp);assert.equal(matter(p).filter(m=>m.key!=='cold').length,0)
 assert.equal(afflict(g,p,'nonsense',5),false);assert.equal(afflict(g,p,'constructor',5),false)
 p.chill=80;assert.ok(chilled(p));assert.equal(mend(p).rate,mend({...p,chill:0}).rate/2);assert.ok(cure(p,'cold'));assert.equal(chilled(p),false)
})

test('a brief thaw between swims does not repeat the whole cold warning',()=>{
 const p={...bare(),travel:{swim:true,x:0,z:0},chill:COLD-1},clock={},messages=[]
 const game={w:{time:100},msg:text=>messages.push(text)}
 tickConditions(game,p,1,clock)
 game.w.time+=120;p.chill=COLD-1;tickConditions(game,p,1,clock)
 assert.equal(messages.length,1)
 p.chill=0;tickConditions(game,p,1,clock)
 p.chill=COLD-1;tickConditions(game,p,1,clock)
 assert.equal(messages.length,2)
 assert.ok(messages[1].length<messages[0].length)
})

test('remaining six forged sets have distinct shop homes and working full-set bonuses',()=>{
 const six=['diver','beacon','parade','moose','crease','dairy']
 const ports=new Set(Object.values(makes).map(m=>m.port).filter(Boolean))
 assert.equal(ports.size,12)
 for(const k of six){assert.ok(makes[k].port&&makes[k].price>0&&makes[k].source,k)}
 assert.equal(diveAir(kit('diver')),.5);assert.equal(diveAir(bare()),1)
 assert.equal(steady(kit('parade')),true);assert.equal(quiet(kit('moose')),.5)
 assert.equal(hunger(kit('dairy')),.5)
 assert.ok(blockShare(kit('crease'))<blockShare(bare()))
 assert.ok(blockWidth(kit('crease'))<blockWidth(bare()))
 // Lighthouse Keeper ignores rain/storm chill while dry on land.
 let rainy=0;for(let t=900;t<240e3;t+=2400){if(bite(t,{x:0,z:0})>bite(t,{x:0,z:0},true)){rainy=t;break}}
 assert.ok(rainy>0);assert.ok(coldFor(rainy,{x:0,z:0},kit('beacon'))<coldFor(rainy,{x:0,z:0},bare()))
})

import {workshopAction} from '../server/workshop.js'
import {loadPenalty,heavyPiece} from '../shared/armour.js'
test('Metal splints and the old wood bindings improve the same light pieces',()=>{
 for(const k of armourKeys){
  if(!armour[k].make||heavyPiece(k))continue
  const n=armour[k].at==='body'?2:1
  for(let i=1;i<=15;i++){
   assert.deepEqual(costOf(bare(),k,i,i,true),{['metal'+i]:n,['cloth'+i]:1})
   assert.deepEqual(costOf(bare(),k,i),{['cloth'+i]:n,['wood'+i]:1})
  }
 }
 const g=new World(),p=g.add('f','Fern')
 const b={id:90,x:0,y:1,z:0,r:0,done:true,kind:'cottage',furniture:[{id:21,kind:'tanner',x:0,z:0,r:0}]}
 g.w.province.builds.push(b)
 g.w.workshop.known.hides=true
 p.travel={x:0,y:1,z:.8}
 Object.assign(p.goods,{metal8:2,cloth7:1,wood7:2})
 const act={op:'craft',kind:'jerkin',base:90,id:21,tier:8,binding:7,splints:true}
 for(const change of [{binding:6},{splints:'true'},{kind:'targe'},{}])workshopAction(g,p,{...act,...change})
 assert.equal(p.gear.jerkin,8)
 assert.equal(p.goods.metal8,0)
 assert.equal(p.goods.cloth7,0)
 assert.equal(p.goods.wood7,2)
 p.worn={body:'jerkin'}
 assert.equal(loadPenalty(p),0)
 assert.equal(wearing(p).warm,piecePower('jerkin',1).warm)
})
