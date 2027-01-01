import {asset} from './asset.js'
import {degrees} from './navyChart.js'
import {places} from '../shared/gazetteer.js'
import {hoards} from '../shared/treasure.js'
import {hash} from './timbers.js'
const {sin,cos,PI,floor,abs,min,max,hypot}=Math

// A pencil rubbing of the game view. Keep the silhouette, strokes along
// the dark edges and a few horizontal hatch marks where the water starts.
function seascape(c,h,done){
 const image=new Image()
 image.onload=()=>{
  const panel=document.createElement('canvas'),w=panel.width=568,H=panel.height=226
  const ctx=panel.getContext('2d')
  ctx.drawImage(image,0,0,800,318,0,0,w,H)
  const pix=ctx.getImageData(0,0,w,H),D=pix.data,light=new Float32Array(w*H)
  for(let j=0;j<light.length;j++)light[j]=(D[4*j]+2*D[4*j+1]+D[4*j+2])/4
  for(let y=0;y<H;y++)for(let x=0;x<w;x++){
   const i=y*w+x,d=light[i],n=hash(x,y)
   const edge=max(abs(d-light[i-1]),abs(d-light[i-w]),abs(d-light[i+1]),abs(d-light[i+w]))/(30+d)
   const pen=min(1,edge*2.6+max(0,1-d/164)*(sin((y>166?y:x+y*.74)*2+n)>.13?.66:.13))
   const fade=min(1,min(x,w-1-x,y,H-1-y)/(6+14*n))
   D[4*i]=57;D[4*i+1]=32;D[4*i+2]=15;D[4*i+3]=255*pen*fade
  }
  ctx.putImageData(pix,0,0)
  c.drawImage(panel,36,77)
  if(done)stamp(c)
 }
 image.src=asset('/treasure/'+h.view+'.webp')
}
// The little passenger drew the people before she drew the shore.
// Put the family across the join so the two halves of the rope meet.
function passengers(c){
 c.save();c.strokeStyle='#492817';c.lineWidth=3.4
 c.lineCap='round';c.lineJoin='round'
 const draw=d=>c.stroke(new Path2D(d))
 draw('M117 218 L155 213 L165 184 L181 176 L190 187 L171 192 L169 222 L124 228 Z M119 219 L110 205 M130 227 L126 249 L119 250 M154 225 L163 249 L168 249 M170 180 Q159 170 160 160 M177 178 Q169 162 174 156 M177 194 L181 204 L184 191')
 draw('M167 200 Q192 225 223 193 M230 242 L248 205 L265 240 Z M241 242 L238 256 M254 241 L260 256 M250 212 L222 193 M252 212 L278 193 M236 194 Q227 190 222 202 M260 192 Q272 184 276 198')
 draw('M277 193 L299 181 L338 182 L356 194 M310 206 L305 241 L297 242 M324 206 L333 239 L341 239 M303 183 L299 213 L339 212 L334 182 M298 153 L339 149 M305 152 L307 139 L331 137 L335 149')
 for(const [x,y,r] of [[248,193,13],[319,164,16]]){c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke()}
 c.fillStyle=c.strokeStyle
 for(const [x,y] of [[178,185],[243,191],[251,190],[313,163],[323,161]]){c.beginPath();c.arc(x,y,2.3,0,2*PI);c.fill()}
 draw('M243 198 Q247 203 254 197 M303 166 L314 192 L319 185 L324 191 L335 165 M308 171 L331 169 M314 173 L316 184 M322 171 L323 181')
 draw('M496 219 L507 136 L514 121 L519 138 L505 220 Z M485 219 L521 223 M500 221 L497 241 M493 242 L497 250 L502 243 Z')
 c.restore()
}
function stamp(c){
 c.save();c.translate(320,210);c.rotate(-.2);c.strokeStyle=c.fillStyle='rgba(120,30,18,.66)';c.lineWidth=4;c.font='700 46px Cinzel, Georgia, serif';c.textAlign='center';c.strokeRect(-122,-40,244,62);c.fillText('FOUND',0,8);c.restore()
}
function letter(c,s,y,size=25,colour='#492b19'){
 c.textAlign='center';c.font='italic '+size+'px Lora, Georgia, serif';c.fillStyle=colour;c.fillText(s,320,y,552)
}
function courses(c,h){
 const marks=h.bearings.map(name=>places.find(p=>p.name===name))
 const span=max(...marks.map(p=>hypot(p.x-h.x,p.z-h.z)))
 for(const [i,p] of marks.entries()){
  const a=Math.atan2(h.x-p.x,p.z-h.z)
  const x=320+(p.x-h.x)*116/span,y=204+(p.z-h.z)*116/span
  c.strokeStyle=c.fillStyle=i?'#862c15':'#263e44';c.lineWidth=2
  c.beginPath();c.arc(x,y,5,0,2*PI);c.fill()
  c.beginPath();c.moveTo(x,y);c.lineTo(320+sin(a)*78,204-cos(a)*78);c.setLineDash([6,5]);c.stroke();c.setLineDash([])
  letter(c,'From '+p.name+'   ·   '+degrees(a),i?378:57,28,c.fillStyle)
 }
}

// Somebody's drawing of a piece of shore, in ink on a page that has been wet.
// The coast in it is the real one. That is the whole trick.
export function drawTreasure(canvas,id,chart,done,open=true,slips=[],wing){
 const h=hoards[id],W=canvas.width,H=canvas.height,c=canvas.getContext('2d'),seed=[...id].reduce((a,k)=>a*31+k.charCodeAt(0)|0,7)%997
 const k=2*h.r/W,cx=h.x+(hash(seed,1)-.5)*h.r*.8,cz=h.z+(hash(seed,2)-.5)*h.r*.5,X=x=>(x-cx)/k+W/2,Z=z=>(z-cz)/k+H/2
 const rough=(x,y,s=1)=>[x+(hash(x*.7,y*.3+seed)-.5)*s,y+(hash(y*.9,x*.4+seed)-.5)*s]
 // --- the page
 const im=c.createImageData(W,H),D=im.data
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const q=4*(j*W+i),e=min(i,j,W-1-i,H-1-j),n=.5+.25*sin(i*.021+sin(j*.017)*2.1+seed)+.25*sin(j*.029+sin(i*.013)*1.7),g=hash(i,j),burn=max(0,1-e/(26+18*n))**2,fold=abs(i-W/2)<1.2||abs(j-H/2)<1.1?.9:1,v=(.9+.1*n+.05*(g-.5)-.55*burn)*fold
  D[q]=236*v;D[q+1]=214*v*(1-.1*burn);D[q+2]=168*v*(1-.25*burn);D[q+3]=255
 }
 if(h.slip!=null&&done||id==='fare'&&!open){
  c.putImageData(im,0,0)
  letter(c,'Fare received in full',60,31)
  for(let i=0;i<4;i++){
   const x=99+i*110
   c.save();c.beginPath();c.rect(x,83,108,244)
   c.strokeStyle='#916233';c.lineWidth=1;c.setLineDash([3,6]);c.stroke();c.clip()
   if(slips.includes(i)){
    c.setLineDash([]);c.strokeStyle='#53382a';c.lineWidth=4
    c.beginPath();c.moveTo(88,121);c.lineTo(276,108);c.lineTo(288,118);c.lineTo(414,115);c.lineTo(421,250);c.lineTo(469,249);c.lineTo(476,169);c.lineTo(549,162);c.stroke()
    for(let u=0;u<8;u++){c.beginPath();c.moveTo(106+u*59,269);c.quadraticCurveTo(134+u*59,287,165+u*59,269);c.stroke()}
    c.strokeStyle='#912819';c.beginPath();c.moveTo(127,264);c.bezierCurveTo(158,281,333,279,452,218);c.stroke()
    passengers(c)
    c.fillStyle='#482e16';c.fillText(['Call','Milk','Cheese','Sword'][i],x+54,317,97)
   }
   c.restore()
  }
  letter(c,slips.length===4?'Take these to the watch at High-Anchor':slips.length+' of 4 receipts',375,24,'#892517')
  return
 }
 if(h.view||h.verse||h.bearings||!open&&(h.night||h.noon)){
  c.putImageData(im,0,0)
  if(h.view){
   letter(c,'From the water',59,24)
   letter(c,'From my seat to the box, 47 m',358)
   return seascape(c,h,done)
  }
  if(h.verse){
   letter(c,'❧',89,48,'#832c17')
   h.text.split(' / ').forEach((s,i)=>letter(c,s,145+i*47,28))
   letter(c,'—   •   —',366,26,'#832c17')
  }else if(h.bearings)courses(c,h)
  else{
   letter(c,h.noon?'☀':'☾',175,82)
   letter(c,h.noon?'By the shortest shadow':'While the owl keeps watch',248,28)
   letter(c,h.noon?'11 in the morning to 1 in the afternoon':'9 at night to 4 in the morning',299,21)
  }
  if(done)stamp(c)
  return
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
 if(!wing||open){const x=X(h.x),y=Z(h.z);let shore=null;for(let r=1;r<90&&!shore;r++)for(let a=0;a<24;a++){const u=x+r*S*cos(a*PI/12),v=y+r*S*sin(a*PI/12);if(at(floor(u/S),floor(v/S))<-.5){shore=[u+16*cos(a*PI/12),v+16*sin(a*PI/12)];break}}
  if(shore){c.setLineDash([5,6]);c.strokeStyle='#7a2415';c.lineWidth=1.8;c.beginPath();c.moveTo(...shore);c.quadraticCurveTo((shore[0]+x)/2+12,(shore[1]+y)/2-10,x,y);c.stroke();c.setLineDash([])}
  c.strokeStyle='#8f1f12';c.lineWidth=4.2;c.beginPath();c.moveTo(x-10,y-9);c.quadraticCurveTo(x,y+1,x+11,y+10);c.moveTo(x+10,y-10);c.quadraticCurveTo(x+1,y,x-9,y+11);c.stroke()}
 for(let i=0;i<3;i++){const x=W*hash(i,seed+8),y=H*hash(i,seed+9),r=14+22*hash(i,seed+10),g=c.createRadialGradient(x,y,r*.7,x,y,r);g.addColorStop(0,'rgba(110,70,30,.05)');g.addColorStop(.86,'rgba(110,70,30,.16)');g.addColorStop(1,'rgba(110,70,30,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 if(h.half&&!open){
  c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.beginPath()
  const right=wing==='right',edge=right?0:W
  c.moveTo(edge,0);c.lineTo(edge,H)
  for(let i=0;i<=70;i++)c.lineTo((wing?308:181)+hash(i,seed)*23,H-i*6)
  c.closePath();c.fill();c.restore()
  c.save();c.translate(right?352:wing?288:118,209);c.rotate(-PI/2);c.translate(-320,0)
  letter(c,'One wing missing',0,23,'#831c12');c.restore()
 }
 if(done)stamp(c)
}
