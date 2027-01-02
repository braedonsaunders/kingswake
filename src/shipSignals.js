import * as T from 'three'
import {hulls,sailWind,clamp,pi} from '../shared/navy.js'
import {spars} from '../shared/hullDeck.js'
import {signals,flagDyes} from '../shared/officers.js'
import {sailcloth} from './shipwright.js'

const flags=new Map(signals.map((name,i)=>[name,new T.MeshStandardMaterial({color:flagDyes[i],side:T.DoubleSide})]))
// A yellow streamer calls the hands to cover. A red one stays up
// after the captain has turned back for a second attack.
const cover=new T.MeshStandardMaterial({color:0xffc332,side:T.DoubleSide})
const attack=new T.MeshStandardMaterial({color:0xe62314,side:T.DoubleSide})
export function signal(mark,s,time){
 const fallen=s.lost?clamp((time-s.lost)/4,0,1):0
 // A single-masted boat loses her signal with the spar. The ensign
 // still comes down on the stern staff as she settles.
 const h=hulls[s.hull]
 if(h.oared)return
 const broken=s.mastAt!=null&&time>=s.mastAt&&(h.masts.length===1||!h.steam&&!spars(s.hull)[1].width)
 const order=s.escort?s.signal:s.hoist,age=time-s.flagAt
 const reply=order&&age>=0&&age<7
 const up=!broken&&(s.lost?fallen<1:s.hp>0&&!s.struck&&(s.id>0||s.warrant?reply:s.second||s.brace>7))
 if(!up&&!mark.signal)return
 if(!mark.signal){
  const mast=spars(s.hull).filter(q=>h.steam||q.width).at(-1)
  const g=new T.Group()
  g.position.set(0,mast.height*(s.id>0?1:.88),mast.z)
  mark.root.add(g)
  mark.signal={g,height:g.position.y,cloth:sailcloth(g,cover,'flag',h.B*(s.id>0?1.95:1.56),h.B*(s.id>0?.53:.42),false)}
 }
 const {g,cloth}=mark.signal
 g.visible=up
 if(!up)return
 g.position.y=mark.signal.height*(1-.79*fallen)*(reply?.58+.42*clamp(Math.min(age,7-age)*2,0,1):1)
 cloth.mesh.material=reply?flags.get(order):s.brace>7||s.repair>0?cover:attack
 g.rotation.y=pi/2+s.yaw-sailWind(s,time).yaw
 cloth.draw(time,1,.86,1)
}
