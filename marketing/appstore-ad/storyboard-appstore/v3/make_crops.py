# Component crops for ad-v3.html. Source: ../../assets/figma-light (804px wide, 2x Figma).
# Run: python3 v3/make_crops.py  (from storyboard-appstore/)
from PIL import Image, ImageDraw
import os
SRC = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'figma-light')
OUT = os.path.dirname(__file__)
CROPS = {
  'find':    ('home',        (32, 940, 772, 1076)),
  'qhead0':  ('qA',          (20, 140, 784, 345)),
  'qhead1':  ('qB',          (20, 140, 784, 345)),
  'qstem':   ('qA',          (20, 410, 790, 650)),
  'oA':      ('qA',          (32, 678, 772, 778)),
  'oB':      ('qA',          (32, 795, 772, 895)),
  'oBg':     ('qB',          (32, 795, 772, 895)),
  'orest':   ('qA',          (32, 910, 772, 1242)),
  'result':  ('result-base', (32, 250, 772, 620)),
  'expl':    ('expl-open',   (0, 322, 804, 735)),
  'fcq':     ('rm-front',    (20, 385, 790, 515)),
  'fcpeek':  ('rm-front',    (0, 1425, 804, 1530)),
  'fcans':   ('rm-ans',      (0, 350, 804, 700)),
  'fcrate':  ('rm-ans',      (20, 1380, 790, 1520)),
  'banner':  ('profile-ik',  (0, 535, 720, 748)),
}
PILE = ['tb-chf', 'tb-acs', 'tb-ahf', 'tb-cardio', 'expl-open', 'comm-open', 'tb-list1', 'tb-chf-hist']
for name, (f, box) in CROPS.items():
    Image.open(os.path.join(SRC, f + '.png')).convert('RGBA').crop(box).save(os.path.join(OUT, 'c_' + name + '.png'))
for i, f in enumerate(PILE):
    im = Image.open(os.path.join(SRC, f + '.png')).convert('RGB').crop((0, 200, 804, 1000))
    im.save(os.path.join(OUT, 'p_%d.jpg' % i), quality=82)
print('ok', len(CROPS), 'crops,', len(PILE), 'pile cards')
