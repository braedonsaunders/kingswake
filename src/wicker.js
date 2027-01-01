// A basket somebody carries on their arm: withies woven in front of and behind
// their stakes, a twisted rim and a hoop to hold it by. Its foot is at y=0 and
// the hand goes round the hoop at .41.
import * as T from 'three'
const {sin,cos,PI,abs,sqrt}=Math
export function wicker({w=.17,d=.125,h=.17,top=.41,distant=false}={}){
 const p=[],n=[],c=[],index=[],stakes=distant?6:15,rows=distant?5:9,tone=new T.Color()
 const P=new T.Vector3(),N=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),up=new T.Vector3(0,1,0)
 // A round withy along a line of points, k sided.
 function withy(line,r,k,hex,{closed=false,flat=1,shade=()=>1}={}){
  const start=p.length/3,m=line.length
  for(let i=0;i<m;i++){
   const a=line[closed?(i-1+m)%m:Math.max(0,i-1)],b=line[closed?(i+1)%m:Math.min(m-1,i+1)];D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();N.crossVectors(abs(D.y)>.8?P.set(1,0,0):up,D).normalize();B.crossVectors(D,N)
   tone.setHex(hex).multiplyScalar(shade(i))
   for(let j=0;j<k;j++){const q=j/k*2*PI,x=cos(q),y=sin(q);p.push(line[i][0]+(N.x*x+B.x*y*flat)*r,line[i][1]+(N.y*x+B.y*y*flat)*r,line[i][2]+(N.z*x+B.z*y*flat)*r);n.push(N.x*x+B.x*y,N.y*x+B.y*y,N.z*x+B.z*y);const s=.72+.28*(y*.5+.5);c.push(tone.r*s,tone.g*s,tone.b*s)}
  }
  for(let i=0;i<(closed?m:m-1);i++)for(let j=0;j<k;j++){const a=start+i*k+j,b=start+i*k+(j+1)%k,e=start+(i+1)%m*k+j,f=start+(i+1)%m*k+(j+1)%k;index.push(a,b,e,b,f,e)}
 }
 const swell=v=>.74+.36*sqrt(v)-.06*v,hues=[0xb98a52,0xa87a45,0xc79a60,0x9c6f3e]
 for(let r=0;r<rows;r++){
  const v=r/(rows-1),y=.012+h*v,s=swell(v),m=stakes*2
  withy(Array.from({length:m},(_,i)=>{const a=i/m*2*PI,e=i%2?0:(((i>>1)+r)%2?.0055:-.0055);return [cos(a)*(w*s+e),y,sin(a)*(d*s+e)]}),distant?.021:.0108,4,hues[(r*7+3)%4],{closed:true,flat:.92,shade:i=>i%2?.74:((i>>1)+r)%2?1.08:.6})
 }
 if(!distant)for(let i=0;i<stakes;i++){const a=(i+.25)/stakes*2*PI;withy([0,.5,1].map(v=>[cos(a)*w*swell(v),.005+h*v*1.04,sin(a)*d*swell(v)]),.005,4,0x7d5a34)}
 // The rim, two rods laid round one another.
 const twists=distant?[0]:[0,PI],rim=distant?14:44,hoop=distant?10:26
 for(const e of twists)withy(Array.from({length:rim},(_,i)=>{const a=i/rim*2*PI,t=a*11+e;return [cos(a)*(w*1.04+.006*cos(t)),h+.02+.006*sin(t),sin(a)*(d*1.04+.006*cos(t))]}),.0075,4,0xb5854c,{closed:true})
 for(const e of twists)withy(Array.from({length:hoop+1},(_,i)=>{const t=i/hoop,a=PI*t,q=t*PI*7+e;return [cos(a)*w*1.02+.0055*cos(q)*sin(a),h*.75+(top-h*.75)*sin(a)**.8+.0055*cos(q)*abs(cos(a)),.0055*sin(q)]}),distant?.011:.007,4,0xa87a45)
 // What is in it: a cloth tucked over, with a loaf making a hill of it.
 const R=distant?2:5,S=distant?10:18,at=(i,j)=>{const a=j/S*2*PI,r=i/R;return [cos(a)*w*.99*r,h-.012+.052*(1-r*r)+.007*sin(a*3+r*5)*r,sin(a)*d*.99*r]},from=p.length/3
 for(let i=0;i<=R;i++)for(let j=0;j<=S;j++){const a=at(i,j),u=at(Math.min(R,i+1),j),o=at(Math.max(0,i-1),j),l=at(i,j+1),m=at(i,j-1);P.set(u[0]-o[0],u[1]-o[1],u[2]-o[2]);B.set(l[0]-m[0],l[1]-m[1],l[2]-m[2]);N.crossVectors(B,P);if(N.lengthSq()<1e-12)N.set(0,1,0);N.normalize();if(N.y<0)N.negate();p.push(...a);n.push(N.x,N.y,N.z);tone.setHex((j+i*2)%6<1?0x8f4438:0xe2d6bd).multiplyScalar(.7+.3*(1-i/R*.6));c.push(tone.r,tone.g,tone.b)}
 for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=from+i*(S+1)+j;index.push(a,a+1,a+S+1,a+1,a+S+2,a+S+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index);return g
}
