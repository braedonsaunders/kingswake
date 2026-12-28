// How brightly a lamp glass burns. By night, and under any roof, as hard as it
// can. Under a clear noon sky it is a small flame behind glass and no more.
export const lamplit={value:1}
export function burnLamps(day,indoors){lamplit.value=indoors?1:1-.8*Math.min(1,Math.max(0,day-.3)/.55)}
