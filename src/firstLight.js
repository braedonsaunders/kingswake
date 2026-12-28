import {pad} from './pad.js'
import {shore,lotTalk,hail,done,free,emptyShore} from '../shared/firstLight.js'
// Walks somebody through the first quarter of an hour without ever stopping them
// from doing something else: one line in the corner, one marker, one voice.
const {hypot,round}=Math,span=d=>d<950?round(d/10)*10+' m':(d/1000).toFixed(1)+' km'
export function makeFirst(g,{converse,send,note,chart}){
 let aboard=false,called=0,marked=false,since=null,near=null,sought=-9,here=false,felt=-9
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
 const step=()=>g.p?.first?.s,west=()=>g.p.district==='west'
 const person=()=>{const i=g.townAt?.()?.npc.findIndex(n=>n.role==='market')??-1;return i<0?null:g.towns?.person('west',i)}
 const spot=()=>g.townAt?.()?.npc.find(n=>n.role==='market')
 return {
  get step(){return step()},
  get hush(){const q=g.walker;if(sold&&(!q||q.row||g.clock-sold.at>25||hypot(q.x-sold.x,q.z-sold.z)>14))sold=null;return !!sold},
  destination,
  // He is not selling cedar bailers today.
  meets:who=>step()===0&&west()&&who?.role==='market',
  talk(){
   g.sound?.hushGroup?.('auction')
   converse({id:'west',name:'West Reach'},{id:'market',talk:lotTalk,face:person()?.actor,pick:c=>c.lot&&send('first',{op:'lot'})})
  },
  // What the corner of the screen says on foot, or nothing at all.
  guide(){
   const s=step(),q=g.walker
   // Lit. It is a shore with somebody on it now.
   if(s>1&&g.lakePin?.name===shore.name)g.lakePin=null
   if(!q||s===undefined||s>1)return null
   if(s===0){
    if(!west())return null
    const o=spot();if(!o)return null
    if(g.opening?.quiet){called=1;return null}
    since??=g.clock
    if(!called&&g.clock-since>6&&hypot(o.x-q.x,o.z-q.z)>2.6){called=1;g.sound?.say?.(hail,{voice:'Osric Grey',at:{x:o.x,y:o.y+1.6,z:o.z},rank:3})}
    return {title:'A boat for a button',text:'Osric Grey is waving at you',target:o}
   }
   if(q.row){
    mark(destination())
    if(!near)return {title:'First light',text:'Any shore with nobody on it will do'}
    const d=hypot(near.x-q.x,near.z-q.z);return {title:'First light',text:d>45?'Nobody lives on that shore, '+span(d)+' off. Row over and light the fire':'Step ashore here, and press B to light the fire',target:{...near,y:near.y+1.5}}
   }
   if(west()&&!q.swim){sought=-9;near=null}
   mark(near||across())
   if(q.swim)return {title:'First light',text:west()?'Swim to the side of the pier and pull yourself up':'Swim for the shore'}
   if(west()){
    const s=g.p.ship,side=s.active?null:g.shipSide()
    if(!side)return {title:'First light',text:s.name+(s.active?' is out on the water':s.port==='west'?' lies off the end of the pier':' is lying at another town  ·  N')+'. The skiff at the pier will do'}
    return {title:'First light',text:s.name+(g.moored()?' is waiting. So is the skiff, if you would rather row':' lies at the end of the pier'),target:side}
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
   if(!aboard){aboard=true;g.places?.say(s.name,'They have rowed her out past the end of the pier. '+(['','One sailor was','Two sailors were','Three sailors were','Four sailors were','Five sailors were','Six sailors were','Seven sailors were','Eight sailors were'][s.crew]||s.crew+' sailors were')+' asleep below, and '+(s.crew===1?'seems':'seem')+' to come with the boat.',{kind:'Aboard',time:8})}
   sought=-9;near=null;const to=across();mark(to)
   if(!to||g.lakePin?.name!==shore.name)return null
   const d=hypot(to.x-s.x,to.z-s.z)
   return {...to,tip:!s.sail&&(s.speed||0)<1?(pad.on?'D-pad up sets the sails. The left stick steers':'W sets the sails. A and D steer'):d<520?'Bring her in close and step ashore':d<1500?'Land on any empty shore and press B':'Any empty shore will do. This one is his favourite'}
  },
  event(m){
   if(m.op==='lot'){const q=g.walker;sold=q&&{x:q.x,z:q.z,at:g.clock};g.sound?.play?.('coin',.7);const to=across();g.lakePin=to&&{...to};marked=!!to;note('Received 10 timber, 4 rations and a boat called '+(g.p.ship?.name||'Daybreak'))}
   if(m.op==='done'){
    if(g.lakePin?.name===shore.name)g.lakePin=null
    setTimeout(()=>g.places?.say('First light',done,{kind:m.name,big:true,time:10,note:m.gold+' crowns from Osric Grey'}),2600)
   }
  }
 }
}
