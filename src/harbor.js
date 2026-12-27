import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {Mason,sides,iron} from './portsMason.js'
import {yard,band,moulding,lathe,dark,pitch,honey,cream,oiled,tarred,ringed,hash} from './shipwright.js'
import {hang,turns} from './cordage.js'
import {burning} from './flames.js'

// The homestead's fishing pier. Deck x -1.05 to 1.05 and z 0 at the shore to
// 4.8 over the water, its top at y .33 and the piles down to -2.7. The middle
// metre stays clear to walk on; everything else keeps to the sides.
const {sin,cos,PI}=Math
export function makePier(){
 const b=new Mason(),rnd=seeded(4177),top=.33
 // Boards laid across, no two cut quite alike, spiked at both ends.
 let z=.02
 for(let i=0;z<4.76;i++){
  const w=.2+.06*rnd(),x=1.04+.035*rnd(),lift=.006*rnd(),row=Math.floor(rnd()*13),slide=rnd(),tone=.72+.3*rnd(),tilt=.006*(rnd()-.5),end=Math.min(4.8,z+w)
  const at=(x,y,z)=>[x,top+y+lift+tilt*x,z],bevel=.008
  const strip=(a,c,N,shade,wide=.9)=>band(b,'deck',3,(q,e)=>{
   const [y,Z]=e?c:a,u=(q/1.5-1)*x
   return [at(u,y,Z),N,u/1.8+slide,(row+.05+wide*e)/13,honey,tone*shade]
  })
  strip([0,z+bevel],[0,end-bevel-.012],[0,1,0],1)
  strip([-bevel,z],[0,z+bevel],[0,.7,-.7],.8,.05);strip([0,end-bevel-.012],[-bevel,end-.012],[0,.7,.7],.8,.05)
  strip([-.06,z],[-bevel,z],[0,0,-1],.5,.3);strip([-bevel,end-.012],[-.06,end-.012],[0,0,1],.5,.3)
  for(const e of sides){
   b.face('deck',honey,...(e>0?[[x,-.06,end-.012],[x,-.06,z],[x,0,z],[x,0,end-.012]]:[[-x,-.06,z],[-x,-.06,end-.012],[-x,0,end-.012],[-x,0,z]]).map(p=>at(...p)),tone*.7,[0,.1,.05,.1,.05,.14,0,.14])
   for(const d of [.3,.7])lathe(b,'plain',iron,e*.93+.012*(rnd()-.5),top+lift+tilt*e-.001,z+w*d,[[.011,0],[.0095,.004],[0,.0055]],7)
  }
  z=end
 }
 // Bearers on cross heads, and the piles they are bolted to.
 for(const e of sides)moulding(b,'oak',dark,[[e*.78,.16,.02],[e*.78,.16,2.4],[e*.78,.16,4.78]],[1,0,0],[[-.075,-.1],[.075,-.1],[.085,-.08],[.085,.1],[-.085,.1],[-.085,-.08]])
 const piles=[.35,1.78,3.2,4.62]
 for(const z of piles){
  moulding(b,'oak',dark,[[-1.12,-.02,z+.1],[1.12,-.02,z+.1]],[0,0,1],[[-.06,-.08],[.06,-.08],[.07,-.06],[.07,.08],[-.07,.08],[-.07,-.06]])
  moulding(b,'oak',pitch,[[-1,-.18,z-.1],[1,-1.5,z-.1]],[0,0,1],[[-.03,-.06],[.03,-.06],[.03,.06],[-.03,.06]])
  for(const e of sides){
   const h=(z>4?1.1:.92)+.05*rnd(),lean=.02*(rnd()-.5),r=.094+.01*rnd()
   const x=e*.99
   lathe(b,'oak',pitch,x,-2.7,z,[[r*1.1,0],[r*1.05,2.62]],12)
   lathe(b,'oak',tarred,x,-.1,z,[[r*1.05,0],[r*1.03,.3],[r*.98,h],[r*.9,h+.07],[r*.5,h+.1],[0,h+.105]],12)
   lathe(b,'plain',iron,x,-.1+h-.02,z,[[r*1,0],[r*1.09,.004],[r*1.09,.046],[r*1,.05]],12)
   b.cord(turns(x+lean,.62,z,r*.99,.017,4,rnd()*6),.017,cream,7)
   if(z>1){
    const y=.18;b.tube('plain',iron,Array.from({length:17},(_,i)=>{const a=i*PI/8;return [x-e*(r+.02+.012*sin(a)),y-.05+.05*cos(a),z+.05*sin(a)]}),.0075,6)
   }
  }
 }
 // Hemp from pile to pile, hanging as it will.
 for(const e of sides)for(let i=0;i<3;i++){
  if(e>0&&i===2)continue
  b.cord(hang([e*(.99-.09),.66,piles[i]+.06],[e*(.99-.09),.66,piles[i+1]-.06],.09+.03*rnd(),12),.017,cream,7)
 }
 b.cord(hang([-.93,.84,4.56],[.93,.84,4.56],.12,14),.017,cream,7)
 // A ladder down into the water, and cleats to make a boat fast.
 for(const d of [0,.42])moulding(b,'oak',tarred,[[1.12,.62,3.62+d],[1.12,-1.3,3.62+d]],[1,0,0],[[-.022,-.034],[.022,-.034],[.022,.034],[-.022,.034]],{up:[0,0,1]})
 for(let y=.42;y>-1.25;y-=.27)b.tube('oak',oiled,[[1.12,y,3.6],[1.12,y,4.06]],.021,9)
 for(const [x,z,a] of [[-.84,4.2,.06],[.84,2.45,-.05]]){
  const c=b.at(x,top,z,a)
  c.box('oak',dark,0,.004,0,.1,.035,.3)
  for(const d of sides)lathe(c,'plain',iron,0,.036,d*.045,[[.017,0],[.014,.04],[.018,.055]],8)
  c.tube('plain',iron,[[0,.112,-.14],[0,.096,-.09],[0,.094,0],[0,.096,.09],[0,.112,.14]],t=>.019*(1-.55*Math.abs(2*t-1)**2),8)
  if(x<0)c.cord([...Array(26).keys()].map(i=>{const t=i/25,a=t*PI*6;return [.03*sin(a),.066+.012*cos(a*2)+t*.02,.1*cos(a*.5)]}),.013,cream,6)
 }
 // The lamp on its bracket at the head of the pier.
 const lx=-.99,lz=4.62
 b.tube('oak',tarred,[[lx,.9,lz],[lx,1.95,lz]],.04,9)
 b.tube('plain',iron,[[lx,1.86,lz],[lx+.1,1.97,lz],[lx+.26,1.98,lz],[lx+.34,1.92,lz]],.011,7)
 b.tube('plain',iron,[[lx,1.6,lz],[lx+.12,1.72,lz],[lx+.2,1.96,lz]],.008,6)
 const lamp=[lx+.34,1.9,lz]
 b.lamp(...lamp,.86,{glow:0})
 // Catch, tackle and cargo.
 b.put('crate',.68,top,.98,.08,.72);b.put('case',.66,top+.33,.94,-.22,.62);b.put('crate',.7,top,1.94,1.52,.62)
 b.put('barrel',-.67,top,2.42,.4,.66);b.put('barrel',-.69,top,3.02,2.1,.62);b.put('keg',-.62,top,1.42,1,.56);b.put('sack',-.69,top,.84,.5,.6)
 b.put('fishbasket',.7,top,3.1,.5,.62);b.put('coil',-.66,top,3.66,.7,.56);b.put('bucket',.74,top,2.86,2,.62)
 b.put('trap',.72,top,4.28,.3,.74);b.put('trout',.7,top+.13,3.08,.7,.86);b.put('perch',.66,top+.15,3.16,-.4,.9)
 // A net hung over the west rope to dry, corks along its head.
 const wide=1.24,knots=11,rows=6,mesh=(i,j)=>{
  const u=i/knots,v=j/rows,s=sin(u*PI)
  return [-1.05-.035*sin(v*PI)-.02*sin(u*9)*v,.655-.1*s-.42*v*(1-.18*s)+.015*sin(u*21)*v,1.9+wide*u+.03*sin(v*5+u*7)*v]
 }
 for(let i=0;i<knots;i++)for(let j=0;j<rows;j++)for(const d of [0,1])b.tube('hemp',0x8d7b58,[mesh(i+(d?1:0),j),mesh(i+(d?0:1),j+1)],.0042,3)
 for(let i=0;i<=knots;i+=2){const p=mesh(i,0);b.tube('plain',0xb98a56,[[p[0],p[1],p[2]-.035],[p[0],p[1]+.004,p[2]],[p[0],p[1],p[2]+.035]],t=>.024*sin(.3+t*2.5),8)}
 // A gaff leaning on the first pile.
 b.tube('oak',honey,[[.86,top,.62],[.97,1.72,.4]],.015,8)
 b.tube('plain',iron,[[.97,1.7,.4],[.978,1.82,.385],[.99,1.87,.36],[1.0,1.85,.325],[1,1.81,.32]],.0065,6)
 const root=b.finish(yard())
 root.name='pier'
 root.add(burning([['wick',lamp[0],lamp[1]-.345,lamp[2],.035,.075],['halo',lamp[0],lamp[1]-.2,lamp[2],1.6,1.6]]))
 const light=new T.PointLight(0xffa34a,5,8,1.8);light.position.set(lamp[0]+.05,lamp[1]-.3,lamp[2]);root.add(light)
 return root
}
