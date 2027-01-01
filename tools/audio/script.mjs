import {pendingReplies} from './neighbours.mjs'
// Every written line that is spoken: who says it, where it is kept. Reads the game's own text.
//   node tools/audio/script.mjs            totals per person
//   node tools/audio/script.mjs --json     the whole script, for voices.py
import {bowmen} from '../../shared/campCasts.js'
import {cast as residents} from '../../shared/cast.js'
import {tales,story as memory,signals} from '../../shared/officers.js'
import {officerVoice,shipReplies} from '../../shared/officerTalk.js'
import {townJobs} from '../../shared/townJobs.js'
import {crewShouts} from './crew.mjs'
import {stolen} from '../../shared/magpies.js'
import {racers,rematch,tips} from '../../shared/youngsters.js'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {sites} from '../../shared/sites.js'
import {rivals} from '../../shared/rivals.js'
import {keepers,dry,barTalk,cardTalk,hisChair} from '../../shared/keepers.js'
import {homes,places} from '../../shared/doors.js'
import {squares} from '../../shared/squares.js'
import {remarks,route} from '../../shared/flight.js'
import * as fan from '../../shared/admirer.js'
import {calls} from '../../shared/archery.js'
import * as cut from '../../shared/cutpurse.js'
import {watches} from '../../shared/justice.js'
import {plain,lineKey,story,watchVoice,watchLines,watchPorts} from '../../src/soundbank.js'
import {barks} from './barks.mjs'
import {seaScript} from '../../shared/seaTalk.js'
import {boatCalls} from '../../shared/afloat.js'
import {ports} from '../../shared/harbors.js'
import {cries} from '../../shared/ferries.js'
import {exchanges,parts as sides} from '../../shared/gossip.js'
import {awake} from '../../shared/echoes.js'
import {holdScript,calls as holdCalls} from '../../shared/holdTalk.js'
import {people} from './people.mjs'
import {pending as watch} from './watch.mjs'
import {peopleScript} from '../../shared/peopleTalk.js'
import {greetings} from '../../shared/strangers.js'
import {campShouts,freed} from './outlaws.mjs'
import {camps} from '../../shared/marches.js'
import {coves} from '../../shared/anchorages.js'

export const cast=JSON.parse(readFileSync(new URL('./cast.json',import.meta.url)))
const n='narrator'
// Everybody French who is not cast by the rules in neighbours.mjs, and whose voice they have.
// The four children keep a child's voice.
const accent='thick Québécois accent'
// Wording that has changed since the last recording session.
const pending={
 'near.settle.reef-salvagers.benji':'pass',
 'near.settle.booth-cutters-camp.pat':'pass',
 'near.settle.booth-cutters-camp.emery':'pass',
 'near.settle.chain-strider.stint':'again',
 'near.settle.chain-strider.beatrice':'again',
 'near.settle.chain-strider.maudie':'again',
 'near.settle.daoust-ridge-waystation.duncan':'pass hello again',
 'near.settle.windmill-carousel.minnie':'hello',
 'near.settle.escarpment-signal-tower.evariste':'hello',
 'near.settle.highway-69-toll-arch.ovide':'again hello',
 'near.settle.wasi-crossing.marcel':'hello pass',
 'near.settle.wasi-shingle-mill.myrtle':'again',
 'near.settle.verner-siding.roland':'again hello',
 'near.settle.the-doors.mabel':'again',
 'near.settle.grand-nipissing.bramble':'hello',
 'near.settle.pike-museum.gordon':'again hello pass',
 'near.settle.full-size-map.calkins':'again',
 'near.settle.july-ice.mellish':'again',
 'near.settle.mary-bright.ira':'hello pass',
 'near.settle.the-waiting-room.gladys':'hello pass again',
 'near.settle.boom-narrows.angus':'pass again',
 'near.settle.boom-narrows.baptiste':'again',
 'near.settle.granite-bench.aristide':'again',
 'near.settle.granite-bench.eino':'again',
 'near.settle.chanter-reach.ovide':'pass',
 'near.settle.riviere-aux-joncs.evariste':'pass',
 'near.settle.riviere-aux-joncs.philomene':'pass',
 'near.settle.boompoint.arthur':'hello',
 'near.settle.boompoint.danny':'pass',
 'near.settle.boompoint.hector':'hello',
 'near.settle.pikes-narrows.ewan':'hello',
 'near.settle.cinder-switch.hugh':'hello again pass',
 'near.settle.cinder-switch.mireille':'hello again pass',
 'near.settle.cinder-switch.enrico':'hello',
 'near.settle.cinder-switch.onni':'again',
 'near.settle.cinder-switch.gideon':'hello pass again',
 'near.settle.cinder-switch.walter':'pass',
 'near.settle.cinder-switch.paolo':'hello again',
 'near.settle.cinder-switch.tommy':'again pass',
 'near.settle.harrow-cove.agnes':'hello again',
 'near.settle.harrow-cove.eliza':'again pass',
 'near.settle.harrow-cove.barney':'hello',
 'near.settle.harrow-cove.davy':'again',
 'near.settle.pinebar-point.finn':'hello',
 'near.settle.pinebar-point.harold':'pass hello',
 'near.settle.pinebar-point.bess':'again pass',
 'near.settle.cedar-slip.brennan':'hello pass',
 'near.settle.cedar-slip.mikko':'hello',
 'near.settle.claybank.flora':'hello',
 'near.settle.boomhead.fergus':'hello again',
 'near.settle.boomhead.henri':'again',
 'near.settle.portage-landing.remi':'pass',
 'near.settle.portage-landing.beatrice':'pass',
 'near.settle.portage-landing.toby':'pass',
 'near.settle.sunshade-cove.harriet':'hello',
 'near.settle.sunshade-cove.odette':'again pass',
 'near.settle.sunshade-cove.silas':'pass again hello',
 'near.settle.clover-hollow.hamish':'again hello pass',
 'near.settle.clover-hollow.brendan':'hello',
 'near.settle.la-vase-divide.fabien':'hello',
 'near.settle.vermilion-sawmill.walter':'hello',
 'near.settle.bouchard-homestead.celine':'hello',
 'near.settle.bouchard-homestead.luc':'pass hello again',
 'near.settle.amateewakea-depot.louis-v':'again',
 'near.settle.copper-narrows.trevor':'hello',
 'near.settle.verret-mill.bertie':'pass',
 'near.settle.goose-channel-ferry.mathilde':'pass again hello',
 'near.settle.goose-channel-ferry.morris':'hello pass',
 'near.settle.beaudoin-homestead.tigus':'pass again',
 'near.settle.sainte-cecile-church.stan':'again',
 'near.settle.gander-station.angus':'again',
 'near.settle.bark-yard.jules':'pass again',
 'near.settle.bark-yard.paddy':'pass',
 'near.settle.pike-rapids-mill.remy':'hello again',
 'near.settle.pike-rapids-mill.kalle':'pass',
 'near.settle.strait-ferry.nora':'again',
 'near.settle.strait-ferry.owen':'again',
 'near.settle.strait-ferry.celine':'hello',
 'near.settle.concession-six-camp.martha-k':'pass',
 'near.settle.section-fourteen.marco':'pass hello again',
 'near.settle.section-fourteen.declan':'pass',
 'near.settle.section-fourteen.sam':'again hello',
 'near.settle.sooty-point.soren':'pass',
 'near.settle.goose-island-landing.duncan':'hello pass',
 'near.settle.goose-island-landing.maggie':'pass',
 'near.settle.goose-island-landing.sven':'again pass',
 'near.settle.goose-island-landing.colin':'hello',
 'near.settle.mcivor-homestead.donald':'again',
 'near.settle.all-saints-bush.caleb':'pass',
 'near.settle.callander-west-wharf.garrett':'pass again',
 'near.settle.manitou-lime.paolo':'pass',
 'near.settle.larocque-homestead.remy':'hello pass',
 'near.settle.st-jude-big-church.eulalie':'hello pass',
 'near.settle.st-jude-big-church.mrs-morrison':'pass',
 'near.settle.callander-ice-wharf.tomas':'hello again',
 'near.settle.callander-ice-wharf.old-jack':'hello pass',
 'near.settle.standing-argument.phineas':'hello',
 'near.settle.six-oclock-cow.ruthie':'hello',
 'near.settle.monarch-drydock.benoit':'pass',
 'near.settle.monarch-drydock.alistair':'again hello pass',
 'near.settle.wanigan-village.odilon':'pass',
 'near.settle.survey-barge.arthur':'pass',
 'near.settle.floating-pavilion.celeste':'hello',
 'near.settle.chain-strider.phineas':'pass hello',
 'near.settle.chainmen-flycamp.percy':'pass again',
 'near.settle.stump-road-loggers.big-dan':'again',
 'near.settle.stump-road-loggers.pat':'again',
 'near.settle.beaver-meadow-bees.gord':'again',
 'near.settle.tin-peddler-turnout.solomon':'again',
 'near.settle.red-creek-trappers.raoul':'hello',
 'near.settle.nickel-prospectors.rufus':'hello',
 'near.settle.level-surveyors.percival':'again',
 'near.settle.railway-navvies.lorenzo':'pass hello again',
 'near.settle.railway-navvies.dario':'pass',
 'near.settle.upturned-skiff.josaphat':'pass hello',
 'near.settle.deschamps-wagon.ovila':'hello pass',
 'near.settle.deschamps-wagon.berthe':'again',
 'near.settle.cedar-hider.edgar':'hello pass',
 'near.settle.cattail-hunters.moise':'again',
 'near.settle.cattail-hunters.reginald':'pass',
 'near.settle.tamarack-still.dougal':'pass',
 'near.settle.reef-salvagers.redge':'pass',
 'near.settle.iron-flank-dig.ilmari':'pass again',
 'near.settle.cache-navvies.cornelius':'pass',
 'near.settle.stump-movers.thomas':'pass',
 'near.settle.stump-movers.ben':'pass',
 'near.settle.blind-line-rodmen.nigel':'hello pass',
 'near.settle.ties-and-tallow.vaino':'pass',
 'near.settle.ties-and-tallow.sanna':'again hello',
 'near.settle.tinker-wagon.milo':'pass',
 'near.settle.herb-root-camp.yves':'again hello',
 'near.settle.navvies-grade-camp.marco':'again hello',
 'near.settle.family-moving-west.arthur':'again',
 'near.settle.sugar-camp-ridge.odette':'again',
 'near.settle.tug-wooders-cove.duncan':'pass again',
 'near.settle.tug-wooders-cove.henri':'pass',
 'near.settle.tug-wooders-cove.owen':'pass',
 'near.settle.drovers-rest-camp.roderick':'pass',
 'near.settle.drovers-rest-camp.gideon':'again',
 'near.settle.drovers-rest-camp.callum':'again hello',
 'near.settle.callander-painters.claude':'pass',
 'near.settle.italian-navvy-camp.marco':'again hello pass',
 'near.settle.italian-navvy-camp.carlo':'pass hello',
 'near.settle.moving-family-camp.caleb':'hello pass',
 'near.settle.moving-family-camp.maggie':'pass',
 'near.settle.moving-family-camp.benny':'hello pass',
 'near.settle.trout-lake-netters.oskar':'pass',
 'near.settle.south-shore-berry-pickers.denise':'pass',
 'near.settle.stilts-portage.odette':'hello',
 'near.settle.finnish-choir-stage.vaino':'hello',
 'near.settle.stop-easel-rocks.blenkhorn':'hello again',
 'near.settle.callander-driftwood-piano.macwhirter':'hello',
 'near.settle.ties-and-tallow.armo':'pass',
 'near.settle.house-barge.elodie':'hello pass',
 'near.settle.house-barge.barnaby':'pass again hello',
 'near.settle.cache-navvies.luigi':'again pass',
 'near.settle.st-charles-creamery.germaine':'hello pass again',
 'near.settle.st-charles-creamery.celeste':'hello pass',
 'near.settle.lavigne-lime-works.gervais':'pass',
 'near.settle.lavigne-lime-works.celina':'pass',
 'near.settle.lavigne-lime-works.nazaire':'hello pass',
 'near.settle.casimir-saw-camp.hector':'pass',
 'near.settle.casimir-saw-camp.odette':'pass',
 'near.settle.wolseley-bush-lookout.elzear':'hello pass again',
 'near.settle.wolseley-bush-lookout.solange':'hello',
 'near.settle.noelville-fairground.emile':'hello again',
 'near.settle.noelville-fairground.solange':'pass',
 'near.settle.noelville-fairground.clairette':'pass',
 'near.settle.daoust-ridge-waystation.aurore':'pass',
 'near.settle.daoust-ridge-waystation.alcide':'pass',
 'near.settle.daoust-ridge-waystation.nadine':'hello pass',
 'near.settle.daoust-ridge-waystation.edouard':'hello',
 'near.settle.daoust-ridge-waystation.therese':'hello',
 'near.settle.pine-ballroom.malcolm':'pass',
 'near.settle.mile-zero-quarry.gedeon':'pass',
 'near.settle.wasi-crossing.eileen':'pass again',
 'near.settle.wasi-crossing.orville':'pass',
 'near.settle.wasi-crossing.gideon':'pass',
 'near.settle.verner-siding.armand':'again',
 'near.settle.verner-siding.louise':'hello pass',
 'near.settle.verner-siding.henriette':'hello pass',
 'near.settle.verner-siding.oscar':'hello',
 'near.settle.verner-siding.marcelin':'pass',
 'near.settle.verner-siding.pascal':'hello',
 'near.settle.verner-siding.amelie':'again',
 'near.settle.verner-siding.celestin':'pass',
 'near.settle.verner-siding.florent':'again',
 'near.settle.veuve-flagmans-trestle.zotique':'hello pass again',
 'near.settle.the-pickerel.arthur':'hello',
 'near.settle.the-hermits.remi':'hello pass',
 'near.settle.after-you.eugene':'pass',
 'near.settle.inland-light.martin':'hello',
 'near.settle.mary-bright.owen':'hello',
 'near.settle.the-scarecrow-conference.theodore':'pass again',
 'near.settle.boom-narrows.brigid':'hello',
 'near.settle.chanter-reach.henri-d':'hello',
 'near.settle.chanter-reach.marcel':'hello',
 'near.settle.chanter-reach.sam':'hello pass again',
 'near.settle.riviere-aux-joncs.solange':'hello',
 'near.settle.riviere-aux-joncs.onesime':'hello',
 'near.settle.boompoint.bridget':'pass',
 'near.settle.boompoint.armand':'pass',
 'near.settle.boompoint.pekka':'hello',
 'near.settle.pikes-narrows.leopold':'hello',
 'near.settle.pikes-narrows.oskar':'hello',
 'near.settle.pikes-narrows.remus':'pass',
 'near.settle.pikes-narrows.gaspard':'hello',
 'near.settle.cinder-switch.alcide':'hello again',
 'near.settle.harrow-cove.toivo':'pass',
 'near.settle.pinebar-point.gaspard':'again',
 'near.settle.pinebar-point.uncle-ren':'hello',
 'near.settle.cedar-slip.mairi':'pass',
 'near.settle.cedar-slip.willy':'pass',
 'near.settle.cedar-slip.bess':'again',
 'near.settle.claybank.emile':'pass',
 'near.settle.claybank.drover':'pass again',
 'near.settle.claybank.marta':'pass',
 'near.settle.boomhead.harold':'pass',
 'near.settle.boomhead.redpete':'hello',
 'near.settle.boomhead.brigid':'hello',
 'near.settle.boomhead.silas':'pass',
 'near.settle.portage-landing.baptiste':'pass',
 'near.settle.portage-landing.marianne':'pass',
 'near.settle.portage-landing.henri':'hello',
 'near.settle.portage-landing.lucette':'hello',
 'near.settle.portage-landing.telesphore':'hello',
 'near.settle.sunshade-cove.celeste':'pass',
 'near.settle.sunshade-cove.lorenzo':'pass',
 'near.settle.sunshade-cove.paolo':'pass again',
 'near.settle.sunshade-cove.reginald':'again',
 'near.settle.sunshade-cove.eleanor':'pass',
 'near.settle.sunshade-cove.bridie':'pass',
 'near.settle.clover-hollow.mikko':'pass',
 'near.settle.clover-hollow.malcolm':'pass',
 'near.settle.clover-hollow.nelly':'pass',
 'near.settle.la-vase-divide.placide':'pass again',
 'near.settle.la-vase-divide.solange':'hello',
 'near.settle.la-vase-divide.romuald':'pass',
 'near.settle.la-vase-divide.yvette':'again',
 'near.settle.la-vase-divide.toussaint':'pass',
 'near.settle.kestrel-ferry.hector':'hello',
 'near.settle.kestrel-ferry.odette':'hello',
 'near.settle.bouchard-homestead.claire':'pass',
 'near.settle.baseline-survey-depot.nellie':'pass',
 'near.settle.amateewakea-depot.gerard':'pass',
 'near.settle.copper-narrows.pekka':'pass',
 'near.settle.copper-narrows.nigel':'hello',
 'near.settle.verret-mill.odette':'pass again',
 'near.settle.goose-channel-ferry.phil':'hello pass',
 'near.settle.beaudoin-homestead.laurette':'pass',
 'near.settle.beaudoin-homestead.emilie':'pass',
 'near.settle.dominion-survey.harriet':'pass',
 'near.settle.dominion-survey.matteo':'pass',
 'near.settle.sainte-cecile-church.cyrille':'hello',
 'near.settle.sainte-cecile-church.napoleon':'hello',
 'near.settle.gander-station.lea':'hello again',
 'near.settle.concession-six-camp.arthur':'pass',
 'near.settle.st-jude-clearing.pastor':'pass',
 'near.settle.st-jude-clearing.sexton':'pass',
 'near.settle.st-jude-clearing.silvio':'hello pass',
 'near.settle.section-fourteen.matteo':'hello again',
 'near.settle.mcivor-homestead.morag':'pass',
 'near.settle.mcivor-homestead.isobel':'pass',
 'near.settle.mcivor-homestead.fiona':'pass',
 'near.settle.chain-camp.bobby':'pass',
 'near.settle.all-saints-bush.barnaby':'hello',
 'near.settle.callander-west-wharf.teddy':'hello',
 'near.settle.manitou-lime.angus':'hello',
 'near.settle.listing-range-light.morag':'pass',
 'near.settle.south-bay-ferry.marcel':'hello pass',
 'near.settle.south-bay-ferry.leo':'pass',
 'near.settle.south-bay-ferry.walt':'pass',
 'near.settle.larocque-homestead.andre':'hello',
 'near.settle.larocque-homestead.adele':'hello',
 'near.settle.temiskaming-survey.alistair':'pass',
 'near.settle.temiskaming-survey.hector':'hello',
 'near.settle.temiskaming-survey.gus':'hello',
 'near.settle.st-jude-big-church.pere-lajeunesse':'pass',
 'near.settle.hatch-and-dispatch.walter':'again',
 'near.settle.trestle-handcar.gord':'hello',
 'near.settle.ice-hut-hamlet.clovis':'pass',
 'near.settle.glass-well-scow.bea':'hello pass again',
 'near.settle.glass-well-scow.toby':'pass',
 'near.settle.house-barge.hector':'pass',
 'near.settle.house-barge.archie':'hello',
 'near.settle.ochre-ledge-painters.arthur-v':'pass',
 'near.settle.ochre-ledge-painters.felix':'hello',
 'near.settle.stump-road-loggers.eugene':'again',
 'near.settle.stump-road-loggers.sammy':'hello',
 'near.settle.ballast-navvies.pietro':'hello pass',
 'near.settle.ballast-navvies.enzo':'hello',
 'near.settle.ballast-navvies.jussi':'hello again',
 'near.settle.pickerel-shoal-camp.boyd':'again',
 'near.settle.wagon-family-camp.thomas':'pass',
 'near.settle.wagon-family-camp.clara':'hello',
 'near.settle.wagon-family-camp.toby':'again',
 'near.settle.hollow-rock-fugitive.benoit':'pass',
 'near.settle.portage-guide-camp.alcide':'pass',
 'near.settle.portage-guide-camp.gaston':'pass',
 'near.settle.hemlock-peelers.irving':'pass',
 'near.settle.beaver-meadow-bees.ezra':'pass',
 'near.settle.tin-peddler-turnout.davey':'again',
 'near.settle.red-creek-trappers.fergus':'pass',
 'near.settle.level-surveyors.denis':'pass',
 'near.settle.birch-painters.evelyn':'pass',
 'near.settle.pine-shanty.alphonse':'pass',
 'near.settle.pine-shanty.mikko':'pass',
 'near.settle.pine-shanty.pat':'hello',
 'near.settle.railway-navvies.marco':'hello',
 'near.settle.upturned-skiff.billy':'again',
 'near.settle.reef-salvagers.ole':'pass',
 'near.settle.herbarium-camp.edouard':'pass',
 'near.settle.iron-flank-dig.tamsin':'pass',
 'near.settle.cache-navvies.pietro':'hello',
 'near.settle.overturned-york.julian':'again',
 'near.settle.redpine-loggers.colin':'again',
 'near.settle.drift-skiff-camp.dan':'again',
 'near.settle.blind-line-rodmen.olivier':'hello',
 'near.settle.blueberry-pickers.simone':'pass',
 'near.settle.blueberry-pickers.claire':'again',
 'near.settle.trapper-beaver-creek.remy':'hello',
 'near.settle.surveyors-south-line.paddy':'hello',
 'near.settle.loggers-birch-hollow.eero':'pass',
 'near.settle.navvies-grade-camp.cormac':'hello',
 'near.settle.fishermen-shoal-point.gordon':'again',
 'near.settle.moonshine-hollow.maggie':'pass',
 'near.settle.drovers-rest-camp.martha':'hello',
 'near.settle.hematite-prospectors.barney':'pass again',
 'near.settle.hematite-prospectors.hugh':'again',
 'near.settle.booth-cutters-camp.boy-joe':'pass',
 'near.settle.italian-navvy-camp.giovanni':'pass',
 'near.settle.italian-navvy-camp.dante':'hello',
 'near.settle.italian-navvy-camp.pietro':'pass',
 'near.settle.rankin-fish-camp.mika':'again',
 'near.settle.lavase-portage-camp.jerome':'pass',
 'near.settle.lavase-portage-camp.beatrix':'pass',
 'near.settle.south-shore-berry-pickers.yvonne':'pass again',
 'near.settle.south-shore-berry-pickers.theo':'again',
 'near.settle.nipissing-photographers.willem':'hello pass',
 'near.settle.nipissing-photographers.alfie':'hello pass again',
 'near.settle.listening-poles.gowdy':'pass',
 'near.settle.quitting-time-rock.gilles':'hello',
 'near.settle.stop-wash-boiler.nora':'hello',
 'near.settle.compass-boulder.jasper':'pass',
 'near.settle.plough-in-a-birch.hector':'again',
 'near.settle.stop-granite-lookout.lorenzo':'pass',
 'near.settle.stop-granite-lookout.cyril':'pass',
 'near.settle.the-lost-mile.yvette':'hello',
 'near.settle.stop-bee-bench.eileen':'hello',
 'near.settle.stop-fish-weigh-beam.gendron':'hello',
 'near.settle.lost-milestone.verrall':'hello',
 'near.settle.portage-constable.vernon':'hello pass',
 'near.settle.ice-out-post.simeon':'hello',
 'place.grand.doctor':'fine now cursed',
 'rumour':'grand brigade lavase',
 'place.brigade.guide':'sung route bag',
 'place.lavase.captain':'read',
}
for(const [speaker,entries] of Object.entries(pendingReplies())){
 pending[speaker]=[pending[speaker],entries].filter(Boolean).join(' ')
}
export const unspoken={test(id){
 const at=id.lastIndexOf('.')
 return !!pending[id.slice(0,at)]?.split(' ').includes(id.slice(at+1))
}}
export const french={
 'Philomène':'qc-maude','Zotique':'qc-felix','Télesphore Cobb':'qc-don','Gaspard Roy':'qc-pierre','Odile':'qc-julie','Marguerite':'qc-kasandra','Baptiste':'qc-darren',
 'Luc March':'qc-louis','Adèle Park':'qc-kasandra','Emile Long':'qc-old',
 'Pascal Couture':'','Amélie Couture':'','Aimé Deschamps':'','Léo Tremblay':''
}
// Who says the quoted parts of a page when it is not the person standing there.
// A name alone reads the whole page. In a list, + joins a part to the one before.
// At the wonders a page is told by the narrator, except for what is said aloud.
const speakers={
 'camp.host':'Odile','camp.shipwright':'Ansel','camp.cook':'Fenwick','camp.guide':'Wenna','music.leader':'Perrin Lark','music.brewer':'Maud','music.dancer':'dancer',
 'haven.warden':'warden','haven.steward':'Ysolde','haven.archive':'Bede','haven.gardener':'Cass','gullrock.keeper':'Tobit','duchesnay.painter':'Juniper','wasi.keeper':'Petra',
 'lavase.sentry':'sentry','lavase.captain':'Captain Amery','lavase.cards':'private','sturgeon.rollo':'Rollo','mine.nettie':'Nettie','brigade.guide':'Marguerite','brigade.stew':'folk-3',
 'fleche.dibble':'Dibble','fleche.osgood':'Osgood','fleche.pim':'Pim','fleche.peverell':'Peverell',
 'westair.pilot':'Hobb','roundair.pilot':'Lucien','eastair.pilot':'Ozias',
 'privy1.door':'stuck','privy3.door':n,'post1.box':n,'post2.box':n,'post3.box':n,'tent1.boots':'sleeper','tent2.boots':'late','boots1.boots':n,
 'grand.doctor':'Dr. Larch','grand.boatman':'Zeb'
}
const spoken=t=>t.replace(/<\/?[bi]>/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').replace(/ ([.,!?;:])/g,'$1').trim()
// Nobody has to be told who is speaking when they can hear them.
 .replace(/” says [A-Z][\p{L}’]*( [A-Z][\p{L}’]*)*\.( |$)/gu,'” ').replace(/” says [A-Z][\p{L}’]*( [A-Z][\p{L}’]*)*, “/gu,' ').replace(/[,.]?” “/g,m=>m[0]===','||m[0]==='.'?'. ':' ').trim()
export function parts(text,who){
 if(typeof who==='string')return [[who,plain(text)]]
 const bits=text.match(/“[^”]*”|[^“]+/g).map(s=>s.trim()).filter(s=>/[\p{L}\d]/u.test(s)||s.length>1||/[.,]/.test(s))
 const out=[]
 bits.forEach((bit,i)=>{
  const quoted=bit.startsWith('“'),name=Array.isArray(who)?who[i]:quoted?who.quote:n
  if(name==='+'||!/\p{L}/u.test(bit))out.at(-1)[1]+=(/^[.,]/.test(bit)?'':' ')+bit
  else out.push([name,quoted?bit.slice(1,-1):bit])
 })
 return out
}
// A stage direction for a few lines whose tone is not on the page.
const tone={
'street.supper':'[calling across the street, warm] '
}
export function script(){
 const list=[],seen=new Set()
 function add(id,text,who,voice='',aloud=text,how='',shared=''){
  const key=lineKey(text,voice)
  if(seen.has(key))throw Error('Said twice: '+id)
  seen.add(key)
  const clips=parts(aloud,who).map(([name,line],i,all)=>{
   if(!cast[name])throw Error('No voice for '+name+' in '+id)
   return {file:shared||id.replaceAll('.','/')+(all.length>1?'-'+(i+1):''),who:name,text:line,direct:tone[id+(all.length>1?'.'+i:'')]||how}
  })
  list.push({id,key,clips})
 }
 for(const p of bowmen)for(const k of ['before','after'])add('hunt.bows.'+p.id+'-'+k,p[k],p.voice,p.voice)
 function hand(id,o){
  const who=officerVoice(o)
  memory(o).forEach((text,i)=>add('fleet.'+id+'.'+o.origin.toLowerCase()+'-'+(i+1),text,who,who))
  if(o.origin==='Prize'||o.origin==='Chain')for(const flag of signals)
   shipReplies(o.people,flag).forEach((text,i)=>add('answer.'+id+'.'+flag.toLowerCase()+'-'+(i+1),text,who,who,text,'[calling back across the water] '))
 }
 for(const [people,names] of Object.entries(tales)){
  names.forEach(([name],i)=>{
   for(const origin of ['Hired','Freed'])hand(people+(i+1),{name,people,origin})
  })
  hand(people,{people,origin:'Prize'})
 }
 hand('fen',{people:'human',origin:'Chain'})
 for(const job of townJobs.filter(j=>j.kind==='hunt')){
  const id='hunt.'+job.id.slice(5)+'.',[town,role]=job.giver.split('.')
  for(const [k,t] of Object.entries({offer:job.offer,page:job.steps[0].text,end:job.steps[1].text,after:job.after}))
   add(id+k,t,t.includes('“')?{quote:residents[town][role].name}:n)
 }
 for(const [k,[who,text]] of Object.entries(story))add('story.'+k,text,who)
 for(const {id} of ports){
  add(id+'.warning',watches[id].warning,watchVoice[id]);add(id+'.alarm',watches[id].alarm,watchVoice[id])
 }
 for(const voice of new Set(Object.values(watchVoice)))
  watchLines.forEach((text,i)=>add('watch.'+voice.slice(6)+'-'+(i+1),text,voice,voice))
 // The same words from two mouths are two recordings.
 const tell=(id,text,who,voice='')=>{if(!seen.has(lineKey(text,voice)))add(id,text,who,voice,spoken(text))}
 // Whoever is met by a road is in people.mjs.
 for(const s of sites)if(!s.way)for(const m of s.marks)for(const [k,page] of Object.entries(m.talk?.nodes||{})){
  const who=speakers[s.id+'.'+m.id]
  if(page.text.includes('“')&&!who)throw Error('Who speaks at '+s.id+'.'+m.id+'?')
  tell('place.'+s.id+'.'+m.id+'.'+k,page.text,page.text.includes('“')?{quote:who}:n)
 }
 for(const r of rivals)for(const k of ['hello','again','start','win','lose','good','bad','spy'])
  [r[k]].flat().forEach((t,i)=>tell('cards.'+r.id+'.'+k+(Array.isArray(r[k])?'-'+(i+1):''),t,t.includes('“')?{quote:r.name}:n,r.name))
 for(const key of ['westair>roundair','westair>eastair','roundair>westair','eastair>westair']){
  const pilot=speakers[key.split('>')[0]+'.pilot']
  for(const q of route(key).says)if(q.line)tell('air.'+pilot.toLowerCase()+'.'+(q.id||remarks.find(r=>r.line===q.line).id),q.line,pilot,pilot)
 }
 // Who is behind the bar, and who is behind the door.
 for(const k of keepers){for(const s of ['hello','again','house','eat','bed','round'])if(k[s].includes('“'))add('inn.'+k.id+'.'+s,k[s],{quote:k.name});else add('inn.'+k.id+'.'+s,k[s],n)}
 // Dusk, at a front door.
 tell('street.supper','Children! Come in for supper!','folk-6')
 // What any innkeeper might say is recorded once for each of them.
 for(const k of keepers){
  const v='inn-'+k.id,r=rivals.find(r=>r.id===k.id)
  for(const [i,t] of dry.entries())tell('inn.'+k.id+'.dry-'+(i+1),t,{quote:k.name},v)
  for(const [o,t] of Object.entries(barTalk))tell('inn.'+k.id+'.bar-'+o,t,{quote:k.name},v)
  if(k.id==='west')for(const [i,t] of hisChair.entries())tell('inn.west.his-'+(i+1),t,{quote:k.name},v)
  if(r)tell('inn.'+k.id+'.cards',cardTalk(r),{quote:k.name},v)
 }
 for(const [k,o] of Object.entries({...homes,...places}))[...o.lines,o.night].forEach((t,i)=>{const q=(t.match(/“/g)||[]).length;add('door.'+k+'-'+(i+1),t,q?Array.isArray(o.voice)?[...Array(q)].map((_,j)=>o.voice[j%2]):{quote:o.voice}:n)})
 for(const [k,o] of Object.entries(squares))o.lines.forEach((t,i)=>add('square.'+k+'-'+(i+1),t))
 // The children: each keeps the voice of whoever they look like.
 for(const q of stolen){add('pie.'+q.id,q.text);add('pie.'+q.id+'.back',q.thanks,{quote:'Bram Tilt'})}
 const kids={lad:'young-1',cub:'young-2',lass:'young-3'}
 for(const [id,r] of Object.entries(racers))add('kid.'+id,r.line,{quote:kids[r.as]})
 add('kid.again',rematch,{quote:'young-1'});for(const [k,t] of Object.entries(tips))add('kid.tip-'+k,t,{quote:'young-3'})
 // The skipper of the packet, a voice that carries.
 for(const q of ports){add('ferry.in-'+q.id,cries.in(q.name),'folk-5','folk-5',cries.in(q.name),'[calling out, brisk and friendly] ');add('ferry.last-'+q.id,cries.last(q.name),'folk-5','folk-5',cries.last(q.name),'[calling out, brisk and friendly] ')}
 // The admirer talks all day long. Some of it is on a page.
 const tibbs=fan.admirer.name
 for(const [k,[text,how]] of Object.entries(fan.cries))add('fan.'+k,text,tibbs,tibbs,text,how)
 fan.chatter.forEach(([text,how],i)=>add('fan.chat-'+(i+1),text,tibbs,tibbs,text,how))
 for(const [k,text] of Object.entries(fan.pages))add('fan.page-'+k,text,{quote:tibbs},'',spoken(text.replace('<b>$</b>','somebody')),'[eager, delighted] ')
 for(const [k,r] of Object.entries(cut.rogues)){
  for(const [e,lines] of Object.entries(cut.cries[k]))lines.forEach(([text,how],i)=>add('thief.'+k+'.'+e+'-'+(i+1),text,r.name,r.name,text,how))
  for(const [e,text] of Object.entries(cut.pages[k]))add('thief.'+k+'.page-'+e,text,{quote:r.name},'',spoken(text))
 }
 add('thief.stocks',cut.empty,n)
 for(const [who,set] of Object.entries(calls))for(const [k,lines] of Object.entries(set))lines.forEach(([text,how],i)=>add('shoot.'+who.toLowerCase()+'.'+k+'-'+(i+1),text,who,who,text,how))
  // A settler keeps one voice, so everything they may say exists in each of four.
 // The other lake: he tells it, and she adds what he left out.
 const said=t=>spoken(t).replace(/J\.R\. /g,'J. R. ').replace(/\bNo\. /g,'Number ').replace(/\bDr\. /g,'Doctor ')
 for(const e of awake){add('echo.'+e.id,e.text,'Old teller','',said(e.text));if(e.more)add('echo.'+e.id+'-more',e.more,'Old teller’s wife','',said(e.more))}
 people(cast,add,tell,spoken)
 // Good day, from anybody at all.
 const how={night:'[quietly] ',angler:'[hushed] ',child:'[bright] ',loaded:'[out of breath] ',storm:'[over the wind] ',rough:'[amused, a little impressed] ',landed:'[bright, friendly] '}
 for(const q of peopleScript())add('people.'+q.voice+'.'+q.id,q.text,q.voice,q.voice)
 for(const q of greetings())add('hello.'+q.voice.replace(/[^\w-]+/g,'_')+'.'+q.id,q.text,q.voice,q.voice,q.text,how[q.id.split('-')[0]]||'')
 for(const [id,text,voices] of holdScript())for(const v of voices)add('hold.'+v+'.'+id,text,v,v)
 seaScript(add)
 freed([...camps,...coves],add)
 // The watch at work, and whoever is in the street when it comes to blows.
 list.push(...watch())
 // French people whose lines come from elsewhere than their own household.
 for(const [name,as] of Object.entries(french))if(as)cast[name]=[cast[as][0],cast[as][1],'as '+as,...cast[as].slice(3)]
 for(const l of list)for(const c of l.clips)if(c.who in french&&!c.direct.includes('Québécois'))
  c.direct=c.direct?c.direct.replace(']',', '+accent+']'):'['+accent+'] '
 return list
}
export function shouts(){
 return Object.entries(barks).flatMap(([who,events])=>Object.entries(events).flatMap(([event,texts])=>
  texts.map((text,i)=>({who,event,file:'bark/'+who+'/'+event+'-'+(i+1),text:text.replace(/\[[^\]]*\]\s*/g,'').trim(),direct:text}))))
  // Both sides of every conversation in the street, each by a man and by a woman.
  .concat(Object.values(exchanges()).flat().flatMap(({list:n,lines})=>lines.flatMap((text,i)=>sides[i%2].map(who=>({who,event:'g'+n+'.'+i,file:'bark/'+who+'/g'+n+'-'+i,text,direct:'[casually] '+text})))))
  .concat(campShouts())
  .concat(crewShouts())
  // What is shouted from one boat to another.
  .concat(boatCalls().map(({who,event,text,how})=>({who,event,file:'bark/'+who+'/'+event,text,direct:how+text})))
  .concat(['folk-1','folk-3','folk-5','folk-6'].flatMap(who=>Object.entries(holdCalls).flatMap(([event,texts])=>texts.map((text,i)=>({who,event,file:'bark/'+who+'/'+event+'-'+(i+1),text:text.replace(/\[[^\]]*\]\s*/g,'').trim(),direct:text})))))
}
export {watchPorts}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const lines=script(),cries=shouts()
 if(process.argv[2]==='--json')console.log(JSON.stringify({cast,lines,barks:cries}))
 else{
  const sum={}
  for(const c of [...lines.flatMap(l=>l.clips),...cries])(sum[c.who]??=[0,0])[0]++,sum[c.who][1]+=(c.direct.length>c.text.length?c.direct:c.text).length
  for(const [k,[a,b]] of Object.entries(sum).sort((a,b)=>b[1][1]-a[1][1]))console.log(k.padEnd(16),a,b)
  console.log(lines.length+' lines, '+lines.flatMap(l=>l.clips).length+' clips, '+cries.length+' barks, '+Object.values(sum).reduce((s,x)=>s+x[1],0)+' characters')
 }
}
