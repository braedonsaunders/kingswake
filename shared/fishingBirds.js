import {district} from './streets.js'
import {places} from './gazetteer.js'
const {sin,cos,PI,max,min,hypot,atan2,floor}=Math,tau=PI*2
const mix=(a,b,t)=>a+(b-a)*t
const clamp=t=>max(0,min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t))
// A low pursuit dive and an approach over the water. The osprey
// brakes into a hover, then enters feet first and lifts into the wind.
const osprey=[[0,-16,12,-25],[3,-5,11,-6],[5,0,12,0],[8,.18,12.3,.36],[9,.2,10,1],[10.16,.05,.1,4],[10.35,0,.02,5],[11.1,0,1.68,8.4],[14,2,8,29],[18,25,17,42],[24,47,20,5],[30,18,15,-33],[34,-9,13,-35],[36,-16,12,-25]]
const dive=[[0,0,0,0],[1,0,.22,.82],[2.1,0,-1.82,4.9],[3,0,-2,8],[3.6,0,-2.3,8.9],[4.45,0,-3.45,10.4],[6,1,-3.7,13],[8,3,-2.12,14],[9.4,4,-2,13],[10.7,4,-1.43,10],[12.5,1,.25,2.8],[13.4,0,.12,.49],[14,0,0,0]]
function sample(keys,t){
 let i=1
 while(i<keys.length-1&&keys[i][0]<t)i++
 const a=keys[i-1],b=keys[i],prev=keys[i-2]||a,next=keys[i+1]||b
 const dt=b[0]-a[0],f=clamp((t-a[0])/dt)
 return [1,2,3].map(j=>a[j]+(b[j]-a[j])*ease(f)+f*(1-f)*dt*((1-f)*(b[j]-prev[j])/(b[0]-prev[0])-f*(next[j]-a[j])/(next[0]-a[0])))
}
export function birdPath(hunter,t,height=2.08){
 const keys=hunter?osprey:dive,u=hunter?t%36:t%47-33
 const [x,y,z]=sample(keys,u),[X,,Z]=sample(keys,u+.02)
 const fishing=!hunter&&u>1,low=fishing&&u<13
 const above=low?y+(2.08-height)*ease(u-1)*ease(13-u):y
 const fold=low?ease((u-1.5)*2)*ease((10.2-u)*2):0
 const pitch=hunter?-.88*ease(u-8)*ease((10.2-u)*3)+.32*ease((u-10)*2)*ease(14-u):-.94*ease((u-3)*2)*ease(5.2-u)
 const yaw=atan2(X-x,Z-z)*(hunter?1:1-ease((u-12.94)/1.05))
 const beat=hunter?.45+.46*ease(9-u)-.45*ease(u-8)*ease(11-u)+.5*ease(u-10)*ease(14-u):ease(u+.6)*ease(3-u)+ease(u-9)*ease(14-u)
 return {x,y:above,z,pitch,yaw,fold,beat,fish:hunter&&u>=10.35&&u<24}
}
// Nearby rocks only, on the dry side of the low water mark.
export function nest(chart,p){
 if(p.landX!=null){
  const d=district(chart,p),a=d.piers.find(l=>l.x&&l.y===l.end)||d.piers.find(l=>l.y===l.end)
  if(!a)return null
  const point=d.world(a.x+(a.w/2-.23)*Math.sign(a.x||-1),a.front-.26)
  return {...point,y:a.y+.79,yaw:-d.yaw,post:true}
 }
 for(let i=0;i<24;i++){
  const yaw=i*2.4,x=sin(yaw),z=cos(yaw)
  for(let s=30;s<p.r+350;s+=8){
   const u=p.x+x*s,v=p.z+z*s,h=chart.height(u,v)
   if(h<0||h>.75||!chart.water(u+x*6,v+z*6)||chart.height(u+x*12,v+z*12)>-1)continue
   return {x:u,y:h+.39,z:v,yaw}
  }
 }
 return null
}

const round=210,leave=78
// Her day, as a string of places she is at so many seconds in. The world clock
// drives it, so everybody on the bay watches the same bird take the same fish.
export function outing(chart,h){
 const {x,z}=h,k=floor(h.seed*3)%3,H=13.6+k*1.5,y=chart.height(x,z)+H
 let lake=null
 for(const deep of [-1.3,-.7])for(let r=46;r<=300&&!lake;r+=14)for(let i=0;i<16&&!lake;i++){const a=(i+h.seed)*tau/16,X=x+r*sin(a),Z=z-r*cos(a);if(chart.height(X,Z)<deep&&chart.height(X+16*sin(a),Z-16*cos(a))<deep)lake={x:X,z:Z,a,r}}
 if(!lake)return null
 const {a,r}=lake,D=[sin(a),-cos(a)],N=[-D[1],D[0]],P=(f,s,Y)=>[x+D[0]*f+N[0]*s,Y,z+D[1]*f+N[1]*s],perch=P(.95,.15,y+.42),keys=[{t:leave,p:perch,power:1,tuck:0}]
 // Each leg takes as long as the wings need for it.
 const add=(p,v,power=0,tuck=0)=>{const l=keys.at(-1);keys.push({t:l.t+hypot(p[0]-l.p[0],p[1]-l.p[1],p[2]-l.p[2])/v,p,power,tuck});return keys.at(-1).t}
 add(P(5,.4,y-.5),3.4,1);add(P(16,1,y-1.2),7,1);add(P(38,-8,y+3),10,1)
 for(let f=72;f<r-26;f+=40)add(P(f,-16,y+6),12,f%80<40?.8:0)
 const C=r+4,w=30,back=max(48,C)
 for(let i=0;i<=15;i++){const b=-PI/2-PI/2+i/15*2.25*tau;add(P(back+w*cos(b),w*sin(b),y+8+14*i/15),12.6,i%6===3?.5:0)}
 add(P(back-14,24,y+22),12,.1,.1);add(P(back-9,9,(y+22)*.62),17,0,1);add(P(r-4,-1,3.4),25,0,.8)
 const dive=add(P(r+3,-6,.42),19,.35,.1)
 add(P(r+14,-16,1.6),12,1);add(P(r+10,-34,4),9.5,1)
 for(let f=r-22;f>34;f-=40)add(P(f,-34,mix(5,y+2,1-f/max(60,r))),10.5,1)
 add(P(26,-20,y+1),10.5,1);add(P(13,-7,y+1.4),8,.7);add(P(5,-1.4,y+1),5.5,1)
 const home=add(perch,2.8,1)
 return {keys,perch,lake,dive,home,call:dive-16,top:y,k}
}
export function onWing(o,t){
 const K=o.keys;if(t<=K[0].t||t>=K.at(-1).t)return null
 let i=1;while(K[i].t<t)i++
 const a=K[i-1],b=K[i],z=K[i-2]||a,y=K[i+1]||b,h=b.t-a.t,u=(t-a.t)/h,u2=u*u,u3=u2*u
 const slope=(p,q)=>[0,1,2].map(j=>(q.p[j]-p.p[j])/(q.t-p.t||1)),m0=slope(z,b),m1=slope(a,y)
 return {p:[0,1,2].map(j=>(2*u3-3*u2+1)*a.p[j]+(u3-2*u2+u)*h*m0[j]+(-2*u3+3*u2)*b.p[j]+(u3-u2)*h*m1[j]),
  v:[0,1,2].map(j=>((6*u2-6*u)*a.p[j]+(3*u2-4*u+1)*h*m0[j]+(6*u-6*u2)*b.p[j]+(3*u2-2*u)*h*m1[j])/h),power:mix(a.power,b.power,u),tuck:mix(a.tuck,b.tuck,u)}
}
export const outingTime=(h,clock)=>((clock+h.seed*round)%round+round)%round

const nests=new WeakMap()
export function forgetNests(chart,under){
 for(const site of nests.get(chart)||[]){
  const {x,z,r}=site.p,d=(r||0)+400
  if(under(x-d,z-d,d*2))delete site.at
 }
}
export function fishingSites(chart,i,j,cell,out){
 let cache=nests.get(chart)
 if(!cache){
  const sites=[...chart.ports,...places.filter(p=>p.kind==='isle'&&p.weight>=2)]
  nests.set(chart,cache=sites.map(p=>({p})))
 }
 for(const site of cache){
  const {p}=site
  if(hypot(p.x-cell*(i+.5),p.z-cell*(j+.5))>cell*.71+(p.landX!=null?400:p.r+400))continue
  if(!('at' in site))site.at=nest(chart,p)
  const n=site.at
  if(!n||floor(n.x/cell)!==i||floor(n.z/cell)!==j)continue
  for(const kind of ['cormorant','osprey'])out.push({...n,id:i+'.'+j+'.'+kind+'.'+p.id,kind,n:1,seed:.5,fishing:true})
 }
}
export function fishingPosition(h,t){
 const hunter=h.kind==='osprey',s=birdPath(hunter,t,h.y+.225),z=s.z+(hunter?19:0),a=h.yaw
 return {x:h.x+s.x*cos(a)+z*sin(a),y:s.y+(hunter?0:h.y+.225)-.12,z:h.z+z*cos(a)-s.x*sin(a),yaw:PI-a-s.yaw,speed:0}
}
const outings=new WeakMap()
export function eaglePosition(chart,h,clock){
 if(!outings.has(h))outings.set(h,outing(chart,h))
 const o=outings.get(h),on=o&&onWing(o,outingTime(h,clock))
 const [x,y,z]=on?on.p:o?o.perch:[h.x,chart.height(h.x,h.z)+14.4,h.z]
 return {x,y,z,yaw:on?atan2(on.v[0],-on.v[2]):o?o.lake.a+.35:0,speed:0}
}
