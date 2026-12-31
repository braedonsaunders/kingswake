// Distances from the surveyed centre of Deux-Rives. Keep the middle of
// the narrows free, even where one bank makes a sharp turn.
// The cities are open. VITE_CITIES=0, for both the server and the client, leaves them out to compare.
export const cityPreview=(import.meta.env?.VITE_CITIES??globalThis.process?.env?.VITE_CITIES)!=='0'
const north=[[-352,-10],[-318,-18],[-283,-24],[-241,-16],[-206,0],[-181,2],[-156,-7],[-134,-2],[-92,-6],[-72,-11],[-26,-1],[-14,5]]
const east=[[9,-1],[21,-8],[40,-31],[62,-58],[79,-66],[97,-41],[121,-56],[148,-48],[168,-60],[198,-83],[234,-84],[298,-103]]
const south=[[-352,54],[-310,81],[-267,49],[-222,42],[-194,46],[-163,35],[-143,32],[-123,41],[-100,35],[-69,52],[-48,62],[-18,36]]
const point=[[11,35],[44,33],[74,19],[108,1],[147,-16],[169,-18]]
export const riverBanks=[north,east,south,point]
export const footbridge={x:-229,north:-29,south:70,deck:7.1}
export const river={x:-30700,z:3900}
const {x,deck}=footbridge
export const ferryRoad=['','',2.9,[river.x+x,river.z+footbridge.north,river.x+x,river.z+footbridge.south],[deck,deck],[[0,1,0]]]
// Packet wharf descriptor on the eastern timber pier, joined to Thornweir.
export const deuxWharf={
 id:'deux',name:'Deux-Rives',x:river.x+174,z:river.z-49,a:0,front:2.7,top:1.32,w:35,home:'thorn',many:2,calls:[0,20],
 lane:[-30475,3862,-30400,3840,-30330,3770,-30240,3600,-30080,3440,-29920,3360,-29760,3360,-29600,3360,-29440,3240,-29280,3160,-29120,3120,-28960,3120,-28800,3080,-28640,3040,-28480,3080,-28320,3080,-28160,3080,-28000,3120,-27920,3280,-28080,3360,-28181,3413]
}

export function waterfront(){
 const pieces=[]
 for(const [i,line] of riverBanks.entries()){
  const sign=i<2?1:-1
  for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[u,v]=line[j],w=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
   const dx=sign*Math.sin(a),dz=sign*Math.cos(a)
   pieces.push({x:(x+u)/2-3*dx,z:(z+v)/2-3*dz,a,w:w+.45,d:6,dx,dz,y:1.5})
  }
 }
 // The eastern landing turns along the deep side of the channel.
 pieces.push({x:150,z:-59,w:4,d:25,a:0,dx:0,dz:1,y:1.32,timber:true},
  {x:166,z:-49,w:35,d:4,a:0,dx:0,dz:1,y:1.32,timber:true})
 return pieces
}

// Twelve metres of frontage at a time. The upper terrace runs level
// above five steps. The lower one meets each bend in the granite wall.
export const roadHeight=x=>2.56-.0018*(x+30)
export function northQuay(){
 const edge=x=>{
  const i=north.findIndex(p=>p[0]>x)
  const [u,h]=north[i-1],[v,k]=north[i]
  return h+(k-h)*(x-u)/(v-u)-2
 }
 return Array.from({length:13},(_,i)=>{
  const x=-174+12*i
  return {x,w:12,z:-16,end:Math.min(edge(x-6),edge(x),edge(x+6)),index:i}
 })
}

// Distances along each coping as seen from the street looking out.
// Both the hull test and the landing underfoot use these same timbers.
const berths={
 0:'stage',1:'barge',7:'stairs',9:'stage',14:'skiff',16:'stairs',19:'barge',21:'skiff',
 22:'slip',23:'skiff',27:'barge',28:'stairs',29:'slip',31:'stage',34:'skiff',35:'barge',36:'stairs',37:'skiff'
}
export function landing(q,i){
 const kind=berths[i]
 if(!kind)return
 const x=i===7||i===9?-10:0
 const [w,d,z]=kind==='barge'?[15,4.1,5.6]:kind==='skiff'?[6.7,2.08,4.46]:
  kind==='stage'?[11,6.2,6.1]:kind==='slip'?[4.6,8,7]:[3.6,4.8,5.4]
 const steps=[]
 if(kind==='stage'||kind==='stairs'||kind==='slip'){
  const n=kind==='stage'?6:kind==='slip'?20:12
  for(let j=0;j<n;j++)steps.push({z:3+(j+.5)*.4,y:1.5-(j+1)*(kind==='slip'?.097:.16),w:kind==='stage'?2:w,d:.4})
  if(kind==='stage')steps.push({z:7.3,y:.54,w,d:3.8})
 }
 return {kind,x,z,w,d,steps}
}

// Leave the wide ferry stair open between the allotments.
export const yards=[
 [-191,57,22,9],[-149,53,22,17],[-108,58,30,16],[-61,69,22,6],
 [57,42,18,8],[74,34,11,9],[110,21,19,11],[139,10,23,13]
]
