// The crowns all sit on one oval block. Shape the same mesh on every shelf,
// from a field worker on the far bank to the mirror and the hatter's bench.
const cuts={straw:[1.06,1.44],kettle:[.78,.9],fur:[.83,.96]}
const A=.092,B=.11
export const hatCut=name=>name.startsWith('hat_')&&cuts[name.slice(4)]||null
export function trimHat(p,i,cut,n){
 const [brim,tall]=cut,x=p[i],z=p[i+2],y=p[i+1],e=Math.hypot(x/A,z/B)
 if(cut===cuts.straw){
  // The outer coils settle lower at the nape. Lift one side where the
  // wearer takes it off, and draw the last rows of plait into a soft point.
  const q=Math.max(0,e-1),a=Math.atan2(x,z),h=Math.max(0,y-.018)/.072
  const k=(e>1?(1+q*brim)/e:1)*(1-h*h*.29)
  const drop=.024+.016*Math.cos(a)+.012*Math.sin(a*2+.55)-.006*Math.sin(3*a)
  p[i]=x*k+.011*h*h
  p[i+1]=y-q*drop+.046*h*h+.023*Math.max(0,1-e)*h
  p[i+2]=z*k+.013*h*h
  if(n){
   const j=i/3*4,dx=n[j],dy=n[j+1],dz=n[j+2]
   const slope=q>0?drop*10:.27*h
   const X=dx+dy*slope*Math.sin(a),Y=dy+.6*h*(dx*x/A+dz*z/B),Z=dz+dy*slope*Math.cos(a)
   const scale=127/(Math.hypot(X,Y,Z)||1)
   n[j]=X*scale;n[j+1]=Y*scale;n[j+2]=Z*scale
  }
  return
 }
 if(e>1){const k=(1+(e-1)*brim)/e;p[i]*=k;p[i+2]*=k}
 p[i+1]*=p[i+1]>0?tall:brim
}
