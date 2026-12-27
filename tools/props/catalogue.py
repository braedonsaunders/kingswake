"""What goes into the prop library. Sizes are metres."""
def s(src,tris=1200,px=512,**k):return dict(src and {'from':src},tris=tris,px=px,**k)
SCANS={
 # Storage
 'barrel':s('wine_barrel_01',1700,1024),
 'keg':s('wooden_barrels_01',1500,512,nodes=['wooden_barrels_01_barrel01']),
 'crate':s('wooden_crate_02',1500,1024),'case':s('wooden_crate_01',1500,1024),
 'chest':s('treasure_chest',4200,1024),
 'bucket':s('wooden_bucket_01',1300),'tub':s('wooden_bucket_02',1500),
 'basket':s('wicker_basket_01',2200),
 # Light
 'lantern':s('wooden_lantern_01',2200,glow=('glass',)),
 'chandelier':s('lantern_chandelier_01',4200,1024,glow=('glass','flame','bulb')),
 'candelabra':s('brass_candleholders',2600,nodes=['brass_candleholder_01'],glow=('flame',)),
 'candlestick':s('wooden_candlestick',900,256),
 'firepit':s('stone_fire_pit',1500,1024),
 # Table
 'goblet':s('brass_goblets',900,256,nodes=['brass_goblet_01']),'chalice':s('brass_goblets',900,256,nodes=['brass_goblet_02']),
 'beaker':s('brass_goblets',900,256,nodes=['brass_goblet_03']),
 'dish':s('wooden_bowl_02',700,256),'spoon':s('wooden_spoon',400,256),
 'board':s('wooden_cutting_board',300,256),'platter':s('carved_wooden_plate',700,256),
 'cauldron':s('brass_pot_01',1100),'stockpot':s('brass_pot_02',1000),'pan':s('brass_pan_01',900),
 'apple':s('food_apple_01',420,256),
 'pear':s('food_pears_asian_01',420,256,nodes=['food_pears_asian_01_a']),'onion':s('yellow_onion',420,256),'lemon':s('lemon',360,256),
 'potato':s('sweet_potato',360,256),
 'vase':s('ceramic_vase_01',1100,256),'jar':s('ceramic_vase_02',1100,256),
 'planter':s('planter_pot_clay',700,256),'pot':s('ceramic_pot',1000),
 # Furniture
 'table':s('WoodenTable_01',700,1024),'desk':s('WoodenTable_03',1600),'trestle':s('wooden_table_02',190,1024),
 'roundtable':s('round_wooden_table_01',2000,1024),'sidetable':s('round_wooden_table_02',1100),
 'stool':s('wooden_stool_01',1300),'chair':s('WoodenChair_01',3000),'bench':s('painted_wooden_bench',600),
 'bed':s('GothicBed_01',4200,1024),'cabinet':s('GothicCabinet_01',3400,1024),'commode':s('GothicCommode_01',1700),
 'bookshelf':s('wooden_bookshelf_worn',2600,1024),
 'spinning':s('spinning_wheel_01',4200),'clock':s('vintage_grandfather_clock_01',2400,drop=('glass',)),
 'books':s('book_encyclopedia_set_01',2400,512),
 'frame':s('fancy_picture_frame_01',600),
 # Tools and arms
 'axe':s('wooden_axe_02',3000,1024),'hatchet':s('hatchet',1700),'pick':s('picke_dirty_01',3000,1024),'spade':s('rusted_spade_01',3000,1024),
 'hammer':s('cross_pein_hammer',1800,1024),
 'saw':s('handsaw_wood',900),'plane':s('hand_plane_no4',1500),'vice':s('bench_vice_01',1500),'trowel':s('trowel_01',700,256),
 'ladder':s('wooden_ladder_02',1500),'broom':s('wooden_broom',1500,256),'can':s('watering_can_metal_01',1500),
 'sword':s('antique_estoc',3000,1024),'dagger':s('ornate_medieval_dagger',1100,256,nodes=['ornate_medieval_dagger']),
 'mace':s('ornate_medieval_mace',1900),'warhammer':s('ornate_war_hammer',1500),'shield':s('kite_shield',3000,1024),
 'sabre':s('wooden_handle_saber',2600,1024),'compass':s('seadogs_compass',2200,drop=('glass',)),
 'cannon':s('cannon_01',5200,1024),
 # Street and stone
 'door':s('large_castle_door',3200,1024),'gate':s('large_iron_gate',5200,1024),
 'statue':s('gothic_statue',5200,1024),'bust':s('marble_bust_01',2600),'lion':s('lion_head',2600),'horse':s('horse_statue_01',2200),
 'whale':s('bronze_whale_statue',2000),
 'trough':s('planter_box_01',1700),'planterbox':s('planter_box_03',2400),
 'boulder1':s('namaqualand_boulder_03',2600,1024),'boulder2':s('namaqualand_boulder_04',2600,1024),'boulder3':s('boulder_01',2600,1024),
 'boulder4':s('namaqualand_boulder_02',2200,1024),
 'stone1':s('rock_07',420,512),'stone2':s('namaqualand_boulder_05',900,512),
 'stump':s('tree_stump_01',2600,1024),'deadwood':s('dead_tree_trunk_02',3200,1024),
}
# Generated from one picture. The camera looked down on them, so the builder
# stands each one back up; give 'level' in degrees where it guesses wrong.
MADE={
 'bottle':dict(size=.31,axis='y',tris=700,px=256),'bowl':dict(size=.27,tris=800,px=256),'pitcher':dict(size=.27,axis='y',tris=1300),
 'plates':dict(size=.27,tris=900,px=256),
 'jug':dict(size=.25,axis='y',tris=1100),'pewter':dict(size=.3,tris=1300),'amphora':dict(size=.92,axis='y',tris=1300),'torch':dict(size=.6,axis='y',tris=700,px=256),
 'wheelbarrow':dict(size=1.75,tris=2600),'wagon':dict(size=3.1,tris=4200,px=1024),'hay':dict(size=1.1,tris=1400),'urnflowers':dict(size=1.0,axis='y',tris=2600),
 'apples':dict(size=.42,tris=1500),'onions':dict(size=.3,tris=900,px=256),'handbasket':dict(size=.42,tris=1700),'flowers':dict(size=.42,tris=1700),
 'dog':dict(size=.62,axis='y',tris=2200),'goose':dict(size=.68,axis='y',tris=1500),'crow':dict(size=.4,tris=1100,px=256),
 'trophy':dict(size=1.05,axis='y',tris=2400,ground=False),
 'gold':dict(size=.3,tris=900,px=256),'round':dict(size=.78,tris=1300),'quiver':dict(size=.7,axis='y',tris=1200,px=256),
 'pelt':dict(size=1.2,tris=1300),'figurehead':dict(size=1.5,axis='y',tris=4200,px=1024),'eagle':dict(size=1.1,axis='y',tris=3000,px=512),
 'tankard':dict(size=.17,axis='y',tris=1100),'mug':dict(size=.13,axis='y',tris=900),
 'loaf':dict(size=.27,tris=700),'batard':dict(size=.36,tris=700),'cheese':dict(size=.32,tris=600),
 'ham':dict(size=.62,tris=900,ground=False),'chicken':dict(size=.36,tris=1300),'pie':dict(size=.3,tris=900),'stew':dict(size=.22,tris=900),
 'cabbage':dict(size=.26,tris=900),'pumpkin':dict(size=.36,tris=900),'carrots':dict(size=.36,tris=1100),'turnips':dict(size=.34,tris=1100),
 'garlic':dict(size=.62,axis='y',tris=1500,ground=False),'herbs':dict(size=.5,axis='y',tris=1500,ground=False),
 'sack':dict(size=.86,axis='y',tris=1400),'grain':dict(size=.66,axis='y',tris=1400),
 'coil':dict(size=.7,tris=1900),'netheap':dict(size=1.1,tris=4200,keep=.00002),'trap':dict(size=.72,tris=2400),'fishbasket':dict(size=.68,tris=2600),
 'grindstone':dict(size=1.15,tris=2400),
 'scale':dict(size=.52,axis='y',tris=1900),
 'hourglass':dict(size=.26,axis='y',tris=1300),
 'tomes':dict(size=.3,tris=900),'scrolls':dict(size=.4,tris=1100),'inkwell':dict(size=.26,axis='y',tris=900,px=256),
 'helmet':dict(size=.36,tris=1100),'bedroll':dict(size=.62,tris=1100),'backpack':dict(size=.62,axis='y',tris=1600),
 'gull':dict(size=.44,tris=1300),'cat':dict(size=.42,axis='y',tris=1500),'hen':dict(size=.4,axis='y',tris=1300),
 'fishskull':dict(size=1.0,tris=5200,px=1024),'loon':dict(size=.8,tris=2200),'turtle':dict(size=.4,tris=1700),'owl':dict(size=.42,axis='y',tris=1900),
 'wilson':dict(size=.34,tris=900),'lute':dict(size=.86,tris=2600),'loonsign':dict(size=1.6,tris=2600,px=1024),
 'woodpile':dict(size=.95,tris=1700),'bolts':dict(size=.52,tris=900),
}
FISH={
 'trout':dict([('from','trout_1.png')],size=.52),'perch':dict([('from','perch_1.png')],size=.3),
 'pike':dict([('from','pike_1.png')],size=.78),'herring':dict([('from','herring_1.png')],size=.32,px=256),
}
# Staves, slats and wicker: reduced as one closed skin, not board by board.
for name in 'barrel keg tub bucket basket sidetable commode desk trough planterbox lantern shield can'.split():SCANS[name]['solid']=True
