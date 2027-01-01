// One survey for the carpenter and the walker. A fire eats the infill
// between uprights first. A short stump can still be stepped over.
const {PI,cos,sin,min,max,ceil}=Math
const noise=i=>.5+.5*sin(i*73.781+9)
// Where the stove or hearth flue rises in an open building so exterior chimney
// and interior stovepipe/chimney breast always align cleanly.
function hearthPos(b,sp,seed=1){
 const {w,d}=sp,X=w/2-.42,Z=d/2-.42,v=(b.style??(seed%3))%3
 if(b.soup)return {x:0,z:-d/2+.48}
 switch(b.type){
  case 'chapel':return {x:(seed%2?1:-1)*min(X-.68,w/2-1.12),z:Z-.65,kind:'pipe'}
  case 'store':return {x:X-.6,z:Z*.4,kind:'pipe'}
  case 'inn':return {x:X*.5,z:-Z+.32,kind:v===1?'stone':'brick'}
  case 'school':return {x:X-.6,z:Z-.55,kind:'pipe'}
  case 'smithy':return {x:-X+.9,z:-Z+.55,kind:v===2?'brick':'stone'}
  case 'bunkhouse':return {x:0,z:-Z+1.0,kind:'pipe'}
  case 'cookhouse':return {x:.6,z:-Z+.5,kind:v===0?'brick':'pipe'}
  case 'depot':case 'station':return {x:-X+.7,z:Z-.48,kind:v===0&&b.type==='station'?'brick':'pipe'}
  case 'sugarshack':return {x:0,z:-Z+.7,kind:'pipe'}
  case 'cabin':case 'house':case 'hut':return {x:X-.65,z:-Z+.65,kind:b.type==='house'?(v===1?'brick':'stone'):(v===0&&b.type==='cabin'?'stone':'pipe')}
  default:return null
 }
}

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
 if(b.custom==='scollard-mail-smithy'){
  parts.push({stack:true,x:2.15,z:-1.25,w:1.95,d:1.65,a:0,h:9.5},
   {anvil:true,x:-1.05,z:.35,a:0,w:.84,d:.46,h:.93})
  return parts
 }
 if(b.custom==='casimir-cook-shanty'){
  parts.push({stack:true,x:-2.35,z:-.55,w:1.45,d:.86,a:0,h:.9})
  return parts
 }
 const hearth=hearthPos(b,sp,seed)
 if(hearth&&!(b.type==='smithy'&&r>.8)&&!sp.canvas&&!openFront){
  const {x,z}=hearth
  parts.push({stack:true,x,z,w:.84,d:.85,a:0,h:(h+sp.ridge*.84+.85)*(1-r*(.23+.49*noise(seed)))})
 }
 if(b.id==='longhouse'&&r<.8)for(const f of [-1,1])for(const s of [-1,1])
  parts.push({x:s*w*.44,z:f*d*.41,w:.4,d:.4,a:0,h,post:true})
 if(b.type==='smithy')parts.push({anvil:true,x:.3,z:-d/2+1.64,a:0,w:.84,d:.46,h:.93})
 return parts
}
