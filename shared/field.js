const {imul,floor}=Math
export function seedAt(i,j){
 let n=imul(i,0x7feb352d)^imul(j,0x846ca68b)^0x275b2c37
 n=imul(n^(n>>>16),0x21f0aaad)
 n=imul(n^(n>>>15),0x735a2d97)
 return (n^(n>>>15))>>>0
}
export const at=(i,j)=>seedAt(i,j)/4294967296
const ease=f=>f*f*(3-2*f)
export function field(x,z){
 const i=floor(x),j=floor(z),a=ease(x-i),b=ease(z-j)
 return (1-b)*((1-a)*at(i,j)+a*at(i+1,j))+b*((1-a)*at(i,j+1)+a*at(i+1,j+1))
}
