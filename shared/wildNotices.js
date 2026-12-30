// Written notices, advertisements, lost-and-found cards, timetables and letters
// pinned to the noticeboards of the nearest town or two for all 62 wild places.
// Every direction is checked by script against the real roads, shores and towns.
export const wildNotices=[
 // === WEST & NORTHWEST (20) ===
 {
  id:'the-pickerel',towns:['lamp','cairn','west'],kind:'Public Notice',
  head:'Record Pickerel, On View',
  body:'Take the road between West Reach and Lamplighters’ Rest just past Verret’s Grist & Shingle Mill and look up the north ridge above Northwest Bay. Climb the steps if you doubt the length board.',
  by:'A. Dubeau',
  note:'North ridge off the West Reach to Lamplighters’ Rest road, just past Verret’s Mill above Northwest Bay.',
  refs:[{town:'lamp',dir:'west'},{town:'cairn',dir:'north-west'},{town:'west',dir:'north'},{landmark:'Verret’s Grist & Shingle Mill',dir:'west'},{water:'Northwest Bay',dir:'north-west'}]
 },
 {
  id:'after-you',towns:['veil','oak'],kind:'Letter',
  head:'Still Waiting on the Bridge',
  body:'If anyone is heading north-west from Veilwater past Musky Bay, please tell Walter Finch that I have not moved my team and I have laid a parlour floor. A sack of flour would be welcome at the east end of the planks.',
  by:'E. Morissette',
  note:'A one-lane creek crossing north-west of Veilwater, past Musky Bay.',
  refs:[{town:'veil',dir:'north-west'},{town:'oak',dir:'north-west'},{water:'Musky Bay',dir:'north-west'}]
 },
 {
  id:'the-doors',towns:['lamp','cairn'],kind:'Lost & Found',surprise:true,
  head:'Missing Joinery',
  body:'Twenty-three cedar jambs, brass latches and hinges went out of the yard in spring with no order for lumber to frame a wall. A timber cruiser saw upright pine frames standing loose in open grass far north-west past Verret’s Mill and Northwest Bay.',
  by:'Millwright’s Clerk',
  note:'Upright cedar frames and brass latches rumoured in open grass far north-west past Verret’s Mill.',
  refs:[{town:'lamp',dir:'north-west'},{town:'cairn',dir:'north-west'},{water:'Northwest Bay',dir:'north-west'}]
 },
 {
  id:'miss-pells-school',towns:['thorn','veil'],kind:'Notice',
  head:'Term Resumes Monday',
  body:'Pupils from the west shore may leave their horses at the rail a short walk west off Highway 535, north of the unfinished millstone past Jack Lake. The sevens will be heard at nine, rain or shine.',
  by:'N. Pell, Schoolmistress',
  note:'A clearing just west of Highway 535, north of the unfinished millstone past Jack Lake.',
  refs:[{town:'thorn',dir:'west'},{town:'veil',dir:'south-west'},{landmark:'Unfinished Millstone',dir:'north'},{water:'Jack Lake',dir:'west'}]
 },
 {
  id:'the-warm-rock',towns:['lamp','cairn'],kind:'Card',
  head:'Best Stone for a Cool Evening',
  body:'Row south from Lamplighters’ Rest or north-east out of Cairnmarket to the flat granite islet just north-west of the Gull Islands. Sit facing west after sundown and leave the stone as quiet as you found it.',
  by:'Unsigned',
  note:'A flat granite islet north-west of the Gull Islands, south of Lamplighters’ Rest.',
  refs:[{town:'lamp',dir:'south'},{town:'cairn',dir:'north-east'},{water:'Gull Islands',dir:'north-west'}]
 },
 {
  id:'the-steeple',towns:['veil','oak'],kind:'Timetable',
  head:'Sunday Service, High Water',
  body:'Pull north-west across the West Arm past Maskinonge Island to the east edge of Musky Bay until you see copper above the chop. Tie to the belfry rail and mind your oars on the nave sill.',
  by:'Fr. L. Tessier',
  note:'Copper above the water on the east edge of Musky Bay, north-west of Veilwater past Maskinonge Island.',
  refs:[{town:'veil',dir:'north-west'},{town:'oak',dir:'north-west'},{water:'Musky Bay',dir:'east'},{water:'Maskinonge Island',dir:'north-west'}]
 },
 {
  id:'pike-museum',towns:['veil','west'],kind:'Lost & Found',
  head:'Property Recovered From Fish',
  body:'One silver pocket watch, one brass spur and a left boot have been taken from local pike and shelved at the netshed south-west of Black Rock Bay, east of Highway 535. Owners must describe the fish.',
  by:'G. McLachlan',
  note:'A netshed on the granite point south-west of Black Rock Bay, east of Highway 535.',
  refs:[{town:'veil',dir:'west'},{water:'Black Rock Bay',dir:'south-west'}]
 },
 {
  id:'the-tuned-hives',towns:['thorn','oak'],kind:'Advertisement',
  head:'Comb Honey, In Key',
  body:'Walk south out of Thornweir past the old Fireweed Bee Camp and keep going until the spruce begins to hum in thirds. Bring a jar and do not tap the fifth box out of turn.',
  by:'E. Turcotte',
  note:'Sunny bush clearing south of Thornweir past Fireweed Bee Camp, found by the humming.',
  refs:[{town:'thorn',dir:'south'},{town:'oak',dir:'south'},{landmark:'Fireweed Bee Camp',dir:'south-west'}]
 },
 {
  id:'the-gate',towns:['lamp'],kind:'Public Notice',
  head:'Meadow Toll, One Crown',
  body:'Travellers cutting north off Highway 64 past the Sugar-Bush Camp are reminded that the bar across the meadow track is county-stamped. Persons walking round through the daisies will be eyed accordingly.',
  by:'M. Phelan, Collector',
  note:'An open-meadow toll bar north of Highway 64 out of Lamplighters’ Rest, past the Sugar-Bush Camp.',
  refs:[{town:'lamp',dir:'north-west'},{landmark:'The Sugar-Bush Camp',dir:'north'}]
 },
 {
  id:'the-hermits',towns:['veil','oak'],kind:'Receipt',surprise:true,
  head:'Unclaimed Laundry Order',
  body:'Paid in advance: forty paces of braided cotton line and two dozen wooden pegs, addressed to no name far north-west past Musky Bay and north-east of Corduroy Culvert off Highway 535. Carrier left the parcel between two chimneys that do not face each other and came straight home.',
  by:'Dry Goods Clerk',
  note:'Forty paces of clothesline delivered deep in the bush north-west of Musky Bay, north-east of Corduroy Culvert.',
  refs:[{town:'veil',dir:'north-west'},{town:'oak',dir:'north-west'},{landmark:'Corduroy Culvert',dir:'north-east'},{water:'Musky Bay',dir:'north'}]
 },
 {
  id:'cedar-point-ledge',towns:['elm'],kind:'Card',
  head:'Where the West Wind Drops',
  body:'Head south from Elmwatch past the Blazed-Cedar Footbridge to the cedar-shaded granite shelf just west of the French River mouth. Good water for sitting still.',
  by:'Unsigned',
  note:'A flat cedar-shaded granite point south of Elmwatch, just west of the French River.',
  refs:[{town:'elm',dir:'south'},{water:'French River',dir:'west'},{landmark:'Blazed-Cedar Footbridge',dir:'south'}]
 },
 {
  id:'the-dogs-ferry',towns:['veil','west'],kind:'Timetable',
  head:'Narrows Crossing, All Hours',
  body:'Row or walk west from Veilwater to the narrows south-east of Black Rock Bay and west of Deer Bay, where the jetty runs out to the channel. Fare is one piece of bannock, payable to the retriever.',
  by:'C. McIntyre',
  note:'A channel jetty west of Veilwater, south-east of Black Rock Bay.',
  refs:[{town:'veil',dir:'west'},{water:'Black Rock Bay',dir:'south-east'},{water:'Deer Bay',dir:'west'}]
 },
 {
  id:'the-scarecrow-conference',towns:['thorn'],kind:'Minutes',
  head:'Notice of Adjourned Meeting',
  body:'The regular bush assembly south of Thornweir, south-east past Fireweed Bee Camp, will reconvene when the wind shifts. Nine members in straw attended Tuesday and moved to table the crows.',
  by:'T. Charbonneau, Clerk',
  note:'Split-rail clearing deep south of Thornweir, south-east of Fireweed Bee Camp.',
  refs:[{town:'thorn',dir:'south'},{landmark:'Fireweed Bee Camp',dir:'south-east'}]
 },
 {
  id:'the-waiting-room',towns:['thorn','veil'],kind:'Timetable',
  head:'Sturgeon Falls Local, Delayed',
  body:'Passengers west of Thornweir will find the waiting room a short bush walk west of Highway 535 and the unfinished millstone, south-west of Jack Lake. Pasteboard tickets are still punched on the hour.',
  by:'G. Tattersall, Agent',
  note:'A railway waiting room in the spruce west of Highway 535 and the unfinished millstone.',
  refs:[{town:'thorn',dir:'west'},{town:'veil',dir:'south-west'},{landmark:'Unfinished Millstone',dir:'west'},{water:'Jack Lake',dir:'south-west'}]
 },
 {
  id:'the-lost-mile',towns:['lamp','cairn'],kind:'Public Notice',
  head:'Chainmen Wanted',
  body:'Mile fifteen has still not turned up between Mile fourteen and Mile sixteen on the high granite crest north-west of Cairnmarket and Lamplighters’ Rest, north-east of the old transit cairn. Bring good boots and a straight eye.',
  by:'Y. Dunlop, Surveyor',
  note:'A survey tripod on the granite crest far north-west of Lamplighters’ Rest, north-east of the H.K. Transit Cairn.',
  refs:[{town:'lamp',dir:'north-west'},{town:'cairn',dir:'north-west'},{landmark:'H.K. Transit Cairn',dir:'north-east'}]
 },
 {
  id:'the-porch',towns:['veil','oak'],kind:'Letter',
  head:'Kettle Is On',
  body:'If you are out north-west of Veilwater past Vermilion Creek Mill and north-east of Musky Bay, follow the woodsmoke up to the ridge veranda. There is a swing, three benches, and nobody is counting the hours.',
  by:'A. Simard',
  note:'A wide sitting porch on the ridge north-west of Veilwater, north-east of Musky Bay.',
  refs:[{town:'veil',dir:'north-west'},{town:'oak',dir:'north-west'},{water:'Musky Bay',dir:'north-east'},{landmark:'Vermilion Creek Mill',dir:'north-west'}]
 },
 {
  id:'the-sumac-bank',towns:['elm','west'],kind:'Card',
  head:'Red Sumac Over the River',
  body:'Take the south shore past Elmwatch and west of the Paris Milepost to the granite bank above the wide French River reach. Go late in the afternoon when the water turns brass.',
  by:'Unsigned',
  note:'A sumac-lit granite bank south of Elmwatch, west of the Paris Milepost above the French River.',
  refs:[{town:'elm',dir:'south'},{town:'west',dir:'south'},{landmark:'The Paris Milepost',dir:'west'},{water:'French River',dir:'south-west'}]
 },
 {
  id:'the-beaver-pond',towns:['thorn'],kind:'Notice',
  head:'Quiet Water, Leave the Dam',
  body:'Two hours’ walk south of Thornweir past Fireweed Bee Camp lies a dark pond pooled behind mossy timber. Sit still on the bank and the builder will finish his work in front of you.',
  by:'A Trapper',
  note:'A dark mossy pond south of Thornweir, straight past Fireweed Bee Camp.',
  refs:[{town:'thorn',dir:'south'},{landmark:'Fireweed Bee Camp',dir:'south'}]
 },
 {
  id:'the-fireweed-burn',towns:['thorn','oak'],kind:'Card',
  head:'The Cattail Reach',
  body:'Follow the south-east woods out of Thornweir past Fireweed Bee Camp until the spruce opens onto a calm inlet behind tall reeds. Sweetgale smells strongest after rain.',
  by:'Unsigned',
  note:'A calm cattail inlet south-east of Thornweir, past Fireweed Bee Camp.',
  refs:[{town:'thorn',dir:'south-east'},{town:'oak',dir:'south'},{landmark:'Fireweed Bee Camp',dir:'south-east'}]
 },
 {
  id:'still-bay-shelf',towns:['elm'],kind:'Card',
  head:'Flat Rock on the West Reach',
  body:'Keep south out of Elmwatch and west of the Paris Milepost until bare granite slopes clean into deep western water. Bring nothing to read; the pines across the bay are enough.',
  by:'Unsigned',
  note:'A broad bare granite shelf south of Elmwatch, west of the Paris Milepost.',
  refs:[{town:'elm',dir:'south'},{landmark:'The Paris Milepost',dir:'west'}]
 },

 // === NORTH & EAST (20) ===
 {
  id:'grand-nipissing',towns:['crown','white'],kind:'Advertisement',
  head:'The Grand Nipissing, Now Booking',
  body:'Just north-west of Corvenne by Duchesnay Falls: five carpeted landings, brass desk service, and an unobstructed view from every room. Walls expected by autumn.',
  by:'E. Bramble, Desk',
  note:'Above the bluff just north-west of Corvenne, beside Duchesnay Falls.',
  refs:[{town:'crown',dir:'north-west'},{town:'white',dir:'north-east'},{water:'Duchesnay Falls',dir:'south-east'}]
 },
 {
  id:'the-magistrate',towns:['bell','crown'],kind:'Public Notice',
  head:'County Court In Session',
  body:'Travellers on Highway 11 just north of Bellsound are advised that the old loop on the west verge remains under county seal. Trail bread is accepted in lieu of argument.',
  by:'B. Vatcher, Clerk',
  note:'On the old road loop just west of Highway 11, north of Bellsound.',
  refs:[{town:'bell',dir:'north'},{town:'crown',dir:'south-east'}]
 },
 {
  id:'full-size-map',towns:['crown'],kind:'Notice',
  head:'Watch Where You Step',
  body:'The new scale survey of the lake is pegged across the high flat north of Corvenne, north-east of Duchesnay Falls. Whoever trod on Sturgeon Falls on Tuesday is asked to drive the cedar peg back in.',
  by:'O. Calkins, Surveyor',
  note:'A cord-and-pebble survey flat in the bush north of Corvenne, north-east of Duchesnay Falls.',
  refs:[{town:'crown',dir:'north'},{water:'Duchesnay Falls',dir:'north-east'}]
 },
 {
  id:'hatch-and-dispatch',towns:['bell','pine'],kind:'Advertisement',
  head:'Trew & Trew, All Occasions',
  body:'South down Highway 11 out of Bellsound, past Wasi Falls and the February Post, on the west verge under the blue-and-black board. Ring once for Agnes, twice for Walter, and three times if you are unsure.',
  by:'A. & W. Trew',
  note:'A shared clapboard shop just west of Highway 11 south of Bellsound, past Wasi Falls.',
  refs:[{town:'bell',dir:'south'},{town:'pine',dir:'east'},{water:'Wasi Falls',dir:'south'}]
 },
 {
  id:'eastwater',towns:['crown'],kind:'Card',
  head:'Morning Bench',
  body:'Climb north-east out of Corvenne past the North Line Survey Post until two tall spruces lean over a highland pond north of Trout Lake. Best before the sun clears the ridge.',
  by:'Unsigned',
  note:'A still highland pond under two spruces north-east of Corvenne, north of Trout Lake.',
  refs:[{town:'crown',dir:'north-east'},{water:'Trout Lake',dir:'north'},{landmark:'North Line Survey Post',dir:'east'}]
 },
 {
  id:'windmill-carousel',towns:['crown'],kind:'Advertisement',
  head:'Rides When the Wind Holds',
  body:'High in the pines north-east of Corvenne, north of Trout Lake and past the Red Crystal Gneiss, twelve painted mounts turn whenever a breeze comes off the ridge. The striped zebra prefers a south wind.',
  by:'M. Snelgrove',
  note:'A wind-turned carousel deep in the highland pines north-east of Corvenne, north of Trout Lake.',
  refs:[{town:'crown',dir:'north-east'},{water:'Trout Lake',dir:'north'},{landmark:'Red Crystal Gneiss',dir:'east'}]
 },
 {
  id:'july-ice',towns:['crown'],kind:'Advertisement',
  head:'January, By the Tray',
  body:'Follow the smell of wet cedar sawdust into the highland bush north-east of Corvenne, north of Trout Lake past the North Line Survey Post. Waxed pine trays provided; bring your own mittens if you are particular.',
  by:'G. Mellish',
  note:'An old icehouse and summer chute in the bush north-east of Corvenne, north of Trout Lake.',
  refs:[{town:'crown',dir:'north-east'},{water:'Trout Lake',dir:'north'},{landmark:'North Line Survey Post',dir:'north-east'}]
 },
 {
  id:'weather-office',towns:['crown'],kind:'Public Notice',
  head:'Official Forecast Posted Daily',
  body:'Yesterday’s wind, rain and barometric pressure are chalked to the exact minute at the timber tower north of Corvenne, north-east of Duchesnay Falls. Tomorrow remains under advisement.',
  by:'C. Pomeroy, Observer',
  note:'A wind tower and chalk slate in the bush north of Corvenne, north-east of Duchesnay Falls.',
  refs:[{town:'crown',dir:'north'},{water:'Duchesnay Falls',dir:'north-east'}]
 },
 {
  id:'bears-seat',towns:['rook','ash'],kind:'Notice',surprise:true,
  head:'Evening Performance, Third Row Reserved',
  body:'Footlights are trimmed at dusk north of Highway 17, north-west of Rookhaven past the Post-Rider Box. Patrons are asked to leave the wide end bench on the third row vacant out of courtesy.',
  by:'I. Kinsella',
  note:'A lantern-lit bush stage north-west of Rookhaven, past the Post-Rider Box north of Highway 17.',
  refs:[{town:'rook',dir:'north-west'},{town:'ash',dir:'north'},{landmark:'Post-Rider Box',dir:'north-west'}]
 },
 {
  id:'fireweed-burn',towns:['crown'],kind:'Card',
  head:'The Pink Ridge',
  body:'Strike north-west from Corvenne, north of Highway 17 and north-east of Granite Baseline Camp, until the high rock drops straight to a bright highland lake. The whole slope comes up rose in summer.',
  by:'Unsigned',
  note:'A wildflower ridge overlooking a highland lake north-west of Corvenne, north of Highway 17.',
  refs:[{town:'crown',dir:'north-west'},{landmark:'Granite Baseline Camp',dir:'north-east'}]
 },
 {
  id:'beaver-pond',towns:['salt'],kind:'Card',
  head:'Dusk at the North Pond',
  body:'Walk north-east from Brinecourt, north past Highway 17 and the Camp on Wheels, to the quiet spruce pond tucked above Dutrisac’s Bay. Sit on the low bench without talking and watch the line of bubbles.',
  by:'Unsigned',
  note:'A quiet spruce pond north-east of Brinecourt, north of Highway 17 and the Camp on Wheels.',
  refs:[{town:'salt',dir:'north-east'},{landmark:'Camp on Wheels',dir:'north'},{water:'Dutrisac’s Bay',dir:'north'}]
 },
 {
  id:'noon-ghost',towns:['rook','ash'],kind:'Notice',surprise:true,
  head:'Sharp At Twelve',
  body:'Anyone driving Highway 17 just north-west of Rookhaven, half a kilometre west of McIvor Homestead, is asked to slow by the whitewashed stone on the south verge at noon. A brass lantern is kept burning so nobody misses it.',
  by:'E. Burbidge',
  note:'A whitewashed stone and brass lantern on the south verge of Highway 17, just west of McIvor Homestead.',
  refs:[{town:'rook',dir:'north-west'},{town:'ash',dir:'north'},{landmark:'McIvor Homestead',dir:'west'}]
 },
 {
  id:'listening-poles',towns:['white','rook','crown'],kind:'Letter',
  head:'The Wire Is Singing Again',
  body:'Walk a few paces north off Highway 17 between Rookhaven and Corvenne, east of Beaucage Point and north of White Stair, when a west wind is up. Press an ear to the west cedar pole before you say a word.',
  by:'S. Gowdy',
  note:'Five cedar poles strung with humming wire just north of Highway 17, east of Beaucage Point.',
  refs:[{town:'white',dir:'north'},{town:'rook',dir:'east'},{town:'crown',dir:'west'},{water:'Beaucage Point',dir:'east'}]
 },
 {
  id:'standing-argument',towns:['bell'],kind:'Public Notice',
  head:'Witnesses Required, Both Sides',
  body:'Two cabins stand east of Highway 11 south of Bellsound, past Wasi Falls and the February Post, over one disputed cedar stump. Bring a pocket pebble and inspect the chalk string before deciding which porch is right.',
  by:'P. Pratt & A. Pratt',
  note:'Two opposing cabins just east of Highway 11 south of Bellsound, past the February Post.',
  refs:[{town:'bell',dir:'south'},{water:'Wasi Falls',dir:'south'},{landmark:'The February Post',dir:'south'}]
 },
 {
  id:'lost-milestone',towns:['bell','pine'],kind:'Lost & Found',
  head:'Stone Facing Wrong Way',
  body:'A county milestone sits on the north verge of Highway 654 between Bellsound and Pinefast, south-east of Lighthouse Beach, pointing squarely into a spruce swamp. Three men have tried to turn it; the stone is heavier than it looks.',
  by:'C. Verrall',
  note:'A wayward granite milestone on the north verge of Highway 654, south-east of Lighthouse Beach.',
  refs:[{town:'bell',dir:'south-west'},{town:'pine',dir:'east'},{water:'Lighthouse Beach',dir:'south-east'}]
 },
 {
  id:'sun-shelf',towns:['pine','white'],kind:'Card',
  head:'Afternoon Granite',
  body:'Walk or pull north out of Pinefast, just south of Lonely Island and west of Hinchberger Bay, to the warm shore rock facing open water. Still holds heat an hour past tea.',
  by:'Unsigned',
  note:'A warm flat granite shore north of Pinefast, south of Lonely Island.',
  refs:[{town:'pine',dir:'north'},{town:'white',dir:'south'},{water:'Lonely Island',dir:'south'}]
 },
 {
  id:'spruce-mirror',towns:['crown'],kind:'Card',
  head:'Still Water Under Spruce',
  body:'Past the North Line Survey Post, north-east of Corvenne and north of Trout Lake, a small dark tarn holds the whole western sky without a ripple. Easy to walk right past if you are hurrying.',
  by:'Unsigned',
  note:'A dark highland tarn north-east of Corvenne, north of Trout Lake past the North Line Survey Post.',
  refs:[{town:'crown',dir:'north-east'},{water:'Trout Lake',dir:'north'},{landmark:'North Line Survey Post',dir:'north-east'}]
 },
 {
  id:'quiet-choir',towns:['bell'],kind:'Notice',
  head:'Rehearsal, Attendance Book Open',
  body:'Turn east off Highway 11 deep south of Bellsound past the February Post and Wasi Falls and listen for four iron chimes in the pines. Singing is optional; standing at the back counts.',
  by:'D. Fawcett',
  note:'An open pine pavilion with four iron chimes east of Highway 11, south of Wasi Falls.',
  refs:[{town:'bell',dir:'south'},{water:'Wasi Falls',dir:'south'},{landmark:'The February Post',dir:'south'}]
 },
 {
  id:'lone-apple-tree',towns:['pine','tarn'],kind:'Card',
  head:'Fern Point at First Light',
  body:'Follow the shore south-west out of Pinefast, south of Waldemar Island and north-west of Cedar Cove Hideout, to the mossy fern headland. Take a coat if the mist is still on the bay.',
  by:'Unsigned',
  note:'A mossy fern headland south-west of Pinefast, south of Waldemar Island.',
  refs:[{town:'pine',dir:'south-west'},{town:'tarn',dir:'south-east'},{water:'Waldemar Island',dir:'south'}]
 },
 {
  id:'birch-cathedral',towns:['saint','salt'],kind:'Card',
  head:'The Dawn Bench',
  body:'Pull south from Saint Orra or west from Brinecourt to the quiet rocky point just south-east of Bev Island, looking over open water. Best reached before the first steamer wakes the reeds.',
  by:'Unsigned',
  note:'A quiet shore point south of Saint Orra, just south-east of Bev Island.',
  refs:[{town:'saint',dir:'south'},{town:'salt',dir:'west'},{water:'Bev Island',dir:'south-east'}]
 },

 // === SOUTH & THE LAKE (22) ===
 {
  id:'inland-light',towns:['kiln','tarn'],kind:'Notice',
  head:'Notice to Mariners, Bush Division',
  body:'The white tower south-east of Red Kilns and south of Frank’s Bay, north of Lantern-Perch Point, continues to sweep the pines from dusk to dawn. No vessel has struck the ridge since it opened.',
  by:'M. Oakes, Keeper',
  note:'A turning white lighthouse tower in the bush south-east of Red Kilns, south of Frank’s Bay.',
  refs:[{town:'kiln',dir:'south-east'},{town:'tarn',dir:'west'},{water:'Frank’s Bay',dir:'south'},{landmark:'Lantern-Perch Point',dir:'north'}]
 },
 {
  id:'mary-bright',towns:['drift'],kind:'Wanted',
  head:'Deckhands, Dry Berths',
  body:'Articles are open aboard the steamer south of Driftwood, south-west past Birch Easel Point and north of the Chaudière Rapids. Follow the coal smoke through the red pines; no swimming required.',
  by:'Capt. O. Pringle',
  note:'Funnel smoke in the red pines south of Driftwood, north of Chaudière Rapids.',
  refs:[{town:'drift',dir:'south'},{water:'Chaudière Rapids',dir:'north'},{landmark:'Birch Easel Point',dir:'south-west'}]
 },
 {
  id:'pine-ballroom',towns:['kiln'],kind:'Notice',surprise:true,
  head:'One Partner Short',
  body:'A maple floor and an upright piano await four tall pines deep south of Red Kilns, west of Bass Lake and south-east of Sooty Point. Come after dark if you know a waltz; clean boots preferred.',
  by:'B. Cowl & M. Finlay',
  note:'Four tall pines and a laid maple floor deep south of Red Kilns, west of Bass Lake.',
  refs:[{town:'kiln',dir:'south'},{water:'Bass Lake',dir:'west'},{landmark:'Sooty Point',dir:'south-east'}]
 },
 {
  id:'slow-echo',towns:['kiln','tarn'],kind:'Card',surprise:true,
  head:'If You Shout Today, Come Back Tomorrow',
  body:'Far south of Red Kilns and south-west of Tarnmouth, just south of Bass Lake, a sheer granite face keeps whatever you say to it until the sun comes round again. Chalk your hour on the post.',
  by:'A. Pledger',
  note:'A sheer rock wall south of Bass Lake, far south of Red Kilns and south-west of Tarnmouth.',
  refs:[{town:'kiln',dir:'south'},{town:'tarn',dir:'south-west'},{water:'Bass Lake',dir:'south'}]
 },
 {
  id:'black-pool',towns:['drift'],kind:'Card',
  head:'Flat Stones by the Cedars',
  body:'Push south of Driftwood past Harrow Cove toward the water north of the Chaudière Rapids and east of the French River until dark water lies dead calm under cedar boughs. Good skimming stones along the edge.',
  by:'Unsigned',
  note:'Dark sheltered water under cedars south of Driftwood, north of Chaudière Rapids.',
  refs:[{town:'drift',dir:'south'},{water:'Chaudière Rapids',dir:'north'}]
 },
 {
  id:'portage-constable',towns:['drift'],kind:'Public Notice',
  head:'Hat Inspection, South Portage',
  body:'All canoes landing south of Driftwood, north-east of the Chaudière Rapids and south-west of Birch Easel Point, must present headgear at the red hut for weighing. Duty stands at one crown.',
  by:'V. Hesketh, Constable',
  note:'A red portage hut south of Driftwood, north-east of Chaudière Rapids.',
  refs:[{town:'drift',dir:'south'},{water:'Chaudière Rapids',dir:'north-east'},{landmark:'Birch Easel Point',dir:'south-west'}]
 },
 {
  id:'six-oclock-cow',towns:['kiln','drift'],kind:'Timetable',
  head:'Evening Crossing, Six Sharp',
  body:'Row south-west from Red Kilns or south-east from Driftwood to the whitewashed dairy island on the north-west side of Hunters Bay. Be clear of the narrows at six, when Daisy comes home by water.',
  by:'R. Dunning',
  note:'A whitewashed dairy island on the north-west edge of Hunters Bay, between Red Kilns and Driftwood.',
  refs:[{town:'kiln',dir:'south-west'},{town:'drift',dir:'south-east'},{water:'Hunters Bay',dir:'north-west'}]
 },
 {
  id:'lantern-lilies',towns:['elm','drift'],kind:'Letter',surprise:true,
  head:'Lights on the Quiet Bend',
  body:'If you drift south from Elmwatch to the sheltered cove just east of the French River channel after dusk, do not mistake the small floating lights for a boat. Whoever keeps the shore lamp there prefers a quiet oar.',
  by:'A River Pilot',
  note:'A sheltered cove just east of the French River channel south of Elmwatch, glowing softly after dark.',
  refs:[{town:'elm',dir:'south'},{town:'drift',dir:'south-west'},{water:'French River',dir:'east'}]
 },
 {
  id:'bathtub-regatta',towns:['drift'],kind:'Notice',
  head:'Annual Tin-Tub Rules & Entries',
  body:'Competitors pull south from Driftwood to the flagged island jetty south-west of Wigwam Bay, just short of Birch Easel Point. Please allow twenty minutes to read the rules before launching.',
  by:'C. Armitage, Steward',
  note:'A flagged island jetty south of Driftwood, south-west of Wigwam Bay.',
  refs:[{town:'drift',dir:'south'},{water:'Wigwam Bay',dir:'south-west'},{landmark:'Birch Easel Point',dir:'north-west'}]
 },
 {
  id:'heron-island',towns:['saint','salt'],kind:'Card',
  head:'Heron Point',
  body:'Row south from Saint Orra or west from Brinecourt to the pale granite island point just south-east of the McLeod Islands. Step softly and the tall grey fisherman will stay on the shoal.',
  by:'Unsigned',
  note:'A pale granite island point south-east of the McLeod Islands, between Saint Orra and Brinecourt.',
  refs:[{town:'saint',dir:'south'},{town:'salt',dir:'west'},{water:'McLeod Islands',dir:'south-east'}]
 },
 {
  id:'birch-tarn',towns:['kiln','tarn'],kind:'Card',
  head:'Ring of White Bark',
  body:'Deep in the south bush past Red Kilns and south-west of Bass Lake lies a small green tarn ringed tight in birch. The water stays cold through August.',
  by:'Unsigned',
  note:'A green birch-ringed tarn deep south of Red Kilns, south-west of Bass Lake.',
  refs:[{town:'kiln',dir:'south'},{town:'tarn',dir:'south-west'},{water:'Bass Lake',dir:'south-west'}]
 },
 {
  id:'half-bridge',towns:['elm','west'],kind:'Public Notice',
  head:'Subscription Open, Far Half',
  body:'The timber crossing south of Elmwatch, west of the French River and south-west of the Blazed-Cedar Footbridge, is now complete as far as the middle of the river. Donations toward the second half are taken in the bridge box.',
  by:'L. Spicer, Treasurer',
  note:'An unfinished timber bridge south of Elmwatch, west of the French River.',
  refs:[{town:'elm',dir:'south'},{town:'west',dir:'south-east'},{water:'French River',dir:'west'},{landmark:'Blazed-Cedar Footbridge',dir:'south-west'}]
 },
 {
  id:'foghorn-point',towns:['kiln'],kind:'Notice',
  head:'Signal Point, Crank Tested Daily',
  body:'Walk or pull south out of Red Kilns past Burnt Island to the high east rock overlooking the south shoals. Give the brass horn a fair turn when mist sits on the channel.',
  by:'E. Naylor',
  note:'A signal cabin and brass crank-horn on the headland south of Red Kilns, south of Burnt Island.',
  refs:[{town:'kiln',dir:'south'},{water:'Burnt Island',dir:'south'}]
 },
 {
  id:'ice-out-post',towns:['drift'],kind:'Wager',
  head:'April Breakup Pool, One Crown',
  body:'Look for the yellow flag on the rocks south-east of Driftwood, south of Wigwam Bay and north-west of Weedy Bay Spearers. Entries close when the copper wire pulls tight.',
  by:'S. Galt',
  note:'A yellow flag and ledger desk on the island rocks south-east of Driftwood, south of Wigwam Bay.',
  refs:[{town:'drift',dir:'south-east'},{water:'Wigwam Bay',dir:'south'},{landmark:'Weedy Bay Spearers',dir:'north-west'}]
 },
 {
  id:'cinder-tarn',towns:['kiln'],kind:'Card',
  head:'After the Old Fire',
  body:'Walk far south out of Red Kilns past Sooty Point and south-west of Bass Lake where silver snags and tall magenta fireweed ring a dark highland tarn. Quietest at dusk.',
  by:'Unsigned',
  note:'A fireweed-ringed highland tarn far south of Red Kilns, south-west of Bass Lake.',
  refs:[{town:'kiln',dir:'south'},{water:'Bass Lake',dir:'south-west'},{landmark:'Sooty Point',dir:'south'}]
 },
 {
  id:'lone-apple',towns:['drift'],kind:'Card',
  head:'Green Windfalls',
  body:'Miles south of Driftwood in the timber south-east of Chaudière Rapids, one orchard tree stands beside a bush pond with no chimney in sight. The fruit is tart enough to wake a sleeper.',
  by:'Unsigned',
  note:'A single orchard tree by a bush pond far south of Driftwood, south-east of Chaudière Rapids.',
  refs:[{town:'drift',dir:'south'},{water:'Chaudière Rapids',dir:'south-east'}]
 },
 {
  id:'beaver-dusk',towns:['elm'],kind:'Card',
  head:'Alder Chips on the West Bend',
  body:'Follow the shore far south of Elmwatch, west past the Paris Milepost and south-west of the French River mouth, to the dark backwater where fresh chips float along the reeds. Best watched at dusk.',
  by:'Unsigned',
  note:'A dark beaver backwater south of Elmwatch, west of the Paris Milepost.',
  refs:[{town:'elm',dir:'south'},{landmark:'The Paris Milepost',dir:'west'},{water:'French River',dir:'south-west'}]
 },
 {
  id:'lending-raft',towns:['ash','rook','kiln'],kind:'Timetable',surprise:true,
  head:'Overdue Books, Open Water',
  body:'Borrowers south of Ashen Spit and north-east of Red Kilns are reminded that the red-and-cream awning drifts with the wind past Cockburn Island. Hail from a skiff and stamp the ledger yourself.',
  by:'Lake Lending Committee',
  note:'A floating book raft under a red-and-cream awning drifting on open water south of Ashen Spit.',
  refs:[{town:'ash',dir:'south'},{town:'rook',dir:'south'},{town:'kiln',dir:'north-east'},{water:'Cockburn Island',dir:'south-east'}]
 },
 {
  id:'mr-amory',towns:['kiln','salt','ash'],kind:'Lost & Found',surprise:true,
  head:'If Found Drifting, Do Not Wake',
  body:'A green skiff with shipped oars and a straw hat is often seen idling off the north-west side of Iron Island, between Red Kilns and Brinecourt. Leave a note in chalk on the oar blade if you need him.',
  by:'Mrs. Amory',
  note:'A green skiff drifting with shipped oars off the north-west side of Iron Island.',
  refs:[{town:'kiln',dir:'north-west'},{town:'salt',dir:'south-east'},{town:'ash',dir:'south-west'},{water:'Iron Island',dir:'north-west'}]
 },
 {
  id:'tide-table',towns:['saint','lamp'],kind:'Timetable',
  head:'Freshwater Tides, Four Daily',
  body:'Revised flood and ebb tables are chalked daily at the narrow white office south of Saint Orra, just south-west of Snake Island. Skeptics are invited to inspect the painted stick in the shallows.',
  by:'B. Baines',
  note:'A narrow white tide office on the island south of Saint Orra, south-west of Snake Island.',
  refs:[{town:'saint',dir:'south'},{town:'lamp',dir:'east'},{water:'Snake Island',dir:'south-west'}]
 },
 {
  id:'singing-bar',towns:['drift','kiln'],kind:'Notice',
  head:'West Wind Needed',
  body:'Walk or pull south-east from Driftwood or west from Red Kilns to the low granite shelf west of Hunters Bay, just north of Weedy Bay Spearers. When a west breeze crosses the wet rock, tap the three cedar stakes in order.',
  by:'A. Truelove',
  note:'A singing granite shelf south-east of Driftwood, west of Hunters Bay.',
  refs:[{town:'drift',dir:'south-east'},{town:'kiln',dir:'west'},{water:'Hunters Bay',dir:'west'},{landmark:'Weedy Bay Spearers',dir:'north'}]
 },
 {
  id:'reed-mirror',towns:['drift','elm'],kind:'Card',
  head:'Still Water Below the Rapids',
  body:'Carry or paddle far south of Driftwood to the sheltered channel just south-west of the Chaudière Rapids and east of the Paris Milepost. Only the tips of the reeds move there.',
  by:'Unsigned',
  note:'Wide mirror-calm water far south of Driftwood, south-west of Chaudière Rapids.',
  refs:[{town:'drift',dir:'south'},{town:'elm',dir:'south'},{water:'Chaudière Rapids',dir:'south-west'},{landmark:'The Paris Milepost',dir:'east'}]
 },
 {
  id:'chaudiere-gong',towns:['elm','cairn'],kind:'Public Notice',
  head:'One Bang for Fog, Two for Supper',
  body:'Boats feeling their way along the bare headland north-east of Elmwatch are asked to strike the pan and listen for the echo. Whoever keeps striking it at noon is asked to bring his own beans.',
  by:'The Camp Cook',
  note:'A very large frying pan on the headland north-east of Elmwatch, north of Hay Narrows.',
  refs:[{town:'elm',dir:'north-east'},{town:'cairn',dir:'south-east'},{water:'Hay Narrows',dir:'north'}]
 },
 {
  id:'decoy-committee',towns:['bell','pine'],kind:'Minutes',
  head:'Callander Decoy Board, Annual Sitting',
  body:'Seven members were present on the shore just west of Lighthouse Beach, and all seven nodded. The motion to fly south was carried and nobody moved.',
  by:'The Chairman, in the hat',
  note:'A committee sits on the shore west of Lighthouse Beach, near Callander Narrows.',
  refs:[{town:'bell',dir:'south-west'},{town:'pine',dir:'north-east'},{water:'Lighthouse Beach',dir:'west'}]
 },
 {
  id:'net-float-chime',towns:['kiln','tarn'],kind:'Card',
  head:'Found: Eleven Glass Floats',
  body:'The owner may have them back if he can hang them so they sound any better. They are on two white roots by the South Bay water, south of Red Kilns and west of Frank’s Bay.',
  by:'Unsigned',
  note:'Eleven glass floats hang and ring on the South Bay shore, south of Red Kilns.',
  refs:[{town:'kiln',dir:'south'},{water:'Frank’s Bay',dir:'west'},{landmark:'Foghorn Point',dir:'south-east'}]
 },
 {
  id:'up-ended-skiff',towns:['drift','elm'],kind:'Notice',
  head:'The Correct Time, Free of Charge',
  body:'Set your watch by the skiff that stands on her tail between Driftwood and Elmwatch, on the shore by Coté Bay. If the shadow is wet, pull harder.',
  by:'Lake Nipissing Sundial',
  note:'A red and white skiff stands upright on the shore by Coté Bay.',
  refs:[{town:'drift',dir:'west'},{town:'elm',dir:'east'},{water:'Coté Bay',dir:'west'}]
 },
 {
  id:'weather-stone',towns:['pine','bell'],kind:'Township Notice',
  head:'Weather, Reliable',
  body:'The township hangs its weather from a red frame on the long lonely road beyond Trapper Creek. Wet means rain, swinging means wind, and if it is gone please do not come into the office about it.',
  by:'The Township Clerk',
  note:'The weather hangs from a red frame on the lonely road beyond the Raccoon’s Deadfall.',
  refs:[{town:'pine',dir:'south-east'},{town:'bell',dir:'south'},{landmark:'The Raccoon’s Deadfall',dir:'south'}]
 },
 {
  id:'trestle-handcar',towns:['salt','saint'],kind:'Railway Notice',
  head:'Handcar, One, Needs Two',
  body:'The section handcar on the High Trestle north of Brinecourt goes out over the lake and back if both people pump. If one of you only waves, it does not count.',
  by:'The Section Foreman',
  note:'A railway trestle runs out over the lake north of Brinecourt, with a handcar for two.',
  refs:[{town:'salt',dir:'north'},{town:'saint',dir:'east'}]
 },
 {
  id:'fallen-pine-saw',towns:['salt','saint'],kind:'Road Notice',
  head:'Road Closed by One Pine',
  body:'The bush road north of Brinecourt is shut until somebody saws the tree. The saw is already in it, and so was my cousin’s patience.',
  by:'H. Beaudoin, Sawyer',
  note:'A great pine lies across the bush road north of Brinecourt, with a two-handed saw in it.',
  refs:[{town:'salt',dir:'north'},{town:'saint',dir:'east'}]
 }
]

export const wildNoticeById=new Map(wildNotices.map(n=>[n.id,n]))
export const billsFor=townId=>wildNotices.filter(n=>n.towns.includes(townId))
