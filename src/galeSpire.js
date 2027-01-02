// Kit's keel still has the Wind-Runner's partners, stays and turning line.
// The tree is trained into a pair of forks at the yard and a swept crown.
import {Mason,sides,tau} from './portsMason.js'
import {mix,ringed} from './timbers.js'
const {sin,cos,PI}=Math
const ash=0xbe945e,hazel=0x865736,bronze=0xb78845,linen=0xd8c6a3,steel=0x444245
const curve=(n,p)=>Array.from({length:n+1},(_,i)=>p(i/n))

export function runnerSpar(spar,i){
 spar.height*=i?1.19:1.08
 spar.head=spar.height*.905
 spar.fall=spar.head-5.71
 spar.width*=i?1.07:.93
}

export function grownMast(b,fine,{height,r,z},foot,lean){
 // Four ridges of heartwood from the roots to the truck. The joining
 // face is planed flat where the crossed ropes bear on the mast.
 for(let j=0;j<4;j++){
  const a=(j+.5)*PI/2
  const p=t=>{
   const v=a+1.45*t+.3*sin(t*8),y=foot+t*(height-foot)
   const d=r*(1.27-.77*t+.82*Math.exp(-t*36))
   return [d*sin(v),y,lean(y)+d*cos(v)-r*1.42*Math.max(0,Math.min(1,(t-.61)*12))]
  }
  b.tube('oak',j%2?ash:hazel,curve(42,p),t=>r*(.44-.19*t+.34*Math.exp(-t*22)),10)
  for(let i=0;i<3;i++){
   const q=p(.024+i*.007)
   fine.tube('oak',hazel,curve(11,t=>[q[0]+sin(a+i*.16)*t*.22,foot+.031+(q[1]-foot)*(1-t)**3,z+(q[2]-z)+cos(a+i*.16)*t*.21]),t=>.071-.06*t,7)
  }
 }
 for(const e of sides){
  // The long crotch shares the pull of the running stay with a smaller
  // spur. The ends are shod in bronze where the line turns.
  const limb=(u,v=0)=>{
   const y=height*(.698+.293*u)+v
   return [e*(r*.44+1.94*u**1.6+.45*sin(u*PI)),y,lean(y)-r*1.47-1.02*u*u]
  }
  b.tube('oak',ash,curve(26,limb),t=>r*(1.02-.828*t**.75),12)
  const fork=t=>{
   const [x,y,z]=limb(.48+.34*t)
   return [x+.98*e*t*t,y-.44*t,z-.24*t]
  }
  b.tube('oak',hazel,curve(17,fork),t=>r*(.51-.36*t),9)
  for(const p of [limb,fork]){
   b.tube('brass',bronze,[p(.93),p(.966),p(1)],.063,10)
   b.tube('hemp',linen,[p(.967),[e*r,height*.684,lean(height*.684)-r*1.66]],.016,6)
  }
  const twig=t=>{
   const [x,y,z]=limb(.77+t*.19)
   return [x-e*.76*t,y+.58*t,z+.38*t*t]
  }
  b.tube('oak',ash,curve(12,twig),t=>.063-.051*t,8)
 }
}

export function galeGear(b,fine,k,s,root,palette){
 // Extend the stem in a shallow sweep, stayed from both cheeks.
 const base=[0,k.sheer(-.945)+k.wall(-.945),-k.half*.945]
 const arm=u=>[0,base[1]+1.56*u+2.65*u*u,base[2]-10.42*u]
 const end=arm(1)
 for(const e of sides){
  const a=[e*k.width(-.82),k.sheer(-.82)+.38,-k.half*.82]
  b.tube('hemp',0x735537,[a,arm(.918)],.038,7)
  b.tube('oak',ash,curve(24,t=>{
   const p=mix(a,arm(.67),t)
   return [p[0],p[1]-.53*sin(t*PI),p[2]]
  }),t=>.107-.063*t,10)
 }
 b.tube('oak',hazel,curve(36,arm),t=>.212-.148*t,13)
 b.tube('hemp',linen,[end,[0,k.sheer(-1)-.47,-k.half]],.029,6)
 for(let i=1;i<9;i++){
  const t=i*.11
  b.tube('brass',bronze,[arm(t),arm(t+.012)],.231-.148*t,12)
  if(i%2)fine.tube('hemp',linen,ringed(arm(t+.017),[0,.15+t*.51,-1],.221-.148*t,.014,5),.014,6)
 }
 const m=new Mason()
 for(let i=0;i<5;i++){
  const u=.36+.14*i,[x,y,z]=arm(u),q=m.at(x,y,z,i%2?.45:-.29),d=1.11+.23*sin(i*4)
  q.tube('hemp',0x745135,[[0,-.11,0],[0,-d,0]],.028,6)
  q.tube('brass',steel,curve(17,t=>[.074*sin(t*tau),-d+.011+.073*cos(t*tau),0]),.023,7)
  q.tube('brass',steel,[[0,-d-.06,0],[0,-d-.25,0]],.047,9)
  for(const e of sides){
   const hook=t=>[0,-d-.246-.208*sin(PI*t*1.19),e*.164*(1-cos(PI*t))]
   q.tube('brass',steel,curve(22,hook),t=>.046*(1-.98*t**4),9)
   q.tube('brass',steel,[hook(.78),[0,-d-.283,e*.244]],t=>.025*(1-.91*t),7)
  }
 }
 const hooks=m.finish(palette)
 root.add(hooks)
 return (ship,t,far)=>{
  hooks.visible=far<240&&!ship.ruse?.stage&&!ship.ruse?.broken&&ship.hp>0
  hooks.rotation.z=-root.rotation.z*.14+.006*sin(t*2)
  hooks.position.x=arm(.64)[1]*sin(hooks.rotation.z)
 }
}

export function galeCloth(g,badge){
 // On the swept wings the top of the mast is the left edge of the bolt.
 const wash=g.createLinearGradient(0,0,0,512)
 wash.addColorStop(0,'#f6edd0');wash.addColorStop(.52,'#a9c9b5');wash.addColorStop(1,'#467d79')
 g.fillStyle=wash;g.fillRect(0,0,512,512)
 g.fillStyle='#174541'
 for(const v of [7,484])g.fillRect(0,v,512,21)
 g.fillStyle='#e3c17e'
 for(const v of [31,477])g.fillRect(0,v,512,4)
 for(let i=0;i<32;i++)g.fillRect(i*16,0,.78,512)
 if(!badge)return
 // A split willow leaf, climbing against the wind.
 g.fillStyle='#12443f'
 g.fill(new Path2D('M448 181Q254 35 73 249Q218 173 448 181 M449 198Q246 157 92 255Q234 211 449 198 M446 214Q297 203 169 249Q292 412 446 214'))
 g.strokeStyle='#e9d39a';g.lineWidth=8
 g.stroke(new Path2D('M479 191Q345 204 204 294'))
}
