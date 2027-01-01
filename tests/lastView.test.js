import test from 'node:test'
import assert from 'node:assert/strict'
import {matchesView,showView,recallView,rememberView} from '../src/lastView.js'

const here={name:'Voyager',position:{x:0,z:3}}
const view={name:'Voyager',x:34,z:14,place:'Still Water'}

test('only the returning traveller near the remembered shore sees the local picture',()=>{
 assert.ok(matchesView(here,view))
 for(const me of [null,{}, {name:'Voyager'},{...here,name:'Visitor'},{...here,position:{x:500,z:14}}])assert.ok(!matchesView(me,view))
})

test('a late image and the welcome answer cannot change the picture during loading',async t=>{
 let last
 globalThis.localStorage={kwView:JSON.stringify({...view,src:'data:image/webp;base64,AQ=='})}
 globalThis.Image=class{async decode(){}}
 t.after(()=>{delete globalThis.localStorage;delete globalThis.Image})
 const heading={},box={replaceChildren(image){last=image}}
 const el={hidden:true,querySelector:k=>k==='h2'?heading:box}
 showView(el,here.name)
 el.hidden=false
 await recallView(here)
 showView(el,here.name,'Another shore')
 assert.equal(heading.textContent,'Lake Nipissing')
 assert.equal(last,undefined)
 el.hidden=true
 showView(el,here.name)
 assert.equal(heading.textContent,'Still Water')
 assert.ok(last instanceof Image)
 await recallView(null)
 assert.equal(localStorage.kwView,undefined)
 showView(el,here.name)
 assert.equal(last,undefined)
})

test('the world canvas is sampled at most once while standing still and ignores a late write after sign-out',t=>{
 const old=['localStorage','document','FileReader'].map(k=>[k,globalThis[k]])
 t.after(()=>{for(const [k,v] of old)if(v)globalThis[k]=v;else delete globalThis[k]})
 let time=100,draws=0,reader
 t.mock.method(performance,'now',()=>time)
 globalThis.localStorage={kwName:here.name}
 globalThis.FileReader=class{readAsDataURL(){reader=this;this.result='data:image/webp;base64,AQ=='}}
 const sheet={getContext:()=>({drawImage(){draws++}}),toBlob:done=>done({size:1,type:'image/webp'})}
 globalThis.document={createElement:()=>sheet}
 const frame=()=>rememberView({width:2880,height:1800},here.name,view,()=>view.place)
 frame()
 time+=3000;frame()
 reader.onloadend()
 assert.equal(sheet.width,1440)
 assert.equal(sheet.height,900)
 assert.equal(JSON.parse(localStorage.kwView).x,view.x)
 time+=17000;frame()
 assert.equal(draws,1)
 rememberView({width:800,height:600},here.name,{...view,x:90},()=>view.place)
 delete localStorage.kwName
 delete localStorage.kwView
 reader.onloadend()
 assert.equal(localStorage.kwView,undefined)
})
