// Local metres from the landing rock. Lay out the yards after the house
// survey, so adding a workbench never changes a deed or a shopkeeper.
export function openHomes(plot,homes,sling=p=>p.x>0){
 for(const {item:p,block} of homes){
  const X=p.w/2,Z=p.d/2,door=1.9,wing=X-door/2,east=p.x>0
  block.solid=false
  const near=p.z>-50
  p.inside={door,ceiling:3.55,trade:east?(near?'spinner':'scribe'):(near?'fisher':'pilot'),desk:near?-1.8:1.8}
  const wall=(x,z,w,d)=>plot(p.x+x,p.z+z,w,d,true)
  wall(0,-Z+.1,p.w,.2)
  for(const f of [-1,1]){
   wall(f*(X-.1),0,.2,p.d)
   wall(f*(X-wing/2),Z-.1,wing,.2)
  }
  // Bed, washstand, hearth, dining table and cupboard in furnishHome.
  wall(-X+.96,-Z+1.3+(sling(p)?.54:0),1.36,2.04)
  wall(0,-Z+.5,1.4,.7)
  wall(X-1.07,-Z+1.07,1.65,1.65)
  wall(X-1.3,(Z-.42)*.2,1.12,1.65)
  wall(-X+1.1,(Z-.42)*.35,.9,1.43)
  wall(-3.88,-1.44,2.72,.24)
  wall(-2.61,-3.63,.19,2.53)
  wall(X-.82,3.28,1.18,1.82)
  wall(-X+.67,-.39,.86,1.45)
  wall(p.inside.desk,.28,1.96,.98)
  wall(p.inside.desk+.32,1.17,.48,.51)
 }
}
export function anchorYards(lots,plot,level,homes){
 openHomes(plot,homes)
 // Only the four staffed benches have a shift in the street plan.
 function yard(work,x,z,w,d,solids){
  const type=['weigh','sail','winch','chain'].includes(work)?'workyard':'yardFitting'
  lots.push({type,work,x,y:level(x,z),z,w,d,a:0,solids})
  for(const [u,v,width,depth] of solids)plot(x+u,z+v,width,depth,true)
 }
 // A covered market with two through lanes and a crossing between bays.
 const posts=[]
 for(const x of [-1.43,1.43])for(const z of [-7,-2,2,7])posts.push([x,z,.34,.34])
 yard('weigh',-8.84,-43.8,5.4,15.7,[...posts,[0,4.6,1.65,3.9],[0,-4.45,1.25,3.65]])
 yard('sail',8.84,-44.7,4.8,16,[[0,6,.48,.48],[0,-6,.48,.48],[.26,3,1.46,3.65],[0,-4,1.48,2.8]])
 for(const f of [-1,1]){
  yard('line',f*30.32,-29.65,3.8,1,[])
  yard('bridge',f*30.32,f<0?-41.4:-46.1,3.8,3,[])
  yard('line',f*30.32,-57.15,3.8,1,[])
  yard('gallery',f*37,-36.5,10,2,[[f*3.94,-.84,1.13,.71]])
  yard('lines',f*43.5,-49.3,13.6,2,[])
 }
 yard('winch',-11.65,-16.2,4.5,5,[[0,0,2.66,1.94]])
 yard('chain',12.1,-11.7,4.6,5,[[0,0,3.78,1.58]])
 yard('arms',-30.8,-92.8,6.3,2.6,[[0,0,5.3,1.56]])
 yard('targets',23,-94.83,9,2,[[0,0,6.64,1.53]])
 yard('arms',10,-90.1,5.8,2,[[0,0,5.3,1.56]])
}
