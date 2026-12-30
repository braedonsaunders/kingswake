import {obstacle,unavailable} from '../src/webgpu/support.js'

// This function and the two help functions run on their own, before the
// title, stylesheet, paintings, fonts or account can make a request.
async function enter(check,help){
 const why=check()
 if(why)return help(why)
 try{
  const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})||await navigator.gpu.requestAdapter()
  if(!adapter)return help('The browser found no compatible WebGPU graphics adapter.')
  // Some browsers expose an adapter but refuse a core device. Do not
  // keep one alive on the title page while waiting for somebody to play.
  const device=await adapter.requestDevice()
  device.destroy()
  window.kwChipName=adapter.info?.description||adapter.info?.vendor||''
 }catch(e){
  return help(e.name==='NotAllowedError'||e.name==='SecurityError'?'The browser blocked access to WebGPU. Check browser or administrator restrictions.':'The browser could not start the WebGPU graphics device.')
 }
 const page=document.getElementById('lake-page')
 const boot=page.content.querySelector('script[type=module]')
 boot.remove()
 for(const link of page.content.querySelectorAll('link'))document.head.append(link)
 page.replaceWith(page.content)
 const script=document.createElement('script')
 script.type='module'
 script.src=boot.src
 document.head.append(script)
}

// Vite has already named the bundles and inserted any module preloads.
// Keep even speculative browser fetches inside the inert template.
export function graphicsPlugin(){
 return {
  name:'kingswake-graphics',apply:'build',
  transformIndexHtml:{order:'post',handler(html){
   const resources=[]
   const page=html.replace(/<link\b[^>]*>|<script\b[^>]*src=[^>]*><\/script>/gi,tag=>{resources.push(tag);return ''})
   if(!resources.some(tag=>tag.startsWith('<script')))throw Error('Missing game entry')
   return page.replace('</head>','<link rel="icon" href="data:,"></head>')
    .replace('<body>',`<body><template id="lake-page">${resources.join('\n')}`)
    .replace('</body>',`</template><script>(${enter})(${obstacle},${unavailable})</script></body>`)
  }}
 }
}
