"""What there is to wear. src: the garment of the MakeHuman community it is cut
from (CC0 and CC-BY, see public/folk/CREDITS.md). slot: whose dye it takes.
also: parts of it, by size, that take another. pic: grey keeps only the light and
shade of its own picture, own keeps the picture, none has nothing worth keeping."""
import numpy as np
def _light(c):return c.mean(-1)>.30
def _trim(c):return (abs(c[...,0]-c[...,2])>.03)&(c.max(-1)>.05)
def _sewn(c):return c[...,1]>.12
CLOSET=dict(
 shirt=dict(src='elvs_male_shirt_untucked_bd1',kind='top',slot='top',weave='linen',pic='none',label='Linen shirt',most=5600),
 smock=dict(src='elvs_male_boho_top1',kind='top',slot='top',weave='linen',pic=_trim,label='Smock'),
 gansey=dict(src='toigo_fisherman_sweater',kind='top',slot='top',weave='knit',contrast=1.1,label='Gansey',lift=.002),
 cable=dict(src='mindfront_knitted_sweater_01',kind='top',slot='top',weave='knit',label='Cable jumper',lift=.002),
 stripes=dict(src='ews_striped_shirt',kind='top',slot='top',weave='linen',pic=_light,wrap=1,fall=(.40,2.42,.014),label='Striped jersey'),
 jacket=dict(src='mindfront_lusekofta',kind='coat',slot='second',weave='wool',flat=1,label='Wool jacket',lift=.004),
 tunic=dict(src='rehmanpolanski_viking_tunic',kind='top',slot='top',weave='leather',contrast=.7,label='Leather tunic',lift=.003),
 robe=dict(src='donitz_monk_robe',kind='gown',slot='top',also=dict(fixed=[4,5,6]),weave='coarse',contrast=.8,most=6500,label='Robe'),
 frock=dict(src='mindfront_cardigan_long_open_front',kind='coat',slot='second',weave='wool',label='Long coat',lift=.007),
 suit=dict(src='mindfront_m_suit_01',kind='suit',slot='top',also=dict(bottom=[1],under=[2]),weave='wool',pic=_light,label='Town suit'),
 overalls=dict(src='male_worksuit01',kind='suit',slot='bottom',also=dict(under=[1]),weave='twill',contrast=.7,label='Overalls'),
 waistcoat=dict(src='male_casualsuit05',kind='suit',slot='top',also=dict(bottom=[1],second=[2,3]),weave='wool',contrast=.55,label='Jacket and waistcoat'),
 blouse=dict(src='punkduck_lace_up_blouse',fit='w',kind='top',slot='top',weave='linen',label='Laced blouse',sex='w'),
 peasant=dict(src='elvs_ruffle_sleeve_peasant_blouse_1',fit='w',kind='top',slot='top',weave='linen',pic='none',label='Peasant blouse',sex='w'),
 bodice=dict(src='toigo_bodice-style_top',fit='w',kind='over',slot='second',weave='wool',flat=1,plain=1,smooth=4,rounds=8,ease=3,snug=.011,iron=(.6,-.3),label='Bodice',lift=.005,sex='w'),
 dress=dict(src='punkduck_medieval_dress',fit='w',kind='gown',slot='bottom',weave='wool',pic=_sewn,label='Festival dress',sex='w'),
 gown=dict(src='mindfront_f_dress_09',fit='w',kind='gown',slot='bottom',weave='wool',label='Gown',most=6500,sex='w'),
 frockdress=dict(loose=.008,src='mindfront_f_dress_03',fit='w',kind='gown',slot='bottom',weave='linen',pic='grey',single=.012,fall=(.12,1.72),label='Day dress',most=6500,sex='w'),
 wintercoat=dict(src='punkduck_winter_coat',fit='w',kind='coat',slot='second',weave='wool',flat=1,label='Belted coat',lift=.008,even=.014,single=.02,sex='w'),
 skirt=dict(src='toigo_long_full_skirt',fit='w',kind='legs',slot='bottom',weave='wool',pic='none',label='Full skirt',lift=.004,sex='w'),
 # Sewn double and with a frill. One layer of it does, and nobody at an anvil has a frill.
 apron=dict(src='elvs_ladies_apron',fit='w',kind='over',slot='second',weave='linen',pic='none',most=5200,drop=[0,2,3,4,6,9,11,12,14,15],smooth=9,iron=(.6,-.42),hug=(.40,.0075),fall=(.17,2.1),label='Apron',lift=.010),
 trousers=dict(src='toigo_wool_pants',kind='legs',slot='bottom',weave='wool',pic='none',label='Wool trousers'),
 breeches=dict(src='rehmanpolanski_viking_pants',kind='legs',slot='bottom',weave='coarse',contrast=.6,label='Breeches'),
 workpants=dict(src='mindfront_male_trousers_1',kind='legs',slot='bottom',weave='twill',contrast=.7,label='Work trousers'),
 riding=dict(src='punkduck_riding_boots',kind='feet',slot='fixed',weave='leather',pic='own',tint=(2.6,1.7,1.1),label='Riding boots',lift=.004),
 boots=dict(src='madmanny_tight_leather_boots',kind='feet',slot='fixed',weave='leather',pic='own',wrap=1,label='Leather boots',lift=.004),
 anklets=dict(src='punkduck_medieval_boots',kind='feet',slot='fixed',weave='leather',pic='own',label='Ankle boots',lift=.003),
 shoes=dict(src='shoes01',kind='feet',slot='fixed',weave='leather',pic='own',label='Brogues',lift=.002),
 clogs=dict(src='toigo_mj_cloth_shoes',fit='w',kind='feet',slot='fixed',weave='leather',pic='own',tint=(2.2,1.5,1.1),label='Strap shoes',sex='w'),
 furboots=dict(src='rehmanpolanski_viking_boots',kind='feet',slot='fixed',weave='leather',pic='own',wrap=1,label='Laced boots',lift=.003),
 # Not to be had at the mirror: armour, which is made and worn for what it stops (shared/armour.js).
 mail=dict(src='rehmanpolanski_viking_tunic',kind='over',slot='second',weave='mail',contrast=.35,label='Riveted coat',lift=.007,arms=1),
 jack=dict(src='mindfront_lusekofta',kind='coat',slot='second',weave='quilt',flat=1,label='Quilted jack',lift=.009,arms=1),
 furcoat=dict(src='mindfront_cardigan_long_open_front',kind='coat',slot='second',weave='fur',flat=1,label='Fur coat',lift=.02,arms=1),
)
