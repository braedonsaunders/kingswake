// Content-hashes static public/ assets at build time so the browser caches them
// forever under /v/<hash>/... without revalidating on return visits.
import {createHash} from 'node:crypto'
import {existsSync,readdirSync,readFileSync} from 'node:fs'
import {join,relative,sep} from 'node:path'

const hashOf=buf=>createHash('sha256').update(buf).digest('base64url').slice(0,10)

function scanPublic(publicDir){
 const map={}
 if(!existsSync(publicDir))return map
 for(const e of readdirSync(publicDir,{recursive:true,withFileTypes:true})){
  if(!e.isFile()||e.name.startsWith('.')||e.name.endsWith('.br'))continue
  const abs=join(e.parentPath,e.name)
  const rel='/'+relative(publicDir,abs).split(sep).join('/')
  // Voice mp3s are hashed inside their per-speaker voice shards, not startup.
  if(rel.startsWith('/sound/voice/')&&rel.endsWith('.mp3'))continue
  map[rel]=hashOf(readFileSync(abs))
 }
 return map
}

export function assetPlugin(extraHashes=null){
 let hashes={},isBuild=false
 const toUrl=p=>hashes[p]?`/v/${hashes[p]}${p}`:p

 return {
  name:'kingswake-assets',
  enforce:'pre',
  configResolved(cfg){
   isBuild=cfg.command==='build'
   if(isBuild){
    hashes=scanPublic(cfg.publicDir)
    if(extraHashes)Object.assign(hashes,extraHashes)
   }
  },
  configureServer(server){
   server.middlewares.use((req,res,next)=>{
    if(req.url){
     const m=/^\/v\/[A-Za-z0-9_-]{8,16}(\/.*)$/.exec(req.url)
     if(m)req.url=m[1]
    }
    next()
   })
  },
  transformIndexHtml(html){
   if(!isBuild)return html
   return html
    .replace('href="/seal.svg"',`href="${toUrl('/seal.svg')}"`)
    .replace('href="/art/kingswake.webp"',`href="${toUrl('/art/kingswake.webp')}"`)
    .replaceAll('src="/seal.svg"',`src="${toUrl('/seal.svg')}"`)
  },
  transform(code,id){
   if(!isBuild)return null
   const clean=id.split('?')[0]
   if(clean.endsWith('/src/asset.js')&&code.includes('/*__KW_ASSETS__*/{}')){
    return {code:code.replace('/*__KW_ASSETS__*/{}',JSON.stringify(hashes)),map:null}
   }
   if(clean.endsWith('/src/titleFilm.js')&&code.includes("'/art/kingswake.mp4'")){
    return {code:code.replace("'/art/kingswake.mp4'",JSON.stringify(toUrl('/art/kingswake.mp4'))),map:null}
   }
   if(clean.endsWith('.css')&&code.includes('url(')){
    const next=code.replace(/url\((['"]?)(\/[^)'"]+)\1\)/g,(m,q,p)=>hashes[p]?`url(${q}${toUrl(p)}${q})`:m)
    if(next!==code)return {code:next,map:null}
   }
   return null
  }
 }
}
