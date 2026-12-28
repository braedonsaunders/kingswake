import {carried} from '../shared/goods.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {questAction} from '../server/quests.js'
import {quests,readQuest,place,locate,hospitality,emptyJournal,rewardText} from '../shared/quests.js'
import {shores} from '../shared/realm.js'
import {district} from '../shared/streets.js'
import {supplies} from '../shared/kit.js'
import {attend} from '../shared/attend.js'

function fixture(){
 const messages=[],game=new World(undefined,m=>messages.push(m))
 const p=game.add('birch','Birch'),b=game.add('poppy','Poppy')
 return {game,p,b,messages,w:game.w}
}
const packet=(p,id,op='choose',choice=0)=>({type:'quest',rev:p.quests?.rev||0,id,op,choice})
function stand(game,p,at){
 const {port}=place(at),shore=shores[port]
 if(port==='field')return
 p.travel={x:shore?.landX??0,z:shore?.landZ??0,steps:125}
 // They are where the hour has sent them.
 if(shore)attend(district(game.atlas,shore),game.w.time)
 const {target}=locate(at,p,game.atlas)
 Object.assign(p.travel,{x:target.x,z:target.z,y:target.y??game.atlas.height(target.x,target.z)})
 assert.equal(locate(at,p,game.atlas).here,true,at)
}
function visit(game,p,id,choice=0){
 const {page}=readQuest(id,p.quests||emptyJournal())
 stand(game,p,page.at)
 const action=packet(p,id,'choose',choice)
 game.action(p,action)
 assert.equal(p.quests?.rev,action.rev+1,id+' at '+page.at+' · '+page.choices[choice].label)
 return action
}
function reject(game,p,a){
 const old=JSON.stringify(game.save())
 game.action(p,a)
 assert.equal(JSON.stringify(game.save())===old,true,JSON.stringify(a))
}

test('Each port offers a local start. All speakers, quayside inns and quest targets are in the surveyed world',()=>{
 const {game,p}=fixture()
 const ports=new Set(),names=new Set()
 for(const story of Object.values(quests)){
  assert(!names.has(story.title))
  names.add(story.title)
  ports.add(place(story.pages.start.at).port)
  for(const page of Object.values(story.pages)){
   assert(page.choices.length&&page.task&&page.text&&place(page.at).name)
   stand(game,p,page.at)
  }
 }
 for(const port of Object.values(shores)){
  assert(ports.has(port.id),port.id)
  const at=port.id+'.inn'
  stand(game,p,at)
  const town=district(game.atlas,port)
  assert(!town.blocked(p.travel.x,p.travel.z),port.name)
  p.travel.y-=5
  assert.equal(locate(at,p,game.atlas).here,false)
  p.travel=town.spawn
  assert.equal(locate(at,p,game.atlas).here,false)
 }
})

function routes(story,page='start',path=[]){
 assert(path.length<12,'cyclic story '+story.title)
 return story.pages[page].choices.flatMap((c,i)=>
  c.to?routes(story,c.to,[...path,i]):[[...path,i]])
}

test('Play every fork to the end with surveyed locations and server rewards, then replay stale packets',()=>{
 const {game,p,w}=fixture()
 const endings=new Set()
 let branches=0
 for(const [id,q] of Object.entries(quests)){
  const reached=new Set()
  for(const path of routes(q)){
   const b=p.quests=emptyJournal()
   if(id==='star')b.done.bowls=path[1]===0?[0,0,0,0]:[0,1,0]
   if(id==='crown')b.done.star=[0,1,0]
   if(id==='beacon'){b.done.lamp=[0,0];b.done.bell=[0,0,0]}
   stand(game,p,'west.market')
   Object.assign(p.goods,{food:30,wood:30,ore:30,stone:30});p.gold=30
   p.hp=48;p.food=44;p.justice={record:1}
   p.angling.landed++
   w.province.encounters['road-west']={cleared:true,looted:true}
   w.salvage={ferry:'Birch',moon:'Poppy',west:'Birch'}
   if(id==='charcoal')stand(game,p,'west.road')
   for(const index of path){
    const {page}=readQuest(id,b),choice=page.choices[index]
    reached.add(page)
    const {need}=choice
    p.tool=({roof:'hammer',climb:'hands'})[need]||(['pick','lantern','hands','shovel','hammer'].includes(need)?need:'axe')
    if(need==='landed'||need==='released')p.angling[need]++
    if(need==='logging'||need==='mining')p.skills[need]++
    if(need==='roof')w.province.builds=[{kind:'cottage',r:0,done:true,x:p.travel.x,z:p.travel.z}]
    if(page.at.endsWith('.road'))w.province.encounters['road-'+place(page.at).port]={cleared:true}
    const balances=()=>({...carried(p),marks:p.gold})
    const before=balances(),action=visit(game,p,id,index)
    if(choice.ending){
     assert(choice.after&&choice.give&&!choice.to)
     assert(!rewardText(choice.give).includes('undefined'))
     endings.add(choice.ending)
     for(const [k,v] of Object.entries(choice.give)){
      assert(k==='marks'||Object.hasOwn(supplies,k)||Object.hasOwn(carried(p),k))
      assert.equal(balances()[k],(before[k]||0)+v+(k==='gold'&&choice.give.marks||0)+(k==='marks'&&choice.give.gold||0)-(k==='gold'||k==='marks'?choice.cost?.gold||0:0))
     }
     for(const [k,v] of Object.entries(choice.cost||{}))assert.equal(carried(p)[k],before[k]-v+(k==='gold'?(choice.give.gold||0)+(choice.give.marks||0):0))
    }else{
     assert(choice.note&&!choice.give&&!choice.cost)
     assert.deepEqual(balances(),before)
    }
    reject(game,p,action)
   }
   assert.deepEqual(p.quests.done[id],path)
   assert(!p.quests.open[id]&&!p.quests.track)
   assert.equal(readQuest(id,b).history.length,path.length)
   reject(game,p,packet(p,id))
   branches++
  }
  assert.equal(reached.size,Object.keys(q.pages).length,id)
 }
 assert(endings.size>=69&&branches>endings.size)
})

test('Local choices, private rewards, abandon, save and one inn stay per traveller per port',()=>{
 const {game,p,b,w}=fixture()
 p.first={s:3};game.action(p,{type:'expedition',op:'yard'})
 game.action(p,packet(p,'bowls','track'))
 assert.equal(p.quests.track,'bowls')
 reject(game,p,packet(p,'bowls'))
 game.action(p,{type:'expedition',op:'land'})
 game.action(p,packet(p,'bowls'))
 game.action(p,packet(p,'bowls','abandon'))
 assert.equal(p.quests.track,'')
 assert.deepEqual(p.quests.open,{})
 for(const a of [p,b])visit(game,a,'bowls')
 visit(game,p,'bowls',1)
 visit(game,b,'bowls',0)
 const loaded=new World(JSON.parse(JSON.stringify(game.save())))
 const a=loaded.add('birch','Birch'),c=loaded.add('poppy','Poppy')
 assert.equal(a.quests.track,'bowls')
 const marks=a.gold
 visit(loaded,a,'bowls')
 assert.equal(a.gold,marks+7)
 reject(loaded,c,packet(c,'bowls'))
 c.tool='lantern'
 visit(loaded,c,'bowls')
 visit(loaded,c,'bowls')
 assert.equal(c.gold,3)
 assert.deepEqual(a.quests.done.bowls,[0,1,0])
 assert.deepEqual(c.quests.done.bowls,[0,0,0,0])
 assert.equal(a.gold+c.gold,marks+10)
 for(const traveller of [a,c]){
  assert.equal(hospitality(traveller.quests,'west'),'bowls')
  traveller.hp=50
  reject(loaded,traveller,packet(traveller,'bowls','stay'))
  stand(loaded,traveller,'west.inn')
  loaded.action(traveller,packet(traveller,'bowls','stay'))
  assert.equal(traveller.hp,100)
  traveller.hp=50
  reject(loaded,traveller,packet(traveller,'bowls','stay'))
 }
})

test('No remote choices, forged payout, input coercion, bypassing the watch, borrowing a kill or racing the stores',()=>{
 const {game,p,b,w}=fixture()
 stand(game,p,'west.market')
 for(const id of ['constructor','__proto__','toString',['bowls'],{},null,'star','hook','toll','coals'])
  reject(game,p,packet(p,id))
 for(const choice of [1,'0',[],null,NaN,-1,.5,Infinity])reject(game,p,packet(p,'bowls','choose',choice))
 questAction(game,{...p},packet(p,'bowls'))
 assert(!p.quests)
 p.justice={level:1}
 reject(game,p,packet(p,'bowls'))
 p.justice={until:10}
 reject(game,p,packet(p,'bowls'))
 p.justice={}
 p.tool='sword'
 reject(game,p,packet(p,'bowls'))
 p.tool='axe'
 w.province.justice.alerts=[{port:'west',state:'panic',x:p.travel.x,z:p.travel.z,end:20}]
 reject(game,p,packet(p,'bowls'))
 w.province.justice.alerts=[]
 const marks=p.gold
 game.action(p,{...packet(p,'bowls'),give:{marks:500},ending:'forged',to:'roll'})
 assert.equal(p.gold,marks)
 for(const a of [p,b]){
  if(a===b)visit(game,a,'bowls')
  visit(game,a,'bowls',1)
  visit(game,a,'bowls',1)
  stand(game,a,'west.local')
 }
 p.goods.food=2;b.goods.food=0
 const other=packet(b,'bowls','choose',1)
 game.action(p,packet(p,'bowls','choose',1))
 assert.equal(p.goods.food,0)
 reject(game,b,other)
 visit(game,p,'toll')
 stand(game,p,'west.road')
 reject(game,p,packet(p,'toll'))
 w.province.encounters['road-west']={cleared:true}
 visit(game,p,'toll')
})

test('Survival checks measure personal progress after accepting, even across a reload',()=>{
 const {game,p,b}=fixture()
 p.angling.released=9
 visit(game,p,'veil')
 b.angling.released=15
 stand(game,p,'veil.pier')
 reject(game,p,packet(p,'veil'))
 const restore=new World(JSON.parse(JSON.stringify(game.save())))
 const a=restore.add('birch','Birch')
 reject(restore,a,packet(a,'veil'))
 a.angling.released++
 visit(restore,a,'veil')
 visit(game,b,'coals')
 stand(game,b,'site.swing1')
 reject(game,b,packet(b,'coals'))
 b.skills.logging++
 visit(game,b,'coals')
 assert.equal(b.goods.stew,2)
})

test('Dive notes count the crew’s distinct finds and never consume them. Camp rumours require the actual ashes',()=>{
 const {game,p,w}=fixture()
 stand(game,p,'west.market')
 reject(game,p,packet(p,'soundings'))
 w.salvage={west:'Birch'}
 visit(game,p,'soundings')
 reject(game,p,packet(p,'soundings'))
 w.salvage.moon='Poppy'
 visit(game,p,'soundings')
 reject(game,p,packet(p,'soundings'))
 w.salvage.saint='Birch'
 visit(game,p,'soundings')
 visit(game,p,'soundings',1)
 assert.deepEqual(w.salvage,{west:'Birch',moon:'Poppy',saint:'Birch'})
 w.province.encounters['road-west']={looted:true}
 reject(game,p,packet(p,'charcoal'))
 stand(game,p,'west.road')
 visit(game,p,'charcoal')
})

test('only a tracked rumour can be offered, and the partner chooses to follow their own path',()=>{
 const {game,p,b,messages}=fixture(),share=()=>game.action(p,{...packet(p,'bowls','share'),with:b.id})
 share();assert.ok(!b.rumour)
 visit(game,p,'bowls')
 const gold=b.gold,from=structuredClone(p.quests)
 share();share();assert.equal(b.rumour.id,'bowls')
 assert.equal(messages.filter(m=>m.only===b.id&&m.text?.includes('shared')).length,1)
 assert.ok(!b.quests?.track)
 game.action(b,packet(b,'bowls','track'))
 assert.equal(b.quests.track,'bowls');assert.ok(!b.rumour)
 assert.deepEqual(b.quests.open,{});assert.deepEqual(p.quests,from);assert.equal(b.gold,gold)
 assert.equal(readQuest('bowls',b.quests).page.at,'west.market')
})
