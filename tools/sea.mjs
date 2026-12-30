// Bake from the joined shoreline, including the French River entrance.
// The survey stores clearance and soundings as row deltas in quarter metres.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

const deadline=Date.now()+90000
const survey=gunzipSync(readFileSync(new URL('../public/lake/shore.bin',import.meta.url)))
const [version,width,height,step,rings]=new Uint32Array(survey.buffer,survey.byteOffset,5)
if(version!==1||step!==20||width!==5120||height!==2304||rings<1038)throw Error('Expected the joined Nipissing survey')
const size=width*height
const bottom=new Int16Array(survey.buffer,survey.byteOffset+survey.length-size*4,size*2)
for(let i=0;i<bottom.length;i+=width)for(let j=i+1;j<i+width;j++)bottom[j]+=bottom[j-1]

// Rays point back into the wind. A 90 degree fan spans four of the
// sixteen headings. Share rays where fans overlap, even across north.
const rays=96,per=rays/16,half=per*2,turn=2*Math.PI/rays
const dx=[],dz=[],weights=[],lengths=[],depths=[]
for(let i=0;i<rays;i++){dx.push(-Math.sin(i*turn));dz.push(Math.cos(i*turn))}
// Wind waves spread around the dominant bearing. Give the centre
// of the fan more weight so a narrow channel still has a direction.
let sum=0
for(let j=-half;j<=half;j++){
 const w=Math.cos(j*turn)**4*(Math.abs(j)===half?.5:1)
 weights.push(w);sum+=w
}
const mask=new Uint8Array(256*115/8),bytes=[]
let total=0
for(let z=-22800;z<=22800;z+=400)for(let x=-51200;x<51200;x+=400){
 const a=x/step+width/2,b=z/step+height/2,k=a+width*b
 if(bottom[k]>=0)continue
 if(Date.now()>deadline)throw Error('Sea survey timed out')
 for(let i=0;i<rays;i++){
  let count=0,d=0
  for(let u=a+.5,v=b+.5;u>=0&&v>=0&&u<width&&v<height;u+=dx[i],v+=dz[i]){
   const index=Math.floor(u)+width*Math.floor(v)
   if(bottom[index]>=0)break
   d+=bottom[size+index]
   count++
  }
  lengths[i]=count*step
  depths[i]=d*step/4
 }
 // The leading mask lets dry points cost one bit each. A wet record is
 // one depth byte, then two bearings per three bytes. Square-root
 // spacing keeps more precision in little bays and over shallow bars.
 const cell=x/400+128+256*(z/400+57)
 mask[cell>>3]|=1<<(cell&7)
 if(bottom[k+size]>255)throw Error('Local depth out of range')
 bytes.push(bottom[k+size])
 total+=bottom[k+size]/4
 let previous
 for(let i=0;i<16;i++){
  let distance=0,depth=0
  for(let j=-half;j<=half;j++){
   const ray=(per*i+j+rays)%rays,w=weights[j+half]
   distance+=lengths[ray]*w
   depth+=depths[ray]*w
  }
  const fetch=Math.round(Math.sqrt(distance/sum/5))
  const mean=Math.min(31,Math.round(4*Math.sqrt(depth/distance)))
  if(fetch>127)throw Error('Survey value out of range')
  const packed=fetch+128*mean
  if(i&1)bytes.push(previous&255,previous>>8|(packed&15)<<4,packed>>4)
  else previous=packed
 }
}
const source=`// Ontario Hydro Network and Ontario bathymetry. Regenerate with tools/sea.mjs.
export const survey='${Buffer.concat([mask,Buffer.from(bytes)]).toString('base64')}'
`
if(source.length>=200000)throw Error('Sea survey exceeds 200 kB')
writeFileSync(new URL('../shared/seaSurvey.js',import.meta.url),source)
const count=bytes.length/25
console.log(count,'wet cells, mean depth',total/count,'m,',source.length,'bytes')
