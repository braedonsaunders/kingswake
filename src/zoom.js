// How much larger the page is drawn than it was laid out. See boot.js.
export const frame='kingswake-view'
export const inside=typeof window!=='undefined'&&window.name===frame&&window.parent!==window
export const zoom=()=>inside&&parent.kwZoom||1
