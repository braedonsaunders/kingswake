import {returnFittings} from './shipRooms.js'
import {asksFor,clanOf,most} from '../shared/clans.js'
import {cleanName,keyOf} from './crew.js'

// Everybody who has a character here, by number. Whoever is away can be asked
// too, and still counts as one of the clan.
const rolls=new WeakMap()
export function roll(world){
 const list=Object.values(world.people),key=list.map(p=>p.id+p.name).join('|'),old=rolls.get(world)
 if(old?.key===key)return old.names
 const names=Object.fromEntries(list.map(p=>[p.id,p.name]));rolls.set(world,{key,names});return names
}
// Told to each of them once, so that nothing has to ask who belongs to whom.
export function kinfolk(world){
 const clans=world.w.clans??=[],known=new Set(Object.values(world.people).map(p=>p.id))
 for(const c of clans){c.with=c.with.filter(id=>known.has(id));c.asked=c.asked.filter(o=>known.has(o.id)&&!c.with.includes(o.id));if(!c.with.includes(c.lead))c.lead=c.with[0]}
 world.w.clans=clans.filter(c=>c.with.length>1||c.with.length&&c.asked.length)
 for(const p of Object.values(world.people)){const c=clanOf(world.w,p),kin=c?c.with.filter(id=>id!==p.id):[];if(kin.length)p.kin=kin;else delete p.kin}
 for(const p of Object.values(world.people))for(const s of [p.own||(!p.mate&&p.ship),...p.ships||[]])if(s)returnFittings(world,p,s)
}
export function clanAction(world,p,a){
 const {w}=world,all=Object.values(world.people),no=text=>world.msg(text,'',p.id)
 let c=clanOf(w,p)
 const tell=(text,sound='',but=0)=>{for(const id of c.with)if(id!==but&&world.active.has(id))world.msg(text,sound,id)}
 if(a.op==='invite'){
  const o=Number.isSafeInteger(a.id)?all.find(q=>q.id===a.id):all.find(q=>keyOf(q.name)===keyOf(cleanName(a.name)))
  if(!o||o===p)return no('Choose another player on this lake.')
  // Two invitations sent together would put each friend in a separate clan.
  if(!c&&asksFor(w,p).some(k=>k.with.includes(o.id)))return no('You are already invited to this clan. Open Clan to join.')
  if(c?.with.includes(o.id))return no(o.name+' is already in your clan.')
  if(c?.asked.some(q=>q.id===o.id))return no(o.name+' already has an invitation.')
  if(c&&c.with.length+c.asked.length>=most)return no('A clan can have '+most+' members.')
  if(!c)w.clans.push(c={id:++w.serial,name:p.name+'’s clan',lead:p.id,with:[p.id],asked:[]})
  c.asked.push({id:o.id,by:p.id});kinfolk(world)
  no('Invitation sent to '+o.name+'.')
  if(world.active.has(o.id))world.msg(p.name+' invites you to '+c.name+'. Open the menu to answer.','bell',o.id)
  return
 }
 if(a.op==='join'||a.op==='decline'){
  const to=w.clans.find(o=>o.id===a.clan&&o.asked.some(q=>q.id===p.id));if(!to)return no('This invitation is no longer open.')
  if(a.op==='join'&&c)return no('Leave '+c.name+' first.')
  to.asked=to.asked.filter(q=>q.id!==p.id);c=to
  if(a.op==='decline'){tell(p.name+' declined the invitation.');kinfolk(world);return}
  to.with.push(p.id);kinfolk(world)
  tell(p.name+' joined '+to.name+'.','success',p.id)
  world.msg('You joined '+to.name+'. Towns, buildings, chests and vehicles are shared.','success',p.id);return
 }
 if(!c)return no('You are not in a clan.')
 if(a.op==='leave'){
  c.with=c.with.filter(id=>id!==p.id);tell(p.name+' left '+c.name+'.');no('You left '+c.name+'. What you built is still yours.')
  kinfolk(world);return
 }
 if(a.op==='withdraw'){
  const was=c.asked.length;c.asked=c.asked.filter(q=>q.id!==a.id||q.by!==p.id&&c.lead!==p.id)
  if(c.asked.length<was)kinfolk(world);return
 }
 if(c.lead!==p.id)return no('Only the clan leader can do that.')
 if(a.op==='name'){const name=cleanName(a.name);if(name.length<2)return no('Enter a name with at least two letters.');c.name=name;tell('The clan is now called '+name+'.');return}
 const o=c.with.includes(a.id)&&a.id!==p.id&&all.find(q=>q.id===a.id);if(!o)return no('Choose somebody in your clan.')
 if(a.op==='lead'){c.lead=o.id;tell(o.name+' now leads '+c.name+'.')}
 else if(a.op==='remove'){c.with=c.with.filter(id=>id!==o.id);tell(o.name+' was removed from '+c.name+'.');if(world.active.has(o.id))world.msg('You were removed from '+c.name+'. What you built is still yours.','',o.id);kinfolk(world)}
}
