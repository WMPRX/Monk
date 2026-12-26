#!/usr/bin/env python3
"""kunye.py [isim ...] : oyuncu referans sayfasi uretir -> referans/karakterler/<isim>.jpg  (isim verilmezse hepsi)
Oyuncular referans/karakterler/kartlar.json'dan okunur. Yeni karakter: kit/src/<modul>.js icine fonksiyonunu, kartlar.json'a kartini ekle."""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K = D + '/kit'; R = D + '/referans/karakterler'
KART = json.load(open(R + '/kartlar.json', encoding='utf-8'))
IFADE = 'neutral calm determined angry happy laugh smug sad cry shock blank sleep wince'.split()
YON = ['ön', 'üç çeyrek', 'yan', 'arka']; POZ = ['eller belde', 'uzat', 'şaşkınlık', 'atılma']
def font(s, b=True):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), '/System/Library/Fonts/Helvetica.ttc', 'arial.ttf'):
        try: return ImageFont.truetype(p, s)
        except OSError: pass
    return ImageFont.load_default()
def sayfa(n):
    k = KART[n]
    with tempfile.TemporaryDirectory() as T:
        os.makedirs(T + '/film'); open(T + '/film/film.js', 'w').write(f"import kunye from 'kit/kunye.js'; import {{ {n} }} from 'kit/{k['modul']}.js'; export default o => kunye(o, {n});\n")
        def cek(w, h, ts, ad):
            subprocess.run(['node', K + '/render.mjs', '--root', T, '--film', 'film/film.js', '--w', str(w), '--h', str(h), '--sub', '1', '--stills', ','.join(map(str, ts)), '--out', f'{T}/{ad}.jpg'], check=True, stdout=subprocess.DEVNULL)
            return [Image.open(f'{T}/{ad}_{t:.2f}.jpg').convert('RGB') for t in ts]
        boy = cek(900, 1100, range(8), 'b'); yuz = cek(640, 640, range(8, 8 + len(IFADE)), 'y')
    W, bw, bh, yw, bas = 1800, 450, 550, 257, 130; C = Image.new('RGB', (W, bas + 2 * bh + 2 * yw + 8), '#1d1a2c'); d = ImageDraw.Draw(C)
    d.text((36, 28), k['ad'], font=font(50), fill='#ffd97a'); d.text((38, 92), k['rol'] + '  ·  ' + k['ozet'], font=font(20, False), fill='#e9e3f5')
    def etiket(x, y, s): d.rounded_rectangle((x + 8, y - 30, x + 20 + d.textlength(s, font=font(16)), y - 7), 7, fill='#1d1a2c'); d.text((x + 14, y - 28), s, font=font(16), fill='#ffffff')
    for i, im in enumerate(boy): x, y = i % 4 * bw, bas + i // 4 * bh; C.paste(im.resize((bw, bh), Image.LANCZOS), (x, y)); etiket(x, y + bh, (YON + POZ)[i])
    y0 = bas + 2 * bh + 4
    for i, im in enumerate(yuz): x, y = i % 7 * yw, y0 + i // 7 * yw; C.paste(im.resize((yw, yw), Image.LANCZOS), (x, y)); etiket(x, y + yw, IFADE[i])
    x, y = 6 * yw + 14, y0 + yw + 12
    for i, (h, ad) in enumerate(k['palet']): d.rounded_rectangle((x, y + i * 39, x + 46, y + i * 39 + 31), 7, fill=h, outline='#ffffff'); d.text((x + 58, y + i * 39 + 6), f'{ad}  {h}', font=font(15, False), fill='#e9e3f5')
    C.save(f'{R}/{n}.jpg', quality=86); print(f'{R}/{n}.jpg', C.size)
if __name__ == '__main__':
    for n in sys.argv[1:] or KART: sayfa(n)
