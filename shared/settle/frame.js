// One survey for the carpenter and the walker. A fire eats the infill
// between uprights first. A short stump can still be stepped over.
const {PI,cos,sin,min,max,ceil}=Math
const noise=i=>.5+.5*sin(i*73.781+9)
export function frame(b,sp,seed){
 const {w,d,h,door,openFront}=sp,r=min(1,max(0,b.ruin||0))
 const parts=[]
 if(b.type==='hull'){
  for(const f of [-1,1])for(const z of [-3,-.3,2.4,4.6])
   parts.push({post:true,x:f*(w/2-.26),z,a:0,w:.24,d:.24,h:h+.18})
  parts.push({stern:true,x:0,z:-d/2+.12,a:0,w:.54,d:.46,h:h+sp.ridge+.49})
  return parts
 }
 for(let k=0;k<4;k++){
  const a=k*PI/2,c=cos(a),s=sin(a),z=(k%2?w:d)/2,L=(k%2?d:w)/2
  const gap=!k?(openFront?w-.5:door)/2:k===2&&b.type==='boathouse'?L-.4:0
  const add=(u,width,high,post=false)=>{
   if(high<.04)return
   parts.push({x:c*u+s*z,z:c*z-s*u,a,w:width,d:post?.31:.26,h:high,post,side:k})
  }
  for(const [left,right] of gap?[[-L,-gap],[gap,L]]:[[-L,L]]){
   const n=ceil((right-left)/2.45),step=(right-left)/n
   for(let j=0;j<=n;j++){
    const x=left+step*j,i=seed+k*27+x*4
    if(j<n)add(x+step/2,step,h*min(1,1-(r-.23-noise(i)*.17)*4.2))
    if(x>=L-.001)continue
    const keep=noise(i+11),last=j===0&&left===-L&&k!==1
    const height=h*min(1,1-(r-.32-keep*.31)*2.8)
    add(x+(gap&&Math.abs(x)===gap?Math.sign(x)*.12:0),.24,max(last?.36+keep*.92:0,height),true)
   }
  }
 }
 if(b.soup||!(b.type==='smithy'&&r>.8)&&!sp.canvas&&!openFront&&['house','cabin','inn','cookhouse','smithy','store'].includes(b.type)){
  parts.push({stack:true,x:b.soup?0:w*.26,z:-d/2+.48,w:.84,d:.85,a:0,h:(h+sp.ridge*.84+.85)*(1-r*(.23+.49*noise(seed)))})
 }
 if(b.id==='longhouse'&&r<.8)for(const f of [-1,1])for(const s of [-1,1])
  parts.push({x:s*w*.44,z:f*d*.41,w:.4,d:.4,a:0,h,post:true})
 if(b.type==='smithy')parts.push({anvil:true,x:.3,z:-d/2+1.64,a:0,w:.84,d:.46,h:.93})
 return parts
}
