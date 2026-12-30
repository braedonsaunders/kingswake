import test from 'node:test'
import assert from 'node:assert/strict'
import {titleFilm} from '../src/titleFilm.js'

test('leaving the title cancels the video request even if the film was already paused',t=>{
 const callbacks={},removed=[]
 let video
 const page={
  readyState:'complete',hidden:false,
  addEventListener(type,fn){callbacks[type]=fn},
  createElement(tag){
   return {setAttribute(){},addEventListener(){},cancelVideoFrameCallback(){},
    async play(){this.paused=false},pause(){this.paused=true},
    removeAttribute(k){delete this[k]},load(){assert.equal(this.src,undefined);this.stopped=true},
    remove(){removed.push(tag)}}
  }
 }
 globalThis.document=page
 globalThis.matchMedia=()=>({matches:false})
 t.after(()=>{delete globalThis.document;delete globalThis.matchMedia})
 t.mock.timers.enable({apis:['setTimeout']})
 const film=titleFilm({append(v){video=v}})
 film.show(true)
 t.mock.timers.tick(1000)
 assert.ok(video.src)
 page.hidden=true;callbacks.visibilitychange()
 assert.equal(video.paused,true)
 assert.ok(video.src)
 film.show(false)
 assert.ok(video.stopped)
 page.hidden=false;callbacks.visibilitychange()
 film.show(false)
 t.mock.timers.tick(5000)
 assert.deepEqual(removed,['video','canvas'])
})
