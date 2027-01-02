import {tales,signals} from '../shared/officers.js'
import {officerKind} from '../shared/cast.js'
import {introduction,reply} from '../shared/peopleTalk.js'
import {answerFlag,shipReplies} from '../shared/officerTalk.js'
import {townJobs} from '../shared/townJobs.js'

import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readdirSync,readFileSync,statSync} from 'node:fs'
import {script,shouts,cast,unspoken} from '../tools/audio/script.mjs'
import {bank,captions,fade,lineKey,Lru,moods,patience,plain,sets,speakerOf,Stage,story,takesOver,tavern,title,troupe,Turns,watchVoice} from '../src/soundbank.js'
import {Director} from '../src/audioDirector.js'
import {caveById} from '../shared/caves/index.js'
import {cartPose} from '../shared/caves/rails.js'
import {inSeason,Sound} from '../src/audio.js'
import {watches} from '../shared/justice.js'

const home=new URL('../public/sound/',import.meta.url),file=k=>new URL(k+'.mp3',home)
const list=k=>JSON.parse(readFileSync(new URL(k+'/index.json',home)))
const tree=(dir='')=>readdirSync(new URL(dir,home),{withFileTypes:true}).flatMap(e=>e.isDirectory()?tree(dir+e.name+'/'):[dir+e.name])

test('every written line and every cry is recorded, by the right person',()=>{
 const {lines,barks,ext}=list('voice'),used=new Set()
 assert.equal(ext,'webm')
 const recorded=name=>{
  const path='voice/'+name
  const clip=path+'.'+ext
  used.add(clip)
  return existsSync(new URL(clip,home))
 }
 for(const {id,key,clips} of script()){
  if(unspoken.test(id)){assert.ok(!lines[key],id+' has its voice: take it off the list');continue}
  assert.ok(lines[key],'No recording of '+id)
  assert.deepEqual(lines[key].map(c=>c[2]),clips.map(c=>c.who),id)
  for(const [name,seconds] of lines[key]){
   assert.ok(seconds>.2&&recorded(name),name)
  }
 }
 assert.equal(Object.keys(lines).length,script().filter(l=>!unspoken.test(l.id)).length,'The index holds lines that are no longer in the game')
 for(const {who,event,file:name,text} of shouts()){
  // Cross Wake's strangers and the two rewritten boat calls await recording.
  // Once a take exists, require its new words and the matching file.
  const pending=name.includes('/gpowder')||name==='bark/folk-4/talk-10'||name==='bark/qc-don/bump-4'
  if(pending&&!barks[who]?.[event]?.some(c=>c[0]===name))continue
  assert.ok(barks[who]?.[event]?.some(c=>c[0]===name&&c[2]===text)&&recorded(name),name)
 }
 for(const name of tree('voice/'))if(/\.(mp3|webm)$/.test(name))assert.ok(used.has(name),'Nobody says '+name)
})
test('every effect, bed, track and stinger exists and nothing is left over',()=>{
 const fx=list('fx'),music=list('music'),names=new Set()
 for(const [k,s] of Object.entries(bank))for(const f of s.of)assert.ok(fx[f]?.at?.length,k+' plays '+f)
 for(const keys of Object.values(sets))for(const k of keys)assert.ok(bank[k],k)
 for(const [k,s] of Object.entries(fx)){
  names.add('fx/'+k+'.mp3');assert.ok(existsSync(file('fx/'+k)),k)
  if(s.loop)assert.ok(s.loop[1]-s.loop[0]>4,k+' is too short to repeat')
  else s.at.forEach(([a,n],i)=>assert.ok(n>.03&&(!i||a>=s.at[i-1][0]+s.at[i-1][1]),k+' '+i))
 }
 const tracks=[...Object.values(moods).flatMap(m=>[...m.tracks,m.hit]),...Object.values(tavern).flat()].filter(Boolean)
 const code=readFileSync(new URL('../src/audioDirector.js',import.meta.url),'utf8')+readFileSync(new URL('../src/audio.js',import.meta.url),'utf8')
 for(const [k] of code.matchAll(/(?<=')st-[a-z]+/g))tracks.push(k)
 for(const k of tracks)assert.ok(music[k]>2&&existsSync(file('music/'+k)),k)
 for(const k of Object.keys(music))names.add('music/'+k+'.mp3')
 for(const k of tree())if(k.endsWith('.mp3')&&!k.startsWith('voice/'))assert.ok(names.has(k),k+' is not used')
 const size=tree().reduce((n,k)=>n+statSync(new URL(k,home)).size,0)/1e6
 // Fetched one at a time as they are wanted, so this only guards the download as a whole.
 // The people of three hundred villages and camps have a voice each, greetings and all, and the orcs
 // have 56 MB more, the other peoples another 100.
 assert.ok(size<650,size+' MB of sound')
})
test('every bed and key the game asks for is known',()=>{
 const fx=list('fx'),text=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')
 const director=text('src/audioDirector.js')
 for(const [,k] of director.matchAll(/put\('([a-z-]+)',(?!\d*\.?\d+\)?;?\)?$)/g))assert.ok(fx[k]?.loop||bank[k],k)
 for(const [,k] of director.matchAll(/emit\('([a-z-]+)'/g))if(!k.endsWith('-'))assert.ok(bank[k],k)
 for(const f of [...readdirSync(new URL('../server/',import.meta.url)).map(f=>'server/'+f),'src/main.js','src/navy.js','src/swimming.js','src/crossing.js','src/marketBook.js','src/jobBook.js','src/workshop.js'].filter(f=>f.endsWith('.js')))
  for(const [,k] of text(f).matchAll(/(?:\bsound(?:\?\.|\.)(?:play|near)(?:\?\.)?\(|\bsound\(|\bsound:)'([a-z]+)'/g))assert.ok(bank[k]||story[k],f+' asks for '+k)
})
test('everybody who can be asked to speak has something to say',()=>{
 const {barks}=list('voice'),code=readFileSync(new URL('../src/audioDirector.js',import.meta.url),'utf8')
 for(const who of ['bosun','topman','gunner'])for(const [,events] of code.matchAll(new RegExp("(?:crew|bark)\\('"+who+"',([^{)]*)","g")))
  for(const [,k] of events.matchAll(/'([a-z]+)'/g))assert.ok(barks[who][k]||Object.keys(barks[who]).some(q=>q.startsWith(k)),who+' '+k)
 for(const [,k] of code.matchAll(/bark\('captain','([a-z]+)'/g))for(const who of troupe.captain)assert.ok(barks[who][k]?.length,who+' '+k)
 for(const [,k] of code.matchAll(/bark\((?:kind|'bandit'),'([a-z]+)'/g))if(!['strike','patrol'].includes(k))for(const who of troupe.bandit)assert.ok(barks[who][k]?.length,who+' '+k)
 for(const who of troupe.folk)for(const k of ['greet','drawn','relief','rain','storm','night','talk','boat'])assert.ok(barks[who][k]?.length,who+' '+k)
 for(const port of Object.keys(watches))for(const k of ['patrol','strike','hurt'])assert.ok(barks[watchVoice[port]][k]?.length,port)
 for(const who of Object.keys(barks))assert.ok(cast[who],who)
 for(const k of Object.keys(patience))assert.ok(Object.values(barks).some(b=>b[k]),k)
 assert.equal(speakerOf('bandit',6),'bandit-3');assert.equal(speakerOf('Nell Hake'),'Nell Hake')
})
test('the key of a line follows its words, not its markup',()=>{
 assert.equal(lineKey('“Mind  the gap.”'),lineKey('Mind the <b></b>gap.'))
 assert.notEqual(lineKey('Mind the gap.'),lineKey('Mind the gap!'))
 assert.notEqual(lineKey('Mind the gap.','watch-fort'),lineKey('Mind the gap.'))
 assert.equal(plain('“One.” She left. “Two.”'),'“One.” She left. “Two.”')
})
test('variants all come round and never repeat at once',()=>{
 const turns=new Turns(),got=[]
 for(let i=0;i<600;i++)got.push(turns.next('k',5))
 got.forEach((v,i)=>assert.ok(!i||v!==got[i-1]))
 for(let v=0;v<5;v++)assert.ok(got.filter(x=>x===v).length>85)
 assert.equal(turns.next('one',1),0)
 for(let i=0,last;i<50;i++){const v=turns.next('two',2);assert.notEqual(v,last);last=v}
})
test('the more important speaker cuts in and others wait only so long',()=>{
 const stage=new Stage(1),talk={rank:3},cry={rank:1},order={rank:2,wait:2},alarm={rank:4}
 assert.deepEqual(stage.ask(talk,0),[])
 assert.equal(stage.ask(cry,0),null);assert.equal(stage.ask(order,0),null)
 assert.deepEqual(stage.ask(alarm,1),[talk])
 assert.equal(stage.next(1),undefined)
 stage.leave(alarm);assert.equal(stage.next(1.5),order)
 stage.leave(order);assert.equal(stage.next(1.6),undefined)
 stage.ask(talk,2);stage.ask({...order},2);stage.leave(talk);assert.equal(stage.next(5),undefined)
 const a={rank:3,group:'page'},b={rank:3,group:'page'}
 stage.ask(a,6);assert.deepEqual(stage.ask(b,6),[a]);assert.deepEqual(stage.on,[b])
 const two=new Stage(2)
 assert.ok(two.ask({rank:1},0)&&two.ask({rank:1},0)&&!two.ask({rank:1},0))
})
test('the oldest sounds leave memory first',()=>{
 const store=new Lru(100)
 store.put('a',1,40);store.put('b',2,40);store.get('a');store.put('c',3,40)
 assert.equal(store.get('b'),undefined);assert.equal(store.get('a'),1);assert.equal(store.size,80)
 store.put('job',4);store.put('d',5,90);assert.equal(store.get('job'),4);assert.equal(store.size,90)
})
test('street captions keep names and ranks but hide shared recording IDs',()=>{
 for(const part of ['elf-m1','dwarf-old','orc-lead12','gral-young','krell-x1','vesk-f3','folk-1'])assert.equal(title(part),'',part)
 assert.equal(title('Ivy Insole'),'Ivy Insole')
 assert.equal(title('watch-quay'),'Watch')
})
test('captions keep every word and follow the speech',()=>{
 for(const {clips} of script())for(const c of clips){
  const rows=captions(c.text,10)
  assert.equal(rows.map(r=>r.text).join(' ').replace(/\s+/g,' '),c.text.replace(/\s+/g,' '))
  rows.forEach((r,i)=>assert.ok(r.at>=0&&r.at<10&&(!i||r.at>rows[i-1].at)))
 }
})
test('sound fades and dulls with distance',()=>{
 for(let d=0,last={gain:2,tone:1e6};d<=60;d+=5){const at=fade(d,60);assert.ok(at.gain<last.gain||at.gain===0);assert.ok(at.tone<=last.tone);last=at}
 assert.equal(fade(61,60).gain,0)
})
test('the score takes over for danger and lets quiet tracks finish',()=>{
 assert.ok(takesOver('calm','skirmish','reeds'));assert.ok(!takesOver('calm','night','reeds'))
 assert.ok(!takesOver('sea','skirmish','iron'));assert.ok(takesOver('skirmish','calm','bramble'));assert.ok(!takesOver('sail','sail','leeward'))
})
test('the engine is silent and harmless without a browser',()=>{
 const sound=new Sound({volume:50,music:50})
 sound.unlock();sound.volume();sound.play('page');sound.near('dig',{x:0,z:0},{x:1,z:1});sound.mix(null);sound.clash({kind:'hurt'});sound.bark('bosun','brace')
 assert.equal(sound.talking,false)
})

// A listener that writes down what it is asked for.
function ear(){
 const log=[],note=(...a)=>{log.push(a);return true}
 return {log,ear:{x:0,y:1.6,z:0,yaw:0},master:{},emit:(k,o)=>note('emit',k,o),bark:(who,event,o)=>note('bark',who,event,o),say:(text,o)=>note('say',text,o),
  warm(){},score:{sting:k=>note('sting',k)},heard:(kind,...k)=>log.some(e=>e[0]===kind&&k.every((v,i)=>e[i+1]===v))}
}
const ship=()=>({id:1,sail:0,anchor:true,oars:0,brace:0,repair:0,fire:0,hp:155,ready:{left:0,right:0,deck:0,stern:0},ammo:'round',order:'sheet',fit:{stern:'fog'},known:['west'],active:true,port:'west'})
const voyage=()=>({mode:'nav',day:1,pace:0,helm:{x:0,z:0,yaw:0,speed:6,length:14},p:{id:1,x:0,y:0,z:0,hp:100,ship:ship()},players:[],
 weather:{rain:0,storm:0,flash:0},w:{time:10,fleet:{enemies:[],events:[]},province:{enemies:[],builds:[]}}})
test('a challenge gives the named captain the hail and the guns',()=>{
 const sound=ear(),d=new Director(sound),g=voyage()
 sound.game=g
 const foe={id:-4,hp:100,x:0,z:-200,hull:'swift',hunt:'raid'}
 g.w.fleet.enemies=[foe]
 d.look(g)
 foe.ruse={hands:[1]}
 d.seen=0
 g.w.fleet.events=[{n:1,id:foe.id,kind:'gun',bank:'left',i:0,x:0,z:-200}]
 d.look(g)
 assert.ok(!sound.heard('bark','captain'))
})
test('the crew answers orders and reports what happens',()=>{
 const sound=ear(),d=new Director(sound),g=voyage(),foe={id:-4,hp:100,x:0,z:-200,hull:'swift',tactic:'Closing',company:1}
 sound.game=g
 assert.equal(d.look(g).mood,'sail')
 g.p.ship={...g.p.ship,anchor:false};d.look(g);assert.ok(sound.heard('bark','bosun','weigh')&&sound.heard('emit','anchor-raise'))
 g.p.ship={...g.p.ship,sail:3};d.look(g);assert.ok(sound.heard('bark','bosun','sail3')&&sound.heard('emit','sail'))
 g.w.fleet.enemies=[foe];assert.equal(d.look(g).mood,'sea');assert.ok(sound.heard('bark','captain','hail')&&sound.heard('bark','topman','enemy'))
 g.w.fleet.events=[{n:1,id:1,kind:'gun',bank:'left',i:0,x:0,z:0}];d.seen=0;d.look(g);assert.ok(sound.heard('bark','gunner','left'))
 g.p.ship={...g.p.ship,brace:9,ready:{...g.p.ship.ready,left:14}};d.look(g);assert.ok(sound.heard('bark','bosun','brace'))
 g.w.time=15;d.look(g);assert.ok(sound.heard('bark','gunner','readyleft'))
 g.w.fleet.enemies=[];g.w.fleet.events=[{n:2,id:-4,kind:'sink',x:0,z:-200}];d.look(g)
 assert.ok(sound.heard('bark','topman','sunk')&&sound.heard('sting','st-victory'))
 assert.equal(d.look(g).mood,'sea','the battle music holds for a moment')
 g.weather={rain:1,storm:.9,flash:.5};const {plan}=d.look(g)
 assert.ok(plan['rain-canvas']&&plan.gale&&plan.swell&&!plan['rain-roof']);assert.ok(log(sound,'emit').some(k=>k.startsWith('thunder')))
})
const log=(sound,kind)=>sound.log.filter(e=>e[0]===kind).map(e=>e[1])
test('under way the water never drowns the ship, and no beach is heard in the middle of the lake',()=>{
 const sound=ear(),d=new Director(sound),g=voyage(),sea={nearest:()=>({x:9e4,z:9e4,d:9e4}),water:()=>true,height:()=>-9},deep={chart:sea},real=performance.now;let clock=real.call(performance);sound.game=g
 performance.now=()=>clock
 try{
 const at=speed=>{g.helm={...g.helm,speed};let most={};for(let i=0;i<40;i++){clock+=430;const {plan}=d.look(g,deep);for(const k in plan)most[k]=Math.max(most[k]||0,plan[k])}return most}
 for(const speed of [3,7,12,17,26]){const p=at(speed);assert.ok(!p.shore,'surf at '+speed);assert.ok((p.bow||0)+(p.wash||0)<.37,speed+' '+JSON.stringify(p));if(speed<13)assert.ok(p.bow+p.wash<p.timbers+p.rigging)}
 const bank=x=>({chart:{...sea,height:u=>u>x?2:-9,water:u=>u<=x}}),hears=o=>new Director(sound).look(g,o).plan
 g.helm.speed=0;assert.ok(!hears(bank(3)).shore,'nor from a deck that lies against one')
 // On foot it is there within a few steps of the edge. It used to follow anybody over low ground.
 g.mode='play';g.helm=null;g.walker={x:0,y:.4,z:0,yaw:0}
 assert.ok(hears(bank(-1)).shore>.15);assert.ok((hears(bank(-5)).shore||0)<.1)
 for(const far of [-9,-30,-90])assert.ok(!hears(bank(far)).shore,'surf '+-far+' m from the water')
 }finally{performance.now=real}
})
test('bandits notice, fight and fall, and the watch speaks with its own voice',()=>{
 const sound=ear(),d=new Director(sound),g=voyage()
 sound.game=g
 g.mode='play';g.helm=null;g.walker={x:0,y:3,z:0,yaw:0}
 const foe={id:'cinder-1',kind:'bandit',group:'cinder',hp:62,x:4,y:3,z:0,target:0,wind:0}
 g.w.province.enemies=[foe]
 assert.equal(d.look(g).mood,'skirmish')
 g.w.province.enemies=[{...foe,target:1}];d.look(g);assert.ok(sound.heard('bark','bandit','spot'))
 assert.ok(d.blow({kind:'heavy',id:1,enemy:'cinder-1',at:{x:4,y:4,z:0},n:20}));assert.ok(sound.heard('emit','flesh')&&sound.heard('emit','thump')&&!sound.heard('emit','clash'),'cloth does not ring')
 g.w.province.enemies=[{...foe,id:'cinder-2',kind:'captain'}];d.blow({kind:'heavy',id:1,enemy:'cinder-2',at:{x:4,y:4,z:0},n:20});assert.ok(sound.heard('emit','clash'),'a breastplate does');g.w.province.enemies=[foe]
 assert.ok(d.blow({kind:'parry',id:1,enemy:'cinder-1',at:{x:0,y:4,z:0}}));assert.ok(sound.heard('emit','parry'))
 d.blow({kind:'counter',id:1,enemy:'cinder-1',at:{x:4,y:4,z:0},fatal:true});assert.ok(sound.heard('emit','last-blow'),'the last of a band goes down to a sound of its own')
 g.players=[{id:1,justice:{line:'Ease the string. There’s no hunting here.',silence:20,port:'thorn',level:0},district:'thorn'}]
 d.look(g);d.look(g)
 const said=sound.log.filter(e=>e[0]==='say');assert.equal(said.length,1);assert.equal(said[0][2].voice,'orc-f4')
 assert.equal(said[0][1],g.players[0].justice.line)
 g.players[0]={id:1,justice:{line:'That’s better. Go in peace.',silence:20,port:'west',level:0},district:'west'}
 d.look(g)
 assert.equal(sound.log.filter(e=>e[0]==='say').at(-1)[2].voice,'watch-quay')
})
test('a bear that has noticed you is a held note, and one that is coming is a fight',()=>{
 const sound=ear(),d=new Director(sound),g=voyage();sound.game=g
 g.mode='play';g.helm=null;g.walker={x:0,y:3,z:0,yaw:0};g.w.province.enemies=[]
 let near=false;g.wild={fierce:()=>near}
 const calm=d.look(g).mood;assert.ok(!['tension','beast','skirmish'].includes(calm))
 near=true;assert.equal(d.look(g).mood,'tension');near=false
 const bear={id:'h/0',kind:'bear',beast:true,hp:166,x:14,y:3,z:0,target:1}
 g.w.province.tracks={'h/0':bear};assert.equal(d.look(g).mood,'beast')
 g.w.province.tracks={'h/0':{...bear,hp:0}};d.look(g);assert.ok(sound.heard('sting','st-victory'))
 g.w.province.tracks={'d/0':{...bear,kind:'deer',target:0,hp:20}};d.game.clear();assert.notEqual(d.beasts(g,g.walker,g.w.province,1),'fight')
})
test('doors, inns and nightfall are heard',()=>{
 const sound=ear(),d=new Director(sound),g=voyage(),b={id:9,kind:'cottage',done:true,x:9,y:3,z:0,r:0,joinRev:1,joinery:{n:{kind:'door',open:false}}}
 sound.game=g;g.mode='play';g.helm=null;g.walker={x:0,y:3,z:0,yaw:0};g.w.province.builds=[b];g.day=.05
 const at=d.look(g);assert.equal(at.mood,'night');assert.ok(at.plan.crickets&&!at.plan.birds&&at.outdoors)
 g.w.province.builds=[{...b,joinRev:2,joinery:{n:{kind:'door',open:true}}}];d.look(g);assert.ok(sound.heard('emit','door'))
 g.w.province.builds=[{...b,joinRev:3}];d.look(g);assert.ok(sound.heard('emit','door-shut'))
 g.walker.x=9;assert.ok(d.look(g).room>0,'a room has its own echo')
 g.swimmer={submerged:true};assert.ok(d.look(g).plan.deep)
})
test('a shot is a crack nearby and a rumble far away',()=>{
 const sound=ear(),d=new Director(sound)
 d.shot('cannon',{x:20,z:0});assert.deepEqual(log(sound,'emit'),['cannon-near'])
 sound.log.length=0;d.shot('cannon',{x:400,z:0});assert.deepEqual(log(sound,'emit'),['cannon-far'])
 sound.log.length=0;d.shot('cannon',{x:140,z:0});assert.deepEqual(log(sound,'emit'),['cannon-near','cannon-far'])
})

test('a line that names the time of day is only said at that time',()=>{
 const at=h=>((h-6.2+24)%24)*100+2400
 for(const [text,yes,no] of [['Afternoon. Fresh off the boat, are you?',[13,16],[21,8,2]],['Morning! Or near enough.',[7,11],[15,23]],['[cheerful] Good evening to you.',[18,23],[9]],['You’ll want to double that mooring before tonight.',[9,18],[22,3]],['Mind the rope there.',[1,9,20],[]]]){
  for(const h of yes)assert.ok(inSeason(text,at(h)),text+' at '+h)
  for(const h of no)assert.ok(!inSeason(text,at(h)),text+' at '+h)
 }
})

test('nobody smells snow in July',()=>{
 const july={time:3000},january={time:3000+6*12*2400}
 for(const text of ['[softly] There’s a ring round the moon. Snow, my mother would say.','Hello there. You look half frozen.']){assert.ok(!inSeason(text,july.time,july),text);assert.ok(inSeason(text,january.time,january),text)}
 assert.ok(inSeason('Mind the rope there.',july.time,july))
})
test('a mine is heard for as long as something in it runs, and the captain has words of his own',()=>{
 const c=caveById.get('westbay'),heard=[],d=new Director({emit:(k,o)=>heard.push([k,o])}),pump=c.pumps[0],lift=c.lifts[0],door=c.doors[0],rail=c.rails[0]
 const caves={westbay:{carts:{},lifts:{},pumps:{},fuses:{}}},st=caves.westbay,g={w:{time:100,province:{caves}}}
 const listen=(x,z,now)=>{const plan={};d.underground(g,c,{x,y:c.y,z},(k,v,at)=>{plan[k]={v,at}},now);return plan}
 assert.deepEqual(listen(c.x+pump.at[0],c.z+pump.at[2],1),{})
 st.pumps[pump.id]=true;st.fuses[door.id]=108
 const by=listen(c.x+pump.at[0],c.z+pump.at[2],2);assert.ok(by['mine-pump'].v>.3&&by['mine-fuse'])
 g.w.time=109;assert.ok(!listen(c.x,c.z,3)['mine-fuse'],'burnt out')
 const at=[c.x+lift.x,c.z+lift.z];st.lifts[lift.id]={y:lift.y1};listen(...at,4);st.lifts[lift.id]={y:lift.y1-.3}
 assert.ok(listen(...at,4.1)['mine-winch']);assert.ok(listen(...at,4.3)['mine-winch']);assert.ok(!listen(...at,5.2)['mine-winch'],'stopped')
 st.carts[rail.id]={s:4,v:5};const cart=cartPose(c,rail,st);assert.ok(listen(cart.x,cart.z,6)['ride-board'].at.x===cart.x)
 const {barks}=JSON.parse(readFileSync(new URL('voice/index.json',home))),camp=readFileSync(new URL('../server/outlaws.js',import.meta.url),'utf8')
 for(const [,k] of camp.matchAll(/call\(game,c,'(\w+)'/g))if(!['freed','winded'].includes(k))for(const who of troupe.bandit)assert.ok(barks[who]['camp-'+k]?.length,who+' has no words for '+k)
 for(const k of ['keep','gate','mouth','depot','wreck'])for(const who of troupe.captain)assert.ok(barks[who]['camp-'+k]?.length,who+' '+k)
})

test('a muted pier still has captions without starting a bed or a score',()=>{
 const sound=new Sound({mute:true,volume:60,music:40})
 const events=[]
 const filter={setTargetAtTime(){}}
 Object.assign(sound,{master:{},ctx:{state:'running',currentTime:4},crewVoices:{watch(){}},
  director:{look:()=>({plan:{shore:1},spots:{},mood:'menu'})},
  spelled:{beds:p=>events.push(p.shore)},waterFilter:{frequency:filter},duck:{gain:filter},hush:{gain:filter},world:{gain:filter},
  hall(){},turn(){},score:{tick:(m,v)=>events.push(v),play:(b,v)=>events.push(v)},
  bed(k){events.push(k);return this.loops[k]={v:1}}})
 sound.mix()
 assert.deepEqual(events,[1,0,0])
 sound.options.mute=false
 sound.mix()
 assert.deepEqual(events.slice(3),[1,.4,.4,'shore'])
})

test('each officer keeps a voice at the rail, in the hold and after taking a prize',()=>{
 const lines=new Map(script().map(l=>[l.key,l.clips])),voices=new Set()
 function hear(officer){
  const p={deck:1,officer,kind:officerKind(officer)},c=introduction(p)
  assert.equal(c.name,officer.name)
  assert.equal(cast[c.voice][1],p.kind==='deckhand'?'f':'m',c.name)
  for(let times=0;times<3;times++){
   const {text,line}=reply(p,{...c,times}),clips=lines.get(lineKey(line||text,c.voice))
   assert.equal(clips?.[0].who,c.voice,text)
   if(text.includes('Boot Heel'))assert.ok(!clips[0].text.includes('Boot Heel'))
  }
  return c.voice
 }
 for(const [people,names] of Object.entries(tales)){
  for(const [name] of names){
   const voice=hear({name,people,origin:'Hired'})
   assert.ok(!voices.has(cast[voice][0]),name);voices.add(cast[voice][0])
   assert.equal(hear({name:name+' of Crow',people,origin:'Freed',from:'Boot Heel'}),voice)
  }
  hear({name:'Half Hitch',people,origin:'Prize',from:'Boot Heel'})
  const hand={name:names[0][0],people,origin:'Hired'}
  for(const officer of people==='human'?[hand,{name:'Fen Rook',people,origin:'Chain'}]:[hand]){
   const voice=hear(officer)
   for(const signal of signals){
    const s={officers:{captain:officer},escort:2,uid:4,x:105,z:99,signal,flagAt:11},mark={},heard=[]
    for(const time of [10.9,11,11.1,12.7,13]){
     if(time===13)s.flagAt=13
     answerFlag(mark,s,{p:{id:2},w:{time},sound:{say:(text,o)=>{
      assert.deepEqual(o.at,{x:s.x,y:4,z:s.z})
      assert.equal(o.voice,voice)
      assert.equal(lines.get(lineKey(text,voice))?.[0].who,voice)
      heard.push(text)
     }}})
    }
    assert.deepEqual(heard,shipReplies(people,signal))
   }
  }
 }
 for(const job of townJobs.filter(j=>j.kind==='hunt'))
  for(const text of [job.offer,...job.steps.map(s=>s.text),job.after])assert.ok(lines.has(lineKey(text)),job.id)
})

test('setting the stroke in a row-skiff calls for oars, even when the pilot goes straight to full speed',()=>{
 const sound=ear(),d=new Director(sound),g=voyage()
 sound.game=g
 Object.assign(g.p.ship,{hull:'skiff',anchor:false})
 g.weather.rain=.5
 const {plan}=d.look(g)
 assert.ok(plan.rain&&plan['rain-water']&&!plan['rain-canvas'])
 for(const sail of [0,3,2,1,0]){
  Object.assign(g.p.ship,{sail,burst:sail===3})
  d.look(g)
 }
 assert.ok(sound.heard('bark','bosun','oars'))
 assert.ok(!sound.heard('emit','sail')&&!sound.heard('emit','furl'))
 for(let i=0;i<=3;i++)assert.ok(!sound.heard('bark','bosun','sail'+i))
})
test('the watch tutor rings steel without the raiders calling for an attack',()=>{
 const sound=ear(),d=new Director(sound),g=voyage()
 sound.game=g
 g.mode='play';g.helm=null;g.walker={x:0,y:3,z:0,yaw:0}
 const trainer={id:22,trainer:1,kind:'outrider',x:1,y:3,z:0,target:1,wind:0,hp:100}
 g.w.province.enemies=[trainer]
 d.look(g)
 trainer.wind=g.w.time+1
 d.look(g)
 d.blow({kind:'parry',master:true,id:1,enemy:22,at:trainer})
 assert.ok(sound.heard('emit','parry')&&sound.heard('emit','draw-point'))
 assert.ok(!sound.heard('bark','bandit'))
})
