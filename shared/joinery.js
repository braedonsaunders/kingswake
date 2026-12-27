// One socket per deck face at each elevation. Slots and turns are relative
// to the surveyed deck (+Z, +X, -Z, -X), including on the wire and in saves.
export const lift=2.75
export const edges=['south','east','north','west']
export const paints={
  sound:['Sound',0x22696b,0xe6b764], ember:['Ember',0x953d33,0xffd098],
  moss:['Moss',0x456748,0xb8c68a], ink:['Ink',0x23354c,0xb8d7dc]
}
export const materials={
  timber:['Cedar',{}], lime:['Limewash',{stone:1}], stone:['Ashlar',{stone:2}],
  shake:['Shake',{}], slate:['Slate',{stone:2}], copper:['Copper',{ore:2}]
}
export const panels={
  wall:['Wall','edge',{wood:2}],window:['Window','edge',{wood:2}],
  arch:['Door frame','edge',{wood:1}],door:['Double door','edge',{wood:2,ore:1}],
  rail:['Railing','edge',{wood:1}],ladder:['Ladder','edge',{wood:2}],
  parquet:['Parquet','floor',{wood:2}], flag:['Flagstone','floor',{stone:3}],pine:['Pine boards','floor',{wood:1}],
  stairs:['Stairwell','loft',{wood:5}], loft:['Upper floor','loft',{wood:3}],
  gable:['Gable','roof',{wood:4}],hip:['Pyramid','roof',{wood:4}],shed:['Lean-to','roof',{wood:3}],
  paint:['Trim','trim',{wood:1}]
}
const known=(table,k)=>typeof k==='string'&&Object.hasOwn(table,k)
const turn=r=>Number.isInteger(r)&&r>=0&&r<4
export const slotFor=(group,level,r)=>group==='edge'?'e'+level+r:group
export const edgeSlot=k=>typeof k==='string'&&/^e[01][0-3]$/.test(k)

export function costOf(part){
  if(!part)return {}
  const price={...panels[part.kind][2]}
  if(part.mat)for(const [k,v] of Object.entries(materials[part.mat][1]))price[k]=(price[k]||0)+v
  return price
}
export function frameCoords(b,x,z,r=0){
  const dx=x-b.x,dz=z-b.z
  switch((b.r+r)&3){
    case 0:return [dx,dz]
    case 1:return [-dz,dx]
    case 2:return [-dx,-dz]
    case 3:return [dz,-dx]
  }
}
export function opposite(builds,b,slot){
  const r=(b.r+Number(slot[2]))&3
  const x=b.x+[0,3,0,-3][r],z=b.z+[3,0,-3,0][r]
  const other=builds.find(q=>q.kind==='deck'&&q.x===x&&q.z===z&&Math.abs(q.y-b.y)<lift-.1)
  if(other)return {b:other,slot:slotFor('edge',slot[1],(r+2-other.r)&3)}
}
// A ten-tread straight flight plus a full-width landing. The adjacent
// half of the bay is walkable on BOTH storeys. Use the caller's feet to
// choose a floor, never step someone up through the ceiling.
export function upperFloor(b,x,z,feet){
  const loft=b.joinery?.loft
  if(!loft)return b.y
  let rise=lift
  if(loft.kind==='stairs'){
    const [u,v]=frameCoords(b,x,z,loft.r)
    if(u<-.08&&v<.76){
      if(v< -1.24)return b.y
      rise=(Math.floor((v+1.24)*5)+1)*.25
    }
  }
  return feet+.53>=b.y+rise?b.y+rise:b.y
}
export function furnishingClear(b,x,z,width=0,depth=width){
  if(b.kind!=='deck')return true
  if(Math.max(Math.abs(x-b.x)+width,Math.abs(z-b.z)+depth)>1.1801)return false
  if(b.joinery?.loft?.kind!=='stairs')return true
  const r=b.joinery.loft.r
  const [u,v]=frameCoords(b,x,z,r)
  const [a,c]=(b.r+r)%2?[depth,width]:[width,depth]
  return u-a>=.03||v+c<=-1.26||v-c>=.79
}
export function houseCollision(b,x,y,z){
  const j=b.joinery,foot=y-b.y
  if(!j||foot< -1.72||foot>2*lift||Math.abs(x-b.x)>1.66||Math.abs(z-b.z)>1.66)return false
  const head=foot+1.72
  for(let level=0;level<=Number(!!j.loft);level++){
    const h=foot-level*lift
    if(h>=lift-.005||h<=-1.72)continue
    for(let r=0;r<4;r++){
      const edge=j[slotFor('edge',level,r)]
      if(!edge)continue
      const [u,v]=frameCoords(b,x,z,r)
      if(v<1.07||Math.abs(u)>1.6)continue
      if(edge.kind==='ladder'){
        if(Math.abs(u)>.47&&Math.abs(u)<.92&&h<1.1)return true
        continue
      }
      if(edge.kind==='rail'){if(h<1.01)return true;continue}
      if((edge.open||edge.kind==='arch')&&Math.abs(u)<.56&&h+1.72<2.16)continue
      return true
    }
  }
  const corner=Math.min(Math.abs(x-b.x),Math.abs(z-b.z))>1.08
  if(corner&&(j.roof||j.loft&&foot<lift))return true
  if(j.loft?.kind==='stairs'){
    const [u,v]=frameCoords(b,x,z,j.loft.r)
    // Newel and banister keep the flight separate from the landing.
    if(Math.abs(u+.08)<.17&&v>-.85&&v<.76&&foot<lift+.93)return true
    if(u<-.08&&v>=-1.24&&v<.76&&foot<(Math.floor((v+1.24)*5)+1)*.25-.54)return true
  }
  return false
}

export function doorDistance(b,slot,p){
  if(!edgeSlot(slot)||b.joinery?.[slot]?.kind!=='door')return Infinity
  const [u,v]=frameCoords(b,p.x,p.z,+slot[2])
  const dy=p.y-b.y-lift*Number(slot[1])
  return Math.abs(dy)<1?Math.hypot(u,v-1.36):Infinity
}
export function nearestDoor(builds,p){
  if(p.boat)return
  let best=1.66,door
  for(const b of builds){
    if(!b.joinery||Math.abs(p.x-b.x)>3.2||Math.abs(p.z-b.z)>3.2)continue
    for(const key in b.joinery){
      const d=doorDistance(b,key,p)
      if(d<best){best=d;door={b,slot:key}}
    }
  }
  return door
}

// Pure quote shared with the preview. Only return canonical parts. The
// server derives costs, door state, support and reclamation from its save.
export function quote(builds,b,a){
  const {slot,kind,r,mat}=a
  const edge=edgeSlot(slot)
  if(!edge&&!['floor','loft','trim','roof'].includes(slot))return {error:'Select a socket'}
  const old=b.joinery?.[slot]
  let part
  if(kind==='toggle'){
    if(old?.kind!=='door')return {error:'Choose a door'}
    part={...old,open:!old.open}
  }else if(kind==='strip'){
    if(!old)return {error:'Nothing fitted here'}
  }else{
    if(!known(panels,kind)||panels[kind][1]!== (edge?'edge':slot))return {error:'Choose a matching piece'}
    part={kind}
    if(kind==='ladder'){
      if(slot[1]!=='0')return {error:'Fit a ladder at ground level'}
      // Quantise lengths so ladders can share a small set of meshes.
      part.drop=Math.ceil(Math.max(1,...(b.posts||[4.5])))
    }else if(edge||slot==='roof'){
      if(!(edge?['timber','lime','stone']:['shake','slate','copper']).includes(mat))return {error:'Choose a material'}
      part.mat=mat
    }
    if(['stairs','parquet','pine','gable','shed'].includes(kind)){
      if(!turn(r))return {error:'Choose a quarter turn'}
      part.r=r
    }
    if(slot==='trim'){
      if(!known(paints,a.paint))return {error:'Choose a paint'}
      part.paint=a.paint
    }
    if(old&&Object.keys(part).every(k=>part[k]===old[k]))return {error:'Already fitted'}
  }
  if(edge&&part){
    if(+slot[1]&&!b.joinery?.loft)return {error:'Fit an upper floor or stairwell first'}
    const far=opposite(builds,b,slot)
    if(far?.b.joinery?.[far.slot])return {error:'This edge belongs to the adjoining bay'}
  }
  if(slot==='loft'&&!part&&Object.keys(b.joinery).some(k=>k.startsWith('e1')))return {error:'Strip the upper walls first'}
  const joinery={...b.joinery}
  if(part)joinery[slot]=part
  else delete joinery[slot]
  const cost={},credit={},delta={}
  const before=costOf(old),after=costOf(part)
  for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
    const n=(after[key]||0)-(before[key]||0)
    delta[key]=n
    if(n>0)cost[key]=n
    if(n<=-2)credit[key]=Math.floor(-n/2)
  }
  return {joinery,cost,credit,delta,part,old}
}
