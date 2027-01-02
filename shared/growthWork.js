export const perks={
 gathering:[
  {id:'ironWedge',name:'Read the grain',text:'Make wedges from your pack and dig at grade 2.'},
  {id:'limbCut',name:'Clean split',text:'Limb and split a fallen tree in one stroke.'},
  [{id:'peelLogs',name:'Trunnels',text:'Cut pegs from the branches of each trunk you split.'},
   {id:'stonePins',name:'Knapping',text:'Take a flint from the waste of each outcrop.'}],
  {id:'deepPick',name:'Deep pick',text:'Cut grade 3 rock.'},
  {id:'wedgePull',name:'Pull wedges',text:'Use a wedge only on the last blow.'},
  [{id:'heartCut',name:'Heart cut',text:'Cut an extra plank when splitting white pine.'},
   {id:'seamBar',name:'Native iron',text:'Draw a billet from each mineral seam.'}],
  {id:'fieldLunch',name:'Field lunch',text:'Eat as you work on farm deliveries and hen catches.'},
  {id:'campTools',name:'Field hone',text:'Breaking an outcrop hones your axe and pick for a minute.'}
 ],
 fishing:[
  {id:'ashRod',name:'Ash and brass',text:'Cast with a brass reel and use a copper spoon.'},
  {id:'caneRod',name:'Split cane',text:'Use silk line and fish with a glow jig.'},
  [{id:'slipDrag',name:'Slip the drag',text:'Pay out line to save one snap per fight.'},
   {id:'takeSlack',name:'Quick reel',text:'Recover a loose hook once per fight.'}],
  {id:'fineRod',name:'Kingfisher',text:'Use the long rod with a fine drag and a longer strike.'},
  {id:'cleanHook',name:'Clean hook',text:'A precise strike skips the first run.'},
  [{id:'longNet',name:'Long net',text:'Net fish farther out from shore when alone.'},
   {id:'netPair',name:'Two hands',text:'Fishing beside another angler buys five more seconds to net a fish.'}],
  {id:'secondCast',name:'Second chance',text:'Get another strike if you miss the first bite.'},
  {id:'liftFish',name:'Lift and swing',text:'Land a precisely hooked fish without a net when alone.'}
 ],
 sailing:[
  {id:'dropCloth',name:'Let fly',text:'Furl at once when you order all sail down.'},
  {id:'checkDrift',name:'Snub the cable',text:'Stop sideways drift on dropping anchor.'},
  [{id:'holdHeading',name:'Hold course',text:'Drop anchor to stop turning.'},
   {id:'backWater',name:'Back water',text:'Reverse the oars to furl the sail at once.'}],
  {id:'looseSheet',name:'Loose sheets',text:'Weigh anchor with the sail trim set to follow the wind.'},
  {id:'squareHelm',name:'Midships',text:'Centre the rudder on dropping anchor.'},
  [{id:'reefFast',name:'Reef knots',text:'Cut straight to one third when shortening sail to one.'},
   {id:'oarStart',name:'Pull away',text:'Pull ahead from anchor to set one third sail.'}],
  {id:'stopWay',name:'Short stop',text:'Anchor at walking speed to stop at once.'},
  {id:'spreadCloth',name:'Flying start',text:'Order full sail from anchor to start with half the sail set.'}
 ],
 navigation:[
  {id:'pinBearing',name:'Compass',text:'See the direct bearing to a chart pin.'},
  {id:'pinTime',name:'Log line',text:'See travel time at your present speed.'},
  [{id:'pinKeel',name:'Soundings',text:'Read clearance under your keel at a pin.'},
   {id:'pinPort',name:'Landmarks',text:'See the nearest port and distance from the pin.'}],
  {id:'pinReturn',name:'Homeward',text:'Read the direct bearing back from a pin.'},
  {id:'pinTurn',name:'Make the turn',text:'See how far to turn for the first leg.'},
  [{id:'pinShoal',name:'Lead line',text:'Sample the shallowest depth along the plotted course.'},
   {id:'pinLeg',name:'Long reach',text:'Find the longest leg of your course.'}],
  {id:'pinApproach',name:'Pilot',text:'Read the bearing of your final approach.'},
  {id:'pinBend',name:'Dogleg',text:'Find the sharpest bend and its waypoint.'}
 ],
 salvaging:[
  {id:'longHook',name:'Long hook',text:'Hook wrecks from 60 metres away.'},
  {id:'wreckLinen',name:'Dry canvas',text:'Cut linen from wrecked sails.'},
  [{id:'wreckChain',name:'Cut chain',text:'Make chain shot from wreck anchors.'},
   {id:'wreckGrape',name:'Bag of nails',text:'Pack grape shot from wreck nails.'}],
  {id:'cratePegs',name:'Pry loose',text:'Save the pegs from drifting crates.'},
  {id:'wreckRibs',name:'Spare ribs',text:'Recover ship ribs when you salvage with no repair kits.'},
  [{id:'wreckDress',name:'Medicine chest',text:'Recover dressings from wrecks.'},
   {id:'wreckBar',name:'Strip iron',text:'Lift a billet from each wreck.'}],
  {id:'wreckPatch',name:'Jury sheets',text:'Mend torn rigging on hauling a wreck.'},
  {id:'wreckPump',name:'Salvage pump',text:'Pump the bilge dry on hauling a wreck.'}
 ],
 crafting:[
  {id:'pinBark',name:'Shavings',text:'Weave a strip of coarse cloth from shavings when carving pins.'},
  {id:'honeBoth',name:'Two edges',text:'Honing tools also hones your weapons.'},
  [{id:'castCoal',name:'Bank the kiln',text:'Save forge coal when pouring billets.'},
   {id:'loomRag',name:'Offcuts',text:'Cut a dressing while weaving linen.'}],
  {id:'bladeHone',name:'Keen edge',text:'Making a weapon hones your weapons for three minutes.'},
  {id:'recastPeg',name:'Draw pins',text:'Draw pegs as well as iron when reclaiming stone.'},
  [{id:'powderCase',name:'Proof rounds',text:'Load spare rounds when making gun parts.'},
   {id:'loomThread',name:'Fine thread',text:'Spin linen when weaving rushes.'}],
  {id:'armourLining',name:'Lining',text:'Cut a dressing from the lining of new armour.'},
  {id:'masterPlan',name:'Master plans',text:'An outpost crew fits two pieces per visit when supplies allow.'}
 ],
 shipwright:[
  {id:'bailHull',name:'Bail out',text:'Starting repairs also empties the bilge.'},
  {id:'ropePatch',name:'Rope ends',text:'At anchor, use two linen from your pack for a rig-only repair without kits or ribs.'},
  [{id:'hullPlug',name:'Plug holes',text:'Seal ten points of hull damage as repairs begin.'},
   {id:'rigSplice',name:'Splice lines',text:'Mend twenty points of rigging as repairs begin.'}],
  {id:'woodPatch',name:'Timber patch',text:'At anchor without kits or ribs, mend with six timber from your pack.'},
  {id:'slipBrace',name:'Dry dock',text:'Slipway repairs restore the whole rig at once.'},
  [{id:'seaWood',name:'Running repairs',text:'Use timber for repairs under way too.'},
   {id:'ironPatch',name:'Plate over',text:'Use a billet from your pack instead of timber if short.'}],
  {id:'ribBrace',name:'Sister ribs',text:'Fitting emergency ribs immediately brings a broken hull up to half strength.'},
  {id:'yardKit',name:'Sea chest',text:'Pack a spare repair kit with each new hull or fitting purchase.'}
 ]
}
