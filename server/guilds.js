import {
 artisans,ports,portIds,wares,patterns,bundle,inPort,departure,workTypes,
 invitation,oath,promotion,workOrder,handcraft,project,shortage,heirloom,
 prize,crossing,receipt,accord,relief,imports,regatta,berth,chapters,hasCargo,petition,reserve,flags,relay
} from '../shared/guilds.js'

const newMember=()=>({level:1,loyalty:1,work:0,sworn:false,job:null})
const blank=()=>({
 rev:0,stage:0,members:{},wares:Object.fromEntries(Object.keys(wares).map(k=>[k,0])),
 ports:Object.fromEntries(portIds.map(k=>[k,{trust:0,sales:0,cargo:null}])),
 keeper:'',due:0,letter:null,ally:'',sales:0,score:0,red:0,wins:0,runs:0,medals:0,colors:[],best:[],race:null,log:[]
})
const known=(table,k)=>typeof k==='string'&&Object.hasOwn(table,k)
export function initGuilds(game){
 const w=game.w,c=w.council??=blank()
 // Also covers saves from before the council and guilds chosen this tick.
 if(w.guild&&!c.members[w.guild])c.members[w.guild]=newMember()
 if(c.race)c.race.stamp??=c.rev
 return c
}
function transfer(w,basket,direction=1){
 for(const [k,n] of Object.entries(basket)){
  const store=Object.hasOwn(wares,k)?w.council.wares:w.stock
  store[k]+=direction*n
 }
}
function entry(game,text,sound='success'){
 const log=game.w.council.log
 log.unshift(text)
 if(log.length>6)log.pop()
 if(sound)game.msg(text,sound)
}
function goodwill(c,id,delta){
 const f=c.ports[id]
 f.trust=Math.max(0,Math.min(6,f.trust+delta))
 // Withdrawing support from the signatory ends its privileges as well.
 if(f.trust<3&&c.ally===id)c.ally=''
 for(const [key,m] of Object.entries(c.members)){
  if(artisans[key].port===id)m.loyalty=Math.min(3,Math.max(m.sworn?2:0,m.loyalty+Math.sign(delta)))
 }
}
function settle(game,id,bounty){
 const w=game.w,c=w.council,f=c.ports[id],bill=receipt(w,id,bounty)
 const payout=prize(w),carrier=f.cargo.ferry?'Ferry':'Cargo'
 f.cargo=null
 f.sales++
 c.sales++
 c.score+=bill.points
 c.red+=bill.red
 if(bounty)goodwill(c,ports[id].rival,-1)
 else goodwill(c,id,bill.trust)
 transfer(w,bill.reward)
 entry(game,carrier+' at '+ports[id].name+'  ·  '+bundle(bill.reward),'coin')
 if(c.sales%4===0){
  c.letter=null
  const win=c.score>c.red,draw=c.score===c.red
  if(win){c.wins++;transfer(w,payout)}
  entry(game,(win?'Season won':draw?'Season tied':'Red Sails win')+'  ·  '+c.score+' to '+c.red+(win?'  ·  '+bundle(payout):''),win?'success':'toll')
  c.score=0
  c.red=0
 }
}

// Cast off from an actual shipping point. Crew who join later can collect
// the same bill at home. Nobody has to recover it from a disconnected player.
function collect(w,p,id,cargo){
 if(hasCargo(p,id,cargo)||!departure(w,p,id))return
 const kit=p.council??={learned:{}}
 kit.bills??={}
 kit.bills[id]=cargo.stamp
}
function passSignal(game){
 const w=game.w,{from}=relay(w),stamp=w.council.race.stamp
 for(const p of localCrew(game)){
  if(p.council?.relay===stamp||!inPort(p,from))continue
  const kit=p.council??={learned:{}}
  kit.relay=stamp
 }
}
export function guildAction(game,p,a){
 const w=game.w
 if(!p||game.active.get(p.id)!==p||a?.type!=='council'||!w.guild)return
 const c=initGuilds(game),id=a.id
 const fail=text=>game.msg(text,'',p.id)
 // Optimistic check shared between all seats. Double taps and older screens
 // cannot repeat a purchase, switch a treaty back or accept the next bill.
 if(a.rev!==c.rev)return fail('Council changed  ·  Review the latest terms')
 const buy=quote=>{
  const missing=shortage(w,quote.cost)
  if(quote.why||missing){fail(quote.why||'Still needed  ·  '+missing);return false}
  transfer(w,quote.cost,-1)
  return true
 }
 if(known(artisans,id)){
  const m=c.members[id],folk=artisans[id]
  if(a.op==='hire'){
   if(!buy(invitation(w,id)))return
   c.members[id]=newMember()
   if(c.ports[folk.port].trust>=3)c.members[id].loyalty=2
   entry(game,folk.name+' has settled  ·  '+folk.guild)
  }else if(!m)return
  else if(a.op==='oath'){
   if(!buy(oath(w,id)))return
   m.loyalty=3
   m.sworn=true
   entry(game,folk.name+' swore an oath to the hall')
  }else if(a.op==='train'){
   if(!buy(promotion(w,id)))return
   m.level++
   entry(game,folk.name+'  ·  '+(m.level===3?'Master':'Adept')+' '+folk.role.toLowerCase())
  }else if(a.op==='keep'){
   const {why}=reserve(w,id)
   if(why)return fail(why)
   c.keeper=c.keeper===id?'':id
   c.due=0
   entry(game,c.keeper?folk.name+' will tend the stores':'Reserve duty ended','page')
  }else if(a.op==='work'){
   if(!workTypes.includes(a.task)||![1,3].includes(a.qty))return
   const q=workOrder(w,id,a.task,a.qty)
   if(!buy(q))return
   m.job={name:q.name,cost:q.cost,reward:q.reward,seconds:q.seconds,
    end:w.time+q.seconds,remaining:a.qty,qty:a.qty}
   entry(game,p.name+' sent '+folk.name+' to work  ·  '+q.name,'build')
  }else if(a.op==='cancel'){
   if(!m.job)return
   const j=m.job
   // The price is paid up front. Only return unfinished units.
   for(const k in j.cost)j.cost[k]=j.cost[k]/j.qty*j.remaining
   transfer(w,j.cost)
   m.job=null
   entry(game,folk.name+' recalled  ·  Unused materials returned','page')
  }else if(a.op==='craft'){
   const q=handcraft(w,p,id)
   if(!buy(q))return
   transfer(w,q.reward)
   entry(game,p.name+' made '+wares[folk.ware].toLowerCase(),'build')
  }else return
 }else if(known(ports,id)){
  const f=c.ports[id],name=ports[id].name
  if(a.op==='load'){
   if(typeof a.fine!=='boolean'||typeof a.ferry!=='boolean')return
   const q=crossing(w,p,id,a.fine,a.ferry)
   if(!buy(q))return
   f.cargo={name:q.name,cost:q.cost,reward:q.reward,start:w.time,end:w.time+q.seconds,
    fine:a.fine,ferry:a.ferry,by:p.name,stamp:c.rev+1}
   if(!a.ferry)for(const u of localCrew(game))collect(w,u,id,f.cargo)
   entry(game,p.name+' sent '+(a.ferry?'a ferry':'cargo')+' to '+name,'build')
  }else if(a.op==='unload'){
   if(!f.cargo||f.cargo.ferry)return
   if(!departure(w,p,id))return fail('Return to a hall or the south landing to unpack')
   transfer(w,f.cargo.cost)
   f.cargo=null
   entry(game,name+'  ·  Freight returned','page')
  }else if(a.op==='deliver'){
   if(!f.cargo||f.cargo.ferry||typeof a.bounty!=='boolean')return
   if(!hasCargo(p,id,f.cargo))return fail('Collect this cargo at a hall or the south landing')
   if(!inPort(p,id))return fail('Sail within eight paces of '+name)
   settle(game,id,a.bounty)
  }else if(a.op==='aid'){
   if(!buy(relief(w,id)))return
   goodwill(c,id,1)
   entry(game,'Relief for '+name+'  ·  +1 trust')
  }else if(a.op==='treaty'){
   if(!buy(accord(w,id)))return
   if(c.ally)goodwill(c,c.ally,-1)
   c.ally=id
   entry(game,'Treaty signed  ·  '+name)
  }else if(a.op==='import'){
   if(!ports[id].imports.includes(a.item))return
   const q=imports(w,p,id,a.item)
   if(!buy(q))return
   transfer(w,q.reward)
   entry(game,name+'  ·  Bought '+bundle(q.reward),'coin')
  }else return
 }else if(a.op==='letter'){
  const q=petition(w)
  if(!q||c.letter!=null||![0,1].includes(a.choice))return
  const option=q.choices[a.choice]
  if(!buy(option))return
  transfer(w,option.reward)
  goodwill(c,option.port,1)
  if(option.point>0)c.score+=option.point
  else c.red-=option.point
  c.letter=a.choice
  entry(game,option.title+'  ·  '+bundle(option.reward))
 }else if(a.op==='fund'){
  const q=project(w)
  if(!q||!buy(q))return
  c.stage++
  entry(game,q.name+'  ·  '+q.gain)
 }else if(a.op==='equip'){
  if(!known(patterns,id)||!buy(heirloom(w,p,id)))return
  const kit=p.council??={learned:{}}
  kit.learned[id]=true
  kit.tool=id
  kit.last=p.skills[id]
  game.msg(patterns[id].name+'  ·  Equipped','metal',p.id)
 }else if(a.op==='race'){
  if(c.stage<chapters.length||c.race)return
  if(!inPort(p,'home'))return fail('Start at the south landing')
  const q=regatta(w)
  if(!buy(q))return
  c.race={leg:0,start:w.time,stamp:c.rev+1}
  passSignal(game)
  entry(game,'Three Bells  ·  First stop '+berth(q.order[0]).name)
 }else if(a.op==='ring'){
  if(!c.race)return
  const race=c.race,q=regatta(w),{from,carrying,to:place}=relay(w,p)
  if(!carrying)return fail('Join the relay at '+berth(from).name)
  if(!inPort(p,place))return fail('Ring at '+berth(place).name)
  race.leg++
  if(race.leg<q.order.length){
   race.stamp=c.rev+1
   passSignal(game)
   entry(game,p.name+' rang at '+berth(place).name+'  ·  Next '+berth(q.order[race.leg]).name,'toll')
  }else{
   const elapsed=Math.round((w.time-race.start)*10)/10,won=elapsed<=q.time
   c.best[q.index]=Math.min(c.best[q.index]??Infinity,elapsed)
   c.runs++
   c.race=null
   transfer(w,q.reward)
   const colors=c.colors??=[]
   const first=won&&!colors[q.index]
   if(won){
    colors[q.index]=true
    c.medals++
    transfer(w,q.medal)
   }
   const honor=first?flags[q.index][0]+' won':won?'Gold medal':'Home safe'
   entry(game,q.name+'  ·  '+elapsed+'s  ·  '+honor+'  ·  '+(q.reward.gold+(won?q.medal.gold:0))+' crowns')
  }
 }else return
 c.rev++
}

const bonuses={
 logging:[1,{wood:4}],mining:[2,{ore:1}],sailing:[2,{food:1}],
 fighting:[1,{gold:4}]
}
function useTool(game,p){
 const w=game.w
 const kit=p.council
 if(!kit?.tool)return
 if(kit.tool==='building'){
  if(Number.isInteger(w.time*2))
   for(const b of w.builds)if(!b.done&&b.owner===p.id&&game.work(b))break
  return
 }
 const [step,gain]=bonuses[kit.tool]
 const n=Math.floor((p.skills[kit.tool]-kit.last)/step)
 if(n>0){
  kit.last+=step*n
  transfer(w,gain,n)
 }
}

export function tickGuilds(game){
 const w=game.w
 if(!w.guild)return
 const c=initGuilds(game)
 for(const p of localCrew(game))useTool(game,p)
 if(c.race)passSignal(game)
 for(const [id,m] of Object.entries(c.members)){
  const j=m.job
  if(!j)continue
  while(j.remaining&&w.time>=j.end){
   transfer(w,j.reward)
   m.work++
   j.remaining--
   if(j.remaining)j.end+=j.seconds
   else{
    m.job=null
    entry(game,artisans[id].name+' finished  ·  '+j.name+(j.qty>1?' ×'+j.qty:''),'build')
   }
  }
 }
 for(const k of portIds){
  const cargo=c.ports[k].cargo
  if(cargo&&!cargo.ferry)for(const player of localCrew(game))collect(w,player,k,cargo)
  if(cargo?.ferry&&w.time>=cargo.end){settle(game,k,false);c.rev++}
 }
 // One sworn specialist can cover a shortage without constant clicks.
 // A paid order takes precedence. Reserve duty consumes no goods and cannot
 // train artisans, generate treaty by-products or stockpile above the limit.
 if(c.keeper){
  const id=c.keeper,{item,goal}=reserve(w,id)
  if(c.members[id].job||w.stock[item]>=goal)c.due=0
  else if(!c.due)c.due=w.time+36
  else if(w.time>=c.due){
   w.stock[item]=Math.min(goal,w.stock[item]+artisans[id].gather[1][item])
   c.due=0
  }
 }
 // Reuse normal construction, including staged payment, helper checks and
 // completion. An unfunded plan should not stall the rest of the queue.
 if(c.stage>=2&&Number.isInteger(w.time)){
  for(const b of w.builds)if(!b.done&&game.work(b))break
 }
}
import {localCrew} from '../shared/expedition.js'
