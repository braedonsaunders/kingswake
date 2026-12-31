// Standalone cast registrations for South Bay & central-lake working hands.
// Imported in one line into shared/population.js so place-specific poses stay out of core.
const {PI,atan2}=Math

export function southLakeCasts(sites,cast){
 const rlight=sites.get('listing-range-light')
 if(rlight){
  const slope=Math.tan(6*PI/180),leanY=(base,x)=>+(base-x*slope).toFixed(3)
  const rlightCrew=[
   {id:'ballast-fisher',as:'sailor',seed:61101,role:'ballast fisher',size:1.0,
    hat:{name:'tuque',tint:0x8e2c22},yield:false,detail:2,
    x:-5.72,y:leanY(1.68,-5.72)+1.02,z:3.85,a:PI/2,clip:'sit'},
   {id:'smoke-tender',as:'sailor',seed:61147,role:'smokehouse tender',size:.98,
    hat:{name:'tuque',tint:0x2b4534},detail:2,
    x:-4.45,y:leanY(1.68,-4.45),z:-2.05,a:atan2(-.35,-2.0),
    steps:[[6,'kindle'],[5,'tend']]},
   {id:'cellar-cooper',as:'artisan',seed:61189,role:'herring cooper',size:.99,
    detail:2,
    x:4.25,y:leanY(.996,4.25),z:-3.35,a:PI/2,
    steps:[[5,'hammer','mallet'],[4,'caulk','caulker']]}
  ]
  cast({...rlight,site:rlight,people:rlightCrew,pose:(p,t,o)=>{
   o.x=p.x;o.y=p.y;o.z=p.z;o.a=p.a;o.prop=null;o.run=t
   if(p.steps){
    const period=p.steps.reduce((n,[d])=>n+d,0)
    let u=((t+(p.seed%7))%period+period)%period
    for(const [d,clip,prop] of p.steps){
     if(u<d){o.clip=clip;o.prop=prop||null;o.run=u;return true}
     u-=d
    }
   }
   o.clip=p.clip||'idle'
   return true
  }})
 }
}
