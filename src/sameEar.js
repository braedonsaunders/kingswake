// Two people side by side hear the same thing. What used to be thrown by each
// browser for itself is drawn from the lake's clock and from who it is about.
const {floor,min}=Math
export function lot(...key){
 let h=2166136261
 for(const c of key.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619)
 h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909)
 return ((h^h>>>16)>>>0)/4294967296
}
// Which turn of something regular it is. Two of them do not fall together.
export const turnOf=(key,time,every)=>floor(time/every+lot(key,'phase'))
// Of those in earshot, the one whose turn it is. Whoever stands beside you has
// nearly the same people in earshot, and so nearly always the same one.
export function whose(list,key,turn){
 let best=null,low=2
 for(const q of list){const n=lot(key(q),turn);if(n<low){low=n;best=q}}
 return best
}
// The same turn takes the next line in the list, wherever it is heard.
export const lineOf=(who,event,turn,n)=>Number.isInteger(turn)?((turn+floor(lot(who,event)*n))%n+n)%n:min(n-1,floor(lot(who,event,turn)*n))
