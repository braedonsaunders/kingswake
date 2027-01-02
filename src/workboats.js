import * as T from 'three'
import {Mason,sides,tau,iron,brass} from './portsMason.js'
import {lathe,moulding,scale,wale,rail,hash} from './timbers.js'
import {yard,oiled,dark,cream,tarred} from './shipwright.js'
import {engineRoom,wheelhouse} from './engineRoom.js'
import {reek} from './reek.js'
import {loadOf,holdLimit} from '../shared/goods.js'
// What the boats that work for a living carry besides sails: a hold with the lid
// off, and for two of them a boiler, a funnel and a wheel on either side.
const {sin,cos,PI,min,max,round,abs,ceil}=Math
const black=0x24211f
// --- The hold ------------------------------------------------------------------
// A coaming high enough to stop a cow, and whatever she has aboard stacked in it
// for everybody to see.
export function openHold(root,b,k,{w,d,z,y},paid=false){
 const floor=y-.55,tall=.62
 for(const e of sides){
  b.box('hull',0x7f5b3d,e*w,floor,z,.12,tall+.55,d*2+.12);b.box('hull',0x7f5b3d,0,floor,z+e*d,w*2,tall+.55,.12)
  moulding(b,'oak',dark,[[e*(w+.02),y+tall,z-d-.09],[e*(w+.02),y+tall,z+d+.09]],[e,0,0],scale(rail,.8,1))
  moulding(b,'oak',dark,[[-w-.09,y+tall,z+e*(d+.02)],[w+.09,y+tall,z+e*(d+.02)]],[0,0,e],scale(rail,.8,1))
  for(let i=0;i<=ceil(d*2/1.5);i++){const q=z-d+d*2*i/ceil(d*2/1.5);b.box('oak',dark,e*(w+.1),y-.02,q,.1,tall-.02,.13)}
 }
 b.face('deck',0x8a6c4b,[-w,floor+.02,z+d],[w,floor+.02,z+d],[w,floor+.02,z-d],[-w,floor+.02,z-d],.7)
 // Two beams across keep her sides apart.
 for(const f of [-.34,.34])b.box('oak',oiled,0,y+.1,z+d*f*1.0,w*2,.16,.2)
 // The paymaster's locked chests fill this well for the entire voyage.
 if(paid)return
 // Five loads. The first is on the floor and the last stands over the coaming.
 const step=.94,nx=max(2,Math.floor((w*2-.1)/step)),nz=max(2,Math.floor((d*2-.1)/step)),cells=[]
 for(let l=0;l<3;l++)for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)cells.push([l,i,j,l*10+hash(i*3+l,j)*6+abs(j-nz/2)*.12])
 cells.sort((a,c)=>a[3]-c[3])
 const loads=Array.from({length:5},(_,q)=>{
  const m=new Mason(),part=cells.slice(round(cells.length*q/5),round(cells.length*(q+1)/5))
  for(const [l,i,j] of part){
   const kind=hash(i*5+j,l+3),px=(i-(nx-1)/2)*step,pz=z+(j-(nz-1)/2)*step,py=floor+.03+l*.62,turn=(hash(i,j+l)-.5)*.16
   if(l===2&&kind>.66){m.put('sack',px,py,pz,turn*9,.95);continue}
   if(kind<.6||l<2&&kind<.8)m.put('crate',px,py,pz,turn+(kind<.3?PI/2:0),.86)
   else if(kind<.92)m.put('barrel',px,py,pz,turn*6,.78)
   else m.put('chest',px,py,pz,turn+PI/2,.8)
  }
  const g=m.finish(yard());g.visible=false;g.name='Load';root.add(g);return g
 })
 let was=-1
 return s=>{
  const room=max(1,holdLimit({...s,bill:null})),n=s.bill?5:min(5,ceil(loadOf(s.goods)/room*5))
  if(n===was)return
  was=n;loads.forEach((g,i)=>{g.visible=i<n})
 }
}
// --- Steam ---------------------------------------------------------------------
export function* steamworks(root,b,k,[,paint,trim],deck,lights,tie){
 const {L,B,width,half}=k,{at,w,d}=k.h.house,hz=L*at,W=B*w,D=L*d,big=L>24,y=deck.deck(0,hz/half)-.02,tall=big?2.35:k.h.plant?2.08:1.95
 const top=y+tall,open=k.h.airship===true,tug=k.h.plant==='tug',screw=open||tug&&!k.h.guard
 const engine=k.h.plant?yield* engineRoom(root,b,k.h,y,top,paint,trim,yard(),tie):null
 if(!engine&&big)wheelhouse(b,0,hz,W,D,y,tall,0x55301d)
 else if(!engine){
 yield
 const painted=(x,py,z,a,b2,c,col=cream)=>b.box('hull',col,x,py,z,a,b2,c)
 // The boiler house: smoked oak, a door at each end, and a window for every
 // face that wants to look out.
 painted(0,y,hz,W*2,tall,D*2,0x493325)
 const courses=round(tall/.3);for(const e of sides)for(let i=1;i<courses;i++){b.box('oak',black,e*(W+.004),y+i*tall/courses,hz,.02,.022,D*2);b.box('oak',black,0,y+i*tall/courses,hz+e*(D+.004),W*2,.022,.02)}
 for(const e of sides)for(const f of sides)b.box('oak',paint,e*W,y,hz+f*D,.14,tall,.14)
 for(const e of sides){
  b.box('oak',paint,e*W,y,hz,.06,.2,D*2+.1);const n=max(2,round(D*2/1.45))
  for(let i=0;i<n;i++){
   const q=hz-D+D*2*(i+.5)/n,pane=b.at(e*(W+.035),y+tall*.45,q,e*PI/2)
   pane.box('oak',paint,0,-.07,-.02,.78,.72,.05);pane.panel('cabin',0xffffff,0,0,.012,.62,.58);for(const v of [0])pane.box('oak',cream,v,0,.012,.035,.58,.02);pane.box('oak',cream,0,.275,.012,.62,.03,.02)
  }
  // A door that has been painted shut at least twice.
  const door=b.at(0,y,hz+e*(D+.03),e>0?0:PI);door.box('oak',dark,0,0,-.02,.92,1.78,.05);door.box('hull',paint,0,.03,.0,.76,1.68,.05);door.box('plain',iron,.27,.85,.04,.05,.12,.04)
 }
 }
 b.box('oak',paint,0,top,hz,W*2+.42,.09,D*2+.5);b.box(open?'plain':'deck',open?0x694430:0xb39a78,0,top+.09,hz,W*2+.34,.03,D*2+.42)
 for(const e of sides){b.box('oak',trim,e*(W+.215),top+.005,hz,.02,.075,D*2+.5);b.box('oak',trim,0,top+.005,hz+e*(D+.255),W*2+.42,.075,.02)}
 yield
 // The forge throat widens above the uptake, with a bronze cage round the flue.
 const r=open?.316:big?.91:.54,fz=tug?hz+.81:hz-D*(engine?.58:.42),high=open?1.99:k.h.plant==='liner'?3.35:big?5.4:tug?4.55:3.6
 // Black Spruce carries her uptake aft in a low casing under the
 // pilothouse. The funnel and all four of its stays clear the windows.
 if(tug){
  const a=hz-D*.58
  b.box('plain',black,0,top+.1,(a+fz)/2,.69,.239,fz-a+.56)
  for(const e of sides)b.box('plain',iron,e*.35,top+.13,hz+.24,.03,.15,.81)
 }
 const bronze=0xc8863d,m=b.at(0,top+.1,fz,tug?PI/4:0),n=tug?4:8
 lathe(m,'plain',black,0,0,0,[[r*1.58,0],[r*1.55,high*.21],[r,.36*high],[r*.85,.8*high],[r*1.22,.9*high],[r*1.22,high],[r,high],[r*.68,.8*high]],n)
 for(const [y,w] of [[.05,1.61],[.34,1.1],[.79,.99],[.91,1.29],[.99,1.29]])m.round('brass',bronze,0,high*y,0,r*w,.078,r*w,n,false)
 m.round('plain',0xff9226,0,.105*high,0,1.56*r,.083*high,1.56*r,n,false)
 const vent=top+(tug||k.h.plant==='liner'?.88:.16)*high
 for(const e of sides)lights.push(['halo',e*r,vent,fz,2.7],['wick',e*r,vent,fz,.24*r,.3*r])
 m.round('plain',0xf06a21,0,.865*high,0,1.175*r,.043*high,1.235*r,n,false)
 for(let i=0;i<n;i++){
  const q=m.at(0,0,0,tau*i/n)
  q.beam('plain',iron,[0,0,1.66*r],[0,.37*high,1.07*r],.28*r,.21*r)
  q.beam('brass',bronze,[0,.35*high,r],[0,.8*high,.89*r],.12*r,.074*r)
  q.box('plain',iron,0,.885*high,1.2*r,.38*r,.145*high,.2*r)
  q.box('brass',bronze,0,.95*high,1.29*r,.15*r,.15*r,.06*r)
 }
 for(const e of sides)for(const f of sides)b.cord([[e*(W+.1),top+.1,fz+f*(tug?.93:min(D*.5,1.5))],[e*r*1.05,top+.1+high*.8,fz+f*.05]],.013,tarred,5)
 // The whistle, and the steam pipe she lets off by.
 b.tube('brass',brass,[[r*1.7,top+.1,fz+.1],[r*1.7,top+1.15,fz+.1]],.032,8);lathe(b,'brass',brass,r*1.7,top+1.15,fz+.1,[[.03,0],[.07,.02],[.07,.07],[.03,.09],[.07,.12],[.07,.34],[.02,.4]],12)
 b.tube('plain',iron,[[-r*1.8,top+.1,fz],[-r*1.8,top+high*.42,fz],[-r*1.8-.1,top+high*.45,fz]],.045,8)
 // Split wood for the fire, stacked where the stoker can reach it.
 if(!engine)for(const e of sides)for(let l=0;l<3;l++)for(let i=0;i<5-l;i++)b.tube('oak',[0xb98d5c,0xa67a4c,0xc79d6b][(i+l)%3],[[e*(W*.55)-.4,y+.09+l*.15,hz+D+.62+i*.17+l*.08],[e*(W*.55)+.4,y+.09+l*.15,hz+D+.62+i*.17+l*.08]],.08,8)
 yield
 // --- the wheels
 const R=big?2.45:1.5,wide=(k.h.guard||0)-.28,cy=big?.95:.62,x0=width(hz/half)+.1,x1=x0+wide,mid=(x0+x1)/2,deckY=k.H+.02
 const wheel=new T.Group();wheel.position.set(0,cy,hz);root.add(wheel)
 if(!screw){
 const turning=new Mason(),n=big?14:10
 for(const f of sides){
  for(const x of [x0+.08,x1-.08])for(let i=0;i<n;i++){const a=i*tau/n,c=(i+1)*tau/n;turning.beam('oak',0x9a3b28,[f*x,0,0],[f*x,R*.96*sin(a),R*.96*cos(a)],.06,.09);for(const q of [.5,.9])turning.beam('plain',black,[f*x,R*q*sin(a),R*q*cos(a)],[f*x,R*q*sin(c),R*q*cos(c)],.05,.06)}
  for(let i=0;i<n;i++){const a=i*tau/n;turning.beam('oak',0xb5654a,[f*mid,R*.76*sin(a),R*.76*cos(a)],[f*mid,R*sin(a),R*cos(a)],wide-.1,.06)}
 }
 // Each paddle has its own shaft. Stop it at the journal in the side
 // instead of sending the iron straight through the passenger saloon.
 for(const e of sides){
  const seat=x0-.71,h=big?.24:.16
  turning.beam('plain',black,[e*seat,0,0],[e*x1,0,0],h)
  b.box('plain',black,e*seat,cy-.32,hz,.33,.64,.61)
  b.tube('brass',brass,[[e*(seat-.181),cy,hz],[e*(seat+.24),cy,hz]],h*.88,16)
  for(const v of [-1,1])b.box('oak',dark,e*seat,cy-.49,hz+v*.258,.38,.96,.081)
 }
 wheel.add(turning.finish(yard()))
 yield
 // Boxes over them, with a sunburst on the face, and guards fore and aft.
 const rim=R+.18,seg=22,floorA=Math.asin(min(.95,max(-.6,(deckY-cy)/rim)))
 for(const f of sides){
  const arc=(q,x)=>{const a=floorA+(PI-2*floorA)*q;return [f*x,cy+rim*sin(a),hz+rim*cos(a)]}
  for(let i=0;i<seg;i++){
   const p=[arc(i/seg,x0-.06),arc((i+1)/seg,x0-.06),arc((i+1)/seg,x1+.06),arc(i/seg,x1+.06)];b.face('hull',paint,...(f>0?p.reverse():p),.9)
   for(const x of [x1+.06,x0-.06]){const o=x>mid?1:-1,m=[f*x,deckY,hz],q=[m,arc(i/seg,x),arc((i+1)/seg,x)];b.face('hull',o>0?0x493325:black,...(f*o>0?[q[0],q[2],q[1]]:q),undefined,.95)}
  }
  const face=x1+.075
  moulding(b,'oak',trim,Array.from({length:seg+1},(_,i)=>arc(i/seg,face)),[f,0,0],[[-.02,-.07],[.05,-.06],[.05,.06],[-.02,.07]],{up:[0,0,1]})
  for(let i=0;i<=8;i++){const a=PI*(i+.0)/8;if(i===0||i===8)continue;b.beam('oak',trim,[f*face,deckY+.22*sin(a)+.05,hz+.22*cos(a)],[f*face,cy+(rim-.12)*sin(a),hz+(rim-.12)*cos(a)],.05,big?.2:.13)}
  lathe(b.at(f*(face-.02),deckY+.05,hz,f*PI/2),'gilt',trim,0,0,0,[[0,0],[.3,.0],[.24,.12],[0,.2]],16)
  // The guard: a strip of deck outside her side that carries it all.
  const reach=rim+(big?3.2:1.7),plan=[[x0-.12,hz-reach],[x1+.1,hz-rim*.96],[x1+.1,hz+rim*.96],[x0-.12,hz+reach]],inn=q=>width(max(-1,min(1,q/half)))-.02
  for(const [a,c] of [[plan[0],plan[1]],[plan[2],plan[3]]]){const p=[[f*inn(a[1]),deckY,a[1]],[f*inn(c[1]),deckY,c[1]],[f*c[0],deckY,c[1]],[f*a[0],deckY,a[1]]];b.face('deck',0xb39a78,...(f>0?p.reverse():p));b.face('deck',0x5b4632,...(f>0?p.map(v=>[v[0],v[1]-.12,v[2]]).reverse():p.map(v=>[v[0],v[1]-.12,v[2]])))}
  moulding(b,'oak',dark,plan.map(([x,z])=>[f*x,deckY-.02,z]),[f,0,0],scale(wale,1.1,1.2),{ends:true})
 }
 }
 // Hang the lamp under the eaves. The passage on the tug is only
 // wide enough for one person, and a lamp at face height blocks it.
 for(const e of sides){
  const x=e*(W+.132),v=hz+D*.6
  b.round('brass',brass,x,top-.08,v,.015,.09,.015,7)
  b.put('shiplamp',x,top-.424,v,0,.7)
  lights.push(['halo',x,top-.251,v,2.3],['wick',x,top-.33,v,.047,.099])
 }
 // --- smoke
 const count=96,smoke=reek(count);root.add(smoke.mesh);smoke.mesh.geometry.instanceCount=0
 const born=Array.from({length:count},()=>null),mouth=new T.Vector3();let next=0,due=0,turn=0,last=null
 return {lampY:y+tall*.72,update(s,t,dt,far,wave,helm){
  const way=s.speed||0;turn+=(way/R+(s.oars||0)*.9)*dt;wheel.rotation.x=-turn
  if(engine)engine(s,turn,far,wave,t)
  const shown=!s.yard&&far<900&&s.hp>0;smoke.mesh.visible=shown;if(!shown)return
  let o=root;while(o.parent)o=o.parent;smoke.m.uniforms.density.value=o.fog?.density||0
  root.updateWorldMatrix(true,false);mouth.set(0,top+.1+high,fz).applyMatrix4(root.matrixWorld)
  if(last&&mouth.distanceTo(last)>40)born.fill(null)
  last=mouth.clone();const work=min(1,.25+abs(way)/k.speed+(s.burst?.5:0)+abs(s.oars||0)*.4)
  due-=dt;if(due<=0){due+=.075+.2*(1-work);if(due<0)due=0;born[next]={x:mouth.x,y:mouth.y,z:mouth.z,at:t,r:hash(next,round(t*7)),work};next=(next+1)%count}
  let i=0;for(const p of born){if(!p)continue;const age=t-p.at,life=5+3*p.work;if(age<0||age>life)continue
   const q=age/life,j=i*4,h=i*3;smoke.site.array[j]=p.x+age*(1.1+.5*p.r);smoke.site.array[j+1]=p.y+age*1.25-age*age*.05;smoke.site.array[j+2]=p.z-age*.6*(p.r-.2);smoke.site.array[j+3]=r*1.7+age*(open?.38:big?1.05:.75)
   smoke.habit.array[h]=.15+.6*q;smoke.habit.array[h+1]=p.r;smoke.habit.array[h+2]=(.35+.6*p.work)*(1-q)**1.2*min(1,age*7);i++}
  smoke.helm(0,helm?i:0)
  smoke.mesh.geometry.instanceCount=i;smoke.site.needsUpdate=smoke.habit.needsUpdate=true
 }}
}
