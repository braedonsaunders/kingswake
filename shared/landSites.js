import {houseDog} from './residents.js'
import {landPlaces} from './landPlaces.js'
import {room,block} from './plan.js'
import {levelled} from './wayPlans.js'

const destination=new Map(landPlaces.map(t=>[t.id,t]))
const base={x:0,z:0}
const labels={post:'Letter post',bear:'Bear sign',survey:'Lot line',rack:'Shoe rack',house:'Road house',line:'Washing line',yard:'Timber yard',camp:'Bush camp',outcrop:'Exposed rock',stack:'Cordwood',antler:'Shed antler',pail:'Whitewash',wheel:'Lost wheel'}
const hands=new Set('Della Ivy Lo Fern Bess Vi Alma Clara Molly Nora Dot Polly Ida Alice Winnie May Cora Elly Flo Jane Dinah Miss Ruth Bea Jenny Addie Lettie Eda Adèle Edie Mina Romy Nell'.split(' '))
const tones=[0x79423a,0x315f65,0x975729,0x3a5844,0x654560,0x405877,0x88492c]
const replies={
 ridge:'A clear space between the trees. Sit a moment and let the far shore come into focus.',
 swans:'You stay on the dry side of the reeds. The first thing to move is your reflection.',
 muskrat:'A still patch among the reeds. Watch for the first ripple. The longer you sit, the more you see.',
 'two-tall-men':'Six feet four, and six feet nine. Somebody has added “Take off the hat and try again.”',
 crosswind:'The top one points west, the bottom one east. A pencil note says to split the difference.',
 'high-seat':'A little more light gets through the branches up here. The seat has been worn smooth by somebody else’s trousers.',
 forecast:'“Wet rag, rain. Dry rag, fair. No rag, wind.”',
 'wolf-weather':'Two short strokes for the pack. A long one for the fellow who tried to answer and swallowed a fly.',
 'off-duty':'“Half past four. No fire. Lost one biscuit to the relief.”',
 'fire-at-dusk':'The last three fires have gone out at precisely the same hour. All due west.',
 'one-good-throw':'Forty yards, says the chalk. From here to the post is a good six feet.',
 'the-bear-chair':'Six feet standing. Seven on his toes. Eight if you count the bit of my coat he still has.',
 'a-hair-in-the-honey':'One pot, one lid, two pounds of honey. Under the total a paw has signed in full.',
 'moss-level':'DO NOT STEP OFF. On the other sole, ESPECIALLY HERE.'
}
export function buildLandTalk(t){
 const p=t.people[0]
 if(t._h&&!t._loaded&&!t.text)return {name:p?p.name+', '+p.trade:t.name,voice:p?.name,nodes:{},_slim:true}
 const page=talk(t)
 if(!t.big&&t.id==='elevens'){
  const first=page.nodes.first
  first.text+='<br><br>How many cars on one siding?'
  first.choices.splice(1,0,{say:'All twenty-two.',to:'short'},{say:'Ten.',to:'short'})
  page.nodes.short={text:'The tally will not balance. Split the train evenly.'}
 }
 return page
}
export function hydrateLandSite(s,d){
 const t=s.land;if(!t||!d)return
 t.text=d.text||'';s.line=t.text
 const p=t.people[0]
 if(p){if(d.say!=null)p.say=d.say;if(d.want!=null)p.want=d.want}
 t._loaded=true
 for(const m of s.marks){
  if(m.id==='trail'){m.read=[s.name,t.text];delete m._slim}
  else if(m.id==='look'||m.id==='keeper'){m.talk=buildLandTalk(t)}
  else if(m.id==='ledger'&&p){m.read=[t.name,'<b>'+p.name+'</b> · '+p.trade+'<br><br>Wanted here: '+p.want+'.<br>'+t.action.label+'.'];delete m._slim}
 }
}
function talk(t){
 const p=t.people[0],a=t.action,k=t.kind,to=destination.get(a.target)
 const choice={say:a.label,to:'done',cost:a.type==='work'?a.need:undefined,give:a.give,once:a.once,
  heard:to&&['land.'+to.id],sound:({smithy:'hammer',yard:'saw',mill:'saw',chest:'chest',line:'cloth',well:'coin',wheel:'creak',stack:'chop'})[k]||'page'}
 const result=to?'You mark <b>'+to.name+'</b> on the chart.':a.type==='bed'?'“Through the door, on your left. Leave the coverlet.”':a.type==='view'?replies[t.id]:a.type==='work'?'The work is done. You take your share.':'You stow it away.'
 const story=t.invented?t.text:'<i>'+(t.community?'◆ ':'')+t.year+'</i><br>'+t.text+(p?'<br><br><i>In the game</i>':'')
 // The history stays on the page. Only the keeper's own words are spoken.
 return {name:p?p.name+', '+p.trade:t.name,voice:p?.name,nodes:{
  first:{text:story+(p?'<br><br>“'+p.say+'”':''),line:p?.say,choices:[{...choice,...(a.type==='view'?{heal:10}:{})},{say:'Leave.',leave:true}]},
  done:{text:result,line:a.type==='bed'?result.slice(1,-1):undefined,end:true}}}
}
function watchDeck(s){
 const deck={x:5.3,z:-3.6,y:10.01},foot={x:5.3,z:-1.22,y:0}
 s.floors.push({...deck,w:2.5,d:2.5})
 s.solids.push(block(base,deck.x,deck.z,3.13,3.6,deck.y))
 for(const f of [-1,1])s.solids.push(block(deck,f*1.07,0,.13,2.2,1.02),block(deck,0,f*1.07,2.2,.13,1.02))
 s.marks.push({id:'up',...foot,reach:1.86,label:'Climb the lookout ladder',sound:'wood',go:{...deck,yaw:Math.PI}},
  {id:'down',...deck,reach:2,label:'Climb down',sound:'wood',go:{...foot,yaw:Math.PI}})
}
function plan(t,i){
 const {x,y,z,yaw,big,name,kind:k}=t,kind=labels[k]||k[0].toUpperCase()+k.slice(1),p=t.people[0]
 const seed=Array.from(t.id).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,7),dye=tones[seed%tones.length]
 const s={id:'land.'+t.id,land:t,seed,dye,build:'land',way:true,small:true,name,kind,far:kind,line:t.text,x,y,z,yaw,r:big?15:6,tall:big?8:4,view:big?470:85,
  ...levelled(t,big?20:6,big?18:5,{fall:big?4:3}),dirt:big?[[0,2,0,8,1.5],[-4,3.5,5,3.5,2.2]]:[[0,0,0,2,.75]],gate:t.distance<60?[0,big?8:2,big?1.45:.68]:null,
  rooms:[],floors:[],solids:[],folk:[],marks:[]}
 if(t.community){
  // No building or find here. Read the published account from the trail.
  s.name+=' ◆'
  s.dirt=[];s.gate=null
  s.marks.push({id:'trail',x:0,y:0,z:0,reach:4,label:t.action.label,read:[s.name,t.text],...(t._h&&!t.text?{_slim:true}:{})})
  return s
 }
 if(!big){
  const [w,d,h]=({ballot:[1.6,.93,1.51],shelf:[2.14,.54,2],siding:[4.5,1.84,2.66],lookout:[3.31,.24,1.1],quarry:[3.78,1.94,1.82],cairn:[1.66,1.41,1.93],sack:[1.16,1.01,1.2],steps:[2.32,2.16,1.32],pit:[3.24,2,1.2],hide:[2.9,1.92,2.29],platform:[3.76,1.72,1.2],frame:[3.86,.32,2.7],walk:[3.76,1.72,1.2],crib:[3.4,1.9,1.04],gear:[2,.8,1.92],sugar:[1.9,1.8,1.32],sleigh:[3.86,1.56,.94],tower:[2.32,2.52,6],stall:[2.6,1,2.5],slate:[2.5,.26,2.1],pump:[2.1,.7,1.74],kiln:[3.1,3.1,2.6],hoist:[2.8,1.7,3],camp:[3.5,1.3,1],gate:[3.2,.32,1.76],bog:[3.65,1.65,.32],foundation:[3.8,2.18,.82],slide:[3.84,1.84,1.6],target:[1.48,.34,2.16],bench:[2.65,.58,.64],stump:[.85,.8,.7],wagon:[3.4,1.75,1.55],well:[1.7,1.7,2],stack:[3,.85,1.3],outcrop:[3.5,2,1.5],line:[4,.15,2],rack:[3,.28,1.5],bear:[2.2,.82,1.65],chest:[1.3,.8,.8],antler:[.62,.56,.5],wheel:[1.6,.45,1.4],pail:[2.5,.32,1]})[k]||[.6,.55,2.3]
  if(k==='hide'){
   s.solids.push(block(base,0,-.8,2.7,.12,1.52))
   for(const f of [-1,1])s.solids.push(block(base,1.31*f,0,.14,1.65,2.16),block(base,f*1.01,.78,.62,.12,1.36))
  }else s.solids.push(block(base,0,0,w,d,h))
  s.marks.push({id:'look',x:0,y:0,z:d/2+.52,reach:2.7,label:'Inspect '+name,talk:buildLandTalk(t)})
  return s
 }
 const lodge=t.action.type==='bed',shed=['yard','mill','camp','smithy','kiln','lime','shed','depot','brickworks'].includes(k)
 const w=6.8+(seed%5)*.5,d=5.6+(seed%3)*.65,H={x:-3.6,z:-3.65+.46*(seed%5),w,d,h:shed?3.05:2.8,y:.1,top:3.3,doors:[{side:'f',at:0,w:shed?2.2:1.65}]},R=room(H)
 s.house=H
 if(k==='tower')s.tall=15
 if(t.id==='flour-by-the-turn')s.beasts=[{kind:'horse',x:5,z:-3.8,a:1.6,size:.88,r:.35,graze:true}]
 s.log=!['rose','mackey','curl'].includes(t.id)&&((shed&&k!=='smithy')||t.id==='telegram'||i%3===0)
 s.counter=2.65+seed%6*.6
 s.awning=k==='house'||k==='stall'||!shed&&seed%3===1
 s.board=k==='house'||seed%3===0
 if(k==='inn')s.beasts=[{kind:'horse',x:7.9,z:.13,a:-.6,size:.86,coat:'roan',graze:true}]
 s.dirt.push([H.x,H.z+d/2,H.x,3.4,1.12],[4,3,4,-3,1.5])
 s.floors.push(R.floor)
 s.shape.push(R.cut)
 s.rooms.push(R.dark)
 // By the corner of the house, clear of the counter.
 s.beasts=houseDog('homestead',s.beasts||[],H.x+w/2+1.4,H.z+d/2+.9)
 s.solids.push(...R.solids,block(H,0,-d/2+.58,3.8,.88,1),block(H,-w/2+1,0,1.2,2.35,1),block(H,w/2-.7,-.4,.94,1.3,2.7),
  block(base,s.counter,3.6,2,.8,.92),block(base,-5.8,7,5.6,.18,s.board?2:1.15))
 if(seed%2)s.solids.push(block(base,6.3,7,4.6,.18,1.15))
 else s.solids.push(block(base,8.6,4.25,.18,5.5,1.15))
 const kiln=['kiln','lime','brickworks'].includes(k)
 if(k==='tower')watchDeck(s)
 else s.solids.push(block(base,5.3,-3.6,kiln?6.6:6,kiln?3.6:3,kiln?3:2))
 const pose=k==='smithy'?'hammer':k==='yard'||k==='mill'?'saw':kiln?'tend':'tally'
 if(s.awning)for(const f of [-1,1])s.solids.push(block(base,s.counter+f*1.64,3.6,.14,.14,2.8))
 const worker={id:'keeper',name:p.name,x:s.counter,z:2.78,y:0,a:0,as:hands.has(p.name.split(' ')[0])?['crone','goodwife','maid','deckhand'][seed%4]:shed?'smith':['elder','merchant','clerk','rover'][seed%4],dye,pose,turns:true,holds:k==='smithy'?[[-1,'hammer',0,-.14,0,0,.24,0,1.1]]:pose==='saw'?[[-1,'saw',0,-.1,0,0,.2,0,1]]:undefined}
 s.folk.push(worker)
 s.marks.push({id:'keeper',x:worker.x,z:worker.z,y:0,reach:3.3,label:'Talk to '+p.name,talk:buildLandTalk(t)})
 if(lodge)s.marks.push({id:'bunk',x:H.x-w/2+2,z:H.z,y:H.y,reach:1.8,label:'Rest here',talk:{name:'A clean bunk',nodes:{first:{text:'The sheets smell of wood smoke.',choices:[{say:'Sleep until morning.',bed:true,leave:true},{say:'Get up.',leave:true}]}}}})
 else s.marks.push({id:'ledger',x:H.x,z:H.z-d/2+1.6,y:H.y,reach:1.85,label:'Read the order book',read:[name,'<b>'+p.name+'</b> · '+p.trade+'<br><br>Wanted here: '+p.want+'.<br>'+t.action.label+'.'],...(t._h&&!t.text?{_slim:true}:{})})
 return s
}
export const landSites=landPlaces.map(plan)
