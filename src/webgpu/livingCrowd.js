import {cells} from '../kinds.js'
import {If,vec2,vec3,vec4,mat3,mat4,int,float,ivec2,uniform,uniformArray,attribute,varying,vertexIndex,textureLoad,positionPrevious} from 'three/tsl'
import {press} from './livingFace.js'
import {complexion,dye} from './livingCloth.js'

// Each entry in the ledger is three rows of an affine matrix.
function joint({bones,laneWidth},time){
 const beat=attribute('beat','vec4'),fade=attribute('fade','vec4')
 const packed=beat.x.add(.5).floor(),lane=packed.mod(8),base=packed.div(8).floor()
 const bone=(index,row)=>{
  const x=lane.mul(laneWidth).add(index.mul(3),.5)
  const read=i=>textureLoad(bones,ivec2(x.add(i),row.add(.5))).toVar()
  const a=read(0),b=read(1),c=read(2)
  return mat4(a,b,c,vec4(0,0,0,1)).transpose()
 }
 const at=(i,row,n,t)=>{
  const f=t.floor(),k=t.fract()
  return bone(i,row.add(f.mod(n))).mul(k.oneMinus()).add(bone(i,row.add(f.add(1).mod(n))).mul(k))
 }
 return i=>{
  const m=at(i,base,beat.y,beat.z.add(time.mul(beat.w))).toVar()
  If(fade.w.greaterThan(.002),()=>{m.assign(m.mul(fade.w.oneMinus()).add(at(i,fade.x,fade.y,fade.z).mul(fade.w)))})
  return m
 }
}
function move(p,normal,book,pose){
 const transform=t=>pose(joint(book,t)),m=transform(book.now).toVar()
 normal.assign(mat3(m).mul(normal))
 positionPrevious.assign(transform(book.last).mul(vec4(p,1)).xyz)
 return m.mul(vec4(p,1)).xyz
}
function skinned(read){
 const i=attribute('skinIndex','vec4'),w=attribute('skinWeight','vec4')
 const m=read(i.x).mul(w.x).toVar()
 for(const k of 'yzw')If(w[k].greaterThan(0),()=>{m.addAssign(read(i[k]).mul(w[k]))})
 return m
}
export function join(material,book,grip,hung){
 const hand=grip&&uniform(grip)
 const held=read=>{
  const m=read(attribute('palm','float'))
  if(!hung)return m.mul(hand)
  const at=m.mul(vec4(-.023,-.077,0,1))
  return mat4(vec4(1,0,0,0),vec4(0,1,0,0),vec4(0,0,1,0),vec4(at.xyz,1)).mul(hand)
 }
 const key=grip?hung?'hung':'held':'body'
 material.kw={...material.kw,key:key+' '+material.kw?.key,place:({position,normal})=>move(position,normal,book,grip?held:skinned)}
 return material
}

// All faces in a batch share the same geometry. Each instance chooses a
// different run of corners and a different square on the sheet.
export function crowdFace(book,t,per,width,sheet,manes,caps,lifts){
 const who=attribute('who','vec3'),d=attribute('dyeing','vec4'),id=int(who.x.add(.5))
 const corner=k=>{
  const i=id.mul(int(per)).add(int(vertexIndex)).mul(int(2)).add(int(k))
  return textureLoad(t,ivec2(i.mod(int(width)),i.div(int(width))))
 }
 const a=corner(0),b=corner(1),tag=a.w.abs(),kind=tag.sub(1).mul(.5).floor(),chest=tag.sub(1,kind.mul(2))
 const tile=vec2(who.x.mod(cells),who.x.div(cells).floor())
 const data={p:varying(a.xyz),part:varying(vec4(255,0,255,kind.greaterThan(1.5).select(1,kind.greaterThan(.5).select(2,3)))),
  uv:varying(b.zw.add(tile).div(cells)),hair:varying(uniformArray(manes).element(id)),vat:varying(dye(d.w,vec4(1,1,1,0)))}
 const kw=complexion({face:{value:sheet}},data)
 const lift=uniformArray(lifts),at=uniformArray(caps.at),room=uniformArray(caps.room),low=uniformArray(caps.low)
 kw.place=({normal})=>{
  const p=a.xyz.toVar(),hat=int(who.z.sub(.5))
  If(kind.lessThan(1.5).and(who.z.greaterThan(.5)),()=>press(p,at.element(hat),room.element(hat),low.element(hat)))
  p.addAssign(lift.element(int(who.y.add(.5))))
  normal.assign(vec3(b.xy,b.xy.dot(b.xy).oneMinus().max(0).sqrt().mul(a.w.sign())))
  return move(p,normal,book,read=>{
   const m=read(float(2))
   If(chest.greaterThan(.004),()=>{m.assign(m.mul(chest.oneMinus()).add(read(float(1)).mul(chest)))})
   return m
  })
 }
 return kw
}
