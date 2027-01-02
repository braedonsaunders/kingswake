import {exactCoin,plusCoin} from './purse.js'
// Where things lie in a pack, a chest or a hold. How many there are is counted
// elsewhere; this only says which square each stack is in, so arranging can never
// make or lose anything. A layout is a list of squares: null, or [what, how many].
import {gearWeight} from './equipment.js'
import {weights} from './goods.js'
// The four supplies are carried like everything else.
const lightKit={dressing:1,stew:1,wedge:1,oil:1}
export const weightOf=k=>weights[k]??gearWeight(k)
// A bag has one purse. Splitting a balance every 100 crowns used to leave
// uncollectable fractional copper and huge layouts for large prizes.
export const stackOf=k=>k==='gold'?Number.MAX_SAFE_INTEGER:Object.hasOwn(lightKit,k)?24:100
export const across=6
const most=600,{min,max,floor,ceil}=Math
const ok=(s,counts)=>Array.isArray(s)&&s.length===2&&typeof s[0]==='string'&&Object.hasOwn(counts,s[0])&&(s[0]==='gold'?exactCoin(s[1]):Number.isSafeInteger(s[1]))&&s[1]>0
const trim=l=>{while(l.length&&!l[l.length-1])l.pop();return l}
// Makes a layout agree with the counts again. What was gained fills the stacks
// there are and then the first empty square. What was spent comes off the last
// stack, so the square somebody chose stays theirs for as long as it can.
export function settle(layout,counts){
 const out=[],left={}
 for(const k in counts)if(counts[k]>0&&(k!=='gold'||exactCoin(counts[k])))left[k]=counts[k]
 for(const s of Array.isArray(layout)?layout.slice(0,most):[]){
  if(!ok(s,counts)){out.push(null);continue}
  const k=s[0],remaining=left[k]||0
  const n=k==='gold'?remaining:min(s[1],stackOf(k),remaining)
  out.push(n?[s[0],n]:null);if(n)left[k]-=n
 }
 for(const k in left){
  for(const s of out)if(left[k]>0&&s?.[0]===k){const n=min(left[k],stackOf(k)-s[1]);s[1]+=n;left[k]-=n}
  while(left[k]>0){const n=min(left[k],stackOf(k)),i=out.indexOf(null);left[k]-=n;if(i<0)out.push([k,n]);else out[i]=[k,n]}
 }
 return trim(out)
}
export const square=i=>Number.isInteger(i)&&i>=0&&i<most
// Moves n from one square to another: onto an empty one it splits, onto the same
// thing it stacks, onto something else the two change places. Returns false and
// changes nothing when that cannot be done.
export function arrange(layout,from,to,n){
 if(!square(from)||!square(to)||from===to)return false
 const a=layout[from],b=layout[to]
 if(!a)return false
 n??=a[1]
 if(a[0]==='gold'){
  if(n!==a[1]||!exactCoin(n)||n<=0||b?.[0]==='gold')return false
 }else if(!Number.isInteger(n)||n<1||n>a[1])return false
 if(b&&b[0]===a[0]){
  const room=min(n,stackOf(a[0])-b[1]);if(room<1)return false
  b[1]+=room;a[1]-=room;if(!a[1])layout[from]=null
 }else if(b){
  if(n!==a[1])return false
  layout[from]=b;layout[to]=a
 }else{
  while(layout.length<=to)layout.push(null)
  layout[to]=[a[0],n];a[1]-=n;if(!a[1])layout[from]=null
 }
 trim(layout);return true
}
// Every stack full, tools of a trade together, heaviest use first.
const shelf=['dressing','stew','wedge','oil','food','fish','grain','sugar','wood','stone','ore','tools','cloth','furs']
export function sorted(counts){
 const out=[]
 for(const k of [...shelf,...Object.keys(counts).filter(k=>!shelf.includes(k))]){
  if(k==='gold'&&!exactCoin(counts[k]))continue
  for(let n=counts[k]||0;n>0;n-=stackOf(k))out.push([k,min(n,stackOf(k))])
 }
 return out
}
// Where n of something should land if it is dropped on a square: there first,
// then wherever there is room. Counts must already include them.
export function place(layout,k,n,at){
 if(!square(at))return
 while(layout.length<=at)layout.push(null)
 const s=layout[at]
 if(!s)layout[at]=[k,min(n,stackOf(k))];else if(s[0]===k)s[1]=k==='gold'?plusCoin(s[1],n):min(s[1]+n,stackOf(k))
}
// Takes n out of one chosen square, so that a half stack leaves the half that was
// not touched where it is.
export function lift(layout,at,k,n){
 const s=layout[at];if(!s||s[0]!==k)return
 s[1]=k==='gold'?plusCoin(s[1],-min(n,s[1])):max(0,s[1]-n);if(!s[1])layout[at]=null
}
export const weigh=counts=>{let w=0;for(const k in counts)w+=weightOf(k)*(counts[k]||0);return w}
export const tally=layout=>{const c={};for(const s of layout)if(s)c[s[0]]=s[0]==='gold'?plusCoin(c.gold||0,s[1]):(c[s[0]]||0)+s[1];return c}
// Rows to draw: always a few empty squares to put something in.
export const rowsFor=(layout,least=5)=>max(least,ceil((layout.length+1)/across))
export const half=n=>max(1,floor(n/2))
