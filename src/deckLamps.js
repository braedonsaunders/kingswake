import * as T from 'three'
import {deckMap,setDeck} from './light.js'
import {glows} from './steamship.js'
import {saloon,main,office,house,Y1,Y2} from '../shared/steamDeck.js'
// What the lamps of a steamer do to her own decks. She carries them with her, so
// it is written down once in her own frame, a sheet to every deck, and goes where
// she goes: the same light from the far end of the promenade as from under it.
const {min,max,hypot,ceil,sqrt}=Math,{across:W,along:H,wide,long,row,data,width}=deckMap,half=T.DataUtils.toHalfFloat
const rooms=[[['office',main.x,office.z0,office.z1]],[['saloon',saloon.x,saloon.z0,saloon.z1]],[['house',house.x,house.z0,house.z1]]]
// What stands between the two sides of her.
const blocks=[[main.x,main.z0,main.z1],[saloon.x,saloon.z0,saloon.z1],[house.x,house.z0,house.z1]]
const within=([x,a,b],u,v,by=0)=>Math.abs(u)<x-by&&v>a+by&&v<b-by
let done=false
function write(){
 done=true
 for(let k=0;k<3;k++){
  const here=glows.filter(q=>(q[1]<Y1?0:q[1]<Y2?1:2)===k)
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const x=((i+.5)/W-.5)*wide,z=((j+.5)/H-.5)*long,room=rooms[k].find(r=>within(r.slice(1),x,z))?.[0]||'',sum=[0,0,0,0]
   for(const [u,y,v,I,r] of here){
    if(r!==room)continue
    const dx=u-x,dz=v-z,q=dx*dx+dz*dz,f=q/(I/.09);if(f>=1)continue
    if(!room){const n=ceil(hypot(dx,dz)/.4);let shut=false;for(let s=1;s<n&&!shut;s++)shut=within(blocks[k],x+dx*s/n,z+dz*s/n,.25);if(shut)continue}
    const w=I/(q+1.3)*(1-f)*(1-f);sum[0]+=w;sum[1]+=w*dx;sum[2]+=w*dz;sum[3]+=w*y
   }
   const o=((row+j)*width+k*W+i)*4;for(let c=0;c<4;c++)data[o+c]=half(sum[c])
  }
 }
 deckMap.changed()
}
// at: where she is, or null when there is none about.
export function lightDecks(at,k=1){if(!at||k<=0)return setDeck();if(!done)write();setDeck(at.x,at.z,at.yaw,k)}
