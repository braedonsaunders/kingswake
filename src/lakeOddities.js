import {Mason,sides,iron,brass,oak,honey} from './portsMason.js'
import {glowball} from './beacons.js'
import {dispose} from './boatwright.js'

const {PI,cos,sin,min,max}=Math
const cream=0xffedc9,red=0xc12217,tar=0x382822,blue=0x35737a
const ease=t=>{const k=max(0,min(1,t));return k*k*(3-2*k)}

function float(b,w,d){
 for(const f of sides){
  const x=(w/2-.3)*f
  b.tube('oak',tar,[[x,.02,-d/2-.1],[x,.02,d/2+.1]],.22,12)
  b.box('oak',oak,x,.17,0,.22,.13,d)
  for(const z of sides)b.cord([[x-.16,.31,z*(d/2-.18)],[x-.26,-.06,z*(d/2-.18)],[x+.26,-.06,z*(d/2-.18)],[x+.16,.31,z*(d/2-.18)]],.046)
 }
 const n=Math.ceil(d/.25),p=d/n
 for(let j=0;j<n;j++){
  const z=(j+.5)*p-d/2
  b.box('oak',j%3?oak:honey,0,.29,z,w+.065*cos(74*j),.11,p-.01)
  for(const f of sides)b.round('plain',iron,f*(w/2-.3),.397,z,.024,.008)
 }
}
function lamp(b,x,y,z){
 b.round('brass',brass,x,y,z,.15,.067,.125)
 b.round('fire',0xffba58,x,y+.067,z,.108,.27,.09)
 b.round('plain',iron,x,y+.34,z,.17,.115,.064)
 for(const f of sides)b.box('plain',iron,x+f*.1,y+.05,z,.019,.31,.04)
 const glow=glowball(0xffb650,2.45)
 glow.material.uniforms.power.value=.77
 glow.position.set(x,y+.211,z)
 return glow
}
function privy(b,palette){
 float(b,2.62,2.92)
 for(const f of sides){
  for(let i=0;i<8;i++)b.box('oak',i%3?blue:0x225258,f*.76,.4,(i-4)*.216,.09,2.3,.207)
  for(const z of [-.89,.68])b.box('oak',cream,f*.76,.4,z,.143,2.36,.14)
  b.beam('oak',tar,[0,3.32,.98],[f*1.03,2.63,.98],.155,.17)
  for(let i=0;i<10;i++){
   const z=-1.09+.213*i
   b.beam('oak',i%3?0x553528:oak,[0,3.38,z],[f*1.03,2.69,z],.092,.211)
  }
  b.face('oak',blue,[-.8,2.66,f*.79-.095],[.8,2.66,f*.79-.095],[0,3.29,f*.79-.095])
 }
 b.box('oak',oak,0,3.34,-.06,.16,.14,2.35)
 b.box('oak',tar,0,.41,-.895,1.48,2.31,.115)
 b.box('oak',cream,0,2.57,.706,1.49,.12,.14)
 b.box('oak',tar,0,.4,.57,1.48,2.21,.1)
 for(let i=-3;i<=3;i++)b.box('oak',i%2?0x387677:0x296168,i*.19,.48,.713,.182,2.04,.085)
 for(const y of [.59,2.21]){
  b.box('oak',oak,0,y,.78,1.32,.124,.074)
  b.box('plain',iron,-.47,y+.025,.833,.46,.074,.036)
  for(const x of [-.63,-.51,-.31])b.box('brass',brass,x,y+.052,.855,.022,.023,.018)
 }
 // A carved crescent over the latch.
 for(let j=0;j<16;j++){
  const point=(k,r)=>[.064-r*cos((k-8)*.272),1.9+r*sin((k-8)*.272),.765]
  const r=k=>.249-.136*sin(PI*k/16)
  b.face('plain',cream,point(j,.25),point(j,r(j)),point(j+1,r(j+1)),point(j+1,.25))
 }
 for(const x of [.28,.51,.705])b.box('plain',iron,x,1.31,.8,.068,.16,.103)
 const bolt=new Mason()
 bolt.box('brass',brass,.37,1.357,.86,.55,.066,.067)
 bolt.box('plain',iron,.166,1.366,.927,.052,.18,.065)
 const latch=bolt.finish(palette)
 b.box('oak',tar,-.855,1.65,.79,.42,.087,.49)
 const light=new Mason(),halo=lamp(light,-.865,1.74,.915),lit=light.finish(palette)
 lit.add(halo)
 return {parts:[lit,latch],halo,move(age){
  latch.position.x=.16*ease((age-.37)*9)
  lit.visible=age<.85
 }}
}

// The pegs and line go down with the colours. uv.y lets the cuffs
// catch the same wind as the washing at the harbours.
function laundry(b,palette){
 float(b,4.56,2.29)
 const line=new Mason()
 for(const f of sides){
  b.round('oak',honey,f*2.02,.38,0,.079,3.48,.056)
  b.beam('oak',oak,[f*2.02,1.86,0],[f*2.02,.42,f*.94],.09)
  b.round('plain',cream,f*2.02,3.61,0,.064,.15)
 }
 line.cord([[-2.02,0,0],[0,-.08,0],[2.02,0,0]],.022)
 const strip=(x,y,w,h,colour,tilt=0)=>{
  const point=(u,v)=>[x+w*u+tilt*v,y-h*v,.056*sin(13*(x+u*w)+v)*(.36+v)]
  for(let j=0;j<6;j++){
   const u=j/6-.5,v=u+1/6,a=point(u,0),c=point(v,0),d=point(v,1),e=point(u,1)
   line.face('washing',colour,e,d,c,a,1,[0,1,1,1,1,0,0,0])
   line.face('washing',colour,a,c,d,e,.9,[0,0,1,0,1,1,0,1])
  }
 }
 for(const f of sides){
  for(const x of [.46,.17,1.19,1.61])line.box('oak',honey,f*x,-.16,.014,.053,.23,.067)
  strip(f*.302,-.61,.49,1.21,red,.118*f)
  strip(f*.42,-1.82,.49,.15,cream)
  strip(f*1.4,-.042,.59,.96,cream)
  strip(f*1.4,-1,.59,.083,blue)
 }
 strip(0,-.08,1.16,.55,red)
 strip(0,-.065,1.19,.093,cream)
 for(const f of sides)line.box('plain',cream,f*.405,-.31,.062,.069,.069,.033)
 b.round('oak',honey,-1.23,.4,.51,.34,.47,.435)
 for(const y of [.46,.77])b.round('plain',iron,-1.23,y,.51,.37+(y-.46)*.2,.042)
 b.round('plain',cream,-1.23,.87,.51,.39,.034)
 const clothes=line.finish(palette)
 return {parts:[clothes],move(age,t){
  clothes.position.y=3.58-.94*(ease(age/.84)-ease((age-1.65)/1.43))
  clothes.rotation.x=.21+.15*sin(t*3)
 }}
}

export function buildOddity(m,palette){
 const b=new Mason(),vis=m.kind==='privy'?privy(b,palette):laundry(b,palette)
 const root=b.finish(palette)
 root.add(...vis.parts)
 return {root,move:vis.move,dispose(){
  vis.halo?.material.dispose()
  dispose(root)
 }}
}
export function updateOddity(e,at,t,wave,g){
 const {vis,m}=e,{root}=vis
 root.position.set(at.x,wave?.(at.x,at.z)??0,at.z)
 root.rotation.set(.052*cos(1.8*t),-at.yaw+.09*sin(t*.67),.068*sin(t*1.72),'YXZ')
 vis.move(m.state==='acted'?t-m.actAt:-1,t)
 if(m.kind==='laundry'&&at.speed&&t>e.rippleAt){
  e.rippleAt=t+.64
  for(const f of sides)g.ripple?.(at.x+f*1.9*cos(at.yaw)-sin(at.yaw),at.z+f*1.9*sin(at.yaw)+cos(at.yaw),.5)
 }
}
