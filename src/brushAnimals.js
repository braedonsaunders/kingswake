// The frog folds knee to heel under the pelvis and pushes with both legs.
// The two rodents reach with the front feet first, then tuck the hind
// feet through and balance on the articulated brush.
const {sin,cos,max,min}=Math
export function brushPose(kind,group,mesh,bones,skin,close,seed){
 const frog=kind==='frog',chip=kind==='chipmunk'
 const {hips,chest,neck,head,throat}=bones
 const y=hips.position.y
 let phase=0
 return {group,mesh,bones,kind,dispose(){mesh.skeleton.dispose()},
  update(t,dt,speed=0,want={},d=0){
   mesh.geometry=skin.levels[close&&d<(frog?5:10)?0:d<(frog?13:24)?1:2]
   mesh.visible=skin.ready
   const fall=want.fall||0,alive=1-fall,run=min(1,speed/(frog?.5:1.1))*alive
   phase+=dt*(frog?11:21)*(.7+.44*run)
   const leap=max(0,sin(phase))*run,thrust=leap*(.68+.44*cos(phase))
   const rest=(1-run)*alive,sniff=sin(5.4*t+seed),listen=want.alert||0
   hips.position.y=y+leap*(frog?.059:.018)-fall*y*.58
   hips.rotation.z=fall*1.58
   hips.rotation.x=leap*cos(phase)*(frog?.54:.16)
   head.rotation.y=rest*(frog?.045:.28)*sin(t*1.87+seed)
   head.rotation.x=rest*((frog?.024:.083)*sniff+.13*listen)
   if(frog){
    const breath=.5+.5*sin(t*8+seed)
    throat.scale.set(1+rest*.16*breath,1+rest*.24*breath,1)
    chest.rotation.x=.027*rest*breath
   }else{
    neck.rotation.x=rest*(.08*sniff+.18*listen)
    chest.rotation.x=rest*.017*sniff
    for(let j=0,b;b=bones['tail'+j];j++){
     b.rotation.x=(j?1:1.7)*(.043*sin(t*4.6-j*.68+seed)*rest+.062*leap)
     b.rotation.y=(chip?.087:.052)*sin(t*3.4-j*.49+seed)*alive
    }
   }
   for(const s of ['+','-']){
    const reach=frog?leap:run*sin(phase+(s==='+'?.24:-.24))
    bones['fu'+s].rotation.x=(frog?.52:.4)*reach
    bones['fl'+s].rotation.x=(frog?.28:.39)*reach
    bones['ff'+s].rotation.x=-reach*.4
    bones['bu'+s].rotation.x=frog?-1.28*thrust:-reach*.64
    bones['bl'+s].rotation.x=frog?1.26*thrust:reach*.24
    bones['bf'+s].rotation.x=frog?-1.62*thrust:-reach*.51
   }
  }}
}
