// How many points the world is drawn with, before it is resolved to the screen.
// It starts from what a chip of the sort can surely do, goes up a step while
// every frame is in time, and back down when they are not. A step up that was
// too much is remembered for a few minutes. When fewer points do not help, the
// points were not what it was waiting for, and they are given back.
const {min,max,sqrt}=Math
const starts={low:640000,balanced:2150000,high:3900000},tops={low:830000,balanced:4600000,high:8300000},least=900000
export const strongChip=name=>/\bM\d+ (Pro|Max|Ultra)\b|RTX (30[6-9]0|40[6-9]0|50[6-9]0|[2-9]000\b)|RX (6[7-9]|7[6-9]|9)\d\d/i.test(name||'')
export function pictureSize({have,quality='balanced',strong=false,from=0,modest=false}){
 const as=pixels=>min(1,sqrt(pixels/have)),top=as(tops[quality]),floor=quality==='low'?as(starts.low)*.8:min(top,as(modest?650000:least))
 let scale=max(floor,min(top,as(from||(strong&&quality!=='low'?tops[quality]:modest?1350000:starts[quality]))))
 let slow=0,n=0,time=0,wait=1.6,clock=0,good=0,easy=false
 // The size that was too much, and until when that is believed.
 let lid=Infinity,until=0,raised=0,down=null,idle=0
 const set=(to,rest)=>{const was=scale;scale=max(floor,min(top,to));wait=scale===was?0:rest;return scale!==was}
 return {
  get scale(){return scale},get pixels(){return scale*scale*have},get easy(){return easy},
  step(dt){
   clock+=dt;if(wait>0){wait-=dt;return scale}
   time+=dt;n++;if(dt>.0225)slow++
   // A second and a half to judge by, less when it is really bad.
   if(time<1.65&&!(time>.8&&time/n>.04))return scale
   const mean=time/n,late=slow>n*.4,fine=slow<n*.03&&mean<.0186;slow=n=time=0;easy=false
   if(clock>until)lid=Infinity
   if(late){
    good=0
    if(raised){lid=scale;until=clock+240;const back=raised;raised=0;set(back,1.2);return scale}
    if(clock<idle)return scale
    if(down&&down.steps>=2&&mean>down.mean*.93){const back=down.from;down=null;idle=clock+90;set(back,1.2);return scale}
    down??={from:scale,mean,steps:0};down.steps++
    set(scale*.88,.8)
   }else{
    down=null
    if(!fine){good=0;raised=0;return scale}
    raised=0
    if(++good<2)return scale
    good=0
    const next=min(top,scale*1.1)
    if(next>scale+1e-4){if(next<lid-1e-4){raised=scale;set(next,.5)}}
    else easy=true
   }
   return scale
  }
 }
}
