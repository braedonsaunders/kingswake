import {quayLanes} from './quayLanes.js'
import {weatherAt} from './skies.js'
import {crateTop,propSize} from './streetSizes.js'
// Everybody else in a town. The people with names and errands were there
// already; these are the ones who make it a crowd. Scenes at the roadside with
// their own goods and their own hours, porters between the ships and the
// stores, couples out for a walk, anglers along the piers. The clock decides
// where each of them is, so two players see the same street.
import {streetRandom as seeded} from '../shared/streets.js'
import {rounds,way} from '../shared/rounds.js'
import {racers} from '../shared/youngsters.js'
import {neighbours} from './streetYards.js'
import {ends as pierOf,wayDown} from '../shared/ferries.js'
import {planRound,raise,elapsed,pace as lampPace} from './lamplighter.js'
import {evening,freight,eveningTown} from './streetEvening.js'
import {deliveries,shifts} from './anchorStreets.js'
const {PI,sin,cos,hypot,floor,min,max,abs,atan2,round}=Math
const cell=.75,DAY=2400
const men=['docker','sailor','rover','smith','cook','elder','clerk','merchant'],wives=['goodwife','maid','crone','deckhand']
// The barrow is not square in its own file.
const askew=.625
// One roadside scene: how much room it needs, the hours it keeps, what stands
// there and who. Everybody faces a point; `at` is x, z from the middle, and the
// open side is +z. who: [figure, x, z, faces x, faces z, doing, holding].
const scenes={
 fish:{r:1.9,hours:[330,1500],goods:[['table',0,0,0,1],['fishbasket',-.55,.02,.3,.7,.55],['trout',.2,.05,.4,1,.6],['pike',.45,-.08,-.3,1,.6],['trout',.32,.16,1.9,1,.6],['barrel',-1.35,-.35,0,.8],['bucket',1.2,-.1,0,.9]],who:[['crone',0,-.85,0,1,'chat'],['w',-.45,.95,-.3,0,'browse','handbasket'],['m',.55,1.0,.4,0,'hear'],['w',1.45,1.2,.2,0,'idle','handbasket'],['k',-1.35,.7,-.3,0,'gaze']]},
 fruit:{r:1.8,hours:[330,1450],goods:[['wheelbarrow',0,0,PI/2+askew,1],['apples',-.2,-.02,.3,.9,.62],['apples',.32,.05,1.3,.8,.62],['pumpkin',1.15,.3,.4,1],['cabbage',1.3,-.05,0,1.2],['pumpkin',1.42,.4,2,.8],['basket',-1.2,.35,.3,1.3],['cabbage',-1.2,.35,1,.9,.1]],who:[['goodwife',.1,-.95,0,1,'wave'],['m',-.5,1.0,-.2,0,'browse'],['maid',.5,1.1,.2,0,'browse','handbasket'],['k',1.0,.95,.3,0,'browse']]},
 lute:{r:2.6,hours:[900,1780],goods:[['crate',-.95,-1.35,.4,.8],['bowl',.35,-.35,0,1.2]],who:[['rover',0,-1.1,0,1,'lute','lute'],['w',-1.2,.7,0,-1.1,'clap'],['m',-.35,1.15,0,-1.1,'hear'],['w',.55,1.1,0,-1.1,'dance'],['m',1.4,.6,0,-1.1,'clap'],['crone',1.75,-.4,0,-1.1,'idle'],['m',-1.9,-.2,0,-1.1,'cheer','tankard'],['k',.1,.35,0,-1.1,'dance'],['k',.95,.2,0,-1.1,'dance'],['k',-.75,.1,0,-1.1,'clap']]},
 cooper:{r:1.9,hours:[330,1400],goods:[['barrel',0,0,0,1],['barrel',-1.25,-.7,1,.95],['keg',-1.15,.3,0,.8],['barrel',-.55,-1.3,2,1],['bucket',1.05,-.75,0,1],['tub',1.2,.5,0,1]],who:[['smith',.75,.2,0,0,'hammer','hammer'],['docker',-.1,-.95,0,0,'mend'],['m',-.2,1.25,0,0,'tally','books']]},
 joiners:{r:2.3,hours:[330,1400],goods:[['trestle',0,0,PI/2,1],['deadwood',.1,-1.6,.12,.62],['crate',-1.6,.3,.2,.7],['hatchet',-1.6,.3,.6,1,.33]],who:[['docker',.05,.72,0,0,'saw','saw'],['m',1.35,-.65,1.3,-1.6,'chop','axe'],['sailor',-1.15,-.75,-.5,-1.5,'hammer','hammer']]},
 nets:{r:1.9,hours:[300,1480],goods:[['netheap',0,0,.4,1],['stool',-.95,-.55,0,1],['stool',1.0,-.4,0,1],['trap',1.35,.75,.5,1],['trap',1.3,.7,.9,.8,.62],['fishbasket',-1.3,.7,.3,1]],who:[['elder',-.95,-.5,0,.1,'sit'],['sailor',1.0,-.35,0,.1,'sit'],['deckhand',.05,1.05,0,0,'mend'],['k',.75,1.15,0,0,'gaze']]},
 stew:{r:2.3,hours:[1000,1760],goods:[['bench',-1.55,-.3,PI/2,1],['keg',1.45,-.9,0,.85],['bowl',1.45,-.9,0,1,.79],['tankard',1.3,-.75,1,1,.79]],who:[['cook',.1,-.9,0,0,'stir','pan'],['m',-1.42,-.6,0,-.2,'sit'],['w',-1.42,.12,0,-.1,'sit'],['m',.85,.65,0,0,'warm'],['w',.05,1.05,0,0,'warm'],['m',1.5,.1,0,0,'hear','tankard']]},
 gossip:{r:1.4,hours:[380,1750],goods:[],who:[['w',-.55,0,0,.1,'chat','handbasket'],['w',.5,-.15,0,.1,'hear'],['m',.05,.7,0,0,'hear'],['crone',-.35,-.8,0,.1,'hear']]},
 dice:{r:1.6,hours:[800,1820],goods:[['barrel',0,0,0,1],['tankard',.16,.1,.5,1,.87],['mug',-.18,-.05,2,1,.87],['gold',0,-.12,0,.5,.87],['stool',-.95,.2,0,1]],who:[['sailor',-.92,.2,0,0,'sit'],['docker',.7,.45,0,0,'cheer'],['rover',.35,-.8,0,0,'hear','tankard'],['m',-.35,-.95,0,0,'idle']]},
 flowers:{r:1.5,hours:[360,1450],goods:[['flowers',-.55,0,.2,1],['flowers',-.1,.15,1.4,1.1],['urnflowers',.55,-.1,0,.72],['bucket',1.0,.2,0,.9],['flowers',.98,.2,2,.8,.36],['basket',-1.0,.2,.5,1.3]],who:[['maid',0,-.8,0,1,'wave'],['w',-.3,1.0,-.2,0,'browse'],['m',.5,.95,.4,0,'gaze']]},
 crier:{r:2.6,hours:[420,1350],goods:[['crate',0,-1.0,PI/2,.9],['scrolls',-.75,-1.05,.3,1]],who:[['clerk',0,-1.0,0,1,'wave',null,.41],['m',-1.1,.6,0,-1,'hear'],['w',-.35,.95,0,-1,'hear','handbasket'],['m',.45,.8,0,-1,'cheer'],['elder',1.2,.45,0,-1,'idle'],['m',1.6,-.35,0,-1,'hear'],['k',-.35,.2,0,-1,'cheer'],['k',.35,.15,0,-1,'hear']]},
 hens:{r:1.8,hours:[330,1420],goods:[['hay',-1.1,-.65,.3,1],['grain',-.3,-1.0,.6,.9],['trough',.9,-.8,.1,1],['hen',.35,.55,.5,1],['hen',-.35,.85,2.4,.95],['hen',.8,.3,4,1.05],['hen',.1,1.15,5.2,.9]],who:[['goodwife',-.3,-.05,.2,1,'sow','seed'],['m',1.15,.95,.2,.4,'gaze'],['k',-.95,1.0,.1,.7,'gaze'],['k',.95,-.05,.5,.6,'wave']]},
 porters:{r:1.9,hours:[330,1460],goods:[['crate',-.7,-.6,0,1],['crate',-.72,-.55,.06,.95,.46],['crate',.1,-.75,.1,1],['sack',.95,-.55,.3,.9],['sack',1.25,-.1,1.4,.9],['barrel',-1.35,.1,0,.9]],who:[['docker',-.5,.55,-.5,-.6,'lift'],['clerk',.55,.75,0,-.6,'tally','books'],['sailor',1.0,.4,1,-.5,'lift']]},
 grinder:{r:1.5,hours:[360,1400],goods:[['grindstone',0,0,PI/2,1],['tub',.85,-.45,0,.8]],who:[['smith',.05,.78,0,0,'mend'],['guard?',-.75,.6,0,0,'hear'],['m',.95,.5,0,0,'idle']]}
}
const order={any:['fruit','gossip','porters','stew','lute','fish','joiners','dice','cooper','flowers','nets','crier','hens','grinder','gossip','fish','fruit','stew','porters','gossip','dice','joiners','flowers','lute'],
 fort:['grinder','stew','porters','dice','cooper','gossip','joiners','lute','fruit','fish','nets','crier','hens','gossip'],forge:['joiners','grinder','cooper','porters','stew','gossip','fruit','dice','lute','fish','nets','flowers','crier']}
const dealer=rnd=>{const packs=new Map();return pool=>{let p=packs.get(pool);if(!p?.length){p=[...pool];for(let i=p.length;i-->1;){const j=floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]]}packs.set(pool,p)}return p.pop()}}
// Where everything goes. The same for everybody, and worked out once.
// Keep the five draws of an outfit in the same order on the server.
// Prop sizes affect only foot traffic around the display.
const blank=(_,random)=>{for(let i=0;i<5;i++)random()}
const young=['lad','cub','lass','lad','lass','cub']
export function* streetPlan(d,{outfit=blank,size=k=>propSize[k]||[.6,.5,.6],high=()=>crateTop}={}){
 const {map,ok,talk}=rounds(d);yield;const rnd=seeded((d.seed^0x5bd1e995)>>>0),taken=[...ok.map(p=>[p.x,p.z,.55]),...talk.map(p=>[p.x,p.z,1])],open=[]
 for(const n of d.npc){const q=d.local((n.day||n).x,(n.day||n).z);taken.push([q.x,q.z,1.5])}
 // A clear, full-width approach to the hall, including its top landing.
 for(const p of d.lots)if(p.great||p.hall){
  const door=(p.great||p.hall).door
  for(let i=0;i<=5;i++)taken.push([p.x,p.z+p.d/2+i,door/2+.4])
 }
 const packet=wayDown(pierOf(d)),first=taken.length;yield
 // Keep the packet walk to the inn and the cross streets used for
 // moving cargo clear of goods, benches and both shifts of workers.
 function reserve(points,width){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z,n=max(1,round(hypot(dx,dz)/.7))
   for(let k=0;k<=n;k++)taken.push([x+dx*k/n,z+dz*k/n,width])
  }
 }
 reserve(packet.map(p=>[p.lx,p.lz]),.4)
 for(const line of d.square?.aisles||[])reserve(line,.7)
 // Keep these same samples for the later shift. A worker has to
 // leave room for a passenger between two samples as well.
 const passage=taken.slice(first)
 const gates=d.lots.filter(p=>p.opening)
 for(const p of gates){
  for(let i=-3;i<=3;i++)passage.push([p.x,p.z+i])
 }
 const clear=(x,z,r)=>{for(let u=-r;u<=r+.01;u+=cell)for(let v=-r;v<=r+.01;v+=cell)if(hypot(u,v)<=r+.2&&!map.at(round((x+u)/cell),round((z+v)/cell)))return false;return true}
 const room=(x,z,r)=>taken.every(([a,b,q])=>hypot(a-x,b-z)>r+q)
 // A table wants four legs on the same step.
 const flat=(x,z,r)=>{const y=d.level(x,z);for(let k=0;k<8;k++)for(const u of [.5,.95])if(abs(d.level(x+sin(k*PI/4)*r*u,z+cos(k*PI/4)*r*u)-y)>.09)return false;return true}
 const deal=dealer(rnd),dress=as=>outfit(as,rnd),hands=['docker','sailor','deckhand','smith'],lowest=min(d.high-8,d.back-14),long=d.street<-60
 // Keep stall sites outside the deep shop rows and off the night watch
 // route. Moving a workbench must not reshuffle the market on the road.
 const inn=d.lots.find(l=>l.room)
 const anchor=d.port.id==='crown'
 let n=0
 for(let z=d.tip;z>lowest;z-=1.5){for(let x=-24;x<=24;x+=1.5){
  if(anchor&&abs(x)>18&&d.shops.some(l=>abs(x-l.x)<l.d/2+.75&&abs(z-l.z)<l.w/2))continue
  if(anchor&&z<=-24&&z>=-66&&abs(x)<4.5)continue
  if(anchor&&x<-4&&abs(z+93)<2.5)continue
  if(inn&&abs(x-inn.x)<inn.w/2&&abs(z-inn.z)<inn.d/2)continue
  if(map.at(round(x/cell),round(z/cell)))open.push([x,z])
 }if(++n%2===0)yield}
 const hub=map.near(...(d.square?.hub||[0,(d.street+d.back)/2]),6),home=hub&&{x:hub.i*cell,z:hub.j*cell},list=[],goods=[],bodies=[],pots=[]
 if(!home)return {list,goods,bodies,pots}
 const doors=ok.filter(p=>p.act==='knock'),area=open.length*2.25
 const want=min(long?46:17,round(area/(long?62:72))+3),kind=order[d.port.kind]||order.any
 // Each scene looks for a spot with room for it, off the middle of the road
 // and away from the last one of its sort.
 // Every open spot remembers how much room it has, and how crowded it is.
 // A gate can stand off the road centre at a bend. Keep the first
 // stalls out of its throat, just as we do for the late shift.
 const thoroughfare=(x,z,r)=>d.port.id==='crown'&&abs(x)<4+r&&z>=-63-r&&z<=-24+r||
  gates.some(p=>abs(x-p.x)<r&&abs(z-p.z)<p.d/2+.75+r)
 const put=[],gap=new Float32Array(open.length).fill(99),full=new Float32Array(open.length)
 const stand=(x,z,r)=>{taken.push([x,z,r]);for(let k=0;k<open.length;k++){const g=hypot(open[k][0]-x,open[k][1]-z)-r;if(g<gap[k])gap[k]=g}}
 for(const q of taken.splice(0)){stand(...q);if(taken.length%24===0)yield}
 yield
 for(let i=0;i<want;i++){
  const name=kind[i%kind.length],s=scenes[name],same=put.filter(p=>p.name===name);let best=null
  for(let k=0;k<open.length;k+=1){
   if(k%600===599)yield
   const [x,z]=open[k];if(abs(x)<s.r+1.35&&(z>-3||!long&&abs(x)<s.r+.9)||gap[k]<=s.r)continue
   const pier=z>8.5;if(pier&&name!=='nets'&&name!=='porters')continue
   let n=rnd()*5-full[k];for(const p of same)n-=max(0,34-hypot(p.x-x,p.z-z))*.6
   n-=abs(z-(name==='nets'||name==='porters'||name==='fish'?3:(d.street+d.back)/2))*(name==='nets'||name==='porters'?.35:.05)
   if(!thoroughfare(x,z,s.r+.6)&&(!best||n>best.n)&&clear(x,z,s.r)&&flat(x,z,s.r))best={x,z,n}
  }
  yield
  if(!best)continue
  const {x,z}=best
  // The back goes to whatever is nearest behind it, and the open side to the road.
  let a=0,most=-1;for(let k=0;k<8;k++){const u=sin(k*PI/4),v=cos(k*PI/4);let f=0;while(f<9&&map.at(round((x+u*(s.r+f))/cell),round((z+v*(s.r+f))/cell)))f+=.75;const g=f+(u*-x>0?1.2:0);if(g>most){most=g;a=k*PI/4}}
  a+=(rnd()-.5)*.4
  const c=cos(a),q=sin(a),at=(u,v)=>[x+c*u+q*v,z-q*u+c*v];put.push({name,x,z});if(name==='stew'){pots.push([x,d.level(x,z),z,a]);bodies.push({x,z,r:.62})}stand(x,z,s.r+.15);for(let k=0;k<open.length;k++)full[k]+=max(0,9-hypot(open[k][0]-x,open[k][1]-z))*1.2
  for(const [g,u,v,turn,k=1,h=0,pitch=0] of s.goods){const [X,Z]=at(u,v);goods.push([g,X,d.level(X,Z)+h,Z,a+turn,k,pitch]);if(!h&&!/hen|bowl|flowers/.test(g)){const [w,,b]=size(g);bodies.push({x:X,z:Z,r:min(.62,(w+b)/4*k+.08)})}}
  const seen=new Set(),other=pool=>{let as=deal(pool);for(let n=0;n<4&&seen.has(as);n++)as=deal(pool);return as}
  for(const [who,u,v,fu,fv,clip,thing=null,rise=0] of s.who){
   const [X,Z]=at(u,v),[fx,fz]=at(fu,fv),as=who==='k'?other(young):who==='m'?other(men):who==='w'?other(wives):who==='guard?'?(d.port.kind==='fort'?'guard':'sailor'):who;seen.add(as)
   const [on,off]=s.hours
   list.push({as,look:dress(as),size:who==='k'?.57+rnd()*.17:.97+rnd()*.07,kind:'scene',scene:name,x:X,z:Z,rise,a:atan2(X-fx,Z-fz),clip,thing,on:on<600?on-400+rnd()*130:on+rnd()*90,off:(who==='k'?min(off,1430):off)-rnd()*120,door:doors[floor(rnd()*doors.length)]||home})
  }
 }
 // A game of tag, wherever there is most room for it.
 for(let g=0;g<(long?3:1);g++){
  let best=null
  for(let k=0;k<open.length;k++){
   if(k%600===599)yield
   const [x,z]=open[k];if(z>-4||gap[k]<3.1)continue
   const n=min(gap[k],5)+rnd()*2-.03*hypot(x,z-d.street);if((!best||n>best.n)&&clear(x,z,2.9)&&abs(d.level(x-2.6,z)-d.level(x+2.6,z))<.12&&abs(d.level(x,z-2.6)-d.level(x,z+2.6))<.12)best={x,z,n}
  }
  if(!best)break
  const {x,z}=best,n=3+floor(rnd()*2.2),shift=rnd()*200;stand(x,z,3)
  for(let i=0;i<n;i++){const as=young[(i+g*2)%young.length];list.push({as,look:dress(as),size:.58+rnd()*.16,kind:'tag',x,z,i,n,r:2.15+rnd()*.65,shift,on:-60+g*90,off:1440-g*45,door:doors[floor(rnd()*doors.length)]||home})}
  yield
 }
 // Benches: along the quay to look at the lake from, and round the square to look
 // at everybody else from. Half of them have somebody at one end.
 const benches=[]
 for(let i=0,most=long?12:7;i<most;i++){
  const quay=i%2===0;let best=null
  for(let k=0;k<open.length;k++){
   if(k%600===599)yield
   const [x,z]=open[k];if(gap[k]<1.25||quay!==(z>1&&z<8.5)||abs(x)<2.6||z>8.5)continue
   const n=rnd()*3-benches.reduce((s,b)=>s+max(0,15-hypot(b[0]-x,b[1]-z)),0)-(quay?abs(z-6)*.5:abs(z-(d.street+d.back)/2)*.04)
   if(!thoroughfare(x,z,1.25)&&(!best||n>best.n)&&room(x,z,1.05)&&clear(x,z,.95)&&flat(x,z,.95))best={x,z,n}
  }
  if(!best)continue
  const {x,z}=best,a=quay?0:abs(x)>3?(x>0?-PI/2:PI/2):z>(d.street+d.back)/2?PI:0
  benches.push([x,z]);stand(x,z,1.15);goods.push(['bench',x,d.level(x,z),z,a,1.28,0]);bodies.push({x,z,r:.5})
  if(rnd()<.55){const as=deal(rnd()<.6?['elder','crone','merchant','goodwife']:['maid','sailor','clerk']),u=(rnd()<.5?-1:1)*.4,X=x+cos(a)*u+sin(a)*.1,Z=z-sin(a)*u+cos(a)*.1;list.push({as,look:dress(as),size:1,kind:'rest',x:X,z:Z,rise:.06,a:a+PI,clip:'sit',thing:null,on:-60+rnd()*300,off:1380+rnd()*330,door:doors[floor(rnd()*doors.length)]||home})}
  yield
 }
 // And on the garden walls beside the great stair, with their backs to the flowers.
 for(const l of d.lots)for(const p of l.perches||[]){
  if(rnd()<.42)continue
  const as=deal(rnd()<.5?['maid','clerk','sailor']:['goodwife','deckhand','elder']),u=(rnd()-.5)*.9,X=p.x+sin(p.a)*.02,Z=p.z+u
  list.push({as,look:dress(as),size:1,kind:'rest',x:X,z:Z,rise:p.y-.43-d.level(X,Z),a:p.a+PI,clip:'sit',thing:null,on:rnd()*420,off:1180+rnd()*420,door:doors[floor(rnd()*doors.length)]||home})
 }
 // The quickest of them stands about near the others, waiting to be asked.
 const pack=list.find(q=>q.kind==='tag'),mid=pack||{x:home.x,z:home.z},end=d.local(d.spawn.x,d.spawn.z),hero=racers[d.port.id]
 if(hero){
  let best=null;for(const [x,z] of open){const g=hypot(x-mid.x,z-mid.z);if(z>-2||g<(pack?3.5:1)||g>11||!room(x,z,.7))continue;const n=-Math.abs(g-4.4)-rnd()*.3;if(!best||n>best.n)best={x,z,n}}
  const spot=best||home,r=way(map,spot,{x:0,z:d.tip+1.6})||way(map,spot,end)
  if(r){stand(spot.x,spot.z,.6);list.push({as:hero.as,look:dress(hero.as),size:.7,kind:'champ',x:spot.x,z:spot.z,r,a:atan2(spot.x-mid.x,spot.z-mid.z)+PI*.8,on:-120,off:1500,door:doors[floor(rnd()*doors.length)]||home})}
  yield
 }
 // Lines in the water all along the piers.
 for(const p of d.piers){if(p.y!==p.end)continue
  for(let z=p.front-3;z>p.back+1&&list.filter(q=>q.kind==='angler').length<(long?9:6);z-=4.1)for(const f of [-1,1]){
   if(rnd()<.45)continue;const x=p.x+f*(p.w/2-.42);if(!map.at(round((p.x+f*(p.w/2-1))/cell),round(z/cell))||!room(x,z,.55))continue
   taken.push([x,z,.7]);const sat=rnd()<.4;if(sat)goods.push(['stool',x-f*.02,p.y,z,0,1,0]);goods.push(['bucket',x-f*.1,p.y,z+.72,0,.8,0])
   const as=rnd()<.3?'crone':deal(men)
   // The first line off the pier belongs to a child, home before dusk.
   const angler=list.some(q=>q.kind==='angler')?as:young[abs(d.seed)%young.length]
   list.push({as:angler,look:dress(angler),size:angler===as?1:.73,kind:'angler',x,z,rise:0,a:-f*PI/2,clip:'angle',thing:'rod',on:-120+rnd()*170,off:1420+rnd()*330,door:doors[floor(rnd()*doors.length)]||home})
  }}
 yield
 // From here on people walk round what the others have set down, where there is room to.
 const shut=new Uint8Array(1<<18),spot=(i,j)=>(i+128)*1024+j+640,block=(x,z,r)=>{const n=floor(r/cell)+1,I=round(x/cell),J=round(z/cell);for(let i=I-n;i<=I+n;i++)for(let j=J-n;j<=J+n;j++)if(i>=-128&&i<128&&j>=-640&&j<384&&hypot(i*cell-x,j*cell-z)<r)shut[spot(i,j)]=1}
 for(const b of bodies)block(b.x,b.z,b.r+.36);for(const q of list)if(q.kind!=='tag')block(q.x,q.z,.62)
 const at=(i,j)=>map.at(i,j)&&!shut[(i+128)*1024+j+640],free={at,cost:map.cost,
  clear(ax,az,bx,bz){const n=Math.ceil(hypot(bx-ax,bz-az)/.3);for(let k=1;k<n;k++)if(!at(round((ax+(bx-ax)*k/n)/cell),round((az+(bz-az)*k/n)/cell)))return false;return true},
  near(x,z,r=2){let best=null;const I=round(x/cell),J=round(z/cell);for(let i=I-r;i<=I+r;i++)for(let j=J-r;j<=J+r;j++)if(at(i,j)){const n=hypot(i*cell-x,j*cell-z);if(!best||n<best.n)best={i,j,n}}return best}}
 const path=function*(a,b){let r=way(free,a,b);yield;if(!r){r=way(map,a,b);yield}return r}
 yield
 // And everybody who is on the way from one place to another. Couples keep
 // step; porters go out with their hands full and come back without.
 const ends=ok.filter(p=>p.act!=='chat'),quay=ends.filter(p=>p.z>0),town=ends.filter(p=>p.z<d.street+6),walkers=min(long?90:30,round(area/(long?34:46))+4)
 for(let k=0;k<walkers;k++){
  const job=k%5===1||k%5===3?'porter':k%5===4?'pair':'stroll',from=job==='porter'?quay:town,to=job==='porter'?(rnd()<.6?town:quay):ends
  if(!from.length||!to.length)continue
  const stops=[];let last=from[floor(rnd()*from.length)]
  for(let i=0;i<(job==='porter'?2:5);i++){const pool=i%2?to:from,near=pool.filter(p=>p!==last&&hypot(p.x-last.x,p.z-last.z)>7&&hypot(p.x-last.x,p.z-last.z)<62);const p=near[floor(rnd()*near.length)]||last;stops.push({p,stay:job==='porter'?5+rnd()*7:7+rnd()*22});last=p}
  if(stops.length<2||stops.every(s=>s.p===stops[0].p))continue
  const legs=[];let span=0,fine=true,speed=(job==='porter'?1.12:.98)+rnd()*.3
  for(let i=0;i<stops.length;i++){
   const A=stops[i].p,B=stops[(i+1)%stops.length].p;if(A===B){fine=false;break}
   const off={x:(rnd()-.5)*.9,z:(rnd()-.5)*.9},r=yield* path(A,B)
   if(!r){fine=false;break}
   legs.push({r,stay:stops[i].stay,at:A,from:span,walk:r.length/speed,off});span+=stops[i].stay+r.length/speed
  }
  if(!fine)continue
  const load=['crate','sack','barrow','pail','crate','log'][floor(rnd()*6)],shift=rnd()*span,late=rnd()<.8&&job!=='porter'
  // What is fetched is fetched from somewhere, and put down on something.
  if(job==='porter'&&load==='crate')for(const {p} of stops){
   const X=p.x-sin(p.a)*.86,Z=p.z-cos(p.a)*.86
   if(!thoroughfare(X,Z,.5)&&map.at(round(X/cell),round(Z/cell))&&taken.every(([x,z,r])=>hypot(x-X,z-Z)>r+.35)&&abs(d.level(X,Z)-d.level(p.x,p.z))<.09){taken.push([X,Z,.5]);goods.push(['crate',X,d.level(X,Z),Z,p.a+rnd()*.2,.86,0],['crate',X+.03,d.level(X,Z)+high('crate')*.86,Z,p.a+.3+rnd()*.3,.62,0]);bodies.push({x:X,z:Z,r:.42});block(X,Z,.74)}
  }
  const base={kind:'walk',legs,span,shift,speed,on:late?-DAY:-110+rnd()*160,off:late?2*DAY:1330+rnd()*230}
  const one=(as,side)=>list.push({...base,side,as,look:dress(as),size:.97+rnd()*.07,job,load,thing:job==='porter'?null:rnd()<.35?'handbasket':null})
  if(job==='pair'){one(deal(men),-.36);one(deal(wives),.36)}else one(job==='porter'?deal(hands):deal(rnd()<.5?men:wives),(rnd()-.5)*.5)
  if(k%2)yield
 }
 // The way home for everybody who keeps hours.
 for(const q of list){if(q.kind!=='walk'){q.home=yield* path(q.door,{x:map.near(q.x,q.z,3)?q.x:q.door.x,z:map.near(q.x,q.z,3)?q.z:q.door.z});yield}}
 // And then the people who live behind all this.
 const back=yield* neighbours(d,{men,wives,young,scenes,deal,dress,size});list.push(...back.list);goods.push(...back.goods);bodies.push(...back.bodies)
 // The last trip goes to a doorway. Leave a few lanterns in the
 // street through the night, regardless of the size of the town.
 let out=0
 for(const [i,q] of list.entries()){
  if(q.kind==='walk'){
   const first=list[i-1]
   if(q.job==='pair'&&first?.legs===q.legs){
    Object.assign(q,{on:first.on,off:first.off,home:first.home,shift:first.shift})
    continue
   }
   if(q.job!=='porter'&&q.off>DAY&&out<2){out+=q.job==='pair'?2:1;continue}
   q.on=max(q.on,-56+i%100)
   const close=1250+i*31%100,stop=q.legs[0].at
   // Finish a circuit at the same stop every day. In the lanes this
   // stop is already the resident's front door.
   q.shift=(q.shift%q.span+q.span)%q.span
   q.off=close-(close+q.shift)%q.span
   if(q.off<1150){q.off=close;q.shift=(q.span-close%q.span)%q.span}
   if(!q.lane&&doors.length){
    const gap=p=>hypot(p.x-stop.x,p.z-stop.z)
    const door=doors.reduce((a,b)=>gap(a)<gap(b)?a:b)
    q.home=yield* path(door,stop)
   }
   continue
  }
  const child=young.includes(q.as),walk=(q.home?.length||0)/1.15
  // At the keep, supper and the game go on while the last stalls pack up.
  const late=d.port.id==='crown'&&!q.lane&&['stew','dice','lute'].includes(q.scene)
  q.off=min(q.off,(child?1350:q.kind==='angler'?1370:late?1560:1430)-walk-i%43)
  if(child)q.off=min(q.off,1225+i%14)
 }
 // At the door a parent waves the children in from the square.
 const children=pack||list.find(q=>q.kind==='tag')
 if(children){
  const gap=p=>hypot(p.x-children.x,p.z-children.z)
  const {x,z}=doors.length?doors.reduce((a,b)=>gap(a)<gap(b)?a:b):children.door||home
  list.push({as:'goodwife',look:dress('goodwife'),size:1,kind:'call',x,z,a:atan2(x-children.x,z-children.z),clip:'wave',on:children.off-5,off:children.off+6})
 }
 // Keep street keys stable. Find a pair of unoccupied places on the
 // same face of the pier, beside a line, away from the packet route.
 const seats=[]
 for(const p of d.piers)if(p.y===p.end)for(const f of [-1,1]){
  const x=p.x+f*(p.w/2-.16)
  for(let z=p.front-2.2;z>p.back+2;z-=.5){
   if(![z,z+1.04].every(v=>room(x,v,.34)&&abs(d.level(x,v)-p.y)<.06&&d.level(x+f*.7,v)<p.y-.4))continue
   const near=min(40,...list.filter(q=>q.kind==='angler').map(q=>hypot(q.x-x,q.z-z)))
   seats.push({x,z,f,near,y:p.y})
  }
 }
 const edge=seats.sort((a,b)=>a.near-b.near)[0]
 if(edge)for(const [i,as] of ['deckhand','sailor'].entries()){
  const {x,f}=edge,z=edge.z+i*1.04,door=doors[0]||home
  list.push({kind:'edge',as,x,z,sky:d.world(x,z),clip:'dangle',rise:-.49,a:-f*PI/2,size:1,look:dress(as),on:155+i*9,off:1180-i*12,home:yield* path(door,{x:x-f*.5,z})})
 }
 if(d.spring){
  const {x,z,a}=d.spring,to={x:x+sin(a)*1.19,z:z+cos(a)*1.19}
  for(const from of doors.slice().sort((r,s)=>hypot(r.x-x,r.z-z)-hypot(s.x-x,s.z-z))){
   const route=yield* path(from,to)
   if(route?.length>2){
    list.push({...to,a,kind:'water',as:'maid',look:dress('maid'),size:1,route})
    break
   }
  }
 }
 const lights=yield* planRound(d);if(lights.legs.length)list.push({...lights,as:'sailor',look:dress('sailor'),size:1})
 const slip=d.front?.list.find(p=>p.kind==='slipway')
 if(slip)list.push({kind:'wright',as:'docker',look:dress('docker'),size:1,x:slip.f*(slip.q+slip.u-2.32),z:7,a:-slip.f*PI/2})
 if(eveningTown(d)){
  // Keep the existing dockers and their street keys. Assign the long
  // deliveries first, hiring extra hands only at the end of the roll.
  const hands=list.filter(q=>q.job==='porter'&&!q.lane)
  const stop=(x,z)=>{
   const p=free.near(x,z,3)
   return p&&{x:p.i*cell,z:p.j*cell,a:z>0?PI:Math.sign(-x)*PI/2,act:'gaze'}
  }
  for(const [i,[as,load,x,z,u,v]] of (freight[d.port.id]||deliveries).entries()){
   const A=stop(x,z),B=stop(u,v)
   if(!A||!B)continue
   const r=way(free,A,B);yield
   if(!r||r.length>hypot(A.x-B.x,A.z-B.z)*1.8)continue
   const back={points:r.points.slice().reverse(),run:r.run.map(n=>r.length-n).reverse(),length:r.length}
   const speed=1.09+rnd()*.28,walk=r.length/speed,stay=4.7+rnd()*2,span=2*(walk+stay)
   const legs=[{at:A,r,from:0,walk,stay},{at:B,r:back,from:walk+stay,walk,stay}]
   if(!load){
    if(out<3)list.push({kind:'walk',job:'stroll',as,look:dress(as),size:1,legs,speed,span,shift:0,on:-DAY,off:DAY*2,side:0})
    continue
   }
   const gap=p=>hypot(p.x-A.x,p.z-A.z)
   const pool=z>0?doors.filter(p=>p.z>0):doors
   const front=pool.reduce((a,b)=>gap(a)<gap(b)?a:b,pool[0]||home)
   const entry=yield* path(front,A)
   if(!entry)continue
   let q=hands.shift()
   if(!q){
    q={kind:'walk',job:'porter',as,look:dress(as),size:.97+rnd()*.07}
    list.push(q)
   }
   // End the last trip at the collection point, then walk home.
   const on=10+((i*37)%89),close=1400-entry.length/1.15
   Object.assign(q,{delivery:true,legs,home:entry,span,shift:-on,speed,on,off:on+floor((close-on)/span)*span,side:0,load})
  }
 }
 if(d.port.id==='crown'){
  // Short shifts near doors. The slipway cottage is off the paving,
  // so its clerk uses the same front step as the other yard hands.
  for(const [as,clip,thing,x,z,a,on,off,work] of shifts){
   if(work&&!d.lots.some(p=>p.work===work))continue
   const w=d.world(x,z)
   if(d.blocked(w.x,w.z)||d.level(x,z)<.6)continue
   const lane=!d.paved(x,z),gap=p=>hypot(p.x-x,p.z-z)
   let door,route
   if(lane){
    const house=d.lots.find(l=>l.use==='outskirts'&&gap(l)<l.d)
    if(!house)continue
    const step=house.d/2+.75
    door={x:house.x+sin(house.a)*step,z:house.z+cos(house.a)*step}
    const length=gap(door)
    route={points:[[door.x,door.z],[x,z]],length,run:[0,length]}
   }else{
    door=doors.reduce((a,b)=>gap(a)<gap(b)?a:b,doors[0]||home)
    route=yield* path(door,{x,z})
   }
   if(route)list.push({as,look:dress(as),size:.97+rnd()*.07,kind:'scene',scene:'yard',work,lane,x,z,a,clip,thing,on,off,door,home:route})
  }
  // Take turns across the table, leaving those with mugs or baskets free to use them.
  let turn=0
  for(const q of list)if(!q.lane&&(q.scene==='gossip'||q.scene==='dice')&&q.clip!=='sit'&&!q.thing)
   q.exchange=turn++*6.8
 }
 // Errands across the square. Leave both members of a pair free
 // to talk, with no parcel between them.
 for(const [i,q] of list.entries())if(q.job==='stroll'&&!q.thing&&q.off<DAY){
  q.thing=['books',null,'seed',null,'handbasket',null,null][i%7]
 }
 // Take provisions from either side of the landing to the foot of the
 // market. Start each run from its usual house and finish a whole round
 // before going home. Spread the crossings over the working day.
 const loadsHere=quayLanes[d.port.id]?.loads
 if(loadsHere?.length){
  const hands=list.filter(q=>q.job==='porter'&&!q.lane&&!q.delivery&&q.legs.every(l=>l.at.z>=0))
  for(const [i,[load,on,side]] of loadsHere.entries()){
   const q=hands[i]
   if(!q)break
   const f=i%2?1:-1
   const stop=(x,z,a)=>{
    const p=free.near(x,z,3)
    return p&&{x:p.i*cell,z:p.j*cell,a}
   }
   const A=stop(f*(i<2?3:5.25),3.75+i%2*1.5,PI)
   const B=stop(f*(i<2?2.25:4.5),-15-i*1.5,-f*PI/2)
   if(!A||!B)continue
   const r=way(free,A,B);yield
   if(!r||r.length>33)continue
   const entry=yield* path(q.home?{x:q.home.points[0][0],z:q.home.points[0][1]}:home,A)
   if(!entry)continue
   const back={points:r.points.slice().reverse(),run:r.run.map(v=>r.length-v).reverse(),length:r.length}
   const span=48,half=span/2,stay=3.5,walk=half-stay,speed=r.length/walk
   const legs=[{at:A,r,from:0,walk,stay},{at:B,r:back,from:half,walk,stay}]
   Object.assign(q,{delivery:true,legs,home:entry,span,shift:-on,speed,on,off:on+floor((1380-entry.length/1.15-on)/span)*span,side,load})
  }
 }
 yield* evening(d,{list,dress,path,doors,free,home,passage})
 return {list,goods,bodies,pots}
}
function onRounds(q,hour){
 const thing='lamppole',t=elapsed(q,hour)
 const go=(r,run)=>r&&run>=0&&run<r.length?{...along(r,run),clip:'staff',run,thing,walking:true}:null
 if(t<0)return go(q.out,q.out.length+t*lampPace)
 for(const l of q.legs){
  const run=t-l.at
  if(run<0)return go(l.r,l.r.length+run*lampPace)
  if(run<raise)return {x:l.x,z:l.z,a:l.a,clip:'kindle',run,thing}
 }
 return go(q.home,(t-q.legs.at(-1).at-raise)*lampPace)
}
const along=(r,run)=>{
 const {points,run:at}=r;let i=1;while(i<at.length-1&&at[i]<run)i++
 const f=min(1,max(0,(run-at[i-1])/max(.001,at[i]-at[i-1]))),[ax,az]=points[i-1],[bx,bz]=points[i]
 return {x:ax+(bx-ax)*f,z:az+(bz-az)*f,a:atan2(ax-bx,az-bz)}
}
const loads={
 fish:['crate','fishbasket'],rushes:['crate','bolts'],basket:['crate','basket'],timber:['shoulder','plank'],
 crate:['crate','crate'],sack:['sling','sack'],barrow:['barrow','wheelbarrow'],pail:['pail','bucket'],log:['shoulder','log']}
// Three turns of the crank down and back up. The bail swings out to
// the carrier, who walks home at a measured pace with a full pail.
function fetchWater(q,hour){
 const walk=q.route.length/1.15,span=max(54,walk*2+26)
 const t=(hour-120)%span-walk
 if(hour<120||hour-t+walk+16>1470||t>=16+walk)return null
 if(t<0||t>=16){
  const out=t<0,run=out?(walk+t)*1.15:(t-16)*1.15,p=along(q.route,out?run:q.route.length-run)
  return {...p,a:p.a+(out?0:PI),walking:true,clip:out?'walk':'pail',run,thing:out?null:'bucket'}
 }
 return {x:q.x,z:q.z,a:q.a,clip:t<14?'draw':'lift',run:t<14?t:3.3+t-14,thing:t>=15.3?'bucket':null,wind:t}
}
// Where somebody is at an hour, and what they are doing there.
export function whereabouts(q,time){
 // First light comes a little before the turn of the day, and so do they.
 let hour=((time%DAY)+DAY)%DAY;if(hour>2245)hour-=DAY
 if(q.off>=2245&&q.on>1000&&hour<1000)hour+=DAY
 if(q.kind==='water')return fetchWater(q,hour)
 if(q.kind==='lamps')return onRounds(q,hour)
 if(q.kind==='wright')return hour>35&&hour<1450?{x:q.x,z:q.z,a:q.a,clip:'caulk',run:hour,thing:'mallet'}:null
 if(q.sky&&weatherAt(time,q.sky.x,q.sky.z).rain>.15)return null
 if(q.kind==='walk'&&hour<=q.off&&(!q.roundTrip&&!q.delivery&&q.job!=='round'||hour>=q.on)){
  if(hour<q.on)return null
  const t=(((q.off>DAY?time:hour)+q.shift)%q.span+q.span)%q.span;let i=q.legs.length-1;while(i&&q.legs[i].from>t)i--
  const l=q.legs[i],s=t-l.from,out=i%2===0,cart=q.load==='barrow',[gait,thing]=q.job==='porter'&&(out||cart)?loads[q.load]:['walk',q.thing]
  const prev=q.legs[(i+q.legs.length-1)%q.legs.length]
  if(s<l.stay){
   const {x,z,a}=l.at,ux=cos(a)*q.side,uz=-sin(a)*q.side
   // Down for it with empty hands and up with it, there; down with it and up without, here.
   if(q.job==='porter'){
    const at={x:x+ux*1.6,z:z+uz*1.6,a},u=out?s-l.stay+3.9:s
    if(cart||u<0||!out&&u>2.95)return {...at,clip:'idle',run:s,thing:cart?thing:null}
    return {...at,clip:'lift',run:u+(out?3.3:3.05),thing:(out?u>1.25:u<1.35)?loads[q.load][1]:null}
   }
   // A knock, a wait with their back to the door, and one more try.
   if(l.at.act==='knock'&&q.job!=='pair'){
    const c=s%21,w=k=>(k=min(1,max(0,k)))*k*(3-2*k),turn=w((c-7.6)/1)-w((c-19.8)/1)*(l.stay-s>9?1:0),back=.42*turn*min(1,(l.stay-s)/.8)
    return {x:x+ux*1.6+sin(a)*back,z:z+uz*1.6+cos(a)*back,a:a+PI*turn,clip:c<7.6?'knock':c>20.6?'idle':'gaze',run:c<7.6?c:c-7.6,thing:q.thing}
   }
   const idle=q.job==='pair'?(q.side<0?'chat':'hear'):['browse','gaze','tally','read','draw','warm'].includes(l.at.act)?l.at.act:'idle'
   return {x:x+ux*1.6,z:z+uz*1.6,a,clip:idle,run:s,thing:q.thing}
  }
  const run=min(l.r.length,(s-l.stay)*l.r.length/l.walk),p=along(l.r,run),fade=min(1,run/2,(l.r.length-run)/2)
  // Use a chord through the bend. A sudden change of segment heading
  // would otherwise teleport the outside member of a pair across the path.
  if(q.side){
   const b=along(l.r,max(0,run-.65)),c=along(l.r,min(l.r.length,run+.65))
   const stop=(run<l.r.length/2?l:q.legs[(i+1)%q.legs.length]).at
   const len=max(.65,hypot(c.z-b.z,c.x-b.x))
   p.x+=q.side*((b.z-c.z)/len*fade+cos(stop.a)*1.6*(1-fade))
   p.z+=q.side*((c.x-b.x)/len*fade-sin(stop.a)*1.6*(1-fade))
  }
  return {x:p.x,z:p.z,a:p.a,clip:gait,run,thing,walking:true}
 }
 if(q.kind==='tag'&&hour>q.on&&hour<q.off){
  // Round and round, then all of them out of breath at once, then back the other way.
  const t=time+q.shift,beat=26,k=floor(t/beat),s=t-k*beat,full=2*PI*(k%3?3:4),ease=min(1,s/17),u=ease*ease*(3-2*ease)*.35+ease*.65,way=k%2?-1:1,start=way>0?0:full
  // Fan out from the front step, and plant both feet between races.
  const moving=sin(ease*PI),lead=q.i/q.n*2*PI+.18*moving*sin(t*.41+q.i*2.1),at=start+way*full*u+lead
  const r=(q.r+.28*moving*sin(t*.7+q.i*1.7))*min(1,(hour-q.on)/2.4,(q.off-hour)/2.4),x=q.x+r*cos(at),z=q.z+r*sin(at)
  if(s<17.02&&s>.02)return {x,z,a:atan2(sin(at)*way,-cos(at)*way),clip:'run',run:full*u*q.r/q.size,thing:null,walking:false,quick:true,hoop:q.i===0&&k%2===0}
  return {x,z,a:atan2(x-q.x,z-q.z),clip:['cheer','clap','hear','wave','chat'][(k+q.i)%5],run:s-17,thing:null,play:k}
 }
 if(q.kind==='walk'&&!q.home)return null
 const walk=q.home?q.home.length/1.15:0
 if(hour<q.on-walk||hour>q.off+walk)return null
 if(hour<q.on&&q.home){const run=(hour-q.on+walk)*1.15,p=along(q.home,run);return {...p,clip:'walk',run,thing:null,walking:true}}
 if(hour>q.off&&q.home){const run=(hour-q.off)*1.15,p=along(q.home,q.home.length-run);return {x:p.x,z:p.z,a:p.a+PI,clip:'walk',run,thing:null,walking:true}}
 if(q.kind==='champ'){const s=(time+q.x)%19;return {x:q.x,z:q.z,a:q.a+.5*sin(time*.23),clip:s<3?'cheer':s<11?'idle':s<14?'wave':'gaze',run:s,thing:null}}
 if(q.verse!=null){
  const beat=(time+q.verse*6)%12
  return {x:q.x,z:q.z,a:q.a,clip:beat<7.5?'sing':'gaze',run:beat,thing:null}
 }
 if(q.clip==='ahoy'){
  const run=(hour-q.on)%31
  return {x:q.x,z:q.z,a:q.a+.23*sin(run*2*PI/31),clip:run<4.8?'ahoy':'gaze',run,thing:null}
 }
 if(q.exchange!==undefined){
  const beat=((time+q.exchange)%27+27)%27
  const clip=beat<6.8?'chat':beat<13.6?'hear':beat<15.5?(q.scene==='dice'?'cheer':'wave'):beat<21?'gaze':'hear'
  return {x:q.x,z:q.z,rise:q.rise,a:q.a+.17*sin(beat*2*PI/27),clip,run:beat,thing:null}
 }
 return {x:q.x,z:q.z,rise:q.rise,a:q.a,clip:q.clip,run:hour-q.on,thing:q.clip==='lift'?(hour-q.on)*.19%1<.83?'crate':null:q.thing}
}
// Off to the end of the pier, and home again when the race has been talked over.
export function dash(q,time){
 const o=q.go,{r}=o
 if(o.until&&time>o.until){const back=(time-o.until)*1.5,run=o.run-back;if(run<=0){q.go=null;return whereabouts(q,time)}const p=along(r,run);return {x:p.x,z:p.z,a:p.a+PI,clip:'walk',run:back/q.size,thing:null}}
 const p=along(r,o.run);return {x:p.x,z:p.z,a:o.until?p.a+PI:p.a,clip:o.clip,run:o.clip==='run'?o.run/q.size:time%50,thing:null,quick:true}
}
// What nobody gets up from, or lets go of, to say good day.
