// Local coordinates from the same wall and hearth as the daily rounds.
import {soupRoom} from './quietAcre.js'
import {placesIn,cramped} from '../../shared/settle/interiors.js'
import {fittings,rushes} from '../peoples/fittings.js'
import {sides} from '../portsMason.js'

export function furnish(m,b,p){
 const {w,d,wood}=p,X=w/2-.42,Z=d/2-.42
 const board=(x,z,W,D,H=.79)=>{
  for(const f of sides)for(const g of sides)m.box('oak',wood,x+f*(W/2-.1),0,z+g*(D/2-.1),.11,H-.08,.11)
  m.box('oak',wood,x,H-.08,z,W,.08,D)
 }
 if(b.soup)return soupRoom(m,placesIn(b,p).seats,board)
 if(!cramped(b,p))for(const q of placesIn(b,p).seats)m.put('stool',q.x,0,q.z,q.a,1.1)
 if(['house','hut','cabin','inn','cookhouse','store'].includes(b.type)){
  const style=fittings(p.race)
  rushes(m,0,.012,Z*.5,Math.min(2,w*.34),1.33,p.seed)
  style.candle(m,-w*.34,p.h-.1,-Z,.94,.88)
 }
 switch(b.type){
  case 'inn':
   board(-X*.35,-Z+.93,w*.46,.74,1)
   m.put('bottle',-X*.35,1,-Z+.93,0,1)
   for(const f of sides){
    board(f*(X-.98),Z*.15,.74,1.63)
    for(const g of sides)m.put('bowl',f*(X-.98),.79,Z*.15+g*.37,0,1)
   }
   break
  case 'store':case 'station':case 'depot':{
   const shop=b.type==='store',z=shop?-Z*.28:-Z+.88
   board(0,z,shop?Math.min(w*.62,4.4):Math.min(w*.5,3.4),.81,.94)
   m.put('coil',-.53,.94,z,0,.75)
   m.put('sack',-X,0,-Z+.48,.7,1)
   break
  }
  case 'cookhouse':
   board(0,.3,.9,1.63)
   m.put('bowl',0,.79,.3,0,1)
   break
  case 'chapel':
   m.box('oak',wood,0,0,-Z+.86,w-.7,.24,2.2)
   board(0,-Z+.54,2,.65,1.16)
   break
  case 'netshed':case 'boathouse':
   m.put('netheap',-X+.2,0,-Z+.51,0,1)
   m.put('fishbasket',X,0,-Z+.38,.31,1)
   m.put('coil',X,0,Z-.35,.2,.95)
   break
  case 'icehouse':
   rushes(m,0,.01,-Z+.25,w-.66,1.14,p.seed)
   for(let i=-2;i<=2;i++)for(let j=0;j<(i%2?2:3);j++)
    m.box('rock',j%2?0xacc1be:0x8fa6a7,i*.76+.03*j,.014+j*.34,-Z+.22,.747,.337,.7)
   m.put('coil',-X+.23,0,-Z+.97,0,.82)
   break
  case 'smithy':
   m.put('bucket',-X+.3,0,-Z+.36,.2,.9)
   board(X,0,.68,2.3)
   for(let i=-2;i<=2;i++)m.box('plain',0x464043,X,.79,i*.24,.44,.089,.13)
   break
  case 'barn':case 'stable':case 'mill':
   for(const f of sides)for(let i=0;i<4;i++)m.put('sack',X*f,0,-Z+.53+i*.71,i,1)
   break
  case 'tent':case 'bigtent':case 'leanto':
   m.put('sack',-.64,0,-Z+.18,.7,.82)
   break
  default:
   if(X>2){
    board(X-.89,Z*.2,.62,1.31)
    m.put('bowl',X-.89,.79,Z*.2,0,1)
    board(-X+.41,-Z+.86,.89,1.94,.38)
    m.put('bedroll',-X+.41,.38,-Z+.24,0,.85)
   }
 }
}
