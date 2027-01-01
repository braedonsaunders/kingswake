// Immediate effects use the object the player receives, eats or improves.
export const productKey=k=>({meal:'chowder',axe:'oak'})[k]||k
export function product(k,name){
 const file=productKey(k)
 return `<div class="wk-result"><img src="/art/gear/${file}.webp" alt="${name}"></div>`
}
