import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {brotliCompressSync} from 'node:zlib'
import {hashOf,makeLibrary,parseRange} from '../server/library.js'

async function startFixture(t,files,release='rel-1'){
 const root=mkdtempSync(join(tmpdir(),'kw-lib-'))
 for(const [rel,val] of Object.entries(files)){
  const abs=join(root,rel)
  mkdirSync(join(abs,'..'),{recursive:true})
  writeFileSync(abs,val)
 }
 const lib=makeLibrary({root,release})
 await lib.ready()
 const srv=http.createServer((req,res)=>lib.serve(req,res))
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok))
 const {port}=srv.address()
 t.after(async()=>{
  srv.closeAllConnections();await new Promise(ok=>srv.close(ok))
  rmSync(root,{recursive:true,force:true})
 })
 return {root,url:`http://127.0.0.1:${port}`,lib}
}

test('parseRange handles RFC 9110 and Safari byte probes',()=>{
 assert.deepEqual(parseRange('bytes=0-1',100),{start:0,end:1})
 assert.deepEqual(parseRange('bytes=10-',100),{start:10,end:99})
 assert.deepEqual(parseRange('bytes=-15',100),{start:85,end:99})
 assert.deepEqual(parseRange('bytes=-500',100),{start:0,end:99})
 assert.deepEqual(parseRange('bytes=0-9999',100),{start:0,end:99})
 assert.equal(parseRange('bytes=100-',100),'bad')
 assert.equal(parseRange('bytes=50-10',100),'bad')
 assert.equal(parseRange('bytes=-0',100),'bad')
 assert.equal(parseRange('bytes=0-1',0),'bad')
 assert.equal(parseRange('bytes=0-1, 2-3',100),null)
 assert.equal(parseRange('items=0-1',100),null)
})

test('content-hashed URLs cache forever, stale hashes never poison cache, missing chunks report release',async t=>{
 const clip=Buffer.from('ID3-audio-payload-0123456789abcdef')
 const clipHash=hashOf(clip)
 const js=Buffer.from('export const x = ' + '"a".repeat(2000);\n')
 const jsBr=brotliCompressSync(js)
 const html='<!doctype html><meta property="og:image" content="/art/kingswake.webp"><p>ok</p>'
 const {url}=await startFixture(t,{
  'index.html':html,
  'sound/fx/clip.mp3':clip,
  'assets/app-1234.js':js,
  'assets/app-1234.js.br':jsBr,
  '.hashes.json':JSON.stringify({'/sound/fx/clip.mp3':clipHash})
 },'rel-42')

 // Matching hashed audio URL -> immutable
 const r1=await fetch(`${url}/v/${clipHash}/sound/fx/clip.mp3`)
 assert.equal(r1.status,200)
 assert.equal(r1.headers.get('cache-control'),'public, max-age=31536000, immutable')
 assert.equal(r1.headers.get('etag'),`"${clipHash}"`)
 assert.equal(r1.headers.get('accept-ranges'),'bytes')
 assert.deepEqual(Buffer.from(await r1.arrayBuffer()),clip)

 // 304 on matching ETag
 const r304=await fetch(`${url}/v/${clipHash}/sound/fx/clip.mp3`,{headers:{'If-None-Match':`"${clipHash}"`}})
 assert.equal(r304.status,304)

 // Stale hash (release updated file while an old page is open) -> no-store + X-Kingswake-Stale
 const stale=await fetch(`${url}/v/OLDHASH999/sound/fx/clip.mp3`)
 assert.equal(stale.status,200)
 assert.equal(stale.headers.get('cache-control'),'no-store')
 assert.equal(stale.headers.get('x-kingswake-stale'),'1')
 assert.equal(stale.headers.get('x-kingswake'),'rel-42')
 assert.deepEqual(Buffer.from(await stale.arrayBuffer()),clip)

 // Missing chunk from previous release -> 404 + no-store + X-Kingswake
 const miss=await fetch(`${url}/assets/chunk-OLD.js`)
 assert.equal(miss.status,404)
 assert.equal(miss.headers.get('cache-control'),'no-store')
 assert.equal(miss.headers.get('x-kingswake'),'rel-42')

 // Dotfiles and path traversal blocked
 assert.equal((await fetch(`${url}/.hashes.json`)).status,404)
 assert.equal((await fetch(`${url}/v/${clipHash}/.hashes.json`)).status,404)

 // Unhashed static path keeps backward-compatible no-cache
 const unhashed=await fetch(`${url}/sound/fx/clip.mp3`)
 assert.equal(unhashed.status,200)
 assert.equal(unhashed.headers.get('cache-control'),'no-cache')

 // Front page rewrites og:image and carries release header
 const home=await fetch(`${url}/`,{headers:{'X-Forwarded-Host':'lake.example','X-Forwarded-Proto':'https'}})
 assert.equal(home.status,200)
 assert.equal(home.headers.get('x-kingswake'),'rel-42')
 assert.match(await home.text(),/content="https:\/\/lake\.example\/art\/kingswake\.webp"/)

 // Brotli served for JS when requested without Range
 const br=await fetch(`${url}/assets/app-1234.js`,{headers:{'Accept-Encoding':'br'}})
 assert.equal(br.status,200)
 assert.equal(br.headers.get('cache-control'),'public, max-age=31536000, immutable')
})

test('Chrome and Safari Range / 206 / If-Range / 416 / HEAD on video and audio',async t=>{
 const video=Buffer.from('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')
 const vHash=hashOf(video)
 const {url}=await startFixture(t,{'art/kingswake.mp4':video},'rel-7')
 const target=`${url}/v/${vHash}/art/kingswake.mp4`

 // Safari probe: bytes=0-1
 const probe=await fetch(target,{headers:{Range:'bytes=0-1'}})
 assert.equal(probe.status,206)
 assert.equal(probe.headers.get('content-range'),`bytes 0-1/${video.length}`)
 assert.equal(probe.headers.get('content-length'),'2')
 assert.equal(probe.headers.get('content-encoding'),null)
 assert.equal(await probe.text(),'01')

 // Open-ended range
 const open=await fetch(target,{headers:{Range:'bytes=52-'}})
 assert.equal(open.status,206)
 assert.equal(open.headers.get('content-range'),`bytes 52-${video.length-1}/${video.length}`)
 assert.equal(await open.text(),'qrstuvwxyz')

 // Suffix range
 const suf=await fetch(target,{headers:{Range:'bytes=-4'}})
 assert.equal(suf.status,206)
 assert.equal(await suf.text(),'wxyz')

 // HEAD with Range
 const head=await fetch(target,{method:'HEAD',headers:{Range:'bytes=0-1'}})
 assert.equal(head.status,206)
 assert.equal(head.headers.get('content-length'),'2')
 assert.equal(head.headers.get('content-range'),`bytes 0-1/${video.length}`)
 assert.equal(await head.text(),'')

 // If-Range strong match -> 206; mismatch -> 200 full; weak -> 200 full
 const irOk=await fetch(target,{headers:{Range:'bytes=0-3','If-Range':`"${vHash}"`}})
 assert.equal(irOk.status,206)
 assert.equal(await irOk.text(),'0123')

 const irOld=await fetch(target,{headers:{Range:'bytes=0-3','If-Range':'"DIFFERENT"'}})
 assert.equal(irOld.status,200)
 assert.equal((await irOld.text()).length,video.length)

 const irWeak=await fetch(target,{headers:{Range:'bytes=0-3','If-Range':`W/"${vHash}"`}})
 assert.equal(irWeak.status,200)
 assert.equal((await irWeak.text()).length,video.length)

 // Unsatisfiable -> 416
 const bad=await fetch(target,{headers:{Range:'bytes=9999-'}})
 assert.equal(bad.status,416)
 assert.equal(bad.headers.get('content-range'),`bytes */${video.length}`)
})

test('Opus speech streams by byte range, including across the MP3 cutover',async t=>{
 const clip=Buffer.from('Opus in WebM'),hash=hashOf(clip)
 const {url}=await startFixture(t,{'sound/voice/A B/one.webm':clip,'sound/voice/two.mp3':'MP3','film.webm':clip})
 const legacy=await fetch(url+'/v/'+hashOf('MP3')+'/sound/voice/two.webm',{headers:{Range:'bytes=0-1'}})
 assert.equal(legacy.status,206)
 assert.equal(legacy.headers.get('content-type'),'audio/mpeg')
 assert.match(legacy.headers.get('cache-control'),/immutable/)
 assert.equal(await legacy.text(),'MP')
 const path='/sound/voice/A%20B/one',hashed=url+'/v/'+hash+path+'.webm'
 const head=await fetch(hashed,{method:'HEAD'})
 assert.equal(head.headers.get('content-type'),'audio/webm')
 assert.equal(head.headers.get('accept-ranges'),'bytes')
 assert.match(head.headers.get('cache-control'),/immutable/)
 const etag=head.headers.get('etag')
 assert.equal(etag,'"'+hash+'"')
 assert.equal((await fetch(hashed,{headers:{'If-None-Match':etag}})).status,304)
 const part=await fetch(hashed,{headers:{Range:'bytes=0-1','If-Range':etag}})
 assert.equal(part.status,206)
 assert.equal(part.headers.get('content-range'),'bytes 0-1/'+clip.length)
 assert.equal(await part.text(),'Op')
 const old=await fetch(url+'/v/OLDHASH999'+path+'.mp3')
 assert.equal(old.headers.get('content-type'),'audio/webm')
 assert.equal(old.headers.get('cache-control'),'no-store')
 assert.equal(old.headers.get('x-kingswake-stale'),'1')
 assert.deepEqual(Buffer.from(await old.arrayBuffer()),clip)
 assert.equal((await fetch(url+'/film.webm')).headers.get('content-type'),'video/webm')
 assert.equal((await fetch(url+'/film.mp3')).status,404)
})
