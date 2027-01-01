// Furnishing the cabin while she sails. The sea goes on around it: one walks about
// as before, and the bar and the thing in hand are the same as ashore.
import {shipRoom} from '../shared/shipRooms.js'
import {ours} from '../shared/clans.js'
import {buildKey,buildHUD,buildOverlay,samplePiece} from './buildView.js'
import {turnItem} from './buildBook.js'

export function cabinFit(g,{trigger,write,stock,pad}){
 const page=()=>document.getElementById('planner'),keys=new Set()
 let on=false,told=0
 const local=()=>g.deckPos?.()
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear())
 function begin(kind){
  if(!shipRoom(g.p?.ship,local()))return false
  if(!shipRoom(g.p.ship,local()).span){g.note('This cabin has no spare floor space.');return true}
  if(!ours(g.p.ship.id,g.p)){g.note('Only the captain and clan can furnish this ship.');return true}
  g.workshop.fetch?.().catch(()=>{})
  g.survey={first:true,palette:false,sea:true,x:0,z:0,zoom:33,kind:'deck',r:0,trestle:false,rise:0,snap:true,bearing:0,mx:innerWidth/2,my:innerHeight/2,room:{kind:'table',r:0}}
  on=true;keys.clear();page().hidden=false;document.body.classList.add('fitting');trigger(kind?'room-'+kind:'page-rooms');buildOverlay(page(),g.survey,pad.on)
  return true
 }
 function end(){if(!on)return;on=false;keys.clear();page().hidden=true;document.body.classList.remove('fitting');g.survey=null}
 return {begin,end,get on(){return on},held:k=>keys.has(k),
  key(code,shift){
   if(['Escape','KeyB'].includes(code)){end();return true}
   keys.add(code)
   if(code==='BracketLeft'||code==='BracketRight')trigger(code==='BracketLeft'?'lower':'raise')
   else if(code==='KeyR')trigger('rotate')
   else if(code==='KeyC')samplePiece(g,trigger)
   else if(!buildKey(g,code,trigger,shift))return ['KeyQ','KeyX','KeyF','KeyV','KeyZ','Tab'].includes(code)
   return true
  },
  click(){if(on&&!g.rooms.place()&&pad.on)pad.rumble(.18,0,40)},
  wheel(d){turnItem(g,d>0?1:-1,trigger)},
  // After the eyes are where they will be in this frame.
  frame(camera){
   if(!on)return
   if(g.mode!=='nav'||!shipRoom(g.p.ship,local()))return end()
   const s=g.survey,o=g.rooms.aim(camera);s.error=o?.error||'';s.remove=g.rooms.look()
   if(g.clock<told&&told-g.clock<1)return
   told=g.clock+.07;buildOverlay(page(),s,pad.on);buildHUD(g,write,stock,pad.on)
  }
 }
}
