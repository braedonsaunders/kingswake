// Static files, content-hashed URLs (/v/<hash>/...) and byte-range streaming.
import {createHash} from 'node:crypto'
import {createReadStream,existsSync,readFileSync,statSync} from 'node:fs'
import {readdir,readFile} from 'node:fs/promises'
import {extname,join,resolve,sep} from 'node:path'

const types={
 '.ktx2':'image/ktx2','.json':'application/json','.bin':'application/octet-stream',
 '.glb':'model/gltf-binary','.m':'application/octet-stream','.html':'text/html',
 '.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp',
 '.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg',
 '.png':'image/png','.wasm':'application/wasm','.svg':'image/svg+xml','.ico':'image/x-icon'
}

export const hashOf=buf=>createHash('sha256').update(buf).digest('base64url').slice(0,10)

// RFC 9110 single byte-range parser. Returns null to ignore, 'bad' for 416, or {start,end}.
export function parseRange(header,size){
 const m=/^bytes=(\d*)-(\d*)$/.exec(String(header||'').trim())
 if(!m||(!m[1]&&!m[2]))return null
 if(size<=0)return 'bad'
 if(!m[1]){
  const n=Number(m[2])
  if(!Number.isFinite(n)||n<=0)return 'bad'
  return {start:Math.max(0,size-n),end:size-1}
 }
 const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),size-1):size-1
 if(!Number.isFinite(start)||!Number.isFinite(end)||start>=size||start>end)return 'bad'
 return {start,end}
}

function matchesETag(header,etag){
 if(!header)return false
 for(const raw of String(header).split(',')){
  const t=raw.trim()
  if(t==='*'||t===etag||t==='W/'+etag)return true
 }
 return false
}

// Whoever is sent the link sees a picture of the place first, and for that the
// picture has to say where it is.
function front(req,res,path){
 const host=String(req.headers['x-forwarded-host']||req.headers.host||'')
 const at=/^[\w.:-]+$/.test(host)?(/^https\b/.test(req.headers['x-forwarded-proto']||'')?'https://':'http://')+host:''
 const page=Buffer.from(readFileSync(path,'utf8').replace('content="/art/','content="'+at+'/art/'))
 res.removeHeader('Content-Encoding')
 res.setHeader('Content-Length',page.length)
 res.end(req.method==='HEAD'?undefined:page)
}

export function makeLibrary({root,release='local'}){
 const tags=new Map()

 async function ready(){
  if(!existsSync(root))return
  const manifestPath=join(root,'.hashes.json')
  if(existsSync(manifestPath)){
   try{
    const saved=JSON.parse(readFileSync(manifestPath,'utf8'))
    for(const [rel,h] of Object.entries(saved))tags.set(resolve(root,'.'+rel),h)
    return
   }catch{}
  }
  const list=(await readdir(root,{recursive:true,withFileTypes:true}))
   .filter(e=>e.isFile()&&!e.name.endsWith('.br')&&!e.name.startsWith('.'))
   .map(e=>resolve(e.parentPath,e.name))
  const next=async()=>{for(let f;f=list.pop();)tags.set(f,hashOf(await readFile(f)))}
  await Promise.all([next(),next(),next(),next()])
 }

 function tagOf(path){
  let h=tags.get(path)
  if(!h){
   h=hashOf(readFileSync(path))
   tags.set(path,h)
  }
  return h
 }

 function serve(req,res){
  // People have spaces in their names, and so do the folders their voices are in.
  let name=(req.url||'/').split('?')[0]
  try{name=decodeURIComponent(name)}catch{res.writeHead(400);return res.end('Bad request')}
  const hashed=/^\/v\/([A-Za-z0-9_-]{8,16})(\/.*)$/.exec(name)
  const wantHash=hashed?hashed[1]:null,rel=hashed?hashed[2]:name
  const relPath=rel==='/'?'/index.html':rel
  let path=resolve(root,'.'+relPath)
  const voice=relPath.startsWith('/sound/voice/')
  let file
  if(path.startsWith(root+sep)&&!relPath.split('/').some(s=>s.startsWith('.'))&&types[extname(path)]){
   try{file=statSync(path,{throwIfNoEntry:false})}catch{}
   // A bank can still contain MP3s during conversion. In the other
   // direction an open page can ask for an MP3 we have already replaced.
   if(!file&&voice&&/\.(mp3|webm)$/.test(path)){
    path=path.slice(0,-extname(path).length)+(path.endsWith('.mp3')?'.webm':'.mp3')
    try{file=statSync(path,{throwIfNoEntry:false})}catch{}
   }
  }
  if(!file?.isFile()){
   res.setHeader('Cache-Control','no-store')
   res.setHeader('X-Kingswake',release)
   res.writeHead(404)
   return res.end('Not found')
  }
  const hash=tagOf(path),tag='"'+hash+'"'
  const matched=!!wantHash&&wantHash===hash
  const stale=!!wantHash&&!matched
  const immutable=matched||(!wantHash&&relPath.startsWith('/assets/'))
  res.setHeader('Cache-Control',stale?'no-store':immutable?'public, max-age=31536000, immutable':'no-cache')
  if(stale){res.setHeader('X-Kingswake-Stale','1');res.setHeader('X-Kingswake',release)}
  else if(relPath==='/index.html')res.setHeader('X-Kingswake',release)
  res.setHeader('ETag',tag)
  res.setHeader('Vary','Accept-Encoding')
  if(!stale&&!req.headers.range&&matchesETag(req.headers['if-none-match'],tag)){res.writeHead(304);return res.end()}
  const mime=voice&&path.endsWith('.webm')?'audio/webm':types[extname(path)]
  res.setHeader('Content-Type',mime)
  if(relPath==='/index.html')return front(req,res,path)
  const isMedia=/^(video|audio)\//.test(mime)
  const rangeHeader=req.headers.range
  let from=path,size=file.size
  if(!isMedia&&!rangeHeader&&/\bbr\b/.test(req.headers['accept-encoding']||'')){
   const small=statSync(path+'.br',{throwIfNoEntry:false})
   if(small?.isFile()&&small.mtimeMs>=file.mtimeMs){from=path+'.br';size=small.size;res.setHeader('Content-Encoding','br')}
  }
  let part
  if(from===path){
   res.setHeader('Accept-Ranges','bytes')
   if(rangeHeader){
    // RFC 9110 §13.1.5: strong ETag match required to honour If-Range.
    const ifRange=req.headers['if-range']
    const ok=!ifRange||ifRange.trim()===tag
    if(ok){
     const got=parseRange(rangeHeader,size)
     if(got==='bad'){
      res.writeHead(416,{'Content-Range':'bytes */'+size,'Content-Length':0})
      return res.end()
     }
     if(got){
      part=got;res.statusCode=206
      res.setHeader('Content-Range',`bytes ${got.start}-${got.end}/${size}`)
      size=got.end-got.start+1
     }
    }
   }
  }
  res.setHeader('Content-Length',size)
  if(req.method==='HEAD')return res.end()
  createReadStream(from,part).on('error',()=>res.destroy()).pipe(res)
 }

 return {ready,serve,tags}
}
