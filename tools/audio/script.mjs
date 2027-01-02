import {quarrels,iceCalls,replies} from '../../shared/clanWars.js'
import {contacts as portJobs,quests as shoalJobs,leads as shoalLeads,order as shoalOrder} from '../../shared/orders/shoalwalkers.js'
import {places as villages} from '../../shared/settle/index.js'
import {orders,orderJobs} from '../../shared/orders.js'
import {resolvePerson,openingQuestions,stepTask} from '../../shared/jobs.js'
import {hands,powderJobs} from '../../shared/powderWork.js'
import {partOf} from '../../shared/voiceParts.js'
import {warren} from '../../shared/sluice.js'
import {fireVisit} from '../../shared/firstFire.js'
import {wizard,visits,reading} from '../../shared/rook.js'
import {allJobs as chapters} from '../../shared/settle/index.js'
import {markedLink} from '../../shared/corkLine.js'
import {order as tide,quests as lessons} from '../../shared/orders/tidecallers.js'
import {pendingReplies} from './neighbours.mjs'
import '../../shared/orcTalk.js'
import '../../shared/dwarfTalk.js'
import '../../shared/krellTalk.js'
import '../../shared/veskTalk.js'
import '../../shared/gralTalk.js'
import '../../shared/elfTalk.js'
import {isFrenchName} from '../../shared/quebec.js'
import {workScript} from './work.mjs'
import {shoreLines} from './shoreLines.mjs'
import {recastLines} from './revoice.mjs'
import {returning} from './returning.mjs'
import {trades} from '../../shared/trades.js'
import {clerk} from '../../shared/shopTalk.js'
// Every written line that is spoken: who says it, where it is kept. Reads the game's own text.
//   node tools/audio/script.mjs            totals per person
//   node tools/audio/script.mjs --json     the whole script, for voices.py
import {millWords,boatman} from '../../shared/millwright.js'
import {netWords,netter} from '../../shared/lastHaul.js'
import {bowmen} from '../../shared/campCasts.js'
import {cast as residents} from '../../shared/cast.js'
import {tales,story as memory,signals} from '../../shared/officers.js'
import {officerVoice,shipReplies,parole} from '../../shared/officerTalk.js'
import {townJobs} from '../../shared/townJobs.js'
import {handStories} from '../../shared/handStories.js'
import {watchWords} from '../../shared/crewCalls.js'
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
import {skipper,seaScript} from '../../shared/seaTalk.js'
import {boatCalls} from '../../shared/afloat.js'
import {ports} from '../../shared/harbors.js'
import {cries} from '../../shared/ferries.js'
import {exchanges,parts as sides} from '../../shared/gossip.js'
import {awake} from '../../shared/echoes.js'
import {holdScript,calls as holdCalls} from '../../shared/holdTalk.js'
import {people} from './people.mjs'
import {guard} from '../../shared/ferryFare.js'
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
 'quest.tide.soles':'1 2', 'quest.tide.noon':'1 2', 'quest.tide.heels':'1 2',
 'captain.flint':'hail call beaten away fire last stand',
 'captain.tooth':'hail call beaten away fire last stand',
 'captain.reed':'hail call beaten away fire last stand',
 'captain.kiln':'hail call beaten away fire last stand',
 'captain.crow':'hail call beaten away fire last stand',
 'captain.squall':'hail call beaten away fire last stand',
 'captain.grubb':'hail call beaten away fire last stand',
 'captain.pike':'hail call beaten away fire last stand',
 'captain.wick':'hail call beaten away fire last stand',
 'captain.bell':'hail call beaten away key last stand',
 'treasure.fare':Object.keys(guard.lines).join(' '),
 'hunt.gale':'page-wind',
 'hunt.knock':'offer page end after',
 'quest.red.sole':'1 2 3',
 'quest.red.measure':'1 2 3 4',
 'quest.red.wake':'1 2 3 4',
 'quest.red.late':'1 2 3 4 5 6 7 8 9 10',
 'quest.red.fees':'1 2 3 4',
 'quest.red.six':'1 2 3',
 'quest.red.funeral':'1 2 3 4 5 6 7',
 'quest.red.well':'1 2 3 4 5 6',
 'quest.red.barrel':'1 2 3',
 'quest.red.rate':'1 2 3 4 5',
 'quest.red.pine':'1 2 3 4 5',
 'quest.red.sock':'1 2 3',
 'quest.red.captain':'1 2 3 4 5 6 7 8',
 'quest.red.peg':'1 2 3',
 'quest.red.widow':'1 2 3 4 5',
 'quest.red.decline':'1 2 3 4 5 6 7 8 9 10 11',
 'quest.red.sound':'1 2 3 4 5',
 'quest.red.mist':'1 2 3 4 5 6 7',
 'quest.red.table':'1 2 3 4 5 6',
 'quest.red.black':'1 2 3 4 5 6',
 'quest.red.home':'1 2 3 4 5',
 'quest.red.staves':'1 2',
 'quest.red.print':'1 2',
 'quest.red.plot':'1 2',
 'quest.red.glass':'1 2',
 'quest.red.rosin':'1 2',
 'quest.red.collar':'1 2',
 'quest.red.sizes':'1 2',
 'hunt.carry':'offer page end after',
 'quest.patrol.crown':'1 2 3',
 'quest.patrol.elm':'1 2 3',
 'quest.patrol.saint':'1 2',
 'quest.patrol.salt':'1 2 3',
 'quest.patrol.pine':'1 2',
 'quest.patrol.lamp':'1 2',
 'quest.patrol.kiln':'1 2 3',
 'near.rank.second-bell.coats':'1 2 3 4 5',
 'near.rank.second-bell.ladle':'1 2 3 4 5',
 'near.rank.second-bell.thimble':'1 2 3 4 5',
 'near.rank.second-bell.rivet':'1 2 3 4 5',
 'near.rank.second-bell.brass':'1 2 3 4 5',
 'hello.folk-1':'great-1 great-4 great-7 great-10 great-13 great-16 great-19',
 'hello.folk-2':'great-2 great-5 great-8 great-11 great-14 great-17 great-20',
 'hello.folk-3':'year-9 great-3 great-6 great-9 great-12 great-15 great-18',
 'hello.folk-4':'great-1 great-6 great-8 great-10 great-15 great-17 great-19',
 'hello.folk-5':'year-9 great-2 great-4 great-9 great-11 great-13 great-18 great-20',
 'hello.folk-6':'great-3 great-5 great-7 great-12 great-14 great-16',
 'near.settle.second-bell.coats':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.second-bell.ladle':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.second-bell.thimble':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.second-bell.rivet':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.second-bell.brass':'hello again evening0 rain0 winter0 trouble0 about0',
 'quest.bell.coats':'1 2 3 4 5',
 'quest.bell.cuff':'1 2 3 4 5 6',
 'quest.bell.sight':'1 2 3 4',
 'quest.bell.tongue':'1 2 3 4',
 'quest.bell.sledge':'1 2 3 4 5',
 'quest.bell.glass':'1 2 3 4 5',
 'quest.bell.beat':'1 2 3 4 5',
 'quest.bell.slack':'1 2 3 4 5 6',
 'quest.bell.bore':'1 2 3',
 'quest.bell.net':'1 2 3 4',
 'quest.bell.shell':'1 2 3 4 5',
 'quest.bell.weight':'1 2 3 4 5',
 'quest.bell.oarlocks':'1 2 3 4',
 'quest.bell.line':'1 2 3 4 5 6',
 'quest.bell.lamps':'1 2 3 4 5',
 'quest.bell.blue':'1 2 3 4 5 6',
 'quest.bell.store':'1 2 3 4 5 6 7 8 9',
 'quest.bell.last':'1 2 3 4 5',
 'quest.bell.chair':'1 2 3 4 5 6',
 'quest.bell.bowl':'1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16',
 'quest.bell.answer':'1 2 3 4 5 6',
 'near.settle.second-bell.coats':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.second-bell.ladle':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.second-bell.thimble':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.second-bell.rivet':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.second-bell.brass':'hello again evening0 rain0 winter0 trouble0 about0',
 'near.settle.watch-store.bess':'hello again evening0 rain0 winter0 trouble0 about0',
 'errand.town-coals':'2 1 3',
 'errand.town-toll':'1',
 'errand.town-map':'1',
 'errand.silk-mitten':'2 1 3 4 5',
 'errand.town-bell':'2 1 3 4 5 6',
 'errand.third-stone':'2 1 3 4 5',
 'errand.town-pine':'2 1 3 4',
 'errand.town-hook':'2 1',
 'errand.town-ache':'2 1',
 'errand.town-snow':'2 1',
 'errand.town-charcoal':'2 1',
 'errand.town-soundings':'2 1 3 4 5',
 'errand.town-star':'2 1',
 'errand.town-beacon':'2 1 3',
 'errand.yellek-siding.missing-mailbag':'2 1 3 4 5 6',
 'errand.yellek-siding.dry-water-tank':'2 1 3 4 5 6',
 'errand.yellek-siding.turntable-wager':'2 1 3 4 5 6 7 8',
 'errand.yellek-siding.platform-planks':'2 1 3 4',
 'errand.crown-scale':'2 1 3 4 5 6 7 8',
 'errand.deux-boot':'2 1 3 4 5 6',
 'errand.deux-letter':'2 1 3 4 5 6 7',
 'errand.crown-dues':'2 1 3 4 5 6 7',
 'errand.deux-iron':'2 1 3 4 5 6 7 8 9 10',
 'errand.deux-pocket':'2 1 3 4 5 6',
 'errand.fork-free':'2 1 3 4 5 6',
 'errand.elm-prize':'2 1 3 4 5',
 'errand.elm-stitch':'2 1 3 4 5 6',
 'errand.elm-overprint':'2 1 3 4 5 6',
 'errand.deux-votes':'2 1 3 4 5 6 7 8',
 'errand.deux-early':'2 1 3 4 5 6',
 'errand.saint-seal':'2 1 3 4 5 6',
 'errand.saint-sun':'2 1 3 4 5 6',
 'errand.saint-name':'2 1 3 4 5 6',
 'errand.saint-arrow':'2 1 3 4 5 6 7',
 'errand.letter-west':'2 1',
 'errand.letter-thorn':'2 1',
 'errand.letter-veil':'2 1 3',
 'errand.letter-cairn':'2 1',
 'errand.letter-elm':'2 1',
 'errand.letter-saint':'2 1',
 'errand.letter-drift':'2 1',
 'errand.letter-ash':'2 1',
 'errand.letter-rook':'2 1',
 'errand.letter-crown':'2 1',
 'errand.letter-bell':'2 1',
 'errand.letter-pine':'2 1',
 'errand.lamp-wink':'2 1 3 4 5 6 7 8',
 'errand.salt-fog':'2 1 3 4 5 6 7',
 'errand.salt-pan':'2 1 3 4 5 6 7',
 'errand.salt-mile':'2 1 3 4 5 6',
 'errand.salt-fin':'2 1 3 4 5 6',
 'errand.kiln-loaf':'2 1 3 4 5 6 7',
 'errand.kiln-hide':'2 1 3 4 5 6',
 'errand.kiln-letter':'2 1 3 4 5 6',
 'errand.pine-mast':'2 1 3 4 5 6',
 'errand.pine-pitch':'2 1 3 4 5 6 7',
 'errand.oak-inlay':'2 1 3 4 5 6',
 'errand.veil-breath':'2 1 3 4 5 6',
 'errand.rook-boots':'2 1 3 4 5 6 7',
 'errand.white-sound':'2 1 3 4 5 6',
 'errand.drift-bell':'2 1 3 4 5 6',
 'errand.drift-dues':'2 1 3 4 5 6',
 'errand.drift-share':'2 1 3 4 5',
 'errand.drift-jack':'2 1 3 4 5 6',
 'errand.ash-spark':'2 1 3 4 5 6',
 'counter.crown-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.crown-1':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.crown-2':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.crown-3':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.crown-4':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.salt-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.salt-1':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.lamp-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.lamp-1':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.pine-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.pine-1':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.kiln-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.kiln-1':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.elm-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.elm-1':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.elm-2':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.elm-3':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.saint-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.saint-1':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.saint-2':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.saint-3':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.drift-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.drift-1':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.west-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.oak-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.veil-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.thorn-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.cairn-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.rook-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.white-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.bell-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.tarn-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'counter.ash-0':'0 1 2 3 4 5 6 7 8 9 10 11 12',
 'errand.town-oak':'1 2 3',
 'errand.town-veil':'1 2',
 'errand.town-elm':'1',
 'errand.town-kiln':'1 2',
 'errand.town-white':'1 2 3 4 5',
 'errand.town-tarn':'1 2 3 4',
 'errand.crown':'1',
 'errand.letter-oak':'1',
 'errand.letter-lamp':'1',
 'errand.letter-salt':'1',
 'errand.letter-kiln':'1',
 'errand.letter-white':'1',
 'errand.letter-tarn':'1',
 'ask.west-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.west-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.west-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.west.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.west.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.west.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.west.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.west.baker-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak.hardware-4':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak.tanner-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.oak.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.veil-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.veil-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.veil-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.veil.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.veil.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.veil.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.veil.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.veil.healer-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.thorn-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.thorn-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.thorn-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.thorn.gun-0':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.thorn.stable-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.thorn.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.thorn.general-2':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.thorn.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.cairn-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.cairn-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.cairn-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.cairn.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.cairn.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.cairn.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.cairn.jeweller-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.cairn.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm.general-2':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm.charts-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm.cloth-3':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm.chandler-8':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm.stable-6':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.elm.tanner-7':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp.jeweller-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.lamp.chandler-6':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint.market-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint.gun-0':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint.baker-7':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint.healer-6':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.saint.fletcher-8':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt.market-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.salt.stable-6':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln.gun-0':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln.tanner-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln.general-2':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.kiln.market-6':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.rook-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.rook-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.rook-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.rook.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.rook.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.rook.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.rook.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.rook.fletcher-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.white-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.white-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.white-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.white.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.white.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.white.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.white.chandler-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.white.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.baker-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.chandler-6':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.charts-7':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.jeweller-8':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.healer-9':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.cloth-3':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.crown.hardware-4':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.bell-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.bell-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.bell-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.bell.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.bell.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.bell.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.bell.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.bell.jeweller-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine.fletcher-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.pine.healer-6':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.tarn-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.tarn-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.tarn-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.tarn.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.tarn.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.tarn.market-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.tarn.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.tarn.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift.chandler-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift.charts-6':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.drift.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.ash-court':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.ash-market':'welcome work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.ash-local':'welcome work1 home1 home3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.ash.general-1':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.ash.general-2':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.ash.chandler-5':'work1 work3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.ash.gun-0':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.ash.cloth-3':'work1 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.human-0':'watch1 watch3 news1',
 'ask.human-1':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.human-2':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.human-3':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.human-4':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.human-5':'watch1 watch3 news1',
 'ask.elf-0':'watch1 watch3 news1',
 'ask.elf-1':'watch1 watch3 news1',
 'ask.elf-2':'watch1 watch3 news1',
 'ask.elf-3':'watch1 watch3 news1',
 'ask.elf-4':'watch1 watch3 news1',
 'ask.elf-5':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.dwarf-0':'watch1 watch3 news1',
 'ask.dwarf-1':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.dwarf-2':'watch1 watch3 news1',
 'ask.dwarf-3':'watch1 watch3 news1',
 'ask.dwarf-4':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.dwarf-5':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.orc-0':'watch1 watch3 news1',
 'ask.orc-1':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.orc-2':'watch1 watch3 news1',
 'ask.orc-3':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.orc-4':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.orc-5':'watch1 watch3 news1',
 'ask.vesk-0':'watch1 watch3 news1',
 'ask.vesk-1':'watch1 watch3 news1',
 'ask.vesk-2':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.vesk-3':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.vesk-4':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.vesk-5':'watch1 watch3 news1',
 'ask.gral-0':'watch1 watch3 news1',
 'ask.gral-1':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.gral-2':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.gral-3':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.gral-4':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.gral-5':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.krell-0':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.krell-1':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.krell-2':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.krell-3':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.krell-4':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.krell-5':'watch1 watch3 human1 human3 dwarf1 dwarf3 elf1 elf3 orc1 orc3 wet1 morning1 late1 Winter1 Spring1 Summer1 Autumn1 news1',
 'ask.fen':'watch1 watch3 news1',
 'near.settle.reef-salvagers.benji':'pass',
 'near.settle.booth-cutters-camp.pat':'pass',
 'near.settle.booth-cutters-camp.emery':'pass',
 'near.settle.chain-strider.stint':'again',
 'near.settle.chain-strider.beatrice':'again',
 'near.settle.chain-strider.maudie':'again',
 'near.settle.daoust-ridge-waystation.duncan':'pass hello again',
 'near.settle.windmill-carousel.minnie':'hello',
 'near.settle.escarpment-signal-tower.evariste':'hello again',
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
 'near.settle.tug-wooders-cove.owen':'pass hello',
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
 'near.settle.corkwater.sella':'hello again pass',
 'near.settle.corkwater.nev':'hello again pass',
 'near.settle.corkwater.min':'hello again pass',
 'near.settle.corkwater.ida':'hello again pass',
 'near.settle.corkwater.jory':'hello again pass',
 'near.settle.corkwater.sol':'hello again pass',
 'near.settle.corkwater.bee':'hello again pass',
 'near.settle.corkwater.dal':'hello again pass',
 'near.settle.corkwater.nan':'hello again pass',
 'near.settle.corkwater.gil':'hello again pass',

 'place.grand.doctor':'fine now cursed',
 'rumour':'grand brigade lavase',
 'place.brigade.guide':'sung route bag',
 'place.lavase.captain':'read',
}
for(const p of villages.find(v=>v.id==='shanty-bay').people)if(p.taken)pending['near.settle.shanty-bay.'+p.id]='hello again'
const battleLines=[]
for(const [i,q] of quarrels.entries())for(const [key,calls] of [[i,q.calls],['ice'+i,iceCalls[i]]]){
 for(const [j,[,side,text]] of calls.entries())battleLines.push([key,j+1,q.columns[side][0],text])
}
for(const id of new Set(quarrels.flatMap(q=>q.columns.map(column=>column[0]))))
 for(const [key,text] of Object.entries(replies))battleLines.push([id,key,id,text])
for(const [part,key] of battleLines){
 const name='battle.'+part
 pending[name]=[pending[name],key].filter(Boolean).join(' ')
}
for(const key of Object.keys(orders.redwake.greetings)){
 pending['near.rank.'+key]='1 2 3 4 5'
 pending['near.settle.'+key]='hello again evening0 rain0 winter0 trouble0 about0'
}
for(const job of portJobs)pending['quest.'+job.id]='1 2 3'
const shoalLines=[]
for(const job of shoalJobs){
 const [home,id]=job.giver.split('.'),voice=villages.find(v=>v.id===home).people.find(o=>o.id===id).name
 const lines={offer:job.offer,...shoalLeads[job.id.split('.')[1]]}
 pending['near.rank.'+job.giver]=shoalOrder.greetings[job.giver].map((_,i)=>i+1).join(' ')
 for(const step of job.steps){
  if(step.text)lines[step.do]=step.text
  for(const o of step.options||[])lines[o.end]=o.after
 }
 pending[job.id]=Object.keys(lines).join(' ')
 for(const [key,text] of Object.entries(lines))shoalLines.push([job.id+'.'+key,text,voice,voice])
}
for(const [speaker,entries] of Object.entries(pendingReplies())){
 pending[speaker]=[pending[speaker],entries].filter(Boolean).join(' ')
}
const issued=new Set(),recordings=JSON.parse(readFileSync(new URL('../../public/sound/voice/index.json',import.meta.url))).lines
export const unspoken={test(id){
 if(issued.has(id))return false
 if(id.startsWith('echo.'))return true
 if(/^drop\.\w+\.newSail$/.test(id))return true
 if(id.startsWith('watch.parole.')||id.startsWith('watch.mess.'))return true
 if(/^(ask\.powder|hello\.folk-\d)/.test(id))return true
 if(id.startsWith('hunt.haul.')||id.startsWith('hunt.mill.'))return true
 // Human memories of the lake: written, awaiting their recording.
 if(id.startsWith('shore.'))return true
 if(/^(counter\.(crown-5|elm-4|saint-4)|ask\.(crown|elm|saint)\.bank-\d+)\./.test(id))return true
 if(id.startsWith('near.settle.long-slip.')||id.startsWith('near.rank.long-slip.')||id.startsWith('quest.sunday.'))return true
 if(id.startsWith('near.settle.listening-stone.linden.tide-')||id.startsWith('tide.')||id.startsWith('near.settle.still-pool.')||id.startsWith('near.settle.reef-salvagers.benji.tide-'))return true
 if(/^(passage\.|recast\.|(?:people|hello)\.(?:orc|dwarf|elf|gral|vesk|krell)-)/.test(id))return true
 const at=id.lastIndexOf('.')
 if(/^(?:cards|inn|stocks)\.powder\./.test(id)||id==='galley.aunt.winifred')return true
 // A vacant part can have a script before the release owner casts it.
 if((id.startsWith('people.')||id.startsWith('hello.'))&&cast[id.slice(id.indexOf('.')+1,at)]?.[0]===null)return true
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
// A cooper, a lamp seller and the puppet company speak for
// themselves. Leave the stage business between speeches to the teller.
const guestReadings={
 'errand.deux-boot.4':'qc-pierre','errand.deux-boot.5':'qc-pierre','errand.deux-boot.6':'qc-pierre',
 'errand.deux-letter.4':'qc-maude',
 'errand.deux-votes.5':[n,'qc-felix','qc-kasandra','qc-felix'],
 'errand.deux-votes.6':{quote:'qc-felix'},'errand.deux-votes.7':{quote:'qc-kasandra'}
}
const elders=new Set(villages.flatMap(v=>(v.people||[]).filter(p=>p.age>=58).map(p=>p.name)))
// These takes stay in the catalogue for old versions. Only the new text
// is offered to players. Keep the old file names out of the recording queue.
const firstWind=new Map([
 ['passage.shanty.morning.offer','“You picked a good night to go fishing.” Annis does not get up. “The light came through first. Black as the inside of the stove. Then the lake broke its back. Where the wall had been since my grandmother’s day there was water. Their boats were in the bay before the dust was down. They took twenty-three of us. Me they left. Not worth the rope, I heard one say.”'],
 ['hunt.gale.page','Six yards of sail. Wire. Three fingers. On the high rock of the Gull Islands I sewed his wing shut against the wind. He took my boat for his trouble.\n\nWatch the needles. Get behind rock when they stir. Loose downwind at my stitches. That will keep him on foot.'],
 ['passage.wasi-shingle-mill.one-wing.0','First evening. A hand’s depth of flies at every lamp.\n\nSecond evening. The great one climbed the ash north of here at sundown. Three lines of light ran with the wind. I stood between two. My coat hangs there yet.'],
 ['hello.orc-m2.windcall-1','I’ve a brother rows for his living. I told him about your fair wind. He went quiet for once.'],
 ['hello.orc-f1.beasts-1','Wind-Call. Imagine a fair wind whenever you’ve the breath. My arms would get soft.'],
 ['hello.orc-f2.windcall-1','A breeze the way you want it. Don’t tell the oarsmen. They’ll throw you a wedding.']
])
export function script(){
 const list=[],seen=new Set(),texts=new Map()
 function add(id,text,who,voice='',aloud=text,how='',shared=''){
  const key=lineKey(text,voice)
  const old=firstWind.get(id)
  if(old&&old!==text){
   add(id,old,who,voice)
   for(const c of list.at(-1).clips){c.replaced=true;c.replacedBy=key}
   id+='-wind'
  }
  if(seen.has(key))throw Error('Said twice: '+id)
  seen.add(key);texts.set(key,text)
  const clips=parts(aloud,who).map(([name,line],i,all)=>{
   if(!cast[name])throw Error('No voice for '+name+' in '+id)
   return {file:shared||id.replaceAll('.','/')+(all.length>1?'-'+(i+1):''),who:name,text:line,direct:tone[id+(all.length>1?'.'+i:'')]||how}
  })
  list.push({id,key,clips})
 }
 for(const [key,text] of Object.entries(parole))add('watch.parole.'+key,text,'bosun','bosun')
 for(const [key,story] of Object.entries(handStories)){
  for(const step of ['ask','bound','back'])add('watch.mess.'+key+'.'+step,story[step],'bosun','bosun')
  story.choices.forEach(([,line],i)=>add('watch.mess.'+key+'.end'+i,line,'bosun','bosun'))
 }
 for(const [key,text] of Object.entries(watchWords))add('watch.mess.'+key,text,'bosun','bosun')
 for(const [key,text] of Object.entries(millWords))add('hunt.mill.'+key,text,boatman.voice,boatman.voice)
 for(const [key,text] of Object.entries(netWords))add('hunt.haul.'+key,text,netter.voice,netter.voice)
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
 cast['Ivy Insole']??=[null,'f','human, grey-haired innkeeper. Sizes up a customer from the feet up.']
 cast['Kit Plumb']??=[null,'m','human, quiet and careful, knows his knots.']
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
 // The two human tellers share each memory.
 const said=t=>spoken(t).replace(/J\.R\. /g,'J. R. ').replace(/\bNo\. /g,'Number ').replace(/\bDr\. /g,'Doctor ')
 for(const e of awake){add('echo.'+e.id,e.text,'Old teller','',said(e.text));if(e.more)add('echo.'+e.id+'-more',e.more,'Old teller’s wife','',said(e.more))}
 people(cast,add,tell,spoken)
 // The journal and the recorder use the very same pages. Keep old
 // recordings by text and give each new reading its own stable address.
 cast['Elven pilot']??=[null,null,'elven woman, pilot, speaking across water']
 for(const [part,key,hunt,text] of battleLines){
  const {who}=skipper[hunt]
  add('battle.'+part+'.'+key,text,who,who,text,'[calling to the other crew]')
 }
 for(const [k,text] of Object.entries(warren.voice))add('passage.warren.'+k,text,'Elven pilot')
 cast[wizard]??=[null,null,'old traveller, warm and a little vain']
 for(const v of [...visits,fireVisit])add('passage.rook.'+v.place,reading(v),v.last?{quote:wizard}:wizard)
 const readings={
  'wasi-shingle-mill.one-wing':{0:n,1:n},
  'shanty.line':{offer:'Wren Marlow',0:'Wren Marlow',1:n,2:n,after:'Wren Marlow'},
  'shanty.canoe':{offer:'Marrow',0:'Marrow',1:'Betsy Tally',2:'Tom Tally',3:n,4:n,5:n,after:'Marrow'},
  'shanty.watch':{offer:'Wren Marlow',0:n,after:n},
  'shanty.morning':{offer:'Annis Holt',0:n,1:'Pip Marlow',2:'Annis Holt',3:'Annis Holt',4:n,after:'Annis Holt'},
  'shanty.cut':{offer:'Annis Holt',1:n,2:'Dorn Flint',3:n,after:'Dorn Flint'},
  'corkwater.line':{offer:'Sella Firth',0:'Sella Firth',1:'Nev Firth',2:'Nev Firth',3:'Ida Bell',4:'Jory Bell',5:'Sella Firth',after:[n,'Nev Firth',n,'Sella Firth']},
  'haddo.light':{offer:'Bee Bell',0:'Bee Bell',1:n,after:n},
  'still.colours':{offer:'Nell Hake',0:'Nell Hake',1:n,2:'Nell Hake',after:n},
  'still.witness':{offer:'Kit Gannet',0:'Kit Gannet',1:'Nell Hake',2:n,after:n,link:'Kit Gannet'},
  'still.boat':{offer:'Osric Grey',0:'Osric Grey',after:'Osric Grey'},
  'oak.stone':{0:'Moss Pellar',after:'Moss Pellar'},
  'drift.things':{0:'Lew Hart',3:'Tam Orchard',after:'Tam Orchard'},
  'bell.blood':{offer:'Fara Nine',after:'Fara Nine'},'cairn.brothers':{1:'Jan Sedge',after:'Jan Sedge'},
  'thorn.oars':{0:'Lord Thorn',1:'Jon Brack'},'elm.chain':{0:'Giles Fir',1:'Lord Alder',3:n},
  'lamp.glass':{1:'Sola Vir',2:n,3:'Tom Little'},'saint.graves':{2:'Sister Berta'},'salt.casks':{0:'Sim Senn',1:'Adel March',3:n},
  'kiln.bricks':{1:residents.kiln.court.name,2:residents.kiln.court.name},
  'white.stair':{0:residents.white.court.name,1:n,3:residents.white.local.name,after:residents.white.court.name},
  'pine.lock':{0:residents.pine.court.name,2:residents.pine.local.name,3:residents.pine.court.name},
  'crown.keys':{0:residents.crown.court.name,1:'Iris Quill',after:n},
  'spire.glass':{after:n}
 }
 for(const j of chapters)for(const [k,speaker] of Object.entries(readings[j.id]||{})){
  const text=k==='link'?markedLink+j.steps[0].text:j[k]||j.steps[k].text
  if(!seen.has(lineKey(text)))add('passage.'+j.id+'.'+k,text,speaker===n||Array.isArray(speaker)?speaker:{quote:speaker})
 }

 const auction=chapters.find(j=>j.id==='still.boat')
 for(const opt of auction.steps[0].options)for(const reply of opt.then||[]){
  if(reply.text&&!seen.has(lineKey(reply.text)))add('passage.still.boat.bid',reply.text,{quote:'Osric Grey'})
 }

 // At the pier a saved reply belongs to the person who gave it.
 // The oarsman in the litter has no part elsewhere.
 cast['Injured oarsman']??=[null,null,'orc, tired, relieved to be listened to']
 cast['Rag Fair sailmaker']??=[null,'f','human sailmaker, economical, busy with needle and palm']
 cast.Wren??=[null,'f','young girl from Shanty Bay, tired, particular, very matter of fact']
 // Cross Wake uses the passage cast and waits for the next takes.
 // A greeting has a named voice in buildTalk. Job pages use plain text,
 // even when the speaker changes halfway through a conversation.
 for(const [role,o] of Object.entries(hands)){
  const actor=partOf(o.name)||({vale:'clerk',nel:'cook'})[role]
  cast[o.name]??=[cast[actor][0],cast[actor][1],'as '+actor,...cast[actor].slice(3)]
  for(const [key,lines] of Object.entries(o.lines))for(const [i,text] of lines.entries())
   add('passage.powder.'+role+'.'+key+i,text,o.name,o.name)
 }
 for(const job of powderJobs){
  const line=(key,text,ref)=>{
   if(text)add('passage.'+job.id+'.'+key,text,ref?resolvePerson(ref).name:n)
  }
  function steps(pages,prefix=''){
   for(const [i,step] of pages.entries()){
    const key=prefix+i
    if(step.do==='carry'&&!step.text)line(key,stepTask({job,step}))
    else line(key,step.text,step.who||step.to)
    for(const [j,option] of (step.options||[]).entries()){
     line(key+'-'+j+'-after',option.after)
     if(option.then)steps(option.then,key+'-'+j+'-')
    }
   }
  }
  line('rumour',job.rumour)
  line('offer',job.offer,job.giver)
  steps(job.steps)
  line('after',job.after)
 }
 const voices={
  'spire.glass':'Keeya Longglide','night.door':'Wren','night.watch':'Wren',
  'rook.pay':wizard,'vane.chart':'Phineas Vane',
  'pine.lock':'Hart Oxley','gale.quiet':'Whirra Slipwind','crown.keys':'Clemency Vale',
  'mill.file':'Nora Kestrel','reed.post':'Lissk',
  'tarn.duck':'Lissk','box.lead':'Maren Lindqvist','white.stair':'Moruk','stair.roll':'Sal Hake','stair.tow':'Sal Hake',
  'ash.nail':'Old Kitto','rook.flight':'Hollis Row','kiln.tally':'Ulgan Nineteeth','fair.sail':'Ulgan Nineteeth',
  'thorn.oars':'Lord Thorn','thorn.tub':'Jon Brack','veil.wire':'Tessik','still.coats':'Nell Hake',
  'lamp.wick':'Tom Little','acre.haft':'Hob Marlow','boompoint.pin':'Callum McNab','salt.dawn':'Vanna Tin',
  'lamp.glass':'Els Catlow','kiln.bricks':'Mogra','salt.casks':'Vanna Tin',
  'carry.cradle':'Lottie Spicer','elm.lining':'Giles Fir','elm.lift':'Nan Plumb'
 }
 for(const job of chapters){
  const who=voices[job.id]
  if(!who)continue
  const line=(key,text,part=who,voice='')=>{
   if(!text||seen.has(lineKey(text,voice)))return
   add('passage.'+job.id+'.'+key,text,part===n?n:{quote:part},voice)
  }
  // Odo only comes on after the player has answered Clemency.
  if(job.id==='crown.keys')for(const option of job.steps.find(s=>s.do==='choose').options){
   for(const reply of option.then)line(option.end+'-reply',reply.text,residents.crown.market.name)
  }
  const pageStory=['rook.pay','vane.chart','spire.glass','night.door','night.watch'].includes(job.id)||job.personal||job.id.startsWith('stair.')
  const roadside=job.id==='mill.file'||job.id==='vane.chart'
  if(pageStory||openingQuestions.has(job.id)){
   if(job.id.startsWith('stair.')||job.id==='box.lead')line('after',job.after,n)
   line('offer',job.offer,job.id==='white.stair'?residents.white.court.name:who,roadside||['carry.cradle','boompoint.pin'].includes(job.id)?who:'')
   line('lead',job.lead,who,['carry.cradle','boompoint.pin'].includes(job.id)?who:'')
  }
  for(const [i,page] of job.steps.entries()){
   const step=page.or||page
   if(page.peace)line(i+'-peace',page.peace.text,page.peace.work==='supper'?who:n)
   if(!pageStory&&!page.or&&!step.work&&step.do!=='choose')continue
   // The patient in the mist is the one asking after his doctor.
   const speaker=job.id==='vane.chart'&&step.do==='choose'?'Old teller':job.id==='fair.sail'?'Rag Fair sailmaker':job.id==='elm.lift'?'Injured oarsman':who
   if(job.id==='night.watch'&&i===2){
    add('passage.night.watch.come-read',step.memory.come+'\n\n'+step.text,[n,wizard,n,'Wren',n,'Wren'])
    add('passage.night.watch.chair-read',step.memory.chair+'\n\n'+step.text,{quote:'Wren'})
    line('last-question',step.text,'Wren')
    for(const opt of step.options)line(opt.end,opt.after,'Sal Hake')
    continue
   }
   if(step.won)line(i+'-won',step.won.text,speaker)
   line(i+'-work',step.before,job.id==='salt.casks'?'Adel March':speaker)
   const named=roadside&&step.who
   line(i+'-read',step.text,job.id==='carry.cradle'&&i===2||job.id==='boompoint.pin'?n:speaker,named?who:'')
   for(const [end,t] of Object.entries(step.memory||{}))if(end!=='id')line(i+'-'+end,t+'\n\n'+step.text,speaker)
   for(const opt of step.options||[]){
    if(job.id==='reed.post'&&opt.end==='tell')line(opt.end,opt.after,'Annis Holt')
    else if(opt.end==='whole'&&job.id==='salt.casks')add('passage.salt.casks.whole',opt.after,[n,'Adel March',n,who])
    else line(opt.end,opt.after,['pip','stay','clear','share'].includes(opt.end)?n:opt.end==='drawn'?'Tom Little':speaker)
   }
  }
 }
 // Rank lines and lessons belong to the resident speaking. Read stage
 // directions in the teller's voice, including the saved alternatives.
 function lessonLine(ref,key,text){
  if(!text)return
  if(!ref)return tell('tide.'+key,text,n)
  const [site,id]=ref.split('.'),name=sites.find(s=>s.id===site).settle.people.find(p=>p.id===id).name
  const parts=text.split('\n\n'),aside=['kettle-2','wash-3','wick-4','catch-2','here-2'].includes(key)
  const aloud=aside?'“'+parts[0]+'” '+parts[1]+' “'+parts.slice(2).join(' ')+'”':text
  add('near.settle.'+ref+'.tide-'+key,text,aside?{quote:name}:name,name,aloud)
 }
 for(const [ref,lines] of Object.entries(tide.greetings))lines.forEach((text,i)=>lessonLine(ref,'rank'+i,text))
 lessonLine('still-pool.nim','plait-stop','Stop.')
 for(const job of lessons){
  const key=job.id.slice(5)
  lessonLine(job.giver,key+'-offer',job.offer)
  for(const [i,step] of job.steps.entries()){
   if(step.memory){
    for(const [end,line] of Object.entries(step.memory))if(end!=='id')lessonLine(step.who,key+'-'+i+'-'+end,line+'\n\n'+step.text)
   }else lessonLine(step.who,key+'-'+i,step.text)
   step.options?.forEach((o,j)=>lessonLine(null,key+'-'+i+'-'+j,o.after))
  }
  lessonLine(null,key+'-after',job.after)
 }
 for(const [k,text] of Object.entries(guard.lines))add('treasure.fare.'+k,text,guard.voice,guard.voice)
 for(const line of shoalLines)add(...line)
 // Each new keeper owns a full set of lines. Do not play a different
 // person's performance just because the words or their temper match.
 for(const [town,row] of Object.entries(trades))for(const i of row.keys()){
  const o=clerk(town,i+5,0)
  cast[o.name]??=[cast[o.actor][0],cast[o.actor][1],'as '+o.actor,...cast[o.actor].slice(3)]
  o.lines.forEach((text,k)=>add('counter.'+town+'-'+i+'.'+k,text,o.name,o.name))
 }
 // Retain a recording only while the exact words still occur in the game.
 // Original multi-part lines include both the narrator and the resident.
 for(const job of townJobs){
  if(job.kind==='hunt')continue
  let serial=0
  const line=(text,ref)=>{
   if(!text||text==='What will you do?')return
   const key=lineKey(text)
   if(seen.has(key))return
   const record=returning[key]
   if(record){
    const [id,...voices]=record
    add(id,text,voices.length===1?voices[0]:voices)
   }else{
    const id='errand.'+job.id+'.'+(++serial)
    const [town,role]=(ref||'').split('.'),who=residents[town]?.[role]?.name
    add(id,text,guestReadings[id]||(who&&text!==job.offer&&text.includes('“')?{quote:who}:who||n))
   }
  }
  function pages(steps){
   for(const step of steps||[]){
    line(step.text,step.who||step.to)
    for(const o of step.options||[]){line(o.after);pages(o.then)}
   }
  }
  line(job.rumour);line(job.offer,job.giver);pages(job.steps);line(job.after)
 }
 // Use a member's own voice for the salutation, independently of the
 // conversation which follows it. Orders may also call at an older town.
 for(const order of Object.values(orders))for(const [key,lines] of Object.entries(order.greetings||{})){
  const name=resolvePerson(key)?.name
  lines.forEach((line,i)=>{
   if(!seen.has(lineKey(line,name)))add('near.rank.'+key+'.'+(i+1),line,name,name)
  })
 }
 for(const site of sites)if(site.id==='second-bell'||site.id==='watch-store'||site.id==='drifting-house'||site.id==='long-slip')for(const o of site.settle.people){
  for(const [key,lines] of Object.entries(o.lines))for(const [i,text] of lines.entries()){
   if(!seen.has(lineKey(text,o.name)))add('near.settle.'+site.id+'.'+o.id+'.'+key+i,text,o.name,o.name)
  }
 }
 for(const job of orderJobs){
  if(lessons.includes(job))continue
  // The roadside conversations above use exact speaker keys, including both endings.
  if(shoalJobs.includes(job))continue
  let serial=0
  const say=(text,ref,guest='')=>{
   if(!text||seen.has(lineKey(text,guest)))return
   const who=ref&&resolvePerson(ref,job.giver.split('.')[0])?.name
   add('quest.'+job.id+'.'+(++serial),text,guest||(who&&text.includes('“')?{quote:who}:who||n),guest)
  }
  function steps(list){
   for(const step of list||[]){
    if(step.ifDone)steps([step.ifDone.other])
    if(step.unless)steps([step.unless.other])
    if(step.yielded)steps([step.yielded])
    if(job.order==='redwake'&&step.memory)for(const [key,text] of Object.entries(step.memory)){
     if(key!=='id')say(text+'\n\n'+step.text,step.who,step.guest)
    }
    if(step.ice)steps([step.ice])
    say(step.before,step.who)
    say(step.text,step.do==='choose'||step.do==='ask'?step.who:step.to,step.guest)
    for(const opt of step.options||[]){steps(opt.then);say(opt.after)}
   }
  }
  say(job.offer,job.giver,job.guest);say(job.rumour);steps(job.steps);say(job.after)
 }
 // These pages use page.voice in the same conversation as the job or crew orders.
 for(const [id,text,name,people] of workScript()){
  if(!seen.has(lineKey(text,name)))add('ask.'+id,text,name,name,text,'[conversational, '+people+'] ')
 }
 shoreLines(add)
 // Good day, from anybody at all.
 const how={night:'[quietly] ',angler:'[hushed] ',child:'[bright] ',loaded:'[out of breath] ',storm:'[over the wind] ',rough:'[amused, a little impressed] ',landed:'[bright, friendly] '}
 for(const q of peopleScript())add('people.'+q.voice+'.'+q.id,q.text,q.voice,q.voice,q.text,q.direct)
 for(const q of greetings())add('hello.'+q.voice.replace(/[^\w-]+/g,'_')+'.'+q.id,q.text,q.voice,q.voice,q.text,q.direct??how[q.id.split('-')[0]]??'')
 for(const [id,text,voices] of holdScript())for(const v of voices)add('hold.'+v+'.'+id,text,v,v)
 seaScript(add)
 freed([...camps,...coves],add)
 // The watch at work, and whoever is in the street when it comes to blows.
 list.push(...watch())
 // French people whose lines come from elsewhere than their own household.
 for(const [name,as] of Object.entries(french))if(as)cast[name]=[cast[as][0],cast[as][1],'as '+as,...cast[as].slice(3)]
 for(const l of list)for(const c of l.clips)if((c.who in french||isFrenchName(c.who)||cast[c.who]?.[2].startsWith('as qc-'))&&!c.direct.includes('Québécois'))
  c.direct=c.direct?c.direct.replace(']',', '+accent+']'):'['+accent+'] '
 const cuts=recastLines(list,texts,shouts())
 const current=list.concat(cuts)
 for(const l of current)for(const c of l.clips){
  // The abbess calls the votes in French and English. Keep the same
  // approved mature voice through every other appearance.
  if(c.speaker==='Mother Linnet')c.who='qc-julie'
  if((guestReadings[l.id]||l.id.startsWith('battle.')||c.speaker==='Mother Linnet')&&c.who.startsWith('qc-'))
   c.direct=c.direct?c.direct.replace(']',', '+accent+'] '):'['+accent+'] '
  // A house with several elders must keep their voices distinct.
  if(!recordings[l.key]&&!c.replaced&&elders.has(c.speaker||c.who)&&!c.who.endsWith('-old'))
   c.direct=c.direct?c.direct.replace('[','[elder, '):'[elder] '
 }
 // A cue number may survive a changed subtitle. Only the current text
 // key proves a take exists, even when the actor has already been cast.
 issued.clear()
 for(const l of current)if(recordings[l.key])issued.add(l.id)
 return current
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
