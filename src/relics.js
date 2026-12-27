import * as T from 'three'
import {Mason,sides,brass,gilt,granite,lime,oak,tau} from './portsMason.js'
import {band,lathe,moulding,norm} from './timbers.js'
import {wrought,worn,stud} from './portsIronwork.js'
import {burning} from './flames.js'
import {yard} from './shipwright.js'
import {has} from './props.js'
import {sites} from '../shared/discover.js'

// The five lost pieces of the harbours' charter. Each lies in an iron-bound
// coffer on an old waystone, under a light that goes out once it is claimed.
const {sin,cos,PI,atan2,abs}=Math
export const chest={W:.54,D:.36,H:.4}
const {W,D,H}=chest,walnut=0x5d3a24

function waystone(b,i,ground){
 // Three weathered steps, a moulded slab, and a rune cut into the front.
 lathe(b,'stone',granite,0,-1.5,0,[[1.02,0],[1.0,.98],[.95,1.02]],8)
 lathe(b,'stone',0x9c907c,0,-.5,0,[[.9,0],[.88,.3],[.83,.34]],8)
 lathe(b,'stone',lime,0,-.18,0,[[.8,0],[.86,.05],[.86,.12],[.8,.17],[.76,.18],[.0001,.18]],8)
 const m=b.at(0,0,0,0)
 for(let k=0;k<3;k++){const a=k/3*tau+i;m.tube('brass',gilt,[[.1*cos(a),-.31+.1*sin(a),.835],[.1*cos(a+1.6),-.31+.1*sin(a+1.6),.835]],.007,4)}
 for(let k=0;k<7;k++){const a=k*2.4+i,r=.95+.4*((k*7+i)%5)/5;b.put('boulder'+(1+(k+i)%4),r*cos(a),ground(r*cos(a),r*sin(a))-.08,r*sin(a),a*3,.14+.07*(k%3))}
}
// Boards and straps of the box, open at the top so that the hoard can be seen.
export function box(b){
 const edge=[[-.02,-.03],[.02,-.03],[.026,-.022],[.026,.022],[.02,.03],[-.02,.03]]
 b.box('oak',walnut,0,.02,0,W*2-.02,.05,D*2-.02)
 for(let k=0;k<4;k++){
  const y=.04+k*H/4,h=H/4-.006
  for(const f of sides){
   b.box('oak',k%2?oak:0x744a2d,0,y,f*(D-.022),W*2,h,.044)
   b.box('oak',k%2?0x744a2d:oak,f*(W-.022),y,0,.044,h,D*2-.08)
  }
 }
 for(const f of sides)for(const g of sides)moulding(b,'brass',wrought,[[f*W,.03,g*D],[f*W,.04+H,g*D]],[f,0,g],[[-.05,-.05],[.012,-.05],[.014,0],[.012,.05],[-.05,.05]],{up:[-g,0,f],size:1})
 for(const y of[.06,.02+H])for(const f of sides){
  moulding(b,'brass',wrought,[[-W-.006,y,f*(D+.004)],[W+.006,y,f*(D+.004)]],[0,0,f],[[-.004,-.028],[.007,-.028],[.009,0],[.007,.028],[-.004,.028]],{size:1})
  moulding(b,'brass',wrought,[[f*(W+.004),y,-D],[f*(W+.004),y,D]],[f,0,0],[[-.004,-.028],[.007,-.028],[.009,0],[.007,.028],[-.004,.028]],{size:1})
 }
 for(const x of[-.3,.3]){
  moulding(b,'brass',wrought,[[x,.03,D+.006],[x,.04+H,D+.006]],[0,0,1],[[-.004,-.034],[.008,-.034],[.01,0],[.008,.034],[-.004,.034]],{up:[1,0,0],size:1})
  for(let k=0;k<5;k++)stud(b,x,.09+k*.08,D+.016,.013)
 }
 // Lock plate, keyhole and hasp.
 b.box('brass',brass,0,.21,D+.008,.15,.17,.014)
 lathe(b,'brass',gilt,0,.3,D+.01,[[.0001,0],[.024,.002],[.024,.01],[.0001,.012]],10)
 b.box('plain',0x060504,0,.24,D+.016,.012,.045,.002)
 for(const f of[-1,1])for(const y of[.2,.36])stud(b,f*.06,y,D+.015,.009,gilt)
 for(const f of sides)b.tube('brass',worn,Array.from({length:9},(_,k)=>{const a=k/8*PI;return [f*(W+.02+.045*sin(a)),.3-.07*sin(a),.09*cos(a)]}),.011,6)
 for(const x of[-W+.09,W-.09])for(const z of[-D+.08,D-.08])lathe(b,'brass',wrought,x,-.0,z,[[.035,0],[.045,.01],[.03,.03]],8)
}
// A coopered lid about its hinge at the back, y up and z forward.
export function lid(b){
 const n=9,arc=(a,r)=>[D+r*-cos(a)*1.0,r*.62*sin(a)]
 for(let k=0;k<n;k++){
  const a=k/n*PI,c=(k+1)/n*PI
  for(const [r,f]of[[D+.006,1],[D-.034,-1]])band(b,f<0?'canvas':'oak',1,(i,e)=>{const t=f<0?(e?c:a):e?c-.012:a+.012,[z,y]=arc(t,r),N=norm([0,sin(t)*1.6,-cos(t)]);return [[i?W:-W,y,z],f>0?N:N.map(v=>-v),i*W*2/1.5,(k+e*.94)*.13,f<0?0x8f2a22:k%2?oak:0x7c5030]})
 }
 for(const f of sides)for(let k=0;k<n;k++){const a=arc(k/n*PI,D),c=arc((k+1)/n*PI,D),p=[f*W,a[1],a[0]],q=[f*W,c[1],c[0]],m=[f*W,0,D];b.face('oak',walnut,...(f>0?[m,p,q]:[m,q,p]));for(const v of[p,q,m])v[0]-=f*.03;b.face('oak',0x4a2e1d,...(f>0?[m,q,p]:[m,p,q]))}
 const strap=(x,w)=>{
  for(let k=0;k<14;k++)band(b,'brass',1,(i,e)=>{const [z,y]=arc((k+e)/14*PI,D+.018),t=(k+e)/14*PI;return [[x+(i?w:-w),y,z],norm([0,sin(t)*1.6,-cos(t)]),0,0,wrought]})
  for(const f of sides)for(let k=0;k<14;k++)band(b,'brass',1,(i,e)=>{const [z,y]=arc((k+i)/14*PI,e?D+.018:D+.004);return [[x+f*w,y,z],[f,0,0],0,0,wrought,.8]})
  for(let k=1;k<7;k++){const t=k/7*PI,[z,y]=arc(t,D+.02);lathe(b,'brass',worn,x,y,z,[[.012,-.004],[.01,.006],[.0001,.01]],6)}
 }
 strap(-.3,.036);strap(.3,.036);strap(-W+.03,.03);strap(W-.03,.03)
 b.tube('brass',brass,[[0,.02,D*2+.012],[0,-.03,D*2+.03],[0,-.09,D*2+.026]],t=>.03-.008*t,8)
 for(const x of[-.3,.3])b.tube('brass',worn,[[x-.045,0,-.01],[x+.045,0,-.01]],.014,8)
}
export function hoard(b){
 // Coin heaped to the brim, with cups and a roll of parchment in it.
 const lift=(x,z)=>.3+.13*Math.exp(-(x*x*7+z*z*11))+.02*sin(x*23)*cos(z*19)
 band(b,'brass',1,(i,e)=>[[i?W-.05:-W+.05,.27,e?D-.05:-D+.05],[0,1,0],0,0,0x7a4f14])
 for(let k=0;k<130;k++){
  const a=k*2.39996,r=Math.sqrt(k/130),x=r*cos(a)*(W-.09),z=r*sin(a)*(D-.08),y=lift(x,z),t=sin(k*7.3)*.5,u=cos(k*4.1)*.5
  const n=norm([t,1,u]),s=norm([1,-t,0]),q=[n[1]*s[2]-n[2]*s[1],n[2]*s[0]-n[0]*s[2],n[0]*s[1]-n[1]*s[0]],R=.027
  const at=(g,h,l=1)=>[0,1,2].map(i=>[x,y,z][i]+(s[i]*cos(g)+q[i]*sin(g))*R*l+n[i]*h)
  band(b,'brass',9,(i,e)=>{const g=i/9*tau;return [at(g,e*.006),[0,1,2].map(j=>s[j]*cos(g)+q[j]*sin(g)),0,0,k%5?gilt:0xd9dde0,.8]})
  const c=b.vertex('brass',k%5?0xffd27a:0xe8ecef,at(0,.006,0),n,0,0);let last
  for(let i=0;i<=9;i++){const v=b.vertex('brass',k%5?gilt:0xcfd5d9,at(i/9*tau,.006),n,0,0);if(i)b.link('brass',c,last,v);last=v}
 }
 if(has('goblet'))b.put('goblet',-.27,.31,-.06,1,.9,null,0,.7)
 if(has('chalice'))b.put('chalice',.29,.3,.02,2,.8,null,.5,-.4)
 b.tube('lime',0xeadbb5,[[-.13,.45,-.12],[.02,.465,-.08],[.17,.45,-.03]],.028,10)
 b.tube('plain',0x9a1f18,[[.01,.465,-.084],[.035,.465,-.076]],.0305,10)
}
function gem(){
 // An old brilliant, table up, turning slowly in its own light.
 const g=new T.BufferGeometry(),p=[],rows=[[.0001,-.2],[.13,.02],[.135,.04],[.085,.1],[.0001,.1]],n=8
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
  const pt=(r,i,o)=>[rows[r][0]*cos((i+o)/n*tau),rows[r][1],rows[r][0]*sin((i+o)/n*tau)]
  const o=j%2*.5,q=(j-1)%2*.5
  p.push(...pt(j-1,i,q),...pt(j,i,o),...pt(j-1,i+1,q),...pt(j,i,o),...pt(j,i+1,o),...pt(j-1,i+1,q))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 return g
}
export function relics(scene,t){
 const cut=gem(),light=new T.MeshStandardMaterial({name:'Relic light',color:0xffc65c,emissive:0xff9a2c,emissiveIntensity:1.6,roughness:.06,metalness:.1,side:T.DoubleSide})
 light.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float rim=1.-abs(dot(normal,normalize(vViewPosition)));\n totalEmissiveRadiance*=.45+2.4*rim*rim;')}
 const all=sites.map((site,i)=>{
  const {x,z}=site,base=new T.Group()
  base.position.set(x,t.height(x,z)+.35,z);base.rotation.y=atan2(-x,-z)
  const still=new Mason(),top=new Mason(),inside=new Mason()
  const a=base.rotation.y,floor=(u,v)=>t.height(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a))-base.position.y
  waystone(still,i,floor);box(still);lid(top);hoard(inside)
  const palette=yard(),hinge=top.finish(palette),gold=inside.finish(palette)
  hinge.position.set(0,.04+H,-D)
  const stone=new T.Mesh(cut,light);stone.scale.setScalar(1.25)
  const glow=burning([['halo',0,1.45,0,1.7],['spark',0,1.1,0,.25,.9]])
  base.add(still.finish(palette),hinge,gold,stone,glow)
  scene.add(base)
  return {site,base,hinge,gold,stone,glow,open:0}
 })
 return (w,clock,dt,eye)=>{
  for(const o of all){
   const claimed=!!w.found?.[o.site.id],y=t.height(o.site.x,o.site.z)+.35
   if(abs(o.base.position.y-y)>.001)o.base.position.y=y
   o.open=T.MathUtils.damp(o.open,claimed?1:0,5,dt)
   o.hinge.rotation.x=-1.85*o.open
   o.gold.visible=o.open>.02
   o.stone.visible=o.glow.visible=!claimed
   o.stone.position.y=1.42+sin(clock*1.7+o.site.x)*.06;o.stone.rotation.y=clock*.8
   o.base.visible=!eye||(eye.x-o.site.x)**2+(eye.z-o.site.z)**2<130**2
  }
 }
}
