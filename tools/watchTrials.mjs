// Run through the exclusive timing queue. Use the real tick, stock fittings,
// the same head start and a different phase of the error sequence each run.
import {World} from '../tests/sailors.js'
import {tickNavy,navyAction} from '../server/navy.js'
import {reportCrime,tickReputation} from '../server/reputation.js'
import {hulls,vessel,wrap,range,bearing,boardable} from '../shared/navy.js'

const times=[],rows=[]
for(const hull of Object.keys(hulls)){
 const result=[]
 for(let level=1;level<=6;level++){
  let escaped=0,low=100,number=0
  for(let shift=0;shift<3;shift++){
   const game=new World(),p=game.add('runner','Kite'),s=p.ship,{w}=game
   w.time=640+shift*30;p.travel=null;p.atYard=false;p.district='';p.jobs.done['elm.chain']=1
   Object.assign(s,vessel(p.id,{x:5000,z:0,yaw:0},hull),{active:true,anchor:true,ambush:1e8})
   game.helms.get(p.id).calm=0
   reportCrime(game,p,s,'piracy',12,level)
   w.time+=85
   const command=(op,input)=>navyAction(game,p,{type:'navy',op,rev:s.rev,...input})
   let seen=false,clear=0,course=0
   for(let k=0;k<1200;k++){
    const wing=w.fleet.enemies.filter(e=>e.warrant&&!e.withdraw&&!boardable(e))
    if(wing.length){seen=true;number=Math.max(number,wing.length)}
    // A decision every half second, applied on the first 100 ms tick at
    // least 250 ms later. Every third decision goes the wrong way.
    if(k%5===0){
     let nearest
     for(const e of wing)if(!nearest||range(e,s)<range(nearest,s))nearest=e
     if(nearest)course=bearing(nearest,s)
    }
    if(k%5===3){
     const miss=(Math.floor(k/5)+shift)%3===0
     const helm=Math.max(-1,Math.min(1,wrap(course-s.yaw)*2))
     if(!s.sail&&!hulls[hull].oared&&!miss)command('canvas',{sail:3})
     command('helm',{helm:miss?(helm<0?1:-1):helm,oars:hulls[hull].oared&&!miss?1:0})
    }
    w.time+=.1
    const start=performance.now()
    tickReputation(game);tickNavy(game)
    if(k>15&&wing.length===5)times.push(performance.now()-start)
    low=Math.min(low,Math.round(100*s.hp/s.rating))
    if(s.hp<=0||!s.active||p.hp<=0)break
    if(seen&&!wing.length)clear++;else clear=0
    if(clear>=50){escaped++;break}
   }
  }
  result.push({escaped,low,number})
 }
 rows.push({hull,result})
 console.log(hull,result.map(o=>o.escaped+'/'+o.low+'/'+o.number).join(' '))
}
times.sort((a,b)=>a-b)
console.log('Five hunters',times.length,'ticks',times.reduce((a,b)=>a+b,0)/times.length,...[.5,.95,.99].map(n=>times[Math.floor(n*times.length)]))
