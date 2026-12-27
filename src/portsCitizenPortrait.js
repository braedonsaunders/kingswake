import * as T from 'three'
import {Tailor} from './people.js'
import {streetRandom} from '../shared/streets.js'
import {sides,tau} from './portsMason.js'

const {PI,sin,cos,abs,sqrt,max,min,exp}=Math
const {lerp,smoothstep}=T.MathUtils
const flesh=0x3000000,metal=0x2000000,gold=metal+0xefad53,gilt=metal+0xffe29b
const leather=0x1542a1b,ivory=0xffe7bd
const colour=new T.Color(),wash=new T.Color()
const mix=(c,b,t)=>colour.setHex(c).lerp(wash.setHex(b),t).getHex()
const shade=(c,t)=>colour.setHex(c).multiplyScalar(t).getHex()
const bell=x=>exp(-x*x)
const steps=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))

// All sections in the same centimetre bind pose as the body. Skin, lid
// folds, brow and lips share a depth field so the features stay seated
// when the silhouette, cheekbones, bridge and jaw change between people.
function sculpt(m,p,rng,motion){
 const {cut,skin,hair,role}=p
 const bearded=cut==='fork'||cut==='beard'
 const aged=hair===0xdac9b2
 const stout=bearded||cut==='crop'&&rng()>.48
 const jaw=(stout?.67:-.51)+rng()*1.19
 const broad=.95+.1*rng(),nose=(stout?1.1:.89)+rng()*.18
 const bridge=(stout?2.74:2.25)+rng()*.5
 const eyeX=3.13+.42*rng(),tilt=(stout?-.15:0)+rng()*.32
 const eyeW=1.55+rng()*.21,eyeH=(aged?.467:stout?.456:.534)+.075*rng()
 const lipW=2.35+.57*rng(),smile=(role==='court'?-.16:.14)+rng()*.36
 const arch=(stout?.21:.42)+rng()*.58
 const iris=[0x47746e,0x90532d,0x586839,0x537793,0x693a21][Math.floor(5*rng())]
 const brow=shade(hair,aged?.34:.61),lip=mix(skin,0x89222c,stout?.44:.63)
 const rows=[
  [155.1,1.8,2.75,-5.3],[155.6,3.27,5.1,-4.4],[156.5,4.45,6.8,-3.1],
  [157.4,5.31,7.95,-1.73],[158.4,5.98,8.57,-.94],[159.2,6.32,9,-.76],
  [160,6.6,9.24,-.61],[161,6.89,9.42,-.37],[162,7.18,9.51,-.14],
  [162.65,7.42,9.58,-.07],[163.15,7.56,9.6,0],[163.67,7.78,9.64,.04],
  [164.25,7.89,9.68,.04],[165,8.02,9.71,.01],[166,8.12,9.76,0],
  [167,8.22,9.89,.02],[168,8.27,9.98,.04],[169,8.32,10.1,.12],
  [170,8.36,10.13,.23],[171.5,8.46,10.2,.42],[173,8.26,9.93,.61],
  [175,7.67,9.28,.78],[177,6.16,7.69,.96],[179,3.64,4.37,1],[179.7,1,1.2,1]
 ]
 for(const r of rows)r[1]=r[1]*broad+jaw*bell((r[0]-158)/3.5)
 function front(x,y,w,d,c){
  if(!w){
   let j=1
   while(j<rows.length-1&&y>rows[j][0])j++
   const a=rows[j-1],b=rows[j],u=(y-a[0])/(b[0]-a[0])
   w=lerp(a[1],b[1],u);d=lerp(a[2],b[2],u);c=lerp(a[3],b[3],u)
  }
  const q=sqrt(max(0,1-(x/w)**2)),a=abs(x)
  const base=c-d*q-4.75*q*(1-q)
  const socket=bell((a-eyeX)/2.24)*(.56*bell((y-167)/1.12)-.43*bell((y-169)/.7))
  const ridge=.49*bell((y-166)/2.1)+.9*bell((y-164.1)/1.23)+.22*bell((y-168)/2.1)
  const tip=bridge*ridge*bell(x/(nose*(.9+.26*bell((y-164)/1.3))))
  const wing=.98*bell((a-1.18*nose)/.61)*bell((y-163.32)/.61)
  const cheek=.68*bell((a-4.67)/2.21)*bell((y-164.7)/1.9)
  return base+q*(socket-tip-wing-cheek+.18*bell(x/.38)*bell((y-161.8)/.85))
 }
 const faceStart=m.positions.length/3
 // More samples in the nose and nasolabial area than at the nape.
 const angles=steps(40,t=>(t-.5)*(1.74+1.39*(2*t-1)**2))
 angles.push(...steps(14,t=>1.565+t*(tau-3.13)).slice(1,-1))
 m.grid(flesh+skin,angles.length,rows.length,(i,j)=>{
  const [y,w,d,c]=rows[j],a=angles[i],x=sin(a)*w
  const z=cos(a)<0?c-cos(a)*d:front(x,y,w,d,c)
  const light=1-.32*bell((abs(x)-eyeX)/2.22)*bell((y-167.3)/1.25)
   -.28*bell((y-162.7)/.58)*bell(x/2)-.25*bell((y-158.96)/.55)*bell(x/2)
   -.19*bell((y-173)/2)-.27*bell((y-155)/1.5)
  return [x,y,z,light]
 },true)
 for(let i=faceStart*3;i<m.positions.length;i+=3){
  const x=abs(m.positions[i])*100,y=m.positions[i+1]*100,z=m.positions[i+2]*100
  if(z>-4)continue
  const warmth=.22*bell((x-4.95)/2.46)*bell((y-164.2)/1.51)+.2*bell(x/1.73)*bell((y-163.7)/1.12)
  m.colors[i+1]*=1-warmth;m.colors[i+2]*=1-.54*warmth
  motion.jaw(i,(1-smoothstep(y,158.7,160.2))*smoothstep(-z,3,8))
 }
 for(const s of sides){
  const ear=8.11*broad
  m.oval(flesh+skin,s*ear,164.25,-.11,1.42,2.8,1.48)
  m.oval(flesh+lip,s*(ear+.82),164.52,-.94,.61,1.69,.61)
  m.cord(flesh+skin,[[s*(ear+.41),162,-1,.12],[s*(ear+1.14),164,-1.44],[s*(ear+1.16),166,-1.29],[s*ear,166.5,-1,.4]],.37)
  if(!stout||role==='market'){
   m.cord(gold,steps(11,t=>[s*(ear+.56+.85*sin(t*tau)),160.4+1.38*cos(t*tau),-1.12]),.16,.16,[0,0,1],5)
   m.oval(gilt,s*(ear+.56),161.94,-1.18,.39,.42,.44,6,3)
  }
  const nx=s*.92*nose
  m.oval(flesh+shade(lip,.19),nx,163.08,front(nx,163.08)-.11,.424,.181,.27,8,4)
  const path=steps(8,t=>{
   const x=s*(1.22+t*4.74),y=168.66+arch*sin(t*2.9)-.29*t+.11*s
   return [x,y,front(x,y)-.18,(.77+.34*sin(t*5))*(1-t**4*.94)]
  })
  const browStart=m.positions.length
  m.cord(flesh+brow,path,stout?.49:.34,.26,[0,1,0],7)
  for(let i=browStart;i<m.positions.length;i+=3)motion.brow(i,1.17-abs(m.positions[i])*20)
  const eye=(u,h,offset)=>{
   const x=s*(eyeX+eyeW*u),y=166.99+tilt*u+h
   return [x,y,front(x,166.99+tilt*u)-.139-.52*(1-u*u)+.18*h*h-offset]
  }
  const white=0xe3cdbb,lash=0x29171b
  m.grid(flesh+white,17,5,(i,j)=>{
   const u=i/8-1,f=1-u*u
   return [...eye(u,eyeH*(j/2-1)*f*.91,0),.62+.6*f-.27*(j/4)]
  })
  // Concentric limbal ring, iris, pupil. Depth follows the cornea.
  const bands=[.68,.596,.465,.368,.349,.01],ink=[0x271b1b,iris,shade(iris,1.45),iris,0x140e11,0x140e11]
  m.grid((i,j)=>flesh+ink[j],20,bands.length,(i,j)=>{
   const a=tau*i/20,r=bands[j]
   return [...eye((sin(a)*r-.048)/eyeW,cos(a)*r,.047),1-.45*cos(a)+.21*sin(a*9)]
  },true)
  m.oval(flesh+0xffffff,...eye(s*.115,.13,.095),.102,.103,.04,6,3)
  for(const edge of sides){
   const top=edge===1
   const folds=[0,.168,.28,.47,.83,1.16]
   const colours=[top?lash:shade(lip,.37),top?lash:skin,skin,skin,shade(skin,.76),skin]
   const start=m.grid((i,j)=>flesh+colours[j],17,folds.length,(i,j)=>{
    const u=i/8-1,f=1-u*u
    const h=edge*(eyeH*(top?.86:.82)*f+folds[j]*sqrt(f))
    const [x,y,z]=eye(u,h,.14)
    const blend=j===5?1:j===4?.78:j===3?.35:0
    return [x,y,lerp(z,front(x,y)+.07,blend),[.66,.95,1.27,1.08,.91,1][j]]
   })
   for(let j=0;j<folds.length-1;j++)for(let i=0;i<17;i++){
    const u=i/8-1
    motion.lid((start+17*j+i)*3,(top?-1.24:.6)*eyeH*(1-u*u)*[1,1,.96,.74,.39][j])
   }
  }
  if(aged){
   // Taper the creases into the outer corners, following the malar plane.
   for(const crease of [-1,1]){
    const wrinkle=steps(5,t=>{
     const x=s*(eyeX+eyeW+.08+t*1.16),y=166.82+tilt-.34*t+crease*.38*t
     return [x,y,front(x,y)-.081,.16+.84*sin(PI*t)]
    })
    m.cord(flesh+shade(lip,.79),wrinkle,.054,.047,[0,1,0],4)
   }
  }
  if(aged||hair===0xb65d29)for(let i=0;i<13;i++){
   const x=s*(2.2+4*rng()),y=163.6+1.79*rng(),r=.039+.059*rng()
   m.oval(flesh+shade(lip,.73),x,y,front(x,y)-.042,r,r,.049,4,2)
  }
 }
 const mouthY=u=>160.3+smile*u*u+.092*bell((abs(u)-.35)/.21)
 const lips=[-.74,-.5,-.19,-.09,.06,.15,.43,.63]
 const paint=[skin,lip,lip,0x4c171b,0x31121b,shade(lip,.79),lip,skin]
 const start=m.grid((i,j)=>flesh+paint[j],21,lips.length,(i,j)=>{
  const u=i/10-1,x=lipW*u,f=(1-u*u)**.72,y=mouthY(u)+lips[j]*f
  const rise=[.02,.32,.43,.37,.36,.49,.34,.03][j]
  return [x,y,front(x,y)-.068-f*rise,[.8,1.19,1,.64,.51,.9,1,1][j]]
 })
 for(let j=0;j<8;j++)for(let i=0;i<21;i++){
  const u=(i/10-1)**2
  motion.jaw((start+j*21+i)*3,j<4?1-u:0,u)
 }
}

function coiffure(m,p,rng){
 const {hair,cut,hat}=p
 const lock=t=>flesh+shade(hair,t)
 const short=cut==='crop',hood=hat==='hood'||cut==='veil'
 m.loft(lock(.81),[[157,7.4,9.2,2.2],[164,8.96,10.3,1],[172,9.28,10.8,.3],
  [177,8.45,10,1],[180,5.72,7.7,1],[181.3,1,1,1]],36,(v,a,j)=>{
  const fringe=max(0,cos(a))**.56
  v[1]+=fringe*[16.3,11,5,1,0,0][j]
  v[3]*=.89+.22*sin(a*15+j)
 })
 for(const s of sides){
  for(let i=0;i<7;i++){
   const a=1.03+i*.325,x=sin(a)*s,z=-cos(a),end=i===0?163:short?161:155
   m.cord(lock(.68+rng()*.5),[[x*6,178,z*7],[x*8.98,172,z*11],
    [x*9,168,z*11+.49,.81],[x*8.44,end+1.4*sin(i),z*10+1.26,.08]],1.72,1.19,[cos(a),0,x])
  }
  if(cut==='fork'||cut==='beard'){
   const fork=cut==='fork'
   for(let i=0;i<10;i++){
    const u=i/9,a=u*1.4,x=s*sin(a),z=-cos(a)
    const l=fork?.51:1-.49*u
    const h=149+9*u*u+sin(i*3.9)
    m.cord(lock(.76+.51*rng()),[[x*7.85,159+7*u*u,z*9.6,.55],
     [x*7.31,158+4*u*u,z*10.55],[x*6.71,155+4*u*u,z*11.8],
     [x*5.8*l+s*(fork?2.8:0),h,-10.3+4*u,.73],
     [x*5.1*l+s*(fork?2.89:0),h-2,-9.8+4*u,.07]],1.54,1.44,[cos(a),0,x],7)
   }
   for(let j=0;j<4;j++){
    m.cord(lock(.84+j*.12),[[s*.09,161.81,-10.2,.25],[s*1.56,161.8-j*.24,-10.61],
     [s*3.54,160.74-j*.35,-10.2],[s*5.22,159.89-j*.49,-9.48,.86],
     [s*6.52,160.6-j*.62,-8.18,.05]],.47,.76,[0,1,0])
   }
   if(fork)m.loft(gold,[[149.56,2.01,2.16,-10,s*3.36],[151.1,2.24,2.25,-10,s*3.36]],10)
  }
 }
 if(!hood&&hat!=='mail'&&hat!=='diadem')for(let i=0;i<11;i++){
  const u=i/10,x=u*12.4-6.2
  const fall=(short?1.93:1.43)*sin(u*PI*1.4)+rng()*.83+(hat==='bare'?0:-1.2)
  const path=[[-2.56+.55*x,180.06-.03*x*x,-1.8],[x-1.1,178.4,-7+.072*x*x],
   [x,174.6,-10+.06*x*x],[x+.79,173.25-fall,-10.83+.065*(x+.79)**2,.86],
   [x+1.46,172.25-fall,-10.9+.065*(x+1.46)**2,.48],
   [x+2.14,171.52-fall,-10.6+.068*(x+2.14)**2,.025]]
  m.cord(lock(.76+.5*rng()),path,1.44,1.02)
  m.cord(lock(1.61),path.map(([x,y,z,r])=>[x+.32,y+.18,z-.93*(r??1),r]),.147,.12)
 }
 if(cut==='coil'&&!hood){
  for(let i=0;i<5;i++)m.cord(lock(.74+.13*i),steps(16,t=>[sin(t*tau)*(.92+1.18*i),
   171+cos(t*tau)*(1.22+i*1.13),13.6-i*.68+sin(t*tau*3+i)*.51]),1.39,2.7,[0,0,1])
 }
 if(cut==='braid'){
  // Three travelling locks cross over one another. The shoulder carries
  // their weight below the ear, instead of rotating the braid with the head.
  const plait=(t,k)=>{
   const a=t*18+k*tau/3,r=1.14-.52*t
   return [9.6+1.38*r*sin(a),164-26*t,-.5-22*t+1.47*r*cos(a),r]
  }
  m.bind('head','chest',(_,y)=>smoothstep(164-y,1,15))
  for(let k=0;k<3;k++)m.cord(lock(.78+.19*k),steps(35,t=>plait(t,k)),1.51,1.47)
  m.bind('chest')
  m.loft(gold,[[137.7,1.71,2,-22.7,9.6],[140,2.03,2.13,-21.61,9.6]],12)
  m.cord(lock(1),[[9.6,139,-22],[9.5,136,-23],[8.88,132,-22,.13]],1.64,1.48)
  m.bind('head')
 }
}

function headwear(m,{cut,hat,dye,accent}){
 const fold=(p,a,j)=>{
  p[1]+=.72*sin(a+.4)+.36*sin(a*3+.2*j)
  p[3]*=.92+.16*cos(a*14+.53*j)
 }
 if(hat==='hood'||cut==='veil'){
  const cloth=hat==='hood'?dye:ivory
  const tucked=hat==='cap'||hat==='scarf'
  const rim=t=>.88+.33*sin(t*PI)-.8*t**6
  const arc=(u,t)=>{
   const a=rim(t)+u*(tau-2*rim(t)),r=11+6*(1-t)**3+.61*sin(11*a+t*2)-(tucked?2*t**5:0)
   return [sin(a)*r,148+t*28-3*cos(a),1.2-r*1.26*cos(a),.89+.21*sin(11*a+t*2)]
  }
  m.grid(cloth,33,10,(i,j)=>arc(i/32,j/9))
  if(!tucked)m.loft(cloth,[[172,11.69,14],[177,10.72,13],[181,8.92,10],[183,5,6],[183.6,.76,1]],32,fold)
  for(const s of sides)m.cord(ivory,steps(12,t=>arc(s<0?0:1,t)),.57,.62)
  if(hat==='hood')return
 }
 if(hat==='bare')return
 if(hat==='diadem'){
  const w=cut==='veil'?13.1:11.25
  m.loft(gold,[[171.66,w,w+1],[172.2,w+.35,w+1.4],[174.71,w,w+1.18],[175.16,w+.2,w+1.37]],36)
  for(let i=0;i<12;i++){
   const a=tau*i/12
   const point=(s,h,r=0)=>[(w+r)*sin(a+s),h,(w+1.18+r)*-cos(a+s)]
   const height=i===0?181:i%2?177.1:179
   m.grid(gold,5,3,(j,k)=>point((j-2)*[.132,.069,.006][k],[174.4,176,height][k],.31*cos(j*PI/2-PI)))
   m.oval(gilt,...point(0,height),.54,.62,.54,6,3)
   m.oval(metal+accent,...point(0,173.51,.45),1.02,1.18,1.02,8,4)
  }
  return
 }
 if(hat==='mail'){
  m.loft(metal+0x91a1af,[[171,10.64,12.4],[175,10.9,12.34],[178.5,9.6,11],
   [181.4,6.53,7.68],[183,1,1]],28,(v,a)=>{v[3]*=.84+.17*cos(8*a)})
  m.loft(gold,[[170.7,10.97,12.6],[171.5,11.44,12.99],[173.61,11.25,12.73]],32)
  for(const s of sides){
   m.cord(metal+0x455363,[[9.22*s,173,-4.35],[9.47*s,166,-4.51],[8.79*s,159.2,-4.83,.86],[7.44*s,156,-6,.22]],1.47,3.86)
   m.cord(gold,[[8.1*s,171,-7.18],[8.28*s,166,-7.3],[7.82*s,159,-7.3,.81],[7.44*s,156,-6,.18]],.42)
  }
  m.cord(gold,[[0,169.86,-12.7,.3],[0,172,-12.83],[0,178,-11.36],[0,182,-6],[0,183,0]],1.19,.53)
  for(let i=-5;i<=5;i++)m.oval(gilt,11.4*sin(i*.32),172,-13*cos(i*.32),.37,.37,.37,5,3)
  return
 }
 if(hat==='hat'){
  m.loft(dye,[[172.2,10,12],[173,18.61,20],[174.2,19.12,20.6],[174.6,12.29,14],
   [177.38,11.54,13],[182.48,9.48,11,1,-2],[183.27,6,7,1,-2]],32,(v,a,j)=>{
    fold(v,a,j)
    if(j===1||j===2)v[1]+=1.72*cos(2*a+.6)+sin(a*3)*.36
   })
  m.loft(leather,[[174.1,12.56,14.21],[176.91,12.07,13.54]],28,fold)
  m.oval(gold,9,175,-10,1.9,1.78,1.17)
 }else{
  const scarf=hat==='scarf'
  m.loft(dye,[[171.3,10.54,12.36],[174,11.29,12.71],[176,scarf?11.06:13,12.83,0,-1],
   [179,scarf?9.74:12.6,11.81,1,-1.61],[181.36,8.76,9.2,2,-1.75],[182.4,3,4,2,-1.68]],32,fold)
  m.loft(accent,[[171.4,10.61,12.51],[172,10.93,12.81],[174.7,11.56,13.07]],32,fold)
  m.loft(scarf?ivory:gold,[[171.46,10.8,12.71],[172.13,11.01,12.98]],32,fold,false)
  if(scarf){
   m.oval(dye,-6.1,170.56,10.18,3,3.6,3)
   for(const s of sides)m.cord(dye,[[-6,171,11],[-8+s,164,13],[-8+3*s,155,14],[-5+4*s,151,13,.21]],2.14,.92)
  }else{
   m.oval(gold,-6.62,173.72,-10.45,1.63,1.73,1)
   m.oval(metal+dye,-6.62,173.72,-11.17,1.04,1.23,.73)
  }
 }
}

// A shared skeleton keeps the head, clothes and jewellery together in a
// single draw. Only the lid and lower face coordinates change during speech.
export function portrait(body,cloth,p){
 const rig=Object.fromEntries(body.skeleton.bones.map(b=>[b.name,0]))
 const m=new Tailor(rig)
 let seed=713
 for(const ch of p.name)seed=Math.imul(seed^ch.charCodeAt(0),16777619)
 const rng=streetRandom(seed)
 const lids=[],jaw=[],brows=[]
 m.bind('head')
 sculpt(m,p,rng,{
  lid:(i,w)=>lids.push([i,m.positions[i+1],m.positions[i+2],w*.01]),
  jaw:(i,w,corner=0)=>{if(w||corner)jaw.push([i,m.positions[i+1],w*.01,corner*.006])},
  brow:(i,w)=>brows.push([i,m.positions[i+1],w*.007])
 })
 coiffure(m,p,rng)
 headwear(m,p)
 regalia(m,p)
 mantle(m,p)
 const full=m.finish()
 const mesh=new T.SkinnedMesh(full,cloth)
 mesh.bind(body.skeleton,body.bindMatrix)
 mesh.name=p.name+' portrait'
 mesh.receiveShadow=true
 mesh.boundingSphere=body.boundingSphere.clone()
 body.add(mesh)
 const pos=full.attributes.position
 const delay=rng()*3,period=3.21+1.17*rng()
 let blink=0,open=0,concern=0
 return {mesh,full,express(t,speaking,fear){
  const beat=(t+delay)%period
  const b=smoothstep(beat,0,.071)*(1-smoothstep(beat,.088,.197))
  const a=speaking?(.49+.27*sin(21*t)+.21*sin(32*t)) * smoothstep(sin(t*3.1),-.89,-.38):.63*smoothstep(fear,.44,1)
  const stress=smoothstep(fear,.22,.97)+(speaking?.29*(.5+.5*cos(t*6)):0)
  if(b===blink&&a===open&&stress===concern)return
  for(const [i,y,z,w] of lids){
   pos.array[i+1]=y+w*b
   pos.array[i+2]=z-.003*b
  }
  for(const [i,y,w,corner] of jaw)pos.array[i+1]=y-w*a-corner*stress
  for(const [i,y,w] of brows)pos.array[i+1]=y+w*stress
  pos.clearUpdateRanges()
  pos.addUpdateRange(0,jaw.at(-1)[0]+3)
  pos.needsUpdate=true
  blink=b;open=a;concern=stress
 }}
}

// The silk lining and woven edging follow the same folds as the wool.
// Each house has a different clasp set into the enamel of its own seal.
function mantle(m,{dye,accent,role,house,kind}){
 m.bind('chest')
 const court=role==='court',merchant=role==='market'
 const warp=(p,a,j)=>{
  const f=sin(a*9+.32*j)+.48*sin(a*16-.52*j)
  p[1]+=sin(2*a+j*.27)*.96+sin(a)*1.13
  p[2]-=.71*f*cos(a)
  p[3]*=.97+.23*f
 }
 const collar=court?dye:merchant?accent:ivory
 m.loft(collar,[[144,16,13],[147,16.36,13.6],[149,14,12.6,0,0,.55],
  [151.2,14.4,12.39],[152,12.5,11.29,0,0,.62],[154.35,11.2,10.64],[154.81,8.15,8.23]],28,warp)
 if(!court&&!merchant){
  for(const s of sides)m.cord(ivory,[[s*7,150,-11],[1.42,146,-14],[s*3,141,-15],[s*3.4,137+s*2,-15.94,.21]],2.34,.71)
  m.oval(accent,1.42,146,-14,2.52,2.29,1.45)
  return
 }
 if(court){
  const fabric=[accent,gold,dye,dye,dye,dye,dye,accent,gold,dye,dye]
  const folds=[[133,30,19],[133.89,30.1,19.2],[134.36,30,19],
   [136.71,29,18.69],[139.41,28.51,18.53],[143.56,27.46,17.7],
   [146,24.55,16.48],[147.74,21.2,15],[148.72,19.46,14],[150.12,16,12.8],[153,11.5,10.7]]
  // Let the outer cloth ride up with each shoulder when arms rise.
  const sleeve=x=>smoothstep(abs(x),16,30)*.72
  m.loft((i,j)=>fabric[j],folds,40,(p,a,j)=>{
   m.bind('chest',a<PI?'arm1':'arm-1',sleeve)
   warp(p,a,j)
   p[1]+=(7.39-.24*j)*sin(a)**2
   p[0]+=(kind==='smith'?6.24:3.49)*sin(a)**3*sin(PI*(j+2)/13)
   p[2]-=cos(a)*.63
   p[3]*=1+.15*cos(a*14+j*.3)
  })
  m.bind('chest')
  const band=[0,.17,.32,.54,.71,.87,.91,.92,.96,.97,1]
  m.grid((i,j)=>j===7||j===8||i===1||i===23?accent:j===9?gold:dye,25,band.length,(i,j)=>{
   const t=band[j],u=i/12-1,f=sin(u*19+2*t)+.44*cos(u*34-t)
   return [u*(23+8*t),146-(90-8*u*u)*t+f*.74,16+15*t-8*u*u+2.42*f,.92+.26*f]
  })
  for(const s of sides){
   m.cord(gold,steps(11,t=>[s*15*t,133+9.8*t*t,-21.22+4.1*t*t]),.36)
   m.oval(gold,s*15,143,-17.12,2.7,2.67,1.3)
   m.oval(metal+accent,s*15,143,-18.07,1.62,1.68,1.21)
  }
 }else{
  const path=[[-16,148,-9],[-12,143,-14],[-6,136,-17],[0,129,-18.61],[7,119,-15.8],[13,111,-12.7],[15,105,-10.71]]
  m.grid(i=>i===1||i===7?gold:i===2||i===6?dye:accent,9,path.length,(i,j)=>{
   const u=i/4-1,[x,y,z]=path[j]
   return [x+4.42*u,y+3.27*u,z-.94+u*x*.17+.52*u*u,.88+.13*sin(u*8)]
  })
 }
 const y=court?132:129,z=court?-21.63:-20.28
 m.oval(gold,0,y,z,4.04,4.12,1.46,14)
 m.oval(metal+accent,0,y,z-.91,3.39,3.4,.93,14)
 const stripe=(a,b,c,d)=>m.cord(gilt,[[a,y+b,z-1.91],[c,y+d,z-1.91]],.27,.26,[0,0,1],5)
 if(house==='march'){
  for(const s of sides)stripe(-1.61*s,-1.77,1.53*s,1.83)
 }else if(house==='keel'){
  stripe(-1.88,-1.1,1.88,-1.1);stripe(0,-1.1,0,2);stripe(0,2,1.51,-.41)
 }else for(let i=0;i<4;i++)stripe(-2*cos(i*PI/4),-2*sin(i*PI/4),2*cos(i*PI/4),2*sin(i*PI/4))
}

// Personal details from the realm book. Leave the centre of the lens
// clear, with a crescent of reflected sky along the lower rim.
const readers=['Jan Sedge','Bess Flint','Iris Quill','Colm Rust','Giles Fir','Tom Little','Vanna Tin']
const plumes=['Lord Alder','Lady Vey','Ames Drake','Hart Oxley','Odo Penn','Silke Haw','Hester Wick']
function regalia(m,{name,hat}){
 if(readers.includes(name)){
  const rim=(s,a)=>[s*(3.53+2.29*sin(a)),166.49+2.27*cos(a),-11.1+.53*sin(a)]
  for(const s of sides){
   m.cord(gold,steps(20,t=>rim(s,t*tau)),.139,.138,[0,0,1],5)
   m.cord(0x2b5e1df,steps(6,t=>rim(s,PI+.23+t*.83)),.19,.16,[0,0,1],5)
   m.cord(gold,[[s*5.74,166.5,-10.51],[s*7.57,166.78,-8.89],[s*8.93,166.41,-3],[s*8.71,166,0]],.128,.12,[0,1,0],5)
  }
  m.cord(gold,[[-1.27,166.55,-11.61],[-.62,167.16,-12.06],[.62,167.16,-12.06],[1.27,166.55,-11.61]],.16,.15,[0,1,0])
 }
 if(!plumes.includes(name))return
 const root=hat==='hat'?11:8.69
 const vane=(t,u)=>[root+t*(9+1.4*t)+u*2.7,173+17*t-3*t*t-1.94*u,-8.36+16*t*t+1.4*u]
 for(const s of sides)m.grid(s>0?0x962829:0xbd412e,4,24,(i,j)=>{
  const t=j/23,u=i/3*s*sin(PI*t)**.72
  return [...vane(t,u*(j%5===0?.61:1)),1-.33*abs(u)+.19*cos(j*3)]
 })
 m.cord(gold,steps(14,t=>[...vane(t,0),1-.89*t]),.24)
 m.oval(gold,root,173,-8.34,1.42,1.64,1.14)
}
