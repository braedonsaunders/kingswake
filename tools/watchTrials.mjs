// Run through the exclusive timing queue. A live
// pursuit at the end of the observation window never counts as an escape.
import {World} from '../tests/sailors.js'
import {tickNavy,navyAction} from '../server/navy.js'
import {reportCrime,tickReputation} from '../server/reputation.js'
import {hulls,vessel,wrap,range,bearing,boardable,offset,draught,plot} from '../shared/navy.js'
import {shores} from '../shared/harbors.js'
import {inReeds} from '../shared/encounters.js'
import {isNight} from '../shared/talk.js'
import {fogAt} from '../shared/fog.js'
import {iceClock,bearingIce,iceHeight} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'

const reeds={x:-29640,z:2660,yaw:Math.PI/4},port={...shores.elm,yaw:Math.PI*1.25}
const times=[],trial=(hull,stars,shift,route)=>{
 const game=new World(),p=game.add('runner','Kite'),s=p.ship,{w,atlas}=game,h=hulls[hull]
 const q=route==='reeds'?reeds:route==='port'?port:null
 const start=q?{...offset(q,0,q===port?640:h.oared?42:135),yaw:q.yaw}:route==='line'?{x:-6000,z:-2020,yaw:0}:{x:5000,z:0,yaw:0}
 const time=route==='dark'?1400+shift*2:route==='fog'?332+shift*4:725+shift*30
 w.time=time-85;p.travel=null;p.atYard=false;p.district='';p.jobs.done['elm.chain']=1
 Object.assign(s,vessel(p.id,start,hull),{active:true,anchor:true,ambush:1e8})
 game.helms.get(p.id).calm=0
 reportCrime(game,p,s,'piracy',12,stars)
 w.time=time
 const command=(op,input)=>navyAction(game,p,{type:'navy',op,rev:s.rev,...input})
 let mist=false,clear=0,course=start.yaw,order='',flag,seen=0,hp=100,spent=false,brake=false
 const result=(end,k)=>({end:route==='fog'&&!mist?'missed-bank':end,hp,seen,seconds:k/10})
 for(let k=0;k<1800;k++){
  const wing=w.fleet.enemies.filter(e=>e.warrant&&!e.withdraw&&!boardable(e))
  seen=Math.max(seen,wing.length)
  // Decide every half second. Apply on the first 100 ms tick at least
  // 250 ms later. A mistake reverses the helm and misses the other order.
  if(k%5===0){
   const near=wing.sort((a,b)=>range(a,s)-range(b,s))[0]
   order=''
   if(near){
    course=q?bearing(s,q):bearing(near,s)
    if(route==='flag'&&!s.ensign){flag=near.fit.paint;order='ensign'}
    if(route==='dark'&&isNight(w.time)&&!s.unlit)order='dark'
    if(route==='fog'){course=-Math.PI/2;mist||=fogAt(w.time,s.x,s.z).inside>.5}
    if(route==='reeds'){
     const a=offset(s,0,-Math.max(9,s.speed*2))
     brake||=inReeds(atlas,s)||atlas.height(a.x,a.z)>-draught(h)-.4
    }
    // A caravel or larger can make the gap between the lead ship
    // and her wing. Slower boats keep away until the hooks come out.
    if(route==='cut'&&h.tier>=5&&k<160)course=start.yaw+.55
    if(route==='cut'&&!spent&&wing.some(e=>e.hooks)){order='stern';course=bearing(near,s)+Math.PI/2}
    if(route==='smoke'&&!spent&&wing.some(e=>e.hooks))order='stern'
   }
  }
  if(k%5===3){
   const miss=(Math.floor(k/5)+shift)%3===0
   const helm=Math.max(-1,Math.min(1,wrap(course-s.yaw)*2))
   if(!miss){
    if(brake&&!s.anchor)command('anchor')
    if(!brake&&!s.sail&&!h.oared)command('canvas',{sail:3})
    if(order==='ensign'){p.jobs.flags=[flag];command(order,{flag})}
    if(order==='dark')command('runCargo',{action:'dark'})
    if(order==='stern'){command('stern');spent=true}
   }
   command('helm',{helm:miss?(helm<0?1:-1):helm,oars:h.oared&&!brake&&!miss?1:0})
  }
  w.time+=.1
  const t=performance.now()
  tickReputation(game);tickNavy(game)
  if(k>15&&wing.length===5)times.push(performance.now()-t)
  hp=Math.min(hp,Math.max(0,Math.round(100*s.hp/s.rating)))
  if(!s.active)return result('taken',k)
  if(s.hp<=0||p.hp<=0)return result('sunk',k)
  clear=seen&&!wing.length?clear+1:0
  if(clear>=50)return result('clear',k)
 }
 return result(seen?'pursued':'no sighting',1800)
}
const tactic=['','flag','fog','cut','reeds','dark','smoke']
for(const hull of process.env.BOATS?.split(',')||Object.keys(hulls)){
 for(const stars of (process.env.STARS||'123456').split('').map(Number)){
  const routes=process.env.ROUTES?.split(',')||['turn',hulls[hull].oared?'reeds':tactic[stars]]
  if(!process.env.ROUTES&&['swift','brig','heron','crown'].includes(hull))routes.push('line','port')
  for(const route of routes){
   const runs=[0,1,2].map(shift=>trial(hull,stars,shift,route))
   console.log(hull,stars,route,runs.map(r=>[r.end,r.hp,r.seen,r.seconds].join('/')).join(' '))
  }
 }
}
// Frozen into the January sheet. Let the actual call bring the relief
// over the ice while the ship stays at anchor, then walk out to meet it.
{
 const game=new World(),p=game.add('ice','Kite'),{w}=game,s=p.ship
 p.jobs.done['elm.chain']=1;p.travel=null;p.atYard=false
 w.time=1600;w.yearStart=yearStartFor(w.time,1,20);iceClock(game.atlas,w,plot)
 Object.assign(s,vessel(p.id,{x:5000,z:0,yaw:0},'brig'),{active:true,anchor:true,ambush:1e8})
 if(!bearingIce(game.atlas,s.x,s.z)||!isNight(w.time))throw Error('Missing winter sheet')
 reportCrime(game,p,s,'piracy',12,6)
 game.helms.get(p.id).calm=0
 const hp=s.hp
 for(let i=0;i<900;i++){
  w.time+=.1;tickReputation(game);tickNavy(game)
  if(w.fleet.enemies.some(e=>e.warrant)||s.hp<hp)throw Error('The watch fired across the ice')
 }
 p.travel={x:s.x,z:s.z,y:iceHeight,yaw:0,pitch:0,steps:0}
 const guard=()=>game.watch.posts.get('patrol.'+p.id)
 for(let i=0;i<550&&!guard();i++)game.tick()
 const post=guard()
 if(!post?.ice||!post.guards.length||post.guards.some(g=>g.gun))throw Error('No walking patrol')
 console.log('Winter night',post.guards.length,'on foot, no shots')
}
times.sort((a,b)=>a-b)
console.log('Five hunters',times.length,'ticks',times.reduce((a,b)=>a+b,0)/times.length,...[.5,.95,.99].map(n=>times[Math.floor(n*times.length)]))
