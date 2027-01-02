// Soundings in metres. The relics belong to the original lake bed. A fill
// can bury one and a cut can undermine it, without altering the earthworks.
// Set to either side of the main piers, beyond the moored boats.
export const portFinds=[
 {id:'west',x:-34538.5,z:4716.78,bed:-3.79,yaw:0,kind:'coffer',label:'Open the pilot’s chest',find:'the Still Water pilot’s purse',gold:3},
 {id:'oak',x:-28061.93,z:2823.82,bed:-3.82,yaw:.98,kind:'shell',label:'Gather the amber pearl',find:'an Sylhaven amber pearl',gold:2},
 {id:'saint',x:-6564.24,z:-12522.74,bed:-4.02,yaw:-2.85,kind:'chapel',label:'Lift the pilgrim seal',find:'Sturgeon’s Gate’s pilgrim seal',gold:4},
 {id:'drift',x:-34124.55,z:-3074.83,bed:-3.79,yaw:2.6,kind:'coffer',label:'Open the shipwright’s chest',find:'the shipwrights’ lost dues',gold:3},
 {id:'crown',x:33071.1,z:-8436.6,bed:-5.3,yaw:-1.44,kind:'coffer',label:'Open the iron strongbox',find:'the harbour dues',gold:6},
 {id:'bell',x:-30777.65,z:2711.12,bed:-3.81,yaw:.4,kind:'chapel',label:'Lift the chandler’s seal',find:'the Lothalen chandler’s seal',gold:4},
 {id:'veil',x:-28707.42,z:556.46,bed:-4.24,yaw:2.67,kind:'chapel',label:'Lift the reed seal',find:'the seal of the marsh shrine',gold:6},
 {id:'white',x:25077.92,z:-3186.41,bed:-4.50,yaw:-1.64,kind:'coffer',label:'Open the bell ship’s chest',find:'the bell ship’s silver',gold:8}
]

export function diveBed(t,site){
 const {x,z,bed}=site,y=t.height(x,z)
 return Math.abs(y-bed)<.3&&t.water(x,z)?y:null
}

export function diveFind(w,p,t){
 const q=p.travel
 if(p.hp<=0||!q?.swim||
    !(q.depth>.44&&q.depth<=10)||!Number.isFinite(q.x+q.y+q.z)||
    Math.abs(q.y+.59+q.depth)>.2)return null
 for(const site of portFinds){
  const dx=site.x-q.x,dz=site.z-q.z,r2=dx*dx+dz*dz
  if(r2>4||w.salvage?.[site.id])continue
  const bed=diveBed(t,site)
  if(bed===null||!t.water(q.x,q.z))return null
  const y=.42-q.depth,dy=bed+.55-y
  const reach=Math.sqrt(r2+dy*dy)
  if(reach>2||t.ray({x:q.x,y,z:q.z},{x:dx,y:dy,z:dz},reach))return null
  return {id:site.id,label:site.label}
 }
 return null
}
