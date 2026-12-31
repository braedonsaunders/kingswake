import {crest} from './bandColours.js'
import {safe} from './townBook.js'
import {byRoad} from '../shared/marches.js'
import {factions,companyVoice,companies,lastFlags} from '../shared/factions.js'
// Grubb & Company, as they look from the shore: who is coming and how far off
// they are, what he says when he is spoken to, and what is hung up afterwards.
import {whereIs} from '../shared/holds.js'
import {boatAt,gone,listed} from '../shared/getaway.js'
import {scoutNote,assaults,captain,pages,said,aloud,counted,cards,earshotOf,inWords} from '../shared/raids.js'
const {sin,cos,atan2,hypot,round,max,min,abs}=Math
const winds=['north','north-east','east','south-east','south','south-west','west','north-west']
const far=d=>d<950?round(d/50)*50+' m':(d/1000).toFixed(1)+' km'
export function makeRaids(g){
 let odds=null,sent=-9,result
 const me=()=>g.walker||g.p.ship,holds=()=>g.w.province?.holds||[],call=h=>{const c=g.hearths?.[h.id]?.call;return c?.k==='raid'?c:null}
 const men=c=>(g.w.province.enemies||[]).filter(e=>c.men.includes(e.id)),bossOf=c=>g.w.province.enemies?.find(e=>e.id===c.boss)
 const ask=(h,say)=>g.report?.('hold',{hold:h.id,op:'raid',say})
 // Whichever of them is nearest, of the towns that are being called upon.
 function under(chase=false){
  const q=me()
  if(!q)return null
  let best=null,r=earshotOf
  for(const h of holds()){
   const d=g.hearths?.[h.id],c=d?.call,b=d?.boat
   // A boat with our goods takes priority, even after the fight ends.
   if(chase&&b?.out&&b.got&&!b.sunk){
    const at=boatAt(b,g.w.time),range=hypot(at.x-q.x,at.z-q.z)
    if(range<=gone+100)return {h,b,at,d:range}
   }
   if(c?.k!=='raid'||c.st==='over')continue
   const dist=hypot(h.x-q.x,h.z-q.z)
   if(dist<r){r=dist;best={h,c,d:dist}}
  }
  return best
 }

 // ---- A word with the captain -----------------------------------------------
 function at(){
  const q=g.walker,u=q&&!q.swim&&under();if(!u||u.c.st!=='talk')return null
  const e=bossOf(u.c);if(!e)return null
  const dx=e.x-q.x,dz=e.z-q.z,r=hypot(dx,dz);if(r>6||r>1&&(dx*sin(q.yaw)-dz*cos(q.yaw))/r<.5)return null
  return {...u,e}
 }
 const facts=({h,c})=>({men:c.size,souls:g.hearths[h.id].folk.length,price:c.price,settle:c.settle,gold:Math.floor(h.stock.gold),town:h.name,n:c.n,won:c.won,retire:c.retire})
 function talk(u=at(),node){
  if(!u)return
  const f=factions[u.c.faction],grubb=f.id==='grubb',o=facts(u),nodes=Object.fromEntries(Object.entries(pages(o)).map(([k,p])=>[k,{...p,choices:p.choices.filter(c=>!c.off)}]))
  if(!o.retire){
   const peace={say:'Let us have a day of peace.',op:'peace'}
   if(grubb)nodes.first.choices.push(peace)
   else nodes.first={text:'“'+f.quip+'”',tail:assaults[u.c.stage].hint,choices:[peace,...o.gold>=o.price?[{say:'Pay '+o.price+' crowns',op:'pay'}]:[],{say:'Count how many of us there are.',op:'count'},{say:'You will have to take it.',op:'fight'}],leave:'Wait'}
  }
  if(u.c.stage)nodes.first.tail='Refuse openly to keep the prize. Strike during talks and they keep the purse.'
  nodes.said={text:grubb?said[odds?.k]||'':'They take the crowns and leave.',leave:odds?.k==='settle'?'Goodbye, Captain':'Good day, Captain'}
  if(odds?.ok!==undefined)nodes.counted=odds.ok?{...counted(odds,true),leave:'Good day, Captain'}:{...counted(odds,false),choices:[{say:'What would it cost to skip today?',to:'price'},{say:'Then you will have to take it.',op:'fight'}],leave:'Keep him waiting'}
  if(!grubb&&nodes.counted)nodes.counted=odds.ok?{text:'They count the watch and turn back.'}:nodes.first
  ask(u.h,'hear');odds&&(odds.u=u)
  g.converse({id:'raid',name:u.h.name},{id:grubb?'grubb':'envoy',face:g.actorOf?.(u.e.id),talk:{name:u.e.name,title:f.name,nodes},pick:c=>{
   if(c.to){ask(u.h,'hear');return false}
   if(!c.op)return false
   ask(u.h,c.op);if(['fight','no','take','peace'].includes(c.op)){g.resume?.();if(grubb&&c.op==='fight')g.sound?.words?.(aloud.fight,{by:captain,secs:4})}
   return true
  }},node||'first')
 }
 const label=u=>u.c.retire?captain+'  ·  By himself today':u.e.name+'  ·  Hear their terms'

 // ---- Where to run -----------------------------------------------------------
 const spot={}
 function pin(h){
  const c=call(h),q=me();if(!c||!q||c.st==='over')return null
  const company=factions[c.faction].name
  if(c.st==='sail'){if(!c.seen)return null;const b=g.holds?.live.get(h.id)?.boat;return {x:b?.x??h.x,z:b?.z??h.z,y:b?3:undefined,name:c.retire?'A borrowed boat':company,text:'They are rowing in. '+(c.retire?'There is only one of them.':'Meet them on the shore'+(g.p.ship?.active?', or stop them on the way':''))}}
  const e=bossOf(c);if(c.st==='line'||c.st==='talk')return e&&{x:e.x,z:e.z,y:(e.y||0)+2,name:e.name,text:c.st==='line'?'They are lining up':c.retire?'He would like a word':(c.until-g.w.time>0?(c.stage?'Strike now and lose the purse · ':'Hear their terms · ')+max(1,Math.ceil((c.until-g.w.time)/10)*10)+' s left':'Time is up')}
  let best,score=Infinity,left=0,guard
  for(const e of g.w.province.enemies||[]){
   if(e.calm||!c.men.includes(e.id))continue
   if(e.id===c.escort)guard=e
   left++
   const v=hypot(e.x-q.x,e.z-q.z)-(e.load?24:0)-(e.boss?4:0)
   if(v<score){score=v;best=e}
  }
  if(c.rally&&guard)return {x:guard.x,z:guard.z,y:(guard.y||0)+2,name:'The guard has taken command',text:'Stagger the guard or bring him to half health.'}
  if(guard&&e&&hypot(e.x-guard.x,e.z-guard.z)<2.6&&!best?.load)return {x:guard.x,z:guard.z,y:(guard.y||0)+2,name:company+' · '+left+' left',text:'Stun the guard or draw him away from the envoy.'}
  if(!best)return c.st==='go'?{name:company,text:'They are going home'}:null
  return {x:best.x,z:best.z,y:(best.y||0)+2,name:company+' · '+left+' left',text:best.load?'That one has a sack. Hit him and he drops it':c.escort?'Keep them off the store. Break the guard and the envoy.':'Keep them off the store. If their leader goes down, they all go home'}
 }
 // For the corner of the screen, at home and on the way there.
 function guide(){
  const u=under(true)
  if(!u){
   if(result&&performance.now()<result.until)return result
   return null
  }
  if(u.b){
   const {h,b,at,d}=u
   return {name:h.name,target:{x:at.x,z:at.z,y:2.4},title:b.k==='raid'?'The raiders’ boat':'The thieves’ boat',text:'They have '+listed(b.got)+'. Hit the rowers or sink the boat'+(d>90?'  ·  '+far(d):'')}
  }
  if(u.d>150){if(!u.c.seen||u.c.st==='go')return null;return {name:u.h.name,target:{x:u.h.x,z:u.h.z},title:u.c.retire?'Somebody at '+u.h.name:'Raiders at '+u.h.name,text:far(u.d)+' from here'}}
  const p=pin(u.h);return p&&{name:u.h.name,target:p.x===undefined?null:p,title:p.name,text:p.text}
 }

 // ---- What is said about it --------------------------------------------------
 const word=(t,o)=>t.replace(/\{(\w)\}/g,(m,k)=>o[k]??''),upper=t=>t[0].toUpperCase()+t.slice(1)
 function event(m){
  if(m.ev==='fallen'){
   const f=factions[m.faction]
   const place=byRoad.get(m.camp)?.name,who=m.by===g.p.id?'You':g.w.roll?.[m.by]||'A traveller'
   const title=m.last?'All five flags are down':f.name+' have fallen'
   const text=m.last?'No company remains to raid the lake.':'Their colours fly at every town board.'
   result={title,text,until:performance.now()+20000}
   g.sound?.play('bell-ship',.85)
   const flags=m.last?companies.map(crest).join(' '):crest(f)
   const note=safe(who)+' took the last flag of '+f.name.replace(/^The /,'the ')
   g.places.say(title,lastFlags[f.id],{kind:flags+'<br>Day '+m.day+(place?' · '+place:''),big:true,time:12,now:true,urgent:true,note})
   return
  }
  const h=holds().find(h=>h.id===m.id),q=me();if(!h||!q)return
  if(m.ev==='said'||m.ev==='counted'){const u=at()||odds?.u||{h,c:call(h),e:bossOf(call(h)||{})};odds={...m,k:m.k};if(u.c)talk(u,m.ev==='said'?'said':'counted');return}
  const d=hypot(h.x-q.x,h.z-q.z);if(d>earshotOf)return
  const k=m.down===1?'One of them is having a lie-down in the ferns. ':m.down?inWords(m.down)+' of them are having a lie-down in the ferns. ':''
  const o={t:h.name,m:inWords(m.men||0),n:m.took&&upper(m.took),l:m.took?' '+upper(m.took)+' went along with them, in the confusion.':'',k:m.ev==='some'?m.down===1?'is one of them':'are '+inWords(m.down).toLowerCase()+' of them':k,f:upper(far(d))+' '+winds[round(atan2(q.x-h.x,h.z-q.z)/(Math.PI/4)+8)%8]}
  const say=(key,x={})=>g.places.say(word(cards[key][0],o),word(cards[key][1],o),{kind:h.name,time:7,now:true,...x})
  const f=factions[m.faction]
  if(m.ev==='land'&&f&&d<90){
   const crew=men(call(h)||{men:[]}),hand=crew.find(e=>!e.boss)||crew[0]
   if(hand){
    const {who,event}=companyVoice(f.id,'bargain',hand.id)
    g.sound?.bark?.(who,event,{by:f.name,id:hand.id,at:hand,rank:3,r:90})
   }
  }
  if(m.ev==='soon'){
   const a=assaults[m.stage]
   g.sound?.play(['gull','bell-alarm','wood','horn','bell-alarm','horn','victory'][m.stage],.8)
   return g.places.say(a.sign,f.name+' · '+(m.first?'Tomorrow. Talk for peace or make the captain yield.':scoutNote(m)||a.hint),{kind:h.name,note:'Town book · Factions',time:8,now:true})
  }
  if(m.ev==='wall')return g.places.say(m.torch?'A torch at the wall':m.ram?'Ram at the wall':m.ladder?'Ladder going up':'The fuse is lit','Hit the carrier at the wall.',{kind:h.name,urgent:true,time:4,now:true})
  if(m.ev==='blast'||m.ev==='burn'){g.sound?.play(m.ram?'wood':'horn',.8);return g.note?.(m.ev==='burn'?'Their supplies have burned.':'They are through the wall!')}
  if(m.ev==='rally'){
   g.sound?.play('horn',.65)
   return g.note?.('The envoy yielded. Stagger the guard to break the line.')
  }
  if(m.ev==='war'&&m.broken)return g.places.say('Parley broken','The company keeps the purse. You can still win the flag.',{kind:h.name,urgent:true,now:true,time:4})
  if(m.ev==='peace')return g.note?.('A day of peace with '+f.name)
  if(['won','bluff','sunk','spilt'].includes(m.ev)){
   const title=m.ev==='bluff'?'They believed you':m.ev==='sunk'?'Boat sunk':m.ev==='spilt'?'Goods recovered':'Town defended'
   const prize=m.broken?'Parley broken · No purse':'+'+m.gold+' crowns'
   const text=(m.thanks?'Thanks to '+safe(m.thanks)+' · ':'')+prize+' · '+(m.flags>1?m.flags+' flags at the board':'First flag at the board')
   result={title,text,until:performance.now()+15000}
   g.sound?.play('victory',.8)
   const line=f?.id==='grubb'?word(cards[m.ev][1],o):f.name+' left their flag behind.'
   return g.places.say(title,line,{kind:h.name,big:true,urgent:true,now:true,time:9,note:text})
  }
  if(f&&f.id!=='grubb'){
   const words={sight:'Their boat is heading for the landing.',late:'They are almost ashore.',far:'Their boat is coming.',land:'Hear their terms on the shore.',war:'They are after the store.',yield:'Their leader has yielded.',paid:'They took the crowns and turned back.',away:'Stop the boat. They have '+m.took+'.',lost:'They took '+m.took+'.',some:'They took '+m.took+'.'}
   if(words[m.ev]){
    g.sound?.play('horn',.74)
    return g.places.say(f.name,words[m.ev],{kind:h.name,now:true,time:7})
   }
  }
  if(['sight','late','far'].includes(m.ev)){
   if(m.retire){if(m.ev!=='far')say('retire',{kind:'On the water'});return}
   g.sound?.play(m.ev==='sight'?'bell-alarm':'horn',.9);if(m.ev==='far')setTimeout(()=>g.sound?.play('horn',.6),1900)
   say(m.ev,{kind:m.ev==='far'?'Raiders':'On the water',urgent:true,note:m.ev==='far'?'They land in about '+max(1,round(m.secs/60))+' min':'',time:8});return
  }
  if(d>240&&!['won','bluff','some','lost','sunk','spilt','away'].includes(m.ev))return
  if(m.ev==='land')say('land',{urgent:true,note:'Go and talk to him, or do not'})
  if(m.ev==='war'){if(m.why!=='fight')g.sound?.words?.(aloud[m.why==='struck'?'struck':'impatient'],{by:captain,secs:4});g.places.say(cards.war[0],'',{kind:h.name,urgent:true,time:2.4,now:true});g.sound?.play('horn',.7)}
  if(m.ev==='yield'){say('yield',{urgent:true,time:3.6});g.sound?.play('success',.8)}
  if(m.ev==='shut')g.note?.('One of them could not find a way in')
  if(m.ev==='away'){say('away',{kind:'Raiders',urgent:true,time:6});g.sound?.play('horn',.7)}
  if(['paid','settle','took','no'].includes(m.ev))say(m.ev,{time:7})
  if(m.ev==='some'||m.ev==='lost')say(m.ev,{kind:'Raided',urgent:true,time:9,note:(m.thanks?'Thanks to '+safe(m.thanks)+' · ':'')+'Take the Magpie on the lake, and it comes home'})
 }
 return {at,label,talk,pin,guide,event,under}
}
// ---- What he leaves behind --------------------------------------------------
// His flag: grey, with a sack on it, and a stitched-up corner. They hang one
// under the other on a pole by the board with the name.
export function trophies(m,n,x=1.75,z=0,ground=0){
 if(!n)return
 const top=ground+2.5+n*.62
 m.tube('oak',0x8d7a62,[[x,ground-.4,z],[x+.02,top*.5,z],[x,top+.14,z]],t=>.05-.018*t,8);m.round('brass',0xd9b45a,x,top+.12,z,.045,.09,.01,8)
 m.cord([[x+.05,top-.02,z+.05],[x+.07,ground+1.0,z+.06]],.008)
 for(let i=0;i<n;i++){
  const y=top-.08-i*.62,W=.82,H=.5,nx=10,ny=5,seed=i*2.3,at=(u,v)=>{const k=u*u;return [x+.055+u*W*(1-.05*k),y-v*H-.1*k-.02*sin(u*7+seed),z+.05+k*.12*sin(u*6.2+seed)+.02*sin(v*5+u*9+seed)]}
  const tone=(u,v)=>i%2===0&&u>.8&&v>.66?0x84633f:v<.1||v>.9?0x55544f:0x85837a
  for(let j=0;j<ny*2;j++)for(let k=0;k<nx*2;k++){
   const u=k/(nx*2),v=j/(ny*2),U=(k+1)/(nx*2),V=(j+1)/(ny*2),a=at(u,v),b=at(U,v),c=at(U,V),d=at(u,V),col=tone((u+U)/2,(v+V)/2),s=.86+.12*sin((u*7+seed))
   m.face('canvas',col,a,d,c,b,s);m.face('canvas',col,b,c,d,a,s*.9)
  }
  // The sack, sewn on to both sides: a round belly, a tied neck, and a frill. It
  // goes with every fold of the cloth.
  const girth=[[-.15,.088],[-.125,.066],[-.1,.04],[-.075,.026],[-.05,.04],[-.02,.075],[.02,.104],[.07,.124],[.12,.126],[.16,.112],[.185,.085],[.2,.045]],wide=q=>{let i=1;while(i<girth.length-1&&girth[i][0]<q)i++;const [a,A]=girth[i-1],[b,B]=girth[i];return A+(B-A)*(q-a)/(b-a)}
  for(const f of [1,-1]){
   const p=(x,q)=>{const o=at(.5+x*f/W,.47+q/H);return [o[0],o[1],o[2]+.007*f]},rows=26,cols=6
   for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const q=-.15+.35*j/rows,Q=-.15+.35*(j+1)/rows,w=wide(q),v=wide(Q),u=2*k/cols-1,U=2*(k+1)/cols-1,tied=q>-.094&&q<-.066;m.face('canvas',tied?0x8e3324:0xefe6cc,p(u*w,q),p(u*v,Q),p(U*v,Q),p(U*w,q),tied?.9:1.12-.16*abs(u+.2))}
  }
 }
}
