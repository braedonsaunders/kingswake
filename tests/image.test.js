import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {dirname,join,normalize} from 'node:path'

// The image is built from a handful of files, and this machine has all of them.
// What the build reads and the image does not get is only missed in the cluster.
test('The image is given every tool its build asks for',()=>{
 const root=new URL('../',import.meta.url).pathname,docker=readFileSync(root+'Dockerfile','utf8')
 const given=[...docker.matchAll(/^COPY (?!--from)(.+)$/gm)].flatMap(m=>m[1].split(/\s+/).slice(0,-1))
 const ignored=readFileSync(root+'.dockerignore','utf8').split('\n')
 const has=f=>given.some(g=>f===g||f.startsWith(g.replace(/^\.\//,'')+'/'))
 const seen=new Set(),walk=f=>{
  if(seen.has(f))return
  seen.add(f);assert.ok(has(f),f+' is not copied into the image')
  if(f.startsWith('tests/')&&ignored.some(line=>line==='tests'||line==='tests/*'))assert.ok(ignored.includes('!'+f),f+' is ignored')
  for(const m of readFileSync(root+f,'utf8').matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)){
   const next=normalize(join(dirname(f),m[1]));if(existsSync(root+next)&&/\.m?js$/.test(next))walk(next)
  }
 }
 for(const f of ['vite.config.mjs','tools/press.mjs','index.html'])walk(f)
 for(const m of readFileSync(root+'index.html','utf8').matchAll(/<script\b[^>]*\bsrc="\/([^"]+\.js)"/g))walk(m[1])
 assert.ok(seen.has('src/front.js'))
})
