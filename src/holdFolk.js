import {townPlaces} from '../shared/townRoom.js'
import {companies,factions} from '../shared/factions.js'
import {stencil,hex,warningSign} from './bandColours.js'
import {makeSkiff} from './boats.js'
import {frozenFields} from '../shared/season.js'
import {iceState} from '../shared/ice.js'
import {workerKey,absent,reactionAt} from '../shared/citizens.js'
import {makeLivestock} from './livestock.js'
// The people of a town of one's own, on the ground and in their boats, and
// everything there that is not a building: what is in store, what is growing,
// the smoke, and the board with the name on it.
import * as T from 'three'
import {DAY,buildsOf,reach,whereIs,looks,grades,partOf,holdAt,jobs,helper,lengthOf} from '../shared/holds.js'
import {voiceNumber,holdVoice} from '../shared/holdTalk.js'
import {roleOf,spotsOf,works,logsOf,logRing} from '../shared/works.js'
import {seatsFrom} from './seats.js'
import {homes} from '../shared/homes.js'
import {panelHearths,fireFurniture} from '../shared/cookFire.js'
import {distance,seeded,inside,structureCollision} from '../shared/rules.js'
import {enlist} from '../shared/traffic.js'
import {vesselOf} from '../shared/barges.js'
import {nearbyGround} from '../shared/lakeside.js'
import {outfit} from './wardrobe.js'
import {women,strideOf} from './throng.js'
import {stock,piece} from './props.js'
import {blaze,burning} from './flames.js'
import {wearIn,overgrow} from './trodden.js'
import {trunk,holdPalette,holdTime,Mason} from './holdWorks.js'
import {yawl,dispose} from './boatwright.js'
import {yard} from './shipwright.js'
import {makeIndoors} from './holdIndoors.js'
import {makeCallers} from './callers.js'
import {roadFighter} from './road.js'
import {makeRaids,trophies} from './raids.js'
import {looksLike,scoutNote} from '../shared/raids.js'
import {boatAt,seats} from '../shared/getaway.js'
import {small,voiceOf} from '../shared/kids.js'
import {greet} from '../shared/strangers.js'
import {garland,bunting,throne,paints} from './holdDress.js'
const {sin,cos,atan2,hypot,min,max,floor,ceil,round,abs,PI,exp}=Math
const wrap=a=>atan2(sin(a),cos(a)),tau=PI*2
const flues={cabin:[-1.75,4.95,-.55,.24],tavern:[-3.05,6.85,-.9,.34],cottage:[1.55,5.93,-.9,.28]}
const dyes=[[0x9e3b2b,0xd9b45a],[0x2d5876,0xe6dcc0],[0x3f6b4a,0xd9b45a],[0x7a5030,0xc9d2cf]]

// A board with a name cut into it, on two posts.
function board(name,under,paint,warning=false){
 const c=document.createElement('canvas');c.width=1024;c.height=300;const g=c.getContext('2d'),r=seeded(name.length*97+3)
 const tones=paint?[.96,1.05,.9].map(k=>'#'+new T.Color(paint).multiplyScalar(k).getHexString()):['#8a6b4a','#93734f','#836445'];for(let i=0;i<3;i++){g.fillStyle=tones[i];g.fillRect(0,i*100,1024,100);g.fillStyle='rgba(30,18,8,.55)';g.fillRect(0,i*100-2,1024,4)}
 for(let i=0;i<260;i++){g.strokeStyle=r()<.6?'rgba(40,24,10,.16)':'rgba(235,205,160,.12)';g.lineWidth=1+r()*2;const y=r()*300,x=r()*700;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+110,y+5*(r()-.5),x+220,y+8*(r()-.5),x+330,y+4*(r()-.5));g.stroke()}
 g.textAlign='center';g.textBaseline='middle';let s=118;do g.font=`600 ${s}px Cinzel, Georgia, serif`;while(g.measureText(name.toUpperCase()).width>930&&(s-=5)>40)
 const cut=(t,y)=>{g.fillStyle=paint?'rgba(20,10,4,.6)':'rgba(255,226,178,.5)';g.fillText(t,513,y+4);g.fillStyle=paint?'#f6e6bd':'#22140a';g.fillText(t,512,y)}
 cut(name.toUpperCase(),128)
 if(warning){g.fillStyle='#341e13';g.fillRect(0,201,1024,91);paint=true}
 g.font='bold 48px Cinzel, Georgia, serif';const line=under.toUpperCase().split('').join('\u200a')
 g.save();g.translate(512,0);g.scale(min(1,936/g.measureText(line).width),1);g.translate(-512,0);cut(line,236);g.restore()
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}

// What people wear who would rather not be seen.
// Grubb stands up in the bow, where he can be seen to mean well. The rest row.
// High enough on the thwarts to be seen over her side, and hit.
const HIGH=.52
const crewOf=n=>Array.from({length:n},(_,i)=>i?{as:['docker','rover','sailor'][i%3],raid:i,seat:i,x:(seats.raid[i]||[.3])[0],z:(seats.raid[i]||[0,1.9])[1],a:0,clip:'sit'}:{as:'brute',raid:2,seat:0,boss:1,x:0,z:-2.35,a:0,up:.24,clip:'wave'})
const gang=id=>id==='t1'?{top:0x20242b,bottom:0x2a2622,second:0xd8d2c4,hair:null,skin:1}:{top:0x2b2a30,bottom:0x1f2228,second:0xd8d2c4,hair:null,skin:0}
export function makeHolds(scene,chart,g,throng,quality='balanced'){
 const live=new Map(),lamp=new T.PointLight(0xffa552,0,15),out={},far=quality==='low'?130:210
 lamp.name='Hold lamp';scene.add(lamp)
 g.hearths??={}
 let trunkGeo=null
 const indoors=makeIndoors(),callers=g.callers=makeCallers(scene,chart,g),raids=g.raids=makeRaids(g)
 const ground=(b,x,z)=>{const c=[1,0,-1,0][b.r&3],s=[0,1,0,-1][b.r&3],X=b.x+c*x+s*z,Z=b.z-s*x+c*z;return [X,max(chart.height(X,Z),-.4),Z]}
 function clear(o){if(!o)return;o.removeFromParent();o.traverse(m=>{if(m.release&&m.name==='Goods'&&!m.isGoods)m.release();if(m.userData.own){m.geometry?.dispose();m.userData.mat?.dispose()}})}

 // ---- What lies about -------------------------------------------------------
 function piles(l,h,builds){
  const s=h.stock,store=builds.filter(b=>b.done&&b.kind==='store').sort((a,b)=>distance(a,h)-distance(b,h))[0]
  const wood=min(store?63:14,ceil(s.wood/(store?3:3))),stone=min(store?18:7,ceil(s.stone/5)),ore=min(3,ceil(s.ore/12)),food=min(9,ceil(s.food/6)),key=[store?.id,wood,stone,ore,food].join()
  if(l.pileKey===key)return
  l.pileKey=key;clear(l.piles);const root=l.piles=new T.Group(),list=[],r=seeded(h.id*31+5);root.name='Hold stores';scene.add(root)
  if(wood){
   if(!trunkGeo){const m=new Mason();trunk(m,[-1.42,0,0],[1.42,0,0],.1,seeded(4));trunkGeo=m.batches}
   // Bark and sawn ends are two batches of the same log.
   for(const [k,batch] of Object.entries(trunkGeo)){
    batch.kw??=batch.geometry();const im=new T.InstancedMesh(batch.kw,holdPalette()[k],wood),o=new T.Object3D();im.castShadow=im.receiveShadow=true
    let n=0;const base=store?[store.x,0,store.z]:null
    for(let i=0;i<wood;i++){
     const rr=seeded(i*77+3);rr()
     if(store){
      // Two bays, seven to a layer, one end to the yard.
      const row=floor(i/14),bay=floor((i%14)/7),k=i%7,[X,,Z]=ground(store,-1.7,-1.85+k*.21+(row%2)*.09)
      const [,y0]=ground(store,-1.7,-1.3);o.position.set(X,y0+.28+row*.185,Z);o.rotation.set((rr()-.5)*.02,(store.r&3)*PI/2+(rr()-.5)*.03,rr()*tau*0);o.scale.set(.5,1,1)
      const side=bay?.74:-.74,c=[1,0,-1,0][store.r&3],q=[0,1,0,-1][store.r&3];o.position.x+=c*side;o.position.z-=q*side
     }else{
      const row=i<5?0:i<9?1:i<12?2:3,k=i-[0,5,9,12][row],a=-2.3,x=h.x+3.1*sin(a),z=h.z+3.1*cos(a),off=(k-(4-row)/2)*.21;o.position.set(x+sin(a)*off,chart.height(x,z)+.1+row*.18,z+cos(a)*off);o.rotation.set(0,a+(rr()-.5)*.06,0);o.scale.set(.8,1,1)
     }
     o.updateMatrix();im.setMatrixAt(n++,o.matrix)
    }
    im.frustumCulled=false;root.add(im)
   }
  }
  const at=(x,z)=>store?ground(store,x,z):[h.x+x,chart.height(h.x+x,h.z+z),h.z+z]
  for(let i=0;i<stone;i++){const k=i%6,row=floor(i/6),p=store?at(1.05+(k%3)*.72+(r()-.5)*.1,-1.62+floor(k/3)*.62+(r()-.5)*.1):at(3.1*sin(.4)+(k%3-1)*.42,3.1*cos(.4)+floor(k/3)*.4);list.push(piece(['stone2','boulder3','stone2'][i%3],p[0],p[1]-.06+row*.27,p[2],r()*tau,[.44,.38,.4][i%3]*(.9+r()*.2),null,(r()-.5)*.4,(r()-.5)*.4))}
  for(let i=0;i<ore;i++){const p=store?at(.35,.15-i*.0+(i-1)*.62):at(3.1*sin(.4)+1.1,3.1*cos(.4)+i*.4-.5);list.push(piece('crate',p[0],p[1],p[2],(store?.r||0)*PI/2+PI/2+(r()-.5)*.2,.72,0xb9a48a))}
  const larder=[['barrel',0,0,.92],['sack',.68,.12,.85],['sack',.3,.62,.8],['grain',.92,.66,.85],['barrel',-.12,.78,.86],['fishbasket',1.5,.1,.9],['sack',1.42,.7,.8],['crate',-.75,.3,.7],['pumpkin',.62,1.16,1]]
  for(let i=0;i<food;i++){const [n,x,z,k]=larder[i],p=store?at(1.42-x*.62-.9,1.95-z*.7+.35):at(3.75+x*.6,-1.0+z*.6);list.push(piece(n,p[0],p[1],p[2],r()*tau,k))}
  root.add(stock(list));root.updateMatrixWorld(true);root.traverse(c=>{if(c.name!=='Goods'&&!c.isGoods){c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false}})
 }
 // Rows of something green, further on every day.
 function crops(l,b,time){
  const c=b.crop,f=c?.at&&!frozenFields(g.w)?min(1,(time-c.at)/c.of):-1,stage=f<0?-1:f>=1?4:floor(f*4),key=b.id+':'+stage
  const old=l.crops.get(b.id);if(old?.key===key)return
  clear(old?.root);const root=new T.Group();root.position.set(b.x,b.y,b.z);root.rotation.y=b.r*PI/2;scene.add(root);l.crops.set(b.id,{key,root})
  if(stage<0)return
  const goods=[],m=new Mason({},{},0,0,0,0,goods),r=seeded(b.id*53+9),y=(x,z)=>ground(b,x,z)[1]-b.y+.14
  for(let row=0;row<5;row++){
   const z=-2.2+row*1.1,kind=(row+b.id)%5,n=kind===3?6:kind===4?9:13
   for(let i=0;i<n;i++){
    const x=-3.15+(i+.5)*6.3/n+(r()-.5)*.12,k=[.25,.55,.8,1,1.05][stage]*(.85+r()*.3),Y=y(x,z)
    // Cabbages, carrots, beans, pumpkins, maize.
    const leaf=(card,h,w,tint,cards=4,lean=.35)=>{for(let j=0;j<cards;j++){const a=j/cards*tau+r()*.9,s=sin(a),q=cos(a);m.spray(card,[x,Y-.03,z],[x+s*lean*h,Y+h,z+q*lean*h],[q*w,0,-s*w],[s*.3,.9,q*.3],{steps:2,bow:.03,color:tint,shade:.9+r()*.25})}}
    if(kind===0){if(stage>1)m.put('cabbage',x,Y-.03,z,r()*tau,k*1.15);leaf(10,.17*k,.26*k,0xb7d18c,5,.9)}
    else if(kind===1)leaf(9,.34*k,.2*k,0x9fc56b,4,.4)
    else if(kind===2){if(stage>0&&i%2===0)m.tube('oak',0x9a7c58,[[x,Y-.2,z],[x+.02,Y+.75,z],[x,Y+1.55,z+.02]],.014,5);leaf(6,.45*k,.4*k,0xffffff,3,.2);if(stage>1&&i%2===0){leaf(7,1.2*k,.42*k,0xeaffd0,3,.06);if(stage>2)leaf(6,1.4*k,.36*k,0xffffff,2,.05)}}
    else if(kind===3){leaf(11,.26*k,.5*k,0xffffff,5,1.1);if(stage>2)m.put('pumpkin',x+.16,Y-.02,z+(r()-.5)*.3,r()*tau,stage>3?1:.6)}
    else{leaf(10,1.25*k,.36*k,0xc9dd80,5,.22);if(stage>2)leaf(10,1.55*k,.22*k,0xf0dc96,3,.1)}
   }
  }
  const o=m.finish(holdPalette());o.traverse(q=>{if(q.isMesh)q.userData.own=true});root.add(o);root.updateMatrixWorld(true);root.traverse(c=>{if(c.name!=='Goods'&&!c.isGoods){c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false}})
 }
 function sign(l,h,d){
  const fallen=g.w.factions?companies.filter(f=>g.w.factions[f.id].gone):[]
  const loon=d.gifts?.includes('loon'),key=h.name+h.grade+(h.paint||'')+loon+(d.flags||0)+'/'+fallen.length+'/'+(h.warning?.at||0);if(l.signKey===key)return
  l.signKey=key;clear(l.sign);const root=l.sign=new T.Group()
  // On the side the boats come from.
  if(!l.look){let best=null;for(let r=4;r<90&&!best;r+=2)for(let i=0;i<24;i++){const a=i*PI/12;if(chart.height(h.x+r*sin(a),h.z+r*cos(a))<-.35){best=a;break}}l.look=best??0}
  // Keep the approach clear in new camps. Older towns keep their original sign.
  const angles=h.sideSign?[1.18,-1.18,1.5,-1.5,1,-1,1.9,-1.9,2.3,-2.3]:[0,.3,-.3,.6,-.6,.9,-.9,1.4,-1.4,2,-2]
  let a,x,z
  place:for(const R of [4.6,6.2,8])for(const turn of angles){
   a=l.look+turn;x=h.x+R*sin(a);z=h.z+R*cos(a)
   if(!g.w.province.builds.some(b=>b.id!==h.id&&inside(b,{x,z},1.35))&&chart.height(x,z)>.1)break place
  }
  if(h.sideSign)a=l.look
  const m=new Mason(),y=chart.height(x,z),c=cos(a),s=sin(a)
  for(const f of [-1,1])trunk(m,[f*.98,chart.height(x+f*c*.98,z-f*s*.98)-y-.45,0],[f*.98,2.02,0],.07,seeded(f+3),{peeled:true})
  m.beam('oak',0x6f5a45,[-1.18,1.92,0],[1.18,1.92,0],.09,.1)
  for(const f of [-1,1])m.cord([[f*.62,1.9,.0],[f*.62,1.72,.0]],.012)
  if(d.flags)trophies(m,d.flags,1.72,-.25,chart.height(x+1.72*c-.25*s,z-1.72*s-.25*c)-y)
  if(h.warning){
   warningSign(m,h.warning,chart.height(x-1.32*c+.45*s,z+1.32*s+.45*c)-y)
   const tent=h.warning.camp
   if(tent){
    const u=(tent.x-x)*c-(tent.z-z)*s,v=(tent.x-x)*s+(tent.z-z)*c,H=chart.height(tent.x,tent.z)-y
    const b=m.at(u,H,v)
    for(const k of [-1,1]){
     b.beam('canvas',factions[h.warning.id].colour,[0,2,-.1],[k*1.4,-.2,-.1],.055,3)
     b.tube('oak',0x815436,[[0,-.25,k*1.45],[0,2.14,k*1.45]],.05,8)
    }
    b.put('barrel',.62,0,1.6,0,.92,0xb13b21);b.put('crate',-.6,0,1.6,.4,.92)
   }
  }
  if(fallen.length){
   const cloth=document.createElement('canvas');cloth.width=340*fallen.length;cloth.height=400
   const ctx=cloth.getContext('2d')
   for(const f of fallen){
    ctx.fillStyle=hex(f.colour);ctx.fillRect(0,0,340,400)
    ctx.save();ctx.translate(170,200);stencil(ctx,f);ctx.restore();ctx.translate(340,0)
   }
   const tex=new T.CanvasTexture(cloth);tex.colorSpace=T.SRGBColorSpace
   const mat=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide})
   const flags=new T.Mesh(new T.PlaneGeometry(.306*fallen.length,.36),mat)
   flags.position.set(0,1,0);flags.userData.own=true;flags.userData.mat={dispose(){mat.dispose();tex.dispose()}}
   root.add(flags)
  }
  const frame=m.finish(holdPalette());frame.traverse(o=>{if(o.isMesh)o.userData.own=true});root.add(frame)
  const notice=h.warning?.first?'Raid · Town book · Factions':scoutNote(h.warning)
  const map=board(h.name,notice||grades[h.grade].name,h.paint,!!notice),face=new T.MeshStandardMaterial({map,roughness:.86}),edge=new T.MeshStandardMaterial({color:0x5b4431,roughness:.9}),plank=new T.Mesh(new T.BoxGeometry(1.82,.533,.045),[edge,edge,edge,edge,face,face])
  plank.position.y=1.45;plank.castShadow=plank.receiveShadow=true;plank.userData.own=true;plank.userData.mat={dispose(){map.dispose();face.dispose();edge.dispose()}};root.add(plank);l.board={x,y,z,a}
  if(loon)root.add(stock([piece('loon',0,1.97,0,.25,.62)]))
  root.position.set(x,y,z);root.rotation.y=a;scene.add(root);root.updateMatrixWorld(true);root.traverse(c=>{if(c.name!=='Goods'&&!c.isGoods){c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false}})
 }
 // What they have made for whoever founded the place, and what goes up for a feast.
 function gifts(l,h,d,builds,time){
  const own=d.gifts||[],feast=d.feast>time&&d.feast-time<700,key=[own.includes('chair'),own.includes('garland'),feast,h.paint,builds.filter(b=>distance(b,h)<16).map(b=>b.id).join()].join()
  if(l.giftKey===key)return
  l.giftKey=key;clear(l.gifts);l.gifts=null;l.strung=[]
  if(!own.includes('chair')&&!own.includes('garland')&&!feast)return
  const fx={},goods=[],m=new Mason({},fx,0,0,0,0,goods),r=seeded(h.id*13+5),root=l.gifts=new T.Group(),g0=chart.height(h.x,h.z)
  root.position.set(h.x,g0,h.z);root.name='Gifts'
  if(own.includes('chair')){const a=5.95,x=2.6*sin(a),z=2.6*cos(a);throne(m.at(x,chart.height(h.x+x,h.z+z)-g0,z,a+PI),r,h.paint||paints.rust)}
  if(own.includes('garland')||feast){
   const at=l.board?.a??0,posts=[]
   for(let i=0;i<4;i++)for(let j=0;j<14;j++){
    const a=at+.45+i*PI/2+[0,.2,-.2,.4,-.4,.6,-.6][j%7],R=j<7?5:6.6,x=h.x+R*sin(a),z=h.z+R*cos(a)
    if(chart.height(x,z)<.1||g.w.province.builds.some(b=>b.id!==h.id&&inside(b,{x,z},.7)))continue
    posts.push([x-h.x,chart.height(x,z)-g0,z-h.z]);break
   }
   const top=max(...posts.map(p=>p[1]),0)+3.15
   for(const [x,y,z] of posts){trunk(m,[x,y-.5,z],[x,top+.18,z],.066,r,{peeled:true});m.round('brass',0xffc568,x,top+.18,z,.06,.1,.012,8)}
   const dye=[h.paint||0xa8412f,0xe9dcb8,0x2d6278,0xd9b45a]
   for(let i=0;i<posts.length&&posts.length>1;i++){const a=posts[i],b=posts[(i+1)%posts.length];if(posts.length===2&&i)break;const p=[a[0],top,a[2]],q=[b[0],top,b[2]],L=hypot(q[0]-p[0],q[2]-p[2])
    garland(m,p,q,.06*L);if(feast)bunting(m,[p[0],top-.42,p[2]],[q[0],top-.42,q[2]],.07*L,dye);l.strung.push([h.x+(p[0]+q[0])/2,h.z+(p[2]+q[2])/2,g0+top-.6,.75])}
  }
  const list=m.goods.splice(0),o=m.finish(holdPalette());o.traverse(q=>{if(q.isMesh)q.userData.own=true});root.add(o);if(list.length)root.add(stock(list))
  const lights=Object.entries(fx).flatMap(([k,l])=>l.map(a=>[k,...a]));if(lights.length)root.add(burning(lights));scene.add(root);root.updateMatrixWorld(true);root.traverse(c=>{if(c.name!=='Goods'&&!c.isGoods){c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false}})
 }
 // Who is indoors, whose chimney draws, and which lamp is nearest.
 function hearths(l,h,builds,time){
  const part=partOf(time),up=part!=='work',lit=builds.filter(b=>b.done&&flues[b.kind]&&(b.kind==='tavern'||up)),key=lit.map(b=>b.id).join()
  if(l.smokeKey===key)return
  l.smokeKey=key;l.smoke?.removeFromParent();l.smoke?.geometry?.dispose();l.smoke=null
  if(!lit.length)return
  l.smoke=burning(lit.map(b=>{const [x,y,z,w]=flues[b.kind],p=ground(b,x,z);return ['smoke',p[0],b.y+y,p[2],w,.08]}));scene.add(l.smoke)
 }

 // ---- People ----------------------------------------------------------------
 function person(l,q){
  let f=l.folk.get(q.id)
  if(!f){
   const lady=women.has(q.k),r=seeded(q.s||q.id);r()
   f={who:throng.add({as:q.k,look:q.st?gang(q.id):q.grubb?looksLike:outfit(q.k,r),size:q.kid?small(q.k)*(.94+r()*.12):lady?.95+r()*.05:.98+r()*.06}),x:0,y:0,z:0,a:0,seen:false,dodge:0,gx:1e9,gz:1e9,gy:0,women:lady,voice:voiceNumber(q)}
   f.group={visible:true,position:f};l.folk.set(q.id,f)
  }
  f.q=q;return f
 }
 // Flat on the back in the grass, looking at the sky.
 function laid(f,q,eye){
  if(hypot(q.x-eye.x,q.z-eye.z)>far){f.who.hide();f.seen=false;return}
  const a=q.f||0,y=max(0,chart.height(q.x,q.z));f.tall??=f.who.size;f.who.flat=true;f.who.put(q.x+.8*sin(a),y+.13,q.z+.8*cos(a),a+PI,'idle',g.w.time,null);f.seen=true;f.x=q.x;f.y=y;f.z=q.z;f.gx=1e9
 }
 // Whoever has just come says so, and after that it is good day once a day.
 const met=new Map(),told=new Set();let greeted=-9
 function hello(f,q,h,time){
  const p=g.walker,d=hypot(f.x-p.x,f.z-p.z);if(d>7.5||d<.8||g.clock-greeted<4.5||g.mode!=='play'||g.sound?.talking||abs(f.y-(p.y||0))>2)return
  const key=h.id+':'+q.id,day=floor(time/DAY),was=met.get(key);if(was===day)return
  const fresh=was===undefined&&time-(q.c??-1e9)<1200;if(!fresh&&((p.x-f.x)*sin(f.a)+(p.z-f.z)*cos(f.a)>0&&d>3))return
  met.set(key,day);greeted=g.clock;const at={x:f.x,y:f.y+1.5,z:f.z},voice=holdVoice(q)
  f.who.greet({secs:3.2,manner:women.has(q.k)?'lady':'plain',smile:.9,gesture:fresh?'wave':undefined})
  if(fresh)g.sound?.bark(voice,'hello',{id:q.id,at,r:34,rank:2,wait:2,rest:.5})
  else{const line=greet({voice,town:'home',part:'day'},Math.random(),told);told.add(line.text);g.sound?.say(line.text,{voice,at,r:26,rank:2,wait:1,by:q.n.split(' ')[0]})}
 }
 // Keep the same hull tied at the stage between catches. The tholes
 // are fixed. Aim each moving handle into its rower's actual palm.
 const palm=new T.Vector3(),axis=new T.Vector3(),dir=new T.Vector3()
 function rowing(l,f,q,time,dt){
  const {a,bx,bz,x,z,row,angling,run,sit}=out,id=q.cast.stage
  if(!l.skiffs)l.skiffs=new Map()
  let boat=l.skiffs.get(id)
  if(!boat){boat=makeSkiff();scene.add(boat);l.skiffs.set(id,boat)}
  boat.visible=true
  boat.position.set(bx,g.seaWave?.(bx,bz,g.clock)||0,bz)
  boat.rotation.set(.019*sin(time*2),a-PI,.024*sin(time*1.63),'YXZ')
  boat.oars(row?1:0,row?1:0,run*2*PI/2.7,row?1:0,dt)
  const clip=angling?'dangle':row?'row':sit<.9?'walk':'sit'
  f.x=x;f.z=z;f.a=a;f.y=(1-sit)*.42+sit*(boat.position.y-.036);f.seen=true;f.clip=clip
  f.who.put(x,f.y,z,a,clip,run,angling?'rod':null)
  if(row){
   boat.updateMatrixWorld()
   for(const handle of boat.grips){
    const shaft=handle.parent,pin=shaft.userData.pin??=shaft.position.clone(),side=Math.sign(pin.x)
    if(!throng.palm(f.who,side,palm))continue
    palm.applyAxisAngle(axis.set(0,1,0),a);palm.x+=x;palm.y+=f.y;palm.z+=z
    boat.worldToLocal(palm)
    dir.subVectors(pin,palm).normalize()
    shaft.position.copy(palm).addScaledVector(dir,.625)
    shaft.quaternion.setFromUnitVectors(axis.set(side,0,0),dir)
   }
   const beat=floor(run/2.7)
   if(beat!==f.beat){
    f.beat=beat;g.sound?.emit?.('row',{v:.35,at:boat.position})
    for(const side of [-1,1])g.ripple?.(bx+2*side*cos(a),bz-2*side*sin(a),.42)
   }
  }else for(const {parent} of boat.grips)if(parent.userData.pin)parent.position.copy(parent.userData.pin)
 }
 function walkers(l,h,d,time,dt,eye){
  if(l.skiffs)for(const [id,boat] of l.skiffs){
   const cast=boat.userData.trip
   if(!l.builds.some(b=>b.id===id)||frozenFields(g.w)){clear(boat);l.skiffs.delete(id);continue}
   boat.visible=false
   if(cast&&!d.folk.some(q=>q.a==='skiff'&&q.cast?.stage===id)){
    boat.visible=true
    boat.position.set(cast.x,g.seaWave?.(cast.x,cast.z,g.clock)||0,cast.z)
    boat.rotation.set(0,cast.a-PI,.02*sin(time),'YXZ')
    boat.oars(0,0,0,0,dt)
   }
  }
  const seen=new Set(),v=g.w.province,parley=g.holdTalk
  const places=townPlaces(h,d,g.w,chart)
  const guests=d.call?.k==='thieves'?d.call.who:null
  for(const q of d.kids?.length||guests?[...d.folk,...d.kids||[],...guests||[]]:d.folk){
   seen.add(q.id);const f=person(l,q)
   const key=workerKey(h.id,q.id),panic=reactionAt(g.w,key)
   const below=q.j&&v.mineRails?.some(t=>t.crew?.h===h.id&&t.crew.q===q.id&&time<=t.crew.start+t.crew.duration+.6)
   if(absent(g.w,key)||q.st==='boat'||below){f.who.hide();f.seen=false;continue}
   if(q.dazed&&q.a==='dazed'){laid(f,q,eye);continue}
   if(q.a==='sleep'&&q.in){const b=l.builds.find(b=>b.id===q.in);if(b&&(b.id===q.h?indoors.bed(scene,f,q,b,d.folk,time,eye):b.kind==='tavern'&&indoors.drink(f,q,b,d.folk,time,eye)))continue}
   if(f.who.flat){f.who.flat=false;f.who.size=f.tall;f.seen=false}
   if(q.a==='sleep'||q.a==='aboard'){f.who.hide();f.seen=false;continue}
   const pos=places.get(q)||whereIs(q,time,out)
   let {x,z,a,run,walking}=pos
   if(panic){x+=panic.x;z+=panic.z;a=panic.a;run=panic.run*2.5}
   if(hypot(x-eye.x,z-eye.z)>far){f.who.hide();f.seen=false;continue}
   if(q.a==='skiff'&&q.cast){rowing(l,f,q,time,dt);l.skiffs.get(q.cast.stage).userData.trip=q.cast;continue}
   const near=hypot(x-eye.x,z-eye.z)<26,held=q.held&&time<q.held.e
   f.who.shotId=key
   if(abs(x-f.gx)+abs(z-f.gz)>.14||!f.seen||(f.stale=(f.stale||0)+1)>40){f.gy=near||!f.seen?nearbyGround(chart,{x,y:(f.seen?f.y:max(0,chart.height(x,z)))+.4,z},x,z,v):max(-.4,chart.height(x,z));f.gx=x;f.gz=z;f.stale=0}
   const [clip,prop]=held?['chat',null]:walking?looks[q.a]?.[0]&&['walk','run','crate','shoulder','sling','pail','barrow','haul'].includes(looks[q.a][0])?looks[q.a]:looks.walk:q.p||pos.stand?looks.idle:looks[q.a]||looks.idle
   f.y=f.seen?f.y+(f.gy-f.y)*(1-exp(-dt*12)):f.gy;f.a=a;f.x=x;f.z=z;f.seen=true;f.clip=clip
   const pose=panic?.clip||clip||'idle'
   f.who.put(x,f.y,z,f.a,pose,strideOf(f.who,pose,run),panic?null:prop)
   if(!panic&&near&&!q.kid&&g.walker&&!held)hello(f,q,h,time)
  }
  for(const [id,f] of l.folk)if(!seen.has(id)){f.who.leave();l.folk.delete(id)}
 }
 // The post stays at the apiary even when home is out of sight.
 let packet
 function post(holds,eye){
  let p
  for(const h of holds){
   const r=g.hearths[h.id]?.reeds
   if(r?.step===3&&distance(r.hives,eye)<55){p=r.hives;break}
  }
  if(!p){clear(packet);packet=null;return}
  if(packet)return
  const m=new Mason(),tie=0x962419
  for(let i=0;i<4;i++)m.at(0,.022+i*.039,0,i%2?.035:-.04).box('plain',i%2?0xe5c991:0xffefce,0,0,0,.46,.038,.3)
  m.box('plain',tie,0,.082,0,.035,.165,.31)
  m.box('plain',tie,0,.082,0,.47,.166,.021)
  const tag=m.at(-.1,.17,.091,.23)
  tag.box('plain',0xfff2d4,0,0,0,.15,.007,.094)
  for(let i=0;i<3;i++)tag.box('plain',0x553221,0,.004,i*.016-.016,.088-i*.013,.002,.005)
  packet=m.finish(holdPalette());packet.traverse(o=>{if(o.isMesh)o.userData.own=true})
  packet.rotation.y=-.55
  packet.position.set(p.x,chart.height(p.x,p.z),p.z);packet.translateZ(.32).translateX(-.22)
  scene.add(packet)
 }
 function schoolBoat(l,d,time,eye){
  const r=d.reeds,p=r?.boat
  if(!p||distance(p,eye)>140){
   if(l.schoolBoat){clear(l.schoolBoat);l.schoolBoat=null}
   return
  }
  if(!l.schoolBoat){l.schoolBoat=makeSkiff();scene.add(l.schoolBoat)}
  const b=l.schoolBoat,up=r.choice===0?1:min(1,max(0,(time-(r.raised??time))*.5))
  // The check under the stern seat becomes the nameboard on her return.
  const label=r.end==null?r.step<5?'No. 7':'Proprietor':r.end?'Free passage':'Evening school'
  if(b.userData.label!==label){
   clear(b.userData.plate)
   const map=board(label,r.step<5?r.quay.name:'Claire Roy',r.step<5?0x9b672b:0x195451)
   const mat=new T.MeshStandardMaterial({map,roughness:.72}),plate=new T.Mesh(new T.BoxGeometry(1,.29,.025),mat)
   plate.position.set(0,r.step<5?.30:.555,1.48)
   plate.scale.setScalar(r.step<5?.56:1)
   plate.userData={own:true,mat:{dispose(){map.dispose();mat.dispose()}}}
   b.userData.label=label;b.userData.plate=plate;b.add(plate)
  }
  b.oars(0,0,0,0,.016,r.end==null?0:1-g.day)
  b.position.set(p.x,(g.seaWave?.(p.x,p.z,g.clock)||0)-.37*(1-up),p.z)
  b.rotation.set(.02*sin(time*2),-p.yaw,.24*(1-up)+.025*sin(time*1.63),'YXZ')
 }
 // The boat: a yawl under her own sail, with whoever is in her.
 function boats(l,h,d,time,t,dt){
  const b=d.boat
  // In a preview of winter nobody comes sailing over the ice.
  if(!b||b.p.length<4||g.p?.preview&&iceState(chart)?.level>.15){if(l.boat){for(const w of l.boat.crew)w.who.leave();dispose(l.boat.root);l.boat.root.removeFromParent();l.boat=null}return}
  if(!l.boat){
   const dark=b.k==='thief',raid=b.k==='raid',f=factions[b.faction],[dye,trim]=f&&f.id!=='grubb'?[f.colour,f.trim]:raid?[0x4a5159,0x7c2f26]:dark?[0x23262b,0x4b4f55]:dyes[(h.id+floor(b.at))%4],rig=new Mason();yawl({dye,trim},rig)
   if(raid){for(const [x,z,s] of [[.3,1.7,.8],[-.3,1.9,.75],[.25,-1.7,.7]])rig.put('sack',x,.15,z,x*9,s)}else if(dark)rig.put('sack',.2,.15,1.5,.4,.8);else if(b.k==='trade')for(const [n,x,z,s] of [['barrel',.3,-1.7,.7],['crate',-.3,-1.5,.6],['sack',.35,1.5,.7],['barrel',-.3,1.7,.66]])rig.put(n,x,.15,z,x*9,s)
   else for(const [n,x,z,s] of [['chest',.3,-1.75,.62],['backpack',-.35,-1.55,.9],['bedroll',-.3,1.9,.8],['basket',.42,1.4,1.2]])rig.put(n,x,.15,z,x*9,s)
   const root=rig.finish(yard());root.name='Hold boat';scene.add(root)
   const r=seeded(floor(b.at)*7+3);r();const n=b.k==='trade'?1:raid?0:b.n,crew=raid?crewOf(b.n):dark?[]:[{as:'sailor',x:.3,z:2.75,a:0,clip:'sit'}]
   for(let i=0;i<n;i++)crew.push({seat:dark?i:undefined,as:dark?['rover','deckhand'][i]:r()<.5?'goodwife':'docker',thief:dark&&'t'+(i+1),x:i%2?.34:-.34,z:[-.1,-.45,1.1][i%3],a:i%2?.5:-.4,clip:'sit',guest:1})
   if(raid)root.scale.setScalar(1.16);l.boat={root,raid,crew:crew.map(c=>({...c,who:throng.add({as:c.as,look:c.thief?gang(c.thief):f&&f.id!=='grubb'?{top:f.colour,second:f.colour,bottom:0x42372f}:c.boss?looksLike:c.raid?gang(c.raid%2?'t1':'t2'):outfit(c.as,r),size:.96})})),yaw:null}
  }
  const o=l.boat,back=time-b.in-b.stay,at=boatAt(b,time);let {x,z}=at,a=-at.yaw
  if(!b.out&&back>-3)a+=PI*min(1,max(0,(back+3)/6))
  o.yaw=o.yaw==null?a:o.yaw+wrap(a-o.yaw)*(1-exp(-dt*1.6))
  const y=(g.seaWave?.(x,z,t)||0)+.05*sin(t*1.6),going=b.out?b.out.v>0:time<b.in-1||back>0
  o.low=(o.low||0)+((b.sunk?1:0)-(o.low||0))*(1-exp(-dt*.7))
  // In deep water she does not stop at the gunwale.
  const deep=b.sunk&&b.out?.45*max(0,min(26,time-b.out.at-5)):0;o.root.visible=deep<11
  o.root.position.set(x,y-.62*o.low-deep,z);o.root.rotation.set(.16*o.low+.02*sin(t*1.3),o.yaw,(going?.07:.02)*sin(t*.9+1)+(going?.05:0)+.3*o.low,'YXZ')
  const c=cos(o.yaw),s=sin(o.yaw)
  // Whoever is in her for certain, and how they are: seat, alive, sack.
  if(b.men){for(const w of o.crew){
   const m=w.seat!==undefined&&b.men.find(m=>m[0]===w.seat);if(!m||!b.out&&time>b.in){w.who.hide();continue}
   if(b.sunk){const i=w.seat;m[1]?w.who.put(x+1.6*sin(i*2.4+1)+.4*i,y-1.18+.05*sin(t*2+i),z+1.8*cos(i*2.4+1),i*2.1,i?'ahoy':'wave',t):w.who.hide();continue}
   const k=w.raid?1.16:1;w.who.put(x+(c*w.x+s*w.z)*k,y+(m[1]?HIGH:HIGH-.2),z+(-s*w.x+c*w.z)*k,o.yaw+w.a+(m[1]?0:.7*(w.seat%2?1:-1)),!m[1]?'dazed':b.out&&!w.seat&&w.raid?'sit':w.clip,t)
  }o.x=x;o.z=z;return}
  let j=0;for(const w of o.crew){if(w.raid){const i=j++;if(b.sunk){w.who.put(x+1.5*sin(i*2.4+1)+.4*i,y-1.18+.05*sin(t*2+i),z+1.7*cos(i*2.4+1),i*2.1,i?'ahoy':'wave',t);continue}if(time>b.in&&(!b.home||i>=b.n)){w.who.hide();continue}w.who.put(x+(c*w.x+s*w.z)*1.16,y+HIGH-(w.up&&!(b.home&&!i)?.16:0),z+(-s*w.x+c*w.z)*1.16,o.yaw+w.a,b.home&&!i?'sit':w.clip,t);continue}
   if(w.thief?time>b.in&&!(b.stay<390||d.call?.who.find(e=>e.id===w.thief)?.st==='boat'):w.guest&&time>b.in){w.who.hide();continue}w.who.put(x+c*w.x+s*w.z,y+.06,z-s*w.x+c*w.z,o.yaw+w.a,w.clip,t)}
  o.x=x;o.z=z
 }

 // ---- Every frame -----------------------------------------------------------
 const stockyards=g.stockyards=makeLivestock(scene,chart,g,throng)
 let slow=0,tick=0,wornKey='',wornAt=-99
 function archer(l,aid,time){
  if(l.archer&&l.archer.faction!==aid?.faction){
   const a=l.archer
   a.group.removeFromParent();a.dispose?.();l.archer=null
  }
  if(!aid)return
  if(!l.archer){
   l.archer=roadFighter({id:41,kind:'archer',faction:aid.faction})
   l.archer.faction=aid.faction;scene.add(l.archer.group)
  }
  const a=l.archer
  a.group.position.set(aid.x,aid.y,aid.z);a.group.rotation.y=aid.angle
  const swing=(time-(aid.shot-4))/.52
  a.update(time,0,swing>0&&swing<1?swing:0,false,aid,time,chart)
 }
 function update(dt,camera,t){
  const holds=g.w.province.holds||[],time=g.w.time,eye=camera.position
  stockyards.update(dt,camera)
  indoors.start();holdTime(t);slow-=dt;const due=slow<0;if(due){slow=.4;post(holds,eye)}
  let best=15,light=null,home=null,nigh=reach+90
  for(const h of holds){
   const d=g.hearths[h.id],dist=hypot(h.x-eye.x,h.z-eye.z);let l=live.get(h.id)
   if(!d||dist>1300){
    // Miles from home, and still after them.
    const b=d?.boat,at=b?.out&&boatAt(b,time);if(l&&!l.adrift||l&&!at){drop(h.id);l=null}
    if(at&&hypot(at.x-eye.x,at.z-eye.z)<1300){if(!l)live.set(h.id,l={folk:new Map(),crops:new Map(),fresh:true,adrift:true,lamps:[],builds:[]});boats(l,h,d,time,t,dt)}
    continue
   }
   if(l?.adrift){drop(h.id);l=null}
   if(!l)live.set(h.id,l={folk:new Map(),crops:new Map(),fresh:true})
   archer(l,dist<far&&['line','talk','war'].includes(d.call?.st)?d.call.aid:null,time)
   const fire=d.call?.fire
   if(fire?.until>time&&d.call.st==='war'){
    if(!l.smoulder){
     const fx=l.smoulder=burning(blaze(0,0,0,.9,1.2,{smoke:2}))
     fx.position.set(fire.x,chart.height(fire.x,fire.z),fire.z)
     fx.userData.own=true;scene.add(fx)
    }
   }else if(l.smoulder){clear(l.smoulder);l.smoulder=null}
   if(due||l.fresh){
    l.builds=buildsOf(g.w.province,h,chart);piles(l,h,l.builds);sign(l,h,d);gifts(l,h,d,l.builds,time);hearths(l,h,l.builds,time)
    for(const b of l.builds)if(b.kind==='garden'&&b.done)crops(l,b,time)
    for(const [id,c] of l.crops)if(!l.builds.some(b=>b.id===id&&b.done)){clear(c.root);l.crops.delete(id)}
    l.lamps=[[h.x,h.z,1.1,1.35]];for(const b of l.builds)if(b.done){if(b.kind==='lamp'){const p=ground(b,0,.47);l.lamps.push([p[0],p[2],2.5+p[1],1])}else if(b.kind==='cabin'){const p=ground(b,1.0,2.35);l.lamps.push([p[0],p[2],b.y+1.9,.7])}else if(b.kind==='tavern'){const p=ground(b,0,3.4);l.lamps.push([p[0],p[2],b.y+2.1,1])}else if(b.kind==='store'){const p=ground(b,-1.7,1.9);l.lamps.push([p[0],p[2],p[1]+2.1,.8])}else if(b.kind==='kitchen'){const p=ground(b,-.6,.3);l.lamps.push([p[0],p[2],p[1]+1.4,.9])}for(const q of panelHearths(b))l.lamps.push([q.x,q.z,q.y+.8,1.15]);for(const q of fireFurniture(b))l.lamps.push([q.x,q.z,q.y+.95,q.f.kind==='brazen'?.95:.8])}
    if(l.strung?.length)l.lamps.push(...l.strung)
    l.fresh=false
   }
   if(dist<nigh){nigh=dist;home=l;l.h=h;l.d=d}
   schoolBoat(l,d,time,eye);walkers(l,h,d,time,dt,eye);boats(l,h,d,time,t,dt);callers.draw(h,d,time,dt,eye)
   for(const p of l.lamps){const r=hypot(p[0]-eye.x,p[1]-eye.z);if(r<best){best=r;light=p}}
  }
  notice=home?.h.warning&&home.board
  if(due&&(home||wornKey)){
   const key=home?home.h.id+':'+(home.d.wornRev||0)+':'+home.builds.map(b=>b.id+(b.done?'.':'')+b.r).join():''
   if(key!==wornKey&&(t-wornAt>12||key.split(':')[0]!==wornKey.split(':')[0]||key.split(':')[2]!==wornKey.split(':')[2])){wornKey=key;wornAt=t;if(home)wearIn(home.h,home.d.worn||{},home.builds);else overgrow()}
  }
  indoors.sweep()
  for(const id of live.keys())if(!holds.some(h=>h.id===id))drop(id)
  if(light){const y=light[2]<2.2&&light[3]>1.2?chart.height(light[0],light[1])+1.15:light[2],k=(1-T.MathUtils.smoothstep(best,8,15))*(1-.93*(g.day??1))*light[3]*(g.lamps?.lit(light[0],y,light[1])?1-g.lamps.dark:1);lamp.position.set(light[0],y,light[1]);lamp.intensity=k*46*(1+.07*sin(11*t)+.04*cos(23*t))}else lamp.intensity=0
  tick++
 }
 function drop(id){const l=live.get(id);if(!l)return;live.delete(id);archer(l,null);clear(l.smoulder);clear(l.schoolBoat);l.skiffs?.forEach(clear);for(const f of l.folk.values())f.who.leave();if(l.boat){for(const w of l.boat.crew)w.who.leave();l.boat.root.removeFromParent();dispose(l.boat.root)}clear(l.piles);clear(l.sign);clear(l.gifts);for(const c of l.crops.values())clear(c.root);l.smoke?.removeFromParent();l.smoke?.geometry?.dispose()}

 // ---- For whoever is walking there ------------------------------------------
 const bodies=[]
 function near(x,z,r=3){bodies.length=0;for(const l of live.values())for(const f of l.folk.values())if(f.seen&&!f.who.flat&&abs(f.x-x)<r&&abs(f.z-z)<r)bodies.push({x:f.x,y:f.y,z:f.z,r:.3,who:f});return bodies}
 // Round the fire, and at the long table.
 seatsFrom(q=>{
  const out=[];for(const l of live.values()){
   const {h}=l;if(!h||hypot(h.x-q.x,h.z-q.z)>170)continue
   if(hypot(h.x-q.x,h.z-q.z)<6)for(const a of logsOf(g.w.province.builds.find(b=>b.id===h.id))){const x=h.x+logRing*sin(a),z=h.z+logRing*cos(a);out.push({x,y:chart.height(x,z)+.37,z,a:a+PI,w:1.4,kind:'stool',fixed:true})}
  }
  return out
 })
 // Somebody in front of you, near enough to be spoken to.
 function at(){
  const q=g.walker;if(!q||q.swim)return null
  // The one looked at is the one meant, though somebody else sits nearer.
  let best=null,least=1e9
  for(const [id,l] of live)for(const f of l.folk.values()){
   if(!f.seen||f.who.flat||f.q.st||f.q.a==='skiff'||abs(f.y-q.y)>1.6)continue
   const dx=f.x-q.x,dz=f.z-q.z,r=hypot(dx,dz);if(r>3.1)continue
   const aim=r>.05?(dx*sin(q.yaw)-dz*cos(q.yaw))/r:1;if(r>1&&aim<.72)continue
   const v=r+(1-aim)*7;if(v>least)continue
   least=v;best={hold:id,q:f.q,f}
  }
  return best
 }
 let notice
 function reading(){
  const q=g.walker
  if(!notice||!q)return false
  const x=notice.x-q.x,z=notice.z-q.z,d=hypot(x,z)
  return d<4.5&&x*sin(q.yaw)-z*cos(q.yaw)>d*.92&&abs(atan2(notice.y-q.y-.15,d)-q.pitch)<.42
 }
 const here=()=>{const q=g.walker;return q?holdAt(g.w.province,q.x,q.z):null}
 // The barges of every town, for whatever draws the boats.
 const muster=()=>enlist(chart,Object.entries(g.hearths).flatMap(([,d])=>Object.entries(d.lines||{}).map(([id,l])=>vesselOf(+id,l))))
 muster()
 function event(m){
  const all=g.hearths,d=all[m.id]
  if(m.op==='all'){const {type,op,...rest}=m;all[m.id]={...rest,worn:m.worn||{}};muster();return}
  if(m.op==='gone'){delete all[m.id];muster();return}
  if(m.op==='line'&&d){d.lines??={};if(m.line)d.lines[m.b]=m.line;else delete d.lines[m.b];muster()}
  if(m.op==='folk'&&d)for(const q of m.list){const to=q.kid?d.kids??=[]:d.folk,i=to.findIndex(o=>o.id===q.id);if(i<0)to.push(q);else to[i]=q}
  if(m.op==='call'&&d)d.call=m.call
  if(m.op==='raid')raids.event(m)
  if(m.op==='caller'||m.op==='huff')callers.event(m,g.w.province.holds?.find(h=>h.id===m.id))
  // Whoever is awake to shout it, or whoever just woke up.
  if(m.op==='shout'&&d){const q=d.folk.find(q=>q.id===m.q),f=live.get(m.id)?.folk.get(m.q),h=g.w.province.holds?.find(h=>h.id===m.id),b=q?.in&&g.w.province.builds.find(b=>b.id===q.in),at=b?{x:b.x,y:b.y+2,z:b.z}:f?.seen?{x:f.x,y:f.y+1.5,z:f.z}:h&&{x:h.x,y:chart.height(h.x,h.z)+1.5,z:h.z};if(at)g.sound?.bark(holdVoice(q),m.k,{id:q.id,at,r:90,rank:3,take:m.k==='raid'&&d.call?.faction!=='grubb'?1:undefined})}
  if(m.op==='pipe'||m.op==='tag'){const f=live.get(m.id)?.folk.get(m.q),k=m.op==='pipe'?m.k:m.ev==='go'?'tag':m.ev==='caught'?'lose':'win';if(f?.seen)g.sound?.bark('young',k,{id:voiceOf[f.q.k]??0,at:{x:f.x,y:f.y+1,z:f.z},r:26,rank:m.op==='tag'?2:1})}
  if((m.op==='spotted'||m.op==='nabbed')&&d){const f=live.get(m.id)?.folk.get(m.q);if(f?.seen)g.sound?.bark('magpie',m.op,{id:m.q==='t1'?0:1,at:{x:f.x,y:f.y+1.5,z:f.z},r:60,rank:3})}
  if(m.op==='boat'&&d)d.boat=m.boat
  if(m.op==='came'&&d){d.next=m.next;d.crossing=m.crossing}
  if(m.op==='state'&&d)Object.assign(d,m.state)
  if(m.op==='log'&&d)(d.log??=[]).push(m.line)
  if(m.op==='tale'&&d)d.log=m.log
  if(m.op==='left'&&d&&m.kid){d.kids=(d.kids||[]).filter(q=>q.id!==m.q);return}
  if(m.op==='left'&&d){d.folk=d.folk.filter(q=>q.id!==m.q);for(const q of d.folk)if(q.wed===m.q)delete q.wed}
  if(m.op==='cry'){const f=live.get(m.id)?.folk.get(m.q);if(f?.seen)g.sound?.bark(holdVoice(f.q),m.k,{id:f.q.id,at:{x:f.x,y:f.y+1.5,z:f.z},r:m.k==='timber'||m.k==='supper'?60:34,rest:m.k==='timber'?14:4})}
  if(m.op==='worn'&&d){d.worn??={};for(let i=0;i<m.list.length;i+=2)d.worn[m.list[i]]=m.list[i+1];d.wornRev=(d.wornRev||0)+1}
 }
 const actor=f=>throng.actor(f.who)
 const titleOf=q=>{if(q.kid)return q.tag?'Run!':'Play tag'
  const h=q.j&&g.w.province.holds?.find(h=>g.hearths[h.id]?.folk.includes(q)),b=h&&buildsOf(g.w.province,h,chart).find(b=>b.id===q.j);return b?jobs[roleOf(b).job].name:helper.name}
 return {update,near,at,here,reading,event,actor,titleOf,live,count:()=>{let n=0;for(const l of live.values())for(const f of l.folk.values())if(f.seen)n++;return n}}
}
