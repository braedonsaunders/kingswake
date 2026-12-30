import {graphics,suits} from './gpu.js'

// The title and game share kwOptions. Keep controls and settings added by
// newer versions even if this version has no menu entry for them.
export function preferences(raw,chip=graphics()){
 let saved
 try{saved=JSON.parse(raw)}catch{}
 const settings={controlHints:'brief',volume:75,music:48,voice:100,subtitles:true,mute:false,fov:72,crowd:100,sensitivity:100,invert:false,blood:true,vibration:true,padSpeed:100,flying:false,buttons:{},...saved}
 const quality=String(settings.quality||'').toLowerCase()
 settings.quality=quality==='medium'?'balanced':quality==='performance'?'low':['high','balanced','low'].includes(quality)?quality:suits(chip)
 if(settings.resolution!=null)settings.resolution=['auto','full','75','50'].includes(String(settings.resolution))?String(settings.resolution):'auto'
 return settings
}
