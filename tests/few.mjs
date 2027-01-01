import {settleSites} from '../shared/settle/index.js'
// The story brings its villages chapter by chapter. What needs several of them
// to look at waits until they stand, and says so.
const villages=settleSites.filter(s=>s.settle.size==='village'&&!s.settle.floating).length,floating=settleSites.filter(s=>s.settle.floating).length
export const few=n=>villages<n&&villages+' of '+n+' villages stand'
export const fewAfloat=n=>floating<n&&floating+' of '+n+' floating places lie at anchor'
