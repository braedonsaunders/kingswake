import {suppliesAt} from '../shared/goods.js'
// Talking to the people of your town, the book it is kept in, and the page of
// the survey that shows what can be built there and what the ground is like.
import './holds.css'
import {DAY,buildsOf,grades,traits,wants,jobs,helper,goalsOf,census,partOf,holdAt,holdError,layOfLand,slotsOf,reach} from '../shared/holds.js'
import {works,groups,roleOf,tentOf,hasDoor} from '../shared/works.js'
import {doorway} from '../shared/foundation.js'
import {wanted,offer,asks,runs,whereBarge,bestLoad,spare,hold as full,farthest} from '../shared/barges.js'
import {wareNames} from '../shared/afloat.js'
import {plans,distance,goods} from '../shared/rules.js'
import {pieces} from '../shared/carpentry.js'
import {work,times,news,replies,holdVoice} from '../shared/holdTalk.js'
import {roomNews} from '../shared/rooms.js'
import {nearbyGrove} from '../shared/grove.js'
import {icon} from './icons.js'
import {makeTownBook,safe,firstOf} from './townBook.js'
import {helloOf,dayOf,gifts,asks as favours} from '../shared/townLife.js'
import {inside} from '../shared/rules.js'
import {forecast} from '../shared/skies.js'
const {max,min,round,floor,ceil,hypot,sin,cos}=Math
const any=l=>l[floor(Math.random()*l.length)]

export function makeHoldBook(g,{modal,resume,note,send,mode,btn,stock,chart,dialog:pageIs}){
 let open=0,picked=0,page='',sending=null,lay=null,layAt='',turnNo=0
 const met=new Set(),said=new Map(),grown=new Map()
 const $=id=>document.getElementById(id),dialog=()=>$('dialog')
 const hold=id=>g.w.province.holds?.find(h=>h.id===id),data=id=>g.hearths?.[id]
 const d_=h=>data(h.id)||{folk:[]}
 const near=()=>{const q=g.walker;return q&&holdAt(g.w.province,q.x,q.z)}
 const state=h=>census(g.w.province,h,data(h.id)?.folk||[],h.stock,chart())
 // Any building of a town, the ones people drew for themselves as well.
 const placeOf=q=>{const h=q.j&&g.w.province.holds?.find(h=>data(h.id)?.folk.includes(q));return h&&buildsOf(g.w.province,h,chart()).find(b=>b.id===q.j)},called=b=>b.name||plans[b.kind].name
 const jobName=q=>{const b=placeOf(q);return b?jobs[roleOf(b).job]:helper}
 const jobKey=q=>{const b=placeOf(q);return b?roleOf(b).job:'helper'}

 // ---- Talking ---------------------------------------------------------------
 function talk(who){
  if(who.q.kid){send('hold',{hold:who.hold,op:'tag',id:who.q.id});return}
  open=who.hold;picked=who.q.id;turnNo=0
  send('hold',{hold:open,op:'talk',id:picked});g.talking='hold.'+picked
  say('hello',who)
 }
 function say(key,who){
  const h=hold(open),q=data(open)?.folk.find(q=>q.id===picked);if(!h||!q)return resume()
  who??=g.holds.live.get(open)?.folk.get(picked)&&{f:g.holds.live.get(open).folk.get(picked),q}
  const wish=wants[q.w],part=partOf(g.w.time),job=jobKey(q),new_=!q.met&&!met.has(q.id),answers=[]
  let text=''
  const pick=l=>l[(q.s+floor(g.w.time/60)+turnNo)%l.length]
  let spoken=''
  if(key==='hello'){
   const t=state(h),fresh=said.get(q.id)||{},once=k=>{if(fresh[k]&&g.clock-fresh[k]<400)return false;fresh[k]=g.clock;said.set(q.id,fresh);return true}
   if(new_){spoken=traits[q.t].line;text=`${helloOf(q)} ${spoken}`}
   else text=spoken=h.stock.food<1&&once('hungry')?news.hungry:q.m<34&&once('leaving')?news.leaving:!q.h&&once('bedless')?news.bedless:g.weather?.rain>.25&&once('rain')?news.rain:h.grade>0&&grown.get(h.id)>g.clock-500&&once('grown'+h.grade)?news.grown:d_(h).folk.some(o=>o!==q&&o.c>g.w.time-150)&&d_(h).folk.length>3&&once('fresh')?news.fresh:part==='night'?pick(times.night):part==='evening'?pick(times.evening):part==='morning'?pick(times.morning):pick(work[job])
   met.add(q.id)
  }else if(key==='wish')text=q.g?wish.thanks:wish.ask
  else if(key==='work')text=slots(h).some(s=>s.has.length<s.most||s.has.includes(q))?replies.which[0]:slots(h).length?replies.which[0]:replies.none[0]
  else if(key==='job')text=pick(replies.job)
  else if(key==='who')text=traits[q.t].line
  spoken||=text
  if(key==='work'){
   for(const s of slots(h))answers.push([`job/${s.b.id}`,`${jobs[s.job].name} <span class="lr-note">${called(s.b)} · ${s.has.length} of ${s.most}${s.has.includes(q)?' · theirs now':s.has.length>=s.most?' · takes the place of '+firstOf(s.has[0]):''}</span>`,s.has.includes(q)])
   answers.push(['job/0',`${helper.name} <span class="lr-note">Builds, carries, does whatever needs doing</span>`,!q.j]);answers.push(['hello','Never mind'])
  }else{
   if(key!=='wish')answers.push(['wish',q.g?'Are you glad you stayed?':'What would make you stay?'])
   answers.push(['work','I have work for you'])
   if(part==='work')answers.push(['point','Would you cut something down for me?'])
   if(key!=='hello'&&key!=='wish')answers.push(['who','What are you like?'])
  }
  g.talking='hold.'+picked;page='talk';pageIs('holdtalk')
  const actor=who?.f&&g.holds.actor(who.f),close=g.walker&&actor&&g.parley.face(actor)
  const note_=key==='wish'&&!q.g?`<p class="lr-note hb-hint">${wish.hint}</p>`:''
  modal(q.n,`${close?`<div class="pl"><section class="pl-said"><div class="pl-who"><strong>${safe(q.n)}</strong><small>${jobName(q).name} · ${traits[q.t].name}</small></div>`:''}<div class="${close?'pl-line':'letter'} talk">${text}${note_}</div>${close?'</section>':''}<div class="${close?'pl-answers ':''}replies">${answers.map(([k,t,off])=>`<button class="secondary" data-hold="${k}" ${off?'disabled':''}>${t}</button>`).join('')}<button class="secondary leave" data-hold="x">Carry on</button></div>${close?'</div>':''}`,h.name)
  dialog().classList.toggle('parley',!!close);dialog().firstChild.classList.add('talk-panel')
  {const line=dialog().querySelector('.talk');line.dataset.line=spoken;if(close)g.parley.page(line,text);g.sound?.read(dialog(),'.talk',null,null,holdVoice(q))}
  dialog().querySelector('.replies').onclick=e=>{
   const k=e.target.closest('[data-hold]')?.dataset.hold;if(!k)return
   g.sound?.play('page',.5);turnNo++
   if(k==='x'){leave();return resume()}
   if(k==='point'){leave();sending={hold:open,id:picked,name:firstOf(q),q};g.sound?.say(replies.tree[0],{voice:holdVoice(q),rank:3});resume();note(firstOf(q)+' is waiting. Look at a tree or a rock and press E.');return}
   if(k.startsWith('job/')){send('hold',{hold:open,op:'assign',id:picked,to:+k.slice(4)});return say('job')}
   say(k)
  }
 }
 const slots=h=>slotsOf(buildsOf(g.w.province,h,chart()),data(h.id)?.folk||[])
 // Somebody in particular, wherever they have got to.
 let looking=null
 const pages=makeTownBook({g,send,slots,called,jobName,arrivals:(...a)=>arrivals(...a),barge:(...a)=>barge(...a),seek(id,q){looking={hold:id,id:q,at:g.clock};resume();note('Follow the round mark')}})
 function sought(){
  if(!looking)return null
  const d=data(looking.hold),q=d&&[...d.folk,...d.kids||[]].find(q=>q.id===looking.id),f=g.holds.live.get(looking.hold)?.folk.get(looking.id);if(!q||!g.walker||g.clock-looking.at>240)return looking=null
  const at=f?.seen?f:q.in?buildsOf(g.w.province,hold(looking.hold),chart()).find(b=>b.id===q.in)||q:q,far=hypot(at.x-g.walker.x,at.z-g.walker.z);if(far<3.4&&f?.seen){looking=null;return null}
  return {x:at.x,z:at.z,y:(at.y??chart().height(at.x,at.z))+2.3,name:firstOf(q),far,indoors:!f?.seen&&!!q.in}
 }
 function leave(){if(picked)send('hold',{hold:open,op:'bye',id:picked});page=''}
 // Every way out of a conversation lets go of the person as well.
 function watch(){if(page==='talk'&&(g.mode!=='dialog'||!String(g.talking||'').startsWith('hold.')))leave()}
 function point(){
  if(!sending)return false
  const q=g.walker,n=aimAt(q);if(!n){note('Nothing there to cut. Look at a tree or a rock.');return true}
  send('hold',{hold:sending.hold,op:'send',id:sending.id,at:n.id});note(sending.name+(n.type==='tree'?' will take that one down.':' will see to that rock.'));g.sound?.play('map',.6);g.sound?.say(replies.done[turnNo++%2],{voice:holdVoice(sending.q),rank:3});sending=null;return true
 }
 // Further off than an axe reaches: whatever the eye is on, up to thirty paces.
 function aimAt(q){
  let best=null,score=1e9;const s=Math.sin(q.yaw),c=-Math.cos(q.yaw)
  for(const n of nearbyGrove(chart().source,q.x+s*14,q.z+c*14,17)){if(g.w.province.felled[n.id])continue;const dx=n.x-q.x,dz=n.z-q.z,f=dx*s+dz*c,side=Math.abs(dx*c-dz*s);if(f<.8||f>30||side>.5+f*.06)continue;const v=f+side*9;if(v<score){score=v;best=n}}
  return best
 }

 // ---- The book --------------------------------------------------------------
 let tab='town',last=''
 function book(id,page_){const h=hold(id??near()?.id);if(!h)return false;open=h.id;page='book';last='';if(page_)tab=page_;pages.reset();pageIs('hold');mode('dialog');draw(true);return true}
 function draw(force){
  if(page==='morning')return
  const h=hold(open),d=data(open);if(!h||!d)return resume()
  const {worn,wornRev,boat,trade,...life}=d,builds=g.w.province.builds
  const key=JSON.stringify([tab,h,g.players.map(p=>p.name),{...life,folk:d.folk.map(q=>[q.id,q.j,q.h,q.g,q.m,q.wed,q.ups])},!!boat,Object.values(h.stock).map(floor),builds.length,builds.map(b=>b.done?b.level||0:b.count).join(''),builds.map(b=>b.up?.count||'').join(''),tab==='barge'&&d.line?.at&&floor((g.w.time-d.line.at)/10)])
  if(!force&&key===last)return;last=key
  const t=state(h),scroll=dialog().querySelector('.hb-body')?.scrollTop||0,names=pages.tabs(h,d,t);if(!names.some(([k])=>k===tab))tab='town'
  const typing=document.activeElement?.id==='hb-name'&&document.activeElement.value,focus=document.activeElement?.dataset?.hb
  dialog().classList.remove('parley')
  dialog().innerHTML=`<div class="panel wide hb"><button class="close" data-do="back" aria-label="Close">×</button><header><div class="label">${grades[h.grade].name}  ·  Day ${dayOf(h,g.w.time)}</div><h2><label class="hb-title"><input id="hb-name" maxlength="26" spellcheck="false" autocomplete="off" aria-label="Name of the town" value="${safe(typing||h.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/></svg><small>Enter to save</small></label></h2><p>${grades[h.grade].line}</p></header><div class="tabs">${names.map(([k,n,due])=>`<button class="${k===tab?'active':''}${due?' due':''}" data-hb="tab/${k}">${n}</button>`).join('')}</div><div class="hb-body">${pages.pages[tab](h,d,t)}</div></div>`
  const body=dialog().querySelector('.hb-body');body.scrollTop=scroll
  const edge=()=>body.classList.toggle('more',body.scrollHeight-body.scrollTop-body.clientHeight>14);edge();body.onscroll=edge
  const input=$('hb-name'),keep=()=>{if(input.value.trim().length>1&&input.value!==h.name)send('hold',{hold:h.id,op:'rename',name:input.value})}
  input.onfocus=()=>input.select();input.onchange=keep;input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')input.blur();if(e.key==='Escape'){input.value=h.name;input.blur()}}
  if(typing){input.focus();input.setSelectionRange(typing.length,typing.length)}else if(focus)dialog().querySelector(`[data-hb="${focus}"]`)?.focus({preventScroll:true})
  dialog().firstChild.onclick=e=>{
   const k=e.target.closest('[data-hb]')?.dataset.hb;if(!k)return
   g.sound?.play('page',.4)
   if(k.startsWith('tab/')){tab=k.slice(4);pages.reset();body.scrollTop=0;return draw(true)}
   if(k.startsWith('share/')||k.startsWith('unshare/')){
    const [op,name]=k.split('/')
    return send('goods',{op,hold:h.id,name})
   }
   if(k.startsWith('to/'))return send('hold',{hold:h.id,op:'line',to:k.slice(3)})
   if(k.startsWith('want/'))return send('hold',{hold:h.id,op:'line',want:k.slice(5)})
   const r=pages.click(k,h,d);if(r==='leave')return resume();if(r)draw(true)
  }
 }
 // Where she sails to, what she takes and what she is to bring home.
 const least=['wood','stone','food','ore']
 function barge(h,d,t){
  const l=d.line,land=t.done.find(b=>b.kind==='wharf'),name=l?.name||'The barge',mates=d.folk.filter(q=>q.j===land.id),far=p=>hypot(p.x-land.x,p.z-land.z),who=l&&d.folk.find(q=>q.id===l.who)
  const ports=chart().ports.filter(p=>far(p)<farthest).sort((a,b)=>far(a)-far(b)).slice(0,6),at=l&&chart().ports.find(p=>p.id===l.to),word=k=>wareNames[k].toLowerCase()
  const good=(p)=>{const km=far(p)/1000,k=least.map(k=>[k,offer(p.id,k,km)]).sort((a,b)=>b[1]/{wood:.36,stone:.42,food:.72,ore:.95}[b[0]]-a[1]/{wood:.36,stone:.42,food:.72,ore:.95}[a[0]]),cheap=least.map(k=>[k,asks(p.id,k)/{wood:.36,stone:.42,food:.72,ore:.95}[k]]).sort((a,b)=>a[1]-b[1])[0];return 'Pays best for '+word(k[0][0])+(cheap[1]<1?'  ·  sells '+word(cheap[0])+' cheaply':'')}
  let state=''
  if(!mates.length)state='<b class="warn">Nobody to sail her.</b> Give somebody the work, under People.'
  else if(!l?.go)state='She lies at the jetty with nothing to do. Choose a harbour.'
  else{
   const q=whereBarge(l,g.w.time,{}),mins=n=>{const m=max(1,round(n/60));return m+(m===1?' minute':' minutes')},R=runs(l)
   if(q.leg==='home'){const k=l.load?.k||bestLoad(l.to,h.stock,R.a/1000,d.folk.length);state=l.load?`At the jetty, loading. <b>${l.load.n} of ${full}</b> ${word(l.load.k)} aboard.`:k?`At the jetty. They are carrying ${word(k)} out to her.`:`At the jetty, with nothing to take. They keep ${spare.wood} timber, ${spare.stone} stone and ${spare.ore} iron back for the town.`}
   else state=(q.leg==='out'?`On her way to ${at.name}${l.load?' with '+l.load.n+' '+word(l.load.k):''}.`:q.leg==='there'?`Off ${at.name}, unloading.`:`Coming home${l.got?' with '+(l.got.k==='folk'?l.got.n+(l.got.n===1?' new neighbour':' new neighbours'):l.got.n+' '+word(l.got.k)):''}.`)+` ${who?firstOf(who)+' has the tiller. ':''}Home in about ${mins(q.left)}.`
   state+=`</p><p class="hb-note">There and back in ${mins(R.all)}. ${l.n?l.n+(l.n===1?' voyage':' voyages')+', '+floor(l.made)+' crowns.':'Her first voyage.'}`
  }
  return `<div class="hb-two"><section><h3>${safe(name)}</h3><p>${state}</p><h3>What she brings home</h3><div class="hb-wants">${Object.entries(wanted).map(([k,n])=>`<button class="secondary small ${(l?.want||'gold')===k?'active':''}" data-hb="want/${k}" ${l?.go?'':'disabled'}>${k==='folk'?'':icon(k)} ${n}</button>`).join('')}</div><p class="hb-note">${{folk:'A bed has to be waiting for each of them, and something in the pot.',gold:'Whatever they pay, in coin.'}[l?.want||'gold']||'Bought with what the load sells for. What is left over comes home as crowns.'}</p></section>
  <section><h3>Where she sails</h3>${ports.map(p=>`<div class="hb-goal port ${l?.to===p.id?'ok':''}"><i>${l?.to===p.id?'✓':''}</i><span>${p.name}<small>${(far(p)/1000).toFixed(1)} km  ·  ${good(p)}</small></span>${l?.to===p.id?'<b></b>':`<button class="secondary small" data-hb="to/${p.id}" ${l?.at?'disabled title="When she is home"':''}>Sail here</button>`}</div>`).join('')}</section></div>`
 }
 function arrivals(h,d,t){
  if(d.boat?.k==='settlers'&&!d.boat.ok&&g.w.time<d.boat.in)return 'A boat is on its way in.'
  const n=d.folk.length;if(n>=grades[h.grade].most)return 'Full, for a '+grades[h.grade].name.toLowerCase()+'. Grow, and more will come.'
  if(!n)return ''
  if(t.beds<=n)return '<b>Nobody else will come until there is a bed for them.</b> A cabin sleeps two.'
  if(h.stock.food<n)return '<b>Nobody sails to a place without food.</b> Put some by.'
  return 'There is a bed waiting. A sail could turn in at any time.'
 }

 // ---- News ------------------------------------------------------------------
 // Whoever lights the fire says what the place is called.
 const fancies=['First Smoke','Wake’s End','Long Rest','Stillwater','Lantern Shore','Pine Bend','Last Light','Heron’s Elbow','Ninth Wave','Good Enough','Low Lantern','Kettleholm','Windward Hall','Second Chance','Birchmouth','Saltless'].sort(()=>Math.random()-.5)
 function christen(h,tell){
  const was=h.name,base=was.replace(/ (Landing|Harbour|Hearth|Cross)$/,''),ends=['Harbour','Hearth','Cross','Landing'].filter(e=>!was.endsWith(e)),ideas=[was,(base+' '+ends[0]).slice(0,26),(g.p.name&&g.p.name!=='Wayfarer'?g.p.name+'’s '+any(['Rest','Landing','Folly','Reach']):fancies[2]).slice(0,26),fancies[0],fancies[1]]
  modal('What will you call it?',`<p>There is a fire burning where there was only shore. People will ask what the place is called.</p><form id="christen"><input id="hold-name" maxlength="26" spellcheck="false" autocomplete="off" aria-label="Name of the place" value="${safe(was)}"><div class="hold-ideas">${ideas.map(n=>`<button type="button" class="secondary small" data-idea="${safe(n)}">${safe(n)}</button>`).join('')}</div><button class="action">Call it that</button></form>`,'A new place on the lake')
  pageIs('christen');const input=$('hold-name'),form=$('christen');let done=false
  input.focus();input.select()
  // Whatever was being pressed a moment ago was not meant for the name.
  const since=performance.now(),mine=new Set;input.onkeydown=e=>{e.stopPropagation();const early=performance.now()-since<600;if(!e.repeat&&!early)mine.add(e.code);if(e.key.length===1&&(early||e.repeat&&!mine.has(e.code)))e.preventDefault()}
  input.onpointerdown=e=>{if(document.activeElement!==input){e.preventDefault();input.focus();input.select()}}
  form.querySelectorAll('[data-idea]').forEach(b=>b.onclick=()=>{input.value=b.dataset.idea;g.sound?.play('page',.5)})
  const end=()=>{if(done)return;done=true;tell(hold(h.id)?.name||was)}
  form.onsubmit=e=>{e.preventDefault();const name=input.value.replace(/[^\p{L}\d '’.-]/gu,'').replace(/\s+/g,' ').trim();done=true;if(name.length>1&&name!==was)send('hold',{hold:h.id,op:'rename',name});resume();tell(name.length>1?name:was)}
  // Closing the page keeps the name it has.
  const wait=setInterval(()=>{if(done||!form.isConnected){clearInterval(wait);end()}},300)
 }
 const list=n=>n.length<2?n.join(''):n.slice(0,-1).join(', ')+' and '+n.at(-1)
 function event(m){
  const h=hold(m.id)||m.hold,close=g.walker&&h&&distance(g.walker,h)<reach+40,say=(...a)=>g.places.say(...a)
  if(m.op==='found'){
   if(g.mode==='survey')resume();if(close)g.echoes?.face(m.hold.x,m.hold.z)
   const tell=name=>say(name,'A fire on the shore, and a name for it. Somebody out there has seen the smoke.',{big:true,kind:'You have founded a camp',time:8,note:'G · Town book'})
   if(m.hold.owner===g.p.id&&close)setTimeout(()=>g.mode==='play'?christen(m.hold,tell):tell(hold(m.hold.id)?.name||m.hold.name),60);else tell(m.hold.name)
g.sound?.play('founded',1)??0;g.sound?.play('bell-ship',.7)}
  if(m.op==='line'){
   const l=m.line,n=l?.name
   if(m.ev==='off'&&close){note(n+' is off to '+m.port);g.sound?.play('gull',.4)}
   if(m.ev==='back'){
    const got=m.got?.k==='folk'?list(m.folk):m.got?m.got.n+' '+wareNames[m.got.k].toLowerCase():'',sum=[m.gold?'+'+m.gold+' crowns':'',m.got&&m.got.k!=='folk'?'+'+got:''].filter(Boolean).join('  ·  ')
    if(m.folk?.length)say(got,'They came home with '+n+', from '+m.port+'.',{kind:'Come to live in '+h.name,note:sum,time:6})
    else note(n+' is home from '+m.port+(sum?'  ·  '+sum:''),'haul')
    g.sound?.play('coin',.7)
   }
   return
  }
  if(m.op==='dawn'){dawned=m;if(!g.resting&&close)say('Day '+m.day+' in '+m.name,m.news[0]||(m.cold?'It was a cold night. The woodpile is empty.':m.hungry?'There is nothing for breakfast.':''),{kind:'Morning',note:[m.asks?m.asks+(m.asks===1?' thing':' things')+' asked for today':'','G · Town book'].filter(Boolean).join('  ·  '),time:6.5});return}
  if(!close&&!['grade','left','wed','matter'].includes(m.op))return
  if(m.op==='tag'&&m.by===g.p.id&&m.ev!=='go'){const q=d_(h).kids?.find(q=>q.id===m.q);if(q)note(m.ev==='caught'?'Caught '+firstOf(q)+(m.gift?'  ·  They give you '+m.gift:''):firstOf(q)+' got away')}
  if(m.op==='matter'){say(m.title,'Two of them have fallen out over it. They would like to know what you think.',{kind:'Something to settle in '+m.name,note:'G · Town book',time:7});g.sound?.play('page',.7)}
  if(m.op==='settled'){say(m.title,m.text,{kind:'Settled',time:7});g.sound?.play('page',.6)}
  if(m.op==='asked'){say(m.name.split(' ')[0]+' is pleased','“'+m.text+'”',{kind:'Asked for, and done',note:'+'+m.gold+' crowns',time:6});g.sound?.play('success',.7)}
  if(m.op==='halfway')note(favours[m.ask.k]&&m.ask.k==='tale'?'That is a story for the fire at '+h.name:'They will want to hear about that at home');
  if(m.op==='gift'){const o=gifts.find(o=>o.id===m.gift);say(o.name,o.text,{big:true,kind:'From everybody in '+m.name,time:9});g.sound?.play('victory',.7)}
  if(m.op==='court')say(m.text,'',{kind:'They think nobody has noticed',time:6})
  if(m.op==='wed'){say(m.a.split(' ')[0]+' and '+m.b.split(' ')[0],m.text,{big:true,kind:'A wedding in '+m.name,note:'Everybody is at the fire tonight',time:10});g.sound?.play('founded',1)??0;g.sound?.play('st-victory',.6)}
  if(m.op==='feast'){say('A feast',m.by+' has asked for every pan in the place.',{kind:m.tonight?'Tonight, at the fire':'Tomorrow night, at the fire',time:6});g.sound?.play('success',.8)}
  if(m.op==='left'){say(m.name+' has gone',m.text,{kind:'An empty bed',time:8});g.sound?.play('page',.8)}
  if(m.op==='bettered'){if(g.walker&&distance(g.walker,m)<70){say('The '+m.name,m.level>1?'The finest thing for miles.':'Done up. There are flowers.',{kind:'Looking better',time:5});g.sound?.play('success',.6)}}
  if(m.op==='full'&&m.k)note('No room for more '+goods[m.k].toLowerCase()+'. Another storeyard would help.')
  if(m.op==='boat'&&m.boat&&!m.boat.ok){note(m.boat.k==='trade'?'A trader is coming in to buy':'A sail. Somebody is coming in.');g.sound?.play('gull',.5)}
  if(m.op==='came'){const who=m.who.map(n=>n.split(' ')[0]);say(list(m.who),m.first?'The first two. They have brought an axe, a pot and very little else.':'Come to live in '+m.name+'.',{kind:'Come ashore',time:6});g.sound?.play('success',.8)}
  if(m.op==='wish'){say('“'+m.text+'”','',{kind:m.name+' is staying for good',note:'+5 crowns',time:7});g.sound?.play('success',.7)}
  if(m.op==='grade'){grown.set(m.id,g.clock);say(m.name+' is a '+grades[m.grade].name.toLowerCase(),grades[m.grade].line,{big:true,kind:'The place has grown',note:'+'+m.gold+' crowns · room for '+grades[m.grade].most+' people · new plans in the survey',time:9});g.sound?.play('victory',.8)}
  if(m.op==='pier'){say(m.name+' has a harbour','There is a pier, and there is deep water at the end of it. Bring your ship in, whenever you like. She will be expected.',{big:true,kind:'A port of your own',note:'Dock, refit and set sail from here',time:9});g.sound?.play('bell-ship',.8)}
  if(m.op==='due'){const d=data(m.id);if(d)d.dues=m.dues;note('The '+m.boat+' ties up at the pier  ·  +'+m.gold+' crowns');g.sound?.play('coin',.6)}
  if(m.op==='sold'){note('Sold '+list(m.sold.map(([k,n])=>n+' '+goods[k].toLowerCase()))+'  ·  +'+m.gold+' crowns');g.sound?.play('coin',.8)}
  if(m.op==='room'){const at={x:m.x,z:m.z};if(g.walker&&distance(g.walker,at)<60){say('A '+m.name.toLowerCase().replace(/^joiner/,'joiner'),[m.beds?m.beds+(m.beds===1?' bed':' beds')+'. Somebody will sleep here tonight.':'',m.jobs?'There is work for '+m.jobs+' in it.':''].filter(Boolean).join(' '),{kind:'Drawn by your own hand',time:6.5,note:'It belongs to the town now'});g.sound?.play('success',.8)}}
  if(m.op==='named')note('The board says '+m.name+' now')
  if(m.op==='brought'&&g.walker&&hypot(m.x-g.walker.x,m.z-g.walker.z)<16)float(m)
 }
 // What somebody has just put down, said quietly over the pile.
 const floats=[]
 function float(m){const e=document.createElement('div');e.className='hold-float';e.innerHTML=Object.entries(m.goods).map(([k,n])=>'+'+n+' '+icon(k)).join(' ');document.body.append(e);floats.push({e,x:m.x,z:m.z,y:(chart().height(m.x,m.z)||0)+2.1,at:g.clock})}
 function drift(camera,V){
  watch()
  for(let i=floats.length;i--;){const f=floats[i],t=g.clock-f.at;if(t>2.6||g.mode!=='play'){f.e.remove();floats.splice(i,1);continue}
   V.set(f.x,f.y+t*.35,f.z).project(camera);f.e.hidden=V.z>1||V.z<0;f.e.style.transform=`translate(${(V.x+1)*50}vw,${(1-V.y)*50}vh) translate(-50%,-50%)`;f.e.style.opacity=min(1,t*5,(2.6-t)*1.4)}
 }
 // What the corner of the screen says while you are at home.
 let told=null,toldAt=-9
 function seeking(){const who=sought(),h=who&&near()||{};return who&&{name:h.name,target:who,title:'Looking for '+who.name,text:who.indoors?who.name+' is indoors':round(who.far)+' m  ·  Follow the round mark'}}
 function guide(){
  if(g.clock-toldAt<.4&&g.clock>=toldAt)return told
  toldAt=g.clock;return told=tell()
 }
 function tell(){
  const who=seeking();if(who)return who
  const h=near();if(!h||!data(h.id))return null
  const caller=g.callers.pin(h);if(caller)return {name:h.name,target:caller,title:caller.name,text:caller.text}
  const it=data(h.id).kids?.find(q=>q.tag?.by===g.p.id);if(it){const f=g.holds.live.get(h.id)?.folk.get(it.id);return {name:h.name,target:f?.seen?{x:f.x,z:f.z,y:f.y+1.5}:null,title:'Tag',text:'Catch '+firstOf(it)}}
  const t=state(h),d=data(h.id),todo=goalsOf(t,h.grade).filter(o=>!o.ok)
  let text=todo.slice(0,2).map(o=>o.text+(o.of>1?' '+o.n+'/'+o.of:'')).join('  ·  ')||grades[h.grade].line
  if(!d.folk.length)text=d.boat?'A boat is coming in to the fire. Follow the diamond.':'The smoke is up. Build a storeyard while you wait.'
  else if(h.stock.food<1)text='Nobody has anything to eat'
  else if(d.matter)text='Something to settle  ·  G'
  else{const o=(d.asks||[]).find(o=>o.seen)||(floor(g.clock/14)%2?d.asks?.[floor(g.clock/28)%d.asks.length]:null),q=o&&d.folk.find(q=>q.id===o.q);if(q)text=firstOf(q)+': '+(o.seen?o.k==='tale'?'tell it at the fire tonight':'they are waiting to hear':o.hint)}
  const ship=d.boat&&!d.boat.ok&&g.holds.live.get(h.id)?.boat
  return {name:h.name,target:ship&&ship.x!==undefined?{x:ship.x,z:ship.z,y:7.6}:null,title:h.name+' · '+grades[h.grade].name,text}
 }

 // ---- Turning in -----------------------------------------------------------
 let dawned=null
 const roofs=b=>b.done&&(roleOf(b)?.beds||b.kind==='tavern')
 // Whether there is anywhere here to lie down, and whether it is time to.
 function bunk(){
  const q=g.walker,h=near();if(!q||q.swim||!h||!data(h.id)||partOf(g.w.time)==='work'||g.p.resting)return ''
  if(g.w.province.builds.some(b=>roofs(b)&&distance(b,q)<9&&inside(b,q,-.1)))return 'Sleep until dawn'
  const s=sin(q.yaw),c=-cos(q.yaw),facing=(p,k)=>((p.x-q.x)*s+(p.z-q.z)*c)/max(.4,distance(p,q))>k
  // Their own door, from the step.
  if(!g.door())for(const b of g.w.province.builds)if(roofs(b)&&hasDoor(b.kind)&&distance(b,q)<9){const d=doorway(b,.5);if(distance(d,q)<1.9&&facing(b,.5))return 'Sleep until dawn'}
  const camp=g.w.province.builds.find(b=>b.kind==='camp'&&b.done&&distance(b,h)<2),tent=camp&&tentOf(camp)
  if(tent&&distance(tent,q)<3.3&&facing(tent,.72))return 'Lie down in the tent until dawn'
  return distance(h,q)<4.2&&facing(h,.62)?'Lie down by the fire until dawn':''
 }
 const turnIn=()=>{const h=near();if(h&&bunk()){send('hold',{hold:h.id,op:'rest'});g.sound?.play('page',.4)}}
 // The page somebody wakes up to.
 function morning(){
  const m=dawned;dawned=null;const h=m&&hold(m.id),d=m&&data(m.id);if(!h||!d||g.mode!=='play')return
  page='morning';pageIs('morning');mode('dialog')
  const f=forecast(g.w.time,h.x,h.z),sky=f.now==='storm'?'Wind, and plenty of it. Not a day for a small boat.':f.next.some(o=>o.what==='fog'&&o.in<90)?'Fog, or there will be by breakfast.':f.next[0]?.what==='storm'?'Fair for now. The gulls are walking, though.':'Fair. The lake is flat enough to write on.'
  const since=(d.log||[]).filter(l=>l[0]>g.w.time-DAY*.36&&l[2]!=='ask').slice(-4).map(l=>l[1]),lines=[...new Set([...m.news,...since])].slice(0,4),diff=Object.entries(m.diff).filter(([k,n])=>goods[k]&&n)
  dialog().innerHTML=`<div class="panel hb-dawn"><button class="close" data-do="back" aria-label="Close">×</button><div class="label">Morning in ${safe(h.name)}</div><h2>Day ${m.day}</h2><p class="sky">${sky}</p>${lines.length?lines.map(t=>`<p>${safe(t)}</p>`).join(''):`<p>${m.cold?'The fires went out in the night. Nobody is saying much.':m.hungry?'There is nothing for breakfast.':'Somebody has put the kettle on.'}</p>`}
   ${diff.length?`<div class="hb-diff">${diff.map(([k,n])=>`<span class="${n<0?'bad':''}">${icon(k)}${n>0?'+':'−'}${Math.abs(n)}</span>`).join('')}<small>since yesterday morning</small></div>`:''}
   ${d.asks?.length?`<h3>Asked for today</h3>${d.asks.map(o=>{const q=d.folk.find(q=>q.id===o.q);return q?`<div class="hb-ask"><p>“${o.text}”</p><small><b>${safe(firstOf(q))}</b> · ${o.hint}</small></div>`:''}).join('')}`:''}
   <div class="hb-row">${btn('Get up','back','action')}<button class="action" data-hb="book">Town book</button></div></div>`
  dialog().firstChild.onclick=e=>{if(e.target.closest('[data-hb="book"]'))book(h.id,'town')}
  g.sound?.play('page',.6)
 }

 // ---- The survey ------------------------------------------------------------
 const order=['camp','cabin','cottage','smallChest','largeChest','store','woodyard','fishery','masonry','garden','wharf','harbour','kitchen','smithy','market','lamp','table','well','tavern','wall','watchtower','beacon','keep']
 const groupOf=k=>roleOf(k)?.group||'home'
 const at=()=>{const s=g.survey,q=g.walker;return q&&(holdAt(g.w.province,s?.ghost?.x??q.x,s?.ghost?.z??q.z)||near())}
 function first(){const h=near();if(!h)return 'camp';const t=state(h),need=goalsOf(t,h.grade).find(o=>!o.ok&&o.kind&&!t.builds.some(b=>b.kind===o.kind&&!b.done));return need?need.kind:'cabin'}
 function tabs(group){
  const tab=(k,n)=>`<button data-do="${k==='house'?k:'choose-'+(k==='wood'?'deck':order.find(o=>groupOf(o)===k))}" class="${group===k?'active':''}">${n}</button>`
  return `<div class="tabs hold-tabs">${at()?'':tab('found','Found')}${['home','work','comfort','guard'].map(k=>tab(k,groups[k])).join('')}${tab('wood','Carpentry')}${tab('house','House')}</div>`
 }
 function planner(s){
  const h=at(),wood=!!pieces[s.kind],group=wood?'wood':groupOf(s.kind),t=h&&state(h),goals=h?goalsOf(t,h.grade):[]
  const cards=(wood?Object.keys(pieces):order.filter(k=>groupOf(k)===group&&(k!=='camp'||!h))).map(k=>{
   const role=roleOf(k),lock=h&&(role?.grade||0)>h.grade?grades[role.grade].name:!h&&works[k]&&!works[k].capacity&&k!=='camp'?'Fire first':'',want=goals.some(o=>o.kind===k&&!o.ok),n=h?t.builds.filter(b=>b.kind===k).length:0
   return `<button class="card ${k===s.kind?'active':''} ${lock?'locked':''}" data-do="choose-${k}"><img src="/art/plans/${k}.webp" alt="" draggable="false">${want?'<em>Wanted</em>':''}${n?`<i>${n}</i>`:''}<strong>${plans[k].name}</strong>${lock?`<span class="lock">${lock==='Fire first'?lock:'When it is a '+lock.toLowerCase()}</span>`:stock(plans[k].cost,suppliesAt(g.w,g.p,s.ghost),true)}</button>`}).join('')
  return `<div class="paper hold-plan">${btn('×','resume','close')}<div class="label">${h?safe(h.name)+' · '+grades[h.grade].name:'A place of your own'}</div>${tabs(group)}<div id="planstock">${stock(suppliesAt(g.w,g.p,s.ghost))}</div><div class="hold-cards">${cards}</div><div class="hold-foot"><h3>${plans[s.kind].name}</h3><p id="plandesc">${plans[s.kind].desc}</p><div id="land"></div><div class="row">${btn('Rotate  R','rotate','small')+btn('Snap  '+(s.snap?'✓':'–'),'snap','small')+btn('Queue','queue','small')}</div>
 <div id="support-options"></div></div></div><div id="plan-msg"></div>`
 }
 // Changes whenever the cards would.
 const planKey=()=>{const h=at(),d=h&&data(h.id);return h?h.id+'/'+h.grade+'/'+(d?.folk.length||0)+'/'+g.w.province.builds.length+'/'+g.w.province.builds.reduce((n,b)=>n+(b.done?1:0),0)+Object.entries(plans).map(([k,o])=>Object.entries(o.cost).every(([k,n])=>suppliesAt(g.w,g.p,g.survey.ghost)[k]>=n)?1:0).join(''):''}
 // What this piece of ground has to offer, read where the plan is.
 const stars=n=>'●'.repeat(n)+'<i>'+'●'.repeat(5-n)+'</i>'
 function land(s,write){
  const b=s.ghost;if(!b||!['camp','garden','woodyard','masonry','fishery'].includes(s.kind))return write('land','')
  const key=round(b.x/3)+'/'+round(b.z/3)+s.kind;if(key!==layAt&&!(land.at>performance.now()-180)){land.at=performance.now();layAt=key;lay=layOfLand(chart(),b.x,b.z)}
  if(!lay)return
  const L=lay,rows=[]
  rows.push(['Timber',stars(min(5,ceil(L.trees/75))),L.trees+' trees']);rows.push(['Stone',stars(min(5,ceil(L.rocks/9))),L.rocks+' outcrops']);rows.push(['Soil',stars(max(1,min(5,round(L.soil.yield*3.4)))),L.soil.name])
  if(s.kind==='camp'||s.kind==='fishery')rows.push(['Water',L.shore>75?'<b class="warn">too far</b>':stars(L.shore<25?5:L.shore<45?4:3),L.shore>75?'':L.shore+' m to the shore'+(L.deep>1?', '+L.deep.toFixed(1)+' m deep':', shallow')])
  write('land',`<div class="hold-land">${rows.map(([a,b,c])=>`<span>${a}</span><b>${b}</b><small>${c}</small>`).join('')}${s.kind==='camp'?`<p>Nearest harbour: ${L.town.name}, ${(hypot(L.town.x-b.x,L.town.z-b.z)/1000).toFixed(1)} km.</p>`:''}</div>`)
 }
 return {short:h=>goalsOf(state(h),h.grade).filter(o=>!o.ok),talk,book,draw,event,bunk,turnIn,morning,guide,seeking,drift,planner,tabs,planKey,first,catalog:[...order,...Object.keys(pieces)],land,point,near,get sending(){return sending},stop(){sending=null},get page(){return page},isBook:()=>page==='book'&&g.mode==='dialog'}
}
