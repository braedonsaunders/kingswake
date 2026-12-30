export function obstacle(){
 if(!isSecureContext)return 'This address is not secure. Open the game at its HTTPS address.'
 if(!navigator.gpu)return 'This browser does not provide WebGPU on this device.'
}

// A separate page stays readable even if the canvas fails during loading,
// a conversation or a full-screen view. No graphics assets are needed.
export function unavailable(reason,restarting=false){
 const page=document.createElement('dialog')
 page.id='graphics-help'
 page.setAttribute('aria-labelledby','graphics-title')
 page.innerHTML=`<style>
#graphics-help{margin:0;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;background:#09151c;color:#f7f2e6;font:17px/1.55 system-ui,sans-serif;overflow:auto;user-select:text}
#graphics-help main{max-width:42rem;margin:auto;padding:clamp(24px,9vh,100px) 24px}
#graphics-help h1,#graphics-help h2{font:600 1.8em/1.22 system-ui,sans-serif;text-transform:none;letter-spacing:normal;margin:0 0 .6em}
#graphics-help h2{font-size:1.15em;margin-top:1.7em}
#graphics-help ol{padding-left:1.4em}
#graphics-help li{margin-bottom:.65em}
#graphics-help button{margin-top:.8em;padding:.65em 1.3em;border-radius:4px;background:#f0d197;color:#101922;font:600 1em system-ui,sans-serif}
#graphics-help button:focus-visible{outline:2px solid white;outline-offset:4px}
</style><main>
  <h1 id="graphics-title">${restarting?'Graphics device lost':'Kingswake needs WebGPU'}</h1>
  <p role="alert"></p>
  ${restarting?'':`<h2>How to play</h2>
  <ol>
   <li>Open the game over HTTPS. A local server on localhost also works.</li>
   <li>Use an up-to-date Chrome or Edge on Windows or Mac, Safari 26 or later on Mac, or Firefox on Windows or an Apple silicon Mac.</li>
   <li>In Chrome or Edge, turn on graphics acceleration under Settings → System. In Firefox, use the recommended performance settings under General → Performance. Safari enables WebGPU automatically on supported devices.</li>
   <li>Update your graphics driver or operating system, then restart the browser. A compatible graphics device is required.</li>
  </ol>
  <button>Try again</button>`}
 </main>`
 page.querySelector('p').textContent=reason
 page.addEventListener('cancel',e=>e.preventDefault())
 page.querySelector('button')?.addEventListener('click',()=>{
  delete sessionStorage.kwGraphicsRetry
  sessionStorage.kwBack=1
  location.reload()
 })
 document.exitPointerLock?.()
 document.body.classList.remove('prologue')
 document.body.append(page)
 page.showModal()
}
