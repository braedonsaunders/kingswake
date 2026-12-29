import {inRoom,inEngine,shipLocal} from '../shared/cabins.js'
import {atWheel} from '../shared/gangway.js'
import {pad} from './pad.js'
import {unsold,osricLine,waiting,shore,lotTalk,hail,done,free,emptyShore} from '../shared/firstLight.js'
// Walks somebody through the first quarter of an hour without ever stopping them
// from doing something else: one line in the corner, one marker, one voice.
const {hypot,round}=Math,span=d=>d<950?round(d/10)*10+' m':(d/1000).toFixed(1)+' km'
export function makeFirst(g,{converse,send,note,chart}){
 let page,called=0,marked=false,since=null,near=null,sought=-9,here=false,felt=-9
 // The compass, map and journal follow the same landing. Keep a player's own
 // waypoint, and don't put a pin back once they've reached it.
 function mark(to){
  const pin=g.lakePin
  if(pin?pin.name!==shore.name:marked)return
  if(!pin||!to||pin.x!==to.x||pin.z!==to.z)g.lakePin=to&&{...to}
  marked=!!to
 }
 // The first camp across the bay may already belong to a neighbour.
 let bay=shore,checked=-9
 function across(){
  if(g.clock-checked>5){
   checked=g.clock
   const v=g.w.province
   if(!v.holds?.length||free(chart(),v,shore.x,shore.z))bay=shore
   else if(!bay||!free(chart(),v,bay.x,bay.z)){
    const other=emptyShore(chart(),v,shore)
    bay=other&&{...other,name:shore.name}
   }
  }
  return bay
 }
 // Pick a beach at the oars. Search again only if it's taken or out of
 // reach. The journal can ask even while another errand is on the compass.
 function destination(){
  const q=g.walker
  if(!q?.row)return near||across()
  if(g.clock-sought>5){
   sought=g.clock
   if(!near||hypot(near.x-q.x,near.z-q.z)>2600||!free(chart(),g.w.province,near.x,near.z)){
    const to=emptyShore(chart(),g.w.province,q)
    near=to&&{...to,name:shore.name}
   }
  }
  return near
 }
 // Somebody who has just been sold a boat has enough to think about. The lake
 // and the gossips wait until they have walked a few steps with it.
 let sold=null
 const step=()=>waiting(g.p)?0:g.p?.first?.s,west=()=>g.p.district==='west'
 const person=()=>{const i=g.townAt?.()?.npc.findIndex(n=>n.role==='market')??-1;return i<0?null:g.towns?.person('west',i)}
 const spot=()=>g.townAt?.()?.npc.find(n=>n.role==='market')
 return {
  get locked(){return unsold(g.p)},
  get reason(){return osricLine},
  get step(){return step()},
  get hush(){const q=g.walker;if(sold&&(!q||q.row||g.clock-sold.at>25||hypot(q.x-sold.x,q.z-sold.z)>14))sold=null;return !!sold},
  destination,
  // He is not selling cedar bailers today.
  meets:who=>step()===0&&west()&&who?.role==='market',
  talk(){
   page??=g.p.first.page||'first'
   g.sound?.hushGroup?.('auction')
   converse({id:'west',name:'West Reach'},{id:'market',talk:lotTalk,face:person()?.actor,pick:c=>{
    if(c.lot){page=null;send('first',{op:'lot'})}
    else if(c.to){page=c.to;send('first',{op:'talk',page})}
   }},page==='first'?undefined:page)
  },
  // What the corner of the screen says on foot, or nothing at all.
  guide(){
   const s=step(),q=g.walker
   // Lit. It is a shore with somebody on it now.
   if(s>1&&g.lakePin?.name===shore.name)g.lakePin=null
   if(q?.aboard){
    const dock=g.dock(),helm=dock?.helm
    const pos=shipLocal(g.p.ship,q)
    if(inRoom(g.p.ship,pos)||inEngine(g.p.ship,pos))return null
    if(helm)return {title:g.p.ship.name,text:atWheel(dock,q)?'Cast off when you’re ready.':'Go up the steps to the wheel to cast off, or press '+(pad.on?'X':'E')+(dock.distant?' to row back to the pier.':' to go ashore.'),target:helm}
   }
   if(!q||s===undefined||s>1)return null
   if(s===0){
    if(!west()||q.row||q.swim)return {title:'A boat for a button',text:'Return to Osric Grey on the West Reach pier to finish the deal.'}
    const o=spot();if(!o)return null
    if(g.opening?.quiet){called=1;return null}
    since??=g.clock
    if(!called&&g.clock-since>6&&hypot(o.x-q.x,o.z-q.z)>2.6){called=1;g.sound?.say?.(hail,{voice:'Osric Grey',at:{x:o.x,y:o.y+1.6,z:o.z},rank:3})}
    return {title:'A boat for a button',text:page||g.p.first.page?'Osric Grey is waiting. Speak to him to finish the deal.':'Osric Grey is waving at you',target:o}
   }
   if(q.row){
    mark(destination())
    if(!near)return {title:'First light',text:'Any shore with nobody on it will do'}
    const d=hypot(near.x-q.x,near.z-q.z);return {title:'First light',text:d>45?'Nobody lives on that shore, '+span(d)+' off. Row over and light the fire':'Step ashore here, and press B to light the fire',target:{...near,y:near.y+1.5}}
   }
   if(west()&&!q.swim){sought=-9;near=null}
   mark(near||across())
   if(q.swim)return {title:'First light',text:g.canBoard?.()?'Climb aboard '+g.p.ship.name+' or swim back to the pier.':west()?'Swim to the side of the pier and pull yourself up':'Swim for the shore'}
   if(q.gang)return {title:'First light',text:'Walk up the plank and follow the steps to the wheel.',target:g.dock()?.helm}
   if(west()){
    const s=g.p.ship,side=s.active||s.port!=='west'?null:g.shipSide()
    if(!side)return {title:'First light',text:s.name+(s.active?' is out on the water':s.port==='west'?' lies off the end of the pier':' is lying at another town  ·  N')+'. The skiff at the pier will do'}
    if(g.dock()?.distant)return {title:'First light',text:'Row out to '+s.name+' from the end of the pier.',target:side}
    return {title:'First light',text:s.name+(g.moored()?' is waiting. Walk up the plank, or take the skiff to the empty shore.':' lies at the end of the pier'),target:side}
   }
   if(g.clock-felt>.6){felt=g.clock;here=!q.swim&&!g.townAt?.()&&free(chart(),g.w.province,q.x,q.z)}
   if(here)return {title:'First light',text:'Nobody lives here. Press B and choose where the fire goes'}
   const to=near||across();if(!to)return {title:'First light',text:'Any shore with nobody on it will do'}
   const d=hypot(to.x-q.x,to.z-q.z)
   const t=g.townAt?.();if(t)return {title:'First light',text:t.port.name+' has a fire already. Find a shore with nobody on it'}
   return {title:'First light',text:d>400&&d<4000?'The empty shore is '+span(d)+' from here. Any free shore will do':near&&d<60?'Find level ground and press B to light the fire':'Any shore with nobody on it will do',target:d>(near?5:60)&&d<4000?{...to,y:chart().height(to.x,to.z)+1.5}:null}
  },
  // And at the helm, where the log line says how far it still is.
  sea(s){
   if(step()!==1)return null
   sought=-9;near=null;const to=across();mark(to)
   if(!to||g.lakePin?.name!==shore.name)return null
   const d=hypot(to.x-s.x,to.z-s.z)
   return {...to,tip:!s.sail&&(s.speed||0)<1?(pad.on?'D-pad up sets the sails. The left stick steers':'W sets the sails. A and D steer'):d<520?'Bring her in close and step ashore':d<1500?'Land on any empty shore and press B':'Any empty shore will do. This one is his favourite'}
  },
  event(m){
   if(m.op==='aboard'){
    sold=null;sought=-9;near=null
    if(m.lit)return g.places?.say('A sailor on deck','“We came with the boat, Captain. We saw your fire. Take the wheel up those steps and we’ll get under way.”',{kind:g.p.ship.name,now:true,aside:true,time:9})
    const to=across();mark(to)
    const shoreLine=to===shore?'Osric’s shore is across Keith’s Bay.':to?'I’ve marked an empty shore on your chart.':'Any empty shore will do.'
    g.places?.say('A sailor on deck','“We came with the boat, Captain. '+shoreLine+' Take the wheel up those steps. We’ll help you get there and light that fire.”',{kind:g.p.ship.name,now:true,aside:true,time:9})
   }
   if(m.op==='lot'){const q=g.walker;sold=q&&{x:q.x,z:q.z,at:g.clock};g.sound?.play?.('coin',.7);if(g.p.first.s<2)mark(across());note('Received 10 timber, 4 rations and a boat called '+(g.p.ship?.name||'Daybreak'))}
   if(m.op==='done'){
    if(g.lakePin?.name===shore.name)g.lakePin=null
    setTimeout(()=>g.places?.say('First light',done,{kind:m.name,big:true,time:10,note:m.gold+' crowns from Osric Grey'}),2600)
   }
  }
 }
}
