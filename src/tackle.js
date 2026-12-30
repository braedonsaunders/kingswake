const etch='<path d="M13 61 Q31 53 49 61 T85 61 M20 68 Q32 62 45 68 T73 68" stroke="#91ceca" opacity=".82" fill="none"/>'
const eye='<circle cx="31" cy="30" r="4" fill="#f9e8b8"/><circle cx="31" cy="30" r="2" fill="#161a1d"/>'
const hook='<path d="M69 33 Q87 53 62 50 L57 44 L64 47 M73 43 L81 37" stroke="#ffebb8" fill="none" stroke-linejoin="round"/>'
export const tackle=[
 '<path d="M41 9v32a11 11 0 1 1-22 0l5 4" stroke="#ffdfad" fill="none"/><path d="M25 31 Q13 18 32 18 C66 19 20 44 54 45 S63 28 80 36" stroke="#813428" stroke-width="9" fill="none"/><path d="M25 30 Q13 17 32 17 C66 18 20 43 54 44 S63 27 80 35" stroke="#ffac85" stroke-dasharray="2 1" stroke-width="6.5" fill="none"/>',
 '<path d="M16 32Q32 15 65 30L79 21 76 33 80 41 65 35Q32 49 16 32" fill="#92c2bf" stroke="#eee3c1"/><path d="M17 32Q24 27 65 33Q35 44 17 32" fill="#ecdeb6"/>'+eye+hook,
 '<path d="M19 31 Q25 16 56 19 C88 21 66 49 46 42 Q25 37 19 31" fill="#be622b" stroke="#ffdd88"/><path d="M26 30 Q56 13 67 25 Q60 22 26 30" fill="#ffdf95"/><path d="M45 39 L58 20" stroke-width="9" stroke="#fff0cb"/>'+hook,
 '<path d="M42 29 L78 19 L63 32 L83 42 L51 38 L40 32Z" fill="#669a77" stroke="#94e0ac"/><path d="M38 32l38-10m-34 9 38 9m-42-9 29 2" stroke="#e4f7b7"/><circle cx="33" cy="31" r="12" fill="#9dd87e" stroke="#e9ffc4"/>'+eye+hook
].map(a=>'<svg class="fish-lure" viewBox="0 0 96 79" stroke-width="1.6" aria-hidden="true">'+a+etch+'</svg>')
