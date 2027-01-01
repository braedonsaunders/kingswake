// Wolseley Bush-Cruiser Lookout & Shelter ("Poste de Guet de Wolseley")
// French River SW backcountry ridge at (-42850, 14700), 1.15 km inside atlas
// bounds (-44000..44000, -16000..16000), 9.9 km clear of French River 13
// reserve, high dry granite plateau (22.0 m):
// Climbable 13.2 m braced-tamarack Ontario Forestry fire-lookout tower with
// walkable 10 m catwalk balcony, glass-walled alidade cupola & live answering
// brass heliograph mirror, enterable low mossy saddle-notched log Cruiser's
// Shelter (overhanging purlin eave, no porch box, no roof-edge sign), elevated
// bear-proof stilt Provision Cache, canvas bush-surveyor's wall tent, cedar
// canoe rack with ribbed painted-canvas bush canoes, stone-ringed burning(blaze)
// campfire, and 3 lake-wide unique voiced Franco-Ontarian residents.

export const LOOKOUT_ID='wolseley-bush-lookout'

const {sin,max,min}=Math

// Deterministic state for the 13.2 m lookout tower's brass heliograph mirror,
// distant Daoust Ridge reply-flash, roof wind-vane pennant, and campfire.
export function wolseleyLookoutState(time=0,flashBoost=0){
 const t=Number.isFinite(time)?time:0
 const f=max(0,min(1,flashBoost||0))
 const mirrorYaw=sin(t*(.48+f*1.4))*1.15
 const mirrorGlint=min(1,.38+(.5+.5*sin(t*(2.1+f*6.2)))*.42+f*.45)
 const vaneYaw=.35+sin(t*.72)*.48+sin(t*1.9)*.12
 const fireGlow=min(1,.62+sin(t*3.1)*.16)
 // Distant Morse reply blink from Daoust Ridge across the eastern forest!
 const morse=f>.05&&f<.88?(sin(t*13.5)>0.15&&sin(t*3.7)>-0.2?1:0):0
 return {mirrorYaw,mirrorGlint,vaneYaw,fireGlow,flashBoost:f,replyBlink:morse}
}

// Hilarious two-way cross-forest heliograph conversation from the 10 m catwalk
// with Octave on Daoust Ridge (7.1 km east) and a Lake Nipissing steamer captain!
export function wolseleyHeliographReply(count=1,ctx={}){
 const n=max(1,Math.floor(count||1))
 if(ctx.isRain){
  return {
   n,
   rewardGold:0,
   sound:'wood',
   flag:'wolseley-flashed-heliograph',
   line:'Tu cliques le volet de laiton sur la galerie, mais sous la pluie le soleil est en congé! D’en bas Elzéar crie en riant: “Attends une éclaircie là-haut, mon ami, ou fais clignoter mon fanal à pétrole pour agacer Octave!”'
  }
 }
 if(ctx.isEvening){
  return {
   n,
   rewardGold:0,
   sound:'bell',
   flag:'wolseley-flashed-heliograph',
   line:'Dans la brunante, tu fais clignoter la lampe ambre de la coupole par-dessus la mer de pins vers la crête Daoust. Deux secondes plus tard, une petite étoile jaune te répond à sept kilomètres! Octave clignote en Morse: “ÉTEINS TA LANTERNE, ELZÉAR, TU ATTIRES TOUS LES MOUSTIQUES DU COMTÉ!”'
  }
 }
 const replies=[
  {
   rewardGold:0,
   line:'Tu vises la crête Daoust dans l’anneau de laiton et tu envoies trois éclats de soleil par-dessus les pins. Deux secondes plus tard, un point d’or vif clignote en retour à l’horizon! Octave te répond en Morse: “PAS DE FEU ICI, JUSTE MON RAGOÛT QUI BRÛLE, ARRÊTE DE M’ÉBLOUIR PENDANT QUE JE TOUILLE!”'
  },
  {
   rewardGold:0,
   line:'Tu renvoies un long éclair effronté vers l’est! De l’autre côté de la forêt, la crête Daoust répond aussitôt à coups rapides: point-point-point-trait! Octave clignote: “C’EST ENCORE TOI, ELZÉAR? JE TE JURE QUE CE N’EST PAS UN FEU DE BROUSSE, C’EST MA CHEMISE ROUGE QUI SÈCHE SUR LA CORDE!”'
  },
  {
   rewardGold:ctx.alreadyWonBet?0:2,
   flagExtra:'wolseley-octave-bet',
   line:ctx.alreadyWonBet
    ?'Un deuxième miroir se met à clignoter depuis le chenal du sud! C’est encore le capitaine du vapeur sur la baie qui s’en mêle: “SI VOUS FAITES UN CONCOURS DE MIROIR LÀ-HAUT, DITES AU CUISINIER QUE LE CAFÉ EST PRÊT!”'
    :'Un deuxième point lumineux répond depuis le chenal de la baie, puis Octave clignote six petits points vexés! Elzéar rit du pied de l’escalier et te lance deux couronnes d’argent dans sa casquette: “Bravo, mon ami! Octave avait parié deux couronnes que personne ne grimperait cette tour avant juillet. Tu viens de gagner son pari!”'
  },
  {
   rewardGold:0,
   line:'Tu envoies un dernier clin d’œil de soleil par-dessus les cimes! Là-bas sur la crête Daoust, le miroir clignote deux fois puis s’éteint net. Octave ferme son volet avec un dernier message: “BONSOIR LES MALINS! SI VOUS AVEZ DU TEMPS À PERDRE LÀ-HAUT, RAPPORTEZ-MOI MON CHAPEAU QUE LE VENT A VOLÉ MARDI!”'
  }
 ]
 const pick=replies[(n-1)%replies.length]
 return {
  n,
  rewardGold:pick.rewardGold||0,
  sound:'bell',
  flag:pick.flagExtra||'wolseley-flashed-heliograph',
  line:pick.line
 }
}

