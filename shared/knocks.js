// Two knocks, a breath, and three more. Counted by ear and not by the clock: the
// breath has to be longer than any of the others, and nobody may dawdle.
export function right(times){
 if(times.length!==5)return false
 const g=times.slice(1).map((t,i)=>t-times[i]),rest=[g[0],g[2],g[3]],most=Math.max(...rest)
 return most<.95&&g[1]>most*1.3&&g[1]>.38&&g[1]<2.4
}
