// Slices every place into solids.bin as the game is built, from the very
// drawings that are being built. Nobody has to remember to do it.
import {execFileSync} from 'node:child_process'
import {readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
export const solidPlugin=()=>({
 name:'solids',apply:'build',
 generateBundle(){
  const out=join(tmpdir(),'kingswake-solids-'+process.pid+'.bin')
  // Its own process: the drawings are Node modules here, not part of the page.
  execFileSync(process.execPath,[fileURLToPath(new URL('./solids.mjs',import.meta.url)),out],{stdio:'inherit'})
  this.emitFile({type:'asset',fileName:'solids.bin',source:readFileSync(out)})
  rmSync(out)
 }
})
