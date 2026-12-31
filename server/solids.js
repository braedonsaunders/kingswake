// The built game carries the shapes of everything solid. A source checkout has
// the drawings instead, and slices each place when somebody comes near it.
import {existsSync,readFileSync} from 'node:fs'
import {loadSolids} from '../shared/solid.js'
import {loadAtlas} from './atlas.js'
const tool=new URL('../tools/solidBake.mjs',import.meta.url),built=process.env.KINGSWAKE_BUILD
const file=built?built+'/solids.bin':existsSync(tool)?null:new URL('../dist/solids.bin',import.meta.url)
if(file&&!process.argv.includes('--dev'))loadSolids(readFileSync(file))
else await (await import(tool.href)).bakeLazily(loadAtlas())
