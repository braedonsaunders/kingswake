// Oak felloes and running boards about an axle along X. The crane at
// the water and the bucket chain below ground use the same wheel.
export function treadwheel(m,x,y,z,r,w){
 const wood=m.style?.wood||0x674431,rim=m.style?.rim||0xad8053
 const at=(i,a,s=1)=>[x+a,y+Math.sin(i*Math.PI/8)*r*s,z+Math.cos(i*Math.PI/8)*r*s]
 for(let i=0;i<16;i++){
  for(const f of [-1,1]){
   const a=f*w*.5
   m.beam('oak',wood,at(i,a),at(i+1,a),.074,.088)
   if(i%4===0)m.beam('oak',rim,at(i,a,0),at(i,a),.061,.079)
  }
  m.beam('oak',i%3?rim:wood,at(i,-w*.5,.96),at(i,w*.5,.96),r*.27,.057)
 }
 m.tube('oak',wood,[[x-w*.72,y,z],[x+w*.72,y,z]],.116,9)
}
