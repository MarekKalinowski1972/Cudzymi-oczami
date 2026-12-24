# Składa wersję do podglądu jako artefakt: emoji w jednym pliku. Użycie: python3 tools/build-page.py katalog
import os,sys,shutil,json
from PIL import Image
R=os.path.join(os.path.dirname(__file__),'..'); O=sys.argv[1]; shutil.rmtree(O,ignore_errors=True); os.makedirs(O+'/data'); os.makedirs(O+'/lib')
for f in ('app.js','net.js','engine.js','config.js','data/factors.js','data/factors2.js','data/factors3.js','data/factors4.js','data/scenes-solo.js','data/scenes-pair.js','data/scenes-group.js','data/scenes-praca.js','data/scenes-zwiazek.js','data/scenes-mlodzi.js','data/scenes-cialo.js','data/scenes-grupa.js','data/third.js','data/texts.js','lib/qrcode.js'): shutil.copy(R+'/'+f,O+'/'+f)
shutil.copytree(R+'/fonts',O+'/fonts'); L=sorted(os.listdir(R+'/emoji')); w=10; h=-(-len(L)//w); q=176; im=Image.new('RGBA',(w*q,h*q))
for i,f in enumerate(L): im.paste(Image.open(f'{R}/emoji/{f}').convert('RGBA').resize((q,q),Image.LANCZOS),(i%w*q,i//w*q))
im.save(O+'/emoji.webp',quality=84,method=6)
open(O+'/data/sprite.js','w').write('window.SPRITE='+json.dumps(dict(w=w,h=h,i={f[:-5]:i for i,f in enumerate(L)}),separators=(',',':'))+';')
open(O+'/styles.css','w').write(open(R+'/styles.css').read()+f'\n.spr{{background:url(emoji.webp) 0 0/{w*100}% {h*100}% no-repeat}}\n')
open(O+'/config.js','w').write("window.CONFIG = { url: '', key: '', game: 'cudzymi-oczami' };\n")
open(O+'/index.html','w').write(open(R+'/index.html').read().replace('<link rel="icon" href="emoji/proj.webp" type="image/webp">\n','').replace('<script src="engine.js">','<script src="data/sprite.js"></script>\n<script src="engine.js">'))
