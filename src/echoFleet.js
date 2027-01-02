import {sailingShip} from './echoShips.js'
import {soul,crate,barrel,bucket,WOOD,DARK,SNOW} from './echoKit.js'
import {soft,bob,H} from './echoScenes.js'
const {sin,cos,PI,abs}=Math

// The boats, each on the day it is remembered for. Bows are built at -Z, so a
// boat turned by a goes towards (-sin a, -cos a).
// Planks out from the shore, for whoever came down to look.
function quay(kit,x0,x1,z,{w=3.4,y=.75}={}){
 kit.part(b=>{b.box('g',WOOD,(x0+x1)/2,y-.14,z,x1-x0,.14,w);for(let x=x0+.4;x<x1;x+=1.1)b.box('g',DARK,x,y-.02,z,.05,.03,w);for(let x=x0+.6;x<x1;x+=4.2)for(const f of [-1,1])b.beam('g',DARK,[x,-1.6,z+f*w*.44],[x,y+(f<0?.7:0),z+f*w*.44],.26)},{motes:.5})
 return y
}
export const fleet={
 'northern-belle'(kit){
  const o=kit.empty(0,0,5,PI/2),{s:hull,L,B,free}=sailingShip(kit,o,true);quay(kit,-17,17,10.6)
  kit.part(b=>{for(let i=0;i<6;i++)(i%2?barrel:crate)(b,-8+i*3,.75,11,.9)})
  for(const x of [-9,9])kit.lamp(x,1.7,11,{size:2})
  // Everything it burns from is part of the ship: her deck and rails, the cabin windows, then masts, yards and canvas.
  const a=L*.3,w=B*.71,d=L*.23,h=2.55,masts=[[-8,13],[1,17],[10,11]],flame=(x,y,z,wide,tall)=>['flame',x,y,z,wide,tall]
  const yards=masts.flatMap(([z,H])=>(H>12?[H*.59,H*.85]:[H*.78]).map(y=>[z,y,y*.36]))
  // A few great bodies of it, each rooted on her, not a row of little tongues.
  const deck=[[-12.5,2.6,3],[-9,4.2,5.2],[-4.5,3.2,3.6],[-2,4.6,6],[3.5,3,3.4],[6.5,3.8,4.6]].map(([z,wide,tall],i)=>flame((H(i,2)-.5)*B*.4,free-.1,z,wide,tall))
  for(let j=0;j<4;j++)deck.push(flame((H(j,3)-.5)*w*.6,free+h,a+(j-1.5)*d/4,2+H(j,4),2.6+2.4*H(j,5)))
  const rails=[];for(const f of [-1,1])for(const [i,t] of [.08,.17,.31,.42,.5,.63].entries())rails.push(flame(f*hull.half(t)*1.04,hull.sheer(t)+.25,hull.Z(t),1.5+H(i,f+5),1.5+1.6*H(i,f+7)))
  for(const f of [-1,1])for(let j=0;j<5;j++)rails.push(flame(f*(w/2+.22),free+h*.3,a+(j-2)*d/5,1.2,2.4))
  // Up the masts and out along the ropes to them.
  const spars=masts.flatMap(([z,H_],i)=>[...Array.from({length:Math.floor((H_-free)/2.6)},(_,k)=>flame(0,free+1+k*2.6,z,1.2,3.2)),...[-1,1].flatMap(f=>[.25,.5,.72].filter((_,k)=>H(i*7+k,f+3)>.35).map(u=>flame(f*hull.half(z/L+.5)*(1-u),free+.6+u*(H_-free-1.4),z,.8,1.7)))])
  const canvas=yards.flatMap(([z,y,r],k)=>[flame(0,y-1.6,z,3.4,3.4+1.6*H(k,8)),flame(-r*.7,y-.4,z,1.6,2),flame(r*.7,y-.4,z,1.6,2.2)])
  const smoke=masts.flatMap(([z,H_])=>[0,1,2,3,4,5,6,7,8].map(k=>['smoke',-k*.6,H_*.55+k*1.5,z+k*1.2,.95,Math.max(0,1-.2*k)]))
  const glow=[];for(const f of [-1,1])for(let i=0;i<5;i++)glow.push(['halo',f*(B/2+2),.6,-12+i*6,11])
  // Her light lies on the water before the quay and beyond her.
  // Broken pieces of it, as light lies on moving water.
  const shine=Array.from({length:46},(_,i)=>{const z=i<30?-1+11*H(i,2)-7*H(i,3):13+6*H(i,2),x=-15+30*H(i),long=.7+2.4*H(i,4);const m=kit.ribbon([[x,.12,z],[x+long*.5,.12,z+.12],[x+long,.12,z]],.16+.3*H(i,5),{hot:true,speed:.5});m.visible=false;return m})
  const fires=[kit.fire([...deck,['spark',0,free+2,-2,5,12]],{to:o}),kit.fire([...rails,...glow,['halo',0,5,3,18]],{to:o}),kit.fire([...spars,['spark',0,9,1,3,18]],{to:o}),kit.fire([...canvas,['halo',0,11,0,30]],{to:o}),kit.fire(smoke,{to:o})]
  for(const f of fires)f.power=0
  // Canvas shaken loose from the yards, burnt full of holes.
  const rags=kit.part(b=>{for(const [k,[z,y]] of yards.entries()){const drop=2.2+1.4*H(k),wide=3.4;for(let i=0;i<6;i++)for(let j=0;j<5;j++){if(H(k*31+i,j)<.08+.09*j)continue
     const p=(i,j)=>[.55*Math.sin(j/5*PI)+.12*Math.sin(i+k),y-.2-drop*j/5,z+wide*(i/6-.5)*(1+.1*j/5)];b.face('g',j>2?0x2e211a:0x9c8a6c,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1));b.face('g',j>2?0x2e211a:0x9c8a6c,p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j))}}},{to:o,motes:.4})
  // The dockside turns out with buckets.
  const men=[0,1,2,3].map(i=>kit.part(b=>{soul(b,0,0,0,0,{pose:i%2?'cheer':'push',hat:i%3,tone:[0xb8573d,0x6b7f94,0x58734f,0xd0b070][i]});if(!(i%2))bucket(b,0,.86,.55)},{motes:.3}))
  kit.every(({s,t,rest})=>{const T=rest?0:s,f=[(T-6)/4,(T-8)/5,(T-11)/5,(T-13)/5,(T-7)/6],out=soft((T-34)/6)
   fires.forEach((m,i)=>{m.power=soft(f[i])*(1-(i<4?.85:.3)*out)});kit.u.burn.value=soft((T-10)/12)*.8;rags.visible=T>9&&T<36;for(const m of shine)m.visible=T>9&&T<37
   const down=soft((T-30)/14);o.position.y=bob(t)*.6-2.1*down;o.rotation.z=.006*sin(t*.8)+.1*down;o.rotation.x=.03*down
   men.forEach((m,i)=>{const run=sin(t*.9+i*1.7);m.position.set(-12+i*7.5+2.4*run,.75,11.4);m.rotation.y=i%2?PI:PI/2*Math.sign(Math.cos(t*.9+i*1.7));m.visible=T>9&&!rest})});return {sound:'echo-blaze',feel:.15,time:46}
 },
 aletis(kit){
  const o=kit.empty(0,0,0,.35);sailingShip(kit,o,false);kit.sheet('ice',86,86,{y:.09,edge:16,cut:2.6})
  // What the lake pushed up against her.
  const slabs=kit.crowd(b=>b.facets('g',SNOW,0,0,0,1,.16,.8,5),46,i=>[0,-3,0]),at=Array.from({length:46},(_,i)=>{const f=i%2?1:-1,z=-10+20*H(i),out=2.4+2.2*H(i,2)*(1-.4*abs(z)/10);return [cos(.35)*f*out+sin(.35)*z,-sin(.35)*f*out+cos(.35)*z,f,i]})
  kit.swarm(900,70,16,70,{fall:1.5,size:1.1,wild:.6});kit.part(b=>{for(const [x,z,a] of [[9,7,-2.4],[10.4,6,-2.1]])soul(b,x,.12,z,a,{hat:2,tone:0x35506b})})
  kit.every(({s,t,rest})=>{const T=rest?14:s,raised=soft((T-27)/10),press=soft((T-3)/12)*(1-raised),down=soft((T-15)/11)*(1-raised);for(const [x,z,f,i] of at){const u=soft((T-2-9*H(i,5))/5),e=1.35-.35*u+.64*raised;slabs.put(i,x*e,-.3+.55*u*H(i,3)+.12,z*e,H(i,4)*6,.7+.9*H(i,6),.5*u*(H(i,7)-.3),f*(.25+.55*H(i,8))*u)}
   o.position.y=(1-press)*bob(t)-2.5*down;o.rotation.z=.05*press*sin(1+T*.3)+.2*down;o.rotation.x=-.07*down});return {sound:'echo-ice',feel:.1,time:40}
 }
}
