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
