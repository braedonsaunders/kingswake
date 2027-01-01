// The drilling is straight. Everything below it ran downhill.
import {dug} from '../../shared/fairways.js'
import {toLocal} from '../../shared/sites.js'
import {sides,iron} from '../portsMason.js'
import {hash,mix,add,norm,cross} from '../timbers.js'
import {log,boulder} from '../backwoods.js'

const {PI,sin,cos,min,max,ceil}=Math
const glass=0x17212b,deep=0x100e14,chalk=0xd2bda1

function bore(b,at,r){
 const rim=(i,R,d)=>{
  const a=i*PI/4
  return at(R*cos(a)-.32*R*sin(a)-d*.48,R*sin(a),d)
 }
 for(let i=0;i<8;i++){
  const a=rim(i,r,0),c=rim(i+1,r,0)
  b.face('rock',chalk,rim(i,r*1.46,-.015),rim(i+1,r*1.46,-.015),c,a,.74)
  b.face('plain',0x09070a,a,c,rim(i+1,r*.79,.028),rim(i,r*.79,.028))
  b.face('plain',0x060608,rim(i,r*.79,.028),rim(i+1,r*.79,.028),rim(i,0,.03))
 }
}

function breakTree(b,x,y,z,i){
 const m=b.at(x,y,z,i),h=1+hash(i)*2
 log(m,[0,-.48,0],[.19,h,0],.31,{m:'bark',top:.22,end:chalk})
 for(let j=0;j<7;j++){
  const a=m.at(.19,h,0,j*.897)
  log(a,[0,-.2,.14],[0,.13+hash(i,j)*.86,.24],.074,{top:.008,sides:4,tint:chalk})
 }
 log(m,[.39,h*.78,.09],[5.6,.14,.9],.21,{m:'bark',top:.14,end:chalk})
 for(let j=2;j<6;j++)log(m,[j-.1,h*.78*(1-j/6),j*.16],[j+.68,h*.78*(1-j/6)+.49,j*.16+cos(j)],.069,{top:.024,m:'bark'})
}

function rubble(b,ground,x,z,i){
 for(let j=0;j<6;j++){
  const u=x+hash(i,j)*2-1,v=z+hash(i+8,j)*2-1,w=.2+hash(i+1,j)**2
  boulder(b,u,ground(u,v),v,w,w*.79,w*.78,{moss:0,seed:i+j,fine:1,tint:j%3?chalk:0xb19a8b,a:j})
 }
}

// Survey vertical sections across the ledge. The skin laps into the rock
// at the lip. Keep a strip of fresh granite above the last tide of glass.
export function* cut(kit){
 const {site:s,b,ground}=kit,cracks=[]
 for(const leg of dug){
  if(!leg.id.startsWith('fairway.bigcut.'))continue
  const {w,d,fall}=leg.shape[0],length=d-w*.6,n=ceil(length/.61)
  for(const f of sides){
   const section=(i,offset)=>{
    const run=(i/n-.5)*length
    return toLocal(s,leg.x+leg.n*run+leg.c*f*offset,leg.z+leg.c*run-leg.n*f*offset)
   }
   const columns=[]
   for(let i=0;i<=n;i++){
    const {x,z}=section(i,w/2+fall),rim=ground(x,z)+s.y
    const top=min(rim-.23,rim*(.74+.13*sin(x*.42)+.07*cos(x*1.24))+.18)
    // One walk up the bank serves every height on this line.
    const row=[],step=fall/12
    let k=0,low=-3,high=-3
    for(let j=0;j<=7;j++){
     const t=(j+(j&&j<7?.52*sin(i*.7+j*19):0))/7,h=-.78+(max(-.66,top)+.78)*t
     while(k<12&&high<h){
      const q=section(i,w/2+(++k)*step)
      low=high
      high=ground(q.x,q.z)+s.y
     }
     const a=w/2+(k-1+min(1,(h-low)/max(.01,high-low)))*step
     const lip=.67+.44*hash(i,leg.x)+.12*sin(i+t*7)
     const q=section(i,max(w/2,a-lip))
     row.push([q.x,h-s.y,q.z])
    }
    row.push([x,rim-s.y-.25,z])
    columns.push(row)
    if(i%48===0)yield
    if(rim>1.4&&i%7===0){
     rubble(b,ground,x,z,i)
     const [u,,k]=row[1]
     if(hash(i,x)>.39)boulder(b,u,-s.y-.17,k,1.4+hash(i),1.2,1.7,{fine:1,moss:0,tint:0xb19a8b,seed:i})
     if(hash(i,x)>.64)rubble(b,ground,u,k,i+8)
    }
    if(rim>3&&hash(x,z)<.024)breakTree(b,x,rim-s.y,z,i+f)
   }
   // Smooth across the pour, but leave the freshly broken lip faceted.
   const ids=columns.map((row,i)=>row.slice(0,8).map((p,j)=>{
    const u=add(columns[min(n,i+1)][j],columns[max(0,i-1)][j],-1)
    const v=add(row[min(7,j+1)],row[max(0,j-1)],-1)
    const N=norm(cross(u,v).map(c=>c*f))
    return b.vertex('brass',j===7?0x352a29:i%5?glass:0x202732,p,N,i,j,.8)
   }))
   for(let i=0;i<n;i++){
    const A=columns[f>0?i:i+1],B=columns[f>0?i+1:i]
    if(max(A[7][1],B[7][1])+s.y<0)continue
    const a=ids[f>0?i:i+1],d=ids[f>0?i+1:i]
    const at=(j,u,v=0)=>{const p=mix(A[j],B[j],u);p[2]-=f*v;return p}
    for(let j=0;j<7;j++)b.link('brass',a[j],d[j],d[j+1],a[j],d[j+1],a[j+1])
    b.face('rock',i%4?0xb4907b:0x957866,A[7],B[7],B[8],A[8],.57)
    // Bulbs and flutes in the pour. A narrow reflection runs down the edge.
    if(hash(i,leg.z)>.47){
     const start=1+i%5,run=[]
     for(let j=start;j<=7;j++)run.push(at(j,.36+.14*sin(i+j),.043))
     const p=run[0],r=.08+.11*hash(i,3)
     run.unshift([p[0],p[1]-r*1.3,p[2]],[p[0],p[1]-r,p[2]])
     b.tube('brass',i%2?glass:0x282930,run,t=>r*(t<.03?.16:t<.27?1:.44+t*.65),6)
    }
    if(hash(i,f)<.119){
     let prev
     const fissure=(x,y,r)=>{
      b.beam('plain',deep,x,y,r*2.5,r)
      cracks.push([x,y].map(p=>[p[0],p[1],p[2]-f*r*.62]).concat(r))
     }
     const end=4+i%4
     for(let j=i%3;j<end;j++){
      const p=at(j,.04+.92*hash(i,j),.055)
      if(prev){
       const q=mix(prev,p,.39)
       q[0]+=.25*f*sin(i*11+j)
       fissure(prev,q,.017+.022*hash(i,j))
       fissure(q,p,.021+.035*hash(j,i))
       if(j%3===0)fissure(q,at(j,1.32,.13),.013)
      }
      prev=p
     }
    }
    if(i%31<17&&A[7][1]+s.y>2.4){
     const base=at(6,.5,.13)
     bore(b,(x,y,z)=>[base[0]-f*x,base[1]+y,base[2]-f*z],.098)
    }
    if(i%32===0)yield
   }
  }
 }
 const heat=kit.part(m=>{
  for(const [p,q,r] of cracks)m.beam('fire',0x6b1909,p,q,r)
 })
 kit.turn=({night})=>{heat.visible=night>.43}
}

function collar(b,x,y,z,a){
 const m=b.at(x,y,z,a)
 for(let i=0;i<14;i++){
  const pt=(i,h)=>[.16*cos(.42*i),h,.16*sin(.42*i)]
  m.beam('plain',iron,pt(i,.05),pt(i+1,.05),.093,.025)
 }
 m.box('plain',0x635c53,.176,0,0,.1,.097,.052)
 m.box('brass',0xb68a4a,.193,.096,0,.029,.016,.029)
}

export function spoil({b,site,ground},pr){
 const tent=site.settle.buildings.find(q=>q.id==='tent')
 const pay=b.at(-10,tent._y+.08,-6,tent.a)
 pay.box('oak',0x744632,0,0,0,1.17,.52,.63)
 pay.box('oak',0x9b6239,0,.54,0,1.2,.13,.65)
 for(const f of sides)pay.box('plain',iron,f*.41,0,0,.092,.69,.68)
 pay.box('brass',0xc69f56,0,.31,.35,.15,.32,.053)
 pay.box('plain',deep,0,.38,.38,.045,.073,.013)
 for(let i=0;i<4;i++)collar(pay,.87+i*.24,0,.58+.3*sin(i*2),i)
 const {x,z}=pr,y=ground(x,z)
 const m=b.at(x,y,z,pr.a)
 const edge=[[-1.6,-.5], [1.72,-.5],[1.38,1.19],[1.12,1.43],[-.85,1.75],[-1.32,1.42]]
 for(let i=0;i<edge.length;i++){
  const j=(i+1)%edge.length,front=k=>[...edge[k],.68]
  const back=k=>[edge[k][0]*1.33,edge[k][1]*.5-.14,-.99-.45*hash(k)]
  m.face('rock',chalk,front(i),front(j),[0,.77,.68])
  m.face('rock',0xa89b90,front(j),front(i),back(i),back(j))
 }
 for(const f of sides)boulder(m,1.21*f,.45,0,1.1,1.92,1.2,{seed:f+7,fine:1,moss:0,tint:chalk})
 for(let i=-5;i<=5;i++){
  const u=i*.235
  bore(m,(x,y,z)=>[x+u,1.22+y,.687+z],.064)
  const h=hash(i,31),len=.08+.98*h*h,r=.034+.04*hash(i,49)
  if(i%4===0)continue
  const run=Array.from({length:10},(_,j)=>[u+.043*sin(j*.68+i)*len,1.16-len*j/9,.682])
  m.tube('brass',glass,run,t=>r*(t>.97?.14:t>.8?.72:.19+.74*(1-t)**3),7)
  for(let j=0;j<3;j++){
   const x=u-.08+.12*hash(j,i),y=.98-.72*hash(i+28,j)
   m.facets('brass',glass,x,y,.68,.019,.04,.016,6)
  }
 }
 for(const f of sides)rubble(b,ground,x+f,z,16)
 const thorn=b.at(-26,ground(-26,9),9)
 for(const f of sides){
  thorn.tube('bark',0x453028,[[0,-.21,0],[.29*f,.7,0],[.69*f,1,.21]],.042,5)
  for(let j=1;j<6;j++)thorn.beam('bark',0x534435,[.067*f*j,.15*j,0],[.14*f*j,.24*j,.18],.027)
  thorn.tube('canvas',0xd82224,[[.3,.7,0],[.3+f*.21,.88,0],[.3+f*.23,.73,0],[.3,.7,.04],[.3+f*.09,.43,.03]],.024,5)
 }
}
