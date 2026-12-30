// The same climb works from either end of a shaft. Find the first
// landing beside it with room for both feet and a head. Measure from
// rock again after the next stroke so a ladder can be lengthened.
const directions=[[0,-1],[1,0],[0,1],[-1,0]]
export function shaftLadder(chart,q){
 const [dx,dz]=directions[Math.round(q.yaw*2/Math.PI)&3]
 const wall=chart.ray({x:q.x,y:q.y+1,z:q.z},{x:dx,y:0,z:dz},2.8)
 if(!wall)return
 const x=wall.x-.46*dx,z=wall.z-.46*dz
 const y0=chart.floor(x,q.y,z)
 if(Math.abs(q.y-y0)>.68)return
 const top={x:wall.x+dx*.7,z:wall.z+dz*.7}
 const rim=chart.source.height(top.x,top.z)
 for(let y=y0+1;y<rim+3;y+=.25){
  if(chart.solid(x,y,z))return
  if(chart.solid(top.x,y,top.z))continue
  const y1=chart.floor(top.x,y,top.z)
  if(y1<y0+.95||y1>y+.1||y-y1>.5)continue
  if(chart.solid(top.x,y1+1,top.z)||chart.solid(top.x,y1+1.9,top.z))continue
  if(chart.solid(x,y1+1.9,z)||chart.solid(wall.x,y1+1,z))continue
  return {x,z,y0,y1,top,yaw:Math.atan2(dx,-dz)}
 }
}

export function fitShaft(chart,v,q,owner,pay){
 const ladder=shaftLadder(chart,q)
 if(!ladder)return 'Face a shaft wall with a landing above'
 const list=v.shafts??=[]
 const other=list.find(l=>Math.hypot(l.x-ladder.x,l.z-ladder.z)<.35&&l.y1>=ladder.y0-.3&&l.y0<=ladder.y1+.3)
 if(other&&other.y0<=ladder.y0+.05&&other.y1>=ladder.y1-.05)return 'The ladder already reaches here'
 const next=other?{...other,y0:Math.min(other.y0,ladder.y0),...ladder.y1>other.y1?{y1:ladder.y1,top:ladder.top}:{}}:ladder
 const wood=Math.ceil((next.y1-next.y0-(other?other.y1-other.y0:0))/5)
 if(!pay({wood}))return 'The ladder needs '+wood+' timber'
 if(other)Object.assign(other,next)
 else list.push({...next,owner,id:'shaft:'+list.length})
 return 'Ladder fitted · '+Math.round(next.y1-next.y0)+' m'
}
