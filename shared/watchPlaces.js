// The door looks straight down the 79 m walk to the landing.
// Local +z points out of the house, +x to the reader's right.
export const lowHouse={x:35028,y:5.86,z:4506,yaw:Math.PI*5/6}
const c=Math.cos(lowHouse.yaw),s=Math.sin(lowHouse.yaw)
export const underWindow=(u,v)=>({x:lowHouse.x+c*u+s*v,z:lowHouse.z-s*u+c*v})
export function houseGround(x,z,y){
 if(Math.abs(x-lowHouse.x)>5||Math.abs(z-lowHouse.z)>5||y<lowHouse.y-.65)return -Infinity
 const u=Math.abs((x-lowHouse.x)*c-(z-lowHouse.z)*s),v=(x-lowHouse.x)*s+(z-lowHouse.z)*c
 if(u<=2.91&&Math.abs(v)<=2.15)return lowHouse.y
 if(u<=1.31&&v>2&&v<=3.68)return lowHouse.y-.112*Math.ceil((v-2.15)/.51)
 return -Infinity
}
export function houseWall(x,z,y){
 if(Math.abs(x-lowHouse.x)>5||Math.abs(z-lowHouse.z)>5||y<lowHouse.y-.73||y>lowHouse.y+2.76)return false
 const u=Math.abs((x-lowHouse.x)*c-(z-lowHouse.z)*s),v=(x-lowHouse.x)*s+(z-lowHouse.z)*c
 return u<3.13&&(Math.abs(v+2)<.34||Math.abs(v-2.1)<.53&&u>.62||u>2.47&&Math.abs(v)<2.26||
  u<1.28&&v>-2&&v<-.95)
}

export const narrows={x:37665,z:4450}
export const archway={x:40070,z:4937.98,y:1.6,yaw:Math.PI}
export const ironMooring={x:narrows.x+169,z:narrows.z-31}
export const rookBoat={x:narrows.x+4,z:narrows.z+8}
// The nearest port is Valnairia, well behind the player by this point.
export function watchPlace(x,z){
 if(x<34920)return ''
 if(Math.hypot(x-archway.x,z-archway.z)<145)return 'Callander Bay'
 if(Math.hypot(x-narrows.x,z-narrows.z)<185)return 'Callander Narrows'
 if(Math.hypot(x-lowHouse.x,z-lowHouse.z)<90)return 'The turf house'
 return ''
}
// Only stone is solid. Everybody can walk through the broken opening,
// including someone reaching the island before they have found the story.
export function archWall(x,z,y){
 if(Math.abs(x-archway.x)>8||Math.abs(z-archway.z)>7||y<.5||y>6)return false
 const u=Math.abs(x-archway.x),v=z-archway.z
 return u>.795&&u<6.95&&Math.abs(v)<.81||Math.hypot(u-4.84,v-5.45)<.83
}
