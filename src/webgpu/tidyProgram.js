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
function dropUnread(text,first,groups){
 for(const name of groups)text=text.replace(new RegExp('(struct '+name+'Struct \\{\\n)([^}]*?)(\\n\\};)'),(_,a,list,b)=>{
  const lines=list.split(',\n')
  while(lines.length>1&&!first.has(lines.at(-1).trim().split(' ')[0]))lines.pop()
  return a+lines.join(',\n')+b
 })
 return text
}
// A driver finishes a picture half together with the vertex half before it. A
// value written there as a plain number, or handed over twice, is built into it,
// so a hull without any snow would have the whole surface prepared once more.
// Nought that only the card can know keeps the two apart; it costs a shift.
const figure=/^(?:[-+(),.\s\d]|vec[234](?:<f32>)?|f32|\d\.?\d*e[-+]?\d+|\.[xyzwrgba]{1,4}\b)+$/
export function steady(text){
 const given=new Set();let used=false
 text=text.replace(/^(\s*varyings\.(\w+) = )(.+);$/gm,(whole,set,name,value)=>{
  if(name==='builtinClipSpace')return whole
  const plain=figure.test(value)||given.has(value)
  given.add(value)
  if(!plain)return whole
  used=true
  return set+'( '+value+' ) + nought;'
 })
 if(!used)return text
 let index=text.match(/@builtin\( vertex_index \) (\w+)/)?.[1]
 if(!index){index='vertexIndex';text=text.replace(/fn main\(\s*/,'fn main( @builtin( vertex_index ) vertexIndex : u32,\n\t')}
 const at=text.indexOf('{',text.indexOf('-> VaryingsStruct',text.indexOf('fn main(')))+1
 return text.slice(0,at)+'\n\tlet nought = f32( '+index+' >> 31u );\n'+text.slice(at)
}
// The same goes for what the two halves read: one list for everything drawn with
// one program. A surface standing alone leaves room for what a batch of them
// would read. S a buffer, s a sampler, T a texture, I one of whole numbers.
export const spareRoom=(tail,goods)=>tail===''?goods?'ITTT':'SSSS':tail==='sT'?'SSSSS':''
const large=20000
const kindOf=b=>b.isStorageBuffer?'S':b.isSampledTexture?'T':b.isSampler?'s':'U'
function texturesFirst(builder){
 const all=builder.uniforms.vertex,isTexture=u=>/texture/i.test(u.type)
 for(const group of builder.getBindings()){
  if(group.bindings[0].groupNode.shared)continue
  const seen=group.bindings.filter(b=>b.visibility&2),rest=group.bindings.filter(b=>!(b.visibility&2))
  const look=rest.filter(b=>b.isSampler||b.isSampledTexture)
  // Three numbers them as listed. Its block of single values keeps its place.
  if(!look.length||look.length===rest.length||!seen.every((b,i)=>group.bindings[i]===b)||rest.some(b=>kindOf(b)==='U'))continue
  const places=[],mine=[]
  all.forEach((u,i)=>{if(u.groupNode.name===group.name){places.push(i);mine.push(u)}})
  ;[...mine.filter(isTexture),...mine.filter(u=>!isTexture(u))].forEach((u,i)=>{all[places[i]]=u})
  group.bindings=[...seen,...look,...rest.filter(b=>!look.includes(b))]
 }
}
function makeRoom(builder,goods){
 for(const group of builder.getBindings()){
  if(group.bindings[0].groupNode.shared)continue
  const tail=group.bindings.filter(b=>!(b.visibility&2)).map(kindOf).join('')
  group.bindings[0].room=spareRoom(tail,goods)
 }
}
// Something has to lie in the empty places.
function furnish(backend){
 const utils=backend.bindingUtils,{device}=backend
 if(!utils?._createLayoutEntries||!device)return
 const rooms=new WeakMap(),layoutEntries=utils._createLayoutEntries,bindingsLayout=utils.createBindingsLayout
 let blank
 const blanks=()=>{
  if(blank)return blank
  const view=format=>device.createTexture({label:'spare room',size:[1,1],format,usage:4}).createView()
  return blank={S:{buffer:device.createBuffer({label:'spare room',size:256,usage:128})},I:view('r32uint'),T:view('rgba32float')}
 }
 const sampleType=device.features?.has('float32-filterable')?'float':'unfilterable-float'
 const shape={S:{buffer:{type:'read-only-storage'}},I:{texture:{sampleType:'uint'}},T:{texture:{sampleType}}}
 utils._createLayoutEntries=function(group){
  const entries=layoutEntries.call(this,group)
  for(const k of group.bindings[0]?.room||'')entries.push({binding:entries.length,visibility:1,...shape[k]})
  return entries
 }
 utils.createBindingsLayout=function(group){
  const layout=bindingsLayout.call(this,group),room=group.bindings[0]?.room
  if(room){
   const things=rooms.get(layout)||new Map();rooms.set(layout,things)
   ;[...room].forEach((k,i)=>things.set(group.bindings.length+i,blanks()[k]))
  }
  return layout
 }
 const bind=device.createBindGroup.bind(device)
 device.createBindGroup=what=>{
  const room=rooms.get(what.layout)
  // A batch has the same list, with its own things in all the places.
  const more=room?[...room].filter(([i])=>i>=what.entries.length):[]
  return bind(more.length?{...what,entries:[...what.entries,...more.map(([binding,resource])=>({binding,resource}))]}:what)
 }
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
 texturesFirst(this)
 this.untidied()
 // What only the vertex half still needs stays there as a plain variable.
 if(idle.length)this.vertexShader=this.vertexShader.replace(/\bvaryings\.(\w+)\b/g,(whole,name)=>idle.includes(name)?name:whole)
 if(this.fragmentShader.length>large){
  this.vertexShader=steady(this.vertexShader)
  makeRoom(this,/\bgoodsTrait\b/.test(this.vertexShader))
 }
 this.fragmentShader=renumber(dropUnread(this.fragmentShader,first,Object.keys(this.uniformGroups)))
}
export function tidyPrograms(backend){
 const make=backend.createNodeBuilder
 if(!make||backend.tidied)return
 backend.tidied=true
 furnish(backend)
 backend.createNodeBuilder=function(...args){
  const b=make.apply(this,args)
  b.untidied=b.buildCode;b.buildCode=buildCode
  return b
 }
}
