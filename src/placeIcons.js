// What the chart draws for everything that stands on land. Anybody can see that
// there is a camp or a store. Going there is what lights the badge and tells the
// name, the same as with the towns.
const {PI}=Math
export const placeKinds={
 village:{name:'Village',r:11.5,d:'M-10 7V0L-5.500 -4.500L-1 0V7ZM0 7V-3L5 -8L10 -3V7Z'},
 home:{name:'House or homestead',r:9,d:'M-6.500 7V-1L0 -7.500L6.500 -1V7H2V2H-2V7Z'},
 inn:{name:'A bed for the night',r:9.5,line:true,d:'M-7.500 6V-5M-7.500 3H7.500V6M7.500 3V0.500Q7.500 -1.500 5 -1.500H-1.500V3M-4.600 -0.300A1.500 1.500 0 1 0 -4.610 -0.300'},
 store:{name:'Store or stall',r:9.5,d:'M-7 -6.500H7L8.500 -1H-8.500ZM-7 0.500H7V7H-7ZM-4 2.500V5H0V2.500Z'},
 work:{name:'Mill, forge or yard',r:9.5,d:'M-7.500 5.500L0.500 -2.500L2.500 -0.500L-5.500 7.500ZM-2.500 -4.500L1.500 -8L8 -1.500L4.500 2.500Z'},
 camp:{name:'Camp',r:9.5,d:'M0 -7.500L8 6.500H3L0 0.500L-3 6.500H-8Z'},
 boat:{name:'Landing',r:9,d:'M-8 1H8Q5.500 6.500 0 6.500Q-5.500 6.500 -8 1ZM-0.800 -8H0.800V0H-0.800ZM1.600 -7L6.500 -1H1.600Z'},
 post:{name:'Letter or signpost',r:7.5,d:'M-6 -7H3.500L7 -3.500L3.500 0H-6ZM-1.600 1H0.800V8H-1.600Z'},
 find:{name:'Something left behind',r:7.5,d:'M-6.500 -1.500V-3Q-6.500 -6.500 0 -6.500Q6.500 -6.500 6.500 -3V-1.500ZM-6.500 -0.300H-1.300V2H1.300V-0.300H6.500V6H-6.500Z'},
 track:{name:'Animal tracks',r:7.5,d:'M0 -0.500Q4.500 0.500 4.500 4Q4.500 7 0 5.700Q-4.500 7 -4.500 4Q-4.500 0.500 0 -0.500ZM-6.500 0A1.700 2.200 0 1 0 -6.490 0ZM-2.200 -3A1.700 2.300 0 1 0 -2.190 -3ZM2.300 -3A1.700 2.300 0 1 0 2.310 -3ZM6.500 0A1.700 2.200 0 1 0 6.510 0Z'},
 sight:{name:'Something to see',r:7.5,d:'M-8 6.500L-2.500 -5.500L1 1.200L3.300 -2L8 6.500Z'},
 cave:{name:'Cave',r:9.5,d:'M-8 7V-1Q-8 -7.5 0 -7.5Q8 -7.5 8 -1V7H4.2V1Q4.2 -3.2 0 -3.2Q-4.2 -3.2 -4.2 1V7Z'},
 mine:{name:'Old mine',r:9.5,d:'M-8.5 -5H8.5V-2H6.5V7H3.6V-2H-3.6V7H-6.5V-2H-8.5ZM-2.2 1H2.2V2.6H-2.2ZM-2.2 4.2H2.2V5.8H-2.2Z'},
 odd:{name:'An odd thing',r:7.5,line:true,d:'M-3 -3.200Q-3 -6.500 0.200 -6.500Q3.500 -6.500 3.500 -3.500Q3.500 -1.400 1.200 -0.400Q0.200 0.200 0.200 2M0.200 5.300V5.700'}
}
const by={}
for(const [icon,list] of Object.entries({
 home:'house farm dairy school foundation homestead homestead2',inn:'inn',store:'store stall depot',camp:'camp sugar hide lookout',
 work:'yard kiln smithy hoist mill tannery shed lime gear print brickworks quarry siding pit frame slide office pump',
 post:'post sign gate slate ballot steps',find:'wagon stack chest barrel rack wheel pail sack crib shelf line',track:'bear antler',
 sight:'outcrop survey well bog stump bench target tower sleigh walk platform cairn rink trail'
}))for(const k of list.split(' '))by[k]=icon
const sizes={village:'village',cluster:'home',camp:'camp'}
const words=[[/inn|post-house|boarding|hotel/i,'inn'],[/store|shop|stall|exchange|trad/i,'store'],[/camp|tent/i,'camp'],[/landing|wharf|dock|boat|ferry|fish/i,'boat'],[/mill|forge|smith|yard|kiln|works|mine|dam|station/i,'work'],[/house|home|farm|cabin|church|chapel|school/i,'home'],[/sign|post|letter/i,'post'],[/track|den|bear|wolf/i,'track']]
export function iconOf(s){
 if(s.icon)return s.icon
 const q=s.settle
 if(q&&(q.size==='village'||q.size==='camp'))return sizes[q.size]
 if(s.land)return by[s.land.kind]||'sight'
 const said=words.find(([w])=>w.test(s.kind||''))?.[1]
 if(q)return said||sizes[q.size]||'find'
 return s.way?said||'home':'odd'
}
export const tints={village:'#ffe2ab',home:'#e9c58c',inn:'#e9c58c',store:'#f0b86a',work:'#d8a06a',camp:'#a9d39a',boat:'#9fd3e0',post:'#e6dcc4',find:'#ffd18a',track:'#d3b39a',sight:'#cfd7bf',cave:'#9ec4d4',mine:'#d4a86e',odd:'#e2b7e8'}
const shapes=new Map(),shape=k=>{let p=shapes.get(k);if(!p)shapes.set(k,p=new Path2D(placeKinds[k].d));return p}
// One little drawing each, kept, since a chart may show several hundred.
const kept=new Map()
export function badge(c,kind,x,y,been,size=1){
 const q=placeKinds[kind],ratio=Math.min(3,globalThis.devicePixelRatio||1),key=kind+been+size+ratio
 let art=kept.get(key)
 if(!art){
  const r=q.r*size+2,o=document.createElement('canvas');o.width=o.height=Math.ceil(2*r*ratio)
  const g=o.getContext('2d');g.scale(ratio,ratio);g.translate(r,r);g.scale(size,size)
  g.fillStyle=been?tints[kind]:'#15292bee';g.strokeStyle=been?'#1b1108':tints[kind];g.lineWidth=been?1.5:1.3
  g.beginPath();g.arc(0,0,q.r,0,2*PI);g.fill();g.stroke()
  const k=(q.r-2.4)/9.4;g.scale(k,k);g.fillStyle=g.strokeStyle=been?'#33200c':tints[kind];g.lineCap=g.lineJoin='round';g.lineWidth=2.1
  if(q.line)g.stroke(shape(kind));else g.fill(shape(kind),'evenodd')
  art={o,r};if(kept.size>160)kept.clear();kept.set(key,art)
 }
 c.drawImage(art.o,x-art.r,y-art.r,2*art.r,2*art.r)
 return q.r*size
}
// The same badge for the list of symbols.
export const badgeSign=(kind,been)=>{const q=placeKinds[kind],k=(q.r-2.4)/9.4,ink=been?'#33200c':tints[kind];return `<circle r="${q.r}" fill="${been?tints[kind]:'#15292b'}" stroke="${been?'#1b1108':tints[kind]}" stroke-width="1.4"/><path transform="scale(${k.toFixed(2)})" d="${q.d}" ${q.line?`fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"`:`fill="${ink}" fill-rule="evenodd"`}/>`}
