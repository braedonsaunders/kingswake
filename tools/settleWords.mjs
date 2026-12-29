// Words of ours that have no place in what people say or what is written on screen
const {places}=await import(process.cwd()+'/shared/settle/index.js')
const bad=/region [a-e]\b|cross-region|\bborder\b|\bx ?-?\d{3,}|-?\d{4,5}, ?-?\d{3,5}|coordinate|\bNPC|\bPOI\b|placeholder|\bquest\b|\bspawn|waypoint|game world|the map edge|\bmetres north of\b/i
const walk=(o,at)=>{if(typeof o==='string'){if(bad.test(o))console.log(at+': '+o)}else if(o&&typeof o==='object')for(const [k,v] of Object.entries(o))if(!['id','x','z'].includes(k))walk(v,at+'.'+k)}
for(const p of places)walk(p,p.id)
