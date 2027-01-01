import {sides,soot} from '../portsMason.js'
import {entry} from '../portsStreet.js'
import {shopSign} from '../portsIronwork.js'
import {wallSections} from '../portsInnLooks.js'
import {streetRandom} from '../../shared/streets.js'
import {heart,sap,bronze,run,pine,roof,lancet,pod} from './elfWood.js'
export {gate,wall,tower,monument} from './elfGrove.js'
const {PI,sin,min,max,floor,abs}=Math

export function livery({port}){
 return {port,dye:0x265647,trim:0xddcda3,roof:0x53694f,tile:0x838779,rock:0x998f7d,
  wash:0xaf8960,accent:0x8f6140,rustic:true,pitch:.71}
}

// Round shoulders of field stones showing under the sleeper.
function foot(b,rng,x,w,y){
 const n=Math.ceil(w/1.18),dx=w/n
 for(let i=0;i<n;i++){
  const u=x+(i+.5-n/2)*dx,h=.34+.17*rng(),c=rng()<.27?0x807d68:0x9b927e
  const p=(v,t,z)=>[u+v*dx,t,z]
  const a=p(-.53,y,.18),e=p(.53,y,.16),f=p(.47,h*.78,.24),g=p(-.41,h*.81,.23)
  b.face('rock',c,a,e,f,g,.52)
  b.face('rock',c,g,f,p(.31,h,.02),p(-.32,h+.03,.01))
  b.face('rock',c,p(-.56,y,0),a,g,p(-.32,h+.03,.01))
  b.face('rock',c,e,p(.56,y,0),p(.31,h,.02),f)
 }
}

function gallery(b,w,y,depth,stage){
 const m=b.at(0,y,0),n=max(2,floor(w/1.84)),bay=w/n
 if(stage===1){
  m.box('oak',heart,0,-.21,depth/2,w+.44,.21,depth+.23)
  m.box('oak',sap,0,-.19,depth+.12,w+.49,.068,.088)
  m.box('oak',sap,0,.98,depth,w+.22,.092,.11)
  for(const f of sides)m.box('oak',sap,f*w/2,.98,depth/2,.11,.092,depth)
 }
 for(let i=0;i<=n;i++){
  const x=bay*(i-n/2)
  if(stage===1){
   m.box('oak',heart,x,-.23,depth,.13,1.41,.13)
   m.tube('oak',heart,[[x,-1.24,0],[x,-.76,.21],[x,-.39,depth*.61],[x,-.22,depth]],t=>.144-.041*t,5)
  }else{
   m.facets('brass',bronze,x,1.18,depth,.094,.16,0,5,false)
   if(i===n)continue
   m.cord(run(5,t=>[x+t*bay,.82-.23*sin(t*PI),depth]),.027,0xe1cda5,4)
   for(const f of sides)m.beam('oak',sap,[x+bay/2,.07,depth],[x+bay/2+f*bay*.46,.94,depth],.065)
  }
 }
}

function doorway(b,p,l,stage){
 const {w,d,use,shop,room,hall}=p,D=d/2,inn=use==='inn',store=shop||inn||use==='shop',m=b.at(0,0,D)
 if(!p.inside)entry(m,0,.066,1.64,2.43,stage,l.dye,p)
 if(stage===1){
  if(room){
   const x=(w-.34)*(.5/floor(w/2.43)-.5)
   m.box('oak',soot,x,0,.17,1.48,2.5,.21)
   for(let j=-3;j<=3;j++)m.box('oak',j%2?heart:l.accent,x+j*.164,.08,.301,.16,2.26,.063)
   for(const y of [.22,2.11])m.box('oak',sap,x,y,.32,1.22,.136,.09)
   m.box('brass',bronze,x+.42,1,.36,.1,.13,.11)
   m.box('oak',heart,0,2.66,1.11,2.83,.43,.12)
  }
  if(hall){
   m.box('oak',heart,0,2.49,.205,2.64,.36,.11)
   m.beam('oak',heart,[0,4.43,0],[0,5.17,2],.2)
   m.cord([[0,5.1,1.89],[0,3.27,1.89]],.038)
   m.put('barrel',-w*.31,.01,.49,.27)
  }
  const r=(p.inside?.door||1.64)/2+.18
  for(const f of sides){
   m.tube('oak',heart,[[f*r,.14,.22],[f*r,2.21,.22],[f*r*.88,2.68,.24],[0,3.41,.25]],.117,6)
   m.facets('brass',bronze,f*r,.28,.22,.148,.19,.13,6,false)
  }
  if(store){
   const width=min(w-.78,5.1)
   roof(m.at(0,0,.62),width-.92,.88,3.22,.83,l.tile,heart,null,0,.79)
   for(const f of sides)m.tube('oak',heart,[[f*width*.44,2.13,0],[f*width*.44,2.71,.32],[f*width*.44,3.21,1.59]],.099,5)
  }
 }else{
  const trade=shop?.kind||(hall?{scales:'trade',press:'book'}[hall.kind]||hall.kind:inn?'inn':use==='shop'&&['cloth','book','trade'][p.seed%3])
  if(trade)shopSign(m,w*(shop?.39:.37),shop?4.08:3.95,.023,l.dye,trade)
  if(!hall)for(const f of sides){
   const x=f*(store?min(2.92,w/2-.41):1.21)
   m.tube('brass',bronze,[[x,2.63,.04],[x,3.01,.25],[x,3.19,.61],[x,3.09,.8]],.034,5)
   pod(m,x,3.09,.8,1.17,1.82)
  }
 }
}

export function house(b,p,l,stage){
 const {w,d,use,floors,seed,inside}=p,rng=streetRandom(seed),fh=2.83+.44*rng()
 const Y=inside?.ceiling??fh+.39,h=Y+.61+fh*(floors-1),base=min(-.12,(p.base??p.y)-p.y-.08)
 const outer=use==='outskirts',inn=use==='inn',barn=use==='warehouse'
 const style=floor(rng()*6),tree=!inside&&(style===2||style===4||use==='hall')
 const col=rng()<.46?l.tile:l.roof,wood=[0x956742,0xb28a60,0x84634b,0xb7a083,0x9f784f][seed%5]
 const side=rng()<.5?1:-1,peak=style===1?side*w*.16:0
 const rise=min(8,w*(barn?.44:style===3?.56:.68+.19*rng()))
 const twin=w>9&&(inn||style===5&&!barn),balcony=floors>1&&(inn||style%2===0)
 const D=d/2
 {
  if(!stage)b.box('oak',wood,0,inside?Y:base,0,w,h-(inside?Y:base),d,.56)
  const x=(twin?w*.25:peak)+.46,z=-d*.19
  b.flue=[x,z]
  if(twin)for(const f of sides)roof(b.at(f*w*.25,0,0),w*.5,d,h,rise*(f===1?.84:.69),col,wood,stage)
  else roof(b,w,d,h,rise,col,wood,stage,peak,inn?1.65:.98)
  delete b.flue
  if(!stage&&!barn){
   const y=h+rise*(twin?.84:1)
   b.facets('rock',l.rock,x,y-2,z,.45,2.89,.307,6,false)
   b.facets('brass',bronze,x,y+.89,z,.446,.28,.23,6)
   if(inn||rng()<.52)b.effect('smoke',x,y+1.17,z,.74)
  }
  if(stage<2&&inside&&(inn||barn||style===2)){
   const x=side*(w/2-.26),z=-d*.31
   pine(b.at(x,Y,z),seed,h-Y+16+7*(seed%19)/19,.86,5.37,16,stage)
   // Only the outside of the living post shows in an occupied room.
   if(stage)b.tube('bark',0xb9a28a,[[x+side*.22,-.08,z],[x+side*.26,Y,z]],.32,8)
  }
  if(tree&&stage<2)pine(b.at(-side*(w/2-.34),base,-d*.23),seed,h-base+10+7*(seed%17)/17,.66,3.97,12,stage)
  if(style===3&&!twin){
   const m=b.at(0,0,0,PI/2)
   roof(m,d*.58,w,h,rise*.79,l.tile,wood,stage)
  }
  if(!stage)return
 }
 for(let k=0;k<4;k++){
  const width=k%2?d:w,z=(k%2?w:d)/2,m=b.at(0,0,0,k*PI/2).at(0,0,z)
  const n=max(2,floor(width/2.33)),bay=(width-.43)/n
  const clear=p.room&&k%2&&p.room.endWall!==(k===1?1:-1)
  const gap=k?0:inside?.door||1.64
  if(stage===1){
   if(inside){
    if(!k)for(const f of sides)m.panel('oak',wood,f*(width+gap)/4,0,.013,(width-gap)/2,Y,.56)
    else wallSections(width,0,Y,clear,(x,y,w,h)=>m.panel('oak',wood,x,y,.013,w,h,.72))
   }
   m.box('oak',heart,0,h-.23,.02,width+.33,.27,.33)
   for(let j=1;j<floors;j++)m.box('oak',heart,0,Y+(j-1)*fh-.14,.075,width+.24,.27,.22)
   m.box('oak',heart,width/2-.08,.17,.01,.31,h-.17,.33)
   if(k%2)for(const f of sides)m.beam('oak',heart,[f*(width/2-.21),h-.98,0],[f*(width/2-.21),h+.07,.67],.165)
  }else{
   if(!outer||!k){
    for(const f of sides){
     const x=f*(width/2-.16)
     m.facets('oak',heart,x,.23,.115,.237,.51,.143,6)
     m.facets('brass',bronze,x,.72,.115,.155,.125,.155,6,false)
     m.tube('oak',heart,[[x,.78,.115],[x,h-1.66,.115],[x-.32*f,h-.65,.12],[x-1.22*f,h-.12,.12]],t=>.143-.063*t,6)
    }
   }
   if(k)foot(m,rng,0,width,base)
   else for(const f of sides)foot(m,rng,f*(width+gap)/4,(width-gap)/2,base)
  }
  for(let j=0;j<floors;j++)for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*bay,y=j?Y+(j-1)*fh:0,lit=rng()<.42
   if(!j&&(clear||!k&&(abs(x)<gap/2+.76||p.room&&!i)))continue
   if(stage===1){
    if(i&&(k||j||abs(x-bay/2)>gap/2+.2)){
     if(k)m.panel('oak',heart,x-bay/2,y,.043,.14,fh+.41)
     else m.box('oak',heart,x-bay/2,y,.063,.18,fh+.41,.19)
    }
    lancet(m,x,y+(j?.46:.68),.048,min(.88,bay*.39),min(2.24,fh-.68),lit,!k&&!outer)
   }
  }
 }
 const face=b.at(0,0,D)
 if(stage===1){
  const centers=twin?[-w*.25,w*.25]:[peak]
  for(const x of centers){
   const a=twin?w*.25:w*.5,r=twin?rise*(x>0?.84:.69):rise
   lancet(face,x,h+.23,.036,min(.94,a*.32),min(2.67,.57*r),inn||rng()<.54,!outer)
   const back=b.at(0,0,-D,PI)
   lancet(back,-x,h+.29,.036,.76,min(2.4,.53*r),rng()<.38)
   for(const f of sides){
    const length=a-f*(twin?0:peak)
    face.tube('oak',heart,[[x+f*length*.95,h,.11],[x+f*length*.57,h+r*.15,.11],[x+f*length*.27,h+r*.44,.11],[x,h+r*.92,.11]],.114,5)
    back.beam('oak',heart,[-x-f*length*.94,h,.08],[-x-f*length*.17,h+.61*r,.08],.16)
   }
  }
 }
 if(stage===2&&!outer){
  const n=floor(w/.27)
  for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*w/n
   if(abs(x)<(inside?.door||1.64)/2)continue
   face.panel('oak',i%3?l.accent:wood,x,.26,.04,w/n-.012,.33+.08*sin(i*4))
  }
  for(const f of sides){
   const x=f*(w/2-.52)
   face.beam('oak',sap,[x,h-.82,.12],[x,h+.15,.98],.136)
   face.facets('brass',bronze,x,h-.86,.12,.13,.16,.135,6)
  }
 }
 if(balcony)gallery(face,w-.77,Y+(floors-2)*fh+.09,inn?1.44:1.06,stage)
 doorway(b,p,l,stage)
}
