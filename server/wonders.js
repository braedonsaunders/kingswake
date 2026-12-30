import {signAction} from './company.js'
import {pay} from './goods.js'
import {isNight} from '../shared/talk.js'
import {weatherAt} from '../shared/skies.js'
import {calendar} from '../shared/season.js'
import {markAt,reachMark,siteById} from '../shared/sites.js'
import {spin,wonderHeight} from '../shared/wonders.js'

const sounds={ring:'bell-ship',bribe:'coin',donate:'chest',ride:'creak',listen:'page',dance:'step-wood',row:'plunge',tow:'rope',feed:'food','sign-on':'page',light:'sizzle',play:'note'}
export function knockFirst(world,p,s){
 const key='knock.'+s.id
 if(world.cool.get(key)>world.w.time||!reachMark(p.travel,s,s.knocker,5,world.w.time,world.w))return
 world.cool.set(key,world.w.time+45)
 world.emit({type:'site',site:s.id,mark:s.knocker.id,sound:'wood',line:'Somebody knocks first.',answer:1})
}

// Choose one of the horses passing the mounting step. Two hands on E in
// the same instant should not put two people in the same saddle.
function seat(world,s,m){
 const used=new Set()
 for(const p of world.active.values()){
  const r=p.doing?.track
  if(r?.site===s.id&&r.mark===m.id)used.add(r.slot)
 }
 if(used.size&&m.doing.do==='slide')return
 const first=m.doing.do==='ride'?-Math.round(spin(world.w.time)*4/Math.PI):0
 for(const i of [0,1,-1,2,-2,3,-3,4]){
  const k=((first+i)%8+8)%8
  if(!used.has(k))return k
 }
}

export function doWonder(world,p,s,m,{say,fail,tell}){
 const d=m.doing,{w}=world,q=p.travel,key=s.id+'.'+m.id
 if(p.flight||p.soar||p.doing||q.cart||q.deck||q.aboard||q.ride)return
 const course=d.to&&['tow','row','race'].includes(d.do)
 const secs={ride:13.6,slide:4.65,dance:9.3}[d.do]
 if((secs||d.do==='sit'||d.to&&!course)&&(q.swim||q.row))return fail('Set foot on shore first.')
 if(course&&!q.row)return fail('Bring a rowboat.')
 const slot=secs?seat(world,s,m):undefined
 if(secs&&slot==null)return fail('There is no room just now.')
 if(d.needs&&!p.tales.includes(d.needs))return fail(d.shut||'Something is missing.')
 const gate=d.do==='bribe'&&s.settle.props?.some(o=>o.custom==='goose')
 if(gate&&w.time-w.province.sites.state[s.id+'.bar']<16)return fail('The road is open.')
 if(d.cost&&!pay(p,d.cost))return fail(d.short||'You have not brought enough.')
 const own=p.wonders??={},state=w.province.sites.state
 if(gate)state[s.id+'.bar']=w.time
 const n=own[key]=(own[key]||0)+1,all=state[key]=(state[key]||0)+1
 const lines=(d.winter&&calendar(w).season==='Winter'&&d.winter)||(d.rain&&weatherAt(w.time,s.x,s.z).rain>.1&&d.rain)||(d.night&&isNight(w.time)&&d.night)||(n>1&&d.again)||d.lines
 let line=Array.isArray(lines)?lines[((d.shared?all:n)-1)%lines.length]:lines
 if(d.words){
  const day=Math.floor((w.time+620)/2400),k=s.id+'.echo',last=state[k]
  if(last?.day!==day)state[k]={day,old:last?.day===day-1?last.words:null}
  line=state[k].old||line
  state[k].words=d.words
 }
 if(d.order){
  const k=s.id+'.tune'
  own[k]=(own[k]||0)+1===d.order?d.order:+(d.order===1)
  if(own[k]===d.order&&d.finish){line=d.finish;own[k]=0}
 }
 if(!course&&d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
 if(d.heard&&!p.heard.includes(d.heard)){p.heard.push(d.heard);tell(world,p)}
 if(d.do==='wave')signAction(world,p,{k:d.do})
 if(secs){
  const k=d.do==='dance'?'dance':'sit'
  p.doing={k,x:q.x,y:q.y+.45,z:q.z,yaw:q.yaw,track:{site:s.id,mark:m.id,slot,start:w.time,until:w.time+secs}}
 }
 if(course){
  const {x,z}=markAt(s,d.to)
  p.course={site:s.id,mark:m.id,start:w.time,x,z,boat:q.row}
 }else if(d.to){
  const o=d.to,at=markAt(s,{...o,y:wonderHeight(s,o)})
  Object.assign(q,at,{depth:0,swim:false})
  if(o.a!=null)q.yaw=Math.PI-o.a-s.yaw
  p.walkAt=w.time;p.walkCredit=1
  world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
 }
 const feet=(d.feet??12)+(d.shared?all:n)-1
 say({sound:d.do==='play'&&d.note!=null?'':d.sound||sounds[d.do]||'wood',answer:d.answer,n:d.note??0,line:line?.replaceAll('{n}',n).replaceAll('{all}',all).replaceAll('{feet}',feet)})
}

// A crossing is finished in the same skiff. Nobody gets a free trip overland.
export function crossLine(world,p,tell){
 const c=p.course,q=p.travel
 if(!q||q.row!==c.boat||p.hp<=0){delete p.course;return}
 const s=siteById.get(c.site),d=s?.marks.find(m=>m.id===c.mark)?.doing
 if(!d){delete p.course;return}
 if(Math.hypot(q.x-c.x,q.z-c.z)>5)return
 delete p.course
 if(d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
 const stamp=d.do==='race'?' '+(world.w.time-c.start).toFixed(1)+' seconds.':''
 world.msg((d.finish||'You are across.')+stamp,'bell-ship',p.id)
}
