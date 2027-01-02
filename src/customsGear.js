// The pay barge and the toll keeper both work the eastern narrows.
// Their working gear sits on the coaming or outside the fighting rail.
import {Mason,sides} from './portsMason.js'
import {band,lathe,mix,norm} from './timbers.js'
import {stowage} from '../shared/hullDeck.js'

const {cos,sin,PI}=Math
const walnut=0x60412a,pitch=0x31251f,iron=0x403d36,gilt=0xb88845,cord=0x916f47
const indigo=0x263349,linen=0xcebb90,red=0x81352b

// The two keys are carried by different men. The counting tent is
// open to either side so they can each watch the other's hands.
function payroll(m,w,d,fine){
 for(const u of sides){
  for(let j=-1;j<=1;j++){
   const x=j*1.09,z=u*1.24
   const box=m.at(x,.19,z)
   for(let i=0;i<6;i++){
    const y=.16*i
    box.beam('oak',i%2?walnut:0x744732,[0,y,-.83],[0,y,.83],1.06,.155)
   }
   for(const e of sides){
    const z=e*.59
    box.beam('brass',iron,[-.54,.91,z],[.54,.91,z],.043,.091)
    for(const side of sides){
     const x=.53*side
     box.beam('brass',iron,[x,0,z],[x,.916,z],.041,.092)
     if(fine)for(let i=1;i<5;i++)box.tube('brass',gilt,[[x,i*.184,z],[x*1.065,i*.184,z]],.019,7)
    }
    box.beam('brass',gilt,[-.132,.638,e*.837],[.132,.638,e*.837],.243,.037)
    box.tube('brass',pitch,[[0,.654,e*.846],[0,.654,e*.87]],.042,9)
   }
  }
  // Through-bars prevent a chest being hoisted out of the well.
  for(const e of sides){
   const z=u*1.24+e*.58
   m.beam('brass',iron,[-w,1.165,z],[w,1.165,z],.086,.105)
   for(const s of sides)m.beam('brass',gilt,[s*(w-.09),.57,z],[s*(w-.09),1.24,z],.13,.144)
  }
  for(const z of [-d+.29,0,d-.29]){
   const x=u*(w-.106)
   m.beam('oak',walnut,[x,.55,z],[x,2.42,z],.124)
   m.beam('oak',pitch,[x,1.66,z],[x*.65,2.45,z],.077)
   for(const y of [.76,1.23,2.18])m.tube('brass',iron,[[x,y,z],[x,y+.089,z]],.098,10)
   m.beam('oak',walnut,[x,2.34,z],[0,2.98,z],.115)
  }
 }
 m.beam('oak',pitch,[0,2.96,-d],[0,2.96,d],.12)
 for(const e of sides){
  const roof=(u,v)=>[e*u*w,3.048-.61*u-.21*sin(PI*u)-.118*sin(v*2*PI)**2,(v*2-1)*(d-.21)]
  for(let j=0;j<24;j++)for(const n of sides){
   band(m,'canvas',12,(i,k)=>{
    const u=i/12,v=(j+k)/24
    return [roof(u,v),[n*e*(.61+.21*PI*cos(PI*u))/w,n,0],u*1.48,v*3.4,j===0||j===23?0xb38d47:indigo]
   })
  }
  for(let j=0;j<=6;j++)m.tube('hemp',cord,Array.from({length:13},(_,i)=>roof(i/12,j/6)),.021,6)
  m.tube('oak',pitch,Array.from({length:17},(_,i)=>roof(1,i/16)),.045,9)
  for(const v of [0,.5,1])m.tube('hemp',cord,[roof(1,v),[e*w,.78,(v*2-1)*(d-.34)]],.019,6)
 }
}

function toll(b,k,root,palette,lights,fine){
 const z=k.half*.78,y=k.floorY,x=k.width(.78)-.13
 // A lifting arm over the toll boat. A short counterweight keeps a
 // single keeper in charge of the long end even in a following sea.
 const head=[x,y+3.14,z]
 for(const side of sides){
  const foot=[x-.19,y-.17,z+.94*side]
  b.beam('oak',walnut,foot,head,.167)
  b.tube('hemp',cord,[[x-.34,y,z+side*1.51],head],.038,7)
  for(const f of [.16,.63,.82])b.tube('brass',iron,[mix(foot,head,f),mix(foot,head,f+.029)],.126,10)
 }
 b.tube('brass',iron,[[x,y+3.14,z-.39],[x,y+3.14,z+.61]],.112,16)
 const beam=new Mason()
 for(let j=-1;j<=1;j++)beam.beam('oak',j===0?pitch:walnut,[-1.38,j*.116,0],[5.38,j*.074,0],.223,.109)
 for(let i=0;i<11;i++){
  const a=i*.46+.23
  for(const e of sides)beam.beam('oak',i%2?linen:red,[a,0,e*.119],[a+.457,0,e*.119],.289-i*.006,.025)
  beam.beam('brass',iron,[a-.026,0,0],[a+.026,0,0],.312-i*.006,.264)
 }
 for(let i=0;i<5;i++){
  const x=-1.25+i*.15
  beam.tube('brass',i%2?0x554842:iron,[[x,0,0],[x+.14,0,0]],.29,14)
 }
 for(const e of sides){
  beam.tube('brass',gilt,[[0,0,0],[0,0,e*.21]],.182,16)
  beam.tube('brass',iron,[[0,0,0],[0,0,e*.253]],.084,14)
 }
 const lever=beam.finish(palette)
 root.add(lever);lever.position.set(x,y+3.14,z+.31)
 if(fine){
  b.put('shiplamp',x,y+3.26,z,0,1.31)
  lights.push(['halo',x,y+3.54,z,2.1])
 }
 let last,angle
 return (s,t)=>{
  const raised=s.hp<=0||s.lock||s.warned&&s.warned<t||s.sail>0&&!s.warned
  const target=raised?.97:.02
  angle=last==null||t<last?target:target+(angle-target)*Math.exp(-4.7*(t-last))
  last=t
  lever.rotation.z=angle+.038*sin(t*1.24)-root.rotation.z*.44
 }
}

export function customsGear(b,fine,k,s,root,palette,lights){
 if(s.post)return
 if(s.hunt==='toll')return toll(b,k,root,palette,lights,fine)
 const {hole,w,d}=stowage(s.hull),z=hole*k.L,y=k.sheer(hole*2)+.035
 const store=b.at(0,y,z)
 payroll(store,w,d,fine)
 for(const e of sides){
  const a=[e*(w-.083),.72,3.29],p=[e*.13,5.39,3.59]
  store.beam('oak',walnut,a,p,.202)
  store.tube('hemp',cord,[[e*w,.67,-3.37],p],.049,8)
  for(const f of [.12,.21,.72,.93])store.tube('brass',iron,[mix(a,p,f),mix(a,p,f+.022)],.158,12)
  if(fine){
   store.put('shiplamp',e*(w-.18),1.97,3.16,0,1.36)
   lights.push(['halo',e*(w-.18),y+2.17,z+3.16,1.81])
  }
 }
 store.tube('brass',gilt,[[-.41,5.35,3.59],[.41,5.35,3.59]],.098,14)
 const lift=new Mason()
 for(const e of sides)lift.tube('oak',cord,[[e*.07,0,0],[e*.064,-1.32,0]],.023,7)
 lift.tube('brass',iron,[[-.11,-1.27,0],[.11,-1.27,0]],.127,13)
 // The canvas gathers at the cord and sags under the coins.
 const contour=[[.002,0],[.132,.022],[.233,.091],[.26,.187],[.247,.294],
  [.18,.458],[.108,.57],[.069,.612],[.076,.66],[.116,.735],[.103,.742],[.018,.652]]
 // Share the slope across seams, following the gathers around the purse.
 const rows=contour.map(([radius,v],j)=>{
  const [a,y]=contour[Math.max(0,j-1)],[b,h]=contour[Math.min(contour.length-1,j+1)]
  return i=>{
   const u=i*PI/24,f=(.008+.024*v)*3.4,fold=u*9+.77*v
   const scale=1+f*cos(fold)+.067*sin(u*4),r=radius*scale
   const turn=(-9*f*sin(fold)+.268*cos(u*4))/scale
   const normal=norm([(h-y)*(sin(u)-turn*cos(u)),(a-b)*scale,(h-y)*(cos(u)+turn*sin(u))/.91])
   return [[r*sin(u),-2.22+v,r*cos(u)*.91],normal,u*.24,v,0xaf875c,.89+.11*cos(fold)]
  }
 })
 for(let j=1;j<rows.length;j++)band(lift,'canvas',48,(i,k)=>rows[j-1+k](i))
 for(let j=0;j<3;j++)lathe(lift,'oak',cord,0,-1.622+j*.025,0,[[.094,0],[.099,.012],[.094,.024]],16)
 for(const e of sides)lift.tube('oak',cord,[[e*.07,-1.59,0],[e*.15,-1.38,0],[e*.033,-1.23,0]],.021,6)
 const bag=lift.finish(palette);root.add(bag);bag.position.set(0,y+5.33,z+3.59)
 return (ship,t,far)=>{
  bag.visible=far<220&&ship.hp>0
  bag.rotation.x=-root.rotation.x*.85+.081*sin(t*1.71)
  bag.rotation.z=-root.rotation.z*.84+.07*sin(t*1.38)
 }
}

export function customsCloth(g,hunt,badge){
 const pay=hunt==='gold'
 g.save()
 g.fillStyle=pay?'#243751':'#17433e'
 g.fillRect(0,0,512,512)
 g.fillStyle=pay?'#d2a555':'#9b362e'
 for(const x of [14,469])g.fillRect(x,0,29,512)
 g.fillStyle=pay?'#eed398':'#e6d3a7'
 for(const x of [9,49,458,498])g.fillRect(x,0,5,512)
 if(badge){
  g.translate(256,254)
  if(pay){
   // Crossed keys. A different bit for each lock.
   for(const e of sides){
    g.save();g.rotate(e*.61)
    g.fillStyle=g.strokeStyle=e<0?'#d9b46a':'#ede4bf'
    g.lineWidth=17
    g.beginPath();g.moveTo(0,-97);g.lineTo(0,171);g.stroke()
    for(const [x,y] of [[0,-147],[-24,-119],[24,-119]]){
     g.beginPath();g.arc(x,y,21,0,2*PI);g.stroke()
    }
    for(const y of [122,158])g.fillRect(-48,y,55,14)
    g.fillRect(-16,-67,32,9);g.fillRect(-16,91,32,11)
    g.restore()
   }
  }else{
   // Two gateposts with the raised bar between them.
   for(const e of sides){
    g.fillRect(e*95-17,-101,34,214)
    g.fillRect(e*95-28,-118,56,18)
    g.fillRect(e*95-28,101,56,18)
   }
   g.save();g.translate(-95,45);g.rotate(-.77)
   g.fillRect(-25,-14,284,28)
   g.fillStyle='#b4392d'
   for(let i=0;i<6;i++)g.fillRect(i*40+26,-14,19,28)
   g.restore()
  }
 }
 g.restore()
}
