import {seaPosts,served,service} from './rovers.js'
import {floatingLocal} from './floatingDeck.js'

const {abs,hypot}=Math
// The plank, rails and walls use the same measurements as the carpenter.
// Positive v is aft. The Red Gate has its landing on the south tower.
export const postDecks=new Map()
for(const post of seaPosts){
 const id=post.id,fort=id==='keep',gate=id==='boom',edge=fort?16:gate?5:5.8,berth=edge+3.6
 const deck={...post,z:post.z+(gate?15:0),edge,berth,
  floor(u,v){
   if(fort||gate)return 2
   if(id==='tap'&&abs(u)<3.8&&abs(v)<9.45)return 1.884
   const y=1.8+1.25*(v/21)**4
   return id==='bones'?y-.84-.125*Math.max(-edge,Math.min(edge,u))+.047*v:y
  },
  inside(u,v){
   const x=abs(u),z=abs(v)
   if(x>edge-.45)return x<=berth-.2&&z<=.69
   if(fort)return x>=12.5&&v>=-4.26&&v<=3.57
   if(gate)return x>=2.6&&v>=-3.07&&v<=4.1
   if(z>17||x>5.4-5.8*(v<0?.98:.35)*(z/21)**3)return false
   if(id==='tap'){
    if(x>3.4&&x<4.22&&z>.78&&z<9.89||abs(z-9.5)<.4&&x<4.22)return false
    if(x<3.4){
     if(abs(v-5.4)<.38&&x>.74||v< -6.3)return false
     if(v< -5&&u< -2.04||abs(v-2.85)<1.62&&x>1.1||abs(v+3.4)<1.56&&x>1.15)return false
     if(v>6.3&&(x>1.47||v>7.8))return false
    }
    if(abs(z-12)<.69&&(x<.68||abs(x-2.65)<.92))return false
   }
   if(id==='float'&&(z>1.66&&z<11.22&&x>1.08&&x<4.45||abs(z-13)<.57&&abs(x-2.8)<.57))return false
   if(id==='gaol'&&(x<4.24&&z<11.92&&z>.83||abs(v-13.6)<.5&&x<.48))return false
   if(id==='bones'&&(u>.65&&v>2.28||u<-.35&&v< -3.59||x>3&&z<11&&z>.75||u< -1.52&&z>.75&&z<5.6||abs(u-1.2)<1.1&&abs(v+1)<.96||v>6||v< -8))return false
   return true
  }}
 postDecks.set(id,deck)
}

export function atPost(q,s,fleet,time){
 const deck=postDecks.get(q.floatPost),{u,v}=floatingLocal(deck,q.x,q.z),id=deck.id
 if(q.bank*u>deck.edge+.9)return {key:'leave',text:'Return to the ship'}
 const near=(x,z,d=1.95)=>hypot(u-x,v-z)<d
 if(id==='tap'&&near(0,8.1))return {key:'tip',text:'Ask the smugglers about a captain'}
 if(served(deck,s,fleet,time))return
 if(id==='float'&&abs(v)>1.22&&abs(v)<10.65){
  if(v<0)return {key:id,text:service.float}
  return {key:'grape',text:'Trade 1 ore for 4 grape shot'}
 }
 if(id==='tap'&&near(0,-6.7)||id==='bones'&&near(1.2,-1))return {key:id,text:service[id]}
 if(id==='gaol'){
  if(!q.keys&&near(0,13.1))return {key:'keys',text:'Take the turnkey’s keys'}
  if(near(3.9*q.bank,0))return q.keys?{key:id,text:service[id]}:{key:'hint',text:'Look for the keys'}
 }
 if(id==='keep'&&near(13.6*q.bank,-4.4)||id==='boom'&&near(3.3*q.bank,-3.8))return {key:id,text:service[id]}
}
