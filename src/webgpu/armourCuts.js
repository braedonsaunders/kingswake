// Shared armour base and reusable cuts for the smith. Every set inherits the
// same bone bindings, cuff/hand/leg/boot scaffolds and material rules, and
// only supplies the overrides that give it its own silhouette and craft.
import {finish,welt,soot} from './armourSmith.js'
export const sides=[-1,1],tau=2*Math.PI,arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const {sin,cos,PI}=Math
export const leather=finish(0x32201a,.03,.71),black=finish(0x141719,.11,.63),bone=finish(0xe2cda5,.08,.51)
export const bronze=finish(0xb37b40,.79,.38),silver=finish(0xd8dedd,.81,.25),iron=finish(0x454c52,.71,.41)
export function metal(g,palette,polish=0){
 return finish(palette[g-1],.64+.05*g,.49-.059*g-polish)
}
export function both(b,fit,part,make){
 for(const s of sides){
  if(part==='arm')b.bind('arm'+s,s*fit.shoulder,0,0,fit.arm,1,fit.arm)
  if(part==='leg')b.bind('thigh'+s,s*10.3,0,-1,fit.leg,1,fit.leg)
  if(part==='boot')b.bind('calf'+s,s*10,0,1.3,fit.leg,1,fit.leg)
  make(s)
 }
}
export const trunk=(b,f,bone='chest')=>b.bind(bone,0,0,0,f.wide,1,f.deep)
export function knuckles(b,s,col,knuckle){
 b.ball(col,s*.45,-4.6,0,2.05,5.13,4.55)
 for(let j=0;j<4;j++){
  b.ball(knuckle,s*2.25,-6,2.94-j*1.94,.71,1.82,.97,7)
  b.line(col,[s*1.96,-6,3-j*1.94],[s*1.88,-2,2-j*1.31],.25)
 }
}
export function toe(b,s,m,trim,high=10){
 b.bind('foot'+s,11*s,0)
 b.shell(m,b.far?[[2,6.7,15,-7.5],[high,6,9,-1]]:[[1,6.75,15,-7.5],[4.7,6.85,15.8,-7.5],[7.2,6.8,14,-6.3],[high,6.3,9,-1],[high+3,5.7,7]])
 if(b.far)return
 b.oval(trim,4.5,6.87,15.8,-7.5,.49)
 b.band(black,3,6.88,15.67,-7.5,2.2)
}
export function strap(b,y,x,z,d,h,edge=bronze,col=leather){
 b.band(col,y,x,z,d,h)
 if(b.far)return
 for(const s of sides)b.oval(welt,y+s*h*.4,x+.07,z+.07,d,.14)
 const w=h*.76,r=d-z-.52,t=h*.43
 b.wire(edge,[[-w,y-t,r],[-w,y+t,r],[w,y+t,r],[w,y-t,r],[-w,y-t,r]],.42)
 b.line(edge,[0,y,r-.16],[w+.48,y,r-.16],.27)
 b.studs(edge,y,x+.1,z+.1,d,.41,16)
}
// A gusseted cloak. The shader reads the distance from the fixed neck
// as a weight, shared by the piping and the cloth beneath it.
export function cape(b,f,cloth,trim,length,width,slant=0,points=0,lining){
 trunk(b,f)
 const n=b.far?10:42,m=b.far?3:10
 const at=(u,t)=>{
  const x=2*u-1,a=x*1.38,v=sin(8*a+.84*t),k=sin(t*PI*.5)
  const edge=points?points*(1-cos(10*PI*u))*.5:0
  const flared=Math.min(1,t*4)
  return [sin(a)*(15+10*flared+(width-25)*k),
   153-t*(length-9*x*x+x*slant-edge)+t*v,
   -1+cos(a)*(15+7*flared)+t*(9+2.5*v)+1.6*k*v,.85+.15*v,t]
 }
 b.grid(cloth,n,m+1,(u,i)=>at(u,i/m),false)
 if(lining&&!b.far)b.grid(lining,n,m+1,(u,i)=>{
  const p=at(u,i/m)
  p[2]-=.4
  p[1]-=.55*i/m
  return p
 },false,true)
 if(!b.far){
  for(const t of [1,.963])b.wire(trim,arc(n,u=>[...at(u,t).slice(0,3),t===1?.49:.21,t]))
  for(const u of [0,1])b.wire(trim,arc(m,t=>[...at(u,t).slice(0,3),.36,t]))
 }
}
// Shingled plates, each pressed over a central rib. The ends turn in
// toward the body. Use a single stepped skirt at a distance.
export function scales(b,m,alt,y,x,z,d,h,n,lo=-PI,hi=PI){
 if(b.far){b.band(m,y,x,z,d,h,{lo,hi,n:8});return}
 for(let j=0;j<n;j++){
  const a=lo+(hi-lo)*(j+.5)/n
  b.grid(j%3?m:alt,6,5,(u,i)=>{
   const w=2*u-1,t=i/4,v=a+(hi-lo)/n*w*(.56-.5*t**4)
   const r=(1-Math.abs(w))*.86+1.5*t-.45*t**5
   return [(x+r)*sin(v),y+h*(.54-1.2*t)+.32*h*t*t*w*w,d-(z+r)*cos(v),.65+.32*t+.23*(1-Math.abs(w))]
  },false,true)
  b.ball(alt,(x+.93)*sin(a),y+.34*h,d-(z+.93)*cos(a),.38,.38,.38,5)
 }
}
export function crosslace(b,y,z,n,step,w=2.6,col=welt){
 if(b.far)return
 for(let i=0;i<n;i++)for(const s of sides){
  b.line(col,[w*s,y+i*step,z],[-w*s,y+(i+1)*step,z-.35],.19,5)
  b.ball(soot,w*s,y+i*step,z+.14,.46,.49,.24,5)
 }
}
export function sleeve(b,col,edge,y=119){
 b.shell(col,[[y,7.3],[132,8.8],[145,9.3],[150,7],[151,.2]])
 if(!b.far)b.band(edge,y+1.7,7.89,7.94,0,2.75)
}
// One shared base for every fitted armour set. Each set only overrides the
// parts, finishes or flags that differ from this base.
export const armourBase={
 drape:false,
 room:0,
 palette:g=>({g}),
 body(b,p,f){
  if(this.chest){trunk(b,f);this.chest(b,p,f)}
  if(this.hips){trunk(b,f,'hips');this.hips(b,p,f)}
  if(this.arm)both(b,f,'arm',s=>this.arm(b,p,s,f))
 },
 hands(b,p,f){
  for(const s of sides){
   b.bind('elbow'+s,s*f.wrist,88,0,f.arm,1,f.arm)
   this.cuff(b,p)
   if(b.far)continue
   b.bind('hand'+s,s*f.wrist,88)
   if(this.glove)this.glove(b,p,s)
   else knuckles(b,s,this.palm?.(p)||leather,this.knuckle?.(p)||p.trim||p.edge||iron)
  }
 },
 legs(b,p,f){
  both(b,f,'leg',s=>{
   this.thigh?.(b,p,s,f)
   if(this.knee){b.bind('calf'+s,s*10,0,0,f.leg,1,f.leg);this.knee(b,p,s,f)}
  })
 },
 feet(b,p,f){
  both(b,f,'boot',s=>{
   this.greave?.(b,p,s,f)
   if(this.shoe)this.shoe(b,p,s,f)
   else toe(b,s,this.boot?.(p)||leather,this.bootTrim?.(p)||p.trim||black)
  })
 }
}
export const armourSet=overrides=>Object.assign(Object.create(armourBase),overrides)
