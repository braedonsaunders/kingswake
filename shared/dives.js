// Soundings in metres. The relics belong to the original lake bed. A fill
// can bury one and a cut can undermine it, without altering the earthworks.
export const bayFinds=[
 {id:'ferry',x:4.5,z:9.2,bed:-2.87,yaw:-.52,kind:'coffer',label:'Open the ferryman’s chest',find:'the last ferry toll',gold:3},
 {id:'moon',x:-8.3,z:8.3,bed:-5.03,yaw:.62,kind:'shell',label:'Gather the moon pearl',find:'a moon pearl',gold:2},
 {id:'vespers',x:8,z:-15,bed:-6.16,yaw:-2.55,kind:'chapel',label:'Lift the bell seal',find:'the seal of the drowned chapel',gold:5}
]
// Set to either side of the main piers, beyond the moored boats.
export const portFinds=[
 {id:'west',x:-21167.8,z:374.7,bed:-4.7,yaw:0,kind:'coffer',label:'Open the pilot’s chest',find:'the West Reach pilot’s purse',gold:3},
 {id:'oak',x:-26899.8,z:939.7,bed:-3.7,yaw:.98,kind:'shell',label:'Gather the amber pearl',find:'an Oakmere amber pearl',gold:2},
 {id:'saint',x:-7937.4,z:-12349.4,bed:-4.5,yaw:-2.85,kind:'chapel',label:'Lift the pilgrim seal',find:'Saint Orra’s pilgrim seal',gold:4},
 {id:'drift',x:-5591.8,z:1027.7,bed:-4.4,yaw:1.1,kind:'coffer',label:'Open the shipwright’s chest',find:'the shipwrights’ lost dues',gold:3},
 {id:'crown',x:33075.6,z:-8295.9,bed:-8.3,yaw:-1.44,kind:'coffer',label:'Open the royal strongbox',find:'the king’s last tribute',gold:6},
 {id:'bell',x:39128.5,z:3376.8,bed:-5.1,yaw:-1.34,kind:'chapel',label:'Lift the chandler’s seal',find:'the Bellsound chandler’s seal',gold:4}
]

export function diveBed(t,site){
 const {x,z,bed}=site,y=t.height(x,z)
 return Math.abs(y-bed)<.3&&t.water(x,z)?y:null
}

export function diveFind(w,p,t){
 const q=p.travel||p
 if(p.hp<=0||p.atYard||(!p.travel&&p.ship?.active)||q.boat||!q.swim||
    !(q.depth>.44&&q.depth<=10)||!Number.isFinite(q.x+q.y+q.z)||
    Math.abs(q.y+.59+q.depth)>.2)return null
 for(const site of p.travel?portFinds:bayFinds){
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
