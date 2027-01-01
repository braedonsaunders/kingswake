"""What there is to wear. src: the garment of the MakeHuman community it is cut
from (CC0 and CC-BY, see public/folk/CREDITS.md). slot: whose dye it takes.
also: parts of it, by size, that take another. pic: grey keeps only the light and
shade of its own picture, own keeps the picture, none uses the weave alone."""
def _trim(c):return (abs(c[...,0]-c[...,2])>.03)&(c.max(-1)>.05)
def _sewn(c):return c[...,1]>.12
# A wool tunic, a padded jack and mail all share the same belt and
# gussets. Their cloth, hem and room for the underlayer differ.
def belted(label,weave,lift,drop=0,arms=False):
 return dict(src='rehmanpolanski_viking_tunic',kind='top',slot='top',weave=weave,pic='none',label=label,lift=lift,hem=drop,arms=arms)

CLOSET=dict(
 shirt=dict(src='toigo_fisherman_sweater',kind='top',slot='top',weave='linen',pic='none',label='Linen shirt',lift=.002),
 smock=dict(src='elvs_male_boho_top1',kind='top',slot='top',weave='linen',pic=_trim,label='Embroidered smock'),
 tunic=belted('Wool tunic','wool',.003,.073),
 gambeson=belted('Padded gambeson','quilt',.006,.031),
 hide=belted('Leather jerkin','leather',.004,-.028),
 robe=dict(src='donitz_monk_robe',kind='gown',slot='top',also=dict(fixed=[4,5,6]),weave='coarse',contrast=.8,most=6500,label='Robe'),
 gown=dict(src='punkduck_medieval_dress',fit='w',kind='gown',slot='bottom',weave='wool',pic=_sewn,label='Wool gown',sex='w'),
 skirt=dict(src='toigo_long_full_skirt',fit='w',kind='legs',slot='bottom',weave='wool',pic='none',label='Full skirt',lift=.004,sex='w'),
 apron=dict(src='elvs_ladies_apron',fit='w',kind='over',slot='second',weave='linen',pic='none',most=5200,drop=[0,2,3,4,6,9,11,12,14,15],smooth=9,iron=(.6,-.42),hug=(.40,.0075),fall=(.17,2.1),label='Apron',lift=.010),
 trousers=dict(src='toigo_wool_pants',kind='legs',slot='bottom',weave='wool',pic='none',label='Wool trousers'),
 breeches=dict(src='rehmanpolanski_viking_pants',kind='legs',slot='bottom',weave='coarse',contrast=.6,label='Breeches'),
 riding=dict(src='punkduck_riding_boots',kind='feet',slot='fixed',weave='leather',pic='none',label='High soft boots',lift=.004),
 boots=dict(src='punkduck_medieval_boots',kind='feet',slot='fixed',weave='leather',pic='own',label='Turnshoes',lift=.003),
 furboots=dict(src='rehmanpolanski_viking_boots',kind='feet',slot='fixed',weave='leather',pic='own',wrap=1,label='Hide boots',lift=.003),
 # The armour rack issues these in the colours of the set.
 mail=belted('Mail hauberk','mail',.007,.065,True),
 jack=belted('Quilted jack','quilt',.009,.047,True),
 furcoat=belted('Fur coat','fur',.014,.084,True),
)
