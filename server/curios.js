import {soaked} from '../shared/lakeside.js'
import {reward,give as credit} from './goods.js'
import {curioRanks,lureTree,chessGame} from '../shared/curios.js'
import {toWorld,siteById} from '../shared/sites.js'

// The small things along the shore: ropes, logs, berries, a game of chess.
// Each is asked for through the same door as every other landmark.
const around=(world,site,r)=>[...world.active.values()].some(p=>p.travel&&Math.hypot(p.travel.x-site.x,p.travel.z-site.z)<r)
export function foundOdd(world,p,site,tell){
 if(p.odd.includes(site.id))return
 p.odd.push(site.id)
 const rank=curioRanks.find(r=>r.n===p.odd.length)
 if(rank){credit(p,{gold:rank.gold});p.honor=rank.title}
 tell(world,p)
 world.emit({type:'odd',only:p.id,id:site.id,n:p.odd.length,rank:rank?.title,gold:rank?.gold})
}
const move=(world,p,to)=>{
 Object.assign(p.travel,to);p.walkAt=world.w.time;p.walkCredit=1
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
}
export function curioAction(world,p,site,mark,{say,fail,tell}){
 const {w}=world,book=w.province.sites,key=site.id+'.'+mark.id,cool=(k,t)=>{const id='odd'+k+p.id;if(world.cool.get(id)>w.time)return true;world.cool.set(id,w.time+t);return false}
 if(mark.fling){
  if(cool('rope',4))return true
  const n=book.state[key]=((book.state[key]||0)+1)%9000,to=toWorld(site,mark.fling.x,mark.fling.z)
  if(p.gear)p.guard=false
  move(world,p,{x:to.x,z:to.z,y:-.5,swim:true,depth:.45})
  say({fling:[mark.x,mark.z,mark.fling.x,mark.fling.z],n});return true
 }
 if(mark.lures){
  // They grow back. People will keep casting at it.
  const at=book.state[key+'.t']??w.time,grown=Math.max(0,Math.floor((w.time-at)/lureTree.every)),full=lureTree.max
  const left=Math.min(full,(book.state[key]??full)+grown),n=book.state[key+'.n']||0
  if(left<1){fail('Nothing left but the hooks. Give people time');return true}
  const i=(site.index*5+n)%lureTree.found.length
  Object.assign(book.state,{[key]:left-1,[key+'.n']:(n+1)%900,[key+'.t']:left===full?w.time:at+grown*lureTree.every})
  credit(p,{gold:lureTree.found[i][2]});say({lure:i,left:left-1});return true
 }
 if(mark.sit){
  if(!cool('sit',50))p.hp=Math.min(100,p.hp+15)
  return true
 }
 if(mark.berries){
  if(cool('eat',.8))return true
  if(!cool('pick'+key,120)){reward(world,p,{berries:3});world.msg('Picked 3 blueberries.','food',p.id)}
  const n=book.state[key]=((book.state[key]||0)+1)%12
  p.hp=Math.min(100,p.hp+5);if('food' in p)p.food=Math.min(100,(p.food||0)+4)
  say({berries:n});return true
 }
 if(mark.sweat){
  if(cool('sweat',3))return true
  p.hot=w.time+80;say({sweat:true});return true
 }
 if(mark.ring){
  const n=book.state[key]=((book.state[key]||0)+1)%9000
  say({ring:n});return true
 }
 if(mark.roll||mark.board){say({});return true}
 if(mark.chess){
  let n=book.state[key]||0
  const at=book.state[key+'.t']||0
  if(n%2&&w.time-at>240&&n<chessGame.length*2-1)n=book.state[key]=n+1
  if(n>=chessGame.length*2-1){say({chess:n,over:true});return true}
  if(n%2){say({chess:n,wait:true});return true}
  book.state[key]=n+1;book.state[key+'.t']=w.time
  const won=n+1===chessGame.length*2-1
  if(won){if(!p.keeps.includes('king'))p.keeps.push('king');credit(p,{gold:20});tell(world,p);world.msg(p.name+' has won a game of chess, against nobody','success')}
  say({chess:n+1,won});return true
 }
 if(mark.birl){
  if(p.birl)return true
  if([...world.active.values()].some(q=>q!==p&&q.birl?.site===site.id)){fail('There is only room for one');return true}
  const to=toWorld(site,site.log.x,site.log.z)
  p.birl={site:site.id,at:w.time}
  move(world,p,{x:to.x,z:to.z,y:site.y+site.floors[1].y,yaw:(site.yaw?-site.yaw:0)+Math.PI/2,swim:false,depth:0})
  say({birl:true});return true
 }
 return false
}
// Off the log, one way or another. The server's own clock holds the slate.
export function fallOff(world,p){
 const run=p.birl;if(!run)return
 p.birl=null
 const site=siteById.get(run.site),{w}=world,t=Math.round((w.time-run.at)*10)/10,q=p.travel
 if(!site||!q)return
 const to=toWorld(site,site.log.x+1.7,site.log.z)
 move(world,p,{x:to.x,z:to.z,y:-.4,swim:true,depth:.35})
 const best=(w.province.slate??={}),list=best[site.id]??=[],mine=list.find(o=>o.name===p.name),first=!list.length||t>list[0].t
 if(t>=2){if(!mine)list.push({name:p.name,t});else if(t>mine.t)mine.t=t;list.sort((a,b)=>b.t-a.t);list.length=Math.min(list.length,8)}
 if(first&&t>=10&&!(world.cool.get('slate'+site.id+p.id)>w.time)){world.cool.set('slate'+site.id+p.id,w.time+300);credit(p,{gold:12})}
 world.emit({type:'fell',id:p.id,site:site.id,t,first:first&&t>=2,best:mine?Math.max(mine.t,t):t})
 if(first&&t>=10)world.msg(p.name+' stood on the log for '+t+' seconds, and nobody has done better','success')
}
export function tickCurios(world,p){
 const {w}=world,q=p.travel
 if(p.birl&&(!q||p.hp<=0||w.time-p.birl.at>240||Math.hypot(q.x-siteById.get(p.birl.site).x,q.z-siteById.get(p.birl.site).z)>40)){if(q&&p.hp>0)fallOff(world,p);else p.birl=null}
 if(p.hot&&w.time>p.hot)p.hot=0
 if(p.hot&&soaked(q)){
  p.hot=0;p.hp=100
  const first=!p.tales.includes('sauna');if(first){p.tales.push('sauna');if(p.ship)credit(p,{gold:4})}
  world.emit({type:'cooled',id:p.id,first})
 }
}
