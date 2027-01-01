// Immediate effects use the object the player receives, eats or improves.
export const productKey=k=>/^runner[123]$/.test(k)?'wood'+k.at(-1):k==='plainHut'?'cloth1':({meal:'chowder',axe:'oak'})[k]||k
export function product(k,name){
 const file=productKey(k)
 return `<div class="wk-result"><img src="/art/gear/${file}.webp" alt="${name}"></div>`
}
