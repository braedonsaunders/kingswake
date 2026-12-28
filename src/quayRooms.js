import './quayRooms.css'
import * as T from 'three'
import {makeFolk} from './folk.js'
import {district} from '../shared/streets.js'
import {hallOf,shop,words} from '../shared/quayRooms.js'
import {makeLake} from './quayLake.js'
import {makeShop,makeScales,makePress,makeGlass,makeFinds} from './quayTrades.js'
import {gazette} from '../shared/gazette.js'
import {quests} from '../shared/questsStories.js'
// The open room across from the inn, once somebody is near enough to look in:
// who keeps it, and the one thing in it that is there to be touched.
const {hypot,sin,cos,abs,atan2,PI}=Math
const makers={lake:makeLake,boats:makeShop,scales:makeScales,press:makePress,glass:makeGlass,finds:makeFinds}
// Somebody else is always in there as well.
const guests={
 lake:q=>[{id:'old',name:'An old pilot',as:'sailor',dye:0x4a5a50,x:q.f*1.35,z:-1.98,a:0,pose:'lean'}],
 boats:q=>[{id:'boy',name:'The apprentice',as:'lass',size:.8,dye:0x8a5a3a,x:q.boat.x+q.f*1.9,z:-2.05,a:0,pose:'tend'}],
 scales:q=>[{id:'hand',name:'A docker',as:'docker',dye:0x6a4a3a,x:q.heap.x+q.f*1.15,z:q.heap.z+.95,a:-q.f*1.1,turns:true}],
 press:q=>[{id:'devil',name:'The printer’s devil',as:'lad',size:.8,dye:0x4b4b52,x:q.stone.x,z:q.stone.z+.85,a:PI,pose:'tend'}],
 glass:q=>[],
 finds:q=>[{id:'guest',name:'A visitor',as:'merchant',dye:0x6b5a3a,x:q.f*1.2,z:1.05,a:PI,turns:true}]
}
export function makeQuayRooms(scene,chart,g){
 let on=null,talking=null,look=-9,hand=-9
 const card=document.body.appendChild(Object.assign(document.createElement('div'),{id:'fingerpost'}))
 const show=o=>{if(!o)return void(card.className='');card.className='on';card.innerHTML=`<small>${o.kind||'&nbsp;'}</small><strong>${o.name}</strong>${o.line?`<p>${o.line}</p>`:''}<i>${o.note}</i>`}
 const send=(type,o)=>g.report(type,o),note=t=>g.note(t),say=(title,line,o)=>g.places.say(title,line,{now:true,urgent:true,...o})
 const halls=chart.ports.map(p=>({port:p,x:p.landX??p.x,z:p.landZ??p.z}))
 function open(port){
  const town=district(chart.source||chart,port),lot=town.lots.find(l=>l.hall);if(!lot)return null
  const h=hallOf(port.id),o=town.world(lot.x,lot.z),e=town.world(lot.x+1,lot.z),turn=-atan2(e.z-o.z,e.x-o.x)
  const root=new T.Group();root.name=h.name;root.position.set(o.x,lot.y,o.z);root.rotation.y=turn;scene.add(root)
  const room={id:port.id,port,h,town,lot,root,plan:lot.hall,w:lot.w,d:lot.d,o,at:(x,y,z)=>({...town.world(lot.x+x,lot.z+z),y:lot.y+y}),local:q=>{const p=town.local(q.x,q.z);return {x:p.x-lot.x,z:p.z-lot.z}}},q=room.plan
  room.folk=makeFolk({root,site:{id:'hall-'+h.id,yaw:turn},toWorld:(x,z)=>town.world(lot.x+x,lot.z+z)},[{id:'keeper',name:h.keeper,as:h.as,dye:h.dye,x:q.keeper.x,z:q.keeper.z,a:q.keeper.a+PI,turns:true,far:34},...guests[h.kind](q).map(o=>({...o,a:o.a+PI,far:30}))])
  room.keeper=room.folk.all[0]
  room.act=makers[h.kind](room,g,{say,send,note,card:show,converse:(node,nodes,pick)=>{talking=room;g.converse({id:'hall-'+h.id,name:h.name},{id:'keeper',face:room.keeper,pick,talk:{name:h.keeper+', '+h.title.toLowerCase(),title:h.name,nodes:{first:nodes[node],...nodes}}},node)},paper:()=>paper(room)})
  return room
 }
 function close(){if(!on)return;on.act.dispose();on.folk.dispose();on.root.removeFromParent();on=null;show(null)}
 // --- every frame ------------------------------------------------------------------
 function update(dt,camera,night=0){
  const t=g.clock,eye=camera.position
  if(t-look>.4){
   look=t;let best=null,d=74;for(const s of halls){const k=hypot(s.x-eye.x,s.z-eye.z);if(k<d+130&&k<204){const town=district(chart.source||chart,s.port),l=town.lots.find(l=>l.hall);if(!l)continue;const p=town.world(l.x,l.z),e=hypot(p.x-eye.x,p.z-eye.z);if(e<d&&abs(eye.y-l.y)<30){d=e;best=s.port}}}
   if(on&&(!best||best.id!==on.id)&&(best||hypot(on.o.x-eye.x,on.o.z-eye.z)>86))close()
   if(!on&&best&&d<40)on=open(best)
  }
  if(!on)return
  on.folk.update({t,g,camera,night});const q=g.walker,far=hypot(on.o.x-eye.x,on.o.z-eye.z)
  if(far<22&&q)on.act.update(dt,camera,t);else if(card.className)show(null)
 }
 // --- with E --------------------------------------------------------------------------
 const eye=new T.Vector3(),dir=new T.Vector3(),v=new T.Vector3()
 function inside(){const q=g.walker;if(!on||!q||q.swim||q.deck||q.lift||g.p.flight||abs(q.y-on.lot.y)>1.6)return null;const p=on.local(q);return abs(p.x)<on.w/2&&abs(p.z)<on.d/2+.9?p:null}
 // Whichever of these points is being looked at, if any of them is.
 const aim=(list,reach,least)=>{
  const q=g.walker;eye.set(q.x,q.y+1.67,q.z);dir.set(cos(q.pitch||0)*sin(q.yaw),sin(q.pitch||0),-cos(q.pitch||0)*cos(q.yaw));let best=null,most=least
  list.forEach((p,i)=>{const w=on.at(...p);v.set(w.x-eye.x,w.y-eye.y,w.z-eye.z);const flat=hypot(v.x,v.z),l=v.length();if(flat>reach||l<.01)return;const k=v.dot(dir)/l;if(k>most){most=k;best={i,k}}})
  return best
 }
 function near(){
  if(!inside())return null
  const act=on.act.near(aim);if(act?.v>=1||act?.busy)hand=g.clock;if(act?.v>=3||act?.busy)return act
  const s=aim([[on.plan.keeper.x,1.5,on.plan.keeper.z],[on.plan.keeper.x,1.1,on.plan.keeper.z]],3.6,.93)
  if(s&&!(act&&act.v>=1.5&&s.k<.985))return {v:1.4,...on.at(on.plan.keeper.x,0,on.plan.keeper.z),text:on.h.keeper+'  ·  '+on.h.title,go:talk}
  return act
 }
 // --- a word with whoever keeps it ------------------------------------------------------
 const mine=id=>g.p.halls?.[id],book=()=>g.p.halls||{}
 function menu(r){
  const {h}=r,kind=h.kind,n=(g.p.places?.length||0)+(g.p.sights?.length||0)+(g.p.odd?.length||0)+(g.p.echoes?.length||0)-(book().told||0)
  return [kind==='lake'&&{say:n>0?`I have been to some places <span class="lr-note">${n} new since you last said</span>`:'I have been to some places',op:'report'},{say:{lake:'How does it work?',boats:'What do I do?',scales:'How does one weigh a thing?',press:'What goes in it?',glass:'How is it done?',finds:'What am I looking at?'}[kind],to:'how'},{say:{lake:'Who made it?',press:'Is any of it true?'}[kind]||'Tell me about this place',to:'house'}].filter(Boolean)
 }
 function pages(r){
  const {h}=r,a=h.keeper.split(' ')[0]==='Sister'?h.keeper:h.keeper.split(' ')[0],back=[{say:'And another thing',to:'menu'}],page=(text,o={})=>({text,leave:'Take your leave',choices:back,...o}),yard=g.w.province?.halls?.[h.id],left=shop.planks-(yard?.n||0)
  const how={
   lake:`“Look at it. That is all,” says ${a}. “Whatever you look at, it will tell you what it is. If you want to go there, put a pin in your chart. The brass pins, you have found. The <i>bone</i> ones, you have not. And if you have been somewhere since I saw you last, there is a crown in it for each. Somebody has to do the walking.”`,
   boats:`“You push the plane. You stop at the chalk line,” says ${a}. “Not before the chalk line. Not after the chalk line. Three good ones make a plank, and ${yard?.n?`she only wants ${left>1?words[left]+' more':'one more'}`:'twelve planks make a boat'}. There are two crowns in every plank, and a drink in the last one.”`,
   scales:`“That goes on the left. These go on the right, until it hangs level,” says ${a}. “One, three, nine and twenty-seven. If you have put on too much, you can put one in on the <i>other</i> side, with the thing itself. People never think of that. They go home.”`,
   press:`“Whatever happened,” says ${a}. “You ink it, you run it in, you pull the bar. Then there it is in black and white, and it <i>has</i> happened. That is all history is. It’s a very heavy bar.”`,
   glass:`“You gather some on the pipe. You blow. You fill that ring,” says ${a}, “and then you <i>stop.</i> That is the difficult part. Everybody can blow. What we are short of, on this lake, is people who can stop.”`,
   finds:`“Things. In a row,” says ${a}. “Pick one up. I’ll tell you what the three people told me, and you tell me who was lying. So far you know ${book().knows?.length?words[book().knows.length]:'none'} of them. There are ten.”`
  }[h.kind]
  const m=menu(r);return {first:page(h.hello,{choices:m}),again:page(h.again,{choices:m}),menu:page('“Well?”',{choices:m}),how:page(how),house:page(h.house),
   none:page(`“Where?” says ${a}. You think about it. “No, you <i>told</i> me about those,” says ${a}, kindly.`),paid:page(r.paid||'',{tail:r.tail})}
 }
 function chat(node){
  const r=talking||on,h=r.h
  g.converse({id:'hall-'+h.id,name:h.name},{id:'keeper',face:r.keeper,pick:c=>{if(c.op!=='report')return false;send('hall',{op:'report'});return true},talk:{name:h.keeper+', '+h.title.toLowerCase(),title:h.name,nodes:pages(r)}},node)
 }
 function talk(){talking=on;const been=mine(on.h.id)?.n;send('hall',{op:'hello'});chat(been?'again':'first')}
 // --- tomorrow’s paper ---------------------------------------------------------------------
 function paper(r){
  const friend=(g.players||[]).find(p=>p.id!==g.p.id)?.name,tales=Object.fromEntries(Object.entries(quests).map(([k,s])=>[k,s.title])),p=gazette(r.id,g.p,g.w,{friend,tales}),col=(s,n)=>`<h${n}>${s.head}</h${n}><h5>${s.sub}</h5>`
  g.print(`<article class="gz"><header><span>Day ${p.day}</span><h1>${p.title}</h1><span>${p.price}</span><em>“${p.motto}”</em></header>
   <section class="gz-lead">${col(p.first,2)}<div><figure><img src="/art/cards/${p.first.pic}.webp" alt=""></figure><p>${p.first.body}</p></div></section>
   <aside><section>${col(p.second,3)}<p>${p.second.body}</p></section><section><h4>Weather</h4><p>${p.weather}</p></section></aside>
   <footer><section><h4>Letters</h4><p>${p.letter}</p></section><section><h4>Notices</h4><p>${p.adverts.join('<br>')}</p></section><section><h4>Correction</h4><p>${p.wrong}</p></section></footer></article>`)
 }
 function event(m){
  if(!on||m.id!==on.id)return
  if(m.op==='report'){
   talking=on;if(!m.n)return chat('none')
   const a=on.h.keeper.split(' ')[0];on.paid=m.n===1?`You tell ${a} about it. It takes a while. There is a great deal of pointing. A new brass pin goes in, very gently, with a thumb.`:`You go through them one at a time, and ${a} puts in the pins. There are ${words[m.n]||m.n} of them. By the end there is a small crowd at the door, and somebody has fetched a chair for you.`
   on.tail='+'+m.gold+(m.gold>1?' crowns':' crown')+'  ·  A crown for every place';g.sound?.play('coin',.8);return chat('paid')
  }
  if(m.gold&&m.by!==undefined?m.by===g.p.id:m.gold)g.sound?.play('coin',.7)
  if(m.op==='plank'&&m.by===g.p.id)note('+'+m.gold+' crowns  ·  '+(m.last?'She is finished':m.n+' of '+shop.planks+' planks'))
  on.act.event(m)
 }
 return {update,near,event,inside,get busy(){return !!on?.act.busy},
  // Work for both hands. Whatever was in them can wait on its hook.
  get free(){return !!on&&(on.act.busy||g.clock-hand<1.1)},get on(){return on},close,state:()=>on&&{id:on.id,...on.act.state()}}
}
