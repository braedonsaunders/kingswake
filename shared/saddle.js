// The animal and the saddle keep the same id, even back at the livery.
export const saddleHorse=v=>v?.kind==='horse'&&!v.look?.mount
export const bond=v=>Math.min(100,(v.care||0)+Math.floor((v.together||0)/8))
export const earshot=v=>12+bond(v)*.9
export const temper=v=>bond(v)>=65?'Sure of you':bond(v)>=25?'Knows your step':bond(v)?'Learning your voice':'Getting acquainted'
