import {Group} from 'three'

// A boiler forward, tucked down between the wheels. The driver looks over
// the firebox and works the front axle with a crossbar on a vertical post.
export function forgeWagon(shop,spec,far){
 const root=new Group(),{box,rod,pipe,finish}=shop(root)
 const iron=0x24252a,brass=0xe5b45d,rim=0xa15224,oak=0x694323,end=0x946039,umber=0x41261b,red=0x512520,steel=0x55575a
 const part=(name,x,y,z)=>{
  const g=new Group();g.name=name;g.position.set(x,y,z);root.add(g)
  return shop(g)
 }
 const {sin,cos,PI}=Math
 root.name='Forge'
 const bolt=(x,y,z,d=.021)=>rod(brass,[x,y,z],[x+Math.sign(x)*.025,y,z],d,d*.8,6)
 for(const s of [-1,1]){
  box(umber,s*.46,.57,0,.15,.19,3.37)
  box(iron,s*.46,.487,0,.16,.032,3.41)
  box(oak,s*.675,.72,0,.09,.16,3.27)
  for(const z of [-1.25,1.25]){
   box(iron,s*.52,.47,z,.18,.2,.22)
   for(let i=0;i<3;i++)box(steel,s*.575,.49+i*.031,z,.09,.024,.74-i*.14)
  }
  box(iron,s*.805,.51,.07,.23,.065,1.13)
  if(!far)for(let i=-3;i<=3;i++)box(rim,s*.812,.551,.07+i*.13,.21,.021,.055)
 }
 for(let i=0;i<9;i++)box(i%2?oak:end,(i-4)*.146,.692,0,.143,.078,3.25)
 for(const s of [-1,1]){
  rod(iron,[-.9,.404,s*1.25],[.9,.404,s*1.25],.073)
  box(oak,0,.61,s*1.622,1.49,.19,.15)
  box(iron,0,.64,s*1.693,1.54,.09,.048)
  for(const x of [-.6,-.29,.29,.6])rod(brass,[x,.64,s*1.705],[x,.64,s*1.734],.033,.027,6)
 }
 // Two leather benches, a high boarded tail and russet side rails.
 for(const z of [.28,1.14]){
  box(umber,0,.91,z,1.17,.37,.415)
  box(red,0,1.13,z,1.21,.122,.403)
  if(!far)for(const s of [-1,1])box(rim,0,1.161,z+s*.203,1.21,.013,.012)
  box(umber,0,1.26,z+.224,1.22,.46,.082,-.095)
  for(let i=-3;i<=3;i++)box(i%2?oak:0x71391e,i*.164,1.3,z+.275,.16,.345,.027,-.095)
  box(iron,0,1.478,z+.284,1.26,.048,.068)
  if(!far)for(const s of [-1,1]){
   box(iron,.48*s,1.28,z+.306,.066,.412,.038)
   for(const y of [1.145,1.397,1.478])rod(brass,[.48*s,y,z+.315],[.48*s,y,z+.34],.015)
   rod(rim,[0,1.405,z+.331],[s*.141,1.292,z+.331],.021)
   rod(rim,[0,1.18,z+.331],[s*.141,1.292,z+.331],.021)
  }
  for(const s of [-1,1]){
   for(let i=0;i<3;i++)box(i%2?0x78381c:oak,s*.63,.855+i*.14,z,.08,.134,.49)
   box(iron,s*.633,1.225,z,.09,.049,.535)
   for(const t of [-1,1]){
    box(iron,s*.68,1,z+t*.21,.042,.52,.066)
    if(!far)for(const y of [.817,1.035,1.19])bolt(s*.699,y,z+t*.21)
   }
  }
 }
 box(iron,0,.91,1.51,1.28,.36,.23)
 box(oak,0,1.1,1.51,1.31,.066,.26)
 for(const x of [-.51,0,.51])box(brass,x,.97,1.633,.052,.25,.028)
 // Riveted firebox, cast hoops and a copper steam return.
 const barrel=(c,z,d,r)=>rod(c,[0,1.035,z-d/2],[0,1.035,z+d/2],r,r,far?10:20)
 barrel(steel,-1.035,1.03,.391)
 for(const z of [-1.52,-1.28,-.81,-.55])barrel(iron,z,.082,.415)
 barrel(iron,-1.57,.06,.352);barrel(rim,-1.61,.04,.26)
 barrel(iron,-1.638,.03,.211)
 if(!far){
  for(let i=0;i<12;i++){
   const a=i*PI/6,x=.307*sin(a),y=1.035+.307*cos(a)
   rod(brass,[x,y,-1.6],[x,y,-1.634],.023,.018,6)
  }
  for(const s of [-1,1])for(const t of [-1,1])rod(brass,[0,1.035+.142*t,-1.663],[s*.11,1.035,-1.663],.018)
 }
 for(const s of [-1,1]){
  box(red,s*.466,.893,-1.05,.174,.34,1.09)
  box(iron,s*.47,1.077,-1.04,.201,.05,1.138)
  if(!far){
   for(let j=0;j<8;j++)bolt(s*.557,.985,-1.5+j*.13)
   pipe(rim,[[s*.16,1.32,-.69],[s*.42,1.32,-.69],[s*.5,1.17,-.82],[s*.5,1.17,-1.22],[s*.4,1.034,-1.27]],.036)
   for(const z of [-1.33,-.71])box(iron,s*.565,.902,z,.023,.366,.064)
  }
 }
 const stack=(c,y,h,r,t=r)=>rod(c,[.31,y,-1.183],[.31,y+h,-1.183],r,t,far?8:12)
 stack(iron,1.13,.46,.207,.134);stack(rim,1.53,.073,.165)
 stack(iron,1.6,.44,.119,.147);stack(brass,1.951,.043,.158)
 stack(iron,2,.114,.157,.211)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  box(iron,.31+.161*sin(a),2.145,-1.183+.161*cos(a),.082,.112,.084)
 }
 if(!far){
  // The gauge is canted up towards the driver's left hand.
  const dial=(c,z,r)=>rod(c,[-.267,1.388,z],[-.267,1.398,z+.033],r,r,18)
  dial(iron,-.704,.121);dial(brass,-.678,.11);dial(0xcab995,-.659,.093)
  for(let j=0;j<9;j++){
   const a=(j-4)*.56
   rod(umber,[-.267+.063*sin(a),1.394+.063*cos(a),-.617-.02*cos(a)],[-.267+.083*sin(a),1.394+.083*cos(a),-.617-.023*cos(a)],.004)
  }
  rod(red,[-.267,1.395,-.607],[-.307,1.444,-.622],.008,.003)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   rod(steel,[.31+.132*sin(a),1.614,-1.183+.132*cos(a)],[.31+.148*sin(a),1.972,-1.183+.148*cos(a)],.008)
  }
  for(const z of [-.81,-1.28])for(let i=-5;i<=5;i++){
   const a=i*.254
   rod(rim,[.41*sin(a),1.035+.41*cos(a),z],[.427*sin(a),1.035+.427*cos(a),z],.018,.013,6)
  }
 }
 if(!far)for(const [x,y,z] of spec.lamps){
  rod(0xb77b36,[x,y-.088,z],[x,y+.088,z],.065,.065,8)
  rod(iron,[x,.66,z],[x,y-.06,z],.035)
  rod(iron,[x,y+.13,z],[x,y+.16,z],.049,.024,8)
  for(const t of [-1,1])rod(brass,[x,y+t*.079,z],[x,y+t*.128,z],.115,.079,8)
  for(const s of [-1,1])box(brass,x+.076*s,y,z,.023,.197,.027)
 }
 finish()
 const tiller=part('helm',...spec.helm)
 tiller.rod(iron,[0,-.7,0],[0,.023,0],.043)
 tiller.rod(brass,[-.237,0,0],[.237,0,0],.027)
 for(const s of [-1,1])tiller.rod(umber,[s*.107,0,0],[s*.218,0,0],.035)
 tiller.finish()
 for(const [i,[x,y,z,s]] of spec.wheels.entries()){
  const w=part(['wheel_fl','wheel_fr','wheel_rl','wheel_rr'][i],x,y,z)
  const hub=(c,r,d,h=0)=>w.rod(c,[h-d/2,0,0],[h+d/2,0,0],r,r,far?8:12)
  hub(iron,.102,.19);hub(brass,.069,.042,s*.106)
  const n=far?12:24
  for(let j=0;j<n;j++){
   const a=2*PI*j/n,b=2*PI*(j+1)/n
   if(!(j%2))w.rod(j%2?oak:end,[0,.08*sin(a),.08*cos(a)],[0,.37*sin(a),.37*cos(a)],.028,.019,5)
   for(const t of far?[0]:[-.03,.03]){
    const r=.372
    w.rod(iron,[t,r*sin(a),r*cos(a)],[t,r*sin(b),r*cos(b)],.036,.036,6)
   }
   if(!far)w.rod(oak,[0,.336*sin(a),.336*cos(a)],[0,.336*sin(b),.336*cos(b)],.033,.033,6)
  }
  w.finish()
 }
 return root
}
