import {shore,lotTalk,hail,done} from '../shared/firstLight.js'
// Walks somebody through the first quarter of an hour without ever stopping them
// from doing something else: one line in the corner, one marker, one voice.
const {hypot,round}=Math,span=d=>d<950?round(d/10)*10+' m':(d/1000).toFixed(1)+' km'
export function makeFirst(g,{converse,send,note,chart}){
 let called=0,marked=false,since=null
 const step=()=>g.p?.first?.s,west=()=>g.p.district==='west'
 const person=()=>{const i=g.townAt?.()?.npc.findIndex(n=>n.role==='market')??-1;return i<0?null:g.towns?.person('west',i)}
 const spot=()=>g.townAt?.()?.npc.find(n=>n.role==='market')
 return {
  get step(){return step()},
  // He is not selling cedar bailers today.
  meets:who=>step()===0&&west()&&who?.role==='market',
  talk(){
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
    since??=g.clock
    if(!called&&g.clock-since>6&&hypot(o.x-q.x,o.z-q.z)>2.6){called=1;g.sound?.say?.(hail,{voice:'Osric Grey',at:{x:o.x,y:o.y+1.6,z:o.z},rank:3})}
    return {title:'A boat for a button',text:'Osric Grey is waving at you',target:o}
   }
   if(!marked&&!g.lakePin){marked=true;g.lakePin={...shore}}
   if(west())return {title:'First light',text:g.p.ship.name+(g.moored()?' is waiting':g.p.ship.port==='west'||g.p.ship.active?' lies off the end of the pier':' is lying at another town  ·  N'),target:g.pierEnd()}
   const d=hypot(shore.x-q.x,shore.z-q.z)
   const t=g.townAt?.();if(t)return {title:'First light',text:t.port.name+' has a fire already. Find a shore with nobody on it'}
   return {title:'First light',text:d>400&&d<4000?'The empty shore is '+span(d)+' from here. Any free shore will do  ·  B':'Press B and choose where the fire goes. Anywhere you like',target:d>60&&d<4000?{...shore,y:chart().height(shore.x,shore.z)+1.5}:null}
  },
  // And at the helm, where the log line says how far it still is.
  sea(s){
   if(step()!==1)return null
   if(!marked&&!g.lakePin){marked=true;g.lakePin={...shore}}
   if(g.lakePin?.name!==shore.name)return null
   const d=hypot(shore.x-s.x,shore.z-s.z)
   return {...shore,tip:d<520?'Bring her in close and step ashore':d<1500?'Land on any empty shore and press B':'Any empty shore will do. This one is his favourite'}
  },
  event(m){
   if(m.op==='lot'){g.sound?.play?.('coin',.7);g.lakePin={...shore};marked=true;note('10 timber and 4 rations are aboard')}
   if(m.op==='done'){
    if(g.lakePin?.name===shore.name)g.lakePin=null
    setTimeout(()=>g.places?.say('First light',done,{kind:m.name,big:true,time:10,note:m.gold+' crowns from Osric Grey'}),2600)
   }
  }
 }
}
