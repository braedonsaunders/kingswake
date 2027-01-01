// The lake without the raw laser returns: what the ground, the invented rock
// and the sown woods look like wherever no crag or wood sheet is at hand.
process.env.KW_BARE='1'
const {loadAtlas:load,readLake}=await import('../server/atlas.js?bare'),chart=load()
delete process.env.KW_BARE
export const loadAtlas=()=>chart
// The metre survey lies entirely under Lothalen's terraces. Check the
// laser reconstruction before the town was graded, on a separate lake.
let wild
export function narrows(){
 if(!wild){
  process.env.KW_BARE='1'
  try{wild=readLake(chart.ports.filter(p=>p.id!=='bell'))}
  finally{delete process.env.KW_BARE}
 }
 return wild
}
