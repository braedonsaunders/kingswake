import * as T from 'three'
import './greatHalls.css'
import {makeFolk} from './folk.js'
import {Mason} from './portsMason.js'
import {bell} from './portsTrades.js'
import {lathe} from './timbers.js'
import {district} from '../shared/streets.js'
import {townAt} from '../shared/lakeside.js'
import {greatHall} from '../shared/greatHalls.js'
import {company,touches,motionOf,tune,scale,candles} from '../shared/greatFolk.js'
import {wares,wareKeys,role,costs,pays,lot} from '../shared/market.js'
import {towns} from '../shared/realm.js'
import {DAY} from '../shared/quayRooms.js'
// The great halls, for whoever has walked in: the people in them, the one thing
// in each that is there to be touched, and the big chair.
const {hypot,sin,cos,abs,atan2,min,max,floor,PI}=Math
const lute=[[1,'lute',.05,-.12,-.06,PI*.5,.2,1.2,1]]
// Something small that moves, and how to be rid of it again.
const make=(g,draw)=>{const b=new Mason({},{});draw(b);const o=b.finish(g.sites.palette);return [o,()=>{o.removeFromParent();o.traverse(m=>{if(m.isMesh&&m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()})}]}
const word=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve']
export function makeGreatHalls(scene,chart,g){
 let on=null,look=-9,been=new Set(),asked=-9,scanX=1e9,scanY=1e9,scanZ=1e9
 const send=(op,o={})=>g.report('great',{op,...o}),tell=(text,o)=>g.sound?.words(text,o)
 const turns={},next=(k,list)=>list[(turns[k]=(turns[k]??-1)+1)%list.length]
 const places=chart.ports.map(p=>({port:p,x:p.landX??p.x,z:p.landZ??p.z})),today=()=>floor((g.w.time||0)/DAY)
 // --- a hall comes to life ---------------------------------------------------------
 function open(port){
  const town=district(chart.source||chart,port),lot=town.lots.find(l=>l.great);if(!lot)return null
  const q=lot.great,o=town.world(lot.x,lot.z),e=town.world(lot.x+1,lot.z),turn=-atan2(e.z-o.z,e.x-o.x)
  const root=new T.Group();root.name=q.name;root.position.set(o.x,lot.y,o.z);root.rotation.y=turn;scene.add(root)
  const room={id:port.id,port,q,town,lot,root,o,at:(x,y,z)=>({...town.world(lot.x+x,lot.z+z),y:lot.y+y}),local:p=>{const k=town.local(p.x,p.z);return {x:k.x-lot.x,z:k.z-lot.z}},own:[],touches:touches[port.id]||[]}
  room.folk=makeFolk({root,site:{id:'great-'+port.id,yaw:turn},toWorld:(x,z)=>town.world(lot.x+x,lot.z+z)},(company[port.id]||[]).map(([id,name,as,dye,x,z,lx,lz,pose,lines,more={}],i)=>({
   id,name,x,z,y:more.y||0,a:atan2(x-lx,z-lz)-PI,far:95,lines,pose:pose||undefined,turns:!pose||pose==='lean',size:more.size,...(more.guard?{kind:'guard',as:'guard',carries:'halberd'}:{as,dye}),
   ...(more.sits?{sits:more.sits}:{}),...(more.lute?{holds:lute}:{}),
   // By night only the ones who have nowhere better to be.
   when:(_,night)=>more.guard||i%2===0||night<.75})))
  if(port.id==='bell')peal(room);if(port.id==='veil')afloat(room)
  return room
 }
 function close(){if(!on)return;on.folk.dispose();for(const o of on.own)o();on.root.removeFromParent();on=null}
 // --- seven bells that can be played ----------------------------------------------------
 function peal(r){
  const y=6.6,z=-3,rows=[];r.heard=[]
  for(let i=0;i<7;i++){
   const s=.17+.028*(6-i)+.1,x=-3.4+i*1.13,swing=new T.Group(),rope=new T.Group();swing.position.set(x,y,z);rope.position.set(x+.12,0,z)
   const [b,drop]=make(g,b=>{b.tube('brass',0x8f8a80,[[0,0,0],[0,-.62+s*.1,0]],.02,6);bell(b,0,-.62-s*1.35,0,s,{stock:false,metal:0xe0b060})}),[c,free]=make(g,b=>{b.cord([[0,6.45,0],[0,1.3,0]],.011,0xd9c79a);lathe(b,'canvas',[0x9b2636,0xe8dcc0,0x24486e][i%3],0,1.5,0,[[.0001,0],[.024,.02],[.028,.2],[.024,.5],[.0001,.54]],9)})
   swing.add(b);rope.add(c);r.root.add(swing,rope);r.own.push(drop,free);rows.push({swing,rope,at:-9})
  }
  r.bells=rows
 }
 function ring(r,i,v=1){
  const b=r.bells[i];b.at=g.clock;const at=r.at(-3.4+i*1.13,6,-3),rate=1.05*scale[i];g.sound?.emit('bell-ship',{v:2.4*v,at,rate,tune:true,r:60});
  // The room says it again.
  g.sound?.emit('bell-ship',{v:.85*v,at:r.at(0,9,5),rate,tune:true,delay:1.05,r:60});g.sound?.emit('bell-ship',{v:.3*v,at:r.at(0,9,5),rate,tune:true,delay:2.1,r:60})
 }
 function play(i){
  const r=on;ring(r,i);r.heard.push(i+1);r.heard=r.heard.slice(-tune.length)
  if(r.heard.length===tune.length&&r.heard.every((v,k)=>v===tune[k])){r.heard=[];send('tune')}
 }
 // --- candles on the water ------------------------------------------------------------------
 function afloat(r){
  const flame=new T.MeshBasicMaterial({name:'Float flame',color:new T.Color(6,3,.9)}),geo=new T.LatheGeometry([[.0001,0],[.012,.012],[.014,.026],[.006,.05],[.0001,.064]].map(p=>new T.Vector2(...p)),8),list=[];r.own.push(()=>{flame.dispose();geo.dispose()})
  r.float=(n,x=0,fresh)=>{while(list.length<min(candles,n)){
   const i=list.length,m=new T.Group(),[b,drop]=make(g,b=>{lathe(b,'oak',0x8a5a34,0,-.012,0,[[.0001,0],[.075,.015],[.105,.052],[.088,.052],[.0001,.03]],12);lathe(b,'plain',0xf2e6c4,0,.012,0,[[.022,0],[.021,.09],[.016,.096],[.0001,.094]],9)}),f=new T.Mesh(geo,flame);f.position.y=.108;m.add(b,f);r.root.add(m);r.own.push(drop)
   list.push({m,f,s:i*2.4,at:fresh?g.clock:-99,x:fresh?max(-1.7,min(1.7,x)):null})}}
  r.drift=t=>{for(const [i,c] of list.entries()){
   // Out from the side, and then round with everything else, clear of the punt.
   const a=c.s+t*.021*(i%2?1:.8),X=1.55*cos(a)*(.75+.25*sin(i)),Z=-.1+2.25*sin(a),k=c.x===null?1:min(1,(t-c.at)/9),e=k*k*(3-2*k),dry=Z<-.6&&abs(X)<.85?(X<0?-1:1)*(.85-abs(X)):0
   c.m.position.set((c.x??0)*(1-e)+(X+dry)*(c.x===null?1:e),.305+.006*sin(t*1.7+i),(c.x===null?0:2.1*(1-e))+Z*(c.x===null?1:e));c.m.rotation.set(.04*sin(t*1.3+i),a*2,.04*cos(t*1.1+i));c.f.scale.set(1,1+.16*sin(t*11+i*3)+.1*sin(t*17+i),1)
  }
  let near=0;const e=g.walker;if(e)for(const c of list.slice(-3)){const w=r.at(c.m.position.x,.6,c.m.position.z);if(near++<2)glowing?.(w.x,w.y,w.z,2.2)}}
  const c=g.w.province?.great?.candles;if(c?.d===today())r.float(c.n)
 }
 const glowing=(x,y,z,i)=>g.lamps?.move?.(x,y,z,i,.6)
 // --- every frame -----------------------------------------------------------------------------
 function inside(){const q=g.walker;if(!on||!q||q.swim||q.deck||q.lift||g.p.flight||q.y<on.lot.y-.5||q.y>on.lot.y+4)return null;const p=on.local(q);return abs(p.x)<on.q.X+.3&&abs(p.z)<on.q.Z+.8?p:null}
 function update(dt,camera,night=0){
  const t=g.clock,eye=camera.position
  if(t-look>.4){
   look=t
   if(hypot(eye.x-scanX,eye.z-scanZ)>2||abs(eye.y-scanY)>2){
    scanX=eye.x;scanY=eye.y;scanZ=eye.z;let best=null,d=100
    for(const s of places){
     if(hypot(s.x-eye.x,s.z-eye.z)>420)continue
     if(s.lot===undefined){const town=district(chart.source||chart,s.port),l=town.lots.find(l=>l.great);s.lot=l?{...town.world(l.x,l.z),y:l.y}:null}
     const p=s.lot;if(!p)continue
     const e=hypot(p.x-eye.x,p.z-eye.z);if(e<d&&abs(eye.y-p.y)<30){d=e;best=s.port}
    }
    if(on&&(!best||best.id!==on.id)&&(best||hypot(on.o.x-eye.x,on.o.z-eye.z)>105))close()
    if(!on&&best&&d<95)on=open(best)
   }
  }
  if(!on)return
  on.folk.update({t,g,camera,night});on.drift?.(t)
  if(on.bells)for(const b of on.bells){const k=t-b.at,v=k<7?Math.exp(-k*.75):0;b.swing.rotation.x=.42*v*sin(k*4.6);b.rope.position.y=k<1.1?-.34*sin(min(1,k/.55)*PI)*(k<.55?1:.2):0}
  const p=inside();if(!p||p.z>on.q.Z-1.1)return
  if(!been.has(on.id)){
   been.add(on.id);if(g.p.great?.[on.id])card(on);else send('enter')
  }
 }
 const card=(r,note='')=>g.places.say(r.q.name,r.q.line,{kind:'The great hall of '+r.port.name,note,now:true})
 // --- with E -----------------------------------------------------------------------------------
 const eye=new T.Vector3(),dir=new T.Vector3(),v=new T.Vector3()
 const aim=(list,reach,least)=>{
  const q=g.walker;eye.set(q.x,q.y+1.67,q.z);dir.set(cos(q.pitch||0)*sin(q.yaw),sin(q.pitch||0),-cos(q.pitch||0)*cos(q.yaw));let best=null,most=least
  list.forEach((p,i)=>{const w=on.at(...p);v.set(w.x-eye.x,w.y-eye.y,w.z-eye.z);const flat=hypot(v.x,v.z),l=v.length();if(flat>reach||l<.01)return;const k=v.dot(dir)/l;if(k>most){most=k;best={i,k}}})
  return best
 }
 function near(){
  if(!inside())return null
  const people=on.folk.all.filter(f=>f.group.visible),who=aim(people.map(f=>[f.o.x,(f.o.y||0)+(f.o.pose==='sit'||f.o.sits?1.05:1.45)*(f.o.size||1),f.o.z]),2.9,.9)
  const thing=aim(on.touches.map(t=>t.at),on.bells?2.3:2.7,on.bells?.8:.86)
  if(thing&&(!who||thing.k>=who.k||on.touches[thing.i].folk)){const o=on.touches[thing.i],w=on.at(...o.at);return {v:.9,x:w.x,z:w.z,text:o.text,hint:o.op==='ring'?tune.join(' '):'',go:()=>touch(o,thing.i)}}
  if(who){const f=people[who.i],w=on.at(f.o.x,0,f.o.z);return {v:.8,x:w.x,z:w.z,text:f.o.name,go:()=>speak(f)}}
  return null
 }
 function speak(f){
  if(g.clock-asked<.5)return;asked=g.clock
  const line=next(on.id+f.o.id,f.o.lines),p=f.group?.position&&f.at?.();tell(line,{by:/^“/.test(line)?f.o.name:'',at:p&&{x:p.x,y:p.y+1.4,z:p.z},secs:1.8+line.length/15})
 }
 function touch(o,i){
  if(o.op==='ring')return play(o.rope)
  if(g.clock-asked<.6)return;asked=g.clock
  const at=on.at(...o.at)
  if(o.lines){for(let k=0;k<(o.times||1);k++)g.sound?.emit(o.sound||'cloth',{at,delay:k*.32,v:o.times?1.5:1});const line=next(on.id+i,o.lines);tell(line,{secs:1.8+line.length/15});return}
  if(o.op==='mend'||o.op==='brick')return send(o.op)
  if(o.op==='candle'){send('candle');return}
  if(o.op==='weigh'){
   const gold=floor(g.p.gold||0),n=(turns.weigh=(turns.weigh??-1)+1)%3;g.sound?.emit('clatter',{at,v:.7})
   return tell([`“Eleven stone nine,” says the clerk, without looking up. “${gold<1?'And not a crown on you.':'And '+gold+(gold===1?' crown.':' crowns, most of them other people’s.')}”`,'The other side has a crate on it, and a cat. You go up. It is not a good feeling.','You breathe out. It makes no difference. It has never made any difference to anybody.'][n],{secs:6})
  }
  if(o.op==='prices')return prices()
  if(o.op==='motion'){const m=motionOf(today());g.sound?.play('page',.8);return g.places.say(m.text,'The ayes sit on the left as you come in, and the noes on the right. Sit down on either side, and you have voted.',{kind:'Before the House today',now:true,time:9})}
 }
 // --- what everybody pays -------------------------------------------------------------------------
 function prices(){
  g.sound?.play('page',.8);const q=g.walker,w=g.w,ware=[...wareKeys].reverse(),rows=chart.ports.map(p=>({p,d:hypot(p.x-q.x,p.z-q.z),t:Object.fromEntries(ware.map(k=>[k,role(p.id,k)==='makes'?{buy:costs(w,p.id,k,lot)}:{sell:pays(w,p.id,k,lot),want:role(p.id,k)==='wants'}]))})).sort((a,b)=>a.d-b.d)
  const low=Object.fromEntries(ware.map(k=>[k,min(...rows.map(r=>r.t[k].buy??Infinity))])),high=Object.fromEntries(ware.map(k=>[k,max(...rows.map(r=>r.t[k].sell??0))]))
  const cell=(r,k)=>{const c=r.t[k];return c.buy?`<td><b${c.buy===low[k]?' class="low"':''}>${c.buy}</b></td>`:`<td>${c.want?`<i${c.sell===high[k]?' class="high"':''}>${c.sell}</i>`:''}</td>`}
  g.print(`<article class="sl"><header><h1>What everybody pays</h1><p>In crowns for a crate of ${lot}. A bold figure is where it is made, and what you give for it. The other is what they give you.</p></header><table><thead><tr><th></th>${ware.map(k=>`<th>${wares[k].name}</th>`).join('')}<th>Away</th></tr></thead><tbody>${rows.map(r=>`<tr${r.p.id===on?.id?' class="here"':''}><th>${r.p.name}</th>${ware.map(k=>cell(r,k)).join('')}<td>${r.p.id===on?.id?'here':(r.d/1000).toFixed(r.d<9950?1:0)+' km'}</td></tr>`).join('')}</tbody></table><footer><b class="low">Cheapest</b> on the lake &nbsp;·&nbsp; <i class="high">Best paid</i> on the lake</footer></article>`)
 }
 // --- the big chair, and the benches of the House ----------------------------------------------------
 function sat(s){
  if(!on||!inside())return
  if(s.kind==='throne'){const r=on;setTimeout(()=>{if(on===r&&g.odd.seat)tell(r.q.sit,{by:towns[r.id].court.name,secs:2+r.q.sit.length/14})},1500)}
  if(s.kind==='aye'||s.kind==='no')send('vote',{v:s.kind})
 }
 const verb=s=>({throne:'Sit in the big chair',aye:'Sit with the ayes',no:'Sit with the noes'})[s.kind]
 // --- and what came of it ------------------------------------------------------------------------------
 function event(m){
  const mine=m.by===undefined||m.by===g.p.id
  if(m.op==='enter'){(g.p.great??={})[m.id]=1;if(on?.id===m.id)card(on,m.n+' of 18 great halls'+(m.gold?'  ·  +'+m.gold+' crowns':''));if(m.gold)g.sound?.play('success',.7);return}
  if(!on||on.id!==m.id)return
  if(m.op==='mend'){g.sound?.play('cloth',.7);return tell(m.hurt?next('mend',['She looks at it. She does something quick, and it stops. “Next,” she says.','“That?” she says. “That is not even a good one.” It is gone before she has finished saying so.']):next('well',['“There is nothing the matter with you,” she says. She sounds a little let down.','“Go outside,” she says. “That is what it is for.”']),{secs:5.5})}
  if(m.op==='brick'){
   if(m.no)return tell('“One each,” says somebody. “Come back tomorrow. It will still be a pile.”',{secs:4.5})
   g.sound?.emit('stone',{at:on.at(3.95,.4,3.4)});return tell(mine?`That is brick number ${m.n}. Somebody writes your name on it in chalk, and spells it nearly right.`:`${m.name} puts a brick on the pile. That makes ${m.n}.`,{secs:5.5})
  }
  if(m.op==='candle'){on.float?.(m.n,m.x,true);g.sound?.emit('plop',{at:on.at(m.x||0,.3,2),v:.35});if(mine)tell(m.n>=candles?'There is no more room on the water. You hold it for a while, instead.':next('candle',['It goes out a little way, and turns round, and has a look at you.','The loon gives it a hard stare, and lets it pass.','It finds the others by itself.']),{secs:4.6});return}
  if(m.op==='vote'){
   const by=m.ayes-m.noes,say=by?`The ${by>0?'ayes':'noes'} have it, ${max(m.ayes,m.noes)} to ${min(m.ayes,m.noes)}.`:`${word[m.ayes]||m.ayes} all. “In that case,” says the clerk, “the eel decides.” Nobody asks how.`
   if(m.again)return tell('You have voted already. You go on sitting there, in favour of yourself.',{secs:4.5})
   g.sound?.emit('knock',{at:on.at(0,1,-1.6),v:1.3});g.sound?.emit('knock',{at:on.at(0,1,-1.6),v:1.3,delay:.4});return g.places.say(say,mine?(abs(by)<2?'That was you.':'You were counted.'):m.name+' has sat down with the '+(m.v==='aye'?'ayes':'noes')+'.',{kind:motionOf(today()).text,now:true})
  }
  if(m.op==='tune'){setTimeout(()=>{g.sound?.play('applause',.7);tell(m.gold?'The last one comes back off the wall, and everybody in the room lets it. Then they clap. +5 crowns':'It comes back off the wall. “Flat,” says the bell-master, very happily.',{secs:5.5})},1500);return}
 }
 return {update,near,event,inside,sat,verb,ring,get on(){return on},close,forget(){been=new Set()},state:()=>on&&{id:on.id,folk:on.folk.all.filter(f=>f.group.visible).length}}
}
