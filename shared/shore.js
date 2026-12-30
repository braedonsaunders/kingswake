// The shore is narrower than the soil polygons. Sand in the subsoil does
// not make a beach. Keep these windows on the surveyed water's edge.
export const beaches=[
 // North Bay waterfront south to the La Vase
 {x:34050,z:-7300,r:900},{x:35000,z:-5900,r:1200},{x:35900,z:-4000,r:1300},{x:36700,z:-2100,r:1100},
 // Callander Narrows and Centennial Park
 {x:37665,z:5006,r:480},{x:41823,z:1522,r:180},
 // The south-facing beach below the narrow neck of Great Manitou
 {x:25950,z:-3850,r:186},
 // Sandy and Little Sandy. Leave the reed beds at the western end alone.
 {x:1371,z:801,r:1700,wide:46},{x:5342,z:2004,r:560}
]

export const shoreNames=['granite','boulders','sand','marsh','clay']

// Short reed fringes seen from the water but missed by the wetland survey.
// Do not let these turn the hillside behind them into a swamp.
const fringes=[[-33703,678,55],[-33291,-1454,51],[-2089,434,43],[-788,1516,70],[-602,1742,57],[1559,2158,45]]
export function shoreKind(country,x,z){
 if(!country)return 0
 const c=country.kind(x,z)
 if(c>0&&c<=4)return 3
 if(x<-33000||x>=-2200&&x<1700){
  for(const [u,v,r] of fringes)if((x-u)**2+(z-v)**2<r*r)return 3
 }
 if(c===9)return 2
 if(c===8)return 0
 const soil=country.soil(x,z)
 if(soil==='peat')return 3
 if(soil==='clay')return 4
 if(soil==='gravel'||soil==='till'||soil==='sand')return 1
 return 0
}
