import {shore,lotTalk,hail,done,free,emptyShore} from '../shared/firstLight.js'
// Walks somebody through the first quarter of an hour without ever stopping them
// from doing something else: one line in the corner, one marker, one voice.
const {hypot,round}=Math,span=d=>d<950?round(d/10)*10+' m':(d/1000).toFixed(1)+' km'
export function makeFirst(g,{converse,send,note,chart}){
 let called=0,marked=false,since=null,near=null,sought=-9,here=false,felt=-9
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
   // By oar it is any shore at all, and the nearest is good enough.
   if(q.row){
    if(!near||g.clock-sought>5){sought=g.clock;near=emptyShore(chart(),g.w.province,q)||near}
    if(!near)return {title:'First light',text:'Any shore with nobody on it will do'}
    const d=hypot(near.x-q.x,near.z-q.z);return {title:'First light',text:d>45?'Nobody lives on that shore, '+span(d)+' off. Row over and light the fire':'Step ashore here, and press B to light the fire',target:{...near,y:near.y+1.5}}
   }
   if(west()){
    const s=g.p.ship,side=s.active?null:g.shipSide()
    if(!side)return {title:'First light',text:s.name+(s.active?' is out on the water':' is lying at another town  ·  N')+'. The skiff at the pier will do'}
    return {title:'First light',text:s.name+(g.moored()?' is waiting. So is the skiff, if you would rather row':' lies at the end of the pier'),target:side}
   }
   if(g.clock-felt>.6){felt=g.clock;here=!q.swim&&!g.townAt?.()&&free(chart(),g.w.province,q.x,q.z)}
   if(here)return {title:'First light',text:'Nobody lives here. Press B and choose where the fire goes'}
   const d=hypot(shore.x-q.x,shore.z-q.z)
   const t=g.townAt?.();if(t)return {title:'First light',text:t.port.name+' has a fire already. Find a shore with nobody on it'}
   return {title:'First light',text:d>400&&d<4000?'The empty shore is '+span(d)+' from here. Any free shore will do':'Any shore with nobody on it will do',target:d>60&&d<4000?{...shore,y:chart().height(shore.x,shore.z)+1.5}:null}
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
