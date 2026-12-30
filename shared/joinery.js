import {gap,swing} from './swing.js'
// One socket per deck face on each storey. Slots and turns are relative
// to the surveyed deck (+Z, +X, -Z, -X), including on the wire and in saves.
export const lift=2.75
// Ground, first, second and attic. A storey above the ground has a floor slot
// of its own: loft is the first, so that old houses keep theirs.
export const storeys=4
export const floors=['loft','loft2','loft3']
export const storeyNames=['Ground','2nd','3rd','4th']
export const edges=['south','east','north','west']
export const paints={
  sound:['Sound',0x22696b,0xe6b764], ember:['Ember',0x953d33,0xffd098],
  moss:['Moss',0x456748,0xb8c68a], ink:['Ink',0x23354c,0xb8d7dc],
  chalk:['Chalk',0xe6ddc8,0xb99a62]
}
export const materials={
  timber:['Cedar',{}], log:['Log',{wood:1}], batten:['Batten',{wood:1}], lime:['Limewash',{stone:1}], brick:['Brick',{stone:2}], stone:['Ashlar',{stone:2}],
  shake:['Shake',{}], silver:['Old cedar',{}], slate:['Slate',{stone:2}], copper:['Copper',{ore:2}]
}
export const wallMats=['timber','log','batten','lime','brick','stone'],roofMats=['shake','silver','slate','copper']
export const panels={
  wall:['Wall','edge',{wood:2}],window:['Window','edge',{wood:2}],
  glazed:['Sash window','edge',{wood:2,stone:1}],bay:['Bay window','edge',{wood:4,stone:2}],lights:['Glass wall','edge',{wood:4,stone:3}],
  arch:['Door frame','edge',{wood:1}],door:['Double door','edge',{wood:2,ore:1}],
  hearth:['Fireplace','edge',{stone:12}],
  rail:['Railing','edge',{wood:1}],ladder:['Ladder','edge',{wood:2}],steps:['Steps','edge',{wood:3}],
  parquet:['Parquet','floor',{wood:2}], flag:['Flagstone','floor',{stone:3}],pine:['Pine boards','floor',{wood:1}],
  stairs:['Stairwell','loft',{wood:5}], loft:['Upper floor','loft',{wood:3}],
  gable:['Gable','roof',{wood:4}],hip:['Pyramid','roof',{wood:4}],spire:['Spire','roof',{wood:7}],shed:['Lean-to','roof',{wood:3}],
  slope:['Roof slope','roof',{wood:4}],corner:['Roof corner','roof',{wood:4}],valley:['Roof valley','roof',{wood:4}],dormer:['Dormer','roof',{wood:7,stone:1}],
  porch:['Verandah roof','roof',{wood:3}],porchend:['Verandah corner','roof',{wood:3}],
  paint:['Trim','trim',{wood:1}]
}
const known=(table,k)=>typeof k==='string'&&Object.hasOwn(table,k)
const turn=r=>Number.isInteger(r)&&r>=0&&r<4
const {abs,min,max,round,ceil,floor,hypot}=Math
// What closes a side. The first list cannot be walked through.
const solid=new Set(['wall','window','glazed','bay','lights','hearth'])
export const isWall=k=>solid.has(k)||k==='door'||k==='arch'
export const shuts=k=>solid.has(k)
// A long roof climbs a whole storey in each bay, so that slopes run on from one
// bay into the next. The others stand on top of the storey below.
const long=new Set(['slope','corner','valley','dormer'])
export const isLong=k=>long.has(k)
export const isPorch=k=>k==='porch'||k==='porchend'
export const turned=k=>['stairs','parquet','pine','gable','shed'].includes(k)||long.has(k)||isPorch(k)
// The line a wall stands on is the line between two bays, whoever built it.
export const line=1.5
export const slotFor=(group,level,r)=>group==='edge'?'e'+level+r:group==='loft'?floors[level]:group
export const edgeSlot=k=>typeof k==='string'&&/^e[0-3][0-3]$/.test(k)
export const floorSlot=k=>floors.includes(k)
export const levelOf=slot=>edgeSlot(slot)?+slot[1]:max(0,floors.indexOf(slot))
export const groupOf=slot=>edgeSlot(slot)?'edge':floorSlot(slot)?'loft':slot

export function costOf(part){
  if(!part)return {}
  const price={...panels[part.kind][2]}
  if(part.mat)for(const [k,v] of Object.entries(materials[part.mat][1]))price[k]=(price[k]||0)+v
  if(part.kind==='steps')price.wood+=ceil((part.n||0)/3)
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
// The same the other way about: a point of the bay's own frame, on the ground.
export function worldPoint(b,u,v,r=0){
  switch((b.r+r)&3){
    case 0:return [b.x+u,b.z+v]
    case 1:return [b.x+v,b.z-u]
    case 2:return [b.x-u,b.z-v]
    case 3:return [b.x-v,b.z+u]
  }
}
const DX=[0,3,0,-3],DZ=[3,0,-3,0]
export function opposite(builds,b,slot){
  const r=(b.r+Number(slot[2]))&3
  const x=b.x+DX[r],z=b.z+DZ[r]
  const other=typeof builds==='function'?builds(x,z):builds.find(q=>q.kind==='deck'&&q.x===x&&q.z===z)
  if(other&&abs(other.y-b.y)<lift-.1)return {b:other,slot:slotFor('edge',slot[1],(r+2-other.r)&3)}
}
// Bays by the place they stand on, for whoever asks about neighbours often.
export function bays(builds){
  const map=new Map()
  for(const b of builds)if(b.kind==='deck')map.set(b.x+'/'+b.z,b)
  return (x,z)=>map.get(x+'/'+z)
}
const seek=builds=>typeof builds==='function'?builds:(x,z)=>builds.find(q=>q.kind==='deck'&&q.x===x&&q.z===z)
// The bay on that side, if its floor runs on level from this one.
const beside=(at,b,r)=>{const d=(b.r+r)&3,q=at(b.x+DX[d],b.z+DZ[d]);return q&&abs(q.y-b.y)<.02?q:undefined}
const panelAt=(at,b,l,r)=>b.joinery?.['e'+l+r]||(o=>o?.b.joinery?.[o.slot])(opposite(at,b,'e'+l+r))
// Next empty edge on the same storey after fitting a wall or door, preferring
// outside edges so a room walls its perimeter before dividing the middle.
export function nextEmptyEdge(builds,b,slot){
  if(!b||!edgeSlot(slot))return null
  const at=seek(builds),n=Number(slot[1]),r0=Number(slot[2]),open=[]
  for(let i=1;i<4;i++){
    const r=(r0+i)&3,s='e'+n+r
    if(panelAt(at,b,n,r))continue
    open.push({r,out:!opposite(at,b,s)})
  }
  return open.find(o=>o.out)?.r??open[0]?.r??null
}

// ---- Roofs -----------------------------------------------------------------
// How many storeys up the foot of a roof lies.
export const roofLevel=j=>!j?.roof?0:j.roof.at??(j.loft?2:1)
// Height above that foot, in metres, at a point of the bay's own frame.
export function roofRise(part,u,v){
  const s=(1.5-v)/3,t=(1.5-u)/3,q=min(1,max(0,s)),p=min(1,max(0,t))
  switch(part.kind){
    case 'slope':case 'dormer':return lift*q
    case 'corner':return lift*min(q,p)
    case 'valley':return lift*max(q,p)
    case 'porch':return -.33+1.03*q
    case 'porchend':return -.33+1.03*min(q,p)
    case 'shed':return .12+1.14*q
    case 'gable':return .12+1.32*(1-min(1,abs(u)/1.49))
    case 'spire':return .12+4.6*(1-min(1,max(abs(u),abs(v))/1.49))
    default:return .12+1.64*(1-min(1,max(abs(u),abs(v))/1.49))
  }
}
// The top of the roof over a point on the ground, above the deck.
export function roofOver(b,x,z){
  const j=b.joinery,r=j?.roof;if(!r)return -Infinity
  const [u,v]=frameCoords(b,x,z,r.r||0)
  return lift*roofLevel(j)+roofRise(r,u,v)
}
// Head room under a long roof, above its foot. A dormer lets one stand up in it.
function headroom(part,u,v){
  const h=roofRise(part,u,v)-.21
  return part.kind==='dormer'&&abs(u)<.68&&v<.72?max(h,min(2.35,2.62-abs(u))):h
}

// Walls above the deck, on this bay's own sides or on its neighbours'.
const topWall=(at,b)=>{let n=-1;for(let l=0;l<storeys;l++)for(let r=0;r<4;r++)if(isWall(panelAt(at,b,l,r)?.kind))n=l;return n}
const topFloor=j=>{let n=0;for(let i=0;i<3;i++)if(j?.[floors[i]])n=i+1;return n}
// Whether there is a storey l here with something over it.
const above=(q,l)=>{const j=q?.joinery;return !!j&&(!!j.roof&&roofLevel(j)>l||floors.some((k,i)=>i>=l&&j[k]))}
const covers=(q,l)=>{const j=q?.joinery;return !!j&&(!!j[floors[l]]||!!j.roof&&roofLevel(j)===l+1)}
export const housed=(q,l)=>{const j=q?.joinery;return !!j&&(covers(q,l)||!!j.roof&&(isLong(j.roof.kind)?roofLevel(j)>=l:roofLevel(j)>l))}
// Where a roof of this kind would best lie on a bay, and which way it falls:
// on from the roof beside it, else out over the wall below it.
export function roofGuess(builds,b,kind){
  const at=seek(builds),j=b.joinery||{},wall=topWall(at,b),deck=topFloor(j)
  let level=isLong(kind)?max(wall+1,deck,1):max(wall+1,deck+(deck>wall?1:0),1)
  if(isPorch(kind)){level=max(1,deck+1);for(let r=0;r<4;r++)if(beside(at,b,r)?.joinery?.roof&&isPorch(beside(at,b,r).joinery.roof.kind))level=roofLevel(beside(at,b,r).joinery)}
  const side=[0,1,2,3].map(r=>beside(at,b,r)),roof=q=>q?.joinery?.roof,facing=q=>(q.b.r+(roof(q.b).r||0))&3
  const list=side.map((q,r)=>({b:q,d:(b.r+r)&3})).filter(q=>roof(q.b)&&(isPorch(kind)?isPorch(roof(q.b).kind):isLong(kind)?['slope','dormer'].includes(roof(q.b).kind):roof(q.b).kind===kind))
  const local=d=>(d-b.r+4)&3
  if(['slope','dormer','porch'].includes(kind)){
    // Along the eaves first, then on up from below, then over the ridge.
    for(const q of list){const f=facing(q);if((q.d+f)%2)return {at:roofLevel(q.b.joinery),r:local(f)}}
    if(kind!=='porch'){
      // On up while there is more house ahead than behind, and then down again.
      const run=(o,d)=>{let n=0;for(;o&&n<12;n++)o=[at(o.x+DX[d],o.z+DZ[d])].find(p=>p&&abs(p.y-o.y)<.02);return n}
      for(const q of list){const f=facing(q),n=roofLevel(q.b.joinery);if(f===q.d&&n+1>=level)return run(b,(f+2)&3)>run(q.b,f)?{at:min(storeys,n+1),r:local(f)}:{at:max(level,n),r:local((f+2)&3)}}
      for(const q of list){const f=facing(q),n=roofLevel(q.b.joinery);if(f===(q.d+2&3)&&n>=level&&!side[(local(q.d)+2)&3]?.joinery?.roof)return {at:n>level?n-1:n,r:local(n>level?f:(f+2)&3)}}
    }
  }else if(kind==='corner'||kind==='valley'||kind==='porchend'){
    // Between two slopes: the corner that both of them turn into.
    const falls=list.filter(q=>(q.d+facing(q))%2).map(q=>({f:facing(q),q}))
    if(falls.length>1){for(const a of falls)for(const c of falls)if(((a.f+1)&3)===c.f)return {at:roofLevel(a.q.b.joinery),r:local(a.f)}}
    if(falls.length){const {f,q}=falls[0],on=(q.d+2)&3;return {at:roofLevel(q.b.joinery),r:local(((f+1)&3)===(kind==='valley'?q.d:on)?f:(f+3)&3)}}
  }else if(list.length)return {at:isPorch(kind)?level:roofLevel(list[0].b.joinery),r:local(facing(list[0]))}
  // Nothing to go by: the eaves go over a wall with nothing beyond it.
  const outer=[0,1,2,3].filter(r=>!side[r]),walled=outer.filter(r=>isWall(panelAt(at,b,max(0,level-1),r)?.kind)),open=walled.length?walled:outer
  let r=open.length?open[0]:0
  if(isPorch(kind)){const house=[0,1,2,3].find(k=>isWall(panelAt(at,b,0,k)?.kind));if(house!==undefined)r=(house+2)&3}
  if(kind==='corner'||kind==='porchend'){const k=[0,1,2,3].find(k=>open.includes(k)&&open.includes((k+1)&3));if(k!==undefined)r=k}
  if(kind==='gable'&&open.length)r=open[0]
  return {at:min(storeys,level),r}
}

// ---- Fitting ---------------------------------------------------------------
// What a panel cannot know by itself: where a wall is cut to the slope of a roof,
// where a post has to stand, which eaves are open to the weather and how high a
// chimney has to go. Worked out where the bay is kept and sent along with it.
//  p posts [storey, corner, style, height, on which lines], c cut walls, o open
//  roof sides, k ridges, g walls whose outside is on this bay's side, s stacks, b how
//  high the chimney breast goes in the room, n the newels at either end of a railing or steps,
//  w rafters over an open hall.
const styles=['stone','brick','batten','timber','lime','log']
const CU=[1,1,-1,-1],CV=[1,-1,-1,1]
export function fitOf(builds,b){
  const j=b.joinery;if(!j)return undefined
  const at=seek(builds),next=[0,1,2,3].map(r=>beside(at,b,r)),fit={}
  const part=(q,l,d)=>q&&panelAt(at,q,l,(d-q.r+4)&3)
  const wall=(q,l,d)=>{const p=part(q,l,d);return p&&isWall(p.kind)?p:undefined}
  // How much of storey l stands under a roof at a point, from nothing to all of it.
  const height=(q,l,x,z)=>{
    const o=q?.joinery;if(!o)return null
    if(o.roof){const n=roofLevel(o);if(n>l)return 1;if(n===l&&isLong(o.roof.kind))return min(1,max(0,(roofOver(q,x,z)/lift)-n));return 0}
    return o[floors[l]]?1:null
  }
  const both=(p,q)=>p===null?q:q===null?p:max(p,q)
  const outdoors=(q,l)=>!housed(q,l)||[0,1,2,3].some(d=>{if(wall(q,l,d))return false;const o=at(q.x+DX[d],q.z+DZ[d]);return !o||abs(o.y-q.y)>.02||!housed(o,l)})
  for(let l=0;l<storeys;l++)for(let r=0;r<4;r++){
    const slot='e'+l+r,p=j[slot]
    if(p?.kind==='rail'){
      // Railings that run on share the newel where they meet.
      const d=(b.r+r)&3,end=s=>{const k=(r+s)&3,q=next[k];return part(q,l,d)?.kind==='rail'?+(b.x<q.x||b.x===q.x&&b.z<q.z):wall(b,l,(b.r+k)&3)?0:2}
      const n=end(3)+3*end(1);if(n!==8)(fit.n??={})[slot]=n
    }
    if(p?.kind==='steps'){
      // Flights side by side are one broad flight, with a handrail at either end.
      const d=(b.r+r)&3,end=s=>{const q=part(next[(r+s)&3],0,d);return q?.kind==='steps'&&abs(q.n-p.n)<4?0:2}
      const n=end(3)+3*end(1);if(n!==8)(fit.n??={})[slot]=n
    }
    if(!p||!isWall(p.kind))continue
    const ends=[-1.5,1.5].map(u=>{const [x,z]=worldPoint(b,u,1.5,r);return both(height(b,l,x,z),height(next[r],l,x,z))??1})
    const cut=ends[0]>.98&&ends[1]>.98||ends[0]<.02&&ends[1]<.02?0:ends[0]<ends[1]?1:-1
    if(cut)(fit.c??={})[slot]=cut
    if(outdoors(b,l)&&next[r]&&!outdoors(next[r],l))(fit.g??={})[slot]=1
    if(p.kind==='hearth'&&![0,1,2,3].some(m=>m<l&&j['e'+m+r]?.kind==='hearth')){
      let top=-1e9
      for(const q of [b,next[r]])if(q?.joinery){
        if(q.joinery.roof){for(const u of [-1.2,-.5,0,.5,1.2])for(const v of [1.5,.6,-.4]){const [x,z]=worldPoint(b,u,q===b?v:3-v,r);top=max(top,roofOver(q,x,z)+(v>1?.95:.35))}}
        else top=max(top,lift*(topFloor(q.joinery)+1)+.6)
      }
      ;(fit.s??={})[slot]=round(max(top,lift*(l+1)+.8)*4)/4
    }
    if(p.kind==='hearth'){
      const back=!!fit.g?.[slot],q=back?next[r]:b,o=q?.joinery
      let m=l,h=lift*(l+1)-.2
      while(o&&m<3&&!o[floors[m]]){
        if(o.roof&&roofLevel(o)<=m+1){if(isLong(o.roof.kind))h=min(...[-.85,.85].flatMap(u=>[1.3,.9].map(v=>roofOver(q,...worldPoint(b,u,back?3-v:v,r)))))-.4;break}
        if(!housed(q,m+1))break
        m++;h=lift*(m+1)-.2
      }
      if(m>l||h!==lift*(l+1)-.2)(fit.b??={})[slot]=round(h*20)/20
    }
  }
  for(let l=0;l<storeys;l++)for(let k=0;k<4;k++){
    const a=(b.r+k)&3,c=(b.r+k+1)&3,A=next[k],C=next[(k+1)&3],D=(q=>q&&abs(q.y-b.y)<.02?q:undefined)(at(b.x+DX[a]+DX[c],b.z+DZ[a]+DZ[c]))
    const around=[b,A,C,D].filter(q=>q?.joinery)
    // Only one of the four looks after the corner they share.
    if(around.some(q=>q.x<b.x||q.x===b.x&&q.z<b.z))continue
    const x=b.x+(DX[a]+DX[c])/2,z=b.z+(DZ[a]+DZ[c])/2
    // The four walls that can meet here: along c on either side, along a on either side.
    const ways=[wall(b,l,a)||wall(A,l,(a+2)&3),wall(C,l,a)||wall(D,l,(a+2)&3),wall(b,l,c)||wall(C,l,(c+2)&3),wall(A,l,c)||wall(D,l,(c+2)&3)],met=ways.filter(Boolean)
    const tall=around.reduce((h,q)=>max(h,height(q,l,x,z)??-1),-1),h=tall<0?1:tall
    if(met.length){
      if(h<.02)continue
      const style=met.some(p=>p.mat==='stone')&&met.some(p=>p.mat==='lime')?'jamb':styles.find(s=>met.some(p=>(p.kind==='hearth'?'stone':p.mat||'timber')===s))||'timber'
      const straight=met.length===2&&(ways[0]&&ways[1]||ways[2]&&ways[3])
      // Half-timber shows a post at every bay. The others run on until they turn.
      if(straight&&!['timber','lime'].includes(style)&&met.every(p=>(p.mat||'timber')===(met[0].mat||'timber')&&p.kind!=='hearth'))continue
      ;(fit.p??=[]).push([l,k,style,round(h*100)/100,3])
      continue
    }
    const over=around.filter(q=>above(q,l))
    if(!over.length||over.length===4)continue
    const porch=over.some(q=>q.joinery.roof&&isPorch(q.joinery.roof.kind)&&roofLevel(q.joinery)===l+1)
    // On the line where the cover goes on past the post, inside it where it ends.
    const has=q=>!!q&&over.includes(q),onA=(has(b)||has(C))&&(has(A)||has(D)),onC=(has(b)||has(A))&&(has(C)||has(D))
    const lean=(near,far)=>far?-1:1,sa=onA?0:lean(has(b)||has(C),!(has(b)||has(C))),sc=onC?0:lean(has(b)||has(A),!(has(b)||has(A)))
    // What goes on up to a higher roof is a plain shaft.
    ;(fit.p??=[]).push([l,k,porch?'porch':over.some(q=>covers(q,l))?'post':'shaft',1,sa,sc])
  }
  const roof=j.roof
  if(roof){
    const n=roofLevel(j),rise=(q,x,z)=>lift*roofLevel(q.joinery)+roofRise(q.joinery.roof,...frameCoords(q,x,z,q.joinery.roof.r||0))
    for(let r=0;r<4;r++){
      const q=next[r],ends=[-1.49,0,1.49].map(u=>worldPoint(b,u,1.499,r)),mine=ends.map(([x,z])=>rise(b,x,z))
      if(q?.joinery?.roof){
        const theirs=ends.map(([x,z])=>rise(q,x,z)),meets=mine.every((h,i)=>abs(h-theirs[i])<.2)
        if(meets){
          // A ridge where both fall away from the line they share.
          const [x,z]=worldPoint(b,0,2.2,r),[u,w]=worldPoint(b,0,.8,r)
          if(rise(q,x,z)<theirs[1]-.05&&rise(b,u,w)<mine[1]-.05&&(b.x<q.x||b.x===q.x&&b.z<q.z))fit.k=(fit.k||0)|1<<r
          continue
        }
        if(roofLevel(q.joinery)>n||theirs.every((h,i)=>h>mine[i]+.3)&&housed(q,min(3,n)))continue
      }
      if(q&&(topFloor(q.joinery)>=n||wall(b,min(3,n),(b.r+r)&3)&&housed(q,min(3,n))))continue
      fit.o=(fit.o||0)|1<<r
    }
    // Where a ridge comes out at an open gable it ends in a finial.
    if(fit.k)for(let r=0;r<4;r++)if(fit.k&1<<r)for(const s of [1,3]){const e=(r+s)&3;if(fit.o&1<<e)fit.f=(fit.f||0)|1<<e}
    // Rafters over an open hall: 1 where they meet others over a ridge, 2 where they go on up.
    if(roof.kind==='slope'&&n&&!j[floors[n-1]]){
      const q=next[((roof.r||0)+2)&3],o=q?.joinery?.roof
      fit.w=o&&isLong(o.kind)&&roofLevel(q.joinery)===n&&((q.r+(o.r||0)-b.r-(roof.r||0))&3)===2?1:2
    }
    if(roof.kind==='corner'){
      const [x,z]=worldPoint(b,-3,-3,roof.r||0),quad=[worldPoint(b,-3,0,roof.r||0),worldPoint(b,0,-3,roof.r||0),[x,z]].map(([x,z])=>at(x,z))
      if(quad.every(q=>q?.joinery?.roof?.kind==='corner'&&roofLevel(q.joinery)===n&&(b.x<q.x||b.x===q.x&&b.z<q.z)))fit.t=1
    }
  }
  return Object.keys(fit).length?fit:undefined
}
// Work it out again for a bay and everybody who touches it.
const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b)
export function refit(builds,around,index=bays(builds)){
  for(const b of builds){
    if(b.kind!=='deck'||!b.joinery&&!b.fit)continue
    if(around&&!around.some(q=>abs(q.x-b.x)<=6&&abs(q.z-b.z)<=6))continue
    const fit=fitOf(index,b)
    if(!same(fit,b.fit))if(fit)b.fit=fit;else delete b.fit
  }
}

// ---- Walking ---------------------------------------------------------------
// A ten-tread straight flight plus a full-width landing. The adjacent
// half of the bay is walkable on BOTH storeys. Use the caller's feet to
// choose a floor, never step someone up through the ceiling.
export function upperFloor(b,x,z,feet){
  const j=b.joinery
  if(!j)return b.y
  let best=b.y
  for(let i=0;i<3;i++){
    const loft=j[floors[i]];if(!loft)continue
    let rise=lift*(i+1)
    if(loft.kind==='stairs'){
      const [u,v]=frameCoords(b,x,z,loft.r)
      if(u<-.08&&v<.76){
        if(v< -1.24)continue
        rise=lift*i+(floor((v+1.24)*5)+1)*.25
      }
    }
    if(feet+.53>=b.y+rise)best=max(best,b.y+rise)
  }
  // Whoever comes down on a roof stands on it.
  if(j.roof&&feet>b.y+lift*roofLevel(j)-.7){const h=b.y+roofOver(b,x,z);if(feet+.3>=h)best=max(best,h)}
  return best
}
// Steps down from an edge, one tread at a time, out over the ground.
export const tread={rise:.23,run:.3,half:1.28}
// How far a flight goes to either side: as far as the next one, if there is one.
const flank=(b,r,u)=>{const n=b.fit?.n?.['e0'+r]??8;return (u<0?n%3:floor(n/3))?tread.half:1.5}
export function stepsFloor(b,x,z){
  const j=b.joinery;if(!j||abs(x-b.x)>9.5||abs(z-b.z)>9.5)return -Infinity
  for(let r=0;r<4;r++){
    const p=j['e0'+r];if(p?.kind!=='steps')continue
    const [u,v]=frameCoords(b,x,z,r),run=v-1.5
    if(abs(u)>flank(b,r,u)+.1||run<0||run>=p.n*tread.run)continue
    return b.y-(floor(run/tread.run)+1)*tread.rise
  }
  return -Infinity
}
// How many treads it takes from this edge to whatever lies at the foot of them.
export function stepsDown(b,r,ground){
  for(let n=1;n<=26;n++){
    const [x,z]=worldPoint(b,0,1.5+tread.run*(n+.4),r),h=ground(x,z)
    if(h>b.y-.12&&n===1)return 0
    if(b.y-(n+1)*tread.rise<=h+.04)return n
  }
  return Infinity
}
export function furnishingClear(b,x,z,width=0,depth=width){
  if(b.kind!=='deck')return true
  if(max(abs(x-b.x)+width,abs(z-b.z)+depth)>1.1801)return false
  // The flight going up from here, and the well of the one that comes up.
  for(const s of [b.joinery?.loft,b.joinery?.well]){
    if(s?.kind!=='stairs')continue
    const [u,v]=frameCoords(b,x,z,s.r),[a,c]=(b.r+s.r)%2?[depth,width]:[width,depth]
    if(!(u-a>=.03||v+c<=-1.26||v-c>=.79))return false
  }
  return true
}
export function houseCollision(b,x,y,z,tall=1.72){
  const j=b.joinery,foot=y-b.y
  if(!j||foot< -4||foot>4.7*lift||abs(x-b.x)>9.5||abs(z-b.z)>9.5)return false
  const X=abs(x-b.x),Z=abs(z-b.z),near=X<1.95&&Z<1.95
  if(X<2.7&&Z<2.7||j.e00?.kind==='steps'||j.e01?.kind==='steps'||j.e02?.kind==='steps'||j.e03?.kind==='steps')for(let r=0;r<4;r++)for(let level=0;level<storeys;level++){
    const edge=j['e'+level+r]
    if(!edge)continue
    const h=foot-level*lift
    if(edge.kind==='steps'){
      const [u,v]=frameCoords(b,x,z,r),run=v-1.5,half=flank(b,r,u)
      if(run<=0||run>=edge.n*tread.run+.1||abs(u)>half+(half<1.5?.32:0))continue
      const top=-(floor(run/tread.run)+1)*tread.rise
      if(half<1.5&&abs(u)>half-.12&&foot<top+.95&&foot+tall>top-.4)return true
      if(foot<top-.55&&foot+tall>top-.3)return true
      continue
    }
    if(edge.kind==='hearth'){
      // The breast in the room, and the stack behind the wall up to its top.
      const [u,v]=frameCoords(b,x,z,r),back=b.fit?.g?.['e'+level+r]?-1:1,w=(v-1.5)*back
      if(h<lift-.005&&h>-tall&&abs(u)<1.18&&w<0&&w> -.68)return true
      if(abs(u)<1.02&&w>=0&&w<1.06&&b.fit?.s?.['e'+level+r]&&foot<b.fit.s['e'+level+r])return true
    }
    if(!near&&edge.kind!=='bay')continue
    if(h>=lift-.005||h<=-tall)continue
    const [u,v]=frameCoords(b,x,z,r)
    if(edge.kind==='bay'){
      const w=(v-1.5)*(b.fit?.g?.['e'+level+r]?-1:1)
      if(w>=0&&w<1&&abs(u)<1.38-max(0,w-.45)*.6&&h<2.6&&h+tall>.2)return true
    }
    if(edge.kind==='rail'||edge.kind==='ladder'){
      if(v<1.07||v>1.66||abs(u)>1.6)continue
      if(edge.kind==='ladder'){if(abs(u)>.47&&abs(u)<.92&&h<1.1)return true}
      else if(h<1.01)return true
      continue
    }
    if(v<1.2||v>1.8||abs(u)>1.6)continue
    if(abs(u)<.56&&h+tall<2.16){
      if(edge.kind==='arch'||edge.kind==='door'&&abs(u)<gap(1.47,swing(edge.open,edge.motion)))continue
    }
    return true
  }
  if(!near)return false
  const fit=b.fit
  if(fit?.p)for(const [l,k,style,,sa,sc] of fit.p){
    if(foot>=lift*(l+1)-.05||foot+tall<=lift*l)continue
    const slim=style==='post'||style==='porch'||style==='shaft',[cu,cv]=slim?postSpot(k,sa,sc):[1.5*CU[k],1.5*CV[k]],[u,v]=frameCoords(b,x,z),q=slim?.28:.33
    if(abs(u-cu)<q&&abs(v-cv)<q)return true
  }
  if(!fit&&(j.roof||j.loft&&foot<lift)&&foot<lift*max(1,roofLevel(j))&&min(X,Z)>1.08&&X<1.66&&Z<1.66)return true
  const roof=j.roof
  if(roof&&isLong(roof.kind)&&X<1.5&&Z<1.5){
    const h=foot-lift*roofLevel(j)
    if(h>-tall&&h<lift){const [u,v]=frameCoords(b,x,z,roof.r||0),c=headroom(roof,u,v);if(h+tall>c&&h<roofRise(roof,u,v)-.32)return true}
  }
  if(X<1.66&&Z<1.66)for(let i=0;i<3;i++){
    const loft=j[floors[i]];if(loft?.kind!=='stairs')continue
    const h=foot-lift*i;if(h< -tall||h>lift+1)continue
    const [u,v]=frameCoords(b,x,z,loft.r)
    // Newel and banister keep the flight separate from the landing.
    if(abs(u+.08)<.17&&v>-.85&&v<.76&&h<lift+.93)return true
    if(u<-.08&&v>=-1.24&&v<.76&&h<(floor((v+1.24)*5)+1)*.25-.54)return true
  }
  return false
}
// Whether somebody stands where this piece would go. Whoever is inside a wall, a post
// or a roof can always step out of it again, so those are in nobody's way. A door is
// not shut on anyone, and a stair does not come down through a head.
export function inTheWay(b,next,slot,u){
  const part=next.joinery?.[slot]
  if(part?.kind==='door'&&!part.open){
    const [x,z]=frameCoords(b,u.x,u.z,+slot[2])
    return abs(u.y-b.y-lift*Number(slot[1]))<1&&abs(x)<.76&&abs(z-1.5)<.37
  }
  return part?.kind==='stairs'&&houseCollision(next,u.x,u.y,u.z)&&!houseCollision(b,u.x,u.y,u.z)
}
// Where a free post stands in its corner, in the bay's own frame.
export function postSpot(k,sa=1,sc=1){
  // Corner k lies between side k and side k+1. The first shift is across side k.
  const along=[[0,1],[1,0],[0,-1],[-1,0]],a=along[k],c=along[(k+1)&3],p=1.5-.13*sa,q=1.5-.13*sc
  return [a[0]*p+c[0]*q,a[1]*p+c[1]*q]
}

export function doorDistance(b,slot,p){
  if(!edgeSlot(slot)||b.joinery?.[slot]?.kind!=='door')return Infinity
  const [u,v]=frameCoords(b,p.x,p.z,+slot[2])
  const dy=p.y-b.y-lift*Number(slot[1])
  return abs(dy)<1?hypot(u,v-1.5):Infinity
}
export function nearestDoor(builds,p,visible){
  let best=1.66,door
  for(const b of builds){
    if(!b.joinery||abs(p.x-b.x)>3.2||abs(p.z-b.z)>3.2)continue
    for(const key in b.joinery){
      const d=doorDistance(b,key,p)
      if(d<best&&(!visible||visible(p,b,key))){best=d;door={b,slot:key}}
    }
  }
  return door
}

// ---- Prices and rules ------------------------------------------------------
// Whether anything could hold up a piece on storey l of this side, or a roof
// whose foot lies n storeys up.
const held=(at,b,l,r)=>!l||!!b.joinery?.[floors[l-1]]||!!beside(at,b,r)?.joinery?.[floors[l-1]]||isWall(panelAt(at,b,l-1,r)?.kind)
const bears=(at,b,n)=>n<2||!!b.joinery?.[floors[n-1]]||!!b.joinery?.[floors[n-2]]||[0,1,2,3].some(r=>isWall(panelAt(at,b,n-1,r)?.kind))
export const storeysHeld=(builds,b,r)=>{const at=seek(builds);let n=1;while(n<storeys&&held(at,b,n,r))n++;return n}
// Pure quote shared with the preview. Only return canonical parts. The
// server derives costs, door state, support and reclamation from its save.
// ground: the height of whatever is under a point outside, for steps.
export function quote(builds,b,a,ground){
  const {slot,kind,r,mat}=a,at=seek(builds)
  const group=groupOf(slot),edge=group==='edge',level=levelOf(slot)
  if(!edge&&!['floor','loft','trim','roof'].includes(group)||typeof slot!=='string')return {error:'Select a socket'}
  const old=b.joinery?.[slot]
  let part
  if(kind==='toggle'){
    if(old?.kind!=='door')return {error:'Choose a door'}
    part={...old,open:!old.open};delete part.motion
  }else if(kind==='strip'){
    if(!old)return {error:'Nothing fitted here'}
  }else{
    if(!known(panels,kind)||panels[kind][1]!==group)return {error:'Choose a matching piece'}
    part={kind}
    if(kind==='ladder'){
      if(level)return {error:'Fit a ladder at ground level'}
      // Quantise lengths so ladders can share a small set of meshes.
      part.drop=ceil(max(1,...(b.posts||[b.block?b.baseDepth||4.5:4.5])))
    }else if(kind==='steps'){
      if(level)return {error:'Steps go down to the ground. Fit them at ground level.'}
      if(ground){
        const n=stepsDown(b,+slot[2],ground)
        if(!n)return {error:'The ground is level with this floor. No steps needed.'}
        if(n===Infinity)return {error:'Too high for steps here. Lay a lower floor to land on.'}
        part.n=n
      }else part.n=min(26,ceil(max(.5,...(b.posts||[b.baseDepth||.5]))/tread.rise))
    }else if(edge||slot==='roof'){
      if(!(edge?wallMats:roofMats).includes(mat))return {error:'Choose a material'}
      part.mat=mat
    }
    if(turned(kind)){
      if(!turn(r))return {error:'Choose a quarter turn'}
      part.r=r
    }
    if(slot==='roof'){
      const n=a.at??max(1,topFloor(b.joinery)+(isLong(kind)?0:1))
      if(!Number.isInteger(n)||n<(isLong(kind)?0:1)||n>storeys)return {error:'A roof can sit on up to '+storeys+' storeys'}
      part.at=n
      if(!bears(at,b,n)&&![0,1,2,3].some(r=>{const q=beside(at,b,r),o=q?.joinery;return q&&(bears(at,q,n)&&(!!o)||o?.roof&&abs(roofLevel(o)-n)<=1)}))return {error:'Nothing here can carry a roof that high'}
      if(topFloor(b.joinery)>n)return {error:'There is a floor above this height'}
      if(kind==='slope'||kind==='dormer'||kind==='corner')for(const s of kind==='corner'?[0,1]:[0]){
        const p=panelAt(at,b,n,(r+s)&3),q=beside(at,b,(r+s)&3)
        if(isWall(p?.kind)&&!housed(q,n))return {error:'A wall stands where the eaves would be'}
      }
    }
    if(slot==='trim'){
      if(!known(paints,a.paint))return {error:'Choose a paint'}
      part.paint=a.paint
    }
    if(old&&(old.at===undefined&&slot==='roof'?{...old,at:roofLevel(b.joinery)}:old)&&Object.keys(part).every(k=>part[k]===(k==='at'?roofLevel(b.joinery):old[k])))return {error:'Already fitted'}
  }
  if(edge&&part&&kind!=='toggle'){
    if(!held(at,b,level,+slot[2]))return {error:level===1?'Fit an upper floor, or a wall below it first':'Nothing below can carry it. Fit a floor or a wall below it first.'}
    const far=opposite(at,b,slot)
    if(far?.b.joinery?.[far.slot])return {error:'This edge belongs to the adjoining bay'}
    if(isWall(kind)){
      const q=beside(at,b,+slot[2]),low=o=>o?.joinery?.roof&&isLong(o.joinery.roof.kind)&&roofLevel(o.joinery)===level&&[-1.4,0,1.4].every(u=>{const [x,z]=worldPoint(b,u,1.5,+slot[2]);return roofOver(o,x,z)<lift*level+.2})
      if(low(b)&&!housed(q,level)||low(q)&&!housed(b,level))return {error:'The roof comes down to the floor here'}
    }
  }
  if(floorSlot(slot)&&part&&level&&!b.joinery?.[floors[level-1]]&&![0,1,2,3].some(r=>isWall(panelAt(at,b,level,r)?.kind)||beside(at,b,r)?.joinery?.[slot]))return {error:'Nothing below can carry it. Fit the floor or a wall below it first.'}
  if(floorSlot(slot)&&!part){
    const up=level+1
    if(b.joinery[floors[up]])return {error:'Remove the floor above it first'}
    for(let r=0;r<4;r++)if(b.joinery['e'+up+r]&&!isWall(panelAt(at,b,level,r)?.kind)&&!beside(at,b,r)?.joinery?.[slot])return {error:'Strip the upper walls first'}
  }
  if(edge&&!part&&isWall(old.kind)&&level<3){
    const above=panelAt(at,b,level+1,+slot[2]),q=beside(at,b,+slot[2])
    if(above&&!b.joinery?.[floors[level]]&&!q?.joinery?.[floors[level]])return {error:'It carries the piece above it. Remove that one first.'}
  }
  const joinery={...b.joinery}
  if(part)joinery[slot]=part
  else delete joinery[slot]
  // A new storey lifts the roof that lay there, and taking it out lets it down.
  if(floorSlot(slot)&&joinery.roof?.at!==undefined){
    const n=joinery.roof.at,want=level+(isLong(joinery.roof.kind)?1:2)
    if(part&&!old&&n<want){if(want>storeys)return {error:'The roof cannot go any higher'};joinery.roof={...joinery.roof,at:want}}
    else if(!part&&n===want&&n>1&&!bears(at,{...b,joinery},n))joinery.roof={...joinery.roof,at:max(1,n-1)}
  }
  // A door needs its full lintel, whichever of the roof and the door went on first.
  if(kind==='door'||joinery.roof!==b.joinery?.roof){
    const next={...b,joinery},index=(x,z)=>x===b.x&&z===b.z?next:at(x,z)
    const cut=q=>q?.joinery&&Object.keys(q.joinery).some(k=>q.joinery[k].kind==='door'&&fitOf(index,q)?.c?.[k])
    if(cut(next)||[0,1,2,3].some(r=>cut(beside(index,next,r))))return {error:'A door cannot fit under this roof slope'}
  }
  const cost={},credit={},delta={}
  const before=costOf(old),after=costOf(part)
  for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
    const n=(after[key]||0)-(before[key]||0)
    delta[key]=n
    if(n>0)cost[key]=n
    if(n<=-2)credit[key]=floor(-n/2)
  }
  return {joinery,cost,credit,delta,part,old}
}
