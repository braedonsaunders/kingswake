// Some pages of a story are something to do before they are something to read,
// and in two of them what is done is the answer. The rest is only for the hands.
// Six opens the gate, seven calls the hangman, eight is for a fire. It is the
// silence after the last one that says which.
export const drum={least:6,most:8,quiet:2.4}
export const verdict=n=>n<drum.least||n>drum.most?-1:n-drum.least
// Lark keeps a weight for every word. The censor took six, and it was two words.
export const lead={boat:1,man:2,king:4},seized=6
export const words=Object.keys(lead)
const pairs=['boat king','king man','boat man']
export const order=on=>on.length===2?pairs.indexOf([...on].sort().join(' ')):-1
export const weigh=on=>on.reduce((n,w)=>n+lead[w],0)
// A stack of bricks, so many across and so many up, and one with nothing in it.
export const stack={across:5,up:3}
export const hollow=id=>{let h=11;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h%(stack.across*stack.up)}
// What a knuckle hears: nothing, a neighbour, or somebody knocking back.
export const heard=(i,at)=>{
 if(i===at)return 'hollow'
 const x=i%stack.across-at%stack.across,y=Math.floor(i/stack.across)-Math.floor(at/stack.across)
 return Math.abs(x)<2&&Math.abs(y)<2?'near':'solid'
}
// What somebody says as they set it down in front of you.
export const asks={'thorn/stroke':'“The drum, if you please. The whole yard is waiting.”','kiln/sample':'“One of these has something in it. Knuckles, not a hammer. You will know.”'}
