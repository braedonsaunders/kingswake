// Six triangles for a distant gable. A paired roof keeps the valley,
// and a leaning ridge keeps the same hand as the one at street level.
export function cutRoof(m,lot,p){
 const {eave:y,roofColor:c,front,pair,jet}=p
 const width=(front?lot.w:lot.d)+2*jet,run=(front?lot.d:lot.w)+2*jet
 const X=width/(pair?4:2),Z=run/2+.45
 const hip=p.roof==='hip'?Z*(p.race==='dwarf'?.48:.88):0
 for(const k of pair?[-1,1]:[0]){
  const a=m.at(front?k*X:0,0,front?0:k*X,front?0:-Math.PI/2)
  const t=y+(p.ridge-y)*(pair&&p.race==='elf'?k>0?.84:.69:k>0?.82:1)
  for(const f of [-1,1]){
   const x=f*(X+(k&&f!==k?0:.37)),u=f*(Z-hip)
   const from=[x,y,f*Z],to=[x,y,-f*Z],peak=[p.peak,t,u]
   a.face('slate',c,from,to,[p.peak,t,-u],peak)
   if(hip)a.face('slate',c,[-x,y,f*Z],from,peak)
   else a.face('plain',p.wallColor,[-f*X,y,f*(Z-.45)],[f*X,y,f*(Z-.45)],[p.peak,t,f*(Z-.45)])
  }
 }
}
