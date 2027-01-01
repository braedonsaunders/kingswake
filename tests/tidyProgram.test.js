import test from 'node:test'
import assert from 'node:assert/strict'
import {renumber} from '../src/webgpu/tidyProgram.js'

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
