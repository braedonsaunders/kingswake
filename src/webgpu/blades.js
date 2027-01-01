// Loft each face through the hollow, ridge and ground bevel. Centimetres,
// with the same finish attributes as a cuirass. No material per maker.
import * as T from 'three'
import {tiers} from '../../shared/ladder.js'
import {smith,smithMaterial,finish,amber,glassEdge,inscription} from './armourSmith.js'
const {sin,cos,PI}=Math
export const metalwork=smithMaterial()
const cuts=[null,
// family, width, taper starts, guard sweep, polished edge, recess, metal fraction
 ['stone',1.32,.46,0,0x272322,0xb39866,.03],
 ['horn',1.08,.56,5,0xefe2bd,0x704d31,.04],
 ['forge',.99,.73,1,0xc1bfb6,0x29292b,.8],
 ['forge',.91,.65,4,0xebe4cd,0x696456,.77],
 ['cast',1.13,.71,-2,0xcdac70,0x386559,.72],
 ['reed',1.07,.59,-5,0x9b6b3a,0x83724d,.09],
 ['wing',.91,.57,6,0xe0ded9,0x565954,.68],
 ['forge',.96,.72,3,0xe2e6e2,0x485361,.85],
 ['scale',1.17,.47,-4,0x729384,0x122521,.48],
 ['orc',1.42,.76,-6,0x948b7c,0x79472c,.65],
 ['court',.9,.72,4,0xe3e4da,0xb18d50,.94],
 ['leaf',.86,.53,8,0xf2f4e9,0x627c85,.82],
 ['keel',1.36,.82,-4,0xd0b994,0x392f2e,.78],
 ['glass',1.16,.51,-2,0x776a87,0x090a10,.24],
 ['relic',1.07,.67,6,0xe1ddcd,0xc1dfd2,.76]
]
export function finishOf(t){
 const [family,width,tip,sweep,edge,inset,metal]=cuts[t],a=tiers[t].metal
 return {family,width,tip,sweep,face:finish(a.colour,metal,a.roughness),
  rim:finish(edge,metal,.23,t===14?glassEdge:t===6?amber:0),hollow:finish(inset,t===10?.16:.48,t===10?.86:.42,t===15?inscription:0)}
}
export function swordModel(k,t){
 const b=smith(null),{family,width,tip,sweep,face,rim,hollow}=finishOf(t)
 b.bind('',0,0,0,.1,.1,.1)
 const great=k==='greatsword',knife=k==='knife',sabre=k==='sword'||k==='steel'
 const length=knife?42:great?131:sabre?83:k==='longsword'?97:62
 const stock=tiers[t].wood,wood=finish(stock.colour,.02,stock.roughness)
 const stone=t===1||t===14,brute=t===10||t===13
 const belt=finish(t===10?0x642f24:0x39261f,.02,.75),sinew=finish(t<3?0xbda579:0x856549,.02,.72)
 const w=(knife?2.35:great?4.4:3.48)*width,h=brute?1.07:.72,span=knife?6.4:great?21:13.7
 const center=u=>sabre?(k==='steel'?-1.8:-7)*u*u:t===10?2.2*u*u:0
 const rows=knife?24:52
 const noise=i=>sin(i*374.8+sin(i*19.3)*17)
 function profile(u,j,s){
  const d=Math.max(0,(u-tip)/(1-tip)),leaf=t===12||t===5||t===6
  let r=w*(1-(leaf?.37:.22)*u+(leaf?.25*sin(u*PI*1.45-.9):0))*(1-d**(brute?.7:1.16))
  if(stone)r*=.9+.1*noise(j+s)
  if(t===10&&[9,10,25,39,40].includes(j+s))r*=.64
  if(t===9)r*=1-(j%5)*.046
  return r
 }
 for(const side of [-1,1])for(const s of [-1,1]){
  const section=stone?[[0,1],[.64,.67],[.91,.34],[1,.025]]:[[0,.55],[.24,.53],[.33,1],[.77,.68],[1,.025]]
  for(let band=0;band<section.length-1;band++){
   const edge=band===section.length-2
   const m=edge?rim:!band&&[5,11,13].includes(t)?hollow:face
   b.grid(m,1,rows+1,(_,j,i)=>{
    const u=j/rows,[x,y]=section[i+band],r=profile(u,j,s),chip=noise(j+s+side)
    const dent=stone?.64*chip:t===7?.15*chip:t===10?.23*chip:.02*chip
    return [side*h*y*(1+dent)*Math.min(1,(1-u)*8),center(u)+s*x*r,-11-u*(length-11),
     (.82+.15*noise(j+band)+.06*chip)*(j<3?.64:1)*(edge?1.36:!band?.73:1)]
   },false,side===s)
  }
  if(stone)for(let i=0;i<12;i++){
   const j=Math.floor(rows*(.065+i*.067)),u=j/rows,z=-11-u*(length-11),y=center(u),r=profile(u,j,s)
   b.grid(i%3===0?rim:face,6,4,(v,n)=>{
    const a=PI*v,d=n/3
    return [side*h*(.24+.46*d-.22*sin(d*PI)),y+s*r*(.86-.57*d*sin(a)),z+cos(a)*2.3*d,.54+.48*v]
   },false,side===s)
  }
  if(t===6)for(let i=0;i<4;i++)b.wire(i%2?hollow:belt,Array.from({length:21},(_,j)=>{
   const u=.02+j*(.033+.003*i),d=.39+i*.088+.039*sin(14*u+i)
   return [side*h*(1.22-d*.68),center(u)+s*d*profile(u,j,s),-11-u*(length-11),.025+.048*sin(PI*j/20)]
  }),.05,3)
  if(t===12)for(let n=0;n<3;n++)b.wire(n===1?rim:hollow,Array.from({length:55},(_,j)=>{
   const u=.04+j*.013,y=.42+n*.097+.062*sin(44*u+sin(25*u))
   return [side*h*(1.26-y*.69),center(u)+s*y*profile(u,j,s),-11-u*(length-11)]
  }),.055,3)
  for(let j=0;j<(knife?4:9);j++){
   const u=.07+j*.078,z=-11-u*(length-11),y=center(u),x=side*h*.61
   if(t===15&&j%2===0)b.line(hollow,[x,y,z+1],[x,y,z-4],.155,4)
   if(t===13)b.line(rim,[x,y,z-1],[x*1.55,y+s*w*.4,z-2.7],.13,4)
   if(t===7)b.line(rim,[x,y,z],[x,y,z-6],.084,4)
   if(t===15||t===13||t===6||t===7){
    const v=t===7||t===6?1.7:1
    b.wire(hollow,[[x,y,z],[x*1.64,y+s*v,z-1.1],[x,y,z-(t===15&&j%2?3.8:2.3)]],.118,4)
   }
   if(t===9)b.grid(j%2?face:hollow,5,4,(v,i)=>{
    const r=profile(u,j,s)
    return [side*h*(.72+.19*sin(v*PI)+.09*i),y+s*v*r*.76,z-i*1.72+v*2,.6+i*.18]
   },false,side===s)
   if(t===9)b.wire(rim,[[x,y,z-2],[side*h,y+s*w*.33,z-1.2],[x,y+s*w*.77,z]],.18,4)
   if(t===10||t===5||t===3)b.ball(hollow,side*h*.56,y+s*(.13+.3*noise(j)),z,.09,.14+.08*sin(j),.29+.18*cos(j),5)
  }
 }
 const end=great?30:14
 b.wire(wood,[[0,0, end,2],[0,0,0,1.86],[0,0,-11,2.2]],1,12)
 for(let i=-9;i<end-1;i+=1.35){
  b.wire(t===6&&i>3?wood:i%4<.6&&i>0?sinew:belt,Array.from({length:15},(_,j)=>{
   const a=j*PI/7
   return [1.81*sin(a),1.94*cos(a),i+j*.097]
  }),.69,5)
 }
 for(const s of [-1,1]){
  const q=span*(t<=2||t===5?.49:t===15?1.15:t===12?.82:1)
  const z=-11
  if(t===1||t===5)b.wire(t===1?sinew:face,[[0,0,z+2,2.45],[0,s*q*.54,z+1,2],[0,s*q,z-4,.33]],1)
  else{
   b.wire(face,[[0,0,z,2.42],[0,s*q*.45,z+sweep*.18,1.55],[0,s*q*.84,z+sweep*.73,brute?2.44:1.04],[0,s*q,z+sweep,brute?1.8:.53]],1,brute?5:10)
   if(t===15)b.wire(hollow,[[0,s*q*.28,z,1.05],[0,s*q*.42,z-5,.67],[0,s*q*.28,z-11,.04]])
   if([2,7,9,10,12,15].includes(t))b.wire(t===2?face:rim,[[0,s*q*.57,z+1,1.32],[0,s*q*.75,z-2,.85],[0,s*q*.84,z-6,.05]])
   if(t===3||t===8||t===11)b.ball(rim,0,s*q,z+sweep,1.2)
  }
  if(t===1||t===2)for(let i=0;i<4;i++)b.line(sinew,[s*1.42,-3,-14-i],[s*1.45,3,-10-i],.48)
  if(t===6||t===12)b.line(hollow,[1.9,0,z],[1.43,s*q*.54,z+sweep*.19],.2)
 }
 // The refitted cutlass keeps the long cross and studded grip of
 // the smith's blade. The ordinary sabre has a swept knuckle bow.
 if(k==='steel'){
  for(const s of [-1,1]){
   for(let i=0;i<4;i++)b.ball(rim,2.35*s,0,-7+i*4,.38,.38,.38,6)
   b.wire(rim,[[s*1.02,-2,-11],[s*1.16,0,-15],[s*1.02,2,-11]],.28,5)
  }
 }
 if(k==='sword')b.wire(face,[[0,span*(t<=2||t===5?.43:.86),-11+(t===1||t===5?-3:sweep*.75),1.1],[0,12,1,.98],[0,9,10,.78],[0,0,end,1.44]])
 if(brute||stone)b.wire(face,[[0,0,end-2,2.9],[0,0,end+2,4],[0,0,end+6,.28]],1,5)
 else{
  b.ball(face,0,0,end+1,1.96,3.78,3.78,16)
  for(const s of [-1,1]){
   b.ball(rim,s*1.5,0,end+1,.75,2.75,2.75)
   b.ball(hollow,s*2.1,0,end+1,.51,1.68,1.68)
  }
 }
 const group=new T.Group(),mesh=new T.Mesh(b.done(),metalwork)
 mesh.castShadow=mesh.receiveShadow=true
 group.name=k;group.userData.family=family;group.add(mesh)
 return group
}
