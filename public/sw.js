// While a new version goes in there is nobody at the door for a few seconds.
// Whoever knocks just then is asked to wait, and let in when it opens. This
// looks at nothing else and keeps nothing.
addEventListener('install',e=>{
 try{e.addRoutes?.({condition:{not:{requestMode:'navigate'}},source:'network'})?.catch?.(()=>{})}catch{}
 skipWaiting()
})
addEventListener('activate',e=>e.waitUntil(clients.claim()))
const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b1719"><title>Kingswake</title><style>
html,body{height:100%;margin:0;background:#0b1719}body{display:grid;place-items:center;text-align:center;color:#efe3c6;font:500 18px/1.5 'Helvetica Neue',Arial,sans-serif}
h1{font:500 clamp(30px,7vw,44px) Georgia,serif;letter-spacing:.05em;color:#ffebba;margin:0 0 .35em}p{margin:0;color:#d8c391;text-wrap:balance}
i{display:block;width:180px;height:2px;margin:26px auto 0;background:linear-gradient(90deg,transparent,#e7bd78,transparent);animation:swell 2.4s ease-in-out infinite}@keyframes swell{50%{opacity:.25;transform:scaleX(.5)}}</style></head>
<body><main><h1>Kingswake is updating</h1><p>This takes a few seconds. Your progress is saved, and the game opens by itself.</p><i></i></main>
<script>const look=()=>fetch('/health',{cache:'no-store'}).then(r=>r.ok,()=>false).then(ok=>ok?location.reload():setTimeout(look,1500));setTimeout(look,1500)</script></body></html>`
const wait=()=>new Response(page,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})
addEventListener('fetch',e=>{
 if(e.request.mode!=='navigate')return
 e.respondWith(fetch(e.request).then(r=>[502,503,504].includes(r.status)?wait():r,wait))
})
