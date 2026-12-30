import {workerKey,reactionAt,absent} from '../shared/citizens.js'
import {reactFigure} from './reactFigure.js'
// The towns stop drawing below ground. Use the same settler and clothes
// here, with the clock of the actual load instead of a second walker.
import {seeded} from '../shared/rules.js'
import {minerAt} from '../shared/mineWorks.js'
import {makePerson} from './people.js'
import {outfit,complete} from './wardrobe.js'
import {present,wear} from './figures.js'
import {women,given} from './throng.js'
import {errand} from './errands.js'
import {single} from './props.js'
import {hatFor,wearHat,hatWeather} from './hats.js'
import {lightData} from './webgpu/lightField.js'

function miner(root,q){
 const lady=women.has(q.k),r=seeded(q.s||q.id)
 r()
 const kind=present(q.k,lady),look=complete(kind,outfit(q.k,r)),size=lady?.95+r()*.05:.98+r()*.06
 const breadth=size*(1+(look.shape?.[1]||0)*.082),cap=hatFor(kind,look,hatWeather(lightData[11]))
 const man=makePerson('settler',kind),{group}=man
 wear(man,q.id,cap?{...look,hat:cap}:look)
 const hat=cap&&wearHat(group,kind,cap),pick=given(group,'pick'),lamp=single('shiplamp')
 lamp.scale.setScalar(.64)
 lamp.position.set(-.234,.667,.054)
 group.add(lamp)
 group.scale.set(breadth,size,breadth)
 root.add(group)
 const job=errand(group)
 return {man,group,pick,job,drop(){
  group.removeFromParent()
  hat?.release()
  group.children[0].skeleton.dispose()
 }}
}

export function mineCrew(root){
 const live=new Map(),lines=['“Mind the swing.”','“Hear that ring? Good stone.”','“All downhill on the way to work.”']
 let spoke=-60,line=0
 return (v,eye,g)=>{
  let light,nearest=14
  const time=g.w.time
  for(const f of live.values())f.group.visible=false
  for(const t of v.mineRails||[]){
   const c=t.crew
   if(!c)continue
   const p=minerAt(t,v.shafts?.find(l=>l.id===c.lift),time)
   if(!p)continue
   const d=Math.hypot(p.x-eye.x,p.y+1-eye.y,p.z-eye.z)
   if(d>25)continue
   const q=g.hearths[c.h]?.folk.find(o=>o.id===c.q)
   if(!q)continue
   const key=workerKey(c.h,q.id),fear=reactionAt(g.w,key)
   if(absent(g.w,key))continue
   let f=live.get(key)
   if(!f)live.set(key,f=miner(root,q))
   const {group,man,job,pick}=f,age=Math.max(0,time-c.start)
   group.shotId=key;group.visible=true
   group.position.set(p.x,p.y,p.z)
   group.rotation.y=fear?.a??p.a
   const stepping=p.step&&Math.abs(p.step)<1
   man.update(time,p.walk||stepping?1:0)
   if(pick)pick.visible=!p.sit
   man.grasp(1,1)
   if(p.pick){
    man.grasp(-1,1)
    job.do('chop',Math.min(1,age*4),age)
   }else if(p.sit)job.do('sit',1,age)
   if(fear)reactFigure(man,fear)
   if(d<nearest){
    nearest=d
    light={x:p.x-.24*Math.cos(p.a),y:p.y+.77,z:p.z+.24*Math.sin(p.a)}
    if(d<4.5&&p.pick&&age>.6&&time-spoke>45&&g.mode==='play'&&!g.p.mineAir&&!g.clean&&
     !g.shore.ray(eye,{x:p.x-eye.x,y:p.y+1-eye.y,z:p.z-eye.z},d-.2)){
     spoke=time
     g.note(q.n.split(' ')[0]+'  '+lines[line++%lines.length])
    }
   }
  }
  for(const [key,f] of live)if(!f.group.visible){f.drop();live.delete(key)}
  return light
 }
}
