// The lake without the raw laser returns: what the ground, the invented rock
// and the sown woods look like wherever no crag or wood sheet is at hand.
process.env.KW_BARE='1'
const {loadAtlas:load}=await import('../server/atlas.js?bare'),chart=load()
delete process.env.KW_BARE
export const loadAtlas=()=>chart
