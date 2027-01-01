import {frontage} from './settle/lowWater.js'
import {brass,iron} from './portsMason.js'
import {rowboat} from './backwoods.js'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {rampUp,tipped,third,shade,trickTarget} from '../shared/shoal.js'
import {havenById} from '../shared/anchorages.js'
import {offset} from '../shared/navy.js'
import {form} from '../shared/hullDeck.js'
import {STRIDER_DECK_Y} from '../shared/chainStrider.js'
import {movingWaveAt,movingToWorld} from '../shared/movingSites.js'

const gold=0xffbc12,blue=0x173e53,wood=0x985634,red=0xb2391c,linen=0xffebbf
const {sin,cos,PI}=Math
function pan(b){
 b.round('brass',brass,0,0,0,.34,.11,.6,24)
 b.round('plain',0x764320,0,.11,0,.55,.015)
 for(let i=0;i<3;i++)b.at(0,0,0,2*PI*i/3).cord([[0,.09,.58],[0,1.18,0]],.014)
 b.round('brass',brass,0,1.16,0,.057,.16)
}
function chair(b,goose){
 for(const x of [-.56,.56]){
  b.box('oak',wood,x,.13,0,.09,.09,3.6)
  for(const z of [-.43,.43]){
   b.round('oak',blue,x,0,z,.074,1.97)
   b.round('brass',brass,x,1.96,z,.1,.18,.028)
  }
  b.box('oak',gold,x,.31,0,.05,.52,.94)
 }
 b.box('oak',blue,0,.26,0,1.13,.28,.92)
 b.box('canvas',red,0,.54,0,1.06,.13,.89)
 b.box('canvas',red,0,.67,-.42,1.07,1.25,.056)
 b.box('oak',blue,0,1.91,0,1.44,.08,1.21)
 if(goose){
  b.round('plain',linen,0,.68,0,.28,.38,.21)
  b.tube('plain',linen,[[0,.93,0],[.06,1.19,.21],[0,1.47,.11],[0,1.51,.26]],.096)
  b.box('plain',gold,0,1.44,.39,.15,.065,.18)
  for(const x of [-.081,.081])b.round('plain',iron,x,1.5,.24,.018,.023)
 }else{
  for(let i=0;i<6;i++)b.round('canvas',i%2?red:0xce612f,0,.58+.107*i,0,.69-i*.06,.12,.64-i*.06,20)
  b.box('oak',wood,0,1.19,0,.78,.44,.61)
  b.box('brass',brass,0,1.31,.32,.29,.077,.08)
  b.round('canvas',blue,0,1.65,0,.52,.053)
  b.round('canvas',blue,0,1.7,0,.3,.18,.25)
 }
}
function screen(b){
 for(let i=-19;i<=19;i++){
  const x=i*.091,h=1.32+.24*cos(i*77),z=.06*sin(i)
  b.beam('oak',i%3?0xb59a4c:0x878043,[x,-.5,z],[x+.11*sin(i),h,z],.073)
  if(!(i%5))b.round('oak',wood,x+.11*sin(i),h-.1,z,.046,.25)
 }
 for(const y of [.32,.89])b.cord([[-1.89,y,.15],[0,y-.058,.13],[1.89,y,.15]],.03)
}
function pocket(b,x,y,z){
 b.round('oak',wood,x,y,z,.046,2.13)
 b.box('canvas',gold,x+.43,y+1.43,z,.87,.66,.02)
 b.box('canvas',linen,x+.43,y+1.87,z,.88,.085,.03)
}
export function sceneFor({root,g,e,target,chart,draw,pin,buoy}){
 const {step,record:r}=e,k=step.trick,s=siteById.get(step.at)
 const at=(x,z)=>toWorld(s,x,z)
 const ground=p=>chart.height(p.x,p.z)
 const place=(f,p,y=ground(p),a=0)=>pin(draw(f),p,y,a)
 const gig=(load,trim=gold)=>rowboat({root},0,0,0,{paint:0x162632,trim,load})
 const float=(p=target)=>place(buoy,p,0)
 if(r.lostGlass||r.forfeit){
  float()
  place(b=>{
   if(r.lostGlass)b.lamp(0,.4,0,1.6)
   else for(let i=0;i<5;i++)b.tube('canvas',linen,[[0,0,i*.1],[.6,.13,i*.1]],.052)
  },target,-1.86)
  return
 }
 if(k==='flash'||k==='screen'){
  for(const x of [-5,6])place(screen,at(x,x<0?30.2:28.2),undefined,s.yaw)
  const boat=gig(b=>{b.round('oak',wood,0,.44,1,.043,1.9);b.lamp(0,2.38,1,1.6)},linen)
  return t=>{
   pin(boat,at(8*sin(t*.28),51+4*cos(t*.28)),0,s.yaw+1.53+.21*sin(t))
   boat.bob(t)
  }
 }
 if(k==='drum'||k==='hook'){
  const p=at(-7,108)
  const winch=place(b=>{
   b.tube('plain',iron,[[0,0,0],[0,-.4,0],[.18,-.51,0],[.32,-.32,0]],.05)
   b.cord([[0,0,0],[0,3.7,0],[5.4,4.3,-5]],.046)
   b.box('canvas',gold,0,.05,0,.36,.25,.02)
  },p,-1,s.yaw)
  return t=>{winch.position.y=rampUp(t)?-1.29:-2.5}
 }
 if(k==='bend'||k==='mail'||k==='tow'||k==='gate'||k==='tail'||k==='pocket'){
  float()
  const lady=k==='tow'||k==='gate',black=k==='tail'||k==='pocket'
  const launch=gig(b=>{
   if(lady)chair(b.at(0,.49,0),g.p.jobs.done['shoal.skirt']?.e==='goose')
   else if(black)pocket(b,0,.58,1)
   else{
    b.round('canvas',linen,0,.53,0,.36,.72,.22)
    b.round('plain',red,0,1.24,0,.23,.12)
    b.cord([[-.22,1.32,0],[0,1.63,0],[.22,1.32,0]],.038)
   }
   b.lamp(0,1.27,-1.32,1.4)
  },black?iron:gold)
  return t=>{
   const tow=lady&&g.p.ship?.active?g.p.ship:null
   const p=tow?offset(tow,0,form(tow.hull).half+6):{x:target.x+10+6*sin(t*.25),z:target.z-11+4*cos(t*.25)}
   pin(launch,p,0,tow?-tow.yaw:t*.25);launch.bob(t)
  }
 }
 if(k==='lift'||k==='stack'||k==='measure'){
  for(const x of [-5,5])place(b=>{
   for(let i=0;i<5;i++)for(let j=0;j<6-i;j++)
    b.tube('oak',(i+j)%2?wood:0xb8804b,[[0,.16+.25*i,.275*j-.74+.14*i],[1.75,.16+.25*i,.275*j-.74+.14*i]],.136)
   b.box('canvas',gold,.42,1.02,0,.37,.46,.05)
  },at(x+Math.sign(x)*.2,3.25),undefined,s.yaw)
  place(b=>{
   for(const x of [-.79,.79])for(const side of [-1,1])b.beam('oak',wood,[x,0,side*.43],[x,1,-side*.15],.11)
   b.box('oak',wood,0,.78,0,2.22,.16,.18)
   b.round('canvas',blue,.61,.94,0,.36,.06)
   b.round('canvas',blue,.61,1,0,.22,.26,.16)
  },at(0,-3),undefined,s.yaw)
  return
 }
 if(k==='lever'||k==='snag'){
  const x=r.stripped?-4.86:4.88,z=r.stripped?7.45:4.91
  const o=draw(b=>{
   for(const i of r.twin?[0,.22]:[0])b.beam('oak',wood,[i,0,-.84],[i,.67,r.twin?.56:1.32],.15)
   for(let i=0;i<7;i++)b.round('canvas',i%2?gold:linen,.04,.32+i*.085,0,.21,.077,.18)
   if(r.stripped)b.put('coil',0,0,.54,0,.76)
  })
  return t=>{
   const pose=s.crawler(t,g.w)
   pin(o,movingToWorld(x,z,pose),STRIDER_DECK_Y+movingWaveAt(x,z,pose),-pose.yaw)
  }
 }
 if(k==='can'||k==='bid'){
  const can=place(b=>{
   b.round('oak',wood,0,-.47,0,.56,.86,.46)
   b.round('brass',brass,0,.36,0,.49,.12)
   b.tube('brass',brass,[[0,.48,0],[0,1,0],[.35,1.14,0]],.117)
   b.box('oak',wood,-.62,.95,0,1.22,.1,.11)
  },target,0)
  const scale=place(pan,offset({...target,yaw:0},-1.19,0),0)
  return t=>{can.position.y=.068*sin(t*2);scale.position.y=can.position.y+(tipped(t,r)?-.31:.38)}
 }
 if(k==='gleam'){
  if(r.skiff)pin(gig(b=>pocket(b,0,.56,-1)),target)
  for(let i=0;i<12;i++)place(b=>b.round('fire',gold,0,0,0,.086,.075),at(-9+.24*i,28-.55*i),-1.46+.128*i)
  return
 }
 if(k==='hoop'||k==='pleat'){
  const hoops=[]
  for(const x of [-4,4]){
   const p=at(x,0),y=Math.max(ground(p),siteFloor(p.x,p.z,s.y+1,.62,g.w.time))
   hoops.push(place(b=>{
    for(let j=0;j<3;j++)b.tube('brass',brass,Array.from({length:25},(_,i)=>[.86*cos(i*PI/12),.08*j,.86*sin(i*PI/12)]),.032)
   },p,y))
  }
  const y=hoops[0].position.y
  place(b=>chair(b,false),at(3,1.58),y,s.yaw)
  return t=>{for(const o of hoops)o.position.y=y+(third(t)?.025:.23)}
 }
 if(k==='wreck'||k==='till'){
  const o=draw(b=>{
   pan(b);b.round('plain',iron,.44,0,.4,.11,.27,.08)
   b.box('canvas',r.blue?blue:gold,0,.12,0,.43,.07,.29)
  })
  return t=>{
   const p=trickTarget(e,target,t,g.w)
   pin(o,p,p.y+.018);o.rotation.z=shade(t)?0:.19
  }
 }
 if(k==='chair'||k==='pins'||k==='pan'||k==='gavel'){
  const auction=k==='pan'||k==='gavel',h=havenById.get(auction?'haven-gallows':'haven-bolt')
  const p=offset(h,-5,auction?-7.25:-9),other=offset(h,auction?4:1,auction?-7.25:-9)
  place(b=>chair(b,g.p.jobs.done['shoal.skirt']?.e==='goose'),p,undefined,-h.yaw)
  place(b=>{
   for(const x of [-1.17,1.17])b.box('oak',blue,x,0,0,.15,1.18,.74)
   b.box('oak',wood,0,1.07,0,2.78,.16,.92)
   for(const x of [-.56,.56])b.round('brass',brass,x,.42,.37,.047,.94)
   pan(b.at(.47,1.23,0))
   if(auction)b.tube('oak',wood,[[-1,1.32,0],[-.42,1.3,0]],.073)
  },other,undefined,-h.yaw)
  if(auction)for(const x of [-5,4])place(b=>{
   b.round('oak',wood,0,-.68,0,1,.69,1.05,24)
   b.round('brass',brass,0,0,0,1.09,.064,1.16,28)
   b.round('oak',wood,0,.063,0,1,.027)
  },offset(h,x,-5.4))
  return
 }
 if(k==='launch'||k==='garden'){
  for(const x of [-18,18])place(b=>{buoy(b);b.lamp(0,2.41,0,2)},at(x,235),0)
  const shop=draw(b=>{
   for(let x=-2;x<=2;x++)for(const z of [-1,1])b.put('barrel',x,-.69,z,0,1.48)
   for(let i=-6;i<=6;i++)b.box('oak',wood,0,-.16,i*.28,5.42,.16,.27)
   frontage(b);pocket(b,0,3.07,0)
  })
  return t=>{
   const ship=k==='garden'&&g.p.ship?.active&&g.p.ship
   pin(shop,ship?offset(ship,0,form(ship.hull).half+9):target,.71+.08*sin(t),ship?-ship.yaw:s.yaw)
  }
 }
 // The other steps already have working machinery or a furnished room.
}

// The fence works from a shallow gig on the outside of the moorings.
// Only a skipper carrying the matching seal gets an answering light.
export function waitingGig(root,run){
 const boat=gigForBuyer(root)
 boat.position.set(run.x,0,run.z)
 return t=>boat.bob(t)
}
function gigForBuyer(root){
 return rowboat({root},0,0,.7,{paint:blue,trim:gold,load:b=>{
  pocket(b,0,.4,-1.3)
  b.lamp(0,1.82,-1.32,1.45)
  b.box('oak',wood,0,.52,.24,.8,.41,.92)
  for(const x of [-.24,.24])b.box('brass',brass,x,.51,.24,.053,.45,.96)
  b.box('oak',wood,0,.94,.24,.88,.066,1.02)
  pan(b.at(0,1.01,.24))
 }})
}
