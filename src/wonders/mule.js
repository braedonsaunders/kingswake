// Daisy shares the gait and joint names of a carriage horse, but has her
// own cut at each distance. Leave the shared skin alone.
const cuts=new WeakMap()
const ramp=x=>Math.min(1,Math.max(0,x))
function cut(source){
 const g=source.clone(),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  // A broad jaw, longer straight nose, and two tall ears with their
  // tips turned out. Keep the original inner and outer ear surfaces.
  const face=ramp((-z-.7)*4),nose=ramp((-z-.95)*4)
  const ear=ramp((y-2.17)*9)*ramp((Math.abs(x)-.033)*21)
  x*=1+.19*face+.07*nose
  x+=Math.sign(x)*ear*.047
  y+=ear*.217-nose*.067
  z+=ear*.09-nose*.085
  // Short hair on the dock. The brush begins below the hocks.
  if(z>1&&Math.abs(x)<.15){
   const tail=ramp((z-1)*10)*ramp((1.5-y)*6),brush=ramp((.76-y)*5)
   x*=1-tail*(.66-.53*brush)
   z+=(1.145-z)*tail*(.61-.52*brush)
   y+=.09*tail
  }
  p.setXYZ(i,x,y,z)
 }
 return g
}
export function muleShape(b){
 const original=b.mesh.geometry
 if(!original.attributes.skinIndex)return
 if(!cuts.has(original))cuts.set(original,cut(original))
 b.mesh.geometry=cuts.get(original)
}
