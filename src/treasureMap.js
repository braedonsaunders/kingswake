import {hoards} from '../shared/treasure.js'
import {hash} from './timbers.js'
const {sin,cos,PI,floor,abs,min,max,hypot}=Math

// Somebody's drawing of a piece of shore, in ink on a page that has been wet.
// The coast in it is the real one. That is the whole trick.
export function drawTreasure(canvas,id,chart,done){
 const h=hoards[id],W=canvas.width,H=canvas.height,c=canvas.getContext('2d'),seed=[...id].reduce((a,k)=>a*31+k.charCodeAt(0)|0,7)%997
 const k=2*h.r/W,cx=h.x+(hash(seed,1)-.5)*h.r*.8,cz=h.z+(hash(seed,2)-.5)*h.r*.5,X=x=>(x-cx)/k+W/2,Z=z=>(z-cz)/k+H/2
 const rough=(x,y,s=1)=>[x+(hash(x*.7,y*.3+seed)-.5)*s,y+(hash(y*.9,x*.4+seed)-.5)*s]
 // --- the page
 const im=c.createImageData(W,H),D=im.data
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const q=4*(j*W+i),e=min(i,j,W-1-i,H-1-j),n=.5+.25*sin(i*.021+sin(j*.017)*2.1+seed)+.25*sin(j*.029+sin(i*.013)*1.7),g=hash(i,j),burn=max(0,1-e/(26+18*n))**2,fold=abs(i-W/2)<1.2||abs(j-H/2)<1.1?.9:1,v=(.9+.1*n+.05*(g-.5)-.55*burn)*fold
  D[q]=236*v;D[q+1]=214*v*(1-.1*burn);D[q+2]=168*v*(1-.25*burn);D[q+3]=255
 }
 // --- soundings on a coarse grid, and the lines where they cross a level
 const S=3,nx=floor(W/S)+1,ny=floor(H/S)+1,f=new Float32Array(nx*ny)
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)f[j*nx+i]=chart.fast(cx+(i*S-W/2)*k,cz+(j*S-H/2)*k)
 const at=(i,j)=>f[min(ny-1,j)*nx+min(nx-1,i)]
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=at(floor(i/S),floor(j/S));if(v>=0)continue;const q=4*(j*W+i),a=.2*Math.exp(v*.35)+.08;D[q]*=1-a*1.25;D[q+1]*=1-a*.55;D[q+2]*=1-a*.12}
 c.putImageData(im,0,0)
 const lines=(level,colour,width,wob)=>{
  c.strokeStyle=colour;c.lineWidth=width;c.lineCap='round';c.beginPath()
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
   const a=at(i,j)-level,b=at(i+1,j)-level,d=at(i+1,j+1)-level,e=at(i,j+1)-level,p=[]
   if(a*b<0)p.push([i+a/(a-b),j]);if(b*d<0)p.push([i+1,j+b/(b-d)]);if(e*d<0)p.push([i+e/(e-d),j+1]);if(a*e<0)p.push([i,j+a/(a-e)])
   if(p.length>1){c.moveTo(...rough(p[0][0]*S,p[0][1]*S,wob));c.lineTo(...rough(p[1][0]*S,p[1][1]*S,wob))}
  }
  c.stroke()
 }
 lines(-2.6,'rgba(74,66,60,.16)',.8,.6);lines(-1.5,'rgba(70,58,48,.24)',.9,.6);lines(-.7,'rgba(64,50,40,.36)',1,.6);lines(0,'#3a2417',2.3,.7)
 // --- trees where there is land, and hills behind them
 c.lineWidth=1.1
 for(let n=0;n<620;n++){const x=W*hash(n,seed+3),y=H*hash(n,seed+4),v=at(floor(x/S),floor(y/S));if(v<1.4||hypot(x-X(h.x),y-Z(h.z))<26||x<22||y<22||x>W-22||y>H-22)continue
  const s=4+3*hash(n,seed+5);c.strokeStyle='rgba(58,40,24,.62)';c.beginPath()
  if(v>16&&n%3===0){c.moveTo(x-s*1.6,y+s*.7);c.quadraticCurveTo(x-s*.2,y-s*1.5,x+s*1.6,y+s*.7);c.moveTo(x+s*.2,y-s*.4);c.lineTo(x+s*.9,y+s*.5)}
  else{c.moveTo(x,y+s*.7);c.lineTo(x,y-s);for(const t of [0,.45,.9]){c.moveTo(x-s*(.25+t*.5),y-s*.5+t*s);c.lineTo(x,y-s*.9+t*s);c.lineTo(x+s*(.25+t*.5),y-s*.5+t*s)}}
  c.stroke()}
 // --- something in the deep part, for company
 {let best=[W*.2,H*.75,0];for(let n=0;n<240;n++){const x=70+(W-140)*hash(n,seed+6),y=54+(H-108)*hash(n,seed+7),v=min(at(floor(x/S),floor(y/S)),at(floor((x+34)/S),floor(y/S)),at(floor((x-34)/S),floor(y/S)),at(floor(x/S),floor((y+18)/S)),at(floor(x/S),floor((y-22)/S)))-.006*hypot(x-W/2,y-H/2)*-1*0;if(v<best[2])best=[x,y,v]}
  const [x,y,v]=best;if(v<-1.2){c.save();c.translate(x,y);c.scale(seed%2?1:-1,1);c.strokeStyle='rgba(58,40,24,.78)';c.lineWidth=1.7;c.beginPath();c.moveTo(-34,3);c.quadraticCurveTo(-38,-13,-29,-17);c.quadraticCurveTo(-20,-20,-20,-9);c.quadraticCurveTo(-20,3,-14,3);c.moveTo(-9,3);c.quadraticCurveTo(-2,-14,6,3);c.moveTo(12,3);c.quadraticCurveTo(18,-9,24,3);c.moveTo(29,3);c.quadraticCurveTo(33,-8,38,-11);c.lineTo(34,-4);c.moveTo(38,-11);c.lineTo(40,-3);c.moveTo(-31,-15);c.lineTo(-40,-12);c.moveTo(-31,-13);c.lineTo(-38,-9);c.stroke();c.beginPath();c.arc(-27,-14,1.3,0,7);c.fillStyle='#3a2417';c.fill();c.strokeStyle='rgba(58,40,24,.4)';c.lineWidth=1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-42+i*18,7+i%2*3);c.quadraticCurveTo(-37+i*18,4+i%2*3,-32+i*18,7+i%2*3);c.stroke()}c.restore()}}
 // --- a rose, and a bar for the distance
 {const x=W-52,y=52;c.save();c.translate(x,y);c.strokeStyle=c.fillStyle='#4a2c18';c.lineWidth=1.2;for(let i=0;i<8;i++){c.save();c.rotate(i*PI/4);const L=i%2?13:25;c.beginPath();c.moveTo(0,-L);c.lineTo(4,-5);c.lineTo(0,0);c.closePath();c.fill();c.beginPath();c.moveTo(0,-L);c.lineTo(-4,-5);c.lineTo(0,0);c.closePath();c.stroke();c.restore()}c.font='600 13px Cinzel, Georgia, serif';c.textAlign='center';c.fillText('N',0,-29);c.restore()}
 // --- the way in, and the cross
 {const x=X(h.x),y=Z(h.z);let shore=null;for(let r=1;r<90&&!shore;r++)for(let a=0;a<24;a++){const u=x+r*S*cos(a*PI/12),v=y+r*S*sin(a*PI/12);if(at(floor(u/S),floor(v/S))<-.5){shore=[u+16*cos(a*PI/12),v+16*sin(a*PI/12)];break}}
  if(shore){c.setLineDash([5,6]);c.strokeStyle='#7a2415';c.lineWidth=1.8;c.beginPath();c.moveTo(...shore);c.quadraticCurveTo((shore[0]+x)/2+12,(shore[1]+y)/2-10,x,y);c.stroke();c.setLineDash([])}
  c.strokeStyle='#8f1f12';c.lineWidth=4.2;c.beginPath();c.moveTo(x-10,y-9);c.quadraticCurveTo(x,y+1,x+11,y+10);c.moveTo(x+10,y-10);c.quadraticCurveTo(x+1,y,x-9,y+11);c.stroke()}
 for(let i=0;i<3;i++){const x=W*hash(i,seed+8),y=H*hash(i,seed+9),r=14+22*hash(i,seed+10),g=c.createRadialGradient(x,y,r*.7,x,y,r);g.addColorStop(0,'rgba(110,70,30,.05)');g.addColorStop(.86,'rgba(110,70,30,.16)');g.addColorStop(1,'rgba(110,70,30,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 if(done){c.save();c.translate(W/2,H/2);c.rotate(-.2);c.strokeStyle=c.fillStyle='rgba(120,30,18,.66)';c.lineWidth=4;c.font='700 46px Cinzel, Georgia, serif';c.textAlign='center';c.strokeRect(-122,-40,244,62);c.fillText('FOUND',0,8);c.restore()}
}
