import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'

const src=new URL('../src/',import.meta.url)
const read=f=>readFileSync(new URL(f,src),'utf8')

test('Town shops feed the common counter and do not draw shelves of their own',()=>{
 const shops=read('shopBook.js')
 assert.match(shops,/g\.counter\.open\(/)
 assert.doesNotMatch(shops,/innerHTML|<button|\.shop-row/)
 for(const f of ['padMenu.js','padPlay.js'])assert.doesNotMatch(read(f),/\.shop-(?:row|list|step)/)
})

test('A new price list belongs in the counter',()=>{
 const own=[]
 for(const file of readdirSync(src,{recursive:true})){
  if(!file.endsWith('.js')||file==='counter.js')continue
  const js=read(file)
  // Ordinary dialogue can offer a single purchase. A loop printing a
  // price and a button for each item is a second shop.
  for(const loop of js.matchAll(/\.map\([^\n]{0,650}/g)){
   const line=loop[0]
   if(/<button|\bbutton\(|\bbtn\(/.test(line)&&/\b(?:price|cost|worth)\b/.test(line)&&/crowns|coin\(|icon\(['"]gold/.test(line)){
    own.push(file);break
   }
  }
 }
 assert.deepEqual(own,[])
})
