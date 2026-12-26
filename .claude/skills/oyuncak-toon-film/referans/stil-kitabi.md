# Stil kitabı: görünüm

Sayılar 37 dakikalık referans filmin tamamından ölçüldü (1709 plan; `olcumler.json`daki 1733, aynı filmin biraz daha duyarlı kesme sayımıdır). "~" ile verilenler göz tahminidir.

## 1. Karakter yapısı

| Öğe | Değer |
|---|---|
| Kafa | Kusursuza yakın küre. Yetişkinde boyun %31–33'ü, çocukta ~%42 |
| Beden | Dar, hafif armut; kısa kol/bacak, küçük basit eller, dolgun bot |
| Göz (çocuk/genç) | Yükseklik ~0,53 R, genişlik ~0,32 R, merkezler ±22° |
| Göz (yetişkin erkek) | Yükseklik ~0,27 R |
| İris | Üstte koyu, altta parlak geçiş; ışınsal çizgiler; biri büyük iki beyaz parıltı; üst kirpik kalın, altta tek çizgi |
| Ağız | Çok küçük, yaklaşık -31° aşağıda: çizgi, gülüş yayı, küçük O, D, dişli |
| Burun | Tek küçük tik |
| Yüz işaretleri | Yanakta kısa paralel allık çizgileri, çil, yaşlıda alın/göz kırışığı, tek iri konturlu ter damlası, gözün altında duran iri gözyaşı |
| Saç | Kalın, oluklu, ucu sivri tutamlar; her tutamda ince uzun parlama; kâkül alnı keser |

Karşıtlık esastır: yüz son derece sade, kıyafet ve set son derece ayrıntılı.

## 2. Gölgeleme

- İki ton: ışık ve gölge. Sınır keskindir (yumuşama ~%2). Yüzde temiz bir **çapraz** çizgi olarak okunur; başın yönünü bu çizgi anlatır.
- Gölge rengi, yüzey rengi × lavanta (`[.62,.53,.74]` gündüz). Griye veya siyaha düşmez.
- Kaş, göz, ağız gölgede de okunur kalır (motor bunu yapar).
- Kenar ışığı: ince, beyaz, ışığın karşı tarafında. Kafayı arka plandan ayırır.
- Kontur: 1–1,6 px (1080p), koyu kahve `#2a1620`; tende tenin koyusu.
- Ortam gölgesi karakterinkinden daha yumuşaktır.
- Şapka siperi gözlerin üstüne koyu grafik gölge atar: tehdit ve mahcubiyet için kullan.

## 3. Doku

Guaj fırça izi görünen ahşap, taş, sıva, kiremit. Öğelerin arasında ince koyu boya konturu. Kumaşta krem kesikli dikiş, yama, düğme, kemer. Metal: iki-üç bantlı sert yansıma. Mermer/zemin parlaksa yansıma verir.

Doku istemi kalıbı (`araclar/doku_uret.py` bunu otomatik ekler): *seamless tileable, orthographic, flat lighting, hand-painted storybook gouache, thin dark-brown painted contour lines, warm saturated local colour with small hue shifts*.

## 4. Işık ve palet

| Mekân | Ana ışık | Renkler | Motor |
|---|---|---|---|
| Gündüz dış | Yan-üst, sıcak beyaz | Kobalt–camgöbeği gök, krem kümülüs, kırmızı-turuncu kiremit, bej taş, turkuaz vurgu | `day` |
| İç mekân | Pencereden, soldan, kehribar | Bal rengi ahşap, okra sıva, bakır, koyu köşe; çapraz ışık huzmesi + toz zerresi; zeminde pencere lekesi | `interior` |
| Gün batımı | Alçak, arkadan | Turuncu, mercan, morumsu bulut; uzun gölge, sıcak kenar ışığı | `sunset` |
| Gece dış | Ay, yandan-üst | Lacivert–çivit gök, küçük yumuşak yıldız, lavanta bulut; tek sıcak pencere | `night` |
| Tehdit/boşluk | Soluk, üstten | Rengi çekilmiş gri-mor | `storm` |
| Saray/kutsal yer | Yüksek anahtar | Fildişi mermer, soluk buz mavisi, altın; yansıyan zemin | `day` + `lit` açık, `bloom` .45 |

Kurallar:
- **Her karakterin rengi arka plandan ayrıksı olsun.** Kırmızı gömlek mavi/okra önünde, soluk saç koyu mimari önünde, koyu zırh parlak gök önünde.
- Sıcak–soğuk karşıtlığı hikâye taşır: tehlike girdiğinde kare soğur, ev/güven kehribardır. Finalde ikisi yer değiştirir.
- Büyülü/duygusal ışık kaynağı karakterin elinde veya göğsündedir; çeneyi alttan aydınlatır, çevreyi sarıya boyar.

## 5. Ölçülmüş görüntü hedefleri

| Ölçü | Referans |
|---|---|
| Ortalama parlaklık | .46 |
| %5 / %95 parlaklık | .15 / .80 (siyah tam siyah, beyaz tam beyaz değil) |
| Doygunluk | .38, sıcak iç mekânda ~.46 |
| Köşe/merkez parlaklık | .76 (hafif ama hep var olan vinyet) |
| Ortalama RGB, tüm film | .54 / .45 / .44 |
| Ortalama RGB, sıcak iç mekân | .56 / .40 / .33 |

İlk render neredeyse her zaman fazla sarı ve fazla doygun çıkar. `lit` mavisini yükselt, `sat` 1,0'da tut, `bloom` .34 civarı.

## 6. Efekt sözlüğü

| Efekt | Ne zaman | Motor |
|---|---|---|
| Tombul krem toz bulutu | İniş, fren, kapı, yumruk | `Dust` |
| Genişleyen halkalar | Çarpma, su, güç | `Rings` |
| Kıvılcım, buz/taş parçası | Temas | `Sparks` |
| Siyah-beyaz donma + seçici renk | Vuruş öncesi, karar anı | `G.uMono`, `keepColour(obj)`, `uEyeKeep` |
| Saf siyah/beyaz çarpma karesi | Temas; 2–4 kare; ortada bir kez ters çevrilir | `S.fx.impact`, `G.uBin`, `binary(obj)` |
| Işınsal bulanıklık + flaş | Çarpma karesinden sonraki 6–8 kare | `S.fx.radial`, `S.fx.flash` |
| Göz bebeğinde yansıma | "Ne gördü?" anı, en yakın plan | `face.reflect` |
| Çorba/çay buharı | Ev, barışma | `sprite('puff')` düşük alfa |
| Toz zerresi, ışık huzmesi | Her iç mekânda sürekli | `Motes`, `shaft` |
| İri gözyaşı, tek ter damlası | Duygu, komik panik | `tear`, `sweat` |
| Kafa ezilmesi | Yumruk/tokat karesi | `squash` |

**Dairesel motif:** göz parıltısı, su halkası, şok dalgası, kâse ağzı, ay, gökteki delik. Sahneler arası bağ olarak aynı daireyi tekrar kullan.

Efekt ekonomiktir: günlük sahnede yalnız buhar, zerre, ter damlası. Hepsi birden yalnız doruk anda.

## 7. Hareket bulanıklığı

Sürekli bulanıklık değil, **5–6 ayrık hayalet kopya**, yaklaşık yarım kare örtücü. Koşu/vuruşta 6, jestte 4, konuşmada 3, çarpma karesinde 1 (`blur` tablosu). Animasyon 30 fps'te her karededir.
