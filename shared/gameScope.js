// A browser has one game. The server supplies the context of the current
// game, including for path searches that continue on a later turn.
export let gameScope=()=>undefined
export function scopeFrom(read){gameScope=read}
