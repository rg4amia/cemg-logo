"""Dessine la page de Bible (Louis Segond 1910) posee sur les feuilles du livre 3D."""
import os
from PIL import Image, ImageDraw, ImageFont
ICI = os.path.dirname(os.path.abspath(__file__))
V = ["Allez, faites de toutes les nations des disciples, les baptisant au nom du Père, du Fils et du Saint-Esprit.",
     "Alors il dit à ses disciples : La moisson est grande, mais il y a peu d’ouvriers.",
     "Car Dieu a tant aimé le monde qu’il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu’il ait la vie éternelle.",
     "Il n’y a de salut en aucun autre ; car il n’y a sous le ciel aucun autre nom qui ait été donné parmi les hommes, par lequel nous devions être sauvés.",
     "Je vous donnerai un cœur nouveau, et je mettrai en vous un esprit nouveau.",
     "Car c’est par la grâce que vous êtes sauvés, par le moyen de la foi. Et cela ne vient pas de vous, c’est le don de Dieu."]
W, H = 1400, 2030
im = Image.new('RGB', (W, H), (240, 226, 200)); d = ImageDraw.Draw(im)
F = '/System/Library/Fonts/Supplemental/Georgia.ttf'
f, g = ImageFont.truetype(F, 31), ImageFont.truetype(F, 40)
d.text((W/2, 90), 'LA MOISSON', font=g, fill=(90, 50, 25), anchor='mm')
d.line((130, 130, W-130, 130), fill=(138, 90, 43), width=3)
i = 0
for x0 in (130, W//2+25):
    y, larg = 165, W//2-155
    while y < H-150:
        ligne = str(i % 28 + 1) + ' '
        for mot in V[(i*5+i//6) % 6].split():
            if d.textlength(ligne+mot, font=f) > larg:
                d.text((x0, y), ligne, font=f, fill=(52, 34, 24)); y += 42; ligne = ''
            ligne += mot+' '
        d.text((x0, y), ligne, font=f, fill=(52, 34, 24)); y += 42; i += 1
im.save(os.path.join(ICI, 'page.png'))
