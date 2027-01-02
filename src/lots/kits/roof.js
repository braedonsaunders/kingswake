// The same cut at both distances. Seen from above, the ridge runs east
// to west in the building frame. Points run anticlockwise from outside.
const {min}=Math
export function cutRoof(m,lot,p,near){
 const {roof,eave:y,ridge:t,roofColor:c}=p
 const X=lot.w/2+.29,Z=lot.d/2+.36
 const hip=roof==='hip'?min(X*.86,Z*.67):0
 const skin=near?'slate':'plain',wall=near?p.mat:'plain'
 const plane=(...q)=>{
  m.face(skin,c,...q)
  if(near)m.face('oak',0x49392a,...q.reverse())
 }
 if(roof==='flat'||roof==='shed'){
  const a=roof==='shed'?y:t
  plane([-X,a,Z],[X,a,Z],[X,t,-Z],[-X,t,-Z])
  for(const f of [-1,1]){
   const g=m.at(0,0,0,f<0?Math.PI:0)
   g.panel(wall,p.wallColor,0,y,Z-.36,lot.w,(f<0?t:a)-y+.02)
   const x=lot.w/2
   g.face(wall,p.wallColor,[x,y,Z],[x,y,-Z],[x,f>0?t:a,-Z],[x,f>0?a:t,Z])
  }
 }else for(const f of [-1,1]){
  const a=[-f*X,y,f*Z],b=[f*X,y,f*Z],r=[f*(X-hip),t,0],l=[-f*(X-hip),t,0]
  plane(a,b,r,l)
  if(hip)plane(b,[f*X,y,-f*Z],r)
  else m.face(wall,p.wallColor,[f*(X-.29),y,f*Z],[f*(X-.29),y,-f*Z],[f*(X-.29),t,0])
 }
}
