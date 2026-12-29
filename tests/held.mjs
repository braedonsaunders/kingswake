// The clock is stopped, the camera is held where it is put, and the wood can be told
// that the eye is still somewhere else.
const swap=(page,file,list)=>page.route('**/src/'+file+'*',async r=>{const res=await r.fetch();let t=await res.text();for(const [a,b] of list){if(!t.includes(a))console.log('not found in',file,a);t=t.replace(a,b)}await r.fulfill({response:res,body:t})})
export async function held(page){
 await swap(page,'main.js',[['function frame(ms){','window.kwPaint=dt=>ocean.render(dt);function frame(ms){if(window.kwBench){requestAnimationFrame(frame);last=ms;return}']])
 await swap(page,'province.js',[['const arrival=g.opening?.camera(camera)||0','const arrival=0;window.kwScene=()=>scene;if(window.kwPose){const [a,b,c,d]=window.kwPose;camera.position.set(a,b,c);camera.rotation.set(0,-d,0,"YXZ")}']])
 await swap(page,'woodland.js',[['function update(dt,camera,g,helm,sky){','function update(dt,camera,g,helm,sky){if(window.kwHold){camera=camera.clone();camera.position.set(...window.kwHold)}']])
 // LEAN=0: nothing makes room, so that all that is left is one model giving way to another.
 if(process.env.LEAN==='0')await swap(page,'woodlandWind.js',[['*close*smoothstep(.05,1.5,height)','*0.']])
 await swap(page,'optics.js',[['u.fresh.value=stale?1:0','u.fresh.value=stale||window.kwBench?1:0'],['const jx=low?0:','if(window.kwBench)turn=5;const jx=low||window.kwBench?0:'],['jy=low?0:','jy=low||window.kwBench?0:']])
}
