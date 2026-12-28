// Everywhere there is to sit down. Whoever builds a bench says so here, and it
// can be sat on: the player's weight off their feet, the whole screen given
// over to the view, and nothing at all to do.
import {Vector3,Quaternion,Euler} from 'three'
import {prices} from '../shared/keepers.js'
import {stock,piece} from './props.js'
import {provision} from './supplies.js'
const {hypot,sin,cos,abs,atan2,min,max,PI}=Math
const book=new Set(),sources=new Set()
// list: x, y of the seat itself, z, the way it faces, how long it is, and what sort.
export function seated(root,list){if(list?.length)book.add({root:new WeakRef(root),list})}
export const seatsFrom=f=>{sources.add(f);return ()=>sources.delete(f)}
const v=new Vector3(),q0=new Quaternion(),e0=new Euler()
export function makeSeats(g,{send,note}){
 let found=null,asked=-9
 // Whether the thing it belongs to is really standing there.
 const there=o=>{let top=o;while(top){if(!top.visible)return false;if(top.isScene)return true;top=top.parent}return false}
 function gather(q){
  const out=[]
  for(const s of book){
   const root=s.root.deref();if(!root){book.delete(s);continue}
   const {elements:m}=root.matrixWorld;if(hypot(m[12]-q.x,m[14]-q.z)>520)continue
   let up=null
   for(const [x,y,z,a,w=0,kind='bench'] of s.list){
    v.set(x,y,z).applyMatrix4(root.matrixWorld);if(abs(v.x-q.x)>4||abs(v.z-q.z)>4||abs(v.y-q.y-.4)>1)continue
    if(up===null)up=there(root);if(!up)break
    root.getWorldQuaternion(q0);e0.setFromQuaternion(q0,'YXZ');out.push({x:v.x,y:v.y,z:v.z,a:a+e0.y,w,kind})
   }
  }
  for(const f of sources)for(const s of f(q))if(abs(s.x-q.x)<4&&abs(s.z-q.z)<4&&abs(s.y-q.y-.4)<1.2)out.push(s)
  return out
 }
 const taken=(x,z)=>(g.players||[]).some(p=>p.id!==g.p.id&&p.doing&&hypot(p.doing.x-x,p.doing.z-z)<.55)||[...(g.towns?.near(x,z,.7)||[]),...(g.holds?.near(x,z,.7)||[])].some(b=>!b.still&&hypot(b.x-x,b.z-z)<.5)
 // The nearest free place in front of you.
 function near(){
  const q=g.walker;if(!q||q.swim||q.lift||g.p.flight||g.p.soar||g.odd.busy)return null
  if(g.clock-asked<.16)return found
  asked=g.clock;found=null;let score=1e9
  for(const s of gather(q)){
   // Along a long bench, whichever stretch of it is looked at.
   const c=cos(s.a),n=sin(s.a),reach=max(0,s.w/2-.3),dx=q.x+sin(q.yaw)*.9-s.x,dz=q.z-cos(q.yaw)*.9-s.z,along=max(-reach,min(reach,dx*c-dz*n))
   for(const u of reach?[along,along-.7,along+.7]:[0]){
    if(abs(u)>reach+.01)continue
    const x=s.x+c*u,z=s.z-n*u,X=x-q.x,Z=z-q.z,d=hypot(X,Z);if(d>1.9)continue
    const aim=d<.45?1:(X*sin(q.yaw)-Z*cos(q.yaw))/d;if(aim<.78)continue
    const k=d-aim+abs(u-along)*.5;if(k>=score||taken(x,z))continue
    score=k;found={...s,x,z}
   }
  }
  return found
 }
 function use(s=near()){
  if(!s)return false
  const q=g.walker
  // Something without a back is sat on from whichever side one comes.
  let yaw=atan2(sin(s.a),-cos(s.a));if(s.kind==='log'||s.kind==='stool'&&!s.fixed){const to=atan2(q.x-s.x,s.z-q.z);yaw=s.kind==='stool'?to:cos(to-yaw)<0?yaw+PI:yaw}
  g.stowTool?.();g.odd.sit({x:s.x,z:s.z,top:s.y,yaw,table:s.kind==='table',done:clear});g.great?.sat(s);found=null;return true
 }
 // --- supper
 // A table at an inn is served. One's own table has what one brought to it.
 const table=()=>{const s=g.odd.seat;return s?.table&&!s.up?s:null}
 const inn=()=>{const q=g.walker,t=table()&&g.townAt?.(),l=t?.lots.find(l=>l.room);if(!l)return null;const p=t.local(q.x,q.z);return abs(p.x-l.x)<l.w/2&&abs(p.z-l.z)<l.d/2&&abs(q.y-l.y)<2?l:null}
 let plate=null
 const clear=()=>{const p=plate;plate=null;p?.removeFromParent();p?.release?.()}
 function supper(){if(!inn())return false;send('inn',{op:'meal'});return true}
 function serve(){
  const s=table();if(!s)return
  clear();const X=sin(s.yaw),Z=-cos(s.yaw),at=(f,u,h=0)=>[s.x+X*f-Z*u,s.top+.39+h,s.z+Z*f+X*u],a=-s.yaw
  plate=stock([piece('tankard',...at(.6,.27),a+2.2,1),piece('batard',...at(.6,-.22),a+.9,.6)])
  const bowl=provision('stew');bowl.position.set(...at(.52,0,.1));bowl.rotation.y=a+.9;bowl.scale.setScalar(.235);plate.add(bowl);g.scenery?.add(plate)
  g.walker.pitch=min(g.walker.pitch,-.38)
 }
 const line=()=>g.odd.seat?.free?(inn()?`<kbd>Q</kbd> Supper · ${prices.meal} crowns &nbsp; `:table()?'<kbd>Q</kbd> Eat something &nbsp; ':'')+'<kbd>E</kbd> Stand up':''
 return {near,use,supper,serve,line,clear,verb:s=>g.great?.verb(s)||(s.kind==='table'?'Sit down at the table':'Sit down for a while'),count:()=>book.size}
}
