import * as T from 'three'
import {oak,brass,lime} from './portsMason.js'

const {sin,cos,PI}=Math

// Four cartoons for the glassmaker. Paint the leads last, over the
// picture, so the little pieces of sky continue through the motif.
export function windows(materials){
 const c=document.createElement('canvas')
 c.width=1280;c.height=768
 const g=c.getContext('2d'),lead='#181929',gold='#fada7b'
 function path(d,fill,width=5){
  const p=new Path2D(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  g.strokeStyle=lead;g.lineWidth=width;g.stroke(p)
 }
 for(let k=0;k<4;k++){
  g.save()
  g.translate(k*320,0)
  g.fillStyle=lead;g.fillRect(0,0,320,768)
  for(let j=0;j<16;j++)for(let i=0;i<7;i++){
   g.fillStyle=i===0||i===6||j===0||j===15?(i+j)%2?gold:'#ac3546':['#3668ae','#4168bc','#5c92c8','#428e9a'][(i*13+j*7+k)%4]
   g.fillRect(6+i*44,4+j*47.5,41,44)
  }
  g.fillStyle=gold;g.beginPath();g.arc(160,219,96,0,2*PI);g.fill()
  for(let i=0;i<4;i++)path('M 48 '+(590+i*32)+' q 40 -30 76 0 t 76 0 t 72 0 v 34 H 48 Z',i%2?'#468a9b':'#345e90')
  if(k===0){
   path('M75 182 Q230 232 213 405 L265 499 L187 455 L137 553 L143 430 Q48 372 75 182Z','#9dbab0')
   path('M76 305 L37 385 L109 361 M200 309 L262 408 L200 375',gold)
   for(let i=0;i<6;i++)path('M'+(112+i*10)+' '+(253+i*27)+'l18 9 -5 16 -18 -9Z',gold,3)
   g.fillStyle=lead;g.beginPath();g.arc(103,239,9,0,PI*2);g.fill()
  }else if(k===1){
   path('M65 503 L224 186 L246 189 L87 523 Z M68 474 L117 498 L81 562 L38 551Z',gold)
   path('M38 389 Q137 492 281 373 Q264 534 169 532 Q72 547 38 389Z','#b94d31')
   path('M47 417 Q168 517 278 399',null,10)
  }else if(k===2){
   path('M142 637 L154 179 L182 186 L187 637Z','#864b34')
   for(let j=0;j<4;j++){
    const x=81+j*15,y=185+j*94
    path('M160 '+y+' L'+(160-x)+' '+(y+145)+' L160 '+(y+116)+' L'+(160+x)+' '+(y+151)+' Z',j%2?'#328365':'#245849')
   }
  }else{
   path('M160 112 V220 M69 296 L160 202 L253 296 Z M85 537 H240 L258 587 H63 Z',gold,10)
   path('M84 304 H236 L214 530 H104Z','#f7ad44')
   path('M151 512 Q94 459 172 358 Q162 421 188 428 Q223 507 151 512Z','#fff7c6')
  }
  for(let i=1;i<7;i++)path('M'+(5+i*44)+' 0v768',null,3)
  for(let j=1;j<16;j++)path('M0 '+(3+j*47.5)+'h320',null,3)
  g.restore()
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 materials.leadlight=new T.MeshBasicMaterial({name:'Leaded glass',map})
 materials.leadlight.color=materials.stained.color
 materials.sunpatch=new T.MeshBasicMaterial({name:'Nave sunlight',map,transparent:true,opacity:.59,blending:T.AdditiveBlending,depthWrite:false})
 materials.sunpatch.color=materials.shaft.color
}
export function light(b,i){
 const p=i/4+.002,q=p+.246,uv=[p,.008,q,.008,q,.992,p,.992]
 b.face('leadlight',0xffffff,[-1.13,1.64,0],[1.13,1.64,0],[1.13,7.15,0],[-1.13,7.15,0],1,uv)
 b.face('sunpatch',0xffffff,[-.3,.016,8.4],[2.1,.016,8.4],[1.1,.016,.5],[-1.1,.016,.5],1,uv)
}
export function ceiling(m,k,W,D,H){
 const y=H-.077
 if(k==='church'){
  m.box('plain',0x254b68,0,y,0,W*2,.082,D*2)
  for(let j=-20;j<=20;j++)m.box('oak',0x345776,j*.55,y-.04,0,.035,.057,D*2)
  for(let j=-8;j<=8;j++)for(let i=-12;i<=12;i++){
   const star=m.at(j*1.26,y-.066,i*1.29)
   for(let v=0;v<8;v++){
    const a=v*PI/4,r=v%2?.058:.21
    const pt=(a,r)=>[r*cos(a),0,r*sin(a)]
    star.face('brass',brass,[0,0,0],pt(a,r),pt(a+PI/4,v%2?.21:.058))
   }
  }
 }else if(k==='theatre'){
  m.box('plain',0x73453d,0,y,0,W*2,.1,D*2)
  for(let x=-14;x<=14;x+=4)for(let z=-8;z<=8;z+=4){
   m.box('oak',oak,x,y-.22,z,3.88,.25,3.88)
   m.box('plain',brass,x,y-.25,z,3.51,.073,3.51)
   m.box('plain',0x244153,x,y-.27,z,3.39,.064,3.39)
   m.round('brass',brass,x,y-.38,z,.58,.14,.82,12)
  }
 }else m.box('plain',lime,0,y,0,W*2,.1,D*2)
}
