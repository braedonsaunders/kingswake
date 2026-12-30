import {oak,brass,sides} from './portsMason.js'

const {sin,cos,PI,max,min,floor}=Math
// Pinch both ends, then slash across the crown. Where the crust opens
// in the oven the crumb underneath is much paler than the baked skin.
export function loaf(m,x,y,z,a,k=0,scale=1){
 const f=m.at(x,y,z,a),size=scale*(.95+.047*(k%3)),long=k%2?.143:.178
 const crust=[0xb66528,0xc87c34,0xa95720,0xd99248][k%4]
 const cuts=[-1,-.9,-.73,-.61,-.52,-.44,-.24,-.09,0,.083,.22,.44,.52,.61,.74,.91,1]
 let prev
 for(const [i,u] of cuts.entries()){
  const score=i===4||i===8||i===12,r=Math.pow(1-u*u,.46)
  const ring=[]
  for(let j=0;j<=10;j++){
   const v=j*PI/5,c=cos(v),s=sin(v),rise=max(0,c)
   ring.push([size*(u*long+s*r*.026),size*(.043+max(-.043,r*c*.061)+rise*r*(score?-.011:.003)),size*s*r*(k%2?.075:.061)])
  }
  if(prev)for(let j=0;j<10;j++){
   const top=j<2||j>=8,cut=top&&(score||i===5||i===9||i===13)
   const color=cut?0xffd58c:top?crust:j>=3&&j<7?0x83401d:0xc3762c
   const p=prev[j],q=prev[j+1],b=ring[j+1],d=ring[j]
   if(i===1)f.face('plain',color,p,b,d)
   else if(i===cuts.length-1)f.face('plain',color,p,q,b)
   else f.face('plain',color,p,q,b,d,.9+.1*cos(j*7+i*3))
  }
  prev=ring
 }
}

const ranges={
 hats:['hat_tricorne','hat_felt','hat_straw','hat_topper'],
 pantry:['jug','jar','bottle','cheese','plates'],
 tools:['hammer','hatchet','shiplamp','coil'],
 print:['books','scrolls','ledger','books'],
 cloth:['bolts','hat_felt','hat_straw','basket'],
 silver:['goblet','candlestick','jug','plates'],
 inn:['mug','tankard','bottle','jug'],
 bake:['loaf','pie','loaf','loaf']
}
const streets='cloth cloth tools inn hats tools silver tools tools cloth pantry tools print bake print print tools pantry print pantry cloth bake inn silver print tools cloth silver'.split(' ')
export const dresser=bay=>streets[bay-1]
export const goodsFor={store:'cloth',bank:'silver',baker:'bake',press:'print',books:'print',tailor:'hats',clock:'silver',inn:'inn',chandler:'tools',smith:'tools',hotel:'silver',school:'print',bath:'pantry',cooper:'tools',brewer:'inn',lamp:'tools',sail:'cloth',post:'print'}

// A shallow glazed case sits against the wall. The props occupy the space
// between a dark back and the street reflections on the outer sheet.
export function showcase(f,w,c,kind,seed){
 const goods=ranges[kind],n=min(5,max(2,floor(w/.52)))
 f.panel('plain',seed%2?0x402823:0x193333,0,0,.006,w,1.82)
 for(const t of sides)f.box('plain',c,t*(w/2-.036),0,.22,.073,1.83,.44)
 for(let j=0;j<3;j++){
  const y=.6*j
  f.box('oak',oak,0,y,.217,w,.067,.44)
  f.box('plain',brass,0,y+.042,.438,w,.024,.016)
  for(let i=0;i<n;i++){
   const x=(w-.14)*((i+.5)/n-.5),k=seed+j*7+i,item=goods[k%goods.length],a=.29*sin(k*13)
   if(item==='loaf')loaf(f,x,y+.068,.218,a,k)
   else if(item.startsWith('hat_')){
    const height=.11+(k%2)*.082
    f.box('oak',oak,x,y+.066,.21,.048,height,.048)
    f.put(item,x,y+.067+height,.21,a,.79)
   }else f.put(item,x,y+.067,.218,a,item==='bolts'||item==='basket'||item==='coil'?.51:item==='bottle'?1.21:.81)
   if(k%5===0)f.panel('plain',0xffebbc,x,y+.014,.451,.108,.063)
  }
 }
 f.panel('glass',0xc0e1ed,0,.062,.46,w,1.75)
 f.box('plain',c,0,1.79,.23,w,.077,.48)
 if(w>2.4)f.box('plain',brass,0,0,.47,.026,1.83,.03)
}
