// What somebody does while they speak, taken from the words themselves. The page
// sets it out; the figure behind the bar reads it. One conversation at a time.
const acts=[[/looks up at/,'up',.9,5.2],[/\bpoints\b|\btaps the wall/,'aim',.9,4.2],[/\bshrugs\b/,'shrug',.5,2.4]]
const ease=(t,a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)}
export const acting={kind:'',k:0}
let from=0,secs=0
export function direct(text,now){
 // Only what stands outside the quotation marks is done; the rest is said.
 const bare=text.replace(/<[^>]*>/g,'').replace(/“[^”]*”?/g,m=>' '.repeat(m.length)),found=acts.map(a=>[bare.search(a[0]),a]).filter(a=>a[0]>=0).sort((a,b)=>a[0]-b[0])[0]
 acting.k=0;acting.kind=found?found[1][1]:''
 // They get to it when the voice does.
 if(found){from=now+found[1][2]+.055*found[0];secs=found[1][3]}
}
export function act(now){
 if(!acting.kind)return
 const t=now-from
 acting.k=ease(t,0,.55)*(1-ease(t,secs-.7,secs));if(t>secs)acting.kind=''
}
export function rest(){acting.kind='';acting.k=0}
