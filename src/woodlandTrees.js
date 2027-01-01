import * as T from 'three'
import {streetRandom} from '../shared/streets.js'
import {trunkMaterial,twigMaterial} from './woodlandWind.js'
import {bough} from './foliage.js'
import {tau} from './wildPlants.js'
import {crownLean} from './crowns.js'
import {summer} from './woodlandColour.js'
import {shepherdForms} from './oldWood.js'
import {treeNames} from '../shared/grove.js'

const {sin,cos,min,max,abs}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)
const up=V(0,1,0)

// tucked: every point also knows where it lies in the plainer model that takes
// over further out, so that one is folded into the other on the way.
export function strips(tucked=false,top=15){
 // The survey measures to the topmost needles. Keep the stump cut
 // where it is and fit the whole live crown above it to fifteen metres.
 const fit=y=>y<=.74||top===15?y:.74+(y-.74)*(14.26/(top-.74))
 const pos=[],norm=[],colors=[],uv=[],index=[],tuck=[]
 return {
  vertex(p,n,u,v,shade,tint,to,pale=1){
   if(tucked)to?tuck.push(to.x-p.x,fit(to.y)-fit(p.y),to.z-p.z,pale):tuck.push(0,0,0,1)
   pos.push(p.x,fit(p.y),p.z)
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
  points(){return i=>V(pos[i*3],pos[i*3+1],pos[i*3+2])},
  spike(p,q,out,r,to){
   const k=pos.length/3
   for(let i=0;i<3;i++){
    const a=i*tau/3
    const n=V(out.z*cos(a),sin(a),-out.x*cos(a))
    this.vertex(p.clone().addScaledVector(n,r),n,i*.21,.24,.87,null,to&&p)
    index.push(k+i,k+(i+1)%3,k+3)
   }
   this.vertex(q,out,.23,.59,.71,null,to&&p)
  },
  finish(){
   const g=new T.BufferGeometry()
   for(const [k,a] of [['position',pos],['normal',norm],['color',colors],['uv',uv]])g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3))
   if(tucked)g.setAttribute('tuck',new T.Float32BufferAttribute(tuck,4))
   g.setIndex(index)
   return g
  }
 }
}

// Tapered tube on a transported frame. Keep the first ring below the
// ground and flare into buttresses above it. The same branch centre lines
// are sampled by both model resolutions and by the break at the stump.
export function tube(mesh,points,radii,sides,tint,flute=false,rooted=true,bark=null,to=null){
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
   mesh.vertex(v,n,k/sides*(flute||!rooted?1:min(1,radii[0]*3.65)),d*(rooted?.25:.72),shade,bark?.(v.y),to?.(p,n,i,k/sides))
  }
  if(i)mesh.join(sides+1)
 }
}

// Every spray used to be lit as a curled sheet of its own, and a crown of them
// looked like cut paper. Now it takes its light as a piece of the whole: round
// the crown, round its own bough, and darker the deeper in it hangs.
const tipWidth=[.92,.79,.89,.84,.92,.84,.84,.78,.7,1,.89,1,.94,.67,.94,.88]
const rolled=(side,roll)=>side.clone().multiplyScalar(cos(roll)).addScaledVector(up,sin(roll))
// plain: the same spray in the plainer model, [to, across, width, bow, steps], or
// nothing where that one does without it and it draws in to its twig.
export function branchCard(g,from,to,across,out,width,bow,form,shade,steps,crown,clump,sag=0,plain,base=from){
 const q=V(),own=V(),P=V()
 const set=(point,to,across,width,bow,steps,t,edge,start=from)=>{
  // Between two rungs a card is flat.
  const lo=Math.floor(t*steps+1e-6)/steps,hi=min(1,lo+1/steps),f=hi>lo?(t-lo)/(hi-lo):0,at=u=>4*bow*u*(1-u)-(sag?width*sag*u*u:0)
  point.lerpVectors(start,to,t).addScaledVector(across,.5*edge*width);point.y+=at(lo)*(1-f)+at(hi)*f;return point
 }
 // Cut away the clear corners of each spray sheet. A straight taper
 // lands every rung on the same edge as the next plainer model.
 // Fold the two sides down from the midrib. At the next distance
 // the middle vertices lie on the old flat rungs again.
 // Broadleaf sprays already face different directions. Reserve the
 // extra fold for low leaves within reach of the walker.
 const ridge=crown.close&&(form%4===0?from.y<8.5:from.y<7&&width>.83)&&steps>1
 for(let j=0;j<=steps;j++){
  const t=j/steps,side=1+(tipWidth[form]-1)*t
  for(const edge of ridge?[-side,0,side]:[-side,side]){
   const point=set(V(),to,across,width,bow,steps,t,edge)
   if(ridge&&edge){
    point.y-=width*(.09+.08*sin(t*3.14)+.055*edge*sin(from.y*9))
   }
   q.set((point.x-crown.x)/crown.r,(point.y-crown.y)/crown.h,(point.z-crown.z)/crown.r)
   const deep=min(1.15,q.length())
   own.subVectors(point,clump);const near=own.length();own.multiplyScalar(1/max(.2,near))
   const n=q.multiplyScalar(crown.k/max(.25,deep)).addScaledVector(own,crown.c).addScaledVector(out,.22)
   n.y+=crown.u;n.normalize()
   const hollow=T.MathUtils.smoothstep(deep,.22,.98),roof=T.MathUtils.smoothstep(own.y,-.8,.75)
   // A little gold at the free ends, cool shade inside and underneath.
   // Use the same crown and bough coordinates on all three models.
   const sun=.43*t+.34*hollow+.23*roof-crown.mean,[red,green,blue]=crown.tint
   const tint=[red*(1+.31*sun),green*(1+.12*sun),blue*(1-.14*sun)]
   g.vertex(point,n,...bough(form,.5+edge*.5,t),shade*(.66+.44*t)*(crown.d+(1.2-crown.d)*hollow)*(.66+.46*roof),tint,plain===undefined?null:plain?set(P,...plain,t,edge,base):P.copy(from))
  }
  if(j)g.join(ridge?3:2)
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
 12:{radius:.15,count:44,low:3.5,high:14.4,spread:f=>2.9*sqrt(max(.1,1-((f-.28)/.8)**2)),rise:(f,r)=>.35+1.1*f+.7*(r()-.5),bow:-.18,size:1.12,stubs:7,
  bark:y=>{const k=min(1,max(0,(y-1.2)/6));return [1.1+.28*k,.93+.05*k,.84-.12*k]}},
 // Drowned or burnt, and silver ever since.
 13:{radius:.24,count:17,low:3.1,high:11.4,wobble:.22,spread:(f,r)=>(2.1-1.3*f)*(.4+.9*r()),rise:(f,r)=>-.35+.9*(r()-.5),bow:-.2,size:.7,stubs:14,broken:12.2,bark:hide([1.05,1.07,1.12],.86)},
 // The wineglass of the old farm lanes.
 14:{radius:.4,count:19,low:2.9,high:6.2,vase:true,spread:(f,r)=>4.55-2.5*f+.7*(r()-.5),rise:(f,r)=>6.9+3.3*f+1.1*(r()-.5),bow:.0,size:1.18,bark:hide([.92,.92,.95])},
 15:{radius:.22,count:62,low:2.1,high:14.4,spread:f=>2.35-1.9*f,rise:(f,r)=>-.2+.75*f+.45*(r()-.5),bow:-.2,size:.9,bark:hide([1.05,.93,.86])}
}
// The young ones under the big ones, as they are seen from close by. Drawn as tall
// as the others, and planted a sixth of the size.
Object.assign(kinds,{
 16:{like:3,sheet:3,radius:.2,count:46,low:.55,high:13.4,r:4.1,spread:f=>.5+4.3*(1-f)**.85,rise:(f,r)=>.5+1.1*f+.6*(r()-.5),bow:-.3,size:1.0,fine:.55},
 17:{like:3,sheet:0,radius:.2,count:40,low:1.1,high:12.8,r:4.5,spread:f=>1.1+4*(1-f)**.8,rise:(f,r)=>.45+1.8*f+1.62*(r()-.5),bow:-.13,size:.87,fine:.6}
})
// close is 2 right in front of you, 1 across a clearing and 0 across a bay.
// A fan starts at the end of the solid wood. Its heel follows that
// limb as it folds back into the trunk across a clearing.
function fan(g,start,tip,across,width,flip,heel,shrink=false){
 for(const v of [0,1]){
  for(const e of [-1,1]){
   const p=(v?tip:start).clone().addScaledVector(across,e*width*(v?.5:.16))
   const to=shrink?start:!v&&heel?p.clone().sub(start).add(heel):null
   g.vertex(p,up,.5+e*flip*(v?.5:.16),v,1,null,to)
  }
 }
 g.join(2)
}

export function shape(form,level,twigs,spray=branchCard){
 const r=streetRandom(13743+form*3341),own=kinds[form]
 // White pine is grey over brown, and only red pine is red.
 const skin=own?.bark||(form===0||form===4?hide([.76,.86,.95]):undefined)
 // An elm is all fork and fountain. It has nothing to spare.
 const close=level===2,away=level===0&&!own?.vase
 const kind=own?.like??form%4,sheet=own?.sheet??(form===5||form===6?form-4:form),pine=kind===0,spruce=kind===3,birch=!own&&kind===1||form===9,hardwood=birch||kind===2
 const tiered=form===0||form===4||form===12,large=form>=4&&!own,fir=form===7,dead=form===13
 // What the next plainer model of this tree does with the same boughs.
 const further=level?level-1:null,awayNext=further===0&&!own?.vase,folds=further!==null&&!(level===1&&own?.vase)
 const leader=form===0?15.64:form===4?16.01:form===12?16.08:15
 const leaves=strips(folds,leader),wood=strips(folds,leader)
 const baseRadius=own?.radius??(pine?(large?.18:.14):[.383,.192,.336,.25][kind])
 const lean=crownLean[form]??.2,wobble=own?.wobble??0,top=own?.broken??14.9
 function spine(y){
  const t=max(0,y/15)
  return V(lean*t*t+t*sin(y*.92)*(.19+wobble),y,t*(.23+wobble)*sin(y*.69+.53))
 }
 const vase=own?.vase
 const bole=(close,away)=>{const rings=close?[-1.6,.03,.48,.74,1.6,3,4.6,6,7.5,9,11,13,14.9]:away?[-1.6,.3,6,14.9]:[-1.6,.24,4,8,12,14.9]
  return {rings,at:rings.map(y=>spine(min(y,top))),r:rings.map(y=>baseRadius*(y<.2?1.38:y<.7?1.06:vase?max(.05,1.02-.05*y-(y>4?.09*(y-4):0)):1.04-.068*min(y,dead?10.5:15))),sides:close?12:away?4:5}}
 const stem=bole(close,away),{rings}=stem
 // Where the plainer trunk has its bark, on the same side at the same height.
 let rind=null
 if(folds){
  const next=bole(false,awayNext),flat=strips();tube(flat,next.at,next.r,next.sides,1,true,true)
  const P=flat.points(),w=next.sides+1,pick=(i,u)=>{const k=min(next.sides-1,Math.floor(u*next.sides)),f=u*next.sides-k;return P(i*w+k).lerp(P(i*w+k+1),f)}
  rind=(p,n,i,u)=>{const y=min(rings[i],top);let j=0;while(j<next.rings.length-2&&min(next.rings[j+1],top)<=y)j++;const a=min(next.rings[j],top),b=min(next.rings[j+1],top);return pick(j,u).lerp(pick(j+1,u),b>a?min(1,(y-a)/(b-a)):0)}
 }
 const gone=folds?p=>p:null
 tube(wood,stem.at,stem.r,stem.sides,1,true,true,skin,rind)
 const trunk=wood.mark()
 const foot=streetRandom(609+form)
 if(close)for(let i=0;i<7;i++){
  const a=tau*i/7+foot()*.34
  const L=baseRadius*(2.65+foot()*3.17)
  const bend=foot()*.67-.33
  const v=(d,y,s)=>V(d*cos(a+s),y,d*sin(a+s))
  tube(wood,[v(baseRadius*.58,.45,0),v(baseRadius*1.15,.23,0),v(L*.68,.063,bend),v(L*.91,-.035,bend*.65),v(L,-.66,bend*.8)],
   [.49,.45,.26,.145,.057].map(k=>k*baseRadius),5,.87,false,true,skin,gone)
  if(i%2===0)tube(wood,[v(L*.68,.063,bend),v(L*.84,.014,bend+.24),v(L*.96,-.49,bend+.34)],
   [.19,.109,.042].map(k=>k*baseRadius),4,.82,false,true,skin,gone)
 }
 const roots=wood.mark()
 // A snag has lost its leader. Leave splinters on the break and
 // a few bleached, forked branches even after the finer twigs recede.
 if(dead){
  const silver=hide([1.69,1.58,1.37])
  for(let i=0;i<5;i++){
   const a=i*2.4,r=.054+.012*sin(i*4)
   const at=(d,h)=>spine(top).add(V(d*cos(a),h,d*sin(a)))
   tube(wood,[at(.03,-.24),at(.06,0),at(.12,.15+.28*(1+sin(a)))],[r,r*.74,.004],4,1,false,true,silver)
  }
  for(let i=0;i<6;i++){
   const a=i*2.4+.18,y=3.4+i*1.36+.31*cos(a),length=1.56+.48*sin(i*5)
   const at=(f,h,b=0)=>spine(y).add(V(length*f*cos(a+b),h,length*f*sin(a+b)))
   const elbow=at(.53,-.14)
   tube(wood,[spine(y),elbow,at(1,.3*sin(a),.18)],[.092,.054,.014],4,.8,false,true,own.bark)
   tube(wood,[elbow,at(.68,.12,-.1),at(.78,.34,-.23)],[.042,.026,.008],3,.75,false,true,silver)
  }
 }
 // The low bare stubs make the height of the first live branch legible.
 const stubs=own?own.stubs||0:hardwood?0:pine?13:4
 if(close)for(let j=0;j<stubs;j++){
  const y=1.67+foot()*(own?own.low-1:pine?4.6:1.49),a=j*2.38
  // A dead lower limb snaps near the collar. Keep the kink in a
  // longer stub and a blunt break instead of a row of pointed spikes.
  const long=(own?1.3:1)*(.35+.61*(.5+.5*cos(j*4.29+form)))
  const mid=spine(y).add(V(cos(a)*.48*long,foot()*.36-.13,sin(a)*.48*long))
  const tip=mid.clone().add(V(cos(a+.32)*.25*long,foot()*.24-.17,sin(a+.32)*.25*long))
  const end=tip.clone().lerp(mid,-.055)
  tube(wood,[spine(y),mid,tip,end],[.097,.051,.036,0].map(k=>k*(own?.65:1)),4,.75,false,true,skin,gone)
  if(j%3!==1&&long>.52){
   const twig=mid.clone().add(V(cos(a+.65)*.26*long,.17*sin(a*7),sin(a+.65)*.26*long))
   tube(wood,[mid,twig,twig.clone().add(V(.11*cos(a),.13,.13*sin(a)))],[.032,.018,.004],3,.86,false,true,skin,gone)
  }
 }
 const bend=vase?[0,.3,.6,.92]:[0,.49,.87]
 const count=own?.count??(hardwood?22:form===0?76:pine?49:68)
 // Where the live crown sits, for the light on it.
 const lowest=own?own.low:hardwood?4.2:pine?(large?3.6:1.6):fir?1.6:3,highest=(own?own.high:hardwood?15.6:15)+(vase?5:0)
 const middle=spine((lowest+highest)/2)
 // Wide, flat sprays have more of their area at the tips. Centre the
 // colour shift on their own mean so a tree keeps its colour as it folds.
 const mean=hardwood?(close?.68:.70):(close?.7:.78)
 const crown={close:close&&spray===branchCard,mean,tint:summer[own?.sheet??form],x:middle.x,y:middle.y-(hardwood?.4:1.6),z:middle.z,h:(highest-lowest)/2+(hardwood?.7:1.9),
  r:own?.r?own.r:hardwood?(vase?5.4:birch?3.3:4.5)*(own?1:1):pine?3.9:fir?3:2.4,...hardwood?{k:.72,c:.62,u:.2,d:.55}:{k:.5,c:.55,u:.42,d:tiered?.78:.42}}
 for(let j=0;j<count;j++){
  const f=j/count
  const a=j*2.399+.68*r(),out=V(cos(a),0,sin(a)),side=V(-sin(a),0,cos(a))
  // Several limbs share each year's growth. Keep the leaders fine
  // and leave daylight between the older, nearly horizontal fans.
  const tier=tiered?Math.floor(j/5)/Math.floor((count-1)/5):f
  const y=tiered?lowest+(14.75-lowest)*tier+.25*sin(17*tier+.8*cos(a)):
   own?own.low+(own.high-own.low)*f:hardwood?2.65+10.57*f:fir?1.75+12.91*f:3.28+11.38*f
  const from=spine(y+(r()-.5)*(tiered?.58:.65))
  // Long windward plumes flank the broken leaders of a white pine.
  // Red pine holds a smaller rounded crown higher up the bole.
  const spread=form===12?3.14*sqrt(max(.09,1-((tier-.59)/.58)**2)):
   // A white pine on the open rock is a full cone with a soft, narrow top.
   form===0?3.86*min(1,.62+1.5*tier)*(1-tier)**.68*(.95+.12*sin(21*tier+.6))+.3:
   tiered?3.94*sqrt(max(.05,1-((tier-.31)/.71)**2))*(.96+.1*sin(21*tier+.6)):
   own?own.spread(f,r):fir?3.64-3.02*f:spruce?2.71-2.14*f:birch?3.1-6.1*(f-.46)**2:4.01-7.4*(f-.46)**2
  const exposure=tiered&&form!==12?.94+(large?.29:.19)*cos(a)+.08*sin(3*a):1
  // Nothing at the very top is old enough to be long. One flat bough up there
  // sits on the tree like a hat.
  const crest=hardwood||dead?0:max(0,(f-.72)/.28)
  const radius=spread*exposure*(.58+.56*r())*(1-.5*crest)
  const rise=tiered?.2+.65*tier+.52*(r()-.5)+(form===4&&j%5===1&&tier>.5&&tier<.78?.8:0):own?own.rise(f,r):hardwood?(2.47+r()*2.4)*(1-.48*f):fir?.07+.75*f+.63*(r()-.5):-.98+1.79*f+.6*(r()-.5)
  const curve=(r()-.5)*radius*.49,bow=tiered?-.34*(1-.56*tier):own?own.bow*(1-f*.6):hardwood?.42:(pine?-.66:fir?-.27:-.49)*(1-f)
  const at=vase?t=>from.clone().addScaledVector(out,radius*t**1.75).addScaledVector(side,curve*t*t).addScaledVector(up,rise*(t-.18*t*t*t)):
   t=>from.clone().addScaledVector(out,radius*t).addScaledVector(side,curve*t*t).addScaledVector(up,rise*t+4*bow*t*(1-t))
  const tilt=(r()-.5)*(tiered?.8:1.49),light=tiered?(.94+.37*r())*(.89+.23*f):(.69+.54*r())*(.69+.47*f)*(dead?1.1:1)
  // The heart of this bough's own tuft of leaves.
  const clump=at(hardwood?.72:.6);clump.y-=hardwood?.35:.5
  const thick=(vase?.21:hardwood?.149:.096)*(1-.68*f)*(own?.fine??1)
  const limb=close&&bend.map(t=>t?at(t):from)
  if(close){
   const tip=at(.8)
   tube(wood,limb,vase?[thick,thick*.75,thick*.42,.02]:[thick,thick*.65,.015],hardwood?5:3,.78,false,true,skin,
    // Further out a limb is a straight spike, and on a conifer nothing at all.
    hardwood?(p,n,i)=>from.clone().lerp(tip,min(1,bend[i]/.8)).addScaledVector(n,thick*(1-min(1,bend[i]/.8))):gone)
  }else if(hardwood&&!away)wood.spike(from,at(.8),out,thick,folds)
  if(hardwood){
   if(twigs){
    const root=at(bend.at(-1)),point=at(.8)
    const tip=root.clone().addScaledVector(out,.69+.34*sin(a)).addScaledVector(up,1.24+.32*cos(a*5))
    const heel=close?point:awayNext?from:null
    fan(twigs,close?root:away?from:point,tip,rolled(side,.48*sin(a*4)),2.1+.49*sin(a*7),j%2?1:-1,heel)
   }
   // Leaves hang where the light is. Each spray lies in the skin of the crown
   // like a shingle, a little lifted, so that from any side you look at whole
   // leaves and not along the edges of flat fans.
   for(let k=0;k<(vase?28:26);k++){
    const u=vase?.55+.47*r():.3+.72*r(),dir=k%2?-1:1,start=at(u)
    const size=(birch?.94:1.12)*(own?.size??1)*(.6+.7*r())*(1.18-.36*f)
    const lift=vase?-.34+r()*.9:birch&&k%3===0?-.62:-.3+r()*1.25
    const face=V((start.x-crown.x)/crown.r,(start.y-crown.y)/crown.h+.12,(start.z-crown.z)/crown.r).normalize()
    face.addScaledVector(side,(r()-.5)*2).addScaledVector(up,(r()-.5)*2).normalize()
    const way=out.clone().multiplyScalar(.3+.5*u).addScaledVector(side,dir*(.25+r()*.85)).addScaledVector(up,lift)
    way.addScaledVector(face,-way.dot(face)*.62).normalize()
    const end=start.clone().addScaledVector(way,size)
    if(close&&k<2){
     // Attach to the straight segment actually drawn between rings.
     const i=bend.findIndex(t=>t>=u)
     const anchor=i<0?limb.at(-1):limb[i-1].clone().lerp(limb[i],(u-bend[i-1])/(bend[i]-bend[i-1]))
     tube(wood,[anchor,end],[.049,.008],3,.75,false,true,skin,gone)
     if(twigs){
      const tip=end.clone().addScaledVector(way,.65).addScaledVector(up,birch?.44:.78)
      fan(twigs,end,tip,out,1.48,dir,null,true)
     }
    }
    // Every plainer tree keeps some of the sprays of the one before, and grows them.
    const has=l=>l===2||(l===0&&!vase?k%4===(j%2?0:2):k%2===0)
    if(!has(level))continue
    const across=way.clone().cross(face).normalize(),like=l=>[l===2?end:end.clone().addScaledVector(way,size*(l===0&&!vase?.42:.22)),across,size*(l===2?1.08:l===0&&!vase?1.76:1.36),.2,l===2?2:1]
    const [to,,width,bow_,steps]=like(level)
    spray(leaves,start,to,across,out,width,bow_,sheet,light,steps,crown,clump,.14,folds?has(further)?like(further):null:undefined)
   }
  }else{
   const size=(form===0?.6+.42*radius:.74+.47*radius)*(tiered?.94:own?.size??1)*(1-.34*crest)
   const main=l=>l||j%2===0||own||fir,whole=at(1.12),broad=rolled(side,tilt),like=l=>[whole,broad,size*(l===2?1:l===0?own||fir?1.42:1.95:1.24),bow,l===2?3:1]
   // Only the tips of a low pine carry needles. Split the long limb
   // into short sprays growing from the same curve as the bare wood.
   const tuft=crown.close&&tiered&&y<8.5
   if(main(level))spray(leaves,tuft?at(.42):from,whole,broad,out,like(level)[2]*(tuft?.79:1),tuft?bow*.38:bow,sheet,light,like(level)[4],crown,clump,0,folds?main(further)?like(further):null:undefined,from)
   if(!dead)for(const dir of [-1,1]){
    const end=at(.83+r()*.23).addScaledVector(side,dir*size*.45)
    end.y+=tiered?r()*.36-.08:r()*.77-.21
    if(fir)end.y+=.2
    if(tuft){
     const fork=at(.68+.07*dir).addScaledVector(side,dir*size*.39)
     fork.y+=.18*sin(5*a)
     spray(leaves,at(.16),fork,rolled(side,tilt-dir*.64),out,size*.55,bow*.26,sheet,light*.83,1,crown,clump,0,null)
    }
    const has=l=>l===2||l===1&&(j+(dir>0?1:0))%2===0
    if(has(level)){const flat=rolled(side,tilt+dir*1.19);spray(leaves,at(tuft?.52:.21),end,flat,out,size*(tuft?.67:.86),bow*(tuft?.21:.65),sheet,light*(fir?1.33:1.13),close?2:1,crown,clump,0,folds?has(further)?[end,flat,size*.86,bow*.65,1]:null:undefined,at(.21))}
   }
  }
 }
 // The leader: this year's growth, straight up out of the middle.
 if(!hardwood&&!dead&&!vase)for(let k=0;k<(away?2:3);k++){
  const a=k*1.05+form,side=V(cos(a),0,sin(a)),h=(own?own.high:pine?14.6:14.7)-1.5
  spray(leaves,spine(h),spine(h+2.2).add(V(.12*sin(a*3),0,.12*cos(a*3))),side,V(-sin(a),0,cos(a)),tiered?.82:.86,0,sheet,1.12,1,crown,spine(h),0,folds&&further===0&&k===2?null:undefined)
 }
 const body=wood.finish()
 // Keep the trunk and roots solid when the eye passes through a branch.
 // A young sapling bends out of the way, stem and all.
 const bough=new Float32Array(body.attributes.position.count)
 if(form>=16)bough.fill(1)
 else{
  for(let i=trunk;i<roots;i++)bough[body.index.array[i]]=-1
  for(let i=roots;i<body.index.count;i++)bough[body.index.array[i]]=1
 }
 body.setAttribute('bough',new T.BufferAttribute(bough,1))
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

// One tree in the stage, one distance decision for all its parts. The
// plainer tree casts the shade of both so it stays put during the handover.
function level(form,lod,[needles,rough,pale],until,shadowUntil,twigs){
 const [wood,sprays]=shape(form,lod,twigs),material=form%4===1&&pale?pale:rough
 return {until,shadowUntil,object:[{geometry:wood,material},{geometry:sprays,material:needles,leaves:true}]}
}

export function treeModels(map,clock,group,reach,standing=group,{close=18,clearing=44,walking}={}){
 const kit=o=>[trunkMaterial(map,clock,reach,true,o),trunkMaterial('pine',clock,reach,false,o),trunkMaterial('birch',clock,reach,false,o)]
 const finest=kit({tuck:[close*.4,close-1.4]})
 const finer=kit({tuck:[clearing*.5,clearing-5],dim:.8,cast:[clearing*.62,clearing-5]})
 const far=kit({distant:.8}),[,pine,birch]=finest,sections=[]
 const walkers=[],winter=[],tips=[finest,finer,far].map(kit=>twigMaterial(kit[1]))
 const trees=Array.from({length:16},(_,form)=>{
  const forks=form!==13&&(form%4===1||form%4===2)?[strips(true),strips(true),strips()]:[]
  const levels=[level(form,2,finest,close,.01,forks[0]),level(form,1,finer,clearing,Infinity,forks[1]),level(form,0,far,Infinity,Infinity,forks[2])]
  const [{geometry:wood,material},spray]=levels[0].object,label=treeNames[form]
  if(walking&&shepherdForms.includes(form))walkers[form]={green:walking(label+' • shepherd',wood,material,6,true,levels)}
  // Keep the same bole and the same pruning cuts. Leafless trees
  // never submit the hundreds of summer sprays to either camera.
  if(forks.length){
   const bare=levels.map(({object,...lod},i)=>({...lod,object:[object[0],{geometry:forks[i].finish(),material:tips[i],leaves:true}]}))
   if(walkers[form])walkers[form].bare=walking(label+' • bare shepherd',wood,material,6,true,bare)
   winter[form]=standing(label+' • bare',wood,material,1180,true,bare)
  }
  sections.push({wood,material,
   base:group(label+' • stump',wood.userData.base,material,96,true),
   top:group(label+' • felled',wood.userData.top,material,12,true),
   crown:group(label+' • fallen crown',spray.geometry,spray.material,12,true)
  })
  return standing(label,wood,material,1180,true,levels)
 })
 return {trees,winter,pine,birch,sections,walkers}
}

// A young tree is scaled from a full model about ten times its height.
export function saplings(map,clock,group,{out,close}){
 const kit=o=>[trunkMaterial(map,clock,0,true,o),trunkMaterial('pine',clock,0,false,o)],gone=[out-4,out,0]
 const fine=kit({tuck:[close*.4,close-1.4],gone,limber:1}),plain=kit({gone,limber:1})
 return [16,17].map(form=>{
  const levels=[level(form,2,fine,close*10,.01),level(form,1,plain,Infinity,Infinity)]
  const [{geometry,material}]=levels[0].object
  return group('Young '+form,geometry,material,320,true,levels)
 })
}
