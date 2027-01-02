import {newGround} from './newGround.js'
import {crowns} from '../shared/purse.js'
import * as T from 'three'
import {Mason,tau} from './portsMason.js'
import {boulder,log,rowboat,grey} from './backwoods.js'
import {single,has} from './props.js'
import {makeFolk} from './folk.js'
import {glowball} from './beacons.js'
import {treasureHeap} from './treasureHeap.js'
import {drawTreasure} from './treasureMap.js'
import {charts,hoards,hoardIds} from '../shared/treasure.js'
import {chartSite,sites,visited} from '../shared/sites.js'
import {hash} from './timbers.js'
const {sin,cos,PI,abs,hypot,min,max}=Math
const races=Object.entries(charts).filter(([,h])=>h.rival)

// Whatever is out there that nobody built: things on the water, the marks over
// buried things, and one small light that follows whoever caught it.
export function makeDrift(scene,chart,g,palette){
 const afloat=new Map(),spots=new Map(),shows=[]
 g.drawTreasure=(c,m)=>drawTreasure(c,m.id,chart,m.done,m.open,m.slips,m.wing)
 const built=(draw)=>{const b=new Mason();draw(b);return b.finish(palette)}
 const clear=root=>{root.traverse(m=>{if(m.isGoods||m.userData.shared)return;m.geometry?.dispose();if(m.userData.own)m.material.dispose()});root.removeFromParent()}
 function launch(o){
  const root=new T.Group();root.position.set(o.x,0,o.z);root.rotation.y=o.a||0;scene.add(root)
  const e={o,root,life:0,folk:null,glow:null}
  if(o.k==='bottle'){
   root.add(built(b=>{const m=b.at(.55,-.02,0,.2,-1.05);m.round('pane',0x9fe0b4,0,0,0,.2,.78,.2,18);m.round('pane',0x9fe0b4,0,.78,0,.2,.2,.07,18);m.round('pane',0x9fe0b4,0,.96,0,.07,.34,.066,14);m.round('oak',0xb98a58,0,1.27,0,.06,.13,.066,12);m.round('lime',0xf6e8c2,0,.1,0,.085,.62,.085,12);m.round('canvas',0xb32a1f,0,.36,0,.092,.05,.092,12)}))
   // A red rag on a stick, so that somebody would see it. Somebody has.
   root.add(built(b=>{b.tube('oak',0x6b4d33,[[-.35,.25,0],[-.55,1.75,.05]],.022,7);b.box('canvas',0xb32a1f,-.2,1.28,.07,.66,.4,.025);b.box('oak',0x8a6a48,-.1,-.12,0,1.5,.12,.5)}))
   e.glint=glowball(0xfff0c8,1.5);e.glint.position.set(.35,.7,0);e.glint.userData.own=true;root.add(e.glint)
  }
  if(o.k==='crate'){for(const [k,x,y,z,a,r] of [['crate',0,-.34,0,.3,.12],['barrel',2.5,-.62,.7,1.2,1.4],['crate',-2,-.4,1.5,1.4,-.2],['barrel',-1.4,-.5,-1.7,.3,.2]]){const m=has(k)&&single(k);if(!m)continue;m.position.set(x,y,z);m.rotation.set(0,a,r);m.scale.setScalar(1.9);m.traverse(q=>{q.userData.shared=true;q.castShadow=true});root.add(m)}
   root.add(built(b=>{for(let i=0;i<7;i++){const a=i*2.4,r=1.6+1.7*hash(i,1);b.at(r*sin(a),-.02,r*cos(a),i*1.9).box('oak',grey[i%3],0,0,0,.24,.07,1.2+1.5*hash(i,2))}b.box('canvas',0xcdbfa0,.7,.62,.1,1.5,.03,1.1)}))
   e.glint=glowball(0xfff0c8,1.6);e.glint.position.set(0,.9,0);e.glint.userData.own=true;root.add(e.glint)}
  if(o.k==='lantern'){
   const paper=new T.Mesh(new T.BoxGeometry(.52,.6,.52),new T.MeshBasicMaterial({color:new T.Color(3.4,1.9,.8)}));paper.position.y=.42;paper.material.userData={};paper.userData.own=true
   root.add(paper,built(b=>{b.box('oak',0xb08a5c,0,.02,0,1.1,.07,1.1);for(const f of [-1,1])for(const k of [-1,1])b.box('oak',0x6b4d33,f*.27,.08,k*.27,.035,.68,.035);b.box('oak',0x6b4d33,0,.74,0,.6,.04,.6)}))
   e.glow=glowball(0xffb055,2.6);e.glow.position.y=.5;e.glow.userData.own=true;root.add(e.glow)
  }
  if(o.k==='stray'||o.k==='rival'){
   const kit={root,site:{id:'adrift',yaw:o.a||0},palette,toWorld:(x,z)=>({x:o.x+cos(o.a||0)*x+sin(o.a||0)*z,z:o.z-sin(o.a||0)*x+cos(o.a||0)*z}),part(draw,x=0,y=0,z=0,a=0){const m=new Mason();draw(m);const q=m.finish(palette);q.position.set(x,y,z);q.rotation.y=a;root.add(q);return q}},n=Math.floor(o.x+o.z)&3
   if(o.k==='rival'){
    rowboat(kit,0,0,0,{paint:0x812f27,trim:0xffcc71})
    e.folk=makeFolk(kit,[-1,1].map(f=>({id:'oar'+f,x:0,z:f*1.1,y:.29,a:f<0?PI:0,as:'docker',dye:f<0?0x773926:0x37485c,pose:'sit',far:270})))
   }else{
   const boat=rowboat(kit,0,0,0,{paint:[0x2f6d5e,0x8f3a2b,0x2f5661,0xc79a3f][n],trim:0xe9dcc0,oars:false,y:.62});boat.rotation.z=PI-.1
   e.folk=makeFolk(kit,[{id:'one',x:0,z:.3,y:.56,a:PI/2,as:['docker','merchant','goodwife','clerk'][n],dye:[0x7b2f25,0x3f5a6b,0x4d6b3a,0x6b4a7a][n],pose:'sit',far:420}]);e.wave=e.folk.all[0]
   }
  }
  afloat.set(o.id,e)
 }
 // Tarred boards, brass rivets, iron corner straps and a domed lid.
 function coffer(open){
  const root=built(b=>{
   const wood=0x754626,iron=0x373c36,brass=0xd0a15a
   b.box('oak',wood,0,-.15,0,1.03,.335,.66)
   for(const f of [-1,1]){
    for(let j=0;j<4;j++){
     b.box('oak',j%2?wood:0x895a32,0,.175+.086*j,.30*f,1.04,.083,.07)
     b.box('oak',wood,.48*f,.175+.086*j,0,.08,.083,.55)
    }
    for(const z of [-.339,.339]){
     b.box('plain',iron,f*.39,.045,z,.083,.47,.029)
     for(const y of [.12,.43])b.box('brass',brass,f*.39,y,z*1.06,.034,.034,.02)
    }
    b.tube('plain',iron,[[f*.53,.37,-.12],[f*.59,.29,-.1],[f*.59,.29,.1],[f*.53,.37,.12]],.021,7)
   }
   b.box('brass',brass,0,.33,.35,.15,.15,.04)
   b.box('plain',iron,0,.363,.374,.037,.075,.012)
   b.box('oak',0x3c2619,0,.175,0,.88,.135,.53)
   if(open)for(const f of [-1,1]){
    b.box('oak',0x342116,.438*f,.427,0,.013,.061,.53)
    b.box('oak',0x342116,0,.427,.264*f,.88,.061,.013)
   }
  })
  const top=built(lid=>{
   const wood=0x754626,iron=0x373c36
   for(let i=0;i<9;i++){
    const z=(i+.5)*.07,y=.009+.076*Math.sin(i*Math.PI/8)
    lid.box('oak',i%2?wood:0x84532b,0,y,z,1.06,.085,.078)
    for(const x of [-.39,.39])lid.box('plain',iron,x,y+.084,z,.085,.022,.075)
   }
   for(const x of [-.49,.49])lid.box('oak',wood,x,.009,.31,.06,.085,.49)
   for(const x of [-.39,.39]){
    lid.box('plain',iron,x,0,.642,.085,.107,.024)
    for(let j=1;j<=7;j+=3)lid.box('brass',0xd0a15a,x,.114+.076*Math.sin(j*Math.PI/8),(j+.5)*.07,.038,.012,.039)
   }
  })
  top.position.set(0,.515,-.31)
  if(open)top.rotation.x=-1.95
  root.add(top)
  if(open)root.add(treasureHeap())
  return root
 }
 // Three stones and two sticks. It is easy to walk past.
 function mark(id){
  const h=hoards[id],y=chart.height(h.x,h.z),dug=!!g.w.province?.sites?.found?.['hoard.'+id]
  if(h.bed!=null||h.cache){
   const root=coffer(dug)
   root.position.set(h.x,y-.07,h.z);root.rotation.y=hash(h.x,h.z)*6;scene.add(root)
   spots.set(id,{root,dug});return
  }
  const root=built(b=>{
   if(h.grave){
    b.box('oak',0x58402c,0,-.19,0,.092,.96,.08)
    b.box('oak',0x988365,0,.46,0,.88,.28,.06)
    for(let i=0;i<3;i++)for(const side of [-1,1])b.box('plain',0x322619,0,.51+i*.068,.032*side,.6-.08*i,.014,.003)
    return
   }
   if(h.find==='shortsword'){
    b.round('brass',0xf6c166,0,.02,0,.18,.064,.17,18)
    for(let i=0;i<12;i++)b.at(0,0,0,i*tau/12).box('brass',0xf2ae41,0,.06,.22,.022,.02,.105)
   }
   if(dug){for(let i=0;i<16;i++){const a=i*tau/16;boulder(b,.95*sin(a),.03,.95*cos(a),.4+.2*hash(i,1),.24,.34,{seed:i,fine:1,moss:0,a:i,tint:0x7a6248})}return}
   for(let i=0;i<7;i++){const a=i*tau/7;boulder(b,1.15*sin(a),.07,1.15*cos(a),.34+.14*hash(i,2),.24,.3,{seed:i,fine:1,moss:.5,a:i})}
   log(b,[-.62,.03,-.55],[.62,.06,.55],.045,{tint:grey[1],sides:7});log(b,[.6,.1,-.58],[-.6,.05,.58],.045,{tint:grey[2],sides:7})
  })
  root.position.set(h.x,y,h.z);root.rotation.y=hash(h.x,h.z)*6;scene.add(root)
  spots.set(id,{root,dug})
 }
 function event(m){
  if(m.type==='adrift'){
   const s=g.p.ship,d=Math.atan2(sin(Math.atan2(m.x-s.x,s.z-m.z)-s.yaw),cos(Math.atan2(m.x-s.x,s.z-m.z)-s.yaw))
   g.note?.((m.k==='stray'?'Somebody is out there':m.k==='lantern'?'A light on the water':'Something in the water')+'  ·  '+(abs(d)<.16?'dead ahead':(d>0?'starboard':'port')+' bow'))
  }
  if(m.type==='fished'){
   g.places.say(m.title,m.text,{kind:'Out on the water',note:m.note,time:m.k==='bottle'?10:8});g.sound?.play({bottle:'page',crate:'haul',lantern:'lantern',stray:'cheer'}[m.k],.8)
  }
  if(m.type==='map'){g.places.say(hoards[m.id].name,m.joined?hoards[m.id].joined:m.shared?'A member of your clan has unfolded a chart. A copy is in your Lake Book.':'A new leaf for your Lake Book. '+hoards[m.id].text,{kind:'A treasure map',note:'J · Treasure maps',time:8});g.sound?.play('page',.9)}
  if(m.type==='hoard'){
   const eye=g.walker||g.p.ship
   if(!eye||hypot(eye.x-m.x,eye.z-m.z)>150)return
   if(hoards[m.id].cache||hoards[m.id].bed!=null){
    const old=spots.get(m.id)
    if(old){clear(old.root);spots.delete(m.id)}
    const root=coffer(true)
    root.position.set(m.x,chart.height(m.x,m.z)-.07,m.z);root.rotation.y=hash(m.x,m.z)*6;scene.add(root)
    spots.set(m.id,{root,dug:true})
    if(m.by===g.p.id){
     g.sound?.play('treasure',1)
     g.places.say(hoards[m.id].name,'The oilcloth has held. The last knot comes away in your hand.',{big:true,kind:'Chest opened',note:m.cargo?'Shared among those present':'+'+crowns(m.gold+14),time:8})
    }
    return
   }
   const root=new T.Group();root.position.set(m.x,chart.height(m.x,m.z)-.12,m.z);root.rotation.y=g.walker?Math.atan2(g.walker.x-m.x,g.walker.z-m.z):0;scene.add(root)
   if(has('chest')){const c=single('chest',{close:true});c.children[0]?.scale.setScalar(1);c.traverse(q=>{q.userData.shared=true;q.castShadow=true});root.add(c)}
   const heap=treasureHeap()
   heap.position.y=.18
   if(!root.children.length)root.add(new T.Group())
   root.children[0].add(heap)
   root.scale.setScalar(1.3);const glow=glowball(0xffd070,2.1);glow.position.y=.95;glow.userData.own=true;root.add(glow);shows.push({root,glow,t:0})
   if(g.walker&&hypot(g.walker.x-m.x,g.walker.z-m.z)<60)g.sound?.play('treasure',1)
   if(m.by===g.p.id)g.places.say(hoards[m.id].name,'It is all still here. Somebody pushed the lid down with both hands and walked away, meaning to come back.',{big:true,kind:'Dug up',note:m.cargo?'Shared among those present':'+'+crowns(m.gold+14),time:8})
   const old=spots.get(m.id);if(old){clear(old.root);spots.delete(m.id)}
  }
 }
 const wisp=glowball(0x7fdcff,1.5);wisp.visible=false;scene.add(wisp);const way=new T.Vector3();let lit=0
 let swept=0
 const came=newGround((chart.source||chart).country)
 function update(dt,camera){
  const under=came()
  if(under){
   for(const [id,{root}] of spots){
    const {x,z}=root.position,h=hoards[id]
    if(under(x,z,0))root.position.y=chart.height(x,z)-(h.cache||h.bed!=null ? .07 : 0)
   }
   for(const {root} of shows){
    const {x,z}=root.position
    if(under(x,z,0))root.position.y=chart.height(x,z)-.12
   }
  }
  const eye=camera.position,t=g.clock,list=g.w.province?.drift||[],ids=new Set()
  for(const [name,h] of races){
   const id='rival.'+name,deadline=g.w.province?.sites?.state?.['race.'+name]
   if(!deadline||hypot(eye.x-h.x,eye.z-h.z)>300)continue
   const a=name==='nail'?-.43:PI/2,d=(name==='nail'?18:14)+min(38,max(0,deadline-g.w.time))
   const x=h.x+sin(a)*d,z=h.z+cos(a)*d
   ids.add(id)
   if(!afloat.has(id))launch({id,k:'rival',x,z,a})
   const e=afloat.get(id)
   e.root.position.x=e.o.x=x;e.root.position.z=e.o.z=z
  }
  for(const o of list){ids.add(o.id);if(!afloat.has(o.id)&&hypot(o.x-eye.x,o.z-eye.z)<1100)launch(o)}
  for(const [id,e] of afloat){
   if(!ids.has(id)){e.folk?.dispose();clear(e.root);afloat.delete(id);continue}
   const k=e.o.x,big=e.o.k==='stray'||e.o.k==='rival';e.root.position.y=(g.seaWave?.(k,e.o.z,t)||0)+(big?-.05:.02);e.root.rotation.z=(big?.05:.14)*sin(t*1.05+k);e.root.rotation.x=(big?.04:.12)*cos(t*.83+k)
   if(e.glint)e.glint.material.uniforms.power.value=.75*max(0,sin(t*1.9+k))**12
   if(e.glow)e.glow.material.uniforms.power.value=.8+.12*sin(t*8+k)
   if(e.folk){e.folk.update({t,g,camera,night:1-(g.day??1)});const b=e.wave?.b;if(b){b.armR.rotation.set(2.75,0,-.35+.35*sin(t*6));b.elbR.rotation.x=.25;b.armL.rotation.set(2.6,0,.35-.3*sin(t*6+1))}}
  }
  if(t>swept){
   swept=t+1.5
   for(const id of hoardIds){const h=hoards[id],near=hypot(h.x-eye.x,h.z-eye.z)<150,s=spots.get(id);if(near&&(!s||s.dug!==!!g.w.province?.sites?.found?.['hoard.'+id])){if(s)clear(s.root);mark(id)}else if(!near&&s){clear(s.root);spots.delete(id)}}
  }
  for(let i=shows.length;i--;){
   const s=shows[i];s.t+=dt;const k=min(1,s.t/1.1),e=1-(1-k)**3;s.root.children[0].position.y=-.75+.8*e+.09*sin(k*PI);s.root.children[0].rotation.x=-.18*sin(k*PI);s.glow.material.uniforms.power.value=max(0,max(0,k-.45)*.5*(1-max(0,(s.t-9)/6)));if(s.t>60){clear(s.root);shows.splice(i,1)}
  }
  // The light in the jar lets itself out after dark.
  const q=g.walker,on=q&&g.p.keeps?.includes('wisp')&&(g.day??1)<.35&&!g.swimmer?.active&&g.scope.k<.2;lit=T.MathUtils.damp(lit,on?1:0,2,dt);wisp.visible=lit>.02
  if(q&&lit>.001){const a=q.yaw+.5*sin(t*.37),d=3.6+.9*sin(t*.53),x=q.x+sin(a)*d,z=q.z-cos(a)*d,y=max(q.y,chart.height(x,z))+1.55+.3*sin(t*1.3);if(way.distanceTo(eye)>14||lit<.05)way.set(x,y,z);way.x=T.MathUtils.damp(way.x,x,1.7,dt);way.y=T.MathUtils.damp(way.y,y,1.7,dt);way.z=T.MathUtils.damp(way.z,z,1.7,dt);wisp.position.copy(way);wisp.material.uniforms.power.value=lit*(.6+.16*sin(t*4.1))}
 }
 // The pebble leans towards the nearest thing its owner has never seen.
 let lean=null,asked=0
 function pull(q){
  if(!g.p.keeps?.includes('lodestone'))return null
  if(g.clock>asked){asked=g.clock+3;lean=null;let d=1e9;for(const s of sites){if(s.secret||visited(g.p,s))continue;const at=chartSite(s,g.w),r=hypot(at.x-q.x,at.z-q.z);if(r<d){d=r;lean=at}}}
  return lean
 }
 // What the one lamp of the province should be doing on our account.
 const lamp={at:new T.Vector3(),colour:0,power:0,reach:0}
 function shine(){
  const s=shows.at(-1)
  if(s&&s.t<16){lamp.at.copy(s.root.position).setY(s.root.position.y+1.7);const w=g.walker;if(w){lamp.at.x+=(w.x-lamp.at.x)*.4;lamp.at.z+=(w.z-lamp.at.z)*.4}lamp.colour=0xffc860;lamp.power=7*min(1,s.t)*min(1,(16-s.t)/5);lamp.reach=12;return lamp}
  if(lit<.02)return null
  lamp.at.copy(way);lamp.colour=0x7fdcff;lamp.power=11*lit;lamp.reach=15
  return lamp
 }
 return {update,event,pull,shine}
}
