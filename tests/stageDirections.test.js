import test from 'node:test'
import assert from 'node:assert/strict'
import {acting,direct,act,rest} from '../src/stageDirections.js'
test('what a speaker does comes from the words outside the quotation marks, when they get to it',()=>{
 direct('“Sit anywhere. Not there.” Harl Tully points with a spoon at a chair that looks like all the others. “That one is his.”',10)
 assert.equal(acting.kind,'aim');act(10.5);assert.equal(acting.k,0)
 act(13.5);assert.ok(acting.k>.95);act(20);assert.equal(acting.kind,'');assert.ok(acting.k<.01)
 direct('“He points and she shrugs.” Nobody moves.',0);assert.equal(acting.kind,'')
 direct('“Nine.” Harl Tully looks up at the sign for some time.',0);assert.equal(acting.kind,'up')
 rest();act(3);assert.equal(acting.k,0)
})
