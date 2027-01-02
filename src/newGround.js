// Ground that arrives while somebody is on the lake: a square of the chart or
// a laser sheet. Whatever was set on the old ground is set down again. Each
// listener keeps its own place in the one list of what has come.
const lists=new WeakMap()
const listFor=country=>{if(!lists.has(country))lists.set(country,[]);return lists.get(country)}
export const groundCame=(country,x,z,width,depth=width)=>{listFor(country).push({x,z,x1:x+width,z1:z+depth,at:performance.now()})}
// Several sheets of one place come within a second of each other. Wait until
// they have stopped coming, but no longer than `most`, and do the work once.
// Interpolation and cover reach a little way over the edge of a sheet.
export function newGround(country,settle=0,most=0){
 if(!country)return ()=>null
 const all=listFor(country)
 let next=all.length
 return ()=>{
  if(next===all.length)return null
  const now=performance.now()
  if(now-all[all.length-1].at<settle&&now-all[next].at<most)return null
  const came=all.slice(next);next=all.length
  return (x,z,size)=>came.some(s=>x<=s.x1+16&&x+size>=s.x-16&&z<=s.z1+16&&z+size>=s.z-16)
 }
}
