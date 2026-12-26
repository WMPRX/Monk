# Karakter ve oyunculuk

## 1. Oyunculuk kuralları

1. Duyguyu sırasıyla şunlar taşır: **kaş açısı → üst kapak yüksekliği → ağzın küçük değişimi → baş eğimi**. Yüzün gerisi kıpırdamaz.
2. Poza 3–5 karede atla (`track`), hafif taş, **tut**. Tutuşta kafa ±0,012 rad yüzer.
3. Kahraman sakindir: ağız kısa çizgi, eller belde, omuz sabit. Çevresi abartır.
4. Kötü ekonomiktir: yarım kapak, sivri kaş, tek taraflı gülüş, kalkık çene, açık avuç.
5. Komik panik: göz büyür, bebek küçülür, tek ter damlası, iki el havada.
6. Büyük baş eğimi (10–15°) = tatlılık veya merak. Başı öne düşürmek = yorgunluk, yas.
7. Göz kırpma ~2 karede kapanır; konuşmadan hemen önce/sonra. 3–4 sn'de bir.
8. Bakış yönü (`gx`,`gy`) her zaman hedefe; konuşurken gözü önce, başı sonra çevir.
9. Gözyaşı yüzden akmaz, gözün altında iri damla olarak **durur**.
10. İki karakter aynı planda aynı anda hareket etmez; biri oynar, öbürü tutar.

## 2. Character seçenekleri

```js
new Character({
  H: 1.72, headR: .285,            // boy (m), kafa yarıçapı. Yetişkin 1.7/.28, çocuk 1.2/.255
  skin: '#fccdb0', build: 1,       // .9 ince – 1.25 iri
  seed: 5, hairColor: '#2f9fa4',
  face: { eye:'#b5561c', eyeLow:'#ffc861', brow:'#155a60', eyeW:17, eyeH:27, eyeX:22, eyeY:-5,
          lash:1, freckles:0, wrinkles:0, baseBlush:.35, blushC:'#f0705f', browW:1, mouthY:-31, scar:null, mark:null /* yıldız ben [x,y,r,renk] */ },
  hair: HAIR.spiky(),              // ya da c => { HAIR.bob({len:-40})(c); pigtail(c,118,-14); }
  top:  { map: garment(renk, A.fabric, cizFonksiyonu), sleeve:'#…', puff:1.2, sleeveT:.93, cuff:true },
  legs: { color:'#…', wide:1, balloon:0 /* bol paça ~.03–.06 */ }, boots: { color:'#…', sole:'#…' }, belt: { color, buckle } | false,
  coat: { map|color, len:.27, flare:.28, r0:.14, folds:6, sq:.82 /* ön-arka derinlik */ },   // palto/etek; dizi kapatmıyorsa flare'i artır
  cape: { color, len:.45 }, glove: '#…', ears: true,
  extra: (ch, A) => { ch.ball.add(...) /* şapka */; ch.onUpdate = p => {...} },   // aksesuar
})
```

- **Yetişkin erkek gözü:** `eyeW 12, eyeH 16, lash 0`. Çocuk/genç: `17/27`.
- **Saç:** `HAIR.curly` (kıvırcık bulut: `lift lean n`), `flip` (dışa kıvrık), `wind` (rüzgârda savrulan: `side len`), `buzz`, `bob spiky long swept tuft`; ekler `fringe pigtail braid beard moustache`. Kel kafa: `hair` verme.
- **Kıyafet çizimi:** `garment(renk, kumaş, (g,w,h)=>{…})` 1024×512 tuvaldir; yatayda gövdeyi sarar (0,5 = ön orta), üstü yakadır. `stitch(g, noktalar)` krem dikiş, `button(g,x,y,r)`.
- Örnekler: `kit/src/kadro.js` (ceket, atkı, şapka, gözlük, palto, dev yaka, önlük). Hazır oyuncular: `kadro.md`.
- Oyuncu sayfası: `render.mjs --root sablon --film film/lineup.js --stills 0,1`.

Ten için şeftali-krem ile koyu bakır arası; sarımsı ton seçme. Kütüphanede hazır başlangıçlar: `#fccdb0`, `#ffd2bd`, `#e0a585`, `#dba07e`, `#a9683f`.

## 3. İfadeler (`EXPR`)

`neutral calm determined angry happy laugh smug sad cry shock blank sleep wince`

Karıştır: `mixExpr(EXPR.calm, EXPR.shock, u)`. Üstüne yaz: `{ ...EXPR.shock, gx:-.4, sweat:1 }`.

| Alan | Anlam |
|---|---|
| `open` | göz açıklığı (0–1,25) · `closed:'up'/'down'/'wince'` kapalı göz çizgisi |
| `top` | üst kapak eğimi: + sert, − üzgün |
| `brow`, `browY`, `browL` | kaş açısı (+ kızgın, − endişeli), yüksekliği, sol kaş ek |
| `gx`, `gy` | bakış −1…1 · `pupil`, `iris` boyut |
| `mouth`, `mo` | `line smile smirk frown o D grit wavy` ve açıklık |
| `blush sweat tear wet dead blink` | 0–1 |

## 4. Pozlar (`POSE`, metre ve radyan; H≈1,7'ye göre, küçük karaktere ölçeklenir)

| Alan | Anlam |
|---|---|
| `x y z ry` | konum, yön (`ry` + → kendi soluna, ekranda sağa) |
| `crouch lean side twist` | çömelme 0–1, öne eğim, yana, gövde burgusu |
| `headP headY headR` | baş: aşağı, yana dönüş, yatırma |
| `hRx hRy hRz` / `hL…` | el hedefi (kol IK ile çözülür) |
| `eR eL` | dirsek dışa açıklığı · `cR cL` parmak kıvırma 0 açık – 1 yumruk · `wR wL wRy wLy` bilek |
| `fRx fRy fRz` / `fL…` | ayak hedefi |
| `hem` | etek/palto savrulması · `squash` kafa ezilmesi (0–0,3) |

Hazır pozlar: **eller belde** `hRx .165 hRy .70 hRz .07 eR 1.6 cR .7` (+ sol simetri) · **iki el havada** `hRx .3 hRy 1.3 hRz .25 cR 0` · **yumruk uzat** `twist -.3 lean .25 hRx .12 hRy .98 hRz .52 cR 1` · **işaret et** `hRx .2 hRy 1.12 hRz .3` · **şaşırıp geri** `lean -.12 headR -.08`.

```js
C.update(yuz(track([[0, A], [.1, B], [.8, C2, .12]], t), t), { ...EXPR.determined, blink: blink(t, [.9]) });
```
`track` anahtarları `[saniye, poz, geçişSüresi=.17]`; atlayıp taşma içindedir.
