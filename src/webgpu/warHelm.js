// The hat block puts the eyes 4 cm below zero. Keep the opening clear
// down to the chin, including on the small block and in the distant cut.
import {sides,leather,bone,bronze,scales} from './armourCuts.js'
import {finish} from './armourSmith.js'
const {PI,sin,cos}=Math
const reed=finish(0x958252,.05,.69),root=finish(0x705439,.04,.8)

export function warHelm(b,{pattern:t,steel,edge,hollow,cloth}){
 const early=t<=2,elf=t===12,dwarf=t===13,orc=t===10,relic=t===15,gral=t===9
 const crest=elf?20:t===3?17:early?10:13
 const n=dwarf?8:orc||t===14?12:b.far?12:32
 const x=early?10.8:11.6,z=13.4
 const trim=early?leather:t===11||relic?bronze:edge
 const bend=a=>-1.7+2.4*cos(a)-1.7*Math.max(0,cos(a))**26
 // A swept nape on sallets, a straight-sided drum at Stone Keel.
 const sweep=[4,8,11].includes(t)?5:0
 b.shell(steel,[[-1,x,z],[4,x,z],[8,x-.9,z-1,1],[crest-2,dwarf?10:6,dwarf?12:8,1],[crest,.3,.4,1]],{n,warp:(a,y)=>[y<=4?bend(a)*(4-y)/5:0,0]})
 b.oval(trim,-1,x,z,0,.56,-PI,PI,bend)
 if(!early){
  const lo=dwarf?.58:orc?.65:.74,hi=2*PI-lo
  b.shell(steel,[[-14,x+.8,z+1+sweep*.5,sweep*.5],[-11,x,z,1],[-5,x,z],[3,x-.3,z-.5]],{lo,hi,n})
  b.oval(trim,-14,x+.8,z+1+sweep*.5,sweep*.5,.48,lo,hi)
  for(const s of sides){
   const a=s*lo
   b.wire(trim,[[x*sin(a),-1,-z*cos(a)],[x*sin(a),-7,-z*cos(a)],[(x+.8)*sin(a),-14,-(z+1)*cos(a)]],.59)
   b.ball(trim,s*10.8,-2,-5,1.22,1.35,1.35)
  }
 }else b.band(leather,1,x+.2,z+.2,0,2.6)
 b.studs(trim,1.9,x,z,0,.43,14)
 // Ridged leaves, cheek plates, beak and fin membranes share a section
 // between two edges with an offset spine.
 function leaf(a,c,d,e,offset,m=steel){
  const rows=[a,c,d,e]
  for(const sign of sides)b.grid(m,2,2,(u,j,i)=>{
   const l=rows[j*2],r=rows[j*2+1]
   return l.slice(0,3).map((q,k)=>q+(r[k]-q)*u+(i===1?sign*offset[k]:0)).concat(i===1?1.14:.72)
  },false,sign<0)
  b.line(trim,a,d,.31)
 }
 for(const s of sides){
  const pt=(x,y,z,r)=>[x*s,y,z,r]
  if(early){
   const h=t===2?21:14
   b.wire(bone,[pt(9,3,-2,2.6),pt(14,6,-2,1.64),pt(17,h*.66,1,1.22),pt(15,h,5,.07)])
   for(let i=0;i<(t===2?3:1);i++)b.wire(bone,[pt(13+i*1.34,5+i*2,-1+i,1.3),pt(14+i*2,8+i*2,-4,.82),pt(12+i*2,h-4+i*2,-6,.05)])
   for(let j=0;j<3;j++)b.wire(root,[pt(10+j*.65,4+j*.43,-2,2.49-j*.21),pt(10.47+j*.65,4.36+j*.43,-2,2.4-j*.21)])
  }else if(orc){
   b.wire(steel,[pt(9,3,-1,5),pt(15,6,-2,4),pt(18,11,-4,3),pt(19,16,-8,1.84),pt(16,21,-12,.08)],1,7)
   b.line(hollow,pt(12,4,-2,4.79),pt(14,5.58,-2,4.62))
   leaf(pt(11,-4,-6),pt(12,-12,-5),pt(5,-10,-14),pt(3,-16,-12),[1,0,-1])
   b.wire(edge,[pt(6,-13,-13,1.32),pt(5,-9,-15,.81),pt(5,-7,-15,.07)])
  }else if(elf||t===7){
   for(let j=0;j<3;j++){
    const tip=pt((elf?15:18)+j*2,(elf?23:12)-4*j,3+5*j)
    leaf(pt(8,-2,-8+j*3),pt(11,-6,-4+j*3),tip,tip,[1,0,-1],j===1?hollow:steel)
   }
   const tip=pt(0,crest,1)
   leaf(pt(0,-2,-14),pt(7,2,-11),tip,tip,[0,0,-2.4])
   if(!elf)leaf(pt(0,2,-14),pt(6,1,-12),pt(0,-5.3,-19),pt(.6,-4.7,-18),[0,.51,0])
  }else if(t===6||dwarf){
   leaf(pt(11,-2,-7),pt(7,-5,-11),pt(9,-14,-10),pt(4.7,-13,-12),[.7,0,-1.8])
   for(let j=0;j<4;j++)b.line(dwarf?hollow:reed,pt(6.7,-8-j*1.36,-12.3),pt(9,-7-j*1.36,-11.6),.32)
   if(dwarf){
    b.band(steel,3,12.28,14,0,5,{n:8})
    b.oval(edge,5.5,12.28,14,0,.46)
    b.line(trim,pt(0,6,-14),pt(6,.55,-12),.69,4)
   }else for(let j=0;j<6;j++)b.wire(j%2?reed:cloth,[pt(2+j,6,-8,.9),pt(3+j,15-j,-3,1),pt(2+2*j,24-j*1.3,9+j,.17)],1,4)
  }else if(gral){
   for(let j=0;j<3;j++){
    const tip=pt(16,10-6*j,17)
    leaf(pt(9,4-5*j,-6),pt(12,-2-5*j,3),tip,tip,[1,0,0])
   }
  }else{
   b.wire(trim,[pt(0,-1,-13.4),pt(1.6,4,-13.7),pt(1.8,8,-11.7),pt(1.2,crest-2,-7.3),pt(.2,crest,1)],.46)
   if(t===5||t===11)b.wire(t===5?hollow:bronze,[pt(0,2,-14),pt(6,4,-11.9),pt(11,1,-5.4)],.48)
  }
 }
 if(t===6)for(let j=0;j<9;j++){
  const a=(j-4)*.24
  b.wire(j%2?reed:root,[[11.6*sin(a),1,-13.42*cos(a)],[11.55*sin(a+.04),4,-13.43*cos(a+.04)],[10.8*sin(a+.09),8,1-12.48*cos(a+.09)]],.145,4)
 }
 if(gral){
  scales(b,steel,edge,6,10.9,12.8,0,7,12)
  const roots=[[0,2,-13],[0,9,-10],[0,13,0],[0,9,10],[0,2,14]],tips=[[0,2,-13],[0,19,-6],[0,24,5],[0,17,15],[0,4,19]]
  for(let i=1;i<5;i++)leaf(roots[i],roots[i-1],tips[i],tips[i-1],[.64,0,0],cloth)
 }
 if(relic||t===14){
  b.band(trim,3,11.9,13.9,0,3)
  for(let i=0;i<10;i++){
   const a=i*PI/5,h=i%2?11:17
   const at=(v,y,r)=>[r*sin(a+v),y,-(r+1.8)*cos(a+v)]
   const tip=at(0,h,12)
   leaf(at(-.28,4,11.8),at(.28,4,11.8),tip,tip,[.7*sin(a),0,-.7*cos(a)])
   b.ball(hollow,...at(0,4,12.12),.84,1.65,.84)
  }
 }
}
