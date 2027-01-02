import {gralHull} from './fronts.js'
// Six triangles for a distant gable. A paired roof keeps the valley,
// and a leaning ridge keeps the same hand as the one at street level.
export function roofRise(p,k){
 const ratio=p.race==='elf'?(k>0?.84:.69):p.race==='gral'?(k>0?1:.82):k>0?.82:1
 return (p.ridge-p.eave)*(k?ratio:1)
}

export function cutRoof(m,lot,p,rich=false){
 if(rich===true&&p.race==='gral')return gralHull(m,lot,p)
 const {eave:y,roofColor:c,front,pair,jet}=p
 const width=(front?lot.w:lot.d)+2*jet,run=(front?lot.d:lot.w)+2*jet
 const X=width/(pair?4:2),Z=run/2+.45
 const hip=p.roof==='hip'?Z*(p.race==='dwarf'?.48:.88):0
 for(const k of pair?[-1,1]:[0]){
  const a=m.at(front?k*X:0,0,front?0:k*X,front?0:-Math.PI/2)
  const t=y+roofRise(p,k)
  for(const f of [-1,1]){
   const x=f*(X+(k&&f!==k?0:.37)),u=f*(Z-hip)
   const from=[x,y,f*Z],to=[x,y,-f*Z],peak=[p.peak,t,u]
   a.face('slate',c,from,to,[p.peak,t,-u],peak,rich?.66:.8)
   // The overhang is visible from below while the finer kit uploads.
   if(rich)a.face('plain',0x513f32,peak,[p.peak,t,-u],to,from)
   if(rich&&(!k||k===f)){
    const edge=rich==='far'?0x877c70:0x493729
    a.face('plain',edge,[x,y-.26,f*Z],[x,y-.26,-f*Z],to,from,.51)
    // Wet courses at the shady eave. Moss follows the pitch and the
    // same frost mask as the slate, underneath the winter snow.
    if(!hip&&(p.seed+f+2)%3===0){
     const low=f*Z,high=-f*Z,run=p.peak-x
     const spot=(s,v)=>[x+run*v,y+.045+(t-y)*v,low+(high-low)*s]
     a.face('slate',rich==='far'?0xa4c09b:0x54593a,spot(.1,.01),spot(.81,.01),spot(.69,.082),spot(.31,.19),.55)
    }
   }
   if(rich===true&&!hip){
    const x1=p.peak+f*.16
    a.face('plain',0x51493e,[x1,t-.04,u],[x1,t-.04,-u],[p.peak,t+.13,-u],[p.peak,t+.13,u])
   }
   if(hip)a.face('slate',c,[-x,y,f*Z],from,peak)
   else a.face('plain',p.wallColor,[-f*X,y,f*(Z-.45)],[f*X,y,f*(Z-.45)],[p.peak,t,f*(Z-.45)])
  }
 }
}
