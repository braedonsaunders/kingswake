// Everybody else in a town. The people with names and errands were there
// already; these are the ones who make it a crowd. Scenes at the roadside with
// their own goods and their own hours, porters between the ships and the
// stores, couples out for a walk, anglers along the piers. The clock decides
// where each of them is, so two players see the same street.
import * as T from 'three'
import {streetRandom as seeded} from '../shared/streets.js'
import {rounds,way} from '../shared/rounds.js'
import {hourOf} from '../shared/attend.js'
import {racers} from '../shared/youngsters.js'
import {outfit} from './wardrobe.js'
import {piece,stock,size,high} from './props.js'
import {step,women,young} from './throng.js'
import {gestures} from './greetings.js'
import {streetSpace} from './streetSpace.js'
import {makeShelter} from './shelter.js'
import {neighbours} from './lanes.js'
import {ends as pierOf,wayDown} from '../shared/ferries.js'
import {stewpot,kindled} from './stewpot.js'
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
 grinder:{r:1.5,hours:[360,1400],goods:[['grindstone',0,0,PI/2,1],['sword',.3,.02,PI/2,.8,.93],['tub',.85,-.45,0,.8]],who:[['smith',.05,.78,0,0,'mend'],['guard?',-.75,.6,0,0,'hear'],['m',.95,.5,0,0,'idle']]}
}
const order={any:['fruit','gossip','porters','stew','lute','fish','joiners','dice','cooper','flowers','nets','crier','hens','grinder','gossip','fish','fruit','stew','porters','gossip','dice','joiners','flowers','lute'],
 fort:['grinder','stew','porters','dice','cooper','gossip','joiners','lute','fruit','fish','nets','crier','hens','gossip'],forge:['joiners','grinder','cooper','porters','stew','gossip','fruit','dice','lute','fish','nets','flowers','crier']}
const known=new WeakMap()
const dealer=rnd=>{const packs=new Map();return pool=>{let p=packs.get(pool);if(!p?.length){p=[...pool];for(let i=p.length;i-->1;){const j=floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]]}packs.set(pool,p)}return p.pop()}}
// Where everything goes. The same for everybody, and worked out once.
function* survey(d){
 const {map,ok,talk}=rounds(d);yield;const rnd=seeded((d.seed^0x5bd1e995)>>>0),taken=[...ok.map(p=>[p.x,p.z,.55]),...talk.map(p=>[p.x,p.z,1])],open=[]
 for(const n of d.npc){const q=d.local((n.day||n).x,(n.day||n).z);taken.push([q.x,q.z,1.5])}
 // Whoever comes off the packet walks up to the inn, and nobody sets up shop on the way.
 const packet=wayDown(pierOf(d));yield
 for(let i=1;i<packet.length;i++){const p=packet[i-1],q=packet[i],n=max(1,round(hypot(q.lx-p.lx,q.lz-p.lz)/.7));for(let k=0;k<=n;k++)taken.push([p.lx+(q.lx-p.lx)*k/n,p.lz+(q.lz-p.lz)*k/n,.4])}
 const clear=(x,z,r)=>{for(let u=-r;u<=r+.01;u+=cell)for(let v=-r;v<=r+.01;v+=cell)if(hypot(u,v)<=r+.2&&!map.at(round((x+u)/cell),round((z+v)/cell)))return false;return true}
 const room=(x,z,r)=>taken.every(([a,b,q])=>hypot(a-x,b-z)>r+q)
 // A table wants four legs on the same step.
 const flat=(x,z,r)=>{const y=d.level(x,z);for(let k=0;k<8;k++)for(const u of [.5,.95])if(abs(d.level(x+sin(k*PI/4)*r*u,z+cos(k*PI/4)*r*u)-y)>.09)return false;return true}
 const deal=dealer(rnd),dress=as=>outfit(as,rnd),hands=['docker','sailor','deckhand','smith'],lowest=min(d.high-8,d.back-14),long=d.street<-60
 let n=0
 for(let z=d.tip;z>lowest;z-=1.5){for(let x=-24;x<=24;x+=1.5){if(map.at(round(x/cell),round(z/cell)))open.push([x,z])}if(++n%2===0)yield}
 const hub=map.near(0,(d.street+d.back)/2,6),home=hub&&{x:hub.i*cell,z:hub.j*cell},list=[],goods=[],bodies=[],pots=[]
 if(!home)return {list,goods,bodies,pots}
 const doors=ok.filter(p=>p.act==='knock'),area=open.length*2.25
 const want=min(long?46:17,round(area/(long?62:72))+3),kind=order[d.port.kind]||order.any
 // Each scene looks for a spot with room for it, off the middle of the road
 // and away from the last one of its sort.
 // Every open spot remembers how much room it has, and how crowded it is.
 const put=[],gap=new Float32Array(open.length).fill(99),full=new Float32Array(open.length)
 const stand=(x,z,r)=>{taken.push([x,z,r]);for(let k=0;k<open.length;k++){const g=hypot(open[k][0]-x,open[k][1]-z)-r;if(g<gap[k])gap[k]=g}}
 for(const q of taken.splice(0))stand(...q)
 yield
 for(let i=0;i<want;i++){
  const name=kind[i%kind.length],s=scenes[name],same=put.filter(p=>p.name===name);let best=null
  for(let k=0;k<open.length;k+=1){
   if(k%600===599)yield
   const [x,z]=open[k];if(abs(x)<s.r+1.35&&(z>-3||!long&&abs(x)<s.r+.9)||gap[k]<=s.r)continue
   const pier=z>8.5;if(pier&&name!=='nets'&&name!=='porters')continue
   let n=rnd()*5-full[k];for(const p of same)n-=max(0,34-hypot(p.x-x,p.z-z))*.6
   n-=abs(z-(name==='nets'||name==='porters'||name==='fish'?3:(d.street+d.back)/2))*(name==='nets'||name==='porters'?.35:.05)
   if((!best||n>best.n)&&clear(x,z,s.r)&&flat(x,z,s.r))best={x,z,n}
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
   if((!best||n>best.n)&&room(x,z,1.05)&&clear(x,z,.95)&&flat(x,z,.95))best={x,z,n}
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
   list.push({as,look:dress(as),size:1,kind:'angler',x,z,rise:0,a:-f*PI/2,clip:'angle',thing:'rod',on:-120+rnd()*170,off:1420+rnd()*330,door:doors[floor(rnd()*doors.length)]||home})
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
   if(map.at(round(X/cell),round(Z/cell))&&taken.every(([x,z,r])=>hypot(x-X,z-Z)>r+.35)&&abs(d.level(X,Z)-d.level(p.x,p.z))<.09){taken.push([X,Z,.5]);goods.push(['crate',X,d.level(X,Z),Z,p.a+rnd()*.2,.86,0],['crate',X+.03,d.level(X,Z)+high('crate')*.86,Z,p.a+.3+rnd()*.3,.62,0]);bodies.push({x:X,z:Z,r:.42});block(X,Z,.74)}
  }
  const base={kind:'walk',legs,span,shift,speed,on:late?-DAY:-110+rnd()*160,off:late?2*DAY:1330+rnd()*230}
  const one=(as,side)=>list.push({...base,side,as,look:dress(as),size:.97+rnd()*.07,job,load,thing:job==='porter'?null:rnd()<.35?'handbasket':null})
  if(job==='pair'){one(deal(men),-.36);one(deal(wives),.36)}else one(job==='porter'?deal(hands):deal(rnd()<.5?men:wives),(rnd()-.5)*.5)
  if(k%2)yield
 }
 // The way home for everybody who keeps hours.
 for(const q of list){if(q.kind!=='walk'){q.home=yield* path(q.door,{x:map.near(q.x,q.z,3)?q.x:q.door.x,z:map.near(q.x,q.z,3)?q.z:q.door.z});yield}}
 // And then the people who live behind all this.
 const back=yield* neighbours(d,{men,wives,young,scenes,deal,dress});list.push(...back.list);goods.push(...back.goods);bodies.push(...back.bodies)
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
   if(q.job!=='porter'&&q.off>DAY&&out<9){out+=q.job==='pair'?2:1;continue}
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
  q.off=min(q.off,(child?1350:q.kind==='angler'?1390:1500)-walk-i%43)
  if(child)q.off=min(q.off,1225+i%14)
 }
 // At the door a parent waves the children in from the square.
 const children=pack||list.find(q=>q.kind==='tag')
 if(children){
  const gap=p=>hypot(p.x-children.x,p.z-children.z)
  const {x,z}=doors.length?doors.reduce((a,b)=>gap(a)<gap(b)?a:b):children.door||home
  list.push({as:'goodwife',look:dress('goodwife'),size:1,kind:'call',x,z,a:atan2(x-children.x,z-children.z),clip:'wave',on:children.off-5,off:children.off+6})
 }
 return {list,goods,bodies,pots}
}
const along=(r,run)=>{
 const {points,run:at}=r;let i=1;while(i<at.length-1&&at[i]<run)i++
 const f=min(1,max(0,(run-at[i-1])/max(.001,at[i]-at[i-1]))),[ax,az]=points[i-1],[bx,bz]=points[i]
 return {x:ax+(bx-ax)*f,z:az+(bz-az)*f,a:atan2(ax-bx,az-bz)}
}
const loads={crate:['crate','crate'],sack:['sling','sack'],barrow:['barrow','wheelbarrow'],pail:['pail','bucket'],log:['shoulder','log']}
const wrap=a=>atan2(sin(a),cos(a))
// Where somebody is at an hour, and what they are doing there.
export function whereabouts(q,time){
 // First light comes a little before the turn of the day, and so do they.
 let hour=((time%DAY)+DAY)%DAY;if(hour>2245)hour-=DAY
 if(q.kind==='walk'&&hour<=q.off){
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
  // Keep to one side of the line, and swing wide of a stop.
  return {x:p.x+cos(p.a)*q.side*(1+.6*(1-fade)),z:p.z-sin(p.a)*q.side*(1+.6*(1-fade)),a:p.a,clip:gait,run,thing,walking:true}
 }
 if(q.kind==='tag'&&hour>q.on&&hour<q.off){
  // Round and round, then all of them out of breath at once, then back the other way.
  const t=time+q.shift,beat=26,k=floor(t/beat),s=t-k*beat,full=2*PI*(k%3?3:4),ease=min(1,s/17),u=ease*ease*(3-2*ease)*.35+ease*.65,way=k%2?-1:1,start=way>0?0:full
  const lead=q.i/q.n*2*PI*.62+.28*sin(t*.41+q.i*2.1),at=start+way*full*u+lead,r=q.r+.35*sin(t*.7+q.i*1.7),x=q.x+r*cos(at),z=q.z+r*sin(at)
  if(s<17.02&&s>.02)return {x,z,a:atan2(sin(at)*way,-cos(at)*way),clip:'run',run:full*u*q.r/q.size,thing:null,walking:false,quick:true}
  return {x,z,a:atan2(x-q.x,z-q.z),clip:['cheer','clap','hear','wave','chat'][(k+q.i)%5],run:s-17,thing:null}
 }
 if(q.kind==='walk'&&!q.home)return null
 const walk=q.home?q.home.length/1.15:0
 if(hour<q.on-walk||hour>q.off+walk)return null
 if(hour<q.on&&q.home){const run=(hour-q.on+walk)*1.15,p=along(q.home,run);return {...p,clip:'walk',run,thing:null,walking:true}}
 if(hour>q.off&&q.home){const run=(hour-q.off)*1.15,p=along(q.home,q.home.length-run);return {x:p.x,z:p.z,a:p.a+PI,clip:'walk',run,thing:null,walking:true}}
 if(q.kind==='champ'){const s=(time+q.x)%19;return {x:q.x,z:q.z,a:q.a+.5*sin(time*.23),clip:s<3?'cheer':s<11?'idle':s<14?'wave':'gaze',run:s,thing:null}}
 return {x:q.x,z:q.z,rise:q.rise,a:q.a,clip:q.clip,run:hour-q.on,thing:q.clip==='lift'?(hour-q.on)*.19%1<.83?'crate':null:q.thing}
}
// Off to the end of the pier, and home again when the race has been talked over.
function dash(q,time){
 const o=q.go,{r}=o
 if(o.until&&time>o.until){const back=(time-o.until)*1.5,run=o.run-back;if(run<=0){q.go=null;return whereabouts(q,time)}const p=along(r,run);return {x:p.x,z:p.z,a:p.a+PI,clip:'walk',run:back/q.size,thing:null}}
 const p=along(r,o.run);return {x:p.x,z:p.z,a:o.until?p.a+PI:p.a,clip:o.clip,run:o.clip==='run'?o.run/q.size:time%50,thing:null,quick:true}
}
// What nobody gets up from, or lets go of, to say good day.
const rooted=new Set(['sit','dangle','angle','lute','fiddle','row','paddle','paddler','dine','lean','steer','wheel','barrow','haul','peg','sup','knock'])
// The crowd of one town, for as long as somebody is there to see it.
export function makeBustle(site,throng,share=1){
 const space=streetSpace(site,throng),{d}=site,here=[],bodies=[];const pots=[];let shelter=null,plan=known.get(d),job=plan?null:survey(d),goods=null,ready=false
 const lots=()=>{
  goods=stock(plan.goods.map(([n,x,y,z,a,s,p])=>piece(n,x,y,z,a,s,null,p)));site.root.add(goods)
  for(const [x,y,z,a] of plan.pots||[]){const pot=stewpot(),fire=kindled(x,y,z);pot.position.set(x,y,z);pot.rotation.y=a;fire.visible=false;site.root.add(pot,fire);pots.push({pot,fire,x,y,z})}
  plan.list.forEach((q,i)=>{if((i*.618)%1<share||q.kind==='champ'||q.kind==='call'){here.push({q,who:throng.add({as:q.as,look:q.look,size:q.size}),x:0,y:0,z:0,a:0,seen:false,dodge:0,lag:0,px:0,pz:0,ox:0,oz:0,voice:i%3+(women.has(q.as)?3:0)});const h=here.at(-1);h.who.street=true;h.group={visible:true,position:h};h.hail=(secs,at,o={})=>{const did=h.who.greet({secs,...o});h.held={secs,left:secs,busy:gestures[did]?.[0]+.2||0}};h.nudge=()=>{}}});ready=true
 }
 function update(dt,time,eye,busy,g){
  if(!ready){
   if(job){const start=performance.now();do{const r=job.next();if(r.done){plan=r.value||{list:[],goods:[],bodies:[]};known.set(d,plan);job=null}}while(job&&performance.now()-start<(busy?30:2))}
   if(!plan)return
   lots()
  }
  space.begin()
  bodies.length=0;shelter??=makeShelter(d);shelter.look(time)
  const hour=hourOf(time),dark=hour>1390||hour<-60
  for(const p of pots){p.fire.visible=hour>940&&hour<1790;if(p.fire.visible&&hour>1130){const w=d.world(p.x,p.z);throng.shine?.({x:w.x,y:p.y,z:w.z,a:0,size:.01,offset:p.x,since:9,k:1.5})}}
  for(const [n,h] of here.entries()){
   const {q}=h;h.lag=h.held?h.lag+dt:max(0,h.lag-dt*.35)
   let p=q.go?dash(q,time):whereabouts(q,time-h.lag)
   if(!q.go&&p&&q.kind!=='call'&&(shelter.wet||h.cover))p=shelter.seek(h,p,time,t=>whereabouts(q,t-h.lag),{key:n+q.x*3||n,slow:q.as==='crone'||q.as==='elder',own:q.lane&&q.home||null,brave:q.lane&&q.kind==='walk'?1:q.kind==='angler'?.6:q.kind==='champ'?1:q.job==='porter'?.4:q.kind==='scene'?.1:.16,seen:h.seen})
   if(p&&q.kind==='call'&&g?.mode==='play'&&h.called!==floor(time/DAY)&&hypot(q.x-eye.x,q.z-eye.z)<26){
    h.called=floor(time/DAY);g.sound?.words?.('Children! Come in for supper!',{by:'A mother',at:{...d.world(q.x,q.z),y:d.level(q.x,q.z)+1.5},rank:1})
   }
   // Out this late you bring your own light.
   if(p&&dark&&q.kind==='walk'&&p.clip==='walk'&&(q.job!=='pair'||q.side<0))p.thing='lantern'
   if(!p){h.who.hide();h.seen=false;continue}
   let {x,z,a}=p
   // Stopped by somebody who wants a word. Hands that are busy stay busy.
   if(h.held){
    h.held.left-=dt;const r=hypot(h.x-eye.x,h.z-eye.z)
    if(h.held.left<0||r>4.6||!h.seen){h.held=null}
    else{
     // Whoever sits, or is tied to what they are doing, looks round. The rest put it off for a moment and turn.
     const run=h.held.secs-h.held.left;x=h.x;z=h.z
     if(!rooted.has(p.clip)){a=atan2(h.x-eye.x,h.z-eye.z);p.clip=run>h.held.busy&&h.held.left>.9&&!p.thing?'chat':'idle';p.run=run}
     else if(p.walking)p.run=h.lastRun
     p.walking=false}
   }
   h.lastRun=p.run
   // From one thing to the next in a step or two, never in a hop.
   if(h.held)h.ox=h.oz=0
   else if(h.seen){const X=h.px-x,Z=h.pz-z,j=hypot(X,Z);if(j>.05+dt*6&&j<2.6){h.ox+=X;h.oz+=Z}const k=Math.exp(-dt*3.4);h.ox*=k;h.oz*=k}else h.ox=h.oz=0
   h.px=x;h.pz=z;x+=h.ox;z+=h.oz
   const far=hypot(x-eye.x,z-eye.z);if(far>130){h.who.hide();h.seen=false;continue}
   const neighbours=space.neighbours(x,d.level(x,z),z)
   if(p.walking&&far<26){
    // Round whoever is standing in the way, a player first of all.
    let push=0;const c=cos(a),s=sin(a),pass=(X,Z,r)=>{const u=x-X,v=z-Z,ahead=u*s+v*c,side=u*c-v*s;if(ahead<-.4||ahead>2.3||abs(side)>r)return;const k=(1-max(0,ahead-.8)/1.5);push+=(side+h.dodge*.6<0?-1:1)*(r-abs(side))*max(0,k)}
    pass(eye.x,eye.z,1.05);for(const o of neighbours)pass(o.x,o.z,.62)
    h.dodge+=(max(-1.1,min(1.1,push))-h.dodge)*(1-Math.exp(-dt*5));const X=x+c*h.dodge,Z=z-s*h.dodge,w=d.world(X,Z);if(!d.blocked(w.x,w.z)&&abs(d.level(X,Z)-d.level(x,z))<.3){x=X;z=Z}
   }else h.dodge=0
   space.place(h,x,z,a,dt,p.rise);x+=h.dx;z+=h.dz
   h.vx=h.seen?x-h.x:0;h.vz=h.seen?z-h.z:0
   const y=d.level(x,z)+(p.rise||0);space.add(x,y,z);h.a+=h.seen?wrap(a-h.a)*(1-Math.exp(-dt*7)):wrap(a-h.a);h.x=x;h.z=z;h.y=y;h.seen=true
   const w=d.world(x,z);h.who.put(w.x,y,w.z,h.a-d.yaw,p.clip,p.walking?p.run/h.q.size:p.run,p.thing??null)
   if(far<6)bodies.push({x:w.x,z:w.z,y,r:.3,who:h})
  }
 }
 return {update,here,share,feet:eye=>here.filter(h=>h.seen&&hypot(h.x-eye.x,h.z-eye.z)<46).slice(0,96),near(x,z,r){const list=bodies.filter(b=>hypot(b.x-x,b.z-z)<r);if(plan){const q=d.local(x,z);for(const b of plan.bodies)if(hypot(b.x-q.x,b.z-q.z)<r+b.r)list.push({...d.world(b.x,b.z),y:d.level(b.x,b.z),r:b.r,still:true})}return list},get ready(){return ready},count:()=>here.filter(h=>h.seen).length,
  dispose(){for(const h of here)h.who.leave();here.length=0;for(const p of pots){for(const o of [p.pot,p.fire]){o.removeFromParent();o.traverse(m=>{if(m.isMesh&&!m.geometry.userData.shared)m.geometry.dispose()})}}pots.length=0;if(goods){goods.release?.();goods.removeFromParent()}goods=null;ready=false}}
}
export {survey}
