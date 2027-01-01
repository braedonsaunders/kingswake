// The browser keeps its finished programs by their text. Three numbers what a
// program reads in the order it met it, vertex half included, so the same
// surface on a rope and on a wall came out as two texts. List only what the
// picture half reads, in the order it reads it, and number it from nought.
const word=/[A-Za-z_]\w*/g,numbered=/\b((?:[A-Z]+_)?(?:nodeUniform|nodeVarying|nodeVar|nodeConst|fn))(\d+)(?=\b|_|Struct)/g

// A function's own variables may or may not share a name with the main part.
const apart=text=>text.replace(/\nfn [\s\S]*?\n\}/g,body=>{
 const own=new Map()
 for(const [,name] of body.matchAll(/\b(?:var|let) (node(?:Var|Const)\d+)\b/g))if(!own.has(name))own.set(name,'own'+own.size)
 return body.replace(/\bnode(?:Var|Const)\d+\b/g,name=>own.get(name)||name)
})
export function renumber(text){
 const names=new Map(),count={}
 return apart(text).replace(numbered,(whole,kind)=>{
  let n=names.get(whole)
  if(!n)names.set(whole,n=kind+(count[kind]=(count[kind]??-1)+1))
  return n
 })
}
function readOrder(text){
 const first=new Map();let n=0
 for(const [w] of text.matchAll(word))if(!first.has(w))first.set(w,n++)
 return first
}
// Textures are bound in the order they were met, too.
function sortBound(builder,at){
 const all=builder.uniforms.fragment,bound=builder.bindings.fragment
 for(const group of builder.bindGroups||[]){
  const had=bound[group.name]
  if(!had||group.bindings[0].groupNode.shared)continue
  const places=[],mine=[]
  all.forEach((u,i)=>{if(u.groupNode.name===group.name){places.push(i);mine.push(u)}})
  mine.sort((a,b)=>at(a)-at(b)).forEach((u,i)=>{all[places[i]]=u})
  const now=new Set()
  for(const u of mine){
   const own=had.filter(b=>b.name===u.name||b.name===u.name+'_sampler'||b.nodeUniform===u.node)
   for(const b of own.length?own:had.filter(b=>b.isNodeUniformsGroup))now.add(b)
  }
  for(const b of had)now.add(b)
  bound[group.name]=[...now]
  for(const b of group.bindings)now.add(b)
  group.bindings=[...now]
 }
}
function dropUnread(text,first,groups){
 for(const name of groups)text=text.replace(new RegExp('(struct '+name+'Struct \\{\\n)([^}]*?)(\\n\\};)'),(_,a,list,b)=>{
  const lines=list.split(',\n')
  while(lines.length>1&&!first.has(lines.at(-1).trim().split(' ')[0]))lines.pop()
  return a+lines.join(',\n')+b
 })
 return text
}
function buildCode(){
 if(!this.material)return this.untidied()
 const flow=(this.flowNodes.fragment||[]).map(n=>{const d=this.getFlowData(n);return d.code+'\n'+d.result})
 const text=[this.flowCode.fragment,...flow,...(this.codes.fragment||[]).map(c=>c.code)].join('\n')
 const first=readOrder(text),at=u=>first.get(u.name)??1e9,sort=list=>list.sort((a,b)=>at(a)-at(b))
 const idle=[]
 for(const v of this.varyings)if(v.needsInterpolation&&!first.has(v.name)){v.needsInterpolation=false;idle.push(v.name)}
 sort(this.varyings)
 // The frame's own block is one buffer for many programs, in an order three
 // has settled already. Only the block of a single object may be rearranged.
 for(const g of Object.values(this.uniformGroups))if(!g.groupNode.shared)sort(g.uniforms)
 sortBound(this,at)
 this.untidied()
 // What only the vertex half still needs stays there as a plain variable.
 if(idle.length)this.vertexShader=this.vertexShader.replace(/\bvaryings\.(\w+)\b/g,(whole,name)=>idle.includes(name)?name:whole)
 this.fragmentShader=renumber(dropUnread(this.fragmentShader,first,Object.keys(this.uniformGroups)))
}
export function tidyPrograms(backend){
 const make=backend.createNodeBuilder
 if(!make||backend.tidied)return
 backend.tidied=true
 backend.createNodeBuilder=function(...args){
  const b=make.apply(this,args)
  b.untidied=b.buildCode;b.buildCode=buildCode
  return b
 }
}
