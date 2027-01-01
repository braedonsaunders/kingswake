import {boardAt} from '../shared/notices.js'
import {sides,soot,oak,honey,iron,brass,lime,granite,gilt} from './portsMason.js'

export function noticeBoard(b,p){
 const at=boardAt(p),m=b.at(at.x-p.x,0,at.z-p.z)
 if(p.type==='gate'){
 const coping=b.at(p.x-at.x,0,2.04)
 for(let j=0;j<3;j++)for(const f of sides)coping.box('stone',granite,f*.39,j*.22-.04,0,.77,.214,.58)
 coping.box('stone',lime,0,.62,0,1.67,.16,.68)
 }
 for(const f of sides)m.box('oak',soot,f*.77,-.4,0,.115,2.57,.14)
 for(let j=0;j<6;j++)m.box('oak',j%2?oak:honey,0,.83+.19*j,0,1.62,.184,.083)
 for(const y of [.77,1.96])m.box('oak',soot,0,y,.035,1.79,.09,.16)
 m.box('oak',honey,0,2.067,0,1.94,.07,.43)
 for(const [x,y,w,h,col] of [[-.52,1.19,.37,.65,0xf1dfad],[-.08,.94,.4,.57,0xcbaa76],[.42,1.14,.44,.71,0xeee4c7],[-.09,1.57,.36,.25,0xe2cd96]]){
  m.box('plain',col,x,y,.066,w,h,.016)
  for(let i=0;i<5;i++)m.panel('plain',soot,x,y+h*(.77-i*.116),.078,w*(i===4?.43:.7),i?.01:.035)
  m.box('plain',0x952917,x+w*.23,y+.037,.08,.059,.053,.017)
  m.box('brass',brass,x,y+h-.04,.08,.024,.024,.02)
 }
}

export function portal(b,l,d,stage){
 const z=d/2,w=1.95,h=3.95
 if(stage===1){
  for(const f of sides){
   b.box('stone',lime,f*(w+.11),0,z+.11,.24,h+.17,.36)
   const m=b.at(f*(w-.05),0,z-.7,-f*1.72)
   m.box('oak',l.dye,f*w/2,.02,0,w-.02,h-.06,.09,.64)
   m.box('oak',oak,f*w/2,.32,0,w-.1,.26,.13);m.box('oak',oak,f*w/2,1.9,0,w-.1,.2,.13);m.box('oak',oak,f*w/2,h-.6,0,w-.1,.26,.13)
  }
  b.box('stone',lime,0,h,z+.12,w*2+.67,.28,.45)
  b.box('stone',lime,0,-.01,z-.3,w*2,.035,.95)
 }else for(const f of sides){
  const m=b.at(f*(w-.05),0,z-.7,-f*1.72)
  for(const s of sides)for(const y of [.45,2,h-.47])for(let i=0;i<4;i++)m.round('brass',brass,f*(.25+i*.48),y-.035,s*.075,.05,.07,.02,8)
  for(const s of sides)for(const y of [.62,h-.8])m.box('plain',iron,f*w*.42,y,s*.055,w*.8,.09,.02)
  for(const s of sides)m.box('brass',gilt,f*(w-.24),1.22,s*.085,.1,.36,.06)
 }
}
