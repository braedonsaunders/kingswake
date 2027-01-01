const {max,min,hypot,abs}=Math
function rise(x,lo,hi){
 const t=max(0,min(1,(x-lo)/(hi-lo)))
 return t*t*(3-2*t)
}
// The first crossing runs from Still Water to the camp on Keith's Bay.
// Include the approaches, then return to the forecast over a kilometre.
export function firstCrossing(x,z){
 return .6+2*rise(max(abs(x+21000)-2200,abs(z+600)-1500),0,1000)
}
export function portsOf(land){
 return land.ports.map(p=>{
  const dx=p.x-p.landX,dz=p.z-p.landZ
  return {x:p.landX,z:p.landZ,dx,dz,inv:1/max(1,dx*dx+dz*dz)}
 })
}
// Look upwind. The other side of a spit keeps its breaking seas.
export function underBank(land,ports,x,z,wx,wz){
 let open=1
 for(const port of ports){
  const a=x-port.x,b=z-port.z
  if(abs(a)>240||abs(b)>240)continue
  const t=min(.6,max(0,(a*port.dx+b*port.dz)*port.inv))
  // Keep the slips quiet. Beyond them a head sea meets the end of
  // the pier and a beam sea meets only its weather side.
  const reach=Math.sqrt(port.inv),along=t/reach
  const head=-(port.dx*wx+port.dz*wz)*reach
  const side=(a*port.dz-b*port.dx)*(wz*port.dx-wx*port.dz)*port.inv
  const exposed=rise(along,36,62)*max(rise(head,.28,.93),rise(side,0,8))
  open=min(open,max(exposed,rise(hypot(a-t*port.dx,b-t*port.dz),22,57)))
 }
 const cover=land.country?.mix(x,z)
 if(cover)open*=1-.97*rise(cover[1]+cover[2]+cover[3]+cover[4],.17,.75)
 for(let d=6;d<92;d=d*1.47+2){
  if(land.fast(x-d*wx,z-d*wz)>.39){open*=rise(d,10,89);break}
 }
 return .088+.912*open
}
