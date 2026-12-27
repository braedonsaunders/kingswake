import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {windy,foliage} from './wildPlants.js'
import {plate,bough,herb} from './foliage.js'
import {skin,scale} from './surfaces.js'

const tau=Math.PI*2
const {sin,cos}=Math
const vec=(x,y,z)=>new T.Vector3(x,y,z)

// Indexed strips for both the round wood sections and the bent sprays.
function strips(){
 const positions=[],normals=[],uv=[],colors=[],indices=[]
 return {
  vertex(p,n,u,v,light){
   positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z)
   uv.push(u,v);colors.push(light,light,light)
  },
  join(width){
   const end=positions.length/3
   for(let a=end-2*width;a<end-width-1;a++){
    const b=a+width
    indices.push(a,b,a+1,b,b+1,a+1)
   }
  },
  geometry(){
   const g=new T.BufferGeometry()
   for(const [key,values,size] of [['position',positions,3],['normal',normals,3],['uv',uv,2],['color',colors,3]]){
    g.setAttribute(key,new T.Float32BufferAttribute(values,size))
   }
   g.setIndex(indices)
   return g
  }
 }
}

// Young, compact spruce, tall irregular white pine, and the low leaning
// cliff form. Each level regenerates the same branch centres and forks.
function pine(level,form){
 const tile=[3,0,4][form]
 const rand=seeded(128+form*3871),wood=strips(),leaves=strips(),sides=[20,12,6][level]
 const lean=form===2, open=form!==0
 const spine=y=>{
  const x=lean?y<0?y*.91:.56*(1-Math.exp(-y*.58))+.14*y:open?.049*y+.07*sin(y*.96):.0026*y*y
  return vec(x+.023*sin(y*1.8),y,.008*y+.032*sin(y*1.3))
 }
 const rings=[[-1.34,.12,.27],[-.21,.35,.42],[.09,.316,.6],[.48,.255,.91],[1.5,.218,1],[2.8,.199,1],
              [4,.172,.81],[5.4,.14,.81],[6.8,.102,.9],[8,.065,1],[9.1,.018,1]]
 for(const [y,r,shade] of rings){
  if(level===2&&(y===-.21||y===.48||y===2.8||y===4||y===6.8))continue
  const center=spine(y)
  for(let i=0;i<=sides;i++){
   const a=i*tau/sides,n=vec(cos(a),0,sin(a))
   const flute=sin(a*5+.6)+.46*cos(a*3+y)
   const radius=r+flute*(y<-.5?.012:y<.2?.066:y<.6?.032:.009)
   wood.vertex(center.clone().addScaledVector(n,radius),n,i/sides,y*.35,shade*(1+flute*.09))
  }
  if(y>rings[0][0])wood.join(sides+1)
 }

 // Branch wood follows the arch of the spray. In the distance the painted
 // spine replaces it, retaining the same silhouette across LOD changes.
 function limb(at,side,radius,length){
  const up=side.clone().cross(at(1).sub(at(0))).normalize()
  const count=level?3:5
  for(const f of [0,.43,.84]){
   const center=at(f)
   for(let i=0;i<=count;i++){
    const a=tau*i/count,n=side.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a))
    wood.vertex(center.clone().addScaledVector(n,radius*(1-f)),n,.26*i/count,f*length*.38,.86)
   }
   if(f)wood.join(count+1)
  }
 }
 if(level<2&&lean)roots(wood,level,true)
 const whorls=lean?7:open?9:12
 for(let row=0;row<whorls;row++){
  const t=row/(whorls-1),count=row===0?4:row<whorls*.71?7:5
  const phase=row*2.4+rand()
  const bottom=lean?2.24:open?3.49:2.68
  const whorl=bottom+(9.05-bottom)*t+(rand()-.5)*.54
  const spread=.78+rand()*.37
  for(let i=0;i<count;i++){
   const a=phase+tau*(i+rand()*.62)/count
   const base=spine(whorl+(rand()-.5)*.41)
   const out=vec(cos(a),0,sin(a)),side=vec(-sin(a),0,cos(a))
   const radius=lean?2.27-.77*t+.89*cos(a):open?2.49-1.57*t*t:2.45-1.94*t
   const length=radius*(row===0?.75:1)*(.72+rand()*.47)*spread
   const rise=(open?-.24:-.63)+1.17*t+(rand()-.5)*.62
   const bow=(.16+rand()*.25)*(1-t),sway=(rand()-.5)*length*.35
   const tilt=(rand()-.5)*1.21,shade=(.7+rand()*.36)*(.82+.35*t)
   function at(f){
    const p=base.clone().addScaledVector(out,length*f).addScaledVector(side,sway*f*f)
    p.y+=rise*f-4*bow*f*(1-f)
    return p
   }
   if(level===0||level===1&&length>1.65)limb(at,side,.058-.035*t,length)
   function fan(start,roll,width,steps,light,fork=0){
    for(let j=0;j<=steps;j++){
     const f=j/steps,center=at(start+(1-start-Math.abs(fork)*.27)*f)
     center.addScaledVector(side,fork*f*width*.58)
     center.y+=Math.abs(fork)*f*width*.22
     for(const edge of [-1,1]){
      const half=edge*width*.5
      const p=center.clone().addScaledVector(side,cos(roll)*half)
      p.y+=sin(roll)*half
      const n=out.clone().multiplyScalar(.25+f*.78).addScaledVector(side,edge*.72)
      n.y=1+edge*sin(roll)*.55
      leaves.vertex(p,n.normalize(),...bough(tile,edge*.5+.5,f),light*(.5+.7*f))
     }
     if(j)leaves.join(2)
    }
   }
   const width=(.42+.78*length)*(level===2?1.13:1)
   fan(0,tilt,width,[3,2,1][level],shade)
   if(level<2||i%2===0)fan(.14,tilt+(i%2?1:-1)*1.17,width*.75,level===0?3:1,shade*1.1,i%2?.47:-.64)
   if(level===0)fan(.28,tilt+(i%2?-1:1)*.96,width*.67,2,shade,i%2?-.76:.84)
  }
 }
 return [wood.geometry(),leaves.geometry()]
}

// Rings run tangent to the curve, avoiding flat branches when viewed along
// their axis. Use the same tube for limbs, buttress roots and berry canes.
function branch(wood,points,radii,sides,shade){
 const tangent=points.at(-1).clone().sub(points[0]).normalize()
 const right=vec().crossVectors(tangent,Math.abs(tangent.y)<.85?vec(0,1,0):vec(1,0,0)).normalize()
 let length=0
 for(let k=0;k<points.length;k++){
  if(k)length+=points[k].distanceTo(points[k-1])
  const forward=points[Math.min(points.length-1,k+1)].clone().sub(points[Math.max(0,k-1)]).normalize()
  const up=right.clone().cross(forward).normalize()
  right.crossVectors(forward,up)
  for(let i=0;i<=sides;i++){
   const a=i*tau/sides
   const n=right.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a))
   const p=points[k].clone().addScaledVector(n,radii[k])
   wood.vertex(p,n,i/sides*radii[0]*3,length*.42,shade*(.52+.47*T.MathUtils.smoothstep(p.y,-.12,.45)))
  }
  if(k)wood.join(sides+1)
 }
}

function roots(wood,level,cliff=false){
 const rand=seeded(195)
 for(let i=0;i<7;i++){
  const a=i*2.401+rand()*.52,r=.43+rand()*.45
  const start=cliff?.39+.28*rand():.225+.081*rand()
  const xz=(d,y,s)=>vec(cos(a+s)*d,y,sin(a+s)*d)
  const bend=(rand()-.5)*.61
  const foot=xz(.086,start,0),heel=xz(.34,.14,0)
  if(cliff){
   const hook=xz(.39,-.41,bend)
   hook.x-=.29
   const end=xz(.31,-.92,bend)
   end.x-=.84
   branch(wood,[foot,heel,hook,end],[.12,.137,.093,.025],level?4:6,.83)
  }else{
   const tip=xz(r,-.066,bend)
   branch(wood,[foot,heel,xz(.41+.28*r,.074,bend*.57),tip,xz(r+.13,-.42,bend)],
     [.108,.102,.075,.042,.018],level?4:6,.95)
  }
 }
}

function broadleaf(level,bush,tile){
 const rand=seeded(bush?741:193)
 const wood=strips(),leaves=strips(),tips=[]
 if(!bush){
  branch(wood,[vec(0,-1,0),vec(0,.04,0),vec(-.06,.71,0),vec(-.14,2.08,.06),vec(.12,3.2,.01),
    vec(.26,4.92,-.13),vec(.07,6.06,0)],[.27,.38,.246,.209,.17,.093,.017],[16,10,6][level],1)
 }
 const count=bush?12:17
 for(let i=0;i<count;i++){
  const f=i/count,a=i*2.399+rand()*.6
  const side=vec(-sin(a),0,cos(a)),out=vec(cos(a),0,sin(a))
  const r=(bush?.69:2.44)*(.69+.35*rand())*(1-f*f*.73)
  const base=bush?vec(0,-.22,0):vec(-.13+.39*f,1.83+3.56*f,.04-.16*f)
  const height=(bush?.57+.53*f:1.58+rand()*.55)
  const mid=base.clone().addScaledVector(out,r*.43)
  mid.y+=bush?height*.84:height*.56
  const end=base.clone().addScaledVector(out,r*.93)
  end.y+=height
  if(bush){
   tips.push(end)
   branch(wood,[end,end.clone().add(vec(0,-.113,0))],[.007,.003],3,.8)
  }
  branch(wood,[base,mid,end],bush?[.032,.016,.005]:[.117,.056,.012],level===2?3:level?4:6,.96)
  // A full crown of overlapping outward sprays with rounded normals.
  for(let j=0;j<(bush?4:9);j++){
   const fork=rand()*2-1
   const start=mid.clone().lerp(end,rand()*.79)
   const width=(bush?.35:1.37)*(.72+.43*rand())
   const rise=width*(.08+rand()*.71)
   const roll=(rand()-.5)*2.32
   const extent=width*(.25+rand()*.61)
   const shade=(.75+.36*rand())*(.85+.28*f)
   if(level===2&&j%2)continue
   const steps=level===0?2:1
   for(let k=0;k<=steps;k++){
    const t=k/steps,center=start.clone().addScaledVector(side,fork*extent*t)
      .addScaledVector(out,extent*t)
    center.y+=rise*t+.48*width*t*(1-t)
    for(const edge of [-1,1]){
     const half=width*edge*(level===2?.61:.5)
     const p=center.clone().addScaledVector(side,half*cos(roll))
     p.y+=half*sin(roll)
     const n=out.clone().addScaledVector(side,edge*.72+fork*.63)
     n.y=1.21+t*.49
     leaves.vertex(p,n.normalize(),...(bush?herb(9,.5+.5*edge,t):bough(tile,.5+.5*edge,t)),shade*(.63+.54*t))
    }
    if(k)leaves.join(2)
   }
  }
 }
 const trunk=wood.geometry()
 if(bush)trunk.userData.tips=tips
 return [trunk,leaves.geometry()]
}

export function treeModels(scene,wind,capacity,instances){
 // The trunk's uv runs once around the bole, and 2.86 m up it.
 const [u,v]=scale('pine')
 const trunk=windy(skin(new T.MeshStandardMaterial({vertexColors:true}),'pine',{unit:[u*2,v*Math.round(2.86/v)],tone:[.2,.16,.125],own:.6,bump:1.3}),wind,'WOOD')
 const [a,b]=scale('birch')
 const paper=windy(skin(new T.MeshStandardMaterial({vertexColors:true}),'birch',{unit:[a,b*Math.round(2.86/b)],tone:[.46,.42,.36],own:.7,bump:1.1}),wind,'WOOD')
 function levels(label,shape,texture,cutoff,bark=trunk){
  const crownMat=foliage(texture,cutoff,wind)
  return [0,1,2].map(level=>shape(level).map((geometry,i)=>({
   mesh:instances(scene,geometry,i?crownMat:bark,capacity,level<2,label+(i?' leaves ':' wood ')+level),
   crown:i>0
  })))
 }
 const pines=[0,1,2].map(form=>levels(['Spruce','White pine','Shore pine'][form],level=>pine(level,form),plate('sprays'),.42))
 // A sugar maple, a crimson one and a birch gone to gold.
 const maples=[2,6,5].map(tile=>levels('Maple',level=>broadleaf(level,false,tile),plate('sprays'),.42,tile===5?paper:trunk))
 const berries=levels('Wild currant',level=>broadleaf(level,true),plate('herbs'),.4)
 // Tilt the root fan independently of the trunk. The X and Z axes follow
 // the local tangent plane while the bole keeps growing toward the sky.
 const buttress=strips(),rootMatrix=new T.Matrix4()
 roots(buttress,0)
 const feet=instances(scene,buttress.geometry(),trunk,capacity,true,'Buttress roots')
 function anchor(matrix,normal){
  const m=rootMatrix.copy(matrix).elements
  for(const k of [0,8]){
   m[k+1]=-(normal.x*m[k]+normal.z*m[k+2])/normal.y
   const stretch=Math.hypot(m[k],m[k+2])/Math.hypot(m[k],m[k+1],m[k+2])
   for(let axis=0;axis<3;axis++)m[k+axis]*=stretch
  }
  feet.setMatrixAt(feet.count++,rootMatrix)
 }
 return {pines,maples,berries,feet,anchor}
}
