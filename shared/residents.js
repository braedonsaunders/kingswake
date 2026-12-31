// Who lives at a place follows from what stands there. Nobody writes a
// population per place. A place may say `household:{size,why}` when the
// usual rule would be wrong for it, and has to say why.

// How many people a kind of place holds, fewest and most.
export const sizes={town:[25],city:[25],village:[14,25],hamlet:[6,12],camp:[5,10],homestead:[2,4],post:[1,1],curio:[0,0],gang:[0]}
const empty=new Set(['privy','lookout','bandstand','henhouse','cellar'])
export const dwellings=p=>(p.buildings||[]).filter(b=>!empty.has(b.type)).length
// Places built by hand do not list their buildings, so theirs is written down.
const built={camp:'camp',brigade:'camp',music:'village',haven:'village',fleche:'village',wasi:'hamlet',gullrock:'homestead',mine:'homestead',
 duchesnay:'post',sturgeon:'post',westair:'post',roundair:'post',eastair:'post'}

export function placeSize(s){
 if(s.city)return 'city'
 const p=s.settle
 if(p){
  if(p.household)return p.household.size
  const n=dwellings(p)
  if(p.size==='village')return 'village'
  if(p.size==='camp')return n?'camp':'post'
  if(p.size==='cluster'&&n>1)return 'hamlet'
  // One roof is somebody's home, and so is a raft or a moored house.
  if(n||p.floating)return 'homestead'
  return p.people?.length?'post':'curio'
 }
 if(s.land)return s.house?'homestead':'curio'
 return built[s.id]||(s.way?'post':'curio')
}
