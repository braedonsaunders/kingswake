import './concealment.css'
import {posture} from '../shared/posture.js'

let mark,shown
export function hiding(g){
 const sign=g.mode==='play'&&!g.clean&&posture(g.walker)&&g.concealment
 if(!sign){
  if(shown){mark.hidden=true;shown=null}
  if(!posture(g.walker))g.concealment=null
  return
 }
 if(sign===shown)return
 if(!mark){
  mark=document.createElement('div')
  mark.id='concealment'
  document.body.append(mark)
 }
 shown=sign
 mark.hidden=false
 mark.dataset.state=sign.state
 mark.textContent=[sign.state,sign.sense,sign.direction,sign.metres!=null&&sign.metres+' m'].filter(Boolean).join('  ·  ')
}
