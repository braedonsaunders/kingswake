import * as T from 'three'
import {streetRandom} from '../shared/streets.js'

// The same four sprays serve every close tree. Leave air beyond the last
// needle and leaf so that even a branch against the sky has a broken edge.
let tile
export function needles(){
 if(tile)return tile
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1536
 const c=canvas.getContext('2d'),rand=streetRandom(322),{sin,cos}=Math
 c.scale(.75,.75)
 c.lineCap='round'
 function line(x,y,a,len,w,color){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y)
  c.lineTo(x+len*sin(a),y+len*cos(a));c.stroke()
 }
 function shoot(x,y,a,t){
  const len=60+rand()*49
  line(x,y,a,len,5,'#786346')
  for(let i=0;i<20;i++){
   const f=rand(),b=a+(rand()-.5)*2.55
   const X=x+f*len*sin(a),Y=y+f*len*cos(a)
   const light=18+9*t+f*6+rand()*14
   for(let j=-2;j<=2;j++){
    line(X,Y,b+.14*j,36+42*rand(),2+2*rand(),`hsl(${80+rand()*28},22%,${light+j}%)`)
   }
  }
 }
 function leaf(x,y,a,kind,t){
  const size=37+rand()*24
  c.save();c.translate(x,y);c.rotate(-a);c.scale(size*(.54+.46*rand()),size)
  const l=26+8*t+rand()*17
  c.fillStyle=`hsl(${68+rand()*22},31%,${l}%)`
  c.beginPath()
  if(kind===2){
   for(const sign of [1,-1]){
    c.save();c.scale(sign,1)
    c.moveTo(0,0)
    for(const [u,v] of [[.61,.05],[.53,.27],[.94,.63],[.44,.59],[.53,.99],[.26,.95],[0,1.48]])c.lineTo(u,v)
    c.restore()
   }
  }else if(kind===1){
   c.moveTo(0,0);c.quadraticCurveTo(1.26,.29,0,1.64);c.quadraticCurveTo(-1.26,.29,0,0)
  }else{
   c.moveTo(0,0);c.bezierCurveTo(1.14,-.12,.76,1.02,0,1.32);c.bezierCurveTo(-.76,1.02,-1.14,-.12,0,0)
  }
  c.fill()
  line(0,-.2,0,1.4,.043,'#dad59490')
  for(let i=1;i<=3;i++)for(const s of [-1,1])line(0,.2*i,s*.92,.49,.023,'#dfdea470')
  c.restore()
 }
 for(let kind=0;kind<4;kind++){
  c.save();c.translate(kind%2*1024,kind>1?1024:0)
  line(512,0,0,826,kind?6:10,'#70563b')
  for(let i=0;i<16;i++){
   const t=i/16,a=(i%2?1:-1)*(.79+.51*rand()),len=(.75+.25*rand())*(325-218*t*t),y=62+t*751
   line(512,y,a,len,kind?4:7,'#785f44')
   for(let j=1;j<=5;j++){
    const r=len*j/5,X=512+sin(a)*r,Y=y+cos(a)*r,b=a+(j%2?.83:-.83)
    if(kind){
     line(X,Y,b,48,3,'#735a37')
     leaf(X+sin(b)*43,Y+cos(b)*43,b+.45*rand(),kind,t)
    }else shoot(X,Y,b,t)
   }
  }
  if(kind)leaf(512,826,.2,kind,1)
  else shoot(512,826,0,1)
  c.restore()
 }
 tile=new T.CanvasTexture(canvas);tile.flipY=false;tile.anisotropy=2;tile.colorSpace=T.SRGBColorSpace
 return tile
}
