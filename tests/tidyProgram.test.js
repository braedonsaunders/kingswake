import test from 'node:test'
import assert from 'node:assert/strict'
import {renumber,steady,spareRoom} from '../src/webgpu/tidyProgram.js'

const program=(a,b,c)=>`
struct NodeVaryings { @location( 0 ) nodeVarying${a} : vec3<f32> }
fn nearest( p : vec3<f32> ) -> f32 {
\tvar nodeVar${b} : f32;
\tnodeVar${b} = p.x;
\treturn nodeVar${b};
}
fn main() -> vec4<f32> {
\tvar nodeVar${b} : vec3<f32>;
\tvar nodeVar${c} : f32;
\tnodeVar${b} = nodeVarying${a} * object.nodeUniform${c};
\tnodeVar${c} = nearest( nodeVar${b} ) + 7.25;
\treturn vec4<f32>( nodeVar${b}, nodeVar${c} );
}`
test('The same surface met in another order comes out as the same text',()=>{
 assert.notEqual(program(4,12,31),program(9,2,57))
 assert.equal(renumber(program(4,12,31)),renumber(program(9,2,57)))
})
test('Renumbering touches names only, and keeps different names different',()=>{
 const before=program(4,12,31),after=renumber(before)
 const bare=t=>t.replace(/\b(?:node(?:Var|Varying|Uniform)|own)\d+\b/g,'#')
 assert.equal(bare(after),bare(before))
 const main=t=>t.slice(t.indexOf('fn main'))
 assert.equal(new Set(main(after).match(/\b(?:nodeVar|own)\d+\b/g)).size,2)
 assert.match(after,/ 7\.25;/)
})
test('A different surface stays a different text',()=>{
 assert.notEqual(renumber(program(4,12,31)),renumber(program(4,12,31).replace('7.25','7.5')))
})
const vertex=(set,args='@location( 0 ) position : vec3<f32>')=>`fn twice( x : f32 ) -> f32 { return x * 2.0; }
@vertex
fn main( ${args} ) -> VaryingsStruct {
${set.map(l=>'\t'+l).join('\n')}
\tvaryings.builtinClipSpace = vec4<f32>( 0.0, 0.0, 0.0, 1.0 );
\treturn varyings;
}`
test('A number or a repeat handed to the picture half is no longer fixed, anything else is left alone',()=>{
 const t=steady(vertex(['varyings.a = vec2<f32>( 0.0, 0.0 );','varyings.b = vec4<f32>( color, 1.0 );','varyings.c = vec4<f32>( color, 1.0 );','varyings.d = vec4<f32>( 0.0, 0.0, 0.0, 0.0 ).xy;']))
 assert.match(t,/a = \( vec2<f32>\( 0\.0, 0\.0 \) \) \+ nought;/)
 assert.match(t,/b = vec4<f32>\( color, 1\.0 \);/)
 assert.match(t,/c = \( vec4<f32>\( color, 1\.0 \) \) \+ nought;/)
 assert.match(t,/d = .*\+ nought;/)
 assert.match(t,/builtinClipSpace = vec4<f32>\( 0\.0, 0\.0, 0\.0, 1\.0 \);/)
 assert.match(t,/fn main\( @builtin\( vertex_index \) vertexIndex : u32,/)
 assert.equal(t.match(/let nought = f32\( vertexIndex >> 31u \);/g).length,1)
 assert.ok(t.indexOf('let nought')>t.indexOf('@vertex'))
 const named=steady(vertex(['varyings.a = 1.0;'],'@builtin( vertex_index ) which : u32'))
 assert.match(named,/f32\( which >> 31u \)/);assert.equal(named.match(/vertex_index/g).length,1)
 const plain=vertex(['varyings.b = vec4<f32>( color, 1.0 );']);assert.equal(steady(plain),plain)
})
test('A surface alone reads the same list as a batch of them',()=>{
 assert.equal(spareRoom('',false),'SSSS');assert.equal(spareRoom('SSSS',false),'')
 assert.equal(spareRoom('',true),'ITTT');assert.equal('sT'+spareRoom('sT',false),'sTSSSSS')
})
