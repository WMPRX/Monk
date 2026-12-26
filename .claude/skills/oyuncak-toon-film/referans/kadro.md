# Kadro: skill'in kendi oyuncuları

![Kadro](kadro.jpg)

Dört özgün karakter, `kit/src/kadro.js` içinde hazır. Referans filmdeki kimseye benzemezler; hiçbir ülkeye, inanca ya da geleneğe bağlı değildirler. Adları kısa ve her dilde söylenebilir.

```js
import { kadro } from 'kit/kadro.js';
export const cast = A => kadro(A, ['juno', 'opal']);      // film/cast.js
```

| | **Juno** · ana karakter | **Kaptan Opal** · akıl hocası, komik telaş | **Gale** · kötü | **Pip** · yoldaş, komik rahatlama |
|---|---|---|---|---|
| Siluet | küçük gövde, dev kıvırcık saç bulutu, arkada iki atkı ucu | geniş gövde, eğik kaptan şapkası, dışa kıvrık saç uçları | çok uzun ve ince, yana savrulan saç, huni yaka | kısa gövde, yuvarlak baş, iki yana açılan kepçe kulaklar |
| Baskın renk | gece mavisi `#34357f` + turkuaz `#17a3a0` | mor `#9a55b0` + lacivert `#28407c` | zümrüt `#1f7a78` + gece `#2b3358` | yeşil çizgi `#3d9a5f` + krem |
| Vurgu | altın kuyruklu yıldız toka, turuncu bel çantası | pirinç düğme ve apolet, sarı çizme | kor turuncusu yaka astarı, buz taşı | önlükte pembe donut, kırmızı tabanlı beyaz ayakkabı |
| Yüz imzası | turkuaz göz, sol gözün altında yıldız ben | kalın yuvarlak gözlük, pembe yanak | sarı-turuncu yatık göz; ağzı **hiç görünmez** | kalın kaş, kepçe kulak, yeşil göz |
| Boy / baş | 1,22 / ,255 | 1,72 / ,30 | 1,98 / ,27 | 1,14 / ,26 |
| Huy | sakin, az konuşur, ciddi ciddi komik | bilgili ama ilk paniğe kapılan | kibar, ölçülü, hiç bağırmaz | iyi niyetli, telaşlı fırıncı çırağı |
| Oyun | `determined`, `calm`, `smug`; eller belde | `shock`, `laugh`; iki el havada, gözü büyür | kaş ve kapakla oynar; açık avuç, kalkık çene | `shock`, `happy`, `laugh`; baş hızlı döner |
| Ses | `oPC5I9GKjMReiaM29gjY` | `2w5twzryiFg9VNnXphRP` | seçilmedi: alçak, yavaş | `8LQS4H6IYf1unP46qbKD` |

## Referans sayfaları

Her sayfada dört yönden görünüş, dört poz, 13 ifade ve renk kodları var. Sahneye başlamadan oynatacağın karakterin sayfasını aç.

| Güncel kadro (varsayılan) | Eski kadro (arşiv) |
|---|---|
| [Juno](karakterler/juno.jpg) | [Defne](karakterler/defne.jpg) |
| [Kaptan Opal](karakterler/opal.jpg) | [Dede](karakterler/dede.jpg) |
| [Gale](karakterler/gale.jpg) | [Kız](karakterler/kiz.jpg) |
| [Pip](karakterler/pip.jpg) | [Usta](karakterler/usta.jpg) |

Eski kadro ilk sürümün oyuncularıdır, silinmez: `import { kadroEski } from 'kit/kadro_eski.js'`. Saç kesimi, sakal ve bıyık yönünden referans filmin yan karakterlerine yakındırlar; yeni filmde yalnız kullanıcı adıyla isterse kullan.

Sayfa üretmek: `python3 araclar/kunye.py juno` (isim verilmezse hepsi). Renk, rol ve ses kartları: `karakterler/kartlar.json`.

## Kullanım notları

- **Juno:** `hem` (−1…1) atkıyı uçurur: koşu, patlama, iniş. Siyah-beyaz donmada `headM.uniforms.uEyeKeep.value = 1` ile gözleri turkuaz kalır. Saç bulutu kadrajı doldurur; yakın planda tepesinin kesilmesi normaldir.
- **Opal:** şapka için başın üstünde ~0,1 m fazladan pay bırak. Gözlük camı yoktur, göz çizimi olduğu gibi okunur.
- **Gale:** ağız kapalı olduğundan dudak senkronu gerekmez; konuşurken kaşı ve başı oynat. Yaka gövdeye bağlıdır, `headY` ±0,6'yı geçmesin. Paltosu uzundur: adımı kısa tut, büyük atılmada ön bacak paltodan çıkar. Boyu yüzünden yakın plan hedefi y ≈ 1,66.
- Parçalar: `juno.yildiz`, `opal.sapka`, `gale.yaka`.

## Yeni karakter eklerken

1. **Önce siluet.** Simsiyah doldurulduğunda kadrodaki herkesten ayrılmalı (çarpma karesi bunu sınar).
2. **Evrensel okunsun.** Yöresel giysi, bayrak, dinî ya da ulusal simge, yazı ve yerel yemek yok; meslek, malzeme ve renk anlatsın. Kullanıcı belirli bir kültür isterse o proje için ayrıca yap.
3. Bir baskın renk + bir vurgu + başta duran tek imza eşya. Planların çoğu baş plandır, imza başta olmalı.
4. Referans filmin bileşimlerinden kaçın: kel kafa + kırmızı gömlek, sivri kâküllü kahverengi küt saç, bıyık + geniş kenarlı şapka, taçlı gümüş uzun saç, uzun siyah saç + sakal.
5. Fonksiyonunu `kadro.js`ye, kartını `karakterler/kartlar.json`a ekle, `araclar/kunye.py <isim>` ile sayfasını üret ve her yönden denetle. Eski karakterleri silme.
6. Kadroyu yan yana görmek için: `node kit/render.mjs --root sablon --film film/lineup.js --stills 0,0.25,0.5,1,3,6 --out sablon/out/oyuncu.jpg`
