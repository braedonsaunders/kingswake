import {crowns} from '../shared/purse.js'
import './archery.css'
import * as T from 'three'
import {butts,stand,marks,markById,file,along,far,push,most,rivals,rank,calls} from '../shared/archery.js'
import {windAt} from '../shared/navy.js'
const {sin,cos,PI,abs,min,max,round,hypot,atan2,exp}=Math
const dyes={osgood:0xe0a83c,pim:0x5fc07a,peverell:0xf4efe0},mine=0xe2452c,others=0x4ba3e0
const smooth=(x,a,b)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const plain=s=>String(s).replace(/[<&]/g,'')

// Shaft and feathers are separate, so that everybody can have their own colour.
function quills(scene,n){
 const wood=new T.MeshStandardMaterial({name:'Shaft',color:0xd8b67c,roughness:.7}),feather=new T.MeshStandardMaterial({name:'Fletching',side:T.DoubleSide,roughness:.9,emissive:0x222222})
 const rod=new T.CylinderGeometry(.0085,.0085,.84,7),tip=new T.ConeGeometry(.02,.075,7);rod.translate(0,-.42,0);tip.translate(0,.02,0)
 const join=(...g)=>{const p=[],q=[],ix=[];let o=0;for(const k of g){p.push(...k.attributes.position.array);q.push(...k.attributes.normal.array);const id=k.index?.array||[...Array(k.attributes.position.count).keys()];ix.push(...[...id].map(i=>i+o));o+=k.attributes.position.count;k.dispose()}const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(p,3));r.setAttribute('normal',new T.Float32BufferAttribute(q,3));r.setIndex(ix);return r}
 const fin=k=>{const g=new T.BufferGeometry(),a=k*PI*2/3,x=sin(a),z=cos(a),P=(r,y)=>[r*x,y,r*z];g.setAttribute('position',new T.Float32BufferAttribute([...P(.008,-.56),...P(.05,-.68),...P(.054,-.8),...P(.008,-.82)],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g}
 const sticks=new T.InstancedMesh(join(rod,tip),wood,n),fins=new T.InstancedMesh(join(fin(0),fin(1),fin(2)),feather,n)
 // What the eye keeps of something that has just gone past.
 const streak=new T.InstancedMesh(new T.CylinderGeometry(.013,.002,1,6,1,true),new T.MeshBasicMaterial({name:'Streak',transparent:true,opacity:.3,depthWrite:false,blending:T.AdditiveBlending,color:0xfff1cf}),12);streak.geometry.translate(0,-.5,0)
 for(const m of [sticks,fins,streak]){m.frustumCulled=false;m.count=0;m.visible=false;m.name='Arrows';scene.add(m)}
 sticks.castShadow=true
 return {sticks,fins,streak}
}
// Rings that open on the water, and what was thrown up.
function splashes(scene){
 const ring=new T.InstancedMesh(new T.RingGeometry(.82,1,40),new T.MeshBasicMaterial({name:'Ripple',transparent:true,opacity:.5,depthWrite:false,color:0xdff1f2}),24),drop=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({name:'Drops',color:0xe9f6f7,transparent:true,opacity:.85}),160)
 ring.geometry.rotateX(-PI/2);const c=new T.Color(1,1,1);for(const m of [ring,drop]){m.frustumCulled=false;m.count=0;m.visible=false;scene.add(m);for(let i=0;i<m.instanceMatrix.count;i++)m.setColorAt(i,c)}
 const list=[],bits=[],o=new T.Object3D()
 return {at(p,colour,n=14,up=3.4){if(!colour)list.push({p,t:0});for(let i=0;i<n;i++){const a=Math.random()*6.28,r=Math.random();bits.push({p:p.clone(),v:new T.Vector3(sin(a)*r*1.1,up*(.5+Math.random()*.6),cos(a)*r*1.1),t:0,s:.018+.026*Math.random(),c:colour})}if(bits.length>160)bits.splice(0,bits.length-160)},
  update(dt){
   let n=0;for(let i=list.length-1;i>=0;i--)if((list[i].t+=dt)>1.7)list.splice(i,1)
   for(const q of list)for(const k of [0,.28]){const t=q.t-k;if(t<0||n>=24)continue;o.position.set(q.p.x,.07,q.p.z);o.rotation.set(0,0,0);o.scale.setScalar(.12+1.15*t);o.updateMatrix();ring.setMatrixAt(n,o.matrix);ring.setColorAt(n++,c.setScalar(max(0,1-t/1.4)*.9))}
   ring.count=n;ring.visible=n>0
   if(n){ring.instanceMatrix.clearUpdateRanges();ring.instanceMatrix.addUpdateRange(0,n*16);ring.instanceMatrix.needsUpdate=true;if(ring.instanceColor){ring.instanceColor.clearUpdateRanges();ring.instanceColor.addUpdateRange(0,n*3);ring.instanceColor.needsUpdate=true}}
   n=0;for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=dt;b.v.y-=9.8*dt;b.p.addScaledVector(b.v,dt);if(b.t>1.1||b.p.y<0){bits.splice(i,1);continue}o.position.copy(b.p);o.scale.setScalar(b.s*(1-b.t*.6));o.updateMatrix();drop.setMatrixAt(n,o.matrix);drop.setColorAt(n++,c.setHex(b.c||0xffffff))}
   drop.count=n;drop.visible=n>0
   if(n){drop.instanceMatrix.clearUpdateRanges();drop.instanceMatrix.addUpdateRange(0,n*16);drop.instanceMatrix.needsUpdate=true;if(drop.instanceColor){drop.instanceColor.clearUpdateRanges();drop.instanceColor.addUpdateRange(0,n*3);drop.instanceColor.needsUpdate=true}}
  }}
}

export function makeArchery(scene,g){
 const q=quills(scene,90),spray=splashes(scene),fly=[],stuck=[],pops=[],o=new T.Object3D(),up=new T.Vector3(0,1,0),v=new T.Vector3(),w=new T.Vector3(),quat=new T.Quaternion(),col=new T.Color(),m4=new T.Matrix4()
 const el=document.createElement('div');el.id='butts';el.innerHTML='<small></small><b></b><p></p><u><i></i></u><div></div>';document.body.append(el)
 const slate=document.createElement('ol');slate.id='butts-slate';document.body.append(slate)
 const pop=document.createElement('div');pop.id='butts-pop';document.body.append(pop)
 const [title,name,line,clockbar,row]=el.children,bar=clockbar.firstChild
 let now=g.w?.time||0,s=null,plan=[],left=0,held=0,last=[0,0],near=false,sig='',glad=0,called=-1,greeted=false,over=0
 const world=p=>v.set(p.x+butts.x,p.y,p.z+butts.z),me=()=>g.p?.id
 // Dibble calls it, and the other two cannot help themselves.
 const said={},spots={Dibble:{x:-11.6,z:-9.9},Osgood:rivals[0],Pim:rivals[1]}
 function shout(who,k,o={}){
  const list=calls[who]?.[k],p=spots[who];if(!list||!near)return
  if(now-(said[who]||-99)<(o.gap??0))return
  const i=said[who+k]=((said[who+k]??Math.floor(Math.random()*list.length))+1)%list.length
  said[who]=now;g.sound?.say?.(list[i][0],{voice:who,at:new T.Vector3(p.x+butts.x,stand.y+1.6,p.z+butts.z),rank:o.rank||2,wait:o.wait??3,v:o.v||1.1})
 }
 const colour=id=>dyes[id]??(id===me()?mine:others)
 const at=(k,p,vol=1,r=160)=>g.sound?.emit?.(k,{v:vol,at:{x:p.x+butts.x,y:p.y,z:p.z+butts.z},r,delay:hypot(p.x,p.z+13)/340})
 function loose(h,own){
  fly.push({...h,age:0,own,c:colour(h.who||h.id)});if(fly.length>24)fly.shift()
  if(!own)g.sound?.emit?.('bow-loose',{v:.8,at:{x:h.pos.x+butts.x,y:h.pos.y,z:h.pos.z+butts.z},r:60})
 }
 // Where a shaft stands, in the thing it is standing in.
 function land(h){
  const p={x:h.x,y:h.y,z:h.z},R=g.range,d=new T.Vector3(h.v.x+h.a[0]*h.t,h.v.y-9.81*h.t,h.v.z+h.a[1]*h.t).normalize()
  if(h.hit==='water'){at('ball-splash',p,.34,110);at('plop',p,.9,110);spray.at(world(p).clone())}
  else if(h.hit==='bell'){at('bell-ship',p,1.1,400);R&&(R.moving.get('bell').ring=now);spray.at(world(p).clone(),0xffd98a,16,2)}
  else if(h.hit==='iron'){at('metal',p,1,200);spray.at(world(p).clone(),0xffb35a,18,2.4)}
  else if(h.hit==='earth'){at('arrow-earth',p,1);stuck.push({m:pose(world(p),d),c:h.c})}
  else if(h.mark){
   at('arrow-wood',p,1.25);spray.at(world(p).clone(),h.hit==='straw'?0xe3bd66:0xcaa06a,9,1.6)
   const m=markById.get(h.mark),base=frame(m,h.part);if(base)stuck.push({m:base.clone().invert().multiply(pose(world(p).addScaledVector(d,.09),d)),mark:m,part:h.part,c:h.c})
   if(h.split&&R){R.moving.get('wand').split=now;at('split',p,1.3,300)}
  }
  if(stuck.length>64)stuck.splice(0,stuck.length-64)
  const score=h.score
  if(h.own){
   const nice=score>=10,what=h.split?'The wand':h.through?'Through the ring':score>=10?['Gold','Dead centre','There it is'][round(h.x*7+90)%3]:h.wrong?'Wrong mark':h.hit==='iron'?'Off the ring':score?'':h.hit==='water'?'':''
   show(p,score,what,nice)
   if(score>=8)g.sound?.play(score>=10?'success':'mark',.7)
  }
  const them=rivals.find(r=>r.id===h.who)
  if(h.own&&h.live){
   if(h.split)shout('Dibble','split',{rank:4,wait:5});else if(h.through)shout('Dibble','ring',{rank:3});else if(score>=10)shout('Dibble','ten',{gap:3});else if(!score&&h.hit==='water')shout('Dibble','wet',{gap:6})
  }else if(them&&(score>=10||!score))shout(them.name,score?'ten':'wet',{gap:16,wait:1})
  if(R&&score>=8){R.cheer(score>=10?1:.55);if(h.own||score>=10)g.sound?.emit?.(score>=20?'cheer':'applause',{v:score>=10?.75:.45,at:{x:butts.x,y:2,z:butts.z+4},r:80,delay:.25})}
  else if(h.own&&!score&&h.live)g.sound?.emit?.('aww',{v:.5,at:{x:butts.x,y:2,z:butts.z+4},r:80,delay:.3})
 }
 function pose(p,d){return m4.compose(p,quat.setFromUnitVectors(up,d),w.set(1,1,1)).clone()}
 const fm=new T.Matrix4(),fq=new T.Quaternion(),e=new T.Euler()
 function frame(m,part=0){
  if(m.many){const k=file(now)[part];if(!k)return null;return fm.compose(world(k),fq.setFromEuler(e.set(0,0,k.roll*k.face)),w.set(k.face,1,1))}
  const k=m.at(now);return fm.compose(world(k),fq.setFromEuler(e.set(0,0,k.roll)),w.set(1,1,1))
 }
 function show(p,score,what,nice){pops.push({p:world(p).clone(),t:0});const d=document.createElement('div');d.className=nice?'gold':score?'':'miss';d.innerHTML=(score?'<b>'+score+'</b>':'<b>·</b>')+(what?'<span>'+what+'</span>':'');pop.append(d);pops.at(-1).d=d}
 function event(m){
  if(m.op==='shot'){
   const own=m.id===me();loose(m,own);if(own&&m.live)left=m.left;return
  }
  if(m.op==='state'){
   const was=s;s={...m,mine:m.list.find(c=>c.id===me())}
   if(m.plan){plan=m.plan;left=marks[m.mark].n}
   if(m.phase==='gather'&&m.joined===me()){stuck.length=0;over=0;g.sound?.play('page',.8);greeted=true}
   if(m.phase==='mark'&&(was?.phase!=='mark'||was.mark!==m.mark)){called=now;if(s.mine||near)g.sound?.play('horn',.55);shout('Dibble',marks[m.mark].id,{rank:4,wait:6})}
   if(m.phase!==was?.phase&&(m.phase==='gather'||m.phase==='pull'))shout('Dibble',m.phase,{rank:3})
   if(!was&&m.phase==='mark')left=0
   return
  }
  if(m.op==='off'){s=null;plan=[];return}
  if(m.op==='end'){
   const r=m.prizes.find(p=>p.id===me());over=now;const list=m.list;s={phase:'over',mark:marks.length-1,list,mine:list.find(c=>c.id===me()),until:now+14,from:now};plan=[]
   shout('Dibble',r?.first?'first':'end',{rank:4,wait:6})
   if(near){g.sound?.play(r?.place===1?'cheer':'applause',1);g.range?.cheer(1.6)}
   if(!r)return
   const top=list.find(c=>c.id!==me()),place=['','First','Second','Third'][r.place]||'Not in the first three'
   if(r.first)g.places.say('The Gilt Arrow','Peverell takes it out of a pocket, looks at it once, and holds it out. “Good,” says Peverell.',{big:true,kind:'You have won the Long Shoot',note:r.total+' of '+most,time:9})
   else g.places.say(place,r.place===1?'Dibble writes it down twice, to be sure.':r.place===2?'Osgood says it was the wind. He is being kind.':r.place===3?'Pim is sorry. Pim is also holding your arrows.':'Osgood claps you on the back. “Next year,” he says, like somebody with a great deal of experience.',{kind:'The Long Shoot',note:r.total+' of '+most+(r.had&&r.total>r.had?'  ·  Your best yet':r.had?'  ·  Best '+r.had:'')+(r.gold?'  ·  +'+crowns(r.gold):''),time:7})
  }
 }
 // Called with the place itself, while it is up.
 function stage(o){
  const R=g.range;if(!R)return
  for(const r of rivals){
   const f=R.archers.get(r.id),a=f.o.actor??={id:r.id,move:'arrow',wind:0,swung:-9},n=plan.find(h=>h.who===r.id&&!h.done),m=marks[s?.mark]
   if(s?.phase==='mark'&&m){const k=m.many?file(now)[2]:m.at(now),e=n?far(m):0;a.wind=n&&now>n.when-1.35?1:0;Object.assign(a,{x:0,y:stand.y,z:0,aimX:0,aimY:stand.y+1.5+(n?(n.v.y/hypot(n.v.x,n.v.z)-.06)*e:0),aimZ:e||10});f.o.a=atan2(k.x-r.x,k.z-r.z)}
   else{a.wind=0;f.o.a=PI}
  }
  R.tally.draw(s&&s.phase!=='gather'?s.list:null,s?.mark,g.w.province?.butts?.best)
 }
 function update(dt,camera){
  now+=dt;const gap=(g.w?.time||0)-now;if(abs(gap)>1)now=g.w.time;else now+=gap*min(1,dt*2.5)
  api.now=now;api.wind=windAt(now).yaw
  const p=g.walker,d=p&&!p.swim?hypot(p.x-butts.x,p.z-butts.z-stand.z):1e9;near=d<27
  // Good light and a long look: the far marks come closer when the string is back.
  g.sight=near&&p.y>.9&&p.z<butts.z+4?22:0
  if(near&&g.sight&&g.aim&&g.p.tool==='bow'){
   held+=dt;const A=.0007+.0052*smooth(held,2.4,6.5),t=g.clock,x=A*(sin(t*1.7)+.6*sin(t*2.9+1)),y=A*.8*(sin(t*2.1+2)+.5*sin(t*3.7))
   p.yaw+=x-last[0];p.pitch+=y-last[1];last=[x,y]
  }else{held=0;last=[0,0]}
  for(const h of plan)if(!h.done&&now>=h.when){h.done=true;loose(h,false)}
  // One of theirs, if you came without.
  if(greeted&&g.p.gear?.bow&&g.mode==='play'){greeted=false;if(g.p.tool!=='bow')g.wield?.('bow')}
  // --- arrows
  let n=0,k=0;const put=(M,c)=>{if(n>=90)return;q.sticks.setMatrixAt(n,M);q.fins.setMatrixAt(n,M);q.fins.setColorAt(n++,col.setHex(c))}
  for(let i=fly.length-1;i>=0;i--){
   const h=fly[i];h.age+=dt
   if(h.age>=h.t){fly.splice(i,1);land(h);continue}
   const t=h.age,a=along(h.pos,h.v,h.a,t),from=h.own?exp(-t*9):0
   w.set(h.v.x+h.a[0]*t,h.v.y-9.81*t,h.v.z+h.a[1]*t).normalize();world(a);if(from>.01){const y=g.walker?.yaw||0;v.x+=.16*from*cos(y);v.z+=.16*from*sin(y);v.y-=.12*from}
   o.position.copy(v);o.quaternion.setFromUnitVectors(up,w);o.scale.set(1.5,1.15,1.5);o.updateMatrix();put(o.matrix,h.c)
   if(k<12){o.scale.set(1.6,min(6,t*41)*.8,1.6);o.position.addScaledVector(w,-.7);o.updateMatrix();q.streak.setMatrixAt(k++,o.matrix)}
  }
  if(d<900)for(const h of stuck){if(!h.mark){put(h.m,h.c);continue}const F=frame(h.mark,h.part);if(!F||h.mark.many&&!file(now)[h.part].out)continue;put(m4.multiplyMatrices(F,h.m),h.c)}
  for(const m of [q.sticks,q.fins]){m.count=n;m.visible=!!n;if(n){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,n*16);m.instanceMatrix.needsUpdate=true}}
  if(n&&q.fins.instanceColor){q.fins.instanceColor.clearUpdateRanges();q.fins.instanceColor.addUpdateRange(0,n*3);q.fins.instanceColor.needsUpdate=true}
  q.streak.count=k;q.streak.visible=!!k;if(k){q.streak.instanceMatrix.clearUpdateRanges();q.streak.instanceMatrix.addUpdateRange(0,k*16);q.streak.instanceMatrix.needsUpdate=true}
  spray.update(dt)
  for(let i=pops.length-1;i>=0;i--){const a=pops[i];a.t+=dt;if(a.t>1.9){a.d.remove();pops.splice(i,1);continue}v.copy(a.p);v.y+=.5;v.project(camera);a.d.hidden=v.z>1;a.d.style.left=(v.x+1)*50+'%';a.d.style.top=(1-v.y)*50-a.t*2.2+'%';a.d.style.opacity=1-smooth(a.t,1.2,1.9)}
  // --- the card
  const R=g.range,on=!!(s&&g.mode==='play'&&d<60&&(s.phase!=='over'||now<s.until));if(s?.phase==='over'&&now>s.until)s=null
  el.classList.toggle('on',on);slate.classList.toggle('on',on&&s.phase!=='gather')
  if(R){const m=on&&s.phase==='mark'&&marks[s.mark];R.spot.visible=!!m&&now<s.until;if(m){const k=m.many?file(now)[2]:m.at(now),y=m.id==='pike'?m.y+m.rope+1.3:k.y+(m.r||.4)+1;R.spot.position.set(k.x,y,m.z);R.spot.material.uniforms.power.value=(.55+.3*sin(now*5))*(now<s.from+3?1.5:.75)}}
  if(!on)return
  const m=marks[max(0,s.mark)],wait=now<s.from,mineLeft=s.mine&&s.phase==='mark'?left:0
  const turn=windAt(now).yaw-(p?.yaw||0),blow=hypot(...push(now)),bars=blow<.42?1:blow<.72?2:3
  const total=s.phase==='gather'?9:s.phase==='mark'?s.until-s.from:1;bar.style.transform='scaleX('+(s.phase==='mark'?wait?1:max(0,(s.until-now)/total):s.phase==='gather'?max(0,min(1,(s.until-now)/total)):0)+')';el.classList.toggle('late',s.phase==='mark'&&!wait&&s.until-now<6)
  row.style.setProperty('--w',round(turn*180/PI)+'deg')
  const text=[s.phase,s.mark,wait,mineLeft,bars,s.list.map(c=>c.id+c.total+c.scores.map(x=>x.join('.')).join('/')).join()].join('|');if(text===sig)return;sig=text
  title.textContent=s.phase==='gather'?'The Long Shoot':s.phase==='over'?'The Long Shoot':'Mark '+(s.mark+1)+' of '+marks.length
  name.textContent=s.phase==='gather'?'Take your place':s.phase==='over'?'That is the lot':m.name
  line.textContent=s.phase==='gather'?'Anywhere along the red line. Anybody else for the slate?':s.phase==='over'?'':wait?m.say:s.phase==='pull'?'Arrows, please':far(m)+' paces'
  row.innerHTML=(s.mine&&s.phase==='mark'?Array.from({length:m.n},(_,i)=>'<em class="'+(i<mineLeft?'':'gone')+'"></em>').join(''):'')+'<span class="wind w'+bars+'"><i></i></span>'
  slate.innerHTML=rank(s.list).map(c=>`<li class="${c.id===me()?'me':''}"><i style="background:#${colour(c.id).toString(16).padStart(6,'0')}"></i><span>${plain(c.name)}</span><small>${(c.scores[s.mark]||[]).join('  ')}</small><b>${c.total}</b></li>`).join('')
 }
 const api={now,wind:0,event,update,stage,state:()=>({phase:s?.phase,mark:s?.mark,left,near,now,until:s?.until,from:s?.from,list:s?.list.map(c=>[c.name,c.total,c.scores]),flying:fly.length,stuck:stuck.length,push:push(now)}),busy:()=>!!(s?.mine&&s.phase!=='over')}
 return api
}
