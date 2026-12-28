// What people on the same lake can tell each other without walking over: a few
// words, a wave, and a finger pointed at something.
export const longest=180,kept=60,pointed=16,sight=2600
export const signs={
 wave:{label:'Wave',said:'waves',secs:3.93},
 cheer:{label:'Cheer',said:'cheers',secs:4.12},
 clap:{label:'Clap',said:'claps',secs:4.1},
 dance:{label:'Dance',said:'dances',secs:9.3}
}
// One line of plain writing, whatever was typed or pasted.
export const tidy=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g,' ').replace(/\s+/g,' ').trim().slice(0,longest).trim():''
// Where the eye meets the ground or the water. o: x y z, d: a unit vector.
export function meets(height,o,d,far=sight){
 let near=0
 for(let t=1.2;t<far;t+=Math.max(.6,t*.02)){
  const y=o.y+d.y*t
  if(y<=Math.max(0,height(o.x+d.x*t,o.z+d.z*t))){
   let a=near,b=t
   for(let i=0;i<9;i++){const m=(a+b)/2;if(o.y+d.y*m<=Math.max(0,height(o.x+d.x*m,o.z+d.z*m)))b=m;else a=m}
   const x=o.x+d.x*b,z=o.z+d.z*b
   return {x,y:Math.max(0,height(x,z)),z}
  }
  near=t
 }
 return null
}
