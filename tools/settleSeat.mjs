const {World}=await import(process.cwd()+'/server/world.js'),{sites,markAt}=await import(process.cwd()+'/shared/sites.js'),A=new World().atlas,off=[]
for(const s of sites)if(s.settle){const d=s.y-A.height(s.x,s.z);if(Math.abs(d)>.5)off.push([s.id,+d.toFixed(2)]);for(const m of s.marks)if(m.id.startsWith?.('find.')){const k=markAt(s,m),e=k.y-A.height(k.x,k.z);if(e>1.7||e<-.4)off.push([s.id+' '+m.id,+e.toFixed(2)])}}
console.log('places off the ground',off.length,JSON.stringify(off).slice(0,600));process.exit()
