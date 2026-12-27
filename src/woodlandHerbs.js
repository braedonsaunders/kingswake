import {streetRandom} from '../shared/streets.js'
import {paint,stroke,tau} from './wildPlants.js'

const {sin,cos,min,max,abs,floor}=Math

// A square holds a stand, not an individual blade. Narrow strokes sharing
// a darker root keep their value when they fall below a pixel on the shore.
export function herbs(){
 const rand=streetRandom(341398)
 const S=256
 const map=paint(S*4,S*4,c=>{
  function oval(x,y,w,h,a,tint){
   c.fillStyle=tint
   c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
  }
  function blade(x,y,dx,h,w,tint){
   c.beginPath();c.moveTo(x-w,y)
   c.quadraticCurveTo(x+dx*.33-w,y-h*.81,x+dx,y-h)
   c.quadraticCurveTo(x+dx*.29+w,y-h*.78,x+w,y)
   c.fillStyle=tint;c.fill()
  }
  function grass(k){
   const long=k===12||k===13,straw=k===1||k===2
   const count=k===2?22:long?52:69
   for(let i=0;i<count;i++){
    const t=2*rand()-1,x=128+t*(long?34:79)
    const h=(.31+.69*rand())*(1-.48*abs(t))*(k===2||k===13?153:241)
    const dx=max(6-x,min(250-x,t*(long?81:40)+(rand()-.5)*84))
    const b=c.createLinearGradient(x,255,x+dx,251-h)
    b.addColorStop(0,straw?'#57421a':'#263217')
    b.addColorStop(.44,long?i%3?'#5b6a25':'#476427':straw?'#a48237':k===3?'#497237':'#718535')
    b.addColorStop(1,straw?rand()<.32?'#ffe6a9':'#ceaa64':rand()<.32?'#e5c479':k===3?'#779948':'#b1b757')
    blade(x,254,dx,h,(long?2.1:1)+rand()*1.96,b)
    if(i%5===0)blade(x,252,dx*.95,h,.66,'#fff3b56b')
   }
   if(k===2||k===13)for(let j=0;j<(long?4:12);j++){
    const x=66+rand()*127,y=54+rand()*86,d=(x-128)*.53
    stroke(c,long?'#8e8a44':'#b4a06a',1.74,x,255,x+d,y)
    if(long){
     stroke(c,'#ceac68',1.21,x+d,y,x+d*1.21,y-42)
     c.lineCap='round'
     stroke(c,'#502b1c',7.4,x+d,y,x+d*1.13,y-28)
     stroke(c,'#a46333',2.18,x+d-1.68,y,x+d*1.13-1.68,y-28)
     c.lineCap='butt'
    }else for(let k=0;k<14;k++){
     const s=k%2===1?1:-1
     oval(x+d+s*3+k*.71,y-k*2.76,1.84,6.44,s*.58,k%3?'#c4a569':'#ead59c')
     stroke(c,'#ebdfc2',.74,x+d+s*4+k*.71,y-k*2.76,x+d+s*5+k*.71+3,y-k*2.76-12)
    }
   }
  }
  function fern(k){
   for(let j=-3;j<=3;j++){
    const dx=j*34+rand()*16-8,h=152+rand()*68-abs(j)*27
    const x=t=>128+dx*t**1.49,y=t=>252-h*t-167*t*(1-t)
    for(let i=0;i<28;i++){
     const t=i/28
     stroke(c,k===4?'#859343':'#bf7539',1.8-t,x(t),y(t),x(t+.04),y(t+.04))
     if(i<4)continue
     const slope=Math.atan2(y(t+.035)-y(t),x(t+.035)-x(t))
     for(const s of [-1,1]){
      const a=slope+s*(1.21-rand()*.37)
      const l=(13+11*rand())*(1-t*t),u=cos(a)*l,v=sin(a)*l
      oval(x(t)+u*.51,y(t)+v*.51,l*.54,2.81-1.17*t,a,
       k===4?(t<.34?'#496435':s<0?'#6e923e':'#a0ad4f'):s<0?'#8d522c':'#bd803e')
      stroke(c,'#e8ce7e92',.73,x(t),y(t),x(t)+u,y(t)+v)
     }
    }
   }
  }
  function flowering(k){
   for(let j=0;j<7;j++){
    const x=71+rand()*109,u=x+(x-128)*.52,y=47+rand()*109
    stroke(c,'#525f29',1.95,x,254,u,y)
    for(let i=0;i<9;i++){
     const t=rand()*.84
     const a=x+(u-x)*t,b=254+(y-254)*t
     const dx=(i%2?1:-1)*(17+rand()*23),h=17+rand()*31
     const tint=c.createLinearGradient(a,b,a+dx,b-h)
     tint.addColorStop(0,'#313a13')
     tint.addColorStop(1,i%2?'#748736':'#8d993d')
     c.beginPath();c.moveTo(a,b)
     c.quadraticCurveTo(a+dx*.32,b-h*.96,a+dx,b-h)
     c.quadraticCurveTo(a+dx*.58,b-h*.42,a,b)
     c.fillStyle=tint;c.fill()
     c.beginPath();c.moveTo(a,b)
     c.quadraticCurveTo(a+dx*.41,b-h*.77,a+dx,b-h)
     c.lineWidth=.93;c.strokeStyle='#e1c9748a';c.stroke()
    }
    if(k===6){
     for(let i=0;i<57;i++){
      const t=rand(),r=1.41+2.64*rand()
      oval(u+29*t*(rand()-.5)+11*(1-t),y+42*t-32,r,r*.89,0,i%3?'#e6a628':'#ffd94e')
     }
    }else{
     for(let m=0;m<2;m++){
      const r=6+rand()*8,b=u+rand()*27-14,d=y+rand()*18
      stroke(c,'#636331',1.35,u,y,b,d)
      for(let i=0;i<11;i++){
       const a=i*tau/11
       oval(b+cos(a)*r*.62,d+sin(a)*r*.45,r*.52,r*.17,a,i%3?'#ede5db':'#d2c3d7')
      }
      oval(b,d,r*.38,r*.26,.01,'#efa21c')
     }
    }
   }
  }
  const colors=[
   ['#323e1d','#475d26','#697a29','#8c9a39','#a8b454'],
   ['#232e20','#34482c','#51632e','#677e41','#849753'],
   ['#50341b','#644024','#9b4a24','#c86527','#da8932'],
   ['#471818','#77211c','#9a3423','#c33c1b','#df5423']
  ]
  function thicket(k){
   const leaves=colors[k-8]
   function leaf(x,y,a,l,tone){
    c.save();c.translate(x,y);c.rotate(a)
    c.beginPath();c.moveTo(0,0)
    for(let i=0;i<10;i++){
     const t=i/10
     c.lineTo(l*(i%2?.31:.37)*sin(Math.PI*t),-l*t)
    }
    for(let i=10;i>=0;i--){
     const t=i/10
     c.lineTo(-l*(i%2?.26:.31)*sin(Math.PI*t),-l*t)
    }
    c.closePath()
    c.fillStyle=leaves[tone];c.fill()
    c.clip()
    c.fillStyle='#2512074a';c.fillRect(-l*.5,-l,l*.5,l)
    stroke(c,'#f1d28b88',.68,0,0,0,-l*.91)
    for(let j=1;j<4;j++)for(const s of [-1,1])stroke(c,'#d5ca8c40',.48,0,-l*j*.18,l*.31*s,-l*(.23+j*.17))
    c.restore()
   }
   for(let j=0;j<9;j++){
    const x=88+rand()*76,u=x+(x-128)*.86,y=32+rand()*99
    const warmth=rand()
    stroke(c,k===11?'#762420':'#594026',2.54,x,256,u,y)
    for(let m=0;m<8;m++){
     const t=m/8,side=m%2?1:-1
     const a=x+(u-x)*t,b=256+(y-256)*t
     const dx=side*(17+rand()*34),dy=-23-rand()*27
     stroke(c,k===11?'#782b21':'#635329',1.42,a,b,a+dx,b+dy)
     for(let i=0;i<8;i++){
      const f=.18+i*.106
      const d=a+dx*f,h=b+dy*f
      const angle=Math.atan2(dx,-dy)+(i%2?1:-1)*(1.75-.98*f)*(.74+.39*rand())
      const l=10+rand()*9
      const shade=min(4,(t*1.72+warmth*1.27+.9*f+rand()*1.64-.34)|0)
      leaf(d,h,angle,l,shade)
     }
     if(m>1&&rand()<.3&&k<10)for(let j=0;j<4;j++){
      const d=a+dx*.68+rand()*12,h=b+dy*.68+rand()*11
      oval(d,h,3.16,3.62,0,k===8?'#862318':'#292e4b')
      oval(d-.61,h-.79,2.48,2.73,0,k===8?'#c63517':'#404c7e')
      oval(d-1.41,h-1.51,.92,.83,0,k===8?'#ff9972':'#949cc4')
     }
    }
   }
  }
  function fir(k){
   const lit=['#142e24','#233c2b','#304e32','#4b673a','#687f44','#85974b','#a4a957']
   const lean=k===14?8:-6,X=f=>128+f*f*lean
   stroke(c,'#463424',4.2,128,254,X(.86),49)
   stroke(c,'#594830',1.82,X(.65),100,X(1),16)
   for(let i=0;i<43;i++){
    const f=i/43,s=i%2?-1:1
    const dx=s*(i%3===0?14+rand()*39:71+rand()*38)*(1-.84*f**1.45)
    const y=211-177*f,dy=27-45*f+(rand()-.5)*18
    const bend=(k===14?16:37)*(1-f)
    const at=t=>y+t*dy+bend*t*(1-t)
    const light=.53+f*1.78+1.18*rand()
    for(let j=0;j<16;j++){
     const t=j/16,u=X(f)+dx*t,v=at(t)
     stroke(c,'#394328',2.41-1.29*t,u,v,u+dx/16,at(t+.063))
     const a=s*(6+rand()*15)*(1-.56*f)
     const b=(rand()-.71)*26*(1-.49*f)-2
     for(let h=0;h<11;h++){
      const q=h/11,x=u+q*a,yy=v+q*b
      const l=(4+rand()*9)*(1-.27*q)
      const tone=min(6,max(0,floor(light+1.7*t+1.9*q+rand()-.9)))
      stroke(c,lit[tone],1.8,x,yy,x+s*l,yy+l*(rand()-.77)*1.7)
     }
    }
   }
  }
  for(let k=0;k<16;k++){
   c.save()
   c.translate(S*(k%4),S*(k>>2))
   c.beginPath();c.rect(3,3,250,250);c.clip()
   if(k<4||k===12||k===13)grass(k)
   else if(k<6)fern(k)
   else if(k<8)flowering(k)
   else if(k<12)thicket(k)
   else fir(k)
   c.restore()
  }
 })
 map.name='Shield • understory'
 map.anisotropy=2
 return map
}
