import {pay} from './goods.js'
import {isNight} from '../shared/talk.js'
import {weatherAt} from '../shared/skies.js'
import {calendar} from '../shared/season.js'
import {markAt,reachMark} from '../shared/sites.js'
import {wonderHeight} from '../shared/wonders.js'

const sounds={ring:'bell-ship',bribe:'coin',donate:'chest',ride:'creak',listen:'page',dance:'step-wood',row:'plunge',tow:'rope',feed:'food','sign-on':'page',light:'sizzle',play:'note'}
export function knockFirst(world,p,s){
 const key='knock.'+s.id
 if(world.cool.get(key)>world.w.time||!reachMark(p.travel,s,s.knocker,5,world.w.time,world.w))return
 world.cool.set(key,world.w.time+45)
 world.emit({type:'site',site:s.id,mark:s.knocker.id,sound:'wood',line:'Somebody knocks first.',answer:1})
}

export function doWonder(world,p,s,m,{say,fail,tell}){
 const d=m.doing,{w}=world,q=p.travel,key=s.id+'.'+m.id
 if(p.flight||p.soar||p.doing||q.cart||q.deck||q.aboard||q.ride)return
 if(d.needs&&!p.tales.includes(d.needs))return fail(d.shut||'Something is missing.')
 if(d.cost&&!pay(p,d.cost))return fail(d.short||'You have not brought enough.')
 const own=p.wonders??={},state=w.province.sites.state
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
 if(d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
 if(d.heard&&!p.heard.includes(d.heard)){p.heard.push(d.heard);tell(world,p)}
 if(d.to&&!q.row){
  const o=d.to,at=markAt(s,{...o,y:wonderHeight(s,o)})
  Object.assign(q,at,{depth:0,swim:false})
  if(o.a!=null)q.yaw=Math.PI-o.a-s.yaw
  p.walkAt=w.time;p.walkCredit=1
  world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
 }
 const feet=(d.feet??12)+(d.shared?all:n)-1
 say({sound:d.sound||sounds[d.do]||'wood',answer:d.answer,n:d.note??0,line:line?.replaceAll('{n}',n).replaceAll('{all}',all).replaceAll('{feet}',feet)})
}
