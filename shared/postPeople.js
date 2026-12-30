import {postDecks} from './seaDecks.js'
const {abs,sin,cos,PI}=Math,sides=[-1,1]

export const postPeople=new Map()
export function postCasts(cast){
 for(const [id,deck] of postDecks){
  const people=[]
  postPeople.set(id,people)
  function add(as,x,y,z,face,job,prop,inside=false,seat){
   const i=people.length
   people.push({id:seat||i,as,x,y,z,face,role:job,prop,inside,seat,seed:713+i*17,hat:inside?null:undefined,
    mobile:true,yield:false,walk:false,offset:i*1.42})
  }
  if(id==='tap'){
   add('cook',0,1.91,-7.94,PI,'wave',null,true,'cook')
   add('sailor',-1.24,1.91,-7.94,PI,'sup','tankard',true,'mug')
   add('merchant',1.79,1.91,-8.03,2.89,'tally',null,true,'slate')
   add('deckhand',1.21,1.9,-6.07,-.14,'chat',null,true,'runner')
   add('sailor',2.32,1.9,-5.81,.62,'sup','tankard',true,'salt')
   add('raider',-.76,1.93,8.94,0,'lean',null,true,'smuggler')
   add('merchant',1.34,1.93,7.4,1.25,'sup','tankard',true,'broker')
   add('deckhand',-2.83,2.02,-4.11,-1.92,'lute','lute',true,'lute')
   add('sailor',-2.81,2.02,-2.83,-1.5,'fiddle','fiddle',true,'fiddle')
   add('maid',-1.58,1.9,-4.48,1.94,'clap',null,true,'clap')
   add('docker',-1.63,1.9,-2.25,1.03,'dance',null,true,'dance')
   for(const f of sides)for(const k of sides){
    add((f>0?['merchant','sailor']:['captain','docker'])[k>0?1:0],2.38+.41*k,1.884,-3.4+f*.85,f>0?0:PI,'dine',null,true,f>0?k>0?'flush':'stake':k>0?'knave':'deal')
    add((f>0?['docker','sailor']:['merchant','goodwife'])[k>0?1:0],f*2.39,1.86,2.85+k*.87,k>0?0:PI,f>0&&k<0?'sleep':'dine',null,true,f>0?k>0?'soup':'sleep':k>0?'widow':'stew')
   }
  }
  for(const f of sides){
   if(id==='tap')add('docker',f*4.64,1.82,-2.24,-f*PI/2,'sup','tankard',false,f>0?'starboard':'port')
   if(id==='float'){
    for(const i of [-2,-1,1,2]){
     const z=i*4.34,y=deck.floor(0,z),j=i*f+(i*f<0?2:1)
     add(['sailor','docker','merchant','goodwife'][j],f*1.59,y,z+(abs(i)===1?-.69*i:.89*sin(i*8+f)),-f*1.52,['lean','browse','hear','chat'][j])
     add(['merchant','maid','sailor','cook'][j],f*4.08,1.99,z+.27*cos(i*4+f),f*1.51,['wave','tally','lift','chat'][j])
    }
    add('deckhand',f*1.64,1.82,5.62,-1.86*f,'bring','sack')
    add('docker',f*1.51,1.82,-5.57,-1.3*f,'sup','tankard')
   }
   if(id==='gaol')for(const i of [-3,-1,1,3])add(i>0?'sailor':'docker',f*3.03,1.81,i*2.54+.27,-f*PI/2,i>0?'lean':'wave')
   if(id==='bones')add('raider',-.88,deck.floor(-.88,f*2.68),f*2.68,PI/2,'lean')
   if(id==='boom'){
    add('raider',f*3.7,2,2.7,-f*PI/2,'wave')
    add('sailor',f*2.55,6.88,-30,-f*PI/2,'sup','tankard')
   }
   if(id==='keep')add('deckhand',f*13.05,2,-2.9,-f*PI/2,'sup','tankard')
  }
  cast({id:'post-'+id,deck,x:deck.x,z:deck.z,r:40,people,
   active:w=>!['bones','gaol'].includes(id)||!(w.fleet?.posts?.[id]>w.time),
   pose(p,t,o){
    o.x=p.x;o.y=p.y;o.z=p.z;o.a=p.face-PI
    o.clip=p.role==='sleep'?'dine':p.role;o.run=t+p.offset;o.prop=p.prop
   }})
 }
}
