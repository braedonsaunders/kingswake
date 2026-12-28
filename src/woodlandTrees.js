import * as T from 'three'
import {streetRandom} from '../shared/streets.js'
import {trunkMaterial} from './woodlandWind.js'
import {bough} from './foliage.js'
import {tau} from './wildPlants.js'
import {crownLean} from './crowns.js'
import {treeNames} from '../shared/grove.js'

const {sin,cos,min,max,abs}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)
const up=V(0,1,0)

export function strips(){
 const pos=[],norm=[],colors=[],uv=[],index=[]
 return {
  vertex(p,n,u,v,shade,tint){
   pos.push(p.x,p.y,p.z)
   norm.push(n.x,n.y,n.z)
   uv.push(u,v)
   if(tint)colors.push(shade*tint[0],shade*tint[1],shade*tint[2])
   else colors.push(shade,shade,shade)
  },
  join(stride){
   const i=pos.length/3-stride*2
   for(let a=i;a<i+stride-1;a++)index.push(a,a+stride,a+1,a+1,a+stride,a+1+stride)
  },
  mark(){return index.length},
  spike(p,q,out,r){
   const k=pos.length/3
   for(let i=0;i<3;i++){
    const a=i*tau/3
    const n=V(out.z*cos(a),sin(a),-out.x*cos(a))
    this.vertex(p.clone().addScaledVector(n,r),n,i*.21,.24,.87)
    index.push(k+i,k+(i+1)%3,k+3)
   }
   this.vertex(q,out,.23,.59,.71)
  },
  finish(){
   const g=new T.BufferGeometry()
   for(const [k,a] of [['position',pos],['normal',norm],['color',colors],['uv',uv]])g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3))
   g.setIndex(index)
   return g
  }
 }
}

// Tapered tube on a transported frame. Keep the first ring below the
// ground and flare into buttresses above it. The same branch centre lines
// are sampled by both model resolutions and by the break at the stump.
export function tube(mesh,points,radii,sides,tint,flute=false,rooted=true,bark=null){
 const axis=points.at(-1).clone().sub(points[0]).normalize()
 const cross=V().crossVectors(abs(axis.y)>.84?V(0,0,1):up,axis).normalize()
 let d=0
 for(let i=0;i<points.length;i++){
  const p=points[i],r=radii[i]
  if(i)d+=p.distanceTo(points[i-1])
  axis.subVectors(points[min(points.length-1,i+1)],points[max(0,i-1)]).normalize()
  const side=V().crossVectors(cross,axis).normalize()
  cross.crossVectors(axis,side)
  for(let k=0;k<=sides;k++){
   const a=k*tau/sides
   const n=cross.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a))
   const f=flute?(sin(5*a+p.y*.19)+.43*cos(7*a-p.y*.83))*(p.y<.48?.157:.038):0
   const v=p.clone().addScaledVector(n,r*(1+f))
   const shade=tint*(1+f*.75)*(rooted?.37+.63*T.MathUtils.smoothstep(v.y,-.15,.62):1)
   mesh.vertex(v,n,k/sides*(flute||!rooted?1:min(1,radii[0]*3.65)),d*(rooted?.25:.72),shade,bark?.(v.y))
  }
  if(i)mesh.join(sides+1)
 }
}

// Every spray used to be lit as a curled sheet of its own, and a crown of them
// looked like cut paper. Now it takes its light as a piece of the whole: round
// the crown, round its own bough, and darker the deeper in it hangs.
const rolled=(side,roll)=>side.clone().multiplyScalar(cos(roll)).addScaledVector(up,sin(roll))
function branchCard(g,from,to,across,out,width,bow,form,shade,steps,crown,clump,sag=0){
 const q=V(),own=V()
 for(let j=0;j<=steps;j++){
  const t=j/steps
  const p=from.clone().lerp(to,t)
  p.y+=4*bow*t*(1-t)
  for(const edge of [-1,1]){
   const point=p.clone().addScaledVector(across,.5*edge*width)
   if(sag)point.y-=width*sag*t*t
   q.set((point.x-crown.x)/crown.r,(point.y-crown.y)/crown.h,(point.z-crown.z)/crown.r)
   const deep=min(1.15,q.length())
   own.subVectors(point,clump);const near=own.length();own.multiplyScalar(1/max(.2,near))
   const n=q.multiplyScalar(crown.k/max(.25,deep)).addScaledVector(own,crown.c).addScaledVector(out,.22)
   n.y+=crown.u;n.normalize()
   const hollow=T.MathUtils.smoothstep(deep,.22,.98),roof=T.MathUtils.smoothstep(own.y,-.8,.75)
   g.vertex(point,n,...bough(form,.5+edge*.5,t),shade*(.66+.44*t)*(crown.d+(1.2-crown.d)*hollow)*(.66+.46*roof))
  }
  if(j)g.join(2)
 }
}

// What sets the later kinds apart. low and high bound the live crown, spread
// and rise shape its boughs from the lowest to the topmost.
const {sqrt}=Math
const hide=(c,k=1)=>()=>c.map(v=>v*k)
const kinds={
 // Crooked and gaunt, with its old dead branches still on.
 8:{radius:.26,count:44,low:4.1,high:14,wobble:.5,spread:(f,r)=>(2.75-1.5*f)*(.45+.95*r()),rise:(f,r)=>.1+.85*f+.9*(r()-.5),bow:-.1,stubs:16,size:.94},
 9:{radius:.2,count:21,low:6,high:13.5,spread:f=>2.35*sqrt(max(.12,1-((f-.4)/.72)**2)),rise:(f,r)=>1.3+1.2*r(),bow:.22,size:.92,bark:hide([1.02,1.08,.94],.82)},
 10:{radius:.36,count:22,low:3.5,high:12.6,spread:f=>4.5-2.5*f*f,rise:(f,r)=>(1.6+2.2*r())*(1-.35*f),bow:.3,size:1.06,bark:hide([.86,.84,.86])},
 // Green lace to the ground, turned up at every tip.
 11:{radius:.27,count:86,low:.75,high:14.5,spread:f=>.3+2.05*(1-f)**.72,rise:(f,r)=>.35+.5*f+.4*(r()-.5),bow:-.34,size:1.02,bark:hide([1.15,.98,.86])},
 // A clean orange bole, and all its needles at the top in round tufts.
 12:{radius:.34,count:40,low:7.1,high:14.4,spread:f=>2.9*sqrt(max(.1,1-((f-.28)/.8)**2)),rise:(f,r)=>.35+1.1*f+.7*(r()-.5),bow:-.18,size:1.12,stubs:7,
  bark:y=>{const k=min(1,max(0,(y-1.2)/6));return [1.18+.55*k,.93+.1*k,.8-.16*k]}},
 // Drowned or burnt, and silver ever since.
 13:{radius:.24,count:17,low:3.1,high:11.4,wobble:.22,spread:(f,r)=>(2.1-1.3*f)*(.4+.9*r()),rise:(f,r)=>-.35+.9*(r()-.5),bow:-.2,size:.7,stubs:14,broken:12.2,bark:hide([1.05,1.07,1.12],.86)},
 // The wineglass of the old farm lanes.
 14:{radius:.4,count:19,low:2.9,high:6.2,vase:true,spread:(f,r)=>4.55-2.5*f+.7*(r()-.5),rise:(f,r)=>6.9+3.3*f+1.1*(r()-.5),bow:.0,size:1.18,bark:hide([.92,.92,.95])},
 15:{radius:.22,count:62,low:2.1,high:14.4,spread:f=>2.35-1.9*f,rise:(f,r)=>-.2+.75*f+.45*(r()-.5),bow:-.2,size:.9,bark:hide([1.05,.93,.86])}
}
// close is 2 right in front of you, 1 across a clearing and 0 across a bay.
export function shape(form,level){
 const r=streetRandom(13743+form*3341),own=kinds[form]
 // An elm is all fork and fountain. It has nothing to spare.
 const close=level===2,away=level===0&&!own?.vase
 const kind=form%4,pine=kind===0,spruce=kind===3,birch=!own&&kind===1||form===9,hardwood=birch||kind===2
 const large=form>=4&&!own,fir=form===7,dead=form===13
 const leaves=strips(),wood=strips()
 const baseRadius=own?.radius??[.383,.192,.336,.25][kind]
 const lean=crownLean[form],wobble=own?.wobble??0,top=own?.broken??14.9
 function spine(y){
  const t=max(0,y/15)
  return V(lean*t*t+t*sin(y*.92)*(.19+wobble),y,t*(.23+wobble)*sin(y*.69+.53))
 }
 const rings=close?[-1.6,.03,.48,.74,1.6,3,4.6,6,7.5,9,11,13,14.9]:away?[-1.6,.3,6,14.9]:[-1.6,.24,4,8,12,14.9]
 const vase=own?.vase
 tube(wood,rings.map(y=>spine(min(y,top))),rings.map(y=>baseRadius*(y<.2?1.38:y<.7?1.06:vase?max(.05,1.02-.05*y-(y>4?.09*(y-4):0)):1.04-.068*min(y,dead?10.5:15))),close?12:away?4:5,1,true,true,own?.bark)
 const trunk=wood.mark()
 const foot=streetRandom(609+form)
 if(close)for(let i=0;i<7;i++){
  const a=tau*i/7+foot()*.34
  const L=baseRadius*(1.66+foot()*2.43)
  const bend=foot()*.67-.33
  const v=(d,y,s)=>V(d*cos(a+s),y,d*sin(a+s))
  tube(wood,[v(baseRadius*.58,.45,0),v(baseRadius*1.15,.23,0),v(L*.81,.037,bend),v(L,-.46,bend*.8)],
   [.47,.44,.24,.079].map(k=>k*baseRadius),5,.87,false,true,own?.bark)
 }
 const roots=wood.mark()
 // The low bare stubs make the height of the first live branch legible.
 const stubs=own?own.stubs||0:hardwood?0:pine?13:4
 if(close)for(let j=0;j<stubs;j++){
  const y=1.67+foot()*(own?own.low-1:pine?4.6:1.49),a=j*2.38,long=own?1.6:1
  const mid=spine(y).add(V(cos(a)*.56*long,foot()*.54-.21,sin(a)*.56*long))
  tube(wood,[spine(y),mid,mid.clone().add(V(cos(a)*.24*long,foot()*.43-.27,sin(a)*.24*long))],[.108,.056,.019].map(k=>k*(own?.6:1)),4,.77,false,true,own?.bark)
 }
 const count=own?.count??(hardwood?22:pine?49:68)
 // Where the live crown sits, for the light on it.
 const lowest=own?own.low:hardwood?4.2:pine?(large?6.2:5.3):fir?1.6:3,highest=(own?own.high:hardwood?15.6:15)+(vase?5:0)
 const middle=spine((lowest+highest)/2)
 const crown={x:middle.x,y:middle.y-(hardwood?.4:1.6),z:middle.z,h:(highest-lowest)/2+(hardwood?.7:1.9),
  r:hardwood?(vase?5.4:birch?3.3:4.5)*(own?1:1):pine?3.9:fir?3:2.4,...hardwood?{k:.72,c:.62,u:.2,d:.3}:{k:.5,c:.55,u:.42,d:.42}}
 for(let j=0;j<count;j++){
  const f=j/count
  const a=j*2.399+.68*r(),out=V(cos(a),0,sin(a)),side=V(-sin(a),0,cos(a))
  // Prevailing wind leaves an old white pine with outstretched, layered
  // boughs. Balsam fir sweeps up from well below the spruce's crown.
  const whorl=large&&pine?.49*sin(f*32.2):0
  const y=own?own.low+(own.high-own.low)*f:hardwood?2.95+10.27*f:pine?(large?6.38:5.45)+(large?8.24:9.19)*f+whorl:fir?1.75+12.91*f:3.28+11.38*f
  const from=spine(y+(r()-.5)*.65)
  const spread=own?own.spread(f,r):pine?4.21-2.88*f**2:fir?3.64-3.02*f:spruce?2.71-2.14*f:birch?3.1-1.91*f*f:4.01-2.19*f*f
  const exposure=large&&pine?.89+.39*cos(a):1
  // Nothing at the very top is old enough to be long. One flat bough up there
  // sits on the tree like a hat.
  const crest=hardwood||dead?0:max(0,(f-.72)/.28)
  const radius=spread*exposure*(.58+.56*r())*(1-.5*crest)
  const rise=own?own.rise(f,r):hardwood?(2.47+r()*2.4)*(1-.48*f):pine?-.23+f+.81*(r()-.5):fir?.07+.75*f+.63*(r()-.5):-.98+1.79*f+.6*(r()-.5)
  const curve=(r()-.5)*radius*.49,bow=own?own.bow*(1-f*.6):hardwood?.42:(fir?-.27:-.49)*(1-f)
  const at=vase?t=>from.clone().addScaledVector(out,radius*t**1.75).addScaledVector(side,curve*t*t).addScaledVector(up,rise*(t-.18*t*t*t)):
   t=>from.clone().addScaledVector(out,radius*t).addScaledVector(side,curve*t*t).addScaledVector(up,rise*t+4*bow*t*(1-t))
  const tilt=(r()-.5)*1.49,light=(.69+.54*r())*(.69+.47*f)*(dead?1.1:1)
  // The heart of this bough's own tuft of leaves.
  const clump=at(hardwood?.72:.6);clump.y-=hardwood?.35:.5
  const thick=(vase?.21:hardwood?.149:.096)*(1-.68*f)
  if(close){
   tube(wood,vase?[from,at(.3),at(.6),at(.92)]:[from,at(.49),at(.87)],vase?[thick,thick*.75,thick*.42,.02]:[thick,thick*.65,.015],hardwood?5:3,.78,false,true,own?.bark)
  }else if(hardwood&&!away)wood.spike(from,at(.8),out,thick)
  if(hardwood){
   // Leaves hang where the light is. Each spray lies in the skin of the crown
   // like a shingle, a little lifted, so that from any side you look at whole
   // leaves and not along the edges of flat fans.
   for(let k=0;k<(vase?28:26);k++){
    const u=vase?.55+.47*r():.3+.72*r(),dir=k%2?-1:1,start=at(u)
    const size=(birch?.98:1.22)*(own?.size??1)*(.6+.7*r())*(1.18-.36*f)
    const lift=vase?-.34+r()*.9:birch&&k%3===0?-.62:-.3+r()*1.25
    const face=V((start.x-crown.x)/crown.r,(start.y-crown.y)/crown.h+.12,(start.z-crown.z)/crown.r).normalize()
    face.addScaledVector(side,(r()-.5)*2).addScaledVector(up,(r()-.5)*2).normalize()
    const way=out.clone().multiplyScalar(.3+.5*u).addScaledVector(side,dir*(.25+r()*.85)).addScaledVector(up,lift)
    way.addScaledVector(face,-way.dot(face)*.62).normalize()
    const end=start.clone().addScaledVector(way,size)
    if(close&&k<2)tube(wood,[start,end],[.049,.008],3,.75,false,true,own?.bark)
    if(close||(away?k%5===(j%2?1:3):k%2===0))branchCard(leaves,start,close?end:end.addScaledVector(way,size*(away?.55:.22)),way.clone().cross(face).normalize(),out,size*(close?1.08:away?1.95:1.36),.2,form,light,close?2:1,crown,clump,.14)
   }
  }else{
   const size=(.74+.47*radius)*(own?.size??1)*(1-.34*crest)
   if(!away||j%2===0||own||fir)branchCard(leaves,from,at(1.12),rolled(side,tilt),out,size*(close?1:away?own||fir?1.42:1.95:1.24),bow,form,light,close?3:1,crown,clump)
   if(!dead)for(const dir of [-1,1]){
    const end=at(.83+r()*.23).addScaledVector(side,dir*size*.45)
    end.y+=r()*.77-.21
    if(fir)end.y+=.2
    if(close||!away&&(j+(dir>0?1:0))%2===0)branchCard(leaves,at(.21),end,rolled(side,tilt+dir*1.19),out,size*.86,bow*.65,form,light*(fir?1.33:1.13),close?2:1,crown,clump)
   }
  }
 }
 // The leader: this year's growth, straight up out of the middle.
 if(!hardwood&&!dead&&!vase)for(let k=0;k<(away?2:3);k++){
  const a=k*1.05+form,side=V(cos(a),0,sin(a)),h=(own?own.high:pine?14.6:14.7)-1.5
  branchCard(leaves,spine(h),spine(h+2.2).add(V(.12*sin(a*3),0,.12*cos(a*3))),side,V(-sin(a),0,cos(a)),pine&&!own?1.25:.86,0,form,1.12,1,crown,spine(h))
 }
 const body=wood.finish()
 if(close){
  // The crown detaches at ring three. Root fans are separate tubes,
  // appended immediately after the main stem.
  const cut=rings.indexOf(.74)*12*6
  const indices=body.index.array
  const part=(first,end,second,last)=>{
   const g=new T.BufferGeometry()
   for(const [key,attribute] of Object.entries(body.attributes))g.setAttribute(key,attribute)
   g.setIndex([...indices.subarray(first,end),...indices.subarray(second,last)])
   return g
  }
  body.userData.base=part(0,cut,trunk,roots)
  body.userData.top=part(cut,trunk,roots,indices.length)
 }
 return [body,leaves.finish()]
}

export function treeModels(map,clock,group,reach,further){
 const needles=trunkMaterial(map,clock,reach,true)
 const pine=trunkMaterial('pine',clock,reach)
 const birch=trunkMaterial('birch',clock,reach)
 const sections=[]
 const levels=[2,1].map(level=>Array.from({length:16},(_,form)=>{
  const close=level===2,[wood,sprays]=shape(form,level)
  const label=treeNames[form]
  if(close){
   const material=form%4===1?birch:pine
   sections.push({
    base:group(label+' • stump',wood.userData.base,material,96,true),
    top:group(label+' • felled',wood.userData.top,material,12,true)
   })
  }
  return [group(label+' • wood',wood,form%4===1?birch:pine,close?96:420,true),
   group(label+' • foliage',sprays,needles,close?96:420,true)]
 }))
 // Everything past the first clearing, in a pool of its own that is filled less often.
 const beyond=further&&Array.from({length:16},(_,form)=>{
  const [wood,sprays]=shape(form,0),label=treeNames[form]
  return [further(label+' • far wood',wood,form%4===1?birch:pine,520),further(label+' • far foliage',sprays,needles,520)]
 })
 return {levels,pine,birch,sections,beyond}
}
