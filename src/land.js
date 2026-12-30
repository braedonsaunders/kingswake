import {sides,iron,brass,oak,tau} from './portsMason.js'
import {hash} from './timbers.js'
import {log,boulder,cabin,grey,peeled,sign,bench,campfire,canoe,paddle} from './backwoods.js'
import {well} from './farmYard.js'
import {each,rails,wheelOff,washing,garden,woodstack,frameHouse,lean} from './wayKit.js'
import {living,weeds} from './wayside.js'

const paint=[0xb04c32,0xc7ac79,0xf2e6c8,0x889f96,0x8091a3,0xd8c5ac]
const wall=s=>s.land.id==='rose'?0xd88d88:s.land.id==='mackey'?0xeedfc5:s.log?(s.seed%2?grey:peeled)[0]:paint[s.seed%paint.length]
const ridge=s=>1.65+.25*(s.seed%4)
export function distant(b,s){
 const H=s.house,{w,d,h}=H,m=b.at(H.x,H.y,H.z),X=w/2+.45,Z=d/2+.5
 m.box('plain',wall(s),0,-.5,0,w,h+.5,d)
 for(const f of sides){
  const n=m.at(0,0,0,f>0?0:Math.PI)
  n.face('plain',0x6d5744,[-X,h-.2,Z],[X,h-.2,Z],[X,h+ridge(s),0],[-X,h+ridge(s),0])
  n.face('plain',wall(s),[w/2,h,d/2],[w/2,h,-d/2],[w/2,h+ridge(s),0])
  n.panel('lit',0xffcb92,2.2,.85,d/2+.01,1,1.1)
  b.box('plain',0x867056,f*6,-.1,7,5,1,.1)
 }
 m.box('plain',0x857566,w/2-.7,h,-.4,.7,ridge(s)+1,.7)
 m.panel('plain',0x241910,0,0,d/2+.02,1.8,2.2)
 if(s.land.kind==='tower'){
  for(const f of sides)for(const q of sides)b.box('plain',oak,5.3+f*1.22,0,-3.6+q*1.22,.17,10,.17)
  b.box('plain',grey[1],5.3,9.85,-3.6,2.6,1.18,2.6)
  b.box('plain',oak,5.3,12,-3.6,3,.2,3)
 }else b.box('plain',0x836043,5.3,-.1,-3.6,5.8,1.7,2.6)
}
function table(b,x,z,w=2,h=.85){
 for(const f of sides)for(const q of sides)b.box('oak',0x694425,x+f*(w/2-.16),-.09,z+.29*q,.11,h+.04,.11)
 each(4,i=>b.box('oak',peeled[i],x,h-.09,z+(i-1.5)*.21,w,.09,.2))
 b.box('oak',oak,x,.26,z,w-.25,.1,.1)
}
function loads(b,seed){
 each(4,j=>each(4-j,i=>{
  const y=.16+j*.31,z=(i-(3-j)/2)*.36
  log(b,[-2.8+.24*hash(j,i),y,z],[2.9-.4*hash(i,j),y,z],.18,{tint:grey[(i+j+seed)%4]})
 }))
 for(const f of sides)b.box('oak',grey[2],f*2,-.1,.77,.17,1.66,.17)
}
function kiln(b,lit){
 b.round('rock',0x584d40,0,-.15,0,1.54,1.12,1.32,18)
 b.round('rock',lit?0x4a3d34:0x717245,0,.96,0,1.33,1.04,.42,18)
 b.round('brick',0x805948,0,2,0,.34,.56,.31,10)
 each(18,i=>{const a=tau*i/18
  if(i)b.at(0,0,0,a).beam('oak',grey[i%4],[0,0,1.59],[0,1.86,.66],.09,.1)
 })
 b.box('plain',0x241b19,0,0,1.53,.58,.51,.11)
 if(lit){b.effect('smoke',0,2.54,0,.36,.56);b.fire(0,.06,1.61,.46,.32)}
}
function houseInside(m,s){
 const {w,d}=s.house,X=w/2,Z=d/2,k=s.land.kind
 table(m,0,-Z+.63,3.7)
 for(const y of [1.32,1.98]){
  m.box('oak',oak,0,y,-Z+.34,3.66,.06,.4)
  each(6,i=>m.put(['bottle','mug','pot','basket'][(i+s.seed+Math.round(y*4))%4],(i-2.5)*.55,y+.06,-Z+.39,i*.35,.73))
 }
 m.box('plain',0xe8dab6,.18,.85,-Z+.76,.65,.012,.38)
 m.put('mug',-.7,.85,-Z+.84,.4,1)
 m.lamp(1.25,1.31,-Z+.78,.9)
 m.box('brick',0x7a503a,X-.7,0,-.4,.96,1,1.3)
 m.box('plain',iron,X-.7,.98,-.4,1,.08,1.32)
 if(!s.log)m.box('plain',iron,X-.7,1,-.65,.34,s.house.h*.6-.96,.34)
 m.put('stockpot',X-.68,1.06,-.12,0,.9)
 m.box('plain',iron,X-.72,.16,.263,.61,.58,.04)
 m.fire(X-.72,.22,.29,.38,.34)
 if(s.land.action.type==='bed'){
  m.put('bed',-X+1,0,0,0,1)
  if(k==='camp'){
   for(const f of sides)for(const q of sides)m.box('oak',oak,-X+1+f*.56,0,q*1.04,.09,2,.09)
   m.box('oak',oak,-X+1,1.44,0,1.18,.14,2.18)
   m.put('bedroll',-X+1,1.58,0,0,1)
  }
 }else{
  m.put('crate',-X+.98,0,-.6,.07,1.05)
  m.put('barrel',-X+1,0,.58,.15,1)
  m.put('broom',-X+.46,0,1.16,.25,1,null,0,-.14)
 }
}
function work(b,s){
 const k=s.land.kind,m=b.at(s.counter,0,3.6)
 if(s.awning){
  for(const f of sides){
   m.box('oak',oak,f*1.64,-.1,0,.14,2.94,.14)
   m.beam('oak',oak,[f*1.64,1.96,0],[f*1.64,2.5,f*.83],.09,.11)
   m.beam('oak',oak,[f*1.64,2.78,0],[f*1.64,2.36,1.25],.12,.11)
   each(11,i=>{
    const x=(i-5)*.35,c=i%2?s.dye:0xe6d6b9
    m.beam('canvas',c,[x,2.86,0],[x,2.37,f*1.38],.351,.04)
    m.box('canvas',c,x,2.19,f*1.38,.351,.19,.028)
   })
  }
 }
 table(m,0,0,2,.82)
 if(s.land.id==='the-good-weight'){
  m.box('oak',oak,0,.81,0,.068,.98,.068)
  m.beam('brass',brass,[-.62,1.81,0],[.62,1.46,0],.047)
  for(const f of sides){
   m.cord([[f*.64,1.64-.18*f,0],[f*.64,1.16-.18*f,0]],.012)
   m.round('brass',brass,f*.64,1.16-.18*f,0,.27,.047,.27,12)
  }
  m.put('cat',.62,1.03,0,.22,.91)
 }else if(k==='office'||k==='print'||k==='depot'){
  m.put('books',.61,.82,.04,.03,.85)
  m.box('plain',0xf1dfa9,-.24,.82,.03,.78,.02,.5)
  m.put('bottle',-.77,.82,-.08,.13,1)
 }else if(k==='smithy'){
  m.put('anvil',.04,.82,0,0,.68)
  m.put('hammer',-.64,.83,0,.06,1)
  for(const f of sides)m.box('plain',iron,.7,.83,f*.12,.38,.1,.08)
 }else if(k==='yard'||k==='mill'){
  each(3,i=>m.box('oak',peeled[i],.07*i,.82+.06*i,0,2.9,.058,.33))
  m.put('axe',-.82,1,0,.9,.83)
 }else if(k==='house'){
  m.round('plain',iron,0,.82,0,.36,.09,.36,18)
  each(4,i=>m.round('plain',0xe4b56c,.16*(i%2?1:-1),.91,.14*(i>1?1:-1),.12,.036,.11,12))
  m.put('basket',.65,.82,0,.34,.95)
  m.put('mug',-.72,.82,.12,.25,1)
 }else{
  m.put('bottle',.76,.82,-.05,.4,1)
  m.put('mug',-.72,.82,.06,.3,1)
  m.box('plain',0xe5d5a9,0,.82,0,.74,.016,.43)
  each(5,i=>m.box('plain',iron,.02,.837,(i-2)*.06,.44,.004,.01))
 }
}
function* yard(kit){
 const {site:s,b,ground,lights}=kit,{house:H,seed,dye}=s,{w,d,h}=H,X=w/2,Z=d/2,k=s.land.kind,m=b.at(H.x,H.y,H.z)
 const holes=[{side:'f',kind:'open',at:0,w:H.doors[0].w,y0:0,y1:2.28},...['f','f','b','l'].map((side,i)=>({side,kind:'window',at:i>1?0:(X-1.22)*(i?1:-1),w:.96,y0:.9,y1:2.02,dye}))]
 const opts={w,d,h,holes,seed,rise:ridge(s),lit:true}
 if(s.log)cabin(m,{...opts,tints:seed%2?grey:peeled,chimney:{x:X-.7,z:-.72,wide:.6,deep:.62,from:1.03}})
 else{
  yield* frameHouse(m,{...opts,wall:wall(s),dye,chimneys:[[X-.7,-.4,.9]]})
  // Clapboards face out. Line the room and frame the openings from inside.
  for(const [side,L,D,a] of [['f',w,Z,0],['b',w,Z,Math.PI],['l',d,X,-Math.PI/2],['r',d,X,Math.PI/2]]){
   const panel=m.at(0,0,0,a).at(0,0,D-.065),fill=(x0,x1,y0,y1)=>{
    if(x1>x0&&y1>y0)panel.box('oak',0xb99368,(x0+x1)/2,y0,0,x1-x0,y1-y0,.13)
   }
   let x=-L/2
   for(const o of holes.filter(q=>q.side===side).sort((u,v)=>u.at-v.at)){
    const l=o.at-o.w/2,r=l+o.w
    fill(x,l,0,h);fill(l,r,0,o.y0);fill(l,r,o.y1,h)
    if(o.kind==='window'){
     panel.at(o.at,o.y0,0,Math.PI).panel('lit',0xffd9a1,0,0,0,o.w,o.y1-o.y0)
     panel.box('oak',oak,o.at,o.y0,-.08,.05,o.y1-o.y0,.15)
     panel.box('oak',oak,o.at,(o.y0+o.y1)/2,-.08,o.w,.05,.15)
    }
    x=r
   }
   fill(x,L/2,0,h)
  }
  m.box('oak',0x795437,0,h-.04,0,w,.12,d)
  each(24,i=>m.box('oak',peeled[i%4],0,-.05,-Z+(i+.5)*d/24,w,.054,d/24-.01))
 }
 yield
 houseInside(m,s)
 m.lamp(-1.26,2.35,Z+.38,.85)
 lights.push({x:H.x,y:2,z:H.z-.8,power:15},{x:H.x-1.26,y:2.1,z:H.z+Z+.48,power:9})
 if(s.land.id==='south-shore-fiddle'){
  for(const f of sides)for(let i=0;i<4;i++){
   const u=f*(1.2+i*.51)
   m.cord([[u,h-.1,0],[u,1.81,0]],.011)
   m.box('oak',peeled[i],u,1.72,0,.22,.64,.054)
   m.tube('oak',peeled[i],[[u,1.71,0],[u,1.93,0]],.19,9)
  }
 }
 if(k==='dairy'){
  const wheel=m.at(0,2.99,Z+.31)
  wheel.tube('plain',0xe7af51,[[0,0,-.09],[0,0,.09]],.42,16)
  for(const f of sides)wheel.box('plain',iron,.24*f,.18,-.12,.035,.41,.045)
 }
 if(k==='school'){
  frame(m.at(0,h,0),0,Z+.31,1.38,.78,oak)
  m.put('bell',0,h+.14,Z+.31,0,1.23)
  m.box('oak',dye,0,h+.78,Z+.31,1.67,.14,.85)
 }
 if(s.land.id==='the-yellow-flag'||s.land.id==='the-black-bag'){
  m.put('bell',1.27,1.76,Z+.22,0,.84)
  m.box('oak',oak,1.22,2,Z+.17,.06,1.91,.08)
  m.box('canvas',0xe8b340,1.81,3.11,Z+.19,1.19,.71,.04)
 }
 if(s.land.id==='five-oclock-house'){
  wheelOff(m,0,2.9,Z+.14,.59,{tone:0xeadcb1,spokes:12})
  m.beam('plain',iron,[0,3.5,Z+.28],[.18,3.23,Z+.28],.07)
  m.beam('plain',iron,[0,3.5,Z+.28],[0,3.99,Z+.28],.065)
 }
 m.put(seed%2?'pumpkin':'bucket',-X+.48,-.12,Z+.63,.33,1)
 for(const f of sides){
  rails(b,ground,f<0?[[-8.6,7],[-3,7]]:seed%2?[[4,7],[8.6,7]]:[[8.6,1.5],[8.6,7]],{seed:seed+f,rows:k==='yard'?[.62,1.05]:undefined})
 }
 if(s.board){
  const post=b.at(-3.2,0,7)
  post.box('oak',grey[1],0,-.25,0,.18,1.86,.18)
  sign(kit,s.name,{x:-3.2,y:1.94,z:7,w:3.5,h:.62,px:104,size:.5})
 }else sign(kit,s.name,{x:H.x,y:2.64,z:H.z+Z+.22,w:3.83,h:.47,px:96,size:.65,double:false})
 work(b,s)
 yield
 const n=b.at(5.3,0,-3.6)
 if(k==='school'){
  blackboard(n.at(0,0,-.7),seed)
  for(const f of sides)bench(n,f*1.51,0,.72,Math.PI,2.22)
 }else if(k==='rink'){
  n.box('lime',0xe1dcca,0,0,0,6,.09,2.82)
  for(const f of sides){
   n.box('oak',dye,f*2.94,0,0,.14,.52,2.94)
   n.box('oak',grey[1],0,0,f*1.41,5.96,.4,.1)
   for(let i=0;i<3;i++)n.round('plain',[0x355384,0xe6d9b4,0xbd4535][i],f*1.77,.092+i*.008,0,.93-.3*i,.008,.93-.3*i,24)
   n.round('rock',grey[1],.8*f,.09,f*.3,.26,.18,.24,14)
   n.box('plain',dye,.8*f,.27,f*.3,.23,.09,.071)
  }
 }else if(k==='brickworks'){
  kiln(n.at(-1.56,0,0),true)
  each(9,j=>each(6,i=>n.box('brick',j%2?0x9e503b:0xb35d4b,.33+.45*i,j*.18-.04,0,.435,.174,2.1)))
  n.put('wheelbarrow',1.3,0,1.56,.32,1)
 }else if(s.land.id==='twelve-axes'){
  frame(n,0,0,5.61,2.12,oak)
  n.box('oak',grey[1],0,1,0,5.62,.19,.15)
  each(11,i=>n.put('axe',(i-5)*.45,1.06,.13,0,.87,null,0,.31))
 }else if(k==='dairy'){
  for(const f of sides){
   table(n,1.43*f,0,2.46)
   each(3,i=>n.round('plain',0xd59c44,1.44*f+.72*(i-1),.85,0,.33,.25,.33,14))
  }
  n.put('bucket',0,0,.62,.23,1.28)
 }else if(k==='office'||k==='depot'){
  lean(n,[-3.18,3.29,-1.73],[3.18,2.69,1.73],{seed})
  for(const f of sides)for(const q of sides)n.box('oak',oak,f*2.81,-.12,q*1.43,.19,3.12-.26*f,.19)
  each(5,i=>{
   n.put(i%2?'chest':'crate',(i-2)*1.07,0,-.46,.07*i,1)
   if(i%2===0)n.put('sack',(i-2)*1.08,0,.61,-.4,1)
  })
 }else if(k==='tower')watch(n,seed,true)
 else if(k==='print'){
  table(n,0,0,3.4)
  frame(n,0,-.08,1.76,2.66,dye)
  n.round('plain',iron,0,1.27,0,.11,1.77,.11,8)
  n.box('oak',oak,0,1.24,0,1.42,.21,.81)
  n.box('oak',oak,0,2,0,2.03,.1,.13)
  for(const f of sides)each(9,i=>n.box('lime',0xf1e6cb,f*1.24,.86+.035*i,0,.63,.033,.52))
 }else if(s.land.id==='flour-by-the-turn'){
  for(const f of sides)n.put('sack',f*2.4,0,1.2,.4,1.7)
  n.round('rock',0xbba992,0,0,1,.53,.52,.53,14)
 }else if(k==='tannery')drying(n,seed)
 else if(s.land.id==='the-second-number-one'){
  table(n,0,0,3.1)
  for(const f of sides){
   n.box('oak',peeled[1],f*.75,.39,.12,1.38,.36,.71)
   n.box('brass',brass,f*.75,.53,.54,.21,.052,.06)
   n.put('hammer',f*.76,.85,0,.12,1)
   sign(kit,'1',{x:5.3+f*.75,y:.63,z:-3,w:.16,h:.15,double:false,px:64})
  }
 }else if(s.land.id==='the-pitch-pot'){
  for(const f of sides)n.box('oak',grey[1],f*1.62,-.11,0,.17,.89,1.31)
  kit.part(m=>canoe(m,{L:5.63,B:1.32,D:.64}),5.3,1.44,-3.6,Math.PI/2).rotateZ(Math.PI)
  campfire(n,1.97,0,1.12,.62)
  n.put('stockpot',1.97,.31,1.12,0,.81)
 }else if(k==='shed'){
  each(6,i=>n.put('barrel',-2.38+i*.96,0,0,i,1.34-i*.15))
  n.put('tub',1.41,0,1,.14,1.22)
  wheelOff(n,-1.2,0,.85,.48,{lie:1.58})
 }else if(['the-blue-door','a-button-short'].includes(s.land.id))washing(n,()=>0,[-2.7,0],[2.7,0],{seed,n:8})
 else if(k==='farm'){
  garden(b,ground,5.3,-3.6,5.9,3.35,{seed})
  n.box('oak',oak,0,0,0,.1,2.24,.1)
  n.box('canvas',dye,0,1.05,0,.53,.83,.3)
  n.box('canvas',dye,0,1.65,0,1.72,.21,.18)
  n.round('canvas',0xc3a577,0,1.87,0,.23,.41,.2,9)
  n.put('hat_straw',0,2.24,0,.4,1.25)
 }else if(['kiln','lime','brickworks'].includes(k)){kiln(n.at(-1.7,0,0),true);kiln(n.at(1.7,0,0),false)}
 else if(k==='yard'||k==='mill'){
  loads(n.at(0,0,-.69),seed)
  each(10,j=>each(3,i=>n.box('oak',peeled[(j+i)%4],0,.09*j,.36+i*.36,5.6,.087,.34)))
 }else if(k==='smithy'||k==='inn'||k==='sugar'){
  for(const f of sides)for(const q of sides)n.box('oak',grey[0],f*2.8,-.15,q*1.25,.19,3.24-f*.36,.19)
  lean(n,[-3.1,3.4,-1.6],[3.1,2.59,1.6],{seed})
  if(k==='smithy'){
   n.box('brick',0x864d3f,-1,0,0,2.4,1,1.6)
   n.box('brick',0x934e39,-1,.91,-.54,1.22,3.62,.75)
   n.fire(-1,1,.2,.92,.73);n.effect('smoke',-1,4.6,-.54,.32,.46)
   n.put('barrel',1.6,0,0,0,1.2)
  }else if(k==='sugar'){
   for(const f of sides){
    campfire(n,f*1.23,0,0,.78)
    n.put('stockpot',f*1.23,.53,0,0,1.4)
    n.effect('smoke',f*1.23,1.16,0,.42,.18)
    n.put('bucket',f*2.22,0,.61,0,1)
   }
  }else{loads(n,seed);n.put('sack',1.7,0,1.1,.2,1.2)}
 }else{
  woodstack(n,0,0,-.6,0,5.1,{seed})
  if(k==='camp')washing(n,()=>0,[-2.6,1],[2.6,1],{seed})
  else each(5,i=>n.put(['crate','barrel','sack','basket','wheelbarrow'][(i+seed)%5],(i-2)*1.12,0,.74,i*.25,.94))
 }
 weeds(b,ground,23,i=>[i%2?-8.8:8.8,-7+hash(i,seed)*14],seed,.62)
 const noise={mill:'saw',yard:'saw',smithy:'hammer',camp:'chop',inn:'horse',print:'page',depot:'creak',shed:'hammer'}[k]
 const at={...kit.toWorld(s.counter,3.6),y:s.y+1}
 let next=2+seed%5
 return living(kit,{update({dt,d,g}){
  if(!noise||d>38||g.talking||g.stilled)return
  next-=dt
  if(next>0)return
  next=6+kit.rng()*8
  g.sound?.emit?.(noise,{v:.36,rate:.93+kit.rng()*.16,at})
  if(noise==='hammer')g.sound?.emit?.(noise,{v:.29,rate:1.05,delay:.92,at})
 }})
}
function wagon(b,s){
 const id=s.land.id,broken=id==='the-red-wheel'||id==='the-limping-coach',bare=id==='the-stage-left-early'
 for(const f of sides){
  b.box('oak',grey[0],f*1.06,.54,0,.16,.16,1.7)
  for(const q of sides)if(!bare&&(!broken||f!==1||q!==1))wheelOff(b,f*1.06,0,q*.84,.62,{tone:s.dye})
  b.box('oak',oak,0,.65,f*.56,3.22,.13,.12)
  each(3,i=>b.box('oak',grey[(i+s.seed)%4],0,.84+i*.19,f*.64,3.22,.174,.09))
  for(const q of sides)b.box('oak',s.dye,f*1.33,.69,q*.7,.13,.86,.1)
 }
 each(6,i=>b.box('oak',peeled[i%4],0,.76,(i-2.5)*.21,3.24,.08,.202))
 b.put('sack',.65,.85,0,0,1)
 b.put('crate',-.64,.85,0,.2,1)
 if(bare){
  for(const f of sides)each(3,i=>b.box('oak',grey[i],f*1.06,i*.18,0,.52,.182,1.54))
  b.box('oak',oak,.7,1.21,0,.72,.26,.83)
  wheelOff(b,.7,1.47,.26,.26,{tone:brass,tyre:iron})
 }else if(broken)wheelOff(b,1.51,0,1.26,.58,{lie:1.56,tone:0xae3c2a})
 if(id==='camp-on-wheels'||id==='freight-only'){
  for(const f of sides){
   frame(b.at(1.38*f,0,0,Math.PI/2),0,0,1.21,2.13,oak)
   b.beam('canvas',0xe8dbb9,[0,2.04,.82*f],[0,2.56,0],3.41,.065)
  }
  b.round('plain',iron,.86,1.44,-.22,.11,1.72,.11,9)
  b.round('plain',iron,.86,3.16,-.22,.17,.09,.17,8)
 }else if(id==='the-last-passenger'){
  b.box('canvas',s.dye,-.64,1.5,0,.48,.61,.39)
  b.round('canvas',0xdcb27b,-.64,2.12,0,.21,.36,.21,9)
  b.put('hat_straw',-.64,2.44,0,.2,1.21)
 }else if(id==='the-tinkers-cart'){
  frame(b,0,0,2.72,2.23,oak)
  each(9,i=>b.put('mug',(i-4)*.29,1.94,.07,.15,1))
 }else if(id==='check-the-brake')boulder(b,-.41,.13,.84,.57,.44,.48,{seed:s.seed})
 else if(id==='the-broken-yoke')b.beam('oak',oak,[1.33,.71,0],[2.12,2.11,0],.12)
}
function antler(b){
 const points=[[-.17,.35,0],[.22,.65,.03],[.66,.67,.06],[1.08,.85,0],[1.32,1.27,.06]]
 b.tube('plain',0xe5d2af,points,.057,7)
 each(4,i=>{const [x,y,z]=points[i];b.tube('plain',0xe2cead,[[x,y,z],[x-.04,y+.22,z],[x+.08,y+.46,z+.14]],.036,6)})
}
function paper(b,x,y,z){
 b.box('lime',0xeedcb3,x,y,z,.36,.48,.01)
 each(7,i=>b.box('plain',iron,x,y+.38-.044*i,z+.007,.26-.06*(i%3),.011,.005))
 b.round('brass',brass,x,y+.43,z+.013,.014,.025,.012,6)
}
function frame(b,x,z,w,h,colour){
 for(const f of sides)b.box('oak',grey[0],x+f*w/2,-.12,z,.125,h+.19,.135)
 b.box('oak',colour,x,h-.1,z,w+.22,.16,.16)
}
function drying(b,seed){
 each(3,i=>{
  const x=(i-1)*1.9,h=2.3-i*.34,w=1.64-i*.16
  frame(b,x,0,w,h,grey[1])
  const m=b.at(x,0,0),c=[0x8a5035,0xc89962,0x975a34][(seed+i)%3]
  each(9,j=>{
   const y=.42+j*(h-.58)/9,W=w*(.63+.19*Math.cos(j*.87))
   m.box('canvas',c,0,y,0,W,(h-.58)/9+.01,.06)
   if(j%2===0)for(const f of sides)m.cord([[f*W/2,y,.01],[f*w/2,y+.06,0]],.014)
  })
 })
 b.put('tub',-1.8,-.03,1,.2,1.1)
}
function blackboard(b,seed){
 frame(b,0,0,2.35,2.04,oak)
 b.box('oak',peeled[1],0,.65,0,2.4,1.37,.12)
 b.box('plain',0x2c3936,0,.74,.072,2.18,1.19,.04)
 b.box('oak',peeled[1],0,.63,.12,2.5,.1,.19)
 for(const f of sides)each(4,i=>b.beam('lime',0xf5e6d4,[f*.8+i*.09,1.05,.104],[f*.77+i*.09,1.32,.104],.024))
 wheelOff(b,0,.98,.11,.37,{tone:0xe8e4ca,tyre:null,spokes:4+seed%5})
 b.put('books',-.6,.73,.19,0,.66)
}
function pump(b){
 b.round('plain',0x365b53,0,-.06,0,.22,1.63,.16,10)
 for(const h of [.18,.88,1.36,1.57])b.round('plain',iron,0,h,0,.24,.07,.24,10)
 b.tube('brass',brass,[[0,1,0],[.32,1,0],[.55,.82,0],[.55,.69,0]],.074,8)
 b.beam('oak',oak,[-1.36,1.82,0],[1.36,1.28,0],.1,.13)
 b.put('bucket',.55,0,0,.42,1)
 b.put('tub',-.76,0,0,0,1)
}
function stall(b,s){
 const {dye,seed}=s
 frame(b,0,-.21,2.3,2.28,dye)
 for(const f of sides)b.beam('oak',oak,[1.15*f,2.41,-.7],[1.15*f,2.09,.78],.08)
 each(10,i=>b.beam('canvas',i%2?dye:0xeee3cb,[(i-4.5)*.28,2.44,-.72],[(i-4.5)*.28,2.12,.8],.28,.038))
 table(b,0,.12,2.53)
 each(3,i=>b.put(['basket','apples','sack','pot','jug'][(seed+i)%5],(i-1)*.75,.85,.12,i,.83))
}

function watch(b,seed,high){
 const h=high?9.8:4.2,r=high?1.45:.94
 for(const f of sides){
  for(const q of sides)b.beam('oak',grey[(seed+(f+1)+(q+1)/2)%4],[f*r,-.12,q*r],[f*r*.66,h,q*r*.66],.16,.17)
  const n=high?4:2
  each(n,i=>{
   const y=i*h/n,d=r*(1-i*.34/n),u=r*(1-(i+1)*.34/n)
   b.beam('oak',oak,[-d,y,f*d],[u,y+h/n,f*u],.11,.085)
   b.beam('oak',oak,[d,y,f*d],[-u,y+h/n,f*u],.11,.085)
   b.beam('oak',oak,[f*d,y,d],[f*u,y+h/n,-u],.12,.084)
  })
 }
 for(const f of sides)b.beam('oak',peeled[1],[f*.34,.03,r+.3],[f*.34,h+.5,r*.66+.3],.085)
 each(Math.floor(h*3),i=>b.box('oak',peeled[i%4],0,.2+i*.33,r*(1-i*.33*.34/h)+.3,.83,.068,.073))
 b.box('oak',oak,0,h,0,2.5,.21,2.5)
 for(const f of sides){
  for(const q of sides)b.box('oak',oak,f*1.07,h,q*1.07,.12,2.96-f*.13,.12)
  b.box('oak',grey[1],0,h+.94,f*1.07,2.2,.13,.11)
  b.box('oak',grey[3],f*1.07,h+.94,0,.13,.13,2.2)
 }
 lean(b,[-1.48,h+3.18,-1.41],[1.48,h+2.82,1.41],{seed})
 b.box('oak',grey[2],0,h+2.98,0,.09,2,.09)
 b.box('canvas',0xc44f2f,.63,h+4.25,0,1.2,.65,.035)
}
function sled(b,s){
 for(const f of sides){
  b.tube('oak',s.dye,[[-1.6,.08,.62*f],[1.33,.08,.62*f],[1.81,.21,.62*f],[1.97,.56,.62*f]],.085,7)
  for(const q of sides)b.box('oak',oak,1.21*q,0,.62*f,.14,.42,.14)
 }
 each(7,i=>b.box('oak',grey[i%4],-.13,.41,(i-3)*.218,3.25,.11,.211))
 if(s.land.id==='sap-at-a-gallop'){
  b.tube('plain',0x827967,[[-1.14,1.04,0],[1.12,1.04,0]],.52,14)
  for(const f of sides){
   b.tube('brass',brass,[[f,1,0],[1.32*f,1,0],[1.32*f,.77,0]],.065,8)
   b.tube('plain',iron,[[f*.76,1.04,0],[f*.84,1.04,0]],.54,14)
   each(10,i=>b.box('oak',grey[i%4],1.14*f,.61+i*.094,0,.06,.099,2*Math.sqrt(.27-(i*.094-.424)**2)))
  }
  b.round('plain',iron,0,1.49,0,.24,.21,.21,10)
 }else b.put('bedroll',.2,.52,0,Math.PI/2,.8)
}

function roadside(kit){
 const {b,ground,site:s}=kit,{seed,dye,land:t}=s,k=t.kind
 if(k==='cairn'){
  for(let i=0;i<7;i++)boulder(b,0,.14+.27*i,0,1.7-.19*i,.48,1.41-i*.15,{seed:seed+i,a:i*.83})
 }else if(k==='quarry'){
  each(3,j=>each(4-j,i=>b.box('rock',t.id==='mica'?0xa5a883:0xb4a39e,(i-1.5+j*.54)*.91,j*.48,j*-.46,.89,.47,.92)))
  b.put('pick',.2,.48,.3,.32,1)
  b.put('bucket',1.38,0,.91,.2,1.02)
 }else if(k==='shelf'){
  frame(b,0,0,2.16,2.14,oak)
  each(3,j=>{
   b.box('oak',peeled[1],0,j*.54+.35,0,2.17,.11,.43)
   each(6,i=>b.put(i%2?'bottle':'jug',(i-2.5)*.32,j*.54+.46,0,.61*i,.73))
  })
 }else if(k==='siding'){
  for(const f of sides){
   for(const q of sides)b.box('oak',grey[1],q*1.76,-.15,f*.61,.18,.98,.18)
   b.beam('oak',oak,[-1.72,0,.61*f],[1.72,.73,.61*f],.13)
   b.beam('oak',oak,[1.72,0,.61*f],[-1.72,.73,.61*f],.13)
   b.box('oak',grey[1],0,.73,f*.61,4.5,.14,.16)
  }
  const span=b.at(0,.86,0)
  each(9,i=>span.box('oak',grey[i%4],(i-4)*.47,0,0,.23,.13,1.84))
  for(const f of sides){
   span.box('plain',iron,0,.13,.59*f,4.43,.14,.1)
   for(const q of sides)wheelOff(span,.71*q,.23,.59*f,.32,{tone:iron,spokes:7})
  }
  span.box('oak',oak,0,.78,0,2.63,.19,1.32)
  each(3,i=>log(span,[-1.66,1.12,(i-1)*.38],[1.87,1.12,(i-1)*.38],.18,{tint:grey[i]}))
  for(const f of sides)span.box('oak',peeled[0],.63,.76,f*.63,.09,.92,.09)
 }else if(k==='ballot'){
  table(b,0,0,1.64)
  b.box('oak',dye,0,.85,0,.82,.55,.56)
  b.box('plain',iron,0,1.41,0,.49,.03,.075)
  paper(b,0,.89,.29)
 }else if(k==='lookout'){
  rails(b,ground,[[-1.63,0],[1.63,0]],{seed})
  b.box('oak',oak,0,1.21,0,2.17,.061,.45)
  b.box('lime',0xe6d2a7,0,1.28,0,.96,.01,.43)
 }else if(t.id==='the-little-switch'){
  for(const f of sides){
   b.beam('plain',iron,[-2,.14,f*.23],[2,.14,f*.23],.057)
   b.beam('plain',iron,[0,.14,f*.23],[1.67,.14,1.12+f*.23],.057)
  }
  each(10,i=>b.box('oak',grey[i%4],(i-4.5)*.41,.01,0,.16,.119,.88))
  b.box('oak',dye,.1,.27,0,1.14,.46,.46)
  for(const f of sides)for(const q of sides)wheelOff(b,q*.33,.11,f*.32,.19,{spokes:6})
  b.beam('plain',iron,[-.82,.17,.44],[-1.16,1.22,.48],.062)
  b.round('brass',brass,-1.16,1.18,.48,.09,.16,.09,8)
 }else if(k==='steps'){
  each(6,i=>b.box('oak',grey[i%4],0,-.08,.91-i*.34,2.25,.29+i*.2,.33))
  for(const f of sides){
   for(const q of sides)b.box('oak',oak,1.1*f,0,.91*q,.1,q>0?1.16:2.2,.11)
   b.beam('oak',peeled[2],[1.1*f,1.16,.91],[1.1*f,2.2,-.91],.11)
  }
  b.put('bottle',.66,.62,.22,.13,.92)
 }else if(k==='pit'){
  for(const f of sides){
   log(b,[-1.5,.15,f*.89],[1.5,.15,f*.89],.2,{tint:grey[1]})
   log(b,[1.31*f,.27,-1.11],[1.31*f,.27,1.11],.2,{tint:grey[2]})
  }
  b.box('plain',0x251c18,0,.012,0,2.56,.04,1.63)
  each(4,i=>b.box('oak',grey[i],-.87+i*.58,.46,0,.37,.1,2.21))
  b.put('sack',-.81,.56,0,0,.87)
  b.put('pick',.24,.56,0,.24,1)
  if(t.id==='holder'){
   for(const f of sides)b.beam('oak',grey[0],[1.24*f,.27,-.91],[.65*f,2.96,-.35],.16)
   b.box('oak',grey[1],0,2.82,-.35,2.13,.19,.17)
   wheelOff(b,0,2.47,-.22,.39,{spokes:7})
   b.cord([[.36,2.86,-.22],[.36,.21,-.22]],.024)
  }else if(t.id==='clay'){
   each(8,i=>b.box('rock',i%2?0xd5b18d:0x985e45,.61,.57+i*.104,-.43,1.38,.103,.65))
  }else if(t.id==='fright'){
   each(8,i=>boulder(b,1.18+hash(i,4),.16,.91-hash(i,3),.54,.57,.62,{seed:i,tint:0x893627,moss:0}))
  }
 }else if(k==='hide'){
  for(const f of sides){
   b.box('oak',grey[1],f*1.31,0,0,.12,2.16,1.62)
   b.box('oak',grey[3],0,f>0?0:1.71,-.78,2.68,f>0?1.35:.46,.12)
   b.box('oak',grey[2],f*1.01,0,.78,.62,1.34,.12)
  }
  lean(b,[-1.61,2.43,-1.1],[1.61,2.09,1.1],{seed})
  bench(b,0,0,-.46,Math.PI,1.85)
  b.put('mug',1.05,1.34,.78,.1,.73)
 }else if(k==='frame'){
  frame(b,0,0,3.74,2.58,dye)
  each(7,i=>b.box('oak',grey[i%4],(i-3)*.61,0,0,.09,2.46,.13))
  each(3,i=>b.box('oak',oak,0,i*.92+.42,0,3.67,.1,.1))
  if(t.id==='the-painted-shed')sign(kit,'HOTEL',{x:0,y:2.36,z:.17,w:3.24,h:.57,px:92})
 }else if(k==='crib'){
  for(const f of sides)each(4,i=>{
   log(b,[-1.64,i*.25,f*.77],[1.64,i*.25,f*.77],.137,{tint:grey[i]})
   log(b,[f*1.42,i*.25+.12,-.91],[f*1.42,i*.25+.12,.91],.123,{tint:grey[3-i]})
  })
  each(6,i=>b.box('oak',grey[i%4],0,.98,.29*(i-2.5),3.14,.07,.27))
  if(t.id==='one-nail-ferry'){
   b.box('oak',peeled[1],0,1.05,0,1.12,.24,.48)
   b.box('plain',iron,.41,1.24,0,.06,.43,.06)
  }else b.box('oak',peeled[1],.61,1.05,0,.12,1.9,.12)
 }else if(k==='gear'){
  b.put('stump',0,-.05,-.31,seed,1.24)
  wheelOff(b,0,.07,.23,.85,{tone:oak,spokes:8,tyre:null})
  each(24,i=>{
   const a=i*tau/24
   b.beam('oak',peeled[i%4],[.82*Math.sin(a),.92+.82*Math.cos(a),.23],[.94*Math.sin(a),.92+.94*Math.cos(a),.23],.126,.15)
  })
 }else if(k==='sleigh')sled(b,s)
 else if(k==='tower')watch(b,seed,false)
 else if(k==='sugar'){
  frame(b,0,0,2.27,1.58,grey[1])
  campfire(b,0,0,0,.76,{lit:false})
  b.put('stockpot',0,.33,0,0,1.25)
  for(const f of sides){
   b.cord([[0,1.55,0],[f*.36,.7,0]],.02)
   b.put('bucket',f*.81,0,.27,.18,1)
  }
 }else if(k==='slate')blackboard(b,seed)
 else if(k==='pump')pump(b)
 else if(k==='stall')stall(b,s)
 else if(k==='kiln'){kiln(b,false);b.put('tub',1.7,0,1.25,.42,1)}
 else if(k==='camp'){
  campfire(b,-1,0,0,.85)
  table(b,.96,0,1.6,.6)
  for(const f of sides){
   b.put('plates',.96+f*.42,.6,.05,0,.82)
   b.put('mug',.96+f*.38,.6,-.2,.13,.72)
  }
  b.put('pan',-1,.41,0,1,1)
 }else if(k==='hoist'){
  for(const f of sides){
   log(b,[f*1.22,0,-.83],[f*1.22,0,.83],.15)
   for(const q of sides)b.beam('oak',grey[1],[f*1.22,0,q*.74],[f*1.22,2.95,0],.16)
  }
  log(b,[-1.5,2.85,0],[1.5,2.85,0],.15)
  wheelOff(b,0,2.51,0,.33,{tone:0x78583a})
  b.cord([[-.33,2.84,0],[-.33,1.18,0],[0,.84,0],[.33,1.18,0],[.33,2.84,0]],.023)
  b.put('bucket',0,.75,0,0,1)
  b.put('hammer',0,1.05,0,0,1)
 }else if(k==='gate'){
  for(const f of sides)b.box('oak',grey[2],f*1.53,-.11,0,.21,1.9,.21)
  each(3,i=>b.box('oak',i===2?dye:peeled[i],0,.38+.37*i,0,3,.16,.1))
  b.beam('oak',grey[1],[-1.42,.32,.12],[1.42,1.22,.12],.11)
  b.put(t.id==='bell-without-a-horse'?'bell':'lantern',1.53,1.8,0,.1,.82)
 }else if(k==='bog'||k==='walk'||k==='platform'){
  for(const f of sides)b.box('oak',grey[3],0,.04,f*.46,3.6,.19,.16)
  each(13,i=>b.box('oak',grey[(seed+i)%4],(i-6)*.276,.21,0,.264,.1,1.5+hash(i,seed)*.24))
  rails(b,ground,[[-1.69,-.76],[1.65,-.76]],{seed,h:1.35})
  b.put('basket',1.21,.31,-.21,.43,1)
 }else if(k==='foundation'){
  for(const f of sides)each(7,i=>{
   b.box('rock',grey[i%4],(i-3)*.53,-.12,.88*f,.51,.34+.42*hash(i,f+seed),.42)
   if(i<3)b.box('rock',grey[i],f*1.63,-.12,(i-1)*.48,.46,.38,.45)
  })
  weeds(b,ground,9,i=>[-1.6+.5*hash(i,seed),hash(i,3)-.5],seed,1.25)
  each(4,i=>b.box('oak',grey[i],.42,.12*i,1.6-.3*i,1,.13,.29))
  if(t.id==='stove-in-the-open'){
   b.box('plain',iron,-.4,0,0,.97,1,.57)
   b.round('plain',iron,-.58,1,0,.12,1.4,.12,8)
   b.put('pan',-.05,1,.13,.12,.92)
  }
 }else if(k==='slide'){
  for(const f of sides){
   b.beam('oak',grey[0],[-1.8,.1,f*.8],[1.8,1.3,f*.8],.23)
   b.box('oak',grey[2],1.6,-.12,f*.8,.2,1.25,.2)
  }
  each(12,i=>b.box('oak',grey[i%4],-1.65+i*.3,.09+i*.1,0,.27,.11,1.74))
  log(b,[-1.44,.54,0],[1.5,1.54,0],.22)
 }else if(k==='target'){
  for(const f of sides)b.beam('oak',oak,[.65*f,0,0],[0,1.97,0],.14)
  each(5,i=>{
   const r=.71-.14*i
   b.tube('oak',i%2?0xbe3e29:0xe6d099,Array.from({length:25},(_,j)=>[r*Math.sin(tau*j/24),1.34+r*Math.cos(tau*j/24),.12]),.083,8)
  })
  for(const f of sides)b.beam('oak',oak,[f*.06,1.35,.1],[f*.24,1.44,.96],.018)
 }else if(k==='bench')bench(b,0,0,0,0,2.6)
 else if(k==='stump'){
  b.put('stump',0,-.08,0,seed,1.52)
  if(t.id==='the-one-acre-fire')b.put('cabbage',0,.54,0,.5,1)
  else for(const f of t.id==='the-dividing-stump'?sides:[1])b.put('axe',f*.19,.47,0,.3,1,null,0,-f*2.12)
 }else return false
 return true
}

function find(kit){
 const {b,site:s,ground}=kit,{seed,dye,land:t}=s,k=t.kind
 if(k==='sack'){
  b.put('sack',0,0,0,-.12,1.42)
  b.put('bedroll',.45,0,.13,.42,.84)
 }else if(t.id==='the-dry-carry'||t.id==='wrong-way-round'){
  for(const f of sides){
   b.box('oak',grey[1],f*1.32,-.11,0,.14,1.02,1.22)
   b.box('oak',oak,f*1.32,.88,0,.2,.13,1.26)
  }
  if(t.id==='wrong-way-round')kit.part(m=>canoe(m,{L:4.52,B:.92,D:.42,end:dye}),0,1.445,0,Math.PI/2).rotateZ(Math.PI)
  else canoe(b.at(0,.95,0,Math.PI/2),{L:4.52,B:.92,D:.42,end:dye})
  paddle(b.at(0,.19,.45,.13),{L:1.36})
 }else if(t.id==='seven-patches'){
  frame(b,0,0,2.65,1.91,oak)
  b.box('canvas',dye,0,.53,0,.84,1.29,.13)
  for(const f of sides)b.beam('canvas',dye,[f*.26,1.67,0],[f*.96,.88,0],.32,.11)
  each(7,i=>b.box('canvas',paint[i%6],(i%2?.16:-.24),.59+i*.15,.084,.16,.16,.045))
 }else if(t.id==='six-inches-of-road'){
  each(6,i=>b.box('oak',grey[i%4],0,.052*i,.83-i*.31,3.56,.085,.33))
  for(const f of sides)b.box('oak',grey[1],f*1.61,-.14,-.85,.14,1.44,.14)
  b.cord([[-1.61,1.24,-.85],[0,.96,-.85],[1.61,1.24,-.85]],.03)
 }else if(t.id==='the-bear-chair'){
  log(b,[0,-.2,0],[.12,4.07,0],.33,{tint:0x644834,top:.2})
  b.box('oak',peeled[0],0,1.69,.42,.95,.12,.58)
  for(const f of sides)b.beam('oak',oak,[f*.15,.87,0],[f*.35,1.7,.54],.12)
  each(4,i=>b.beam('oak',0xd4ae78,[-.13+i*.08,2.4,.26],[-.05+i*.08,2.91,.27],.029))
  paper(b,0,.64,.34)
 }else if(t.id==='sideways-canvas'){
  frame(b,0,0,2.7,2.13,oak)
  b.box('canvas',0xe5dbbe,0,.58,0,2.59,1.4,.045)
  for(const f of sides)b.beam('canvas',dye,[0,1.17,.04],[.26,1.17+f*.4,.04],.06)
 }else if(t.id==='the-bell-rope'){
  frame(b,0,0,3.7,2.37,oak)
  lean(b,[-2,2.56,-.48],[1.96,2.22,.54],{seed})
  b.cord([[0,2.45,0],[0,1.14,0]],.025)
  b.put('bell',0,.94,0,0,1.1)
 }else if(t.id==='the-lost-rig'){
  for(const f of sides)log(b,[f*1.25,0,0],[f*1.24,3.25,0],.16,{tint:0xece5d6})
  const leaf=b.at(-1.13,0,0,-.36)
  each(6,i=>leaf.box('oak',dye,.1+i*.2,.11,0,.195,1.04,.096))
  for(const f of [0,1])leaf.box('oak',oak,.04+f*1.13,1.12,0,.08,.83,.09)
  leaf.box('oak',oak,.6,1.94,0,1.2,.12,.09)
  leaf.box('brass',brass,1.04,.97,.07,.19,.06,.09)
 }else if(t.id==='an-empty-smokehouse'){
  for(const f of sides)b.box('oak',oak,1.3*f,0,0,.11,2.4,.11)
  b.box('oak',grey[1],0,2.14,0,2.9,.14,.1)
  each(6,i=>b.put('herring',(i-2.5)*.39,2.08,0,0,1.35,null,1.57))
  b.put('fishbasket',.63,0,0,.1,1.1)
 }else if(k==='wagon')wagon(b,s)
 else if(k==='well'){well(b);b.round('brass',brass,.13,.63,.69,.06,.018,.06,10)}
 else if(k==='line')washing(b,ground,[-2,0],[2,0],{seed,n:seed%4+2})
 else if(k==='stack'){
  if(t.id==='wet-brick'||t.id==='brick-by-brick'){
   each(7,j=>each(6-j%2,i=>b.box('brick',j%3?0xb2664b:0x964737,(i-2.5+j%2*.5)*.47,.17*j,0,.45,.16,.71)))
  }else if(t.id==='twelve-feet-short'||t.id==='the-last-tie'||t.id==='bed-of-nails'){
   each(7,j=>each(3,i=>b.box('oak',grey[(i+j)%4],.14*hash(i,j),.172*j,(i-1)*.29,2.95,.16,.27)))
  }else woodstack(b,0,0,0,0,3,{seed})
 }
 else if(k==='outcrop'){
  const colour={vernon:0xddd1b9,apatite:0x93ac75,musky:0x82726d,blue:0x78889c,westbay:0xa6998a}[t.id]
  each(4,i=>boulder(b,(i-1.5)*.85,.31,hash(i,seed)-.5,1.86,1.3+hash(seed,i),1.3,{seed:seed+i,tint:colour||[0x9c8c7b,0x827979,0xc59b80,0xa59a8d][i]}))
  if(colour){
   const sample=b.at((seed%3-1)*.64,0,1.17,.19)
   sample.box('oak',grey[1],0,0,0,1.07,.12,.45)
   for(const f of sides)boulder(sample,.25*f,.21,0,.38,.27,.31,{tint:colour,moss:0,seed:seed+f})
  }
 }else if(k==='wheel'){
  b.put('stump',0,-.06,-.16,.25,1.23)
  wheelOff(b,0,0,.28,.81,{lie:.17,tone:dye,spokes:9+seed%5})
 }else if(k==='antler'){
  b.put('stump',0,-.03,0,.3,1)
  antler(b)
  if(t.id==='seen-from-below'){
   b.box('oak',oak,0,0,-.22,.14,2.12,.16)
   sign(kit,'DUCK',{x:0,y:1.83,z:-.08,w:1.35,px:80})
  }
 }else if(k==='bear'){
  table(b,0,0,2,1.27)
  b.put('basket',.52,1.27,0,.21,1)
  b.put('pot',-.32,1.27,.11,.1,1)
  each(3,i=>b.beam('plain',iron,[-.65+i*.09,.93,.435],[-.53+i*.09,1.26,.435],.023))
  b.put('bucket',.56,0,.49,.6,1)
 }else if(k==='pail'||k==='rack'){
  rails(b,ground,[[-1.3,0],[1.3,0]],{seed,gap:3})
  if(k==='pail'){
   each(6,i=>b.box('oak',0xe9dfc6,-1+i*.39,-.04,.11,.2,1.14+i*.045,.07))
   b.put('bucket',-.58,0,.55,.4,1.1)
  }else each(8,i=>{const r=i>3?.114:.154
   b.tube('plain',iron,Array.from({length:12},(_,j)=>[-1.08+(i%4)*.7+r*Math.sin(j*.4-2.2),.88-(i>3?.4:0)-r*Math.cos(j*.4-2.2),.13]),.03,6)
  })
 }else if(k==='barrel'||k==='chest'){
  b.put(k,0,0,0,.06,1.25)
  if(t.id==='a-barrel-of-rain'){
   b.tube('plain',iron,[[-1.18,2.2,0],[-.15,1.9,0],[0,1.42,0]],.079,8)
   b.box('oak',grey[2],-1.15,-.12,0,.14,2.41,.14)
   lean(b,[-1.88,2.56,-.55],[-.66,2.14,.54],{seed})
  }else if(t.id==='a-trail-of-flour')each(18,i=>b.round('lime',0xeee6d3,hash(i,seed)*.4,-.026,.44+i*.074,.09,.014,.08,7))
  else b.put(seed%3?'sack':'bucket',.91,0,0,.22,.95)
 }else if(k==='survey'){
  log(b,[0,-.18,0],[.08,2.38,0],.22,{tint:grey[1]})
  each(3,i=>b.beam('oak',0xe4b479,[-.08,1+i*.2,.2],[.19,1.1+i*.2,.2],.067,.04))
  b.box('canvas',dye,.06,1.91,0,.49,.15,.44)
 }else if(!roadside(kit)){
  b.box('oak',grey[seed%4],0,-.18,0,.18,2.47,.18)
  b.box('oak',dye,0,1.08,.09,.75,.78,.16)
  b.box('oak',oak,0,1.86,.12,.96,.1,.48)
  paper(b,0,1.22,.18)
  if(seed%3===2)b.put('basket',-.43,0,.14,.28,.85)
  else if(seed%2)b.put('sack',.37,0,.13,-.3,.83)
  else b.lamp(-.32,1.87,.34,.75)
 }
 weeds(b,ground,10,i=>[(i%2?1:-1)*(1.46+hash(seed,i)),hash(i,seed)*2-1.2],seed,.53)
}
export function* land(kit){
 if(kit.site.land.community)return
 if(kit.site.land.big)return yield* yard(kit)
 find(kit)
}
