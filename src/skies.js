import {crowns} from '../shared/purse.js'
import {ironPassage} from './ironPassage.js'
import {shipless} from '../shared/start.js'
import * as T from 'three'
import {skies,skyIds,auroraPower,meteorPower,bowPower} from '../shared/skies.js'
const {min,max,hypot}=Math

// Watches what the player is looking at. A thing in the sky goes in the book
// when somebody has stood there and looked at it for a bit.
export function makeSkies(g,u,{send=()=>{}}={}){
 const passage=ironPassage(g,u,send)
 const held={},asked=new Map(),dir=new T.Vector3()
 let since=0,near=null,inside=null,lights=-1
 const see=id=>{if(g.p?.skies?.includes(id)||asked.get(id)>g.clock)return;asked.set(id,g.clock+20);send('sky',{id})}
 function event(m){
  if(m.type!=='sky')return
  const o=skies[m.id]
  g.places?.say(o.name,o.note,{kind:m.id==='lantern'||m.id==='burning'||m.id==='november'?'Seen on the water':'Seen from here',note:m.n+' of '+skyIds.length+' skies · +'+crowns(3),time:8.5})
  if(m.glass)g.places?.say('The weather glass','Somebody left it on your thwart, wrapped in a clean sock, with no note. It knows what is coming.',{kind:'Keepsake',note:'J · Lake Book · Skies',time:7})
  g.sound?.play('page',.8)
 }
 // How long it has gone on, and whether that is long enough.
 const hold=(id,on,dt,need)=>{held[id]=on?(held[id]||0)+dt:max(0,(held[id]||0)-dt*.5);if(held[id]>need){held[id]=0;see(id)}}
 function update(dt,camera,chart,indoors){
  passage(dt,camera,chart,indoors)
  since+=dt;if(since<.25)return
  dt=min(since,.6);since=0
  const p=g.walker||(g.mode==='nav'?g.p?.ship:null),time=g.w?.time||0,fog=g.fog
  if(!p||!g.p?.skies||shipless(g.p)||g.navPaused||!['play','nav'].includes(g.mode)||g.swimmer?.submerged)return
  camera.getWorldDirection(dir)
  const ship=!g.walker,{x,z}=camera.position,out=!indoors,sun=u.sunDir.value,moon=u.moonDir.value,storm=u.storm.value,flat=hypot(dir.x,dir.z)||1
  const toward=(q,by)=>(dir.x*q.x+dir.z*q.z)/flat/(hypot(q.x,q.z)||1)>by
  const lake=ship||[30,70,140].every(d=>chart.height(x+dir.x/flat*d,z+dir.z/flat*d)<0)
  const clear=out&&storm<.25&&fog?.inside<.3
  if(fog){
   const west=x-fog.front,east=fog.back-x,off=west>0?west:east>0?east:0
   hold('wall',out&&fog.k>.6&&off>30&&off<1300&&(west>0?dir.x<-.35:dir.x>.35),dt,3)
   hold('inside',out&&fog.inside>.85,dt,26)
   // Said once for every bank, while there is still time to do something about it.
   if(out&&fog.k>.5&&west>0&&west<950&&near!==fog.id){
    near=fog.id
    const mins=max(1,Math.round(west/10.5/60*2)/2)
    if(!g.p.skies.includes('wall')||ship)g.places?.say('Fog','It is coming down the lake from the west, all in one piece. '+(mins>1?'You have a minute and a half, perhaps.':'You have about a minute.'),{kind:'On the lake',time:6})
    g.sound?.emit('foghorn',{at:{x:x-900,y:8,z:z+300},r:4000,delay:1.5})
    if(ship)g.sound?.bark('topman','fog',{at:{x:p.x,z:p.z,y:13},rank:2,take:0})
   }
   if(fog.inside>.8&&inside!==fog.id){inside=fog.id;if(ship)g.sound?.bark('topman','fog',{at:{x:p.x,z:p.z,y:13},rank:1,delay:5,take:1})}
  }
  const night=Math.floor(time/2400)
  if(lights!==night&&clear&&auroraPower(time)>.55){lights=night;if(ship)g.sound?.bark('topman','lights',{at:{x:p.x,z:p.z,y:13},rank:2})}
  hold('aurora',clear&&auroraPower(time)>.4&&dir.y>-.12&&dir.z<.3,dt,5)
  hold('meteors',clear&&meteorPower(time)>.5&&dir.y>.1,dt,9)
  hold('bow',out&&fog?.inside<.3&&bowPower(time,x,z,sun.y)>.35&&!toward(sun,-.72)&&dir.y>-.2,dt,3)
  hold('thunder',out&&ship&&storm>.7,dt,10)
  hold('moon',clear&&lake&&(g.day??1)<.4&&moon.y>.04&&moon.y<.42&&toward(moon,.93)&&dir.y<.35,dt,4)
  const late=(time+110)%2400>900
  hold('sundown',clear&&lake&&late&&x<-19500&&sun.y>-.03&&sun.y<.17&&toward(sun,.88),dt,5)
  hold('first',clear&&lake&&!late&&sun.y>-.03&&sun.y<.2&&toward(sun,.8),dt,4)
 }
 return {see,event,update,state:()=>({seen:g.p?.skies||[],held:Object.fromEntries(Object.entries(held).filter(([,v])=>v>.1).map(([k,v])=>[k,+v.toFixed(1)]))})}
}
