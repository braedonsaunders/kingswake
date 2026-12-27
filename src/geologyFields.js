import {seeded} from '../shared/rules.js'

// Four scalar channels, all linear. Periodic coordinates even for the warped
// layers keep seams out of the mip chain. Work here is once per session.
const side = 512, mask = side - 1
const clamp = x => Math.min(1, Math.max(0, x))
const ease = x => x * x * (3 - 2 * x)
const lerp = (a, b, t) => a + (b - a) * t
const at = (x, y) => (x & mask) + (y & mask) * side

function sampler() {
  const rng = seeded(225231)
  const values = Float32Array.from({length: side ** 2}, rng)
  function lattice(x, y, w, h, s) {
    return values[at((x & (w - 1)) + s, (y & (h - 1)) + 3 * s)]
  }
  function noise(u, v, w, h=w, s=0) {
    const x = u*w, y = v*h, i = Math.floor(x), j = Math.floor(y)
    const a = ease(x-i), b = ease(y-j)
    return lerp(lerp(lattice(i,j,w,h,s), lattice(i+1,j,w,h,s), a),
                lerp(lattice(i,j+1,w,h,s), lattice(i+1,j+1,w,h,s), a), b)
  }
  return {lattice, noise}
}

// A skewed network of long beds intersected by shorter joints. Distances
// measured against a handful of planes make a joint kick abruptly where a
// chip broke off. Two interleaved scales let a joint die into a single slab.
function outcrops({noise, lattice}) {
  const data = new Uint8ClampedArray(side * side * 4)
  const heights = new Float32Array(side * side)
  function plates(x, y, w, h, seed) {
    let first = 10, next = 10, rake = 0, value = 0
    const col = Math.floor(x), row = Math.floor(y)
    for (let j = row-1; j <= row+1; j++) {
      for (let i = col-1; i <= col+1; i++) {
        const dx = x-i-.09-.82*lattice(i,j,w,h,seed)
        const dy = y-j-.15-.7*lattice(i,j,w,h,seed+1)
        const n = lattice(i,j,w,h,seed+2)
        const a = Math.abs(dx + dy * (.59*n-.32)), b = Math.abs(dy + dx * (.28*n-.17))
        const d = Math.max(.21*a+b, a+.1*b, .76*(a+b))
        if (d < first) {
          next = first
          first = d
          value = n
          rake = dx * (.23-.57*lattice(i,j,w,h,seed+4)) + dy * (.58*n-.18)
        } else next = Math.min(next,d)
      }
    }
    const gap = next - first
    // Cut back the edge sharply, preserving planar faces farther from it.
    const amount = .33 + .47*value + rake
    return Math.min(amount, .15 + gap*(1.3+1.9*value)) - .23*clamp(1-gap*11)
  }
  for (let y=0, i=0; y<side; y++) for (let x=0; x<side; x++, i++) {
    const u=x/side, v=y/side
    const dust = noise(u,v,256)-.5
    const sheet = .59*noise(u,v,4) + .28*noise(u,v,8) + .13*noise(u,v,16)
    const b = v + .036*sheet + .008*noise(u,v,16,16,81) + .0027*noise(u,v,64) + .0016*dust
    const a = u + .026*noise(u,v,8,4,69) + .009*noise(u,v,32) + .002*noise(u,v,128)
    const breakage = noise(u,v,8,16,215)
    const block = plates(a*4, b*8, 4, 8, 21)
    const flake = plates(a*8, b*16, 8, 16, 43)
    const scale = ease(clamp((breakage*.53 + sheet*.47 - .37)*4.2))
    const face = lerp(block, flake, .06+.74*scale)
    const ribs = noise(a,b,8,64,85)*.65 + noise(a,b,32,256,87)*.35
    const joint = noise(a,b,16,4,126)
    const split = clamp(1 - Math.abs(joint-.56)*52) * clamp((.53-breakage)*5)
    const lip = clamp(1 - Math.abs(ribs-.35)*11) * clamp((sheet-.43)*7)
    const height = .09 + face*.73 + .13*sheet + .07*ribs - .17*split - .05*lip
    heights[i] = height
    data[4*i+1] = 136 + 78*(face-.55) - 72*split - 28*lip + 29*(ribs-.5)
    data[4*i+3] = 255 * (.34*ribs + .34*breakage + .32*joint)
  }
  // Short-range horizon shadows, especially below lips. The sun, sky and
  // lamp still light the actual relief in view space at render time.
  for (let y=0, i=0; y<side; y++) for (let x=0; x<side; x++, i++) {
    const h=heights[i]
    let ridge=0, shade=0
    for (const s of [1,3,7,15]) {
      const up = heights[at(x,y+s)]-h, down = heights[at(x,y-s)]-h
      const west = heights[at(x-s,y)]-h, east = heights[at(x+s,y)]-h
      shade += Math.max(0, up, west*.68, (up+down+west+east)*.41) / (1+.38*s)
      ridge += (down-up+(east-west)*.36) / (1+.38*s)
    }
    data[4*i+1] = Math.max(9, data[4*i+1] + 67*ridge - 94*shade)
    // Store the two derivatives explicitly. Differencing a sampled height
    // here in the shader instead would give bright 2x2 blocks under a lamp.
    data[4*i] = 128 + 520*(heights[at(x+1,y)]-heights[at(x-1,y)])
    data[4*i+2] = 128 + 460*(heights[at(x,y+1)]-heights[at(x,y-1)])
  }
  return data
}

// Use a second, unrelated repeat for crystals, foliation and the colours of
// the forest floor. The blue channel is high-frequency, never a large mask.
function minerals({noise}) {
  const data = new Uint8ClampedArray(side*side*4)
  const random = seeded(3812)
  for (let y=0,i=0; y<side; y++) for (let x=0; x<side; x++,i++) {
    const u=x/side, v=y/side
    const cloud = .43*noise(u,v,4) + .27*noise(u,v,8) + .15*noise(u,v,16)
      + .09*noise(u,v,32) + .06*noise(u,v,64)
    const crystal = noise(u,v,128,128,34)*.45 + noise(u,v,256)*.33 + random()*.22
    const warp = v + cloud*.049 + noise(u,v,8,32,71)*.006
    const lamina = .43*noise(u,warp,8,32,22) + .33*noise(u,warp,16,64,29)
      + .24*noise(u,warp,64,256,34)
    const grain = noise(u,v,32,32,156)*.59+noise(u,v,64,64,24)*.27+crystal*.14
    data[4*i] = 128 + (cloud-.5)*416
    data[4*i+1] = 128 + (grain-.5)*384
    data[4*i+2] = 128 + (crystal-.5)*435
    data[4*i+3] = 128 + (lamina-.5)*401
  }
  return data
}

// A small periodic field of rolled pebbles and broken shale. Profiles
// include a buried edge and a cast shadow. Red is coverage, green is
// mineral reflectance, blue local height, alpha shadow transmission.
function gravel(){
 const rng=seeded(744125),n=512,row=n-1
 const data=new Uint8ClampedArray(n*n*4)
 for(let i=3;i<data.length;i+=4)data[i]=255
 for(let i=0;i<5800;i++){
  const x=rng()*n,y=rng()*n,r=1.2+Math.pow(rng(),6)*8
  const a=rng()*Math.PI,c=Math.cos(a),s=Math.sin(a)
  const f=.38+.58*rng(),k=rng()*.68
  const value=65+rng()*111
  const b=Math.ceil(1.4*r)
  for(let j=-b;j<=b;j++)for(let h=-b;h<=b;h++){
   const dx=Math.floor(x)+h+.5-x,dy=Math.floor(y)+j+.5-y
   const u=(c*dx-s*dy)/r,v=(s*dx+c*dy)/(r*f)
   const d=Math.max(.89*Math.hypot(u,v),Math.abs(u)+k*Math.abs(v),Math.abs(v)+.19*Math.abs(u))
   if(d>1.32)continue
   const offset=4*((Math.floor(x)+h&row)+n*(Math.floor(y)+j&row))
   const shade=1-Math.max(0,Math.min(1,1.4-1.21*d+.17*dx/r))*.63
   data[offset+3]=Math.min(data[offset+3],255*shade)
   if(d>=1)continue
   const height=Math.sqrt(1-d*d)
   const edge=Math.min(1,(1-d)*4)
   data[offset]=edge*255
   data[offset+1]=value*(.5+.54*height-(dx+dy)*.23/r)
   data[offset+2]=Math.min(r*28,255)*height
   data[offset+3]=255
  }
 }
 return data
}

export function geologyFields(){
 const fields=sampler()
 return [outcrops(fields),minerals(fields),gravel()]
}
