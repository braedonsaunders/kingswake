// One body for everybody on the lake. It is given a shape, a face is set on it,
// and whatever that person wears is cut to fit: the clothes hang from points of
// the body, so they go wherever it goes and nothing is ever painted on.
// Written by tools/people/build.py out of MakeHuman and Microsoft Rocketbox.
// No three and no page in here: it does its work in a room of its own (tailorShop.js).
import {RIG,BUILD} from './rig.js'
const {min,max,abs,sqrt,hypot,round}=Math
const kinds={i1:Int8Array,u1:Uint8Array,i2:Int16Array,u2:Uint16Array,i4:Int32Array,u4:Uint32Array,f4:Float32Array}
export async function unfold(response){
 const raw=new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),n=new DataView(raw.buffer).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n))),a={}
 for(const [k,[c,at,size]] of Object.entries(meta.arrays))a[k]=new kinds[c](raw.buffer,4+n+at,size)
 return {...meta,a}
}
const SLOTS={skin:0,top:1,bottom:2,second:3,hair:4,fixed:5,under:6}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// The turn that lays the frame (down, forward) of a limb on the frame it is to have.
function turn(d,f,D,F){
 const e=cross(d,f),E=cross(D,F);return [0,1,2].map(r=>[0,1,2].map(c=>D[r]*d[c]+F[r]*f[c]+E[r]*e[c]))
}
const square=(d,f)=>norm(sub(f,d.map(v=>v*dot(d,f))))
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
 shape(sex,o={},head=null){
  const {a,span,axes,fine}=this.b,V=this.base[sex].slice()
  const lay=(k,x)=>{const q=a[sex+'.'+k];if(!q||!x)return;const f=span[sex+'.'+k]/32767*x;for(let i=0;i<q.length;i++)V[i]+=q[i]*f}
  const two=(v,up,down)=>v>0?lay(up,v):v<0&&lay(down,-v)
  two(o.weight||0,'fat','thin');two(o.muscle||0,'strong','slight');two(o.bust||0,'full','flat');lay('old',max(0,o.age||0))
  for(const n of fine){const x=o[n];if(!x)continue;const q=a['f.'+n],at=a['i.'+n],f=span['f.'+n]/32767*x;for(let i=0;i<at.length;i++)for(let k=0;k<3;k++)V[at[i]*3+k]+=q[i*3+k]*f}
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
  return g.rim=Uint8Array.from({length:m},(_,i)=>round(far[w[i]]/.04*255))
 }
 // The whole person. wear: garments from the innermost out; head: from heads/; bare: how much is left out for a crowd.
 make({sex='m',shape={},wear=[],head=null,crowd=false}){
  const {b,n}=this,{a}=b,V=this.shape(sex,shape,head),lift=crowd?this.level(V,sex):null,N=new Float32Array(n*3),full=a.full
  for(let i=0;i<full.length;i+=3){const p=full[i]*3,q=full[i+1]*3,r=full[i+2]*3,x=V[q]-V[p],y=V[q+1]-V[p+1],z=V[q+2]-V[p+2],u=V[r]-V[p],v=V[r+1]-V[p+1],w=V[r+2]-V[p+2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;for(const k of [p,q,r]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}}
  for(let i=0;i<n*3;i+=3){const l=hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}
  // The tights and skirts that some garments hang from have no skin of their own.
  const lost=(h,v)=>h[v>>3]>>(v&7)&1,cover=new Uint8Array(n),dim=new Float32Array(13380).fill(1)
  const cut=wear.map((g,rank)=>{
   const q=g.a,m=q.on.length/3,P=new Float32Array(m*3),{w,off}=g.span,kw=w/32767,ko=off/32767,sc=[0,1,2].map(k=>{const s=g.scale[k];return s?abs(V[s[0]*3+k]-V[s[1]*3+k])/s[2]:1}),lift=g.lift+rank*.0012
   for(let i=0;i<m;i++)for(let k=0;k<3;k++){let v=q.off[i*3+k]*ko*sc[k];for(let j=0;j<3;j++){const o=q.on[i*3+j]*3+k,f=q.w[i*3+j]*kw;v+=(V[o]+(lift?N[o]*lift:0))*f}P[i*3+k]=v}
   return {g,P,m,rank}
  })
  // What is laced in under a bodice goes where the bodice goes.
  const laced=cut.findIndex(c=>c.g.meta?.kind==='over'&&!c.g.meta.wide)
  if(sex==='w')cut.forEach((c,i)=>{if(i>=laced&&['top','gown','suit','over','coat'].includes(c.g.meta?.kind))this.span(c,V)})
  // Nobody's shirt comes through their coat: whatever is worn below keeps to the
  // room that there is under what is worn above it, and so does the skin.
  const under=Array.from({length:cut.length+1},()=>null);let least=null
  for(let c=cut.length-1;c>=0;c--){
   const {g,rank}=cut[c],r=g.a.room,up=g.lift+rank*.0012-(c===laced?.0065:g.meta?.wide&&g.meta.kind!=='over'?.0062:.0024),n0=r.length;least=least?least.slice():new Float32Array(n0).fill(9)
   for(let v=0;v<n0;v++)if(r[v]<127)least[v]=min(least[v],r[v]*.0005+up);under[c]=least
  }
  for(let c=0;c<cut.length-1;c++){
   const {g:{a:q,span},P,m}=cut[c],L=under[c+1],kw=span.w/32767
   for(let i=0;i<m;i++){
    let lim=0,h=0,nx=0,ny=0,nz=0;for(let k=0;k<3;k++)at[k]=P[i*3+k]
    for(let j=0;j<3;j++){const v=q.on[i*3+j],w=q.w[i*3+j]*kw;if(v>=L.length||L[v]>8){lim=9;break}lim+=L[v]*w;for(let k=0;k<3;k++)at[k]-=V[v*3+k]*w;nx+=N[v*3]*w;ny+=N[v*3+1]*w;nz+=N[v*3+2]*w}
    if(lim>8)continue;const l=hypot(nx,ny,nz)||1;h=(at[0]*nx+at[1]*ny+at[2]*nz)/l-lim;if(h>0){P[i*3]-=nx/l*h;P[i*3+1]-=ny/l*h;P[i*3+2]-=nz/l*h}
   }
  }
  // Breeches go down inside a high boot, all the way round, and not here in and there out.
  cut.forEach((o,k)=>{if(!o.g.meta?.tall)return
   for(const side of [-1,1]){
    let high=-9;const Q=o.P,mine=[];for(let i=0;i<o.m;i++)if(Q[i*3]*side>0){mine.push(i);high=max(high,Q[i*3+1])}
    const A=20,T=new Float32Array(A).fill(-9),R=new Float32Array(A).fill(9),rim=mine.filter(i=>Q[i*3+1]>high-.1),cx=rim.reduce((n,i)=>n+Q[i*3],0)/rim.length,cz=rim.reduce((n,i)=>n+Q[i*3+2],0)/rim.length,turn=(x,z)=>(Math.atan2(x-cx,z-cz)/(2*Math.PI)+1)*A%A
    for(const i of rim){const q=turn(Q[i*3],Q[i*3+2])|0;T[q]=max(T[q],Q[i*3+1])}
    for(const i of rim){const q=turn(Q[i*3],Q[i*3+2])|0;if(Q[i*3+1]>T[q]-.03)R[q]=min(R[q],hypot(Q[i*3]-cx,Q[i*3+2]-cz))}
    for(let q=0;q<A;q++)if(R[q]>8){let e=1;while(e<A&&R[(q+e)%A]>8)e++;T[q]=T[(q+e)%A];R[q]=R[(q+e)%A]}
    for(let c=0;c<k;c++){if(!['legs','suit'].includes(cut[c].g.meta?.kind))continue
     const {P,m}=cut[c];for(let i=0;i<m;i++){
      const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(x*side<=0||y>high+.03||y<high-.3)continue
      const u=(turn(x,z)-.5+A)%A,q=u|0,f=u-q,n=(q+1)%A,top=min(T[q],T[n])*.5+(T[q]*(1-f)+T[n]*f)*.5,room=min(R[q]*(1-f)+R[n]*f,max(R[q],R[n]))-.0012,r=hypot(x-cx,z-cz);let t=max(0,min(1,(top+.007-y)/.014));t*=t*(3-2*t)
      if(r>room&&t){const g=1+(room/r-1)*t;P[i*3]=cx+(x-cx)*g;P[i*3+2]=cz+(z-cz)*g}
     }}
   }
  })
  const arms=v=>{let b=0;for(let k=1;k<4;k++)if(a.weight[v*4+k]>a.weight[v*4+b])b=k;const j=a.joint[v*4+b];return j>5&&j<11||j>13}
  // A coat or an apron over a wide skirt goes round the skirt, and an apron round
  // whatever else there is.
  // A cuff that hangs down beside the hip is no part of the skirt.
  let broad=0;if(cut.some(c=>c.g.meta?.wide)){for(let v=0;v<13380;v++)if(V[v*3+1]<.1&&V[v*3+1]>-.16&&!arms(v))broad=max(broad,abs(V[v*3]));broad+=.075}
  for(let c=0;c<cut.length-1;c++){
   const apron=o=>o.g.meta?.wide&&o.g.meta.kind==='over',skirt=cut[c].g.meta?.wide;if(!skirt&&!cut.slice(c+1).some(apron))continue
   const A=72,H=56,{P,g:{a:{t0,by}}}=cut[c],sleeve=i=>P[i*3+1]>-.16&&abs(P[i*3])>broad||arms(by[i]),R=new Float32Array(A*H),top=.34,step=.021,zc=V[this.b.marks.thigh1[0]*3+2],put=(x,y,z)=>{const h=(top-y)/step|0;if(h<0||h>=H||y>top)return;const q=((Math.atan2(x,-(z-zc))/(2*Math.PI)+1)*A|0)%A,r=hypot(x,z-zc);if(r>R[h*A+q])R[h*A+q]=r}
   for(let i=0;i<t0.length;i+=3){if(sleeve(t0[i])||sleeve(t0[i+1])||sleeve(t0[i+2]))continue;const p=t0[i]*3,q=t0[i+1]*3,r=t0[i+2]*3;for(const [u,v] of [[1,0],[0,1],[0,0],[.5,.5],[.5,0],[0,.5],[.33,.33],[.66,.17],[.17,.66]]){const w=1-u-v;put(P[p]*w+P[q]*u+P[r]*v,P[p+1]*w+P[q+1]*u+P[r+1]*v,P[p+2]*w+P[q+2]*u+P[r+2]*v)}}
   for(let n=0;n<3;n++)for(let h=0;h<H;h++)for(let q=0;q<A;q++)if(!R[h*A+q])R[h*A+q]=max(R[h*A+(q+1)%A],R[h*A+(q+A-1)%A])
   // It lies over the folds and does not go down into every one of them.
   {const D=new Float32Array(A*H);for(let h=0;h<H;h++)for(let q=0;q<A;q++){let v=0;for(let e=-3;e<4;e++)for(let y=-1;y<2;y++)v=max(v,R[min(H-1,max(0,h+y))*A+(q+e+A)%A]);D[h*A+q]=v}
    for(let h=0;h<H;h++)for(let q=0;q<A;q++){let v=0,w=0;for(let e=-3;e<4;e++)for(let y=-1;y<2;y++){const r=D[min(H-1,max(0,h+y))*A+(q+e+A)%A];if(r){v+=r;w++}}R[h*A+q]=w?v/w:0}}
   for(let o=c+1;o<cut.length;o++){
    if(!skirt&&!apron(cut[o]))continue
    const {P:Q,m,g:{a:{by:near}}}=cut[o],gap=cut[o].g.meta.kind==='over'?.012:.01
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
  const skin=V.slice();if(under[0])for(let v=0;v<under[0].length;v++){const h=under[0][v];if(h<0)for(let k=0;k<3;k++)skin[v*3+k]+=N[v*3+k]*max(-.02,h)}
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
    const v=on[i*3],high=P[i*3+1]>throat,q=[0,1,2].map(j=>w[i*3+j]),sum=q[0]+q[1]+q[2]||1,k=high?.026*min(1,1.4*(soft[on[i*3]]*q[0]+soft[on[i*3+1]]*q[1]+soft[on[i*3+2]]*q[2])/sum):o[v]&&o[on[i*3+1]]&&o[on[i*3+2]]?.009:0
    if(k)for(let j=0;j<3;j++)P[i*3+j]-=N[v*3+j]*k
   }
  })
  let count=a.at.length;const starts=cut.map(c=>{const s=count;count+=c.m;return s}),headAt=count;if(head)count+=head.a.on.length/3
  const pos=new Float32Array(count*3),nor=new Int8Array(count*4),uv=new Float32Array(count*2),ji=new Uint8Array(count*4),jw=new Uint8Array(count*4),part=new Uint8Array(count*4),blink=new Int8Array(count*4),open=new Int8Array(count*4)
  const face=(i,x,y,z)=>{nor[i*4]=round(x*127);nor[i*4+1]=round(y*127);nor[i*4+2]=round(z*127)}
  let sole=9
  for(let i=0;i<a.at.length;i++){const v=a.at[i];for(let k=0;k<3;k++)pos[i*3+k]=skin[v*3+k];face(i,N[v*3],N[v*3+1],N[v*3+2]);uv[i*2]=a.uv[i*2]/65535;uv[i*2+1]=a.uv[i*2+1]/65535;for(let k=0;k<4;k++){ji[i*4+k]=a.joint[v*4+k];jw[i*4+k]=a.weight[v*4+k]}part[i*4]=sex==='m'?0:1;part[i*4+1]=0;part[i*4+2]=255*dim[v];part[i*4+3]=palm(v)?1:0}
  for(let v=0;v<13380;v++)if(this.used[v])sole=min(sole,V[v*3+1])
  // A garment moves with whatever it hangs from.
  const sum=new Float32Array(32),hipY=V[this.b.marks.thigh1[0]*3+1]+.02,kneeY=this.mark(V,'calf1')[1],LEFT=3,RIGHT=11
  cut.forEach(({g,P,m,rank},c)=>{
   const q=g.a,s=starts[c],rim=this.rim(g,P,m),arm=g.meta?.wide?this.sleeves(g,P,m,arms,broad-.075):null,GN=new Float32Array(m*3),t=q.t0,wl=q.weld
   for(let i=0;i<t.length;i+=3){const p=t[i]*3,o=t[i+1]*3,r=t[i+2]*3,x=P[o]-P[p],y=P[o+1]-P[p+1],z=P[o+2]-P[p+2],u=P[r]-P[p],v=P[r+1]-P[p+1],w=P[r+2]-P[p+2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;for(const k of [wl[t[i]]*3,wl[t[i+1]]*3,wl[t[i+2]]*3]){GN[k]+=nx;GN[k+1]+=ny;GN[k+2]+=nz}}
   for(let i=0;i<m;i++){
    const e=s+i,k0=wl[i]*3,l=hypot(GN[k0],GN[k0+1],GN[k0+2])||1;for(let k=0;k<3;k++)pos[e*3+k]=P[i*3+k];face(e,GN[k0]/l,GN[k0+1]/l,GN[k0+2]/l);uv[e*2]=q.uv[i*2]/32767*4;uv[e*2+1]=q.uv[i*2+1]/32767*4;sole=min(sole,P[i*3+1])
    sum.fill(0);for(let j=0;j<3;j++){const v=q.on[i*3+j]*4,f=max(0,q.w[i*3+j]);for(let k=0;k<4;k++)sum[a.joint[v+k]]+=a.weight[v+k]*f}
    // A skirt is one piece of cloth: it goes from one leg to the other without a seam, whatever fold it is in.
    if(arm?.[i]>0&&!arms(q.by[i])){sum.fill(0);sum[P[i*3]>0?15:7]=1}
    if(g.meta?.wide&&P[i*3+1]<hipY&&!(arm[i]>0)){const y=P[i*3+1],soft=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)},side=soft(-.13,.13,P[i*3]),leg=soft(hipY,hipY-.16,y),low=leg*soft(kneeY+.1,kneeY-.12,y);sum.fill(0);sum[0]=1-leg;sum[RIGHT]=(leg-low)*side;sum[RIGHT+1]=low*side;sum[LEFT]=(leg-low)*(1-side);sum[LEFT+1]=low*(1-side)}
    let tot=0;for(let k=0;k<4;k++){let h=0;for(let j=1;j<19;j++)if(sum[j]>sum[h])h=j;ji[e*4+k]=h;blend[k]=sum[h];tot+=sum[h];sum[h]=-1}
    let left=255;for(let k=3;k>0;k--){const v=round(blend[k]/tot*255);jw[e*4+k]=v;left-=v}jw[e*4]=left
    part[e*4]=g.no;part[e*4+1]=q.slot[i];part[e*4+2]=q.ao[i];part[e*4+3]=rim[i]
   }
  })
  const marks={}
  if(head){
   const q=head.a,m=q.on.length/3,B=this.base[sex],F=this.bare,kp=head.span.p/32767
   for(let i=0;i<m;i++){
    const e=headAt+i,l=q.lean[i]/255;let nx=q.n[i*3]/127,ny=q.n[i*3+1]/127,nz=q.n[i*3+2]/127,mx=0,my=0,mz=0
    for(let k=0;k<3;k++){let v=q.p[i*3+k]*kp;for(let j=0;j<3;j++){const o=q.on[i*3+j]*3+k;v+=(F[o]-B[o])*q.w[i*3+j]/32767}pos[e*3+k]=v}
    if(l){for(let j=0;j<3;j++){const o=q.on[i*3+j]*3,w=q.w[i*3+j]/32767;mx+=N[o]*w;my+=N[o+1]*w;mz+=N[o+2]*w}nx+=(mx-nx)*l;ny+=(my-ny)*l;nz+=(mz-nz)*l}
    const r=hypot(nx,ny,nz)||1;face(e,nx/r,ny/r,nz/r);uv[e*2]=q.uv[i*2]/65535;uv[e*2+1]=q.uv[i*2+1]/65535
    // Skin moves with the skin of the body; hair and eyes go with the skull.
    sum.fill(0);for(let j=0;j<3;j++){const v=q.on[i*3+j]*4,f=q.w[i*3+j];for(let k=0;k<4;k++)sum[a.joint[v+k]]+=a.weight[v+k]*f}
    const deep=q.kind[i]>99,c=q.kind[i]&&!deep?0:sum[1]/((sum[1]+sum[2])||1)*max(l,.0);ji[e*4]=2;ji[e*4+1]=1;jw[e*4+1]=round(c*255);jw[e*4]=255-jw[e*4+1]
    part[e*4]=255;part[e*4+1]=q.kind[i]===1?4:0;part[e*4+2]=deep?round((q.kind[i]-100)*2.4):255;part[e*4+3]=q.kind[i]===2?1:q.kind[i]===1?2:3
    for(let k=0;k<3;k++){blink[e*4+k]=q.blink[i*3+k];open[e*4+k]=q.open[i*3+k]}
   }
   // How far the eyes went with the rest, for whoever has a hat to put on.
   const go=[0,0,0];let many=0;for(let i=0;i<m;i++)if(q.kind[i]===2){many++;for(let k=0;k<3;k++)go[k]+=pos[(headAt+i)*3+k]-q.p[i*3+k]*kp}
   const by=go.map(v=>v/(many||1));Object.assign(marks,head.marks,{eyes:head.marks.eyes.map(([x,y,z,w])=>[x+by[0],y+by[1],z+by[2],w]),front:head.marks.front+by[2],back:head.marks.back+by[2],by})
  }
  const rest=this.rest(V,sex,sole)
  marks.neck=this.mark(V,'neck');marks.fore=rest.head[8]*marks.neck[0]+rest.head[10]*marks.neck[2]+rest.head[14]
  const levels=[0,1,2].map(l=>{
   const idx=[],t=a['t'+l];for(let i=0;i<t.length;i+=3){const x=a.at[t[i]],y=a.at[t[i+1]],z=a.at[t[i+2]];if(cover[x]&&cover[y]&&cover[z])continue;idx.push(t[i],t[i+1],t[i+2])}
   cut.forEach(({g,m},c)=>{const q=g.a,t=q['t'+l],o=over[c],s=starts[c],cuffs=cut.slice(c+1).some(d=>d.g.meta?.kind==='coat'),wrist=i=>cuffs&&[8,9,10,16,17,18].includes(a.joint[q.by[i]*4]),tucked=cut[c].P,gone=i=>tucked[i*3+1]<throat&&o[q.on[i*3]]&&o[q.on[i*3+1]]&&o[q.on[i*3+2]];for(let i=0;i<t.length;i+=3)if(!(gone(t[i])&&gone(t[i+1])&&gone(t[i+2]))&&!(wrist(t[i])||wrist(t[i+1])||wrist(t[i+2])))idx.push(s+t[i],s+t[i+1],s+t[i+2])})
   if(head){const t=head.a['t'+l];for(let i=0;i<t.length;i++)idx.push(headAt+t[i])}
   return Uint16Array.from(idx)
  })
  // Leave out every point that nothing uses.
  const map=new Int32Array(count).fill(-1);let k=0;for(const l of levels)for(const i of l)if(map[i]<0)map[i]=k++
  const pack=(A,w)=>{const o=new A.constructor(k*w);for(let i=0;i<count;i++)if(map[i]>=0)for(let j=0;j<w;j++)o[map[i]*w+j]=A[i*w+j];return o}
  for(const l of levels)for(let i=0;i<l.length;i++)l[i]=map[l[i]]
  return {position:pack(pos,3),normal:pack(nor,4),uv:pack(uv,2),skinIndex:pack(ji,4),skinWeight:pack(jw,4),part:pack(part,4),blink:pack(blink,4),agape:pack(open,4),levels,rest,marks,lift,count:k}
 }
}
const blend=[0,0,0,0],at=[0,0,0]
