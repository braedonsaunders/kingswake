// The wheel, told apart from its echo. A trackpad goes on scrolling after the
// fingers have left it. What began on a page belongs to that page, however long
// it runs on, and one push of the hand is one tool and not a dozen.
const quiet=180,notch=60,apart=110
export function makeWheel(){
 let page='',last=-1e9,own=true,sum=0,stepped=-1e9
 return function(e,where,now=performance.now()){
  const gap=now-last;last=now
  if(where!==page){page=where;own=gap>quiet}
  else if(gap>quiet)own=true
  if(gap>quiet)sum=0
  const d=(e.deltaY||(e.shiftKey?e.deltaX:0)||0)*(e.deltaMode===1?33:e.deltaMode===2?400:1)
  if(!own||!d)return 0
  if(sum*d<0)sum=0
  sum+=d
  // A wheel with teeth says a lot at once. It is answered at once.
  if(Math.abs(sum)<notch||now-stepped<apart)return 0
  stepped=now;const way=Math.sign(sum);sum=0
  return way
 }
}
