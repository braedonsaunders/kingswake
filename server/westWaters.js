export function openWarren(world,p){
 const helm=p.mate||p.id
 for(const sailor of world.active.values()){
  if(sailor.id!==helm&&sailor.mate!==helm)continue
  if(!sailor.jobs.warren){sailor.jobs.warren=true;sailor.jobs.rev++}
 }
}

// Called only after a successful server catch or pick. Changes to inventory,
// gifts from another boat and shared story steps cannot stand in for either.
export function worked(world,p,kind){
 const rec=p.jobs?.open?.['corkwater.line'],q=p.travel
 if(!rec||rec.s<3||!q)return
 const bit=kind==='fish'?1:2
 if(rec.supper&bit||Math.hypot(q.x+35144,q.z-5006)>(bit===1?145:540))return
 rec.supper=(rec.supper||0)|bit
 p.jobs.rev++
 world.msg(bit===1?'Fish for Ida':'Willow for Jory','page',p.id)
}
