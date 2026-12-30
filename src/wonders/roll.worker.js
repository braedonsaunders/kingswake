import {roll} from './voices.js'
self.onmessage=({data:voice})=>{
 const pcm=roll(voice)
 self.postMessage({voice,pcm},[pcm.buffer])
}
