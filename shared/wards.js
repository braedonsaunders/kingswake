// Local metres on the existing stone shelves. These choices are permanent.
// Wide, low headlands trade along the shore. On steep sites the way up
// passes round the downhill bastion and opens into a market on one side.
// The signed distances are measured from the centre of the landing.
const plans={
 west:['avenue'],crown:['avenue'],rook:['avenue'],
 cairn:['bend',-5.6],kiln:['bend',-5],lamp:['bend',6.3],bell:['bend',4.6],white:['bend',-7],
 oak:['green',2],veil:['green',-1.6],pine:['green',0],tarn:['green',-2.8],
 powder:['bend',5],drift:['bend',5],ash:['strand',-2],salt:['strand',4],
 thorn:['close',-1],elm:['close',1],saint:['close',-1]
}
export function ward(id,street,back,r,side){
 const [kind,shift=0]=plans[id]||plans.west
 if(kind==='avenue')return null
 const z=(street+back)/2,L=street-back,f=Math.sign(shift)||side
 const bend=kind==='bend',strand=kind==='strand',green=kind==='green',close=kind==='close'
 const centre=bend||green?shift:0
 const radius=green?Math.min(5.8,L*.213):0
 const well=green?[centre,z]:strand?[f*(4.8+Math.abs(shift)*.68),street-6.6]:close?[f*5.65,z-2.3]:[centre-f*3.9,z-1.6]
 const view=green?[centre+4.3,street-2,centre-2,z-4]:bend?[f*5,street-1.4,centre-f*2,z-5]:
  strand?[-f*5.6,back+9,f*3,3]:[f*2.1,z+5,-f*4,back-2]
 // One entrance per ward, including the sight line from the street. The
 // waterfront leaves the quay open and gates the way to the upper terrace.
 const gate=id==='powder'?[centre,street-1.9]:strand?[0,back+2.1]:close?[0,street-1.8]:null
 const approach=id==='pine'?[[0,-4],[1.93,-9],[2.76,-14],[1.93,-19],[0,street-4]]:bend?[[0,-4.4],[f*5.6,-8.2],[f*6.6,-17],[centre,street-4]]:
  [[0,-4],[0,street-4]]
 const fork=green?centre+3.55:bend?centre:strand?-f*1.25:0
 const through=[...approach,[fork,z+3],[fork,z-3],...(bend?[[centre,back+3.4]]:[]),[0,back+(bend?2.4:3.8)],[0,back-1]]
 const hub=green?[centre-3.55,z]:[fork,z]
 const lane=green?3.65:strand?1.15:1.8
 const walk=sign=>green?[[centre+sign*3.7,street-4],[centre+sign*lane,z],[centre+sign*3.5,back+4]]:
  [[centre+sign*lane,street-4],[centre+sign*lane,z+2],[centre+sign*lane,z-2],[strand?sign:centre+sign*lane,back+(strand?4:6)]]
 // Street façades are placed by their doors so that the fronts of the
 // stalls can follow the very same turn.
 function row(s,i,n){
  const step=(L-2)/n,t=(i+.5)/n
  let x,y=street-1-step*(i+.5),a=-s*Math.PI/2,w=step-1.4,d=8
  if(strand){
   // A fish market under one long row of eaves and two projecting ends.
   const span=r-6.3,pitch=span/n
   x=s*(6.1+(n-i-.5)*pitch);y=back+4.6
   w=pitch-1.14;d=7.3;a=0
   if(!i){y+=2;d+=2.2}
   // A cart road turns through both ends of Crown Shore's market.
   // Keep the outer counters on the seaward side, facing the turn.
   if(id==='salt'&&i<2){x=s*(i?19.8:29.9);y=i?-27.5:-28.7;a=Math.PI}
  }else if(green){
   // Faceted ring. End gables face across the corners of the green.
   const tilt=(.5-t)*.94
   x=centre+s*(radius+8.6-Math.abs(tilt)*4)
   w=step-3.3;d=6.6
   // The two sides turn in opposite directions.
   a=-s*Math.PI/2-s*tilt
  }else if(bend){
   // Half a bay out of step, with room behind the gate to turn.
   if(id==='powder'){
    const edge=centre+s*(8.35+(i%2?1.25:0))+(t-.5)*3
    return {x:edge+s*4.1,z:street-7.2-i*7.65-(s>0?3.25:0),w:6.55,d:8.2,a}
   }
   const front=centre+s*(8.2+(i%2?1.6:0))+(t-.5)*shift*.78
   d=Math.min(9.4,r-.8-s*front)
   x=front+s*d/2
   if(s===-f&&i===0){x+=f*.51;w-=1.1}
   if(s===-f&&i===n-1)x=s*Math.max(Math.abs(x),d/2+5.62)
  }else{
   // A church close or a drill yard. One side returns across the head.
   const cross=s===f&&i===n-1
   if(cross){a=0;x=s*10.65;y=back+4.1;w=10;d=6.8}
   else{
    d=7;x=s*(s===f?13.8:11.7)
    if(s===f){w-=1.55;y+=i*.38}
   }
  }
  return {x,z:y,w,d,a}
 }
 function stall(s,i,n){
  // Leave the lamplighter space to turn behind the crosswise stall
  // between Narrow Port's well and the last house.
  const h=row(s,i,n),distance=h.d*.5+(id==='elm'&&h.a===0?2.6:2.5)
  if(id==='salt'&&i<2)return {x:h.x+s*(i?1.35:0),z:i?-34.1:-37.2,a:h.a}
  // Keep the last stall clear of the foot of the great stair.
  if(id==='powder'&&s<0&&i===n-1)h.z+=1.25
  return {x:h.x+Math.sin(h.a)*distance,z:h.z+Math.cos(h.a)*distance,a:h.a}
 }
 // Keep a barrow width past the charter board, the crane and the
 // inn. The other aisle leads from the gate to the oak seller.
 const aisles=id==='powder'?[
  [[-46.4,7.5],[-30,7.2],[-27,4.8],[-16,4.8],[-13,5.8],[-11.25,5.25],[-10.5,4],[-6,4],[0,5.5],[23,5.8],[27,3.75],[42,3.75]],
  [[5,-25],[5,-29],[2.9,-31.4]]
 ]:[]
 const pennants=id==='salt'?[-25.4,-30.5,-42.5]:null
 return {kind,pennants,centre,z,f,shift,bend,strand,green,close,radius,well,view,gate,through,hub,walk,row,stall,aisles}
}

// On a bent stair the straight bearing to the hall goes through the tower.
// Follow the guards' turn until the landing is in sight. The chart keeps
// the actual destination, even when the next few metres lead sideways.
export function stairTurn(town,q,target){
 if(!town?.square?.bend||!target)return
 const a=town.local(q.x,q.z)
 if(a.z>15||a.z< -31||Math.abs(a.x)>12)return
 const b=town.local(target.x,target.z),road=town.square.through
 if(Math.abs(b.x)>45||Math.abs(b.z)>110)return
 const up=b.z<=-22&&a.z> -21,down=b.z>=0&&a.z< -6
 if(!up&&!down)return
 for(let i=up?1:2;up?i<=3:i>=0;i+=up?1:-1){
  const [x,z]=road[i]
  if((up?a.z-z:z-a.z)>-3&&Math.hypot(a.x-x,a.z-z)>3.3)return town.world(x,z)
 }
}
