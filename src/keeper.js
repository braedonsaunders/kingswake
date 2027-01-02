import {familyStory} from '../shared/shoreTalk.js'
import {atBar} from '../shared/handStories.js'
import {specs} from '../shared/navy.js'
import {crowns} from '../shared/purse.js'
import {innReply} from '../shared/orcCounter.js'
import {hideouts} from '../shared/marches.js'
import {strongholdRumours} from '../shared/outlaws.js'
import {campStrength} from '../shared/campLife.js'
import {absent,townKey} from '../shared/citizens.js'
import {keeperOf,prices,dry,barTalk,cardTalk,hisChair} from '../shared/keepers.js'
import {rivalAt} from '../shared/rivals.js'
import {siteById} from '../shared/sites.js'
import {echoById,hearsay} from '../shared/echoes.js'
import {hospitality} from '../shared/jobs.js'
// The one behind the bar: something hot, a bed until whenever you like, and
// what people have been saying.
const songs=['Much obliged. The next one’s about you. It’s short.','For that, I’ll do the sad one. No? The other one, then.','Bless you. I only know four, but I know them twice.']
const {hypot,atan2,round,floor,min,PI}=Math,site=id=>({id:'inn-'+id,name:innName(id)})
let innName=()=>''
export function makeKeeper(g,{converse,send,note,resume,names}){
 innName=id=>names[id]
 const way=(x,z)=>{const q=g.walker,d=hypot(x-q.x,z-q.z);return (d>950?(d/1000).toFixed(1)+' km ':round(d/50)*50+' m ')+['north','north-east','east','south-east','south','south-west','west','north-west'][round(atan2(x-q.x,q.z-z)/PI*4+8)%8]+' of here'}
 let on=null,last=null,told=''
 const bar=()=>{const t=g.townAt?.(),l=t?.lots.find(l=>l.room);if(!l)return null;const v=g.towns?.vendor?.(t.port.id);if(absent(g.w,townKey(t.port.id,v)))return null;return {t,l,...t.world(l.x+l.room.host.x,l.z+l.room.host.z),y:l.y,index:v}}
 const mark=k=>{
  const purse=g.p.gold,cost=n=>`<span class="lr-note">${crowns(n)}${purse<n?'  ·  You have '+crowns(purse):''}</span>`,rival=rivalAt(k.id),lead=g.jobs.lead(k.id),day=((g.w.time%2400)+2400)%2400,guest=g.p.jobs&&hospitality(g.p.jobs,k.id)
  const menu=[{say:`${k.dish} ${cost(prices.meal)}`,op:'meal'},{say:'What have you heard?',op:'news'},{say:`A bed ${guest?'<span class="lr-note">On the house</span>':cost(prices.bed)}`,to:'bed'},...(lead?[{say:'Is anybody in trouble?',to:'lead'}]:[]),{say:'About the name over the door',to:'house'},{say:`A round for the whole room ${cost(prices.round)}`,op:'round'},...(rival?[{say:'Who plays cards in here?',to:'cards'}]:[]),{say:'Is there a mirror? <span class="lr-note">Change how you look</span>',op:'mirror'}]
  const s=g.p.ship,free=s&&!g.p.mate&&!g.p.shipless?specs(s).hands-s.crew:0
  const range=q=>hypot(q.x-g.walker.x,q.z-g.walker.z)
  const open=hideouts.filter(o=>!g.w.province.encounters?.[o.id]?.cleared&&!g.w.province.encounters?.[o.id]?.retired).sort((a,b)=>range(a)-range(b))
  const c=open.find(o=>o.size<2)||open[0],fort=open.find(o=>o.size===2)
  if(fort)menu.splice(2,0,{say:'Any word of a stronghold?',op:'stronghold',camp:fort})
  if(c)menu.splice(2,0,{say:'Who is robbing travellers?',op:'bounty',camp:c})
  // Keep the berth offer on the first page, even where there are rumours.
  if(free>0)menu.unshift({say:'Sign on '+Math.min(free,4)+(free===1?' hand':' hands')+' <span class="lr-note">'+s.crew+'/'+specs(s).hands+' aboard · One tenth of prizes for the crew</span>',op:'hands'})
  const family=familyStory(k.id,'inn-'+k.id)
  if(family)menu.push({say:family[2],to:'shore'})
  const leaving=atBar(g.p,k.id)
  if(leaving)menu.unshift({say:leaving.name+' has a bag packed <span class="lr-note">Talk before parting</span>',to:'farewell'})
  const i=floor(g.w.time/97)%dry.length
  const back=[{say:'And another thing',to:'menu'}],page=(text,o={})=>({text,leave:'Take your leave',choices:back,...o})
  return {id:'keeper',face:g.towns?.person(k.id,k.bar.index)?.actor,pick,talk:{name:k.name+', innkeeper',title:innName(k.id),voice:'inn-'+k.id,nodes:{
   first:page(k.hello,{choices:menu}),again:page(k.again,{choices:menu}),menu:page(last||k.again,{choices:menu}),
   farewell:leaving&&page(k.again,{tail:leaving.name+' set a cup by the door. One berth will open. You can still share supper aboard instead.',choices:[
    {say:'Keep the berth open for now',to:'menu'},
    {say:'Shake hands and say farewell',op:'farewell',name:leaving.name,uid:s.uid}
   ]}),
   shore:family&&page(family[3]),house:page(k.house),eat:page(k.eat,{tail:'Health and hunger restored  ·  Well fed for four minutes'}),
   bed:page(guest?innReply(k.id,'bar-guest')||barTalk.guest:k.bed,{choices:[...(day>150?[{say:'Wake me in the morning',op:'bed',till:'dawn'}]:[]),...(day<1150?[{say:'Wake me when the lamps are lit',op:'bed',till:'dusk'}]:[]),{say:'On second thoughts',to:'menu'}]}),
   news:page(told,{choices:[{say:'Anything else?',op:'news'},...back]}),dry:page(innReply(k.id,'dry-'+(i+1))||dry[i]),
   round:page(k.round+(told?'<br><br>And then, since you are buying, somebody leans over. '+told:'')),
   cards:page(rival?cardTalk(rival):''),
   lead:page(lead?'“Go and see '+lead.name+'. '+lead.text+'”':innReply(k.id,'bar-calm')||barTalk.calm)
  }}}
 }
 // The one chair in the room that is taken, by somebody who is not in it.
 let warned=0
 function sat(s){
  const b=s.kind==='his'&&bar();if(!b)return
  setTimeout(()=>g.places.say('His','Paid until spring.',{kind:'On the card',time:4.5}),500)
  setTimeout(async()=>{if(!g.sitting.seat)return;const text=hisChair[min(warned++,2)],by=keeperOf('west').name;if(!await g.sound?.say(text,{voice:'inn-west',at:{x:b.x,y:b.y+1.5,z:b.z},rank:3,wait:2,by}))g.sound?.words?.(text,{by,secs:3})},2600)
 }
 const show=node=>{const k=on;if(k)converse(site(k.id),mark(k),node)}
 function pick(c){
  if(!c.op)return false
  if(c.op==='bounty'||c.op==='stronghold'){
   const t=c.camp;g.hunt=t.id;resume()
   const text=c.op==='stronghold'&&strongholdRumours[t.kind]?strongholdRumours[t.kind]:t.story
   g.places.say(t.name,text,{kind:'Overheard at the inn · '+campStrength(t),note:way(t.x,t.z),time:10})
   return true
  }
  if(c.op==='farewell'){resume();send('inn',{op:c.op,name:c.name,uid:c.uid});return true}
  if(c.op==='hands'){resume();send('inn',{op:c.op});return true}
  if(c.op==='mirror'){resume();setTimeout(()=>{if(!g.mirror.open())note('There is no room to stand in front of it here')},60);return true}
  if(c.op==='bed'){resume();setTimeout(()=>send('inn',{op:'bed',till:c.till}),120);return true}
  send('inn',{op:c.op});return true
 }
 function open(k){
  if(!k)return false
  on=k;const been=g.p.inns?.[k.id]?.n;last=null;told='';send('inn',{op:'hello'});show(been?'again':'first');return true
 }
 function event(m){
  if(m.op==='bite'){g.people?.served(m.k);g.sound?.play('coin',.6);return}
  if(m.op==='cheer'){g.towns?.cheer?.(m.id);g.sound?.play('cheer',.8);return}
  if(m.news){
   const e=m.news[0]==='~'&&echoById.get(m.news.slice(1)),s=!e&&siteById.get(m.news)
   told=e?`“${hearsay(e)}” <span class="lr-note">${e.stand==='water'?'A lamp on the water':'A split stone'}, ${way(e.sx,e.sz)}</span>`:s?`“${s.rumour}” <span class="lr-note">${s.talk}, ${way(s.x,s.z)}</span>`:''
  }else told=''
  if(m.op==='song'){
   g.sound?.play('coin',.8)
   const e=m.news?.[0]==='~'&&echoById.get(m.news.slice(1)),s=m.news&&!e&&siteById.get(m.news)
   if(e||s)g.places.say(e?'A song about a stone':'A song about '+s.name,e?hearsay(e):s.rumour,{kind:'A song for '+crowns(1),note:(e?(e.stand==='water'?'A lamp on the water':'A split stone'):s.talk)+', '+(e?way(e.sx,e.sz):way(s.x,s.z)),time:9})
   else g.sound?.words?.(songs[floor(g.clock)%songs.length],{by:'The musician'})
   return
  }
  if(m.op==='meal')g.seats?.serve()
  if(m.op==='meal'){g.sound?.play('munch',.7);note('Well fed  ·  You get your breath back faster')}
  if(!on||g.mode!=='dialog'||!/keeper$/.test(g.talking||''))return
  last=innReply(on.id,'bar-more')||barTalk.more;show({meal:'eat',news:'news',dry:'dry',round:'round'}[m.op])
 }
 return {bar,open,event,sat}
}
