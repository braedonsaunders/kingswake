// Reach from a prop or custom model's real horizontal size, and E-prompt selection
// between doors, people and finds when more than one is in reach.
const {hypot,abs,min,max,sin,cos,atan2}=Math

// Measured horizontal half-extents (metres from origin to outer geometry) of
// the 39 standard settlement props in src/settle/props.js.
export const PROP_EXTENT={
 barrels:1.27,beehives:1.07,bench:.95,canoe:2.65,cart:2.63,crates:1.08,
 easel:.78,fence:1.2,fire:1.24,fishrack:1.61,flag:1.55,footbridge:1.8,
 garden:2.38,grindstone:.67,hides:1.14,hitch:1.5,jetty:2.2,kettle:.98,
 lantern:.67,nets:1.61,piano:.87,pump:.79,raft:2.19,rowboat:2.35,
 sawhorse:1.25,scarecrow:1.01,sign:1.68,sledge:1.78,still:.92,stones:1.59,
 stump:.7,swing:1.45,table:1.47,telescope:.8,trap:1.09,trough:1.12,
 washing:2.15,well:1.51,woodpile:1.39
}

// Comfortable arm's length on foot, plus clearance from a horse's front/verge
// (horse front 1.0 m + verge 0.8 m) and from a skiff's oarsman seat behind the
// bow (bow-to-seat 2.8 m + shallow draft margin 1.7 m).
export const FOOT_ARM=2
export const SADDLE_REACH=1.8
export const SKIFF_REACH=4.5


export function propExtent(pr){
 if(!pr)return 1
 // A piece made for one place says how far it reaches.
 if(pr.extent)return pr.extent
 if((pr.type==='jetty'||pr.type==='footbridge')&&Array.isArray(pr.to)){
  return min(5.5,hypot(pr.to[0]-pr.x,pr.to[1]-pr.z)/2+(pr.w||2)/2)
 }
 return (PROP_EXTENT[pr.type]||1)*(pr.scale||1)
}

function siteBodies(site,buildingSpec){
 const out=[],p=site?.settle
 if(!p)return out
 for(const pr of p.props||[]){
  if(pr.type==='fence'&&!pr.custom)continue
  if((pr.type==='jetty'||pr.type==='footbridge')&&Array.isArray(pr.to)&&!pr.custom){
   out.push({x:(pr.x+pr.to[0])/2,z:(pr.z+pr.to[1])/2,r:propExtent(pr)})
  }else{
   out.push({x:pr.x,z:pr.z,r:propExtent(pr)})
  }
 }
 if(buildingSpec){
  for(const b of p.buildings||[]){
   const sp=buildingSpec(b)
   if(sp)out.push({x:b.x,z:b.z,r:min(6,hypot(sp.w,sp.d)/2)})
  }
 }
 if(p.wildlife)out.push({x:p.wildlife.x||0,z:p.wildlife.z||0,r:min(5.5,(p.wildlife.reach||8)*.5)})
 return out
}

// Compute foot reach for a mark from the real physical size of the model(s) it
// sits on or beside. Never shrinks an explicit larger reach, and keeps door and
// person marks at their own authored reach.
function computeMarkReach(site,mark,bodies){
 const base=mark.reach||2.4
 if(mark.talk||mark.force)return base
 const isStop=site?.settle?.size==='stop'
 const maxAssoc=isStop?2.8:1.6,cap=isStop?7:5
 let reach=base
 for(const o of bodies){
  const d=hypot(mark.x-o.x,mark.z-o.z)
  if(d<=o.r+maxAssoc)reach=max(reach,min(cap,FOOT_ARM+o.r+d))
 }
 return Math.round(reach*100)/100
}

export function applySiteReach(site,buildingSpec){
 if(!site?.settle||!site.marks?.length)return
 const bodies=siteBodies(site,buildingSpec)
 if(!bodies.length)return
 for(const m of site.marks){
  if(m.talk||m.force)continue
  m.reach=computeMarkReach(site,m,bodies)
 }
}

// Runtime reach (horizontal radius and vertical allowance) for foot, saddle or skiff.
export function markReach(q,site,mark,radius){
 let r=radius??mark.reach??2.4
 // A long bow can bring a floating find within reach. It cannot hold a
 // walking speaker on the pier, or put them ahead of the landing prompt.
 if(q?.row&&mark.personId&&site?.settle&&!site.settle.floating)return {r,dy:2.6}
 if(q?.row)return {r:r+SKIFF_REACH,dy:4.2}
 if(q?.ride)return {r:r+SADDLE_REACH,dy:3.6}
 return {r,dy:2.6}
}

// Doors and ladders are not for somebody in a saddle or a skiff.
export const canOfferInMode=(q,mark)=>!((q?.ride||q?.row)&&(mark?.force||mark?.go))

const wrapAngle=a=>atan2(sin(a),cos(a))
export const lookTurn=(from,to,yaw)=>abs(wrapAngle(atan2(to.x-from.x,from.z-to.z)-yaw))

// Pick which in-reach site mark gets E:
// - Doors and people at hand keep priority.
// - Of two things, the one you look at wins, and what is still unfound.
export function pickSiteMark(q,candidates){
 if(!candidates?.length)return null
 const maxTurn=q?.ride?1.55:q?.row?1.35:.8
 const closeR=q?.ride||q?.row?1.2:1
 const visible=candidates.filter(c=>c.d<=closeR||c.turn<=maxTurn)
 if(!visible.length)return null
 const pickBest=(list,preferUnfound=false)=>{
  let best=null,bestScore=Infinity
  for(const c of list){
   const score=c.turn+c.d*.08+(preferUnfound&&c.found?.5:0)
   if(score<bestScore){bestScore=score;best=c}
  }
  return best
 }
 const bestDoor=pickBest(visible.filter(c=>c.mark.force))
 const bestPerson=pickBest(visible.filter(c=>c.mark.talk))
 const bestFind=pickBest(visible.filter(c=>!c.mark.force&&!c.mark.talk),true)
 let win=bestFind
 if(bestPerson&&(!win||bestPerson.turn-win.turn<=.3))win=bestPerson
 if(bestDoor&&(!win||bestDoor.turn-win.turn<=.45))win=bestDoor
 return win
}
