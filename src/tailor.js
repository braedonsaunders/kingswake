// One body for everybody on the lake. It is given a shape, a face is set on it,
// and whatever that person wears is cut to fit: the clothes hang from points of
// the body, so they go wherever it goes and nothing is ever painted on.
// Written by tools/people/build.py out of MakeHuman and Microsoft Rocketbox.
// No three and no page in here: it does its work in a room of its own (tailorShop.js).
import {RIG,BUILD} from './rig.js'
const {min,max,abs,sqrt,hypot,round}=Math
const kinds={i1:Int8Array,u1:Uint8Array,i2:Int16Array,u2:Uint16Array,i4:Int32Array,u4:Uint32Array,f4:Float32Array}
const ss=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
export async function unfold(response){
 const raw=new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),n=new DataView(raw.buffer).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n))),a={}
 for(const [k,[c,at,size]] of Object.entries(meta.arrays))a[k]=new kinds[c](raw.buffer,4+n+at,size)
 return {...meta,a}
}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// The turn that lays the frame (down, forward) of a limb on the frame it is to have.
function turn(d,f,D,F){
 const e=cross(d,f),E=cross(D,F);return [0,1,2].map(r=>[0,1,2].map(c=>D[r]*d[c]+F[r]*f[c]+E[r]*e[c]))
}
const square=(d,f)=>norm(sub(f,d.map(v=>v*dot(d,f))))
// Where a beard sits on a male face, measured from the mouth and eyes.
function beardField(style,x,y,z,mx,my,mz,eyeY){
 const dx=x-mx,dy=y-my,dz=z-mz,ax=abs(dx)
 // Keep the mouth opening clear so lips and speech never clip into whiskers.
 const lip=1-ss(.028,.016,ax)*ss(.0105,.0035,abs(dy))*ss(.032,.014,dz)
 // Tapered arch over the upper lip, narrowing gracefully toward the mouth corners.
 const arch=dy+ax*ax*16,uSpan=min(1,ax/.034),halfH=.0082*(1-.48*uSpan*uSpan)
 const stache=ss(.036,.014,ax)*ss(.013-halfH,.013-halfH+.005,arch)*ss(.013+halfH,.013+halfH-.005,arch)*ss(.040,.020,dz)
 const chin=ss(.033,.014,ax)*ss(-.058,-.036,dy)*ss(-.004,-.014,dy)*ss(.060,.032,dz)
 const conn=ss(.034,.025,ax)*ss(.014,.021,ax)*ss(-.024,-.011,dy)*ss(.013,.003,dy)*ss(.044,.022,dz)
 // Natural lower cheek line sweeping smoothly from mouth corners up to the sideburns.
 const top=.004+ss(.032,.070,ax)*(eyeY-my-.026)
 const neck=ss(.080,.046,dz-max(0,(-.038-dy)*1.55))
 const jaw=ss(.084,.060,ax)*ss(top+.012,top-.010,dy)*ss(-.062,-.038,dy)*ss(.100,.072,dz)*neck
 if(style==='moustache'){const m=stache*lip;return {m,out:.0036*m,drop:.0022*m}}
 if(style==='goatee'){const m=max(stache,chin,conn*.8)*lip;return {m,out:(.0052*chin+.0036*stache+.0026*conn)*lip,drop:(.0055*chin+.002*stache)*lip}}
 if(style==='short'){const m=max(stache,jaw)*lip;return {m,out:(.0062*max(chin,jaw*.70)+.0020*stache)*lip,drop:(.0055*ss(.005,-.038,dy)*ss(.068,.018,ax)*jaw+.0018*stache)*lip}}
 const m=max(stache,jaw)*lip,taper=ss(.068,.016,ax),low=ss(.006,-.038,dy)
 return {m,out:(.0105*low*taper*jaw+.0055*jaw+.0035*stache)*lip,drop:(.0155*low*taper*jaw+.0048*jaw+.0026*stache)*lip}
}
export class Tailor{
 constructor(body){
  this.b=body;const {a,span}=body
  // The neck turns with the head and the chest and nothing else.
  for(const v of body.ring){let h=0,c=0;for(let k=v*4;k<v*4+4;k++){if(a.joint[k]===2)h+=a.weight[k];else c+=a.weight[k]}a.joint.set([2,1,0,0],v*4);a.weight.set([h,255-h,0,0],v*4)}
  this.n=a.joint.length/4;this.base={}
  for(const s of 'mwc')this.base[s]=this.wide(a[s],span[s])
  const used=new Uint8Array(this.n);for(const v of a.at)used[v]=1;this.used=used
 }
 wide(q,span){const o=new Float32Array(q.length),k=span/32767;for(let i=0;i<q.length;i++)o[i]=q[i]*k;return o}
 // A body with this much of everything: fat .6, strong .3, nose -.5 and so on.
 shape(sex,o={},head=null,people){
  const {a,span,axes,fine}=this.b,V=this.base[sex].slice()
  const lay=(k,x)=>{const q=a[sex+'.'+k];if(!q||!x)return;const f=span[sex+'.'+k]/32767*x;for(let i=0;i<q.length;i++)V[i]+=q[i]*f}
  const two=(v,up,down)=>v>0?lay(up,v):v<0&&lay(down,-v)
  two(o.weight||0,'fat','thin');two(o.muscle||0,'strong','slight');two(o.bust||0,'full','flat');lay('old',max(0,o.age||0))
  for(const n of fine){const x=o[n];if(!x)continue;const q=a['f.'+n],at=a['i.'+n],f=span['f.'+n]/32767*x;for(let i=0;i<at.length;i++)for(let k=0;k<3;k++)V[at[i]*3+k]+=q[i*3+k]*f}
  // Draw the back of the neck into the shoulders and thicken the
  // palm about its grip. The same offsets reach the coat and webs.
  if(people==='gral'){
   const [hx,hy,hz]=this.mark(V,'curl1')
   for(let j=0;j<V.length;j+=3){
    const x=abs(V[j]),y=V[j+1],z=V[j+2],hand=ss(.36,.48,x)*ss(.38,.19,y)
    const neck=ss(.37,.68,y)*ss(.24,.095,x),back=ss(.14,.48,y)*ss(.36,.21,x)*ss(.79,.66,y)
    V[j]+=Math.sign(V[j])*(neck*.23*x+hand*.27*(x-hx))
    V[j+1]+=hand*.16*(y-hy)+.024*back*ss(-.075,.067,z)
    V[j+2]+=hand*.28*(z-hz)+back*(.21*z-.024)-.024*neck
   }
  }
  if(!head)return V
  const W=V.slice(),{ni,nd}=head.a,f=head.span.nd/32767;for(let i=0;i<ni.length;i++)for(let k=0;k<3;k++)W[ni[i]*3+k]+=nd[i*3+k]*f
  this.bare=V;return W
 }
 // In a crowd one head fits everybody of a kind: the rim of the neck keeps its
 // shape and only goes up or down with the rest. Says by how much.
 level(V,sex){
  const B=this.base[sex],ring=this.b.ring,d=[0,0,0],R=ring.map(v=>[0,1,2].map(k=>V[v*3+k]));for(const v of ring)for(let k=0;k<3;k++)d[k]+=(V[v*3+k]-B[v*3+k])/ring.length
  const err=ring.map(v=>[0,1,2].map(k=>B[v*3+k]+d[k]-V[v*3+k])),low=min(...R.map(p=>p[1]))-.07
  for(let v=0;v<this.n;v++){
   const x=V[v*3],y=V[v*3+1],z=V[v*3+2];if(y<low||abs(x)>.2)continue
   let W=0,near=9;const e=[0,0,0];R.forEach((p,i)=>{const q=(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2,w=1/(q*q+1e-12);near=min(near,q);W+=w;for(let k=0;k<3;k++)e[k]+=err[i][k]*w})
   const t=1-min(1,sqrt(near)/.07),f=t*t*(3-2*t);for(let k=0;k<3;k++)V[v*3+k]+=e[k]/W*f
  }
  return d
 }
 // Cut the casting hand from the same full-resolution body as the player.
 // Measure from the wrist along the middle finger, thumb upwards.
 palm(sex){
  const v=this.base[sex],mark=n=>this.mark(v,n+'1'),o=mark('hand')
  const z=norm(sub(o,mark('curl'))),x=norm(cross(sub(mark('palm'),mark('little')),z)),y=cross(z,x)
  const p=[],index=[],by=new Map(),full=this.b.a.full
  function vertex(i){
   if(by.has(i))return by.get(i)
   const u=v[3*i]-o[0],w=v[3*i+1]-o[1],h=v[3*i+2]-o[2]
   const along=d=>1000*(d[0]*u+d[1]*w+d[2]*h)
   const a=along(x),b=along(y),c=along(z)
   if(c>29||c< -234||abs(a)>102||abs(b)>105)return -1
   const k=p.length/3;by.set(i,k);p.push(a,b,c)
   return k
  }
  for(let i=0;i<full.length;i+=3){
   const a=vertex(full[i]);if(a<0)continue
   const b=vertex(full[i+1]),c=vertex(full[i+2])
   if(b>=0&&c>=0)index.push(a,b,c)
  }
  return {position:new Float32Array(p),levels:[new Uint16Array(index)]}
 }
 mark(V,n){const l=this.b.marks[n],o=[0,0,0];for(const v of l)for(let k=0;k<3;k++)o[k]+=V[v*3+k]/l.length;return o}
 // For each joint, how to get from this body as it stands to the pose the skeleton rests in.
 rest(V,sex,sole){
  const u=BUILD[sex],M={},put=(n,R,from,to)=>{const m=new Float32Array(16);for(let c=0;c<3;c++)for(let r=0;r<3;r++)m[c*4+r]=R[r][c];for(let r=0;r<3;r++)m[12+r]=to[r]-(R[r][0]*from[0]+R[r][1]*from[1]+R[r][2]*from[2]);m[15]=1;M[n]=m;return m}
  const go=(n,p)=>{const m=M[n];return [0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r])},diag=(x,y,z)=>[[x,0,0],[0,y,0],[0,0,z]],stretch=(R,d,k,w)=>R.map((row,r)=>row.map((v,c)=>{let o=0;for(let j=0;j<3;j++)o+=R[r][j]*((j===c?w:0)+(k-w)*d[j]*d[c]);return o}))
  const neck=this.mark(V,'neck'),hip=mix(this.mark(V,'thigh1'),this.mark(V,'thigh-1'),.5),tall=.6/(neck[1]-hip[1]),w=u.wide,z=neck[2]*.6+hip[2]*.4
  put('hips',diag(w,tall,w),[0,hip[1],z],[0,.94,0]);M.chest=M.hips
  const top=go('chest',neck);put('head',diag(u.head,u.head,u.head),neck,[top[0],1.54,top[2]])
  for(const s of [-1,1]){
   const P=n=>this.mark(V,n+s),hipAt=P('thigh'),knee=P('calf'),ankle=P('foot'),toe=P('toe'),x=RIG.thigh[0]*s,out=(abs(hipAt[0])*w-RIG.thigh[0])*s
   const down=[0,-1,0],ahead=[0,0,-1],limb=(n,a,b,A,B,f,F,wide)=>{const d=norm(sub(b,a)),D=norm(sub(B,A)),k=hypot(...sub(B,A))/hypot(...sub(b,a));put(n,stretch(turn(d,square(d,f),D,square(D,F)),d,k,wide),a,A)}
   const Q=[x+out,.94,0],K=[x+out*.5,.51,0],A=[x,.08,0];limb('thigh'+s,hipAt,knee,Q,K,ahead,ahead,w);limb('calf'+s,knee,ankle,K,A,ahead,ahead,w)
   const fwd=norm([toe[0]-ankle[0],0,toe[2]-ankle[2]]),to=norm([s*.12,0,-1]),R=turn(down,fwd,down,to),ky=.08/max(.03,ankle[1]-sole);put('foot'+s,R.map((row,r)=>row.map((v,c)=>r===1?(c===1?ky:0):v*w*(sex==='c'?.92:.97))),ankle,A)
   const sh=P('arm'),el=P('elbow'),wr=P('hand'),kn=P('curl'),ti=P('tip'),off=(abs(sh[0])*w-u.shoulder-u.tuck)*s,S=[u.shoulder*s+off,1.46-u.drop,0],E=[u.shoulder*s+off*.3,1.15,0],H=[u.shoulder*s,.88,0]
   // The thumb goes in front: the hand hangs with its palm to the thigh.
   const across=sub(P('palm'),P('little')),dh=norm(sub(kn,wr)),df=norm(sub(wr,el)),fa=square(dh,across),d0=norm(sub(el,sh)),rested=turn(df,square(df,[0,0,-1]),down,ahead),half=norm(mix(square(df,[0,0,-1]),square(df,across),.55))
   limb('arm'+s,sh,el,S,E,[0,0,-1],ahead,w);{const d=df,k=hypot(...sub(H,E))/hypot(...sub(wr,el)),D=norm(sub(H,E));put('elbow'+s,stretch(turn(d,square(d,half),D,square(D,ahead)),d,k,w),el,E)}
   const g=w*(sex==='c'?.9:.95),flat=turn(dh,fa,down,ahead).map(r=>r.map(v=>v*g));put('hand'+s,flat,wr,H);put('curl'+s,flat,kn,[H[0],u.curl,0]);put('tip'+s,flat,ti,[H[0],u.tip,0])
  }
  this.rests=M;return M
 }
 // Which parts of a gown are its sleeves, found by going along the cloth: the tip of
 // a long sleeve hangs nearer to somebody's hip than to their wrist.
 sleeves(g,P,m,arms,hip){
  if(g.sleeve)return g.sleeve
  const {t0:t,weld:w,by}=g.a,next=Array.from({length:m},()=>[]),o=new Int8Array(m),todo=[];for(let i=0;i<t.length;i+=3)for(let j=0;j<3;j++){const p=w[t[i+j]],q=w[t[i+(j+1)%3]];next[p].push(q);next[q].push(p)}
  for(let i=0;i<m;i++){const n=w[i],v=arms(by[i])?1:abs(P[i*3])<hip?-1:0;if(v&&!o[n]){o[n]=v;todo.push(n)}}
  for(let k=0;k<todo.length;k++)for(const q of next[todo[k]])if(!o[q]){o[q]=o[todo[k]];todo.push(q)}
  return g.sleeve=Int8Array.from(w,n=>o[n])
 }
 // Cloth goes from one high place to the next and does not follow what lies between.
 // How far out it is all round the chest is written down on a grid; every row of it is
 // drawn tight as a string would be, and down the front it hangs from where it is furthest out.
 span({P,m,g:{a:{by},meta}},V){
  const {a}=this.b,knit=['top','over'].includes(meta.kind)&&!meta.wide,trunk=i=>{const v=by[i]*4;let t=0;for(let k=0;k<4;k++)if(a.joint[v+k]<2)t+=a.weight[v+k];return t>140},Y=n=>V[this.b.marks[n][0]*3+1],top=Y('arm1')+.03,low=mix([Y('thigh1')],[top],.4)[0],A=60,H=34,step=(top-low)/H,zc=V[this.b.marks.thigh1[0]*3+2],turn=i=>(Math.atan2(P[i*3],-(P[i*3+2]-zc))/Math.PI+1)*A/2,ang=q=>((q+.5)*2/A-1)*Math.PI
  let R=new Float32Array(A*H)
  for(let i=0;i<m;i++){const h=(top-P[i*3+1])/step|0,q=turn(i)|0;if(P[i*3+1]>top||h>=H||q<12||q>47||!trunk(i))continue;R[h*A+q]=max(R[h*A+q],hypot(P[i*3],P[i*3+2]-zc))}
  // A place where no point fell has what its neighbours have.
  for(let n=0;n<2;n++){const E=R.slice();for(let h=0;h<H;h++)for(let q=13;q<47;q++)if(!R[h*A+q]){const l=[R[h*A+q-1],R[h*A+q+1],h?R[(h-1)*A+q]:0,h<H-1?R[(h+1)*A+q]:0].filter(Boolean);if(l.length>1)E[h*A+q]=l.reduce((u,v)=>u+v)/l.length}R=E}
  const soft=(D,n)=>{for(;n--;){const E=D.slice();for(let h=1;h<H-1;h++)for(let q=13;q<47;q++){let v=0,w=0;for(let y=-1;y<2;y++)for(let e=-1;e<2;e++){const r=D[(h+y)*A+q+e],f=(2-abs(y))*(2-abs(e));if(r){v+=r*f;w+=f}}if(w)E[h*A+q]=v/w}D=E}return D}
  let D=R.slice()
  for(let h=0;h<H;h++){
   const p=[];for(let q=12;q<48;q++){const r=R[h*A+q];if(r)p.push([Math.sin(ang(q))*r,-Math.cos(ang(q))*r])}
   if(p.length<9)continue
   p.sort((u,v)=>u[0]-v[0]);const l=[];for(const c of p){while(l.length>1){const [u,v]=l.slice(-2);if((v[0]-u[0])*(c[1]-u[1])-(v[1]-u[1])*(c[0]-u[0])<=0)l.pop();else break}l.push(c)}
   // Where a line from the middle crosses the string.
   for(let q=12;q<48;q++){if(!R[h*A+q])continue;const x=Math.sin(ang(q)),z=-Math.cos(ang(q));for(let k=1;k<l.length;k++){const [u,v]=[l[k-1],l[k]],ex=v[0]-u[0],ez=v[1]-u[1],det=x*ez-z*ex;if(abs(det)<1e-9)continue;const r=(u[0]*ez-u[1]*ex)/det,t=abs(ex)>abs(ez)?(x*r-u[0])/ex:(z*r-u[1])/ez;if(r>0&&t>=-.001&&t<=1.001){D[h*A+q]=max(R[h*A+q],r);break}}}
  }
  for(let q=12;q<48;q++){let best=0;for(let h=0;h<H;h++){const r=D[h*A+q];if(!r)continue;best=max(r,best-step*.4);D[h*A+q]=best}}
  D=soft(D,3)
  // Something with a flap or a fold in front moves in one piece, or the one half would come through the other.
  const was=knit?null:soft(R,3)
  for(let i=0;i<m;i++){
   const f=(top-P[i*3+1])/step-.5,u=turn(i)-.5;if(f<0||f>H-2||u<13||u>45||!trunk(i))continue
   const h=f|0,t=f-h,q=u|0,s=u-q,c=[D[h*A+q],D[h*A+q+1],D[(h+1)*A+q],D[(h+1)*A+q+1]];if(!c.every(Boolean))continue
   const mean=c=>(c[0]*(1-s)+c[1]*s)*(1-t)+(c[2]*(1-s)+c[3]*s)*t,x=P[i*3],z=P[i*3+2]-zc,r=hypot(x,z),k=min(1,(u-13)/4,(45-u)/4)*min(1,f/3,(H-2-f)/6),want=was?r+max(0,mean(c)-mean([was[h*A+q],was[h*A+q+1],was[(h+1)*A+q],was[(h+1)*A+q+1]])):mean(c)
   // The highest place itself goes in a little, or it would stand out of the cloth that is drawn over it.
   if(want>r||knit){const g=1+(want>r?(want-r)*.86:max(want-r,-.005)*.9)*k/r;P[i*3]=x*g;P[i*3+2]=zc+z*g}
  }
 }
 // How far every point of a garment is from where the cloth ends, up to four
 // centimetres: that is where it is hemmed.
 rim(g,at,m){
  if(g.rim)return g.rim
  const {t0:t,weld:w}=g.a,P=new Float32Array(m*3),far=new Float32Array(m).fill(.04),sides=new Map(),next=Array.from({length:m},()=>[])
  for(let i=0;i<m;i++)for(let k=0;k<3;k++)P[w[i]*3+k]=at[i*3+k]
  for(let i=0;i<t.length;i+=3)for(let j=0;j<3;j++){const a=w[t[i+j]],b=w[t[i+(j+1)%3]];if(a===b)continue;const k=min(a,b)*m+max(a,b);sides.set(k,(sides.get(k)||0)+1);next[a].push(b);next[b].push(a)}
  const hem=[],edge=[],on=new Uint8Array(m);for(const [k,n] of sides)if(n===1){const a=k%m,b=(k-a)/m;hem.push([a,b]);for(const v of [a,b])if(!on[v]){on[v]=1;edge.push(v)}}
  // A band that is nothing but edge has no hem of its own.
  const inner=new Uint8Array(m);for(const v of edge)if(next[v].some(q=>!on[q]))inner[v]=1
  const near=new Set();for(const v of edge)if(inner[v]||next[v].some(q=>inner[q])){far[v]=0;near.add(v)}
  let ring=[...near];for(let n=0;n<4;n++){const out=[];for(const a of ring)for(const b of next[a])if(!on[b]&&!near.has(b)){near.add(b);out.push(b)}ring=out}
  // A pocket or a ruffle that is sewn on has an edge of its own, and what lies below it does not.
  const piece=new Int32Array(m).fill(-1);for(let i=0;i<m;i++){if(piece[i]>=0||!next[i].length)continue;piece[i]=i;const go=[i];while(go.length)for(const q of next[go.pop()])if(piece[q]<0){piece[q]=i;go.push(q)}}
  // How far it is to the nearest stretch of edge.
  for(const v of near)if(!on[v]){
   const x=P[v*3],y=P[v*3+1],z=P[v*3+2];let best=.0016
   for(const [a,b] of hem){
    if(far[a]||far[b]||piece[a]!==piece[v])continue
    const ax=P[a*3]-x,ay=P[a*3+1]-y,az=P[a*3+2]-z;if(ax*ax+ay*ay+az*az>.0144)continue
    const ex=P[b*3]-P[a*3],ey=P[b*3+1]-P[a*3+1],ez=P[b*3+2]-P[a*3+2],t=max(0,min(1,-(ax*ex+ay*ey+az*ez)/(ex*ex+ey*ey+ez*ez||1))),X=ax+ex*t,Y=ay+ey*t,Z=az+ez*t;best=min(best,X*X+Y*Y+Z*Z)
   }
   far[v]=sqrt(best)
  }
  // A gathered cuff can have more than four rows in a centimetre.
  // Carry the remaining distance along short edges until it runs out.
  const todo=[...near]
  while(todo.length){
   const a=todo.pop(),i=a*3
   for(const b of next[a])if(far[b]>far[a]){
    const j=b*3,d=far[a]+hypot(P[i]-P[j],P[i+1]-P[j+1],P[i+2]-P[j+2])
    if(d+.0001<far[b]){far[b]=d;todo.push(b)}
   }
  }
  return g.rim=Uint8Array.from({length:m},(_,i)=>round(far[w[i]]/.04*255))
 }
 // The whole person. wear: garments from the innermost out; head: from heads/; bare: how much is left out for a crowd.
 make({sex='m',people,shape={},wear=[],head=null,hairHead=null,hairStyle=null,beard=null,crowd=false,farOnly=false,tied=false}){
  const {b,n}=this,{a}=b,V=this.shape(sex,shape,head,people),lift=crowd?this.level(V,sex):null,N=new Float32Array(n*3),full=a.full
  for(let i=0;i<full.length;i+=3){const p=full[i]*3,q=full[i+1]*3,r=full[i+2]*3,x=V[q]-V[p],y=V[q+1]-V[p+1],z=V[q+2]-V[p+2],u=V[r]-V[p],v=V[r+1]-V[p+1],w=V[r+2]-V[p+2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;for(const k of [p,q,r]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}}
  for(let i=0;i<n*3;i+=3){const l=hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}
  // The tights and skirts that some garments hang from have no skin of their own.
  const lost=(h,v)=>h[v>>3]>>(v&7)&1,cover=new Uint8Array(n),dim=new Float32Array(13380).fill(1)
  // Keep the ease of a thick hide on the orcs. Elsewhere take up
  // surplus over the deltoid, leaving the cuff and neckline alone.
  const fitSleeve=(P,m)=>{
   if(people==='orc'||people==='gral')return
   const [x,y,z]=this.mark(V,'arm1'),[u,v,w]=this.mark(V,'elbow1'),dx=u-x,dy=v-y,dz=w-z,length=dx*dx+dy*dy+dz*dz
   for(let i=0;i<m;i++){
    const j=3*i,X=abs(P[j])-x,Y=P[j+1]-y,Z=P[j+2]-z,t=(X*dx+Y*dy+Z*dz)/length
    const h=ss(-.043,.032,X)*ss(1.07,.63,t)*.18
    if(!h)continue
    const f=max(.04,t)
    P[j]-=Math.sign(P[j])*h*(X-dx*f);P[j+1]-=h*(Y-dy*f);P[j+2]-=h*(Z-dz*f)
   }
  }
  const cut=wear.map((g,rank)=>{
   const q=g.a,m=q.on.length/3,P=new Float32Array(m*3),{w,off}=g.span,kw=w/32767,ko=off/32767,sc=[0,1,2].map(k=>{const s=g.scale[k];return s?abs(V[s[0]*3+k]-V[s[1]*3+k])/s[2]:1}),lift=g.lift+rank*.0012
   for(let i=0;i<m;i++)for(let k=0;k<3;k++){let v=q.off[i*3+k]*ko*sc[k];for(let j=0;j<3;j++){const o=q.on[i*3+j]*3+k,f=q.w[i*3+j]*kw;v+=(V[o]+(lift?N[o]*lift:0))*f}P[i*3+k]=v}
   if(['top','gown'].includes(g.meta?.kind))fitSleeve(P,m)
   return {g,P,m,rank}
  })
  if(sex==='w')cut.forEach(c=>{if(['top','gown','over'].includes(c.g.meta?.kind))this.span(c,V)})
  // Nobody's shirt comes through their coat: whatever is worn below keeps to the
  // room that there is under what is worn above it, and so does the skin.
  const under=Array.from({length:cut.length+1},()=>null);let least=null,skinLeast=null
  for(let c=cut.length-1;c>=0;c--){
   const {g,rank}=cut[c],r=g.a.room,up=g.lift+rank*.0012-(g.meta?.wide&&g.meta.kind!=='over'?.0062:.0024),n0=r.length
   skinLeast=skinLeast?skinLeast.slice():new Float32Array(n0).fill(9)
   for(let v=0;v<n0;v++)if(r[v]<127)skinLeast[v]=min(skinLeast[v],r[v]*.0005+up)
   if(g.meta?.tall){under[c]=least?least.slice():null;continue}
   least=least?least.slice():new Float32Array(n0).fill(9)
   for(let v=0;v<n0;v++)if(r[v]<127)least[v]=min(least[v],r[v]*.0005+up);under[c]=least
  }
  const skinUnder=skinLeast
  for(let c=0;c<cut.length-1;c++){
   const {g:{a:q,span},P,m}=cut[c],L=under[c+1],kw=span.w/32767;if(!L)continue
   for(let i=0;i<m;i++){
    let lim=0,h=0,nx=0,ny=0,nz=0;for(let k=0;k<3;k++)at[k]=P[i*3+k]
    for(let j=0;j<3;j++){const v=q.on[i*3+j],w=q.w[i*3+j]*kw;if(v>=L.length||L[v]>8){lim=9;break}lim+=L[v]*w;for(let k=0;k<3;k++)at[k]-=V[v*3+k]*w;nx+=N[v*3]*w;ny+=N[v*3+1]*w;nz+=N[v*3+2]*w}
    if(lim>8)continue;const l=hypot(nx,ny,nz)||1;h=(at[0]*nx+at[1]*ny+at[2]*nz)/l-lim;if(h>0){P[i*3]-=nx/l*h;P[i*3+1]-=ny/l*h;P[i*3+2]-=nz/l*h}
   }
  }
  // Breeches go down inside a high boot, all the way round, and a leather cuff hugs the leg without a gap.
  const tuckedIn=new Set()
  cut.forEach((o,k)=>{if(!o.g.meta?.tall)return
   const legs=[];for(let c=0;c<k;c++)if(cut[c].g.meta?.kind==='legs'){legs.push(cut[c]);tuckedIn.add(c)}
   const A=24,H=12,step=.02,snug=o.g.meta?.weave==='leather',wall=o.g.meta?.weave==='fur'?.008:.0064
   const fill=F=>{for(let q=0;q<A;q++)if(F[q]<=0){let l=1,r=1;while(l<A&&F[(q-l+A)%A]<=0)l++;while(r<A&&F[(q+r)%A]<=0)r++;const vl=F[(q-l+A)%A],vr=F[(q+r)%A];F[q]=vl>0&&vr>0?(vl*r+vr*l)/(l+r):max(vl,vr)}}
   for(const side of [-1,1]){
    let high=-9;const Q=o.P,mine=[];for(let i=0;i<o.m;i++)if(Q[i*3]*side>0){mine.push(i);high=max(high,Q[i*3+1])}
    if(!mine.length)continue
    let sx=0,sz=0,sc=0;for(let v=0;v<13380;v++)if(V[v*3]*side>0&&V[v*3+1]>high-.10&&V[v*3+1]<high-.01){sx+=V[v*3];sz+=V[v*3+2];sc++}
    const rim=mine.filter(i=>Q[i*3+1]>high-.14)
    const cx=sc?sx/sc:rim.reduce((n,i)=>n+Q[i*3],0)/rim.length,cz=sc?sz/sc:rim.reduce((n,i)=>n+Q[i*3+2],0)/rim.length
    const turn=(x,z)=>(Math.atan2(x-cx,z-cz)/(2*Math.PI)+1)*A%A
    const T=new Float32Array(A).fill(-9),R=new Float32Array(A)
    for(const i of rim){const q=turn(Q[i*3],Q[i*3+2])|0;T[q]=max(T[q],Q[i*3+1])}
    for(let q=0;q<A;q++)if(T[q]<-8){let e=1;while(e<A&&T[(q+e)%A]<-8)e++;T[q]=T[(q+e)%A]}
    for(const i of rim){const q=turn(Q[i*3],Q[i*3+2])|0;if(Q[i*3+1]>T[q]-.035)R[q]=max(R[q],hypot(Q[i*3]-cx,Q[i*3+2]-cz))}
    fill(R)
    // Pull a flared leather riding cuff inward to hug slim trousers or breeches, keeping skin clear.
    if(snug&&legs.length){
     const L=new Float32Array(A),S=new Float32Array(A)
     for(let v=0;v<13380;v++){const x=V[v*3],y=V[v*3+1],z=V[v*3+2];if(x*side<=0||y>high+.02||y<high-.16)continue;const q=turn(x,z)|0;if(y>T[q]-.045&&y<T[q]+.015)S[q]=max(S[q],hypot(x-cx,z-cz))}
     fill(S)
     for(const {P,m} of legs)for(let i=0;i<m;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(x*side<=0||y>high+.03||y<high-.16)continue;const q=turn(x,z)|0;if(y>T[q]-.045&&y<T[q]+.02)L[q]=max(L[q],hypot(x-cx,z-cz))}
     fill(L)
     let F=new Float32Array(A);for(let q=0;q<A;q++){const want=max(L[q],S[q]+.0025)+.0038;F[q]=R[q]>want?max(.76,want/R[q]):1}
     for(let pass=0;pass<2;pass++){const G=new Float32Array(A);for(let q=0;q<A;q++)G[q]=(F[(q-1+A)%A]+2*F[q]+F[(q+1)%A])/4;F=G}
     for(const i of mine){
      const x=Q[i*3],y=Q[i*3+1],z=Q[i*3+2];if(y<high-.18)continue
      const u=(turn(x,z)-.5+A)%A,q=u|0,f=u-q,n=(q+1)%A,top=T[q]*(1-f)+T[n]*f,sf=F[q]*(1-f)+F[n]*f
      const w=ss(high-.18,top-.05,y),g=1+(sf-1)*w
      Q[i*3]=cx+(x-cx)*g;Q[i*3+2]=cz+(z-cz)*g
     }
    }
    // Sample the boot's 2D (angle, height) outer wall so trousers sit cleanly inside it all the way down.
    const B=new Float32Array(H*A)
    for(const i of mine){
     const x=Q[i*3],y=Q[i*3+1],z=Q[i*3+2],h=(high-y)/step|0;if(h<0||h>=H)continue
     const q=turn(x,z)|0;B[h*A+q]=max(B[h*A+q],hypot(x-cx,z-cz))
    }
    for(let h=0;h<H;h++){const row=B.subarray(h*A,(h+1)*A);fill(row)}
    for(let h=1;h<H;h++)for(let q=0;q<A;q++)if(B[h*A+q]<=0)B[h*A+q]=B[(h-1)*A+q]
    for(let h=H-2;h>=0;h--)for(let q=0;q<A;q++)if(B[h*A+q]<=0)B[h*A+q]=B[(h+1)*A+q]
    // Smoothly cap buckle spikes in B against adjacent sectors so trousers never poke through beside a strap.
    for(let h=0;h<H;h++){const row=B.subarray(h*A,(h+1)*A),cp=row.slice();for(let q=0;q<A;q++)row[q]=min(cp[q],max(cp[(q-1+A)%A],cp[(q+1)%A])+.002)}
    for(const {P,m} of legs)for(let i=0;i<m;i++){
     const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(x*side<=0||y>high+.035||y<high-.30)continue
     const u=(turn(x,z)-.5+A)%A,q=u|0,f=u-q,n=(q+1)%A,top=max(T[q],T[n])
     const fh=max(0,min(H-1.001,(high-y)/step)),h0=fh|0,hf=fh-h0,h1=min(H-1,h0+1)
     const r0=min(B[h0*A+q]*(1-f)+B[h0*A+n]*f,min(B[h0*A+q],B[h0*A+n])+.002),r1=min(B[h1*A+q]*(1-f)+B[h1*A+n]*f,min(B[h1*A+q],B[h1*A+n])+.002)
     const room=(r0*(1-hf)+r1*hf)-wall,r=hypot(x-cx,z-cz),t=ss(top+.032,top+.006,y)
     if(r>room&&t>0){const g=1+(room/r-1)*t;P[i*3]=cx+(x-cx)*g;P[i*3+2]=cz+(z-cz)*g}
    }
   }
  })
  const arms=v=>{let b=0;for(let k=1;k<4;k++)if(a.weight[v*4+k]>a.weight[v*4+b])b=k;const j=a.joint[v*4+b];return j>5&&j<11||j>13}
  // A coat or an apron over a wide skirt goes round the skirt, and an apron round
  // whatever else there is.
  // A cuff that hangs down beside the hip is no part of the skirt.
  let broad=0;if(cut.some(c=>c.g.meta?.wide)){for(let v=0;v<13380;v++)if(V[v*3+1]<.1&&V[v*3+1]>-.16&&!arms(v))broad=max(broad,abs(V[v*3]));broad+=.075}
  // A bib hangs down the front of a gown. Gather it towards
  // the centre before measuring the folds it must lie on.
  if(cut.some(c=>c.g.meta?.kind==='gown'))for(const {P,m,g} of cut)if(g.meta?.kind==='over'){
   const waist=this.mark(V,'thigh1')[1]+.15
   for(let i=0;i<m;i++)P[i*3]*=1-.24*ss(waist,waist-.11,P[i*3+1])
  }
  for(let c=0;c<cut.length-1;c++){
   const apron=o=>o.g.meta?.wide&&o.g.meta.kind==='over',skirt=cut[c].g.meta?.wide;if(!skirt&&!cut.slice(c+1).some(apron))continue
   const A=72,H=56,{P,g:{a:{t0,by}}}=cut[c],sleeve=i=>P[i*3+1]>-.16&&abs(P[i*3])>broad||arms(by[i]),R=new Float32Array(A*H),top=.34,step=.021,zc=V[this.b.marks.thigh1[0]*3+2],put=(x,y,z)=>{const h=(top-y)/step|0;if(h<0||h>=H||y>top)return;const q=((Math.atan2(x,-(z-zc))/(2*Math.PI)+1)*A|0)%A,r=hypot(x,z-zc);if(r>R[h*A+q])R[h*A+q]=r}
   for(let i=0;i<t0.length;i+=3){if(sleeve(t0[i])||sleeve(t0[i+1])||sleeve(t0[i+2]))continue;const p=t0[i]*3,q=t0[i+1]*3,r=t0[i+2]*3;for(const [u,v] of [[1,0],[0,1],[0,0],[.5,.5],[.5,0],[0,.5],[.33,.33],[.66,.17],[.17,.66]]){const w=1-u-v;put(P[p]*w+P[q]*u+P[r]*v,P[p+1]*w+P[q+1]*u+P[r+1]*v,P[p+2]*w+P[q+2]*u+P[r+2]*v)}}
   for(let n=0;n<3;n++)for(let h=0;h<H;h++)for(let q=0;q<A;q++)if(!R[h*A+q])R[h*A+q]=max(R[h*A+(q+1)%A],R[h*A+(q+A-1)%A])
   // It lies over the folds and does not go down into every one of them.
   {const D=new Float32Array(A*H);for(let h=0;h<H;h++)for(let q=0;q<A;q++){let v=0;for(let e=-3;e<4;e++)for(let y=-1;y<2;y++)v=max(v,R[min(H-1,max(0,h+y))*A+(q+e+A)%A]);D[h*A+q]=v}
    for(let h=0;h<H;h++)for(let q=0;q<A;q++){let v=0,w=0;for(let e=-3;e<4;e++)for(let y=-1;y<2;y++){const r=D[min(H-1,max(0,h+y))*A+(q+e+A)%A];if(r){v+=r;w++}}R[h*A+q]=w?v/w:0}}
   for(let o=c+1;o<cut.length;o++){
    // A belt cinches an apron at the waist. It does not stand off
    // from the widest part of the folds below it.
    if(cut[o].g.meta?.kind==='wrap'||!skirt&&!apron(cut[o]))continue
    const {P:Q,m,g:{a:{by:near}}}=cut[o],gap=cut[o].g.meta.kind==='over'?.006:.01
    // How far each part has to go; then everything that lies there goes that far, both halves of a flap alike.
    const need=new Float32Array(A*H),push=(i,then)=>{
     if(arms(near[i]))return
     const x=Q[i*3],y=Q[i*3+1],z=Q[i*3+2]-zc,f=(top-y)/step-.5,r=hypot(x,z);if(f<0||f>H-2||r<.03)return
     const h=f|0,t=f-h,u=((Math.atan2(x,-z)/(2*Math.PI)+1)*A-.5)%A,q=u|0,s=u-q,of=F=>(F[h*A+q]*(1-s)+F[h*A+(q+1)%A]*s)*(1-t)+(F[(h+1)*A+q]*(1-s)+F[(h+1)*A+(q+1)%A]*s)*t,want=of(R)+gap-r
     then(want,h,q,of,x/r,z/r,i)
    }
    for(let i=0;i<m;i++)push(i,(want,h,q)=>{if(want>0&&want<.2)for(const c of [h*A+q,h*A+(q+1)%A,(h+1)*A+q,(h+1)*A+(q+1)%A])need[c]=max(need[c],want)})
    const N1=need.slice();for(let h=1;h<H-1;h++)for(let q=0;q<A;q++){let v=0;for(let e=-1;e<2;e++)for(let y=-1;y<2;y++)v+=need[(h+y)*A+(q+e+A)%A]*(2-abs(e))*(2-abs(y));N1[h*A+q]=v/16}
    for(let i=0;i<m;i++)push(i,(want,h,q,of,x,z,i)=>{const d=max(of(N1),want);if(d>0&&d<.2){Q[i*3]+=x*d;Q[i*3+2]+=z*d}})
   }
  }
  // Cross straps and nets rest on the dressed figure. Sample the
  // front of the tunic once, so straps follow the chest and belly
  // through changes of build without picking up a nearby sleeve.
  const harness=cut.find(c=>c.g.a.hug),coat=cut.find(c=>c.g.meta?.kind==='top')
  if(harness&&coat){
   const {P,m,g:{a:{hug}}}=harness,depth=new Float32Array(48*112)
   for(let i=0;i<coat.m;i++){
    if(arms(coat.g.a.by[i]))continue
    const x=round(coat.P[i*3]*100)+24,y=round(coat.P[i*3+1]*100)+25,z=coat.P[i*3+2]
    if(x<0||x>=48||y<0||y>=112)continue
    depth[x+y*48]=min(depth[x+y*48],z)
   }
   for(let i=0;i<m;i++)if(hug[i]){
    const x=P[i*3]*100+24,y=P[i*3+1]*100+25
    let z=0
    for(let a=max(0,round(x)-4);a<=min(47,round(x)+4);a++)for(let b=max(0,round(y)-4);b<=min(111,round(y)+4);b++){
     z=min(z,depth[a+b*48]+.0018*((a-x)**2+(b-y)**2))
    }
    P[i*3+2]=min(-.065,z)-hug[i]*.001
   }
  }
  const skin=V.slice();if(skinUnder)for(let v=0;v<skinUnder.length;v++){const h=skinUnder[v];if(h<0)for(let k=0;k<3;k++)skin[v*3+k]+=N[v*3+k]*max(-.02,h)}
  if(cut.some(c=>['top','gown'].includes(c.g.meta?.kind)))fitSleeve(skin,13380)
  if(harness?.g.a.fingers){
   const {a:{fingers,shift},span}=harness.g
   for(let i=0;i<fingers.length;i++)for(let j=0;j<3;j++)skin[fingers[i]*3+j]+=shift[i*3+j]*span.shift/32767
  }
  if(people==='krell')for(let i=0;i<13380;i++){
   const j=a.joint[i*4]
   if(j===5||j===13){
    const k=i*3
    skin[k+2]+=max(0,-.085-skin[k+2])*.54
   }
  }
  // What an outer garment covers of the inner ones and of the skin. A hand is never quite inside a cuff.
  const palm=v=>{let t=0;for(let k=v*4;k<v*4+4;k++){const j=a.joint[k];if(j>7&&j<11||j>15)t+=a.weight[k]}return t>50}
  for(const {g} of cut){const h=g.a.hide,d=g.a.dim;for(let v=0;v<n;v++)if(lost(h,v)&&!palm(v))cover[v]++;for(let v=0;v<13380;v++)dim[v]*=.35+.65*d[v]/255}
  const over=cut.map(({g},i)=>{const o=new Uint8Array(n);for(let j=i+1;j<cut.length;j++){const h=cut[j].g.a.hide;for(let v=0;v<n;v++)if(lost(h,v)&&!(g.meta?.wide&&V[v*3+1]<.3))o[v]=1}return o})
  // Whatever nobody sees keeps well clear of what covers it: seen from further off, both have fewer corners.
  // A collar is not cut off where the coat begins but tucked in under the edge of it.
  const throat=this.mark(V,'neck')[1]-.15
  // It goes under little by little, or the edge of it would have teeth.
  const yoke=[];if(cut.length>1)for(let i=0,t=a.t0;i<t.length;i+=3){const x=a.at[t[i]],y=a.at[t[i+1]],z=a.at[t[i+2]];if(V[x*3+1]>throat-.04&&V[y*3+1]>throat-.04&&V[z*3+1]>throat-.04)yoke.push(x,y,z)}
  const eased=o=>{let f=Float32Array.from(o);for(let turn=0;turn<5;turn++){const s=new Float32Array(n),w=new Uint8Array(n);for(let i=0;i<yoke.length;i+=3){const x=yoke[i],y=yoke[i+1],z=yoke[i+2],q=f[x]+f[y]+f[z];s[x]+=q;s[y]+=q;s[z]+=q;w[x]+=3;w[y]+=3;w[z]+=3}f=f.map((v,i)=>w[i]?s[i]/w[i]:v)}return f}
  cut.forEach(({g:{a:{on,w}},P,m},c)=>{
   if(c>=cut.length-1)return;const o=over[c],soft=eased(o)
   for(let i=0;i<m;i++){
    const v=on[i*3],high=P[i*3+1]>throat,q=[0,1,2].map(j=>w[i*3+j]),sum=q[0]+q[1]+q[2]||1,k=high?.026*min(1,1.4*(soft[on[i*3]]*q[0]+soft[on[i*3+1]]*q[1]+soft[on[i*3+2]]*q[2])/sum):o[v]&&o[on[i*3+1]]&&o[on[i*3+2]]?(tuckedIn.has(c)?.0018:.009):0
    if(k)for(let j=0;j<3;j++)P[i*3+j]-=N[v*3+j]*k
   }
  })
  const swap=!!(head&&(hairHead||hairStyle==='bald')),beardMesh=!!(head&&sex==='m'&&['moustache','goatee','short','full'].includes(beard))
  let beardSrc=[],beardMap=null,beardTris=null
  if(beardMesh){
   const q=head.a,m=q.on.length/3,kp=head.span.p/32767,[mx,my,mz]=head.marks.mouth,eY=(head.marks.eyes[0][1]+head.marks.eyes[1][1])/2
   const keep=new Uint8Array(m)
   for(let i=0;i<m;i++)if(q.kind[i]===0){const f=beardField(beard,q.p[i*3]*kp,q.p[i*3+1]*kp,q.p[i*3+2]*kp,mx,my,mz,eY);if(f.m>.02)keep[i]=1}
   const usedB=new Uint8Array(m);beardTris=[0,1,2].map(l=>{const t=q['t'+l],o=[];for(let i=0;i<t.length;i+=3){const u=t[i],v=t[i+1],w=t[i+2];if(q.kind[u]===0&&q.kind[v]===0&&q.kind[w]===0&&(keep[u]||keep[v]||keep[w])){usedB[u]=usedB[v]=usedB[w]=1;o.push(u,v,w)}}return o})
   beardMap=new Int32Array(m).fill(-1);for(let i=0;i<m;i++)if(usedB[i]){beardMap[i]=beardSrc.length;beardSrc.push(i)}
  }
  const BLAYERS=beardSrc.length?3:0
  let count=a.at.length;const starts=cut.map(c=>{const s=count;count+=c.m;return s}),headAt=count;if(head)count+=head.a.on.length/3
  const hairAt=count;if(hairHead)count+=hairHead.a.on.length/3
  const beardAt=count;if(BLAYERS)count+=beardSrc.length*BLAYERS
  const trim=[],detail=head&&!head.marks.wild&&!crowd&&!farOnly&&count<65200?count:0
  let next=detail
  if(detail)count+=32+27+18*8
  const pos=new Float32Array(count*3),nor=new Int8Array(count*4),uv=new Float32Array(count*2),ji=new Uint8Array(count*4),jw=new Uint8Array(count*4),part=new Uint8Array(count*4),blink=new Int8Array(count*4),open=new Int8Array(count*4)
  const face=(i,x,y,z)=>{nor[i*4]=round(x*127);nor[i*4+1]=round(y*127);nor[i*4+2]=round(z*127)}
  let sole=9
  for(let i=0;i<a.at.length;i++){const v=a.at[i];for(let k=0;k<3;k++)pos[i*3+k]=skin[v*3+k];face(i,N[v*3],N[v*3+1],N[v*3+2]);uv[i*2]=a.uv[i*2]/65535;uv[i*2+1]=a.uv[i*2+1]/65535;for(let k=0;k<4;k++){ji[i*4+k]=a.joint[v*4+k];jw[i*4+k]=a.weight[v*4+k]}part[i*4]=sex==='m'?0:1;part[i*4+1]=0;part[i*4+2]=255*dim[v];part[i*4+3]=palm(v)?1:0}
  for(let v=0;v<13380;v++)if(this.used[v])sole=min(sole,V[v*3+1])
  // Only the opening needs a backing. Restoring a whole strip of skin
  // across the chest can push skin through a close fitting robe.
  const backing=detail?new Uint8Array(n):null
  // A garment moves with whatever it hangs from.
  const sum=new Float32Array(32),hipY=V[this.b.marks.thigh1[0]*3+1]+.02,kneeY=this.mark(V,'calf1')[1],LEFT=3,RIGHT=11
  // Somebody with a weapon in hand has tied their wide sleeves back: the cloth is
  // drawn in round the arm and goes where the arm goes. Says, for every point of a
  // sleeve, how much of it goes with the upper arm.
  const bind=(P,m,arm,by)=>{
   const joint=['arm1','elbow1','hand1'].map(n=>this.mark(V,n)),wide=[.072,.058,.042],upper=new Float32Array(m).fill(-1)
   for(let i=0;i<m;i++){
    const j=i*3,side=Math.sign(P[j])||1,at=[abs(P[j]),P[j+1],P[j+2]];if(!(arm[i]>0)||at[0]<joint[0][0]-.04)continue
    // Whatever has got past the elbow belongs to the forearm, however low it hangs.
    const along=s=>{const a=joint[s],d=joint[s+1].map((v,k)=>v-a[k]),t=((at[0]-a[0])*d[0]+(at[1]-a[1])*d[1]+(at[2]-a[2])*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]),u=max(0,min(1,t)),on=a.map((v,k)=>v+d[k]*u);return {s,t:u,past:t,on,far:hypot(at[0]-on[0],at[1]-on[1],at[2]-on[2])}}
    const low=along(1),near=low.past>0?low:along(0)
    const {s,t,on,far}=near,r=wide[s]+(wide[s+1]-wide[s])*t
    if(far>r){const k=r/far;P[j]=side*(on[0]+(at[0]-on[0])*k);P[j+1]=on[1]+(at[1]-on[1])*k;P[j+2]=on[2]+(at[2]-on[2])*k}
    if(far>r||!arms(by[i]))upper[i]=s?.5*(1-ss(0,.3,t)):1-.5*ss(.7,1,t)
   }
   return upper
  }
  cut.forEach(({g,P,m,rank},c)=>{
   const q=g.a,s=starts[c],rim=this.rim(g,P,m),arm=g.meta?.wide?this.sleeves(g,P,m,arms,broad-.075):null,upper=tied&&arm?bind(P,m,arm,q.by):null,GN=new Float32Array(m*3),t=q.t0,wl=q.weld
   // Smooth the neckline before calculating normals. Move only the boundary
   // of the opening, leaving the points of the lapel and folds intact.
   if(!crowd){
    // Keep the edge clear of the shoulder as the head turns. Use the
    // interpolated body normal so both sides of a folded collar move together.
    if(['top','gown','coat'].includes(g.meta?.kind))for(let i=0;i<m;i++){
     const h=ss(throat-.12,throat+.015,P[i*3+1])*ss(.21,.13,abs(P[i*3]))
     if(!h)continue
     if(backing&&!rim[i]&&abs(P[i*3])<.153)for(let k=i*3;k<i*3+3;k++)backing[q.on[k]]=1
     const lift=h*(g.meta.kind==='gown'?.002:.0015)
     for(let j=0;j<3;j++){
      const v=q.on[i*3+j]*3,k=lift*q.w[i*3+j]*g.span.w/32767
      for(let d=0;d<3;d++)P[i*3+d]+=N[v+d]*k
     }
    }
    const ends=new Map()
    for(let i=0;i<t.length;i+=3)for(let j=0;j<3;j++){
     const x=t[i+j],y=t[i+(j+1)%3]
     if(rim[x]||rim[y]||P[x*3+1]<throat-.12||abs(P[x*3])>.153)continue
     for(const [a,b] of [[x,y],[y,x]]){
      if(!ends.has(wl[a]))ends.set(wl[a],new Map())
      ends.get(wl[a]).set(wl[b],b)
     }
    }
    if(ends.size){
     const raw=P.slice()
     for(let i=0;i<m;i++){
      const edge=ends.get(wl[i])
      if(edge?.size!==2)continue
      const [a,b]=edge.values()
      for(let j=0;j<3;j++){
       const mid=(raw[a*3+j]+raw[b*3+j])*.5
       P[i*3+j]+=max(-.003,min(.003,(mid-raw[i*3+j])*.48))
      }
     }
    }
   }
   for(let i=0;i<t.length;i+=3){const p=t[i]*3,o=t[i+1]*3,r=t[i+2]*3,x=P[o]-P[p],y=P[o+1]-P[p+1],z=P[o+2]-P[p+2],u=P[r]-P[p],v=P[r+1]-P[p+1],w=P[r+2]-P[p+2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;for(const k of [wl[t[i]]*3,wl[t[i+1]]*3,wl[t[i+2]]*3]){GN[k]+=nx;GN[k+1]+=ny;GN[k+2]+=nz}}
   for(let i=0;i<m;i++){
    const e=s+i,k0=wl[i]*3,l=hypot(GN[k0],GN[k0+1],GN[k0+2])||1;for(let k=0;k<3;k++)pos[e*3+k]=P[i*3+k];face(e,GN[k0]/l,GN[k0+1]/l,GN[k0+2]/l);uv[e*2]=q.uv[i*2]/32767*4;uv[e*2+1]=q.uv[i*2+1]/32767*4;if(!q.hug)sole=min(sole,P[i*3+1])
    sum.fill(0);for(let j=0;j<3;j++){const v=q.on[i*3+j]*4,f=max(0,q.w[i*3+j]);for(let k=0;k<4;k++)sum[a.joint[v+k]]+=a.weight[v+k]*f}
    // A skirt is one piece of cloth: it goes from one leg to the other without a seam, whatever fold it is in.
    const high=upper?.[i]??-1
    if(arm?.[i]>0&&(high>=0||!arms(q.by[i]))){const left=P[i*3]>0;sum.fill(0);sum[left?15:7]=1-max(0,high);sum[left?14:6]=max(0,high)}
    if(g.meta?.wide&&P[i*3+1]<hipY&&!(arm[i]>0)){const y=P[i*3+1],soft=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)},side=soft(-.13,.13,P[i*3]),leg=soft(hipY,hipY-.16,y),low=leg*soft(kneeY+.1,kneeY-.12,y);sum.fill(0);sum[0]=1-leg;sum[RIGHT]=(leg-low)*side;sum[RIGHT+1]=low*side;sum[LEFT]=(leg-low)*(1-side);sum[LEFT+1]=low*(1-side)}
    let tot=0;for(let k=0;k<4;k++){let h=0;for(let j=1;j<19;j++)if(sum[j]>sum[h])h=j;ji[e*4+k]=h;blend[k]=sum[h];tot+=sum[h];sum[h]=-1}
    let left=255;for(let k=3;k>0;k--){const v=round(blend[k]/tot*255);jw[e*4+k]=v;left-=v}jw[e*4]=left
    part[e*4]=g.no;part[e*4+1]=q.slot[i];part[e*4+2]=q.ao[i];part[e*4+3]=rim[i]
   }
  })
  const marks={}
  let isLashF=null,isLashH=null,keepHairH=null
  if(head){
   const q=head.a,m=q.on.length/3,B=this.base[sex],F=this.bare,kp=head.span.p/32767
   const eY=(head.marks.eyes[0][1]+head.marks.eyes[1][1])/2,eZ=(head.marks.eyes[0][2]+head.marks.eyes[1][2])/2,midZ=head.marks.mid[2]
   isLashF=i=>q.kind[i]===1&&abs(q.p[i*3+1]*kp-eY)<.011&&abs(q.p[i*3+2]*kp-eZ)<.015&&abs(abs(q.p[i*3]*kp)-.031)<.02
   for(let i=0;i<m;i++){
    const e=headAt+i,l=q.lean[i]/255,drape=i>=head.marks.plaits;let nx=q.n[i*3]/127,ny=q.n[i*3+1]/127,nz=q.n[i*3+2]/127,mx=0,my=0,mz=0
    for(let k=0;k<3;k++){let v=q.p[i*3+k]*kp;for(let j=0;j<3;j++){const o=q.on[i*3+j]*3+k;v+=(F[o]-B[o])*q.w[i*3+j]/32767}pos[e*3+k]=v}
    if(l&&!drape){for(let j=0;j<3;j++){const o=q.on[i*3+j]*3,w=q.w[i*3+j]/32767;mx+=N[o]*w;my+=N[o+1]*w;mz+=N[o+2]*w}nx+=(mx-nx)*l;ny+=(my-ny)*l;nz+=(mz-nz)*l}
    const r=hypot(nx,ny,nz)||1;face(e,nx/r,ny/r,nz/r);uv[e*2]=q.uv[i*2]/65535;uv[e*2+1]=q.uv[i*2+1]/65535
    // Lean blends the neck into the body. On plaits it is just the
    // pull of the chest on the ends of the hanging hair.
    sum.fill(0);for(let j=0;j<3;j++){const v=q.on[i*3+j]*4,f=q.w[i*3+j];for(let k=0;k<4;k++)sum[a.joint[v+k]]+=a.weight[v+k]*f}
    const deep=q.kind[i]>99,c=drape?l:q.kind[i]&&!deep?0:sum[1]/((sum[1]+sum[2])||1)*max(l,.0);ji[e*4]=2;ji[e*4+1]=1;jw[e*4+1]=round(c*255);jw[e*4]=255-jw[e*4+1]
    part[e*4]=255;part[e*4+1]=q.kind[i]===1?4:0;part[e*4+2]=deep?round((q.kind[i]-100)*2.4):255;part[e*4+3]=q.kind[i]===2?1:q.kind[i]===1?2:3
    for(let k=0;k<3;k++){blink[e*4+k]=q.blink[i*3+k];open[e*4+k]=q.open[i*3+k]}
   }
   // How far the eyes went with the rest, for whoever has a hat to put on.
   const go=[0,0,0];let many=0;for(let i=0;i<m;i++)if(q.kind[i]===2){many++;for(let k=0;k<3;k++)go[k]+=pos[(headAt+i)*3+k]-q.p[i*3+k]*kp}
   const by=go.map(v=>v/(many||1))
   // Retract any sculpted ponytail, bun, bangs, side puffs or hanging hair onto the true bald cranium ellipsoid.
   if(swap){
    const cy=eY+by[1]+(sex==='w'?.010:.012),cz=midZ+by[2]+(sex==='w'?.064:.070),tight=!!hairHead
    const rx=sex==='w'?(tight?.071:.074):(tight?.075:.078),ry=sex==='w'?(tight?.088:.092):(tight?.090:.093),rz=sex==='w'?(tight?.087:.091):(tight?.091:.094)
    for(let i=0;i<m;i++){
     if(q.kind[i]!==0)continue
     const e=headAt+i,x=pos[e*3],y=pos[e*3+1],z=pos[e*3+2],dy=y-(eY+by[1]),dz=z-(midZ+by[2])
     const inScalp=ss(.016,.038,dy)*ss(-.035,.005,dz),inSide=max(ss(.002,.022,dy)*ss(.012,.038,dz),ss(-.052,-.008,dy)*ss(.068,.083,abs(x))*ss(-.01,.025,dz)),inBack=ss(.085,.118,dz),inHang=ss(-.048,-.078,dy)*ss(.060,.074,hypot(x,z-cz))*ss(.020,.050,dz)
     const w=max(inScalp,inSide,inBack,inHang);if(!w)continue
     const lowW=ss(-.042,-.075,dy),nr=hypot(x,z-cz),lim=.052
     let tx=x,ty=y,tz=z
     const er=hypot(x/rx,(y-cy)/ry,(z-cz)/rz)
     if(er>1){const k=1/er;tx=x*k;ty=cy+(y-cy)*k;tz=cz+(z-cz)*k}
     if(lowW>.01&&nr>lim){const k=lim/nr,nx_=x*k,nz_=cz+(z-cz)*k;tx+=(nx_-tx)*lowW;tz+=(nz_-tz)*lowW;ty+=(y-ty)*lowW}
     pos[e*3]=x+(tx-x)*w;pos[e*3+1]=y+(ty-y)*w;pos[e*3+2]=z+(tz-z)*w
     // Smooth normals onto the cranium where sculpted hair waves were retracted.
     const nw=w*ss(1.0,1.05,er)*(1-lowW)
     if(nw>.01){
      const enx=tx/(rx*rx),eny=(ty-cy)/(ry*ry),enz=(tz-cz)/(rz*rz),el=hypot(enx,eny,enz)||1
      const onx=nor[e*4]/127,ony=nor[e*4+1]/127,onz=nor[e*4+2]/127
      const bx=onx+(enx/el-onx)*nw,by_=ony+(eny/el-ony)*nw,bz=onz+(enz/el-onz)*nw,bl=hypot(bx,by_,bz)||1
      face(e,bx/bl,by_/bl,bz/bl)
     }
    }
   }
   // Copy a donor head's hair locks and scalp cap onto this head, fitted to its skull.
   if(hairHead){
    const hq=hairHead.a,hm=hq.on.length/3,hkp=hairHead.span.p/32767
    const heY=(hairHead.marks.eyes[0][1]+hairHead.marks.eyes[1][1])/2,heZ=(hairHead.marks.eyes[0][2]+hairHead.marks.eyes[1][2])/2,hMidZ=hairHead.marks.mid[2]
    isLashH=i=>hq.kind[i]===1&&abs(hq.p[i*3+1]*hkp-heY)<.025&&abs(hq.p[i*3+2]*hkp-heZ)<.025&&abs(hq.p[i*3]*hkp)<.055
    const scalpX=(src,sk,e0,m0)=>{let w=0;for(let i=0;i<src.kind.length;i++){if(src.kind[i]!==0)continue;const dy=src.p[i*3+1]*sk-e0,dz=src.p[i*3+2]*sk-m0;if(dy>.032&&dy<.085&&dz>.0&&dz<.12)w=max(w,abs(src.p[i*3]*sk))}return max(.074,min(.092,w||.082))}
    const rxF=scalpX(q,kp,eY,midZ),rxH=scalpX(hq,hkp,heY,hMidZ),sx=max(.97,min(1.08,(rxF+.002)/rxH)),oy=head.marks.mid[1]-hairHead.marks.mid[1],oz=midZ-hMidZ
    keepHairH=new Uint8Array(hm)
    for(let i=0;i<hm;i++){
     const e=hairAt+i,kd=hq.kind[i];if(kd!==0&&kd!==1)continue
     const px=hq.p[i*3]*hkp,py=hq.p[i*3+1]*hkp,pz=hq.p[i*3+2]*hkp,hdy=py-heY,hdz=pz-hMidZ
     if(kd===0&&!(hdy<.026&&hdz<.018)&&(hdy>-.025||hdz>.065))keepHairH[i]=1
     if(kd===1&&!isLashH(i))keepHairH[i]=2
     let vx=px*sx,vy=py+oy,vz=pz+oz
     for(let k=0;k<3;k++){let d=0;for(let j=0;j<3;j++){const o=hq.on[i*3+j]*3+k;d+=(F[o]-B[o])*hq.w[i*3+j]/32767}if(k===0)vx+=d;else if(k===1)vy+=d;else vz+=d}
     let nx=hq.n[i*3]/127,ny=hq.n[i*3+1]/127,nz=hq.n[i*3+2]/127;const r=hypot(nx,ny,nz)||1;nx/=r;ny/=r;nz/=r
     const out=kd===0?.0030:.0016;pos[e*3]=vx+nx*out;pos[e*3+1]=vy+ny*out;pos[e*3+2]=vz+nz*out
     face(e,nx,ny,nz);uv[e*2]=hq.uv[i*2]/65535;uv[e*2+1]=hq.uv[i*2+1]/65535
     const low=hdy<-.10?min(.45,(-.10-hdy)*3.5):0;ji[e*4]=2;ji[e*4+1]=1;jw[e*4+1]=round(low*255);jw[e*4]=255-jw[e*4+1]
     part[e*4]=255;part[e*4+1]=4;part[e*4+2]=255;part[e*4+3]=kd===1?4:5
    }
   }
   // Layered 3D beard shells extruded directly from the lower face so it moves with speech and smiles.
   if(BLAYERS){
    const mx=head.marks.mouth[0]+by[0],my=head.marks.mouth[1]+by[1],mz=head.marks.mouth[2]+by[2],ey=eY+by[1]
    const tiers=[.35,.70,1.0]
    for(let l=0;l<BLAYERS;l++){
     const f=tiers[l]
     for(let j=0;j<beardSrc.length;j++){
      const src=beardSrc[j],se=headAt+src,e=beardAt+l*beardSrc.length+j
      const x=pos[se*3],y=pos[se*3+1],z=pos[se*3+2],nx=nor[se*4]/127,ny=nor[se*4+1]/127,nz=nor[se*4+2]/127
      const bf=beardField(beard,x,y,z,mx,my,mz,ey),out=bf.out*f+(bf.m>.02?.0007*f:0)
      const drop=bf.drop*f*(1+.12*Math.sin(x*831+z*221)*f)
      pos[e*3]=x+nx*out;pos[e*3+1]=y+ny*out-drop;pos[e*3+2]=z+nz*out
      nor[e*4]=nor[se*4];nor[e*4+1]=nor[se*4+1];nor[e*4+2]=nor[se*4+2]
      uv[e*2]=bf.m;uv[e*2+1]=f
      for(let k=0;k<4;k++){ji[e*4+k]=ji[se*4+k];jw[e*4+k]=jw[se*4+k];blink[e*4+k]=blink[se*4+k];open[e*4+k]=open[se*4+k]}
      part[e*4]=255;part[e*4+1]=4;part[e*4+2]=255;part[e*4+3]=6
     }
    }
   }
   // Measure exact nose bridge, temples and bare cheek UV after morphs.
   const eyM=eY+by[1],ezM=eZ+by[2],mzM=midZ+by[2];let bridgeZ=9,templeX=0,earZ=-9,foreD=9,foreUV=[.25,.26]
   for(let i=0;i<m;i++){
    if(q.kind[i]!==0)continue
    const e=headAt+i,x=pos[e*3],y=pos[e*3+1],z=pos[e*3+2],dy=y-eyM,dz=z-ezM
    if(abs(x)<.008&&abs(dy)<.009&&z<mzM)bridgeZ=min(bridgeZ,z)
    if(dy>-.004&&dy<.014&&dz>.032&&dz<.072)templeX=max(templeX,abs(x))
    if(abs(x)>.058&&dy>-.008&&dy<.018&&dz>.065&&dz<.120)earZ=max(earZ,z)
    if(z<mzM+.016){const fd=hypot(x-.024,dy+.019);if(fd<foreD){foreD=fd;foreUV=[uv[e*2],uv[e*2+1]]}}
   }
   if(detail){
    // At conversation distance give the mouth a shallow dental arch
    // behind its measured upper lip. Keep every crown below the gum.
    let lip=0,front=Infinity
    const point=(x,y,z,nx,ny,nz,u,v,kind)=>{
     const i=next++
     pos.set([x,y,z],i*3);face(i,nx,ny,nz);uv.set([u,v],i*2)
     ji[i*4]=2;jw[i*4]=255;part.set([255,0,255,kind],i*4)
     return i
    }
    for(let i=0;i<m;i++){
     const j=(headAt+i)*3
     if(q.kind[i]<100||abs(pos[j])>.009||q.open[i*3+1]<-8||pos[j+2]>=front)continue
     front=pos[j+2];lip=pos[j+1]
    }
    if(front<1)for(let j=-4;j<4;j++){
     const x=(j+.5)*.005,h=.0028-abs(x)*.068,start=next
     for(const up of [1,0])for(const side of [-1,1]){
      const a=x+side*.0025
      point(a,lip+(up?.002:-h)+a*a*.8,front+.0031+a*a*24,a*23,0,-.85,(side+1)*.5,1-up,8)
     }
     trim.push(start,start+1,start+2,start+1,start+3,start+2)
    }
    // The tongue lies over the floor of the mouth, behind the teeth.
    // Carry it down with the jaw, leaving the tip a little higher.
    if(front<1){
     for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
      const u=i/4,v=j/2,x=u*.015
      const k=point(x,lip-.0019-v*.004+u*u*.001,front+.006-v*.001+u*u*.011,u*.46,.66-v*.63,-.84,(u+1)*.5,v,10)
      open[k*4+1]=-round(19+v*15)
      if(i>-4&&j)trim.push(k-10,k-9,k,k-10,k,k-1)
     }
    }
    // Tapered wisps follow the scalp under the same hat as the head.
    // The three layers of beard carry shorter whiskers at the edge.
    let seed=341
    const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const strand=(i,beard)=>{
     const j=i*3,w=i*4,x=pos[j],y=pos[j+1],z=pos[j+2],nx=nor[w]/127,ny=nor[w+1]/127,nz=nor[w+2]/127
     const height=roll()*.003+.0016,length=roll()*.009+.009
     const dx=beard?.002*(roll()-.5):Math.sign(x+.021)*length*.42*(1-abs(nx))
     const dy=beard?-length*.62:-length*(.31+roll()*.42),dz=beard?.001:length*(z<ezM+.038?-.42:.72)
     const start=next
     for(const t of [0,.33,.66,1])for(const side of [-1,1]){
      const r=side*.00072*(1-.72*t),out=height*Math.sin(t*2.9)-.00025
      const k=point(x+t*dx+nx*out+r*(1-abs(nx)),y+t*dy+ny*out+(beard?0:r*abs(nx)),z+t*dz+nz*out-r*nx,nx,ny,nz,(side+1)/2,t,beard?9:7)
      if(beard)for(let b=0;b<3;b++)open[k*4+b]=open[w+b]
     }
     for(let k=start;k<start+6;k+=2)trim.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+1,k,k+2,k+3,k+1)
    }
    // A replacement parting has its own outline. Root the wisps on
    // that scalp so they come away with the rest of the hair.
    if(!swap||hairHead)for(let n=0;n<900&&next+8<=detail+32+27+12*8;n++){
     const i=(roll()*(hairHead?hairHead.a.kind.length:m))|0,v=(hairHead?hairAt:headAt)+i
     if(hairHead?!keepHairH[i]:q.kind[i]>1)continue
     const y=pos[v*3+1]-eyM,z=pos[v*3+2]-ezM
     if(y<.023||y<.061&&z<.035||y<.046&&abs(pos[v*3])<.059)continue
     strand(v,false)
    }
    if(BLAYERS)for(let n=0;n<6;n++){
     const i=beardAt+2*beardSrc.length+((roll()*beardSrc.length)|0)
     if(uv[i*2]>.42)strand(i,true)
    }
   }
   const limX=sex==='w'?[.064,.074]:[.068,.078]
   const glass={bridgeZ:bridgeZ<5?bridgeZ:ezM-.02,templeX:max(limX[0],min(limX[1],templeX?templeX-.004:.072)),earZ:earZ>-5?min(earZ,ezM+.112):ezM+.105}
   const hatMarks=hairHead?{wide:hairHead.marks.wide,front:hairHead.marks.front+by[2],back:hairHead.marks.back+by[2]}:hairStyle==='bald'?{wide:.152,front:head.marks.front+by[2],back:midZ+by[2]+.165}:{front:head.marks.front+by[2],back:head.marks.back+by[2]}
   Object.assign(marks,head.marks,{eyes:head.marks.eyes.map(([x,y,z,w])=>[x+by[0],y+by[1],z+by[2],w]),...hatMarks,by,glass,foreUV})
  }
  // Lift the knee and the tops of the leg wraps together. Keep the
  // foot, the hip and the hinges of the common walking rig in place.
  if(people==='krell'){
   const y=this.mark(V,'calf1')[1]
   for(let i=0;i<headAt;i++){
    const k=i*3,m=ss(.21,.11,abs(pos[k]))*ss(.28,.025,abs(pos[k+1]-y))
    pos[k+1]+=.065*m
   }
  }
  const rest=this.rest(V,sex,sole)
  marks.neck=this.mark(V,'neck');marks.fore=rest.head[8]*marks.neck[0]+rest.head[10]*marks.neck[2]+rest.head[14]
  // An open collar can reveal the top of a shoulder when the head
  // turns. Leave the supporting triangles underneath the rim.
  if(detail)for(let j=0;j<a.at.length;j++){
   const i=a.at[j]
   if(V[3*i+1]<throat-(backing[i]?.093:.035)||abs(V[3*i])>.191)continue
   cover[i]=0
   const w=ss(throat-.093,throat,V[3*i+1])
   for(let k=0;k<3;k++){
    const e=3*j+k
    pos[e]+=(V[3*i+k]-pos[e])*w*.55
   }
  }
  const levels=[0,1,2].map(l=>{
   // Crowd bodies only use the two distant cuts. Skip the finest one
   // before remapping vertices, so its unique corners go away as well.
   if(farOnly&&!l)return new Uint16Array(0)
   const idx=[],t=a['t'+l];for(let i=0;i<t.length;i+=3){const x=a.at[t[i]],y=a.at[t[i+1]],z=a.at[t[i+2]];if(cover[x]&&cover[y]&&cover[z])continue;idx.push(t[i],t[i+1],t[i+2])}
   cut.forEach(({g,m},c)=>{const q=g.a,t=q['t'+l],o=over[c],s=starts[c],cuffs=cut.slice(c+1).some(d=>d.g.meta?.kind==='coat'),wrist=i=>cuffs&&[8,9,10,16,17,18].includes(a.joint[q.by[i]*4]),tucked=cut[c].P,gone=i=>tucked[i*3+1]<throat&&o[q.on[i*3]]&&o[q.on[i*3+1]]&&o[q.on[i*3+2]];for(let i=0;i<t.length;i+=3)if(!(gone(t[i])&&gone(t[i+1])&&gone(t[i+2]))&&!(wrist(t[i])||wrist(t[i+1])||wrist(t[i+2])))idx.push(s+t[i],s+t[i+1],s+t[i+2])})
   if(head){
    const q=head.a,t=q['t'+l]
    for(let i=0;i<t.length;i+=3){
     const u=t[i],v=t[i+1],w=t[i+2]
     if(swap&&q.kind[u]===1&&!(isLashF(u)&&isLashF(v)&&isLashF(w)))continue
     idx.push(headAt+u,headAt+v,headAt+w)
    }
   }
   if(hairHead){
    const hq=hairHead.a,t=hq['t'+l]
    for(let i=0;i<t.length;i+=3){
     const u=t[i],v=t[i+1],w=t[i+2]
     if(hq.kind[u]===1){if(keepHairH[u]===2||keepHairH[v]===2||keepHairH[w]===2)idx.push(hairAt+u,hairAt+v,hairAt+w)}
     else if(hq.kind[u]===0&&keepHairH[u]===1&&keepHairH[v]===1&&keepHairH[w]===1)idx.push(hairAt+u,hairAt+v,hairAt+w)
    }
   }
   if(BLAYERS){
    const bt=beardTris[l],layers=l===2?1:BLAYERS
    for(let b=0;b<layers;b++){const off=beardAt+b*beardSrc.length;for(let i=0;i<bt.length;i+=3)idx.push(off+beardMap[bt[i]],off+beardMap[bt[i+1]],off+beardMap[bt[i+2]])}
   }
   if(!l)idx.push(...trim)
   return Uint16Array.from(idx)
  })
  // Leave out every point that nothing uses.
  const map=new Int32Array(count).fill(-1);let k=0;for(const l of levels)for(const i of l)if(map[i]<0)map[i]=k++
  const pack=(A,w)=>{const o=new A.constructor(k*w);for(let i=0;i<count;i++)if(map[i]>=0)for(let j=0;j<w;j++)o[map[i]*w+j]=A[i*w+j];return o}
  for(const l of levels)for(let i=0;i<l.length;i++)l[i]=map[l[i]]
  return {position:pack(pos,3),normal:pack(nor,4),uv:pack(uv,2),skinIndex:pack(ji,4),skinWeight:pack(jw,4),part:pack(part,4),blink:farOnly?null:pack(blink,4),agape:farOnly?null:pack(open,4),levels,rest,marks,lift,count:k}
 }
}
const blend=[0,0,0,0],at=[0,0,0]
