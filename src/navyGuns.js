import * as T from 'three'
import {bearing,clamp,direction,loft,offset,range,specs,traverse,volley,wrap} from '../shared/navy.js'

// What a gunner sees: the way each shot will go, where it will come down, how
// far the bank can be trained, and how much of the next charge is home. The
// server asks the same sums of the same guns, so what is drawn is what happens.
const {sin,cos,max,min,hypot,PI}=Math,steps=30,ways=26,rings=34
const ready=[1.9,1.42,.62],sure=[2.7,.62,.13],wait=[.55,.72,.86],never=[1.7,.24,.14],foe=[2.6,.2,.08],pale=[1.1,.98,.74]

export function gunsight(scene,chart,wave){
 const group=new T.Group();group.visible=false;scene.add(group)
 const n=ways*(steps+1)*2,g=new T.BufferGeometry(),pos=new Float32Array(n*3),uv=new Float32Array(n*3),col=new Float32Array(n*4),index=[]
 for(let w=0;w<ways;w++)for(let i=0;i<steps;i++){const a=(w*(steps+1)+i)*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
 g.setIndex(index)
 for(const [k,a,s] of [['position',pos,3],['path',uv,3],['hue',col,4]])g.setAttribute(k,new T.BufferAttribute(a,s).setUsage(T.DynamicDrawUsage))
 const time={value:0},common={transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}
 // path: along, across, and whether it beats.
 const lines=new T.Mesh(g,new T.ShaderMaterial({name:'Shot guides',...common,uniforms:{time},
  vertexShader:'attribute vec4 hue;attribute vec3 path;varying vec4 c;varying vec3 q;void main(){c=hue;q=path;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time;varying vec4 c;varying vec3 q;
   void main(){float e=1.-abs(q.y);float core=smoothstep(.0,.55,e);float beat=mix(1.,.42+.58*smoothstep(.35,.95,sin(q.x*38.-time*9.)*.5+.5),q.z);
   gl_FragColor=vec4(c.rgb*core*beat*c.a,1.);}`}))
 lines.frustumCulled=false;lines.renderOrder=940;lines.material.depthTest=true
 const plate=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2).rotateX(-PI/2))
 const at=new T.InstancedBufferAttribute(new Float32Array(rings*4),4),hue=new T.InstancedBufferAttribute(new Float32Array(rings*4),4)
 plate.setAttribute('at',at);plate.setAttribute('hue',hue);plate.instanceCount=0
 const marks=new T.Mesh(plate,new T.ShaderMaterial({name:'Fall of shot',...common,depthTest:false,uniforms:{time},
  vertexShader:'attribute vec4 at;attribute vec4 hue;varying vec4 h;varying vec2 q;void main(){h=hue;q=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(at.xyz+vec3(position.x,0.,position.z)*at.w,1.);}',
  // hue.a: 0 a shot in the water, 1 the ship it is meant for, 2 out of reach, 3 a wide blast.
  fragmentShader:`uniform float time;varying vec4 h;varying vec2 q;
   float ring(float r,float at,float w){float d=fwidth(r);return 1.-smoothstep(w,w+d*1.6,abs(r-at));}
   void main(){float r=length(q),a=atan(q.y,q.x),k=0.;if(r>1.)discard;
    if(h.a<.5){k=ring(r,.8,.07)+.9*(1.-smoothstep(.12,.2,r))+.22*(1.-smoothstep(.0,.8,r));}
    else if(h.a<1.5){float t=step(.36,fract((a+time*.7)/1.5708));k=ring(r,.93,.022)*t+.07*smoothstep(.4,.93,r);}
    else if(h.a<2.5){vec2 p=abs(q);k=(1.-smoothstep(.05,.1,abs(p.x-p.y)))*step(r,.72)*step(.16,r);}
    else k=ring(r,.96,.014)+.1*smoothstep(.2,.96,r);
    gl_FragColor=vec4(h.rgb*k,1.);}`}))
 marks.frustumCulled=false;marks.renderOrder=941
 group.add(lines,marks)
 let row=0,dots=0,eye
 const a=new T.Vector3(),b=new T.Vector3(),side=new T.Vector3(),view=new T.Vector3()
 // One ribbon through f(t), turned to face the eye and never thinner than it can show.
 function ribbon(f,colour,{alpha=1,lit=1,rest=colour,beat=false,width=.05,thin=.0011}={}){
  if(row>=ways)return
  const base=row++*(steps+1)*2
  for(let i=0;i<=steps;i++){
   const t=i/steps;f(t,a);f(min(1,t+.02),b);if(t>.97){f(t-.02,view);b.copy(a).add(a).sub(view)}
   view.subVectors(eye,a);const far=view.length();side.subVectors(b,a).cross(view).normalize().multiplyScalar(max(width,far*thin))
   const on=t<=lit,c=on?colour:rest,fade=alpha*min(1,t*9)*(on?1:.42)
   for(let j=0;j<2;j++){const k=base+i*2+j,s=j?1:-1;pos.set([a.x+side.x*s,a.y+side.y*s,a.z+side.z*s],k*3);uv.set([t,s,beat&&on?1:0],k*3);col.set([c[0],c[1],c[2],fade],k*4)}
  }
 }
 function mark(x,z,size,colour,kind=0,k=1){
  if(dots>=rings)return
  at.setXYZW(dots,x,(wave?.(x,z,time.value)||0)+.3,z,size);hue.setXYZW(dots++,colour[0]*k,colour[1]*k,colour[2]*k,kind)
 }
 // Along the path until it meets something that is not the lake.
 function clear(o,to,y,high){
  for(let i=1;i<18;i++){const t=i/18,x=o.x+(to.x-o.x)*t,z=o.z+(to.z-o.z)*t,h=chart.height(x,z);if(h>.2&&h>(y+4*high*t)*(1-t))return t}
  return 1
 }
 const out={
  // aim: {bank,target,pick,load} or nothing. Gives back what the bank would do.
  draw(camera,s,aim,foes,now,clock){
   row=dots=0;eye=camera.position;time.value=clock
   let done=null
   if(aim){
    const {bank,target,pick,load}=aim,h=specs(s),deck=bank==='deck',plan=volley(s,bank,target,h),kind=deck?s.fit.deck:s.ammo
    const far=range(s,target)>plan.max+4,wide=Math.abs(plan.angle)>traverse(bank)+.02,mortar=kind==='pot'
    let good=0
    for(const {from,to,y} of plan.guns){
     const d=range(from,to),high=loft(kind,d),reach=clear(from,to,y,high),hit=pick&&!far&&!wide&&reach===1
     good+=hit?1:0
     const c=far||wide||reach<1?never:hit?sure:ready
     ribbon((t,v)=>{const u=t*reach;v.set(from.x+(to.x-from.x)*u,(y+4*high*u)*(1-u)+.12*u,from.z+(to.z-from.z)*u)},load<1?ready:c,{lit:load,rest:wait,beat:load>=1&&!far,
      // Once they have gone off, look at the shot and not at the line of it.
      alpha:load<1?.1+.6*load*load:1,width:.07,thin:.0019})
     const size=clamp(1+d*.011,1.3,3.6),x=from.x+(to.x-from.x)*reach,z=from.z+(to.z-from.z)*reach
     mark(x,z,size,load<1?wait:c,far||wide||reach<1?2:0)
    }
    if(mortar)mark(plan.mid.x,plan.mid.z,14,load<1?wait:good?sure:ready,3)
    // How far round the carriages go, and how far out they carry.
    if(!deck){
     const dir=direction(s,bank),w=traverse(bank),edge=(a,d,v)=>v.set(s.x+sin(a)*d,.34+(wave?.(s.x+sin(a)*d,s.z-cos(a)*d,clock)||0),s.z-cos(a)*d)
     for(const k of [-w,w])ribbon((t,v)=>edge(dir+k,h.L*.4+t*(plan.max-h.L*.4),v),pale,{alpha:.4,width:.07,thin:.0013})
     ribbon((t,v)=>edge(dir-w+t*2*w,plan.max,v),pale,{alpha:.55,width:.12,thin:.0016})
    }
    if(pick){const q=specs(pick);mark(pick.x,pick.z,q.L*.72,load<1?wait:good?sure:far?never:ready,1,.8)}
    done={good,far,wide,distance:plan.distance,max:plan.max,guns:plan.guns.length}
   }
   // Somebody else's guns, laid on us.
   for(const e of foes){
    const left=e.aimAt-now;if(!(left>-.05)||e.hp<=0)continue
    const q=specs(e),k=clamp(1-left/1.25,0,1),from=offset(e,(e.aimBank==='left'?-1:e.aimBank==='right'?1:0)*q.B*.5,e.aimBank==='deck'?-q.L*.4:0),to=offset(s,0,-s.speed*range(e,s)/120*.8),d=range(from,to),high=loft('round',d)
    ribbon((t,v)=>v.set(from.x+(to.x-from.x)*t,(q.H+.7+4*high*t)*(1-t)+.8*t,from.z+(to.z-from.z)*t),foe,{lit:.12+.9*k,rest:foe,alpha:.35+.65*k,width:.09,thin:.0024,beat:k>.6})
    mark(to.x,to.z,4+6*(1-k),foe,1,.5+.6*k)
   }
   const on=row>0||dots>0;group.visible=on
   if(on){
    g.setDrawRange(0,row*steps*6);for(const k of ['position','path','hue'])g.attributes[k].needsUpdate=true
    plate.instanceCount=dots;at.needsUpdate=hue.needsUpdate=true;lines.visible=row>0;marks.visible=dots>0
   }
   return done
  },
  // Nobody is laying a gun, so nothing is drawn of where it would fall.
  hide(){group.visible=false},
  dispose(){scene.remove(group);g.dispose();plate.dispose();lines.material.dispose();marks.material.dispose()}
 }
 return out
}
// The bank that bears on wherever the captain is looking.
export function bankFor(s,view){
 const rel=wrap(view-s.yaw),off=Math.abs(rel)
 return off>.68&&off<2.5?rel<0?'left':'right':'deck'
}
