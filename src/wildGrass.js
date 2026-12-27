import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {noise} from './wildFloor.js'
import {plate,herb,leafy,sward} from './foliage.js'
import {tau,foliage,windy} from './wildPlants.js'

const {sin,cos,abs}=Math
const {smoothstep}=T.MathUtils

// Which plant of the sheet each kind of clump shows: fescue, wildflowers,
// oats, ferns and the rushes of the shore. A clump has its own root and
// several growth directions.
const plants=[0,3,0,3, 7,6,6,7, 2,2,4,5, 12,13,12,13]

function clump(kind){
  const g=new T.PlaneGeometry(1,1).translate(0,.5,0)
  const {uv,normal}=g.attributes
  for(let j=0;j<4;j++){
    normal.setXYZ(j,(j%2-.5)*.75,.93,.25)
    uv.setXY(j,...herb(plants[kind],uv.getX(j),uv.getY(j)))
  }
  g.setAttribute('color',new T.Float32BufferAttribute([1,1,1,1,1,1,.75,.71,.61,.75,.71,.61],3))
  return g
}

// The root fans sink into the granite and curve down across the lip of
// the ledge. Use the same leaf atlas as the inland woodland ferns.
function polypody(){
  const position=[],normal=[],color=[],uv=[],index=[]
  for(let i=0;i<7;i++){
    const k=position.length/3,c=cos(2.4*i),s=sin(2.4*i)
    const w=.31+.1*cos(i*1.4)
    for(const t of [0,.5,1]){
      const reach=t*(.14+.23*t)
      for(const side of [-1,1]){
        const b=side*w*(.25+.33*t)
        position.push(c*reach+s*b,-.147+t*(1.17-.72*t),s*reach-c*b+.46*t*t)
        normal.push(c*.53,.81,s*.53)
        uv.push(...herb(4,.5+side*.5,t))
        const brightness=.43+t*.81
        color.push(brightness,brightness,brightness)
      }
    }
    for(const j of [k,k+2])index.push(j,j+1,j+2,j+2,j+1,j+3)
  }
  const g=new T.BufferGeometry()
  for(const [name,a] of Object.entries({position,color,normal,uv})){
    g.setAttribute(name,new T.Float32BufferAttribute(a,name==='uv'?2:3))
  }
  g.setIndex(index)
  return g
}

export function meadow({base:t,addPatch},floor,quality,clock){
  const high=quality==='high',low=quality==='low'
  const rand=seeded(201),density=seeded(934),map=plate('herbs')
  clock.grassRange={value:new T.Vector3(low?16:high?34:27,low?33:55,low?0:high?17:14)}
  const mat=foliage(map,.36,clock,'FIELD')
  const blade=windy(leafy(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),clock,'BLADE')
  const blades=!low&&[1,2,3].map(i=>addPatch('Fescue blades '+i,sward(i),blade,clock.grassRange.value.z,false))
  const rushes=!low&&addPatch('Rushes',sward(9,18,{width:.026,reach:.3,wild:.6}),blade,clock.grassRange.value.z,false)
  const batches=Array.from({length:16},(_,kind)=>{
    const family=['Bentgrass','Wildflower','Oats','Brake','Sedge'][kind<8?kind>>2:kind<10?2:kind<12?3:4]
    const range=kind>=12?clock.grassRange.value.y:clock.grassRange.value.x
    return addPatch(family+' '+kind,clump(kind),mat,range,!low&&kind>=4)
  })
  const color=new T.Color(),m=new T.Matrix4()
  const {at,data}=floor
  function scatter(x,z,extra){
    const y=t.height(x,z)
    if(y<.008)return
    const i=at(x,z),trail=data[i]/255,duff=data[i+1]/255,wet=data[i+2]/255,shade=data[i+3]/255
    if(shade>.61)return
    const patch=noise(.62*x+.13*z,.73*z-.11*x)
    const patch2=noise(x*1.4,z*1.45)
    const wind=noise(x*.28,z*.36)
    let kind,w,h,tint=1
    if(y<.44){
      // Leave both landings clear. The lake supplies stems in deeper water.
      if(Math.abs(x)<3.4||Math.abs(z)<9||patch*.43+wind*.57<.49||extra)return
      kind=12+2*(patch2>.5)+(rand()<.25&&y<.29?1:0)
      w=.31+rand()*.48
      h=(.51+rand()*.67+.34*wind)*(kind%2?1.16:.84)
      tint=.8+.32*patch2
    }else{
      const margin=1-smoothstep(Math.max(trail,duff*.84),.18,.96)
      const rate=.36+.68*margin
      if(rand()>rate*(1-.82*trail)*(.74+.35*wet+.24*patch)*smoothstep(y,.39,.74))return
      const r=rand(),s=rand()
      kind=Math.floor(4*rand())
      if(duff>.21&&r<.32*patch+.135&&trail<.26)kind=10+(s>.55)
      else if(margin>.71&&r<.077*patch+.016)kind=8+(s>.5)
      else if(margin>.53&&r>.98-.28*smoothstep(patch,.54,.87)){
        const flowers=noise(.29*x+.71,.32*z-1.29)
        kind=flowers>.715?7:flowers>.58?5:flowers>.362?4:6
      }
      if(kind<4){
        w=(.39+rand()*.39)*(.56+.44*margin)
        h=(.24+rand()*.25+patch*.142)*(.38+.46*margin+.19*wet)
        tint=.82+.27*margin
      }else if(kind<10){
        w=.29+rand()*.36
        h=(kind===5?.54:.38)+rand()*.29
        if(kind>=8)h*=.86
      }else{
        w=.37+rand()*.64;h=w*.68
      }
    }
    const a=tau*rand(),dx=w*cos(a),dz=w*sin(a)
    const l=t.height(x-.5*dx,z-.5*dz),r=t.height(x+.5*dx,z+.5*dz)
    const slope=r-l
    if(abs(slope)>w*(kind>=12?.98:.75)||abs(y-(l+r)*.5)>.042)return
    if(abs(t.height(x-.35*dz,z+.35*dx)-y)>w*(kind>=12?.44:.31))return
    const bend=(rand()-.43)*.33*h
    m.set(dx,bend,-dz,x, slope,h,0,y-.049, dz,-.49*bend,dx,z, 0,0,0,1)
    const light=tint*(.66+rand()*.46+.19*patch2)*(1-.34*shade)
    const sun=kind<4?.44-wet:0
    color.setRGB(light*(1+.46*sun),light*(1+.15*sun),light*(1-.31*sun))
    batches[kind].add(m,color,.51*w)
    if(kind>=12)rushes&&rushes.add(m,color,.51*w)
    else if(blades&&kind<10)blades[Math.floor(density()*3)].add(m,color,.51*w)
  }
  // Continue the same cover over the islands, the north woods and ruins.
  // Add finer tufts in the approach to the landing and two open meadows.
  const scale=low?.42:high?1:.76
  for(let i=0;i<scale*181000;i++)scatter(rand()*126-63,rand()*132-66,false)
  for(let i=0;i<scale*17400;i++)scatter(rand()*33-16.5,16+rand()*25,true)
  return {geometry:polypody(),material:mat}
}
