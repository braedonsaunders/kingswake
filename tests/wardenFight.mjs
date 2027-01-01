// Vary wind, range and bearing. All ships use the game tick and the
// helmsman can only give orders, never change position or heading.
import {World} from '../server/world.js'
import {tickNavy,navyAction} from '../server/navy.js'
import {tickPatrols} from '../server/patrols.js'
import {supply,offset,range,boardable,bearing,wrap,specs,clamp} from '../shared/navy.js'
import {patrolAt,hunts} from '../shared/patrols.js'
const r=hunts.find(q=>q.id==='warden')
const {PI,abs,cos,sin,round}=Math
function battle(mode,i){
 const g=new World(),p=g.add('test','Test'),s=p.ship,w=g.w
 w.time=500+47*i;p.god=false;p.travel=null;p.atYard=false;p.shipless=false
 const best=!['brig','swift','escape','cutter'].includes(mode),moving=mode!=='park'
 s.hull=best?'frigate':mode==='swift'||mode==='cutter'?'swift':'brig'
 if(best)Object.assign(s.fit,{frame:'iron',battery:'basilisk',rig:'lateen',hold:'locker'})
 supply(s)
 Object.assign(s,offset(patrolAt(r,w.time),2000,0),{active:true,anchor:!moving,grace:1e8,ambush:1e8})
 g.helms.get(p.id).calm=0
 tickPatrols(g,[s])
 const ships=w.fleet.enemies.filter(o=>o.hunt==='warden'),[e]=ships
 const start=115+i*7,angle=(i-4)*.12
 Object.assign(s,offset(e,-start*cos(angle),start*sin(angle)),{yaw:e.yaw+angle,speed:moving?14:0,sail:moving?3:0,canvas:moving?1:0})
 const act=(op,q)=>navyAction(g,p,{type:'navy',op,...q})
 const run=mode==='swift'||mode==='escape'
 let steps=0,shots=0,braces=0
 for(;steps<1550&&s.hp>0&&e.hp>0&&!boardable(e);steps++){
  const d=range(s,e),now=w.time
  if(run&&d>450)break
  const escorts=ships.filter(o=>o.post&&o.hp>0&&!boardable(o)).sort((a,b)=>range(s,a)-range(s,b))
  const target=mode==='clear'&&e.rig<=45&&escorts.length?escorts[0]:e
  const aim=bearing(s,e),away=s.ready.right-now>2.8?.28:0
  const dodge=e.lowerAt>now&&d<200&&moving
  const course=run?aim+PI:aim-PI/2+clamp((d-120)*.009,-.49,.53)-away-(dodge?.48:0)
  if(moving)act('helm',{helm:clamp(wrap(course-s.yaw-s.turn*.65)*3,-1,1),oars:0,burst:run||dodge})
  if(!run){
   if(!s.brace&&ships.some(o=>o.lowerAt>now&&o.lowerAt-now<.56||!e.lowerAt&&e.lowerReady>now+9&&o.aimAt>now&&o.aimAt-now<.36&&o.aimBank!=='deck')){act('brace');braces++}
   if(s.fire>0&&s.kits>0&&!s.repair)act('repair')
   const t=target,dst=range(s,t),bank=wrap(bearing(s,t)-s.yaw)>0?'right':'left'
   const ammo=t===e&&e.rig>45?'chain':t.hp<=t.rating*.5&&dst<specs(s).shot.reach*.52?'grape':'round'
   const mark=offset(t,0,-t.speed*(.36+dst/specs(s).shot.v))
   if(s.ready[bank]<=now&&s.brace<=7&&abs(abs(wrap(bearing(s,mark)-s.yaw))-PI/2)<.58){
    act('ammo',{ammo});act('fire',{bank,target:mark});shots++
   }
  }
  w.time=+(w.time+.1).toFixed(2)
  tickNavy(g)
 }
 const result=s.hp<=0?'lost':boardable(e)?'board':range(s,e)>450?'away':'timeout'
 console.log(mode,i,result,steps/10,round(s.hp*100/s.rating),round(e.hp),e.crew,shots,braces,round(range(s,e)))
}
for(const mode of process.argv.length>2?process.argv.slice(2):['moving','park','brig','clear','swift','escape','cutter'])for(let i=0;i<+(process.env.RUNS||10);i++)battle(mode,i)
