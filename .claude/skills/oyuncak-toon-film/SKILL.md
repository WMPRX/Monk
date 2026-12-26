---
name: oyuncak-toon-film
description: Yuvarlak "oyuncak" kafalı, anime gözlü 3D toon karakterlerle; elde boyanmış masal setlerinde, saniyede bir kesen sinematik kurguyla, siyah-beyaz donma ve manga çarpma kareleriyle Türkçe (veya başka dilde) kısa film/video üretir. Tamamen kodla (Three.js) render edilir, sesi ve müziğiyle birlikte MP4 verir. Kullanıcı "oyuncak toon", "yuvarlak kafalı karakterli video", "o anime 3D stilde film", "Fener filmi gibi", "Juno'lu video" dediğinde ya da bu stilde senaryo, sahne, karakter, fragman istediğinde kullan. Ayrıca başka bir videonun stilini Astra'ya izletip ölçmek için de kullan.
---

# Oyuncak Toon Film

37 dakikalık bir referans film plan plan ölçülerek çıkarılmış stil + o stili üreten çalışan motor.
**Kopyalanan şey stildir** (görünüm, ışık, kurgu, kamera, oyunculuk, ses dokusu). Karakterler, hikâye, replikler ve müzik her projede **özgün** olur; referans filmin karakterlerini (kıyafet + saç + isim bileşimiyle) yeniden yapma.
**Hazır kadro:** Juno (ana karakter), Kaptan Opal, Gale, Pip. Kullanıcı başka karakter istemedikçe bunları kullan; kartları `referans/kadro.md`, görsel sayfaları `referans/karakterler/`. Karakterler küresel izleyiciye göredir: belirli bir kültüre, ülkeye ya da inanca bağlama.

Örnek sonuç: `ornek/fener/fener.mp4` (25 sn, 22 plan). Önce onu ve `ornek/fener/kontrol.jpg` dosyasını aç, hedef odur.

## Stilin on kuralı (hepsi zorunlu)

1. **Top kafa.** Yetişkin ~3,1 baş boyu, çocuk ~2,4. Burun bir tik, ağız minicik, gözler kocaman ve parlak.
2. **Yüzü çapraz bölen gölge.** Işık/gölge sınırı keskin ve yüzün ortasından geçer. Gölge gri değil **lavanta**dır. Her yakın planda ana ışığı buna göre ayarla.
3. **İnce koyu kahve kontur, ince beyaz kenar ışığı.** Siyah kalın çizgi yok.
4. **Boyanmış dünya.** Doku ve gökler guaj; kıyafette krem dikiş, yama, düğme.
5. **Kesme ritmi ~1,2 sn.** Planların üçte ikisi 0,7–2 sn. 3 sn'yi geçen plan %1. Geçişlerin %98'i düz kesme.
6. **Kamera sakin, kesme hızlı.** Planların çoğunda saniyede %2–4 yavaş ileri itiş. Pan/orbit neredeyse yok.
7. **Poza atla, tut.** Karakter 3–5 karede poza sıçrar, az taşar, durur; tutuşta yalnız kafa hafif yüzer.
8. **Büyük an = renk çekilir.** Vuruştan önce siyah-beyaz donma, yalnız göz (veya tek özne) renkli. Vuruşta 2–4 karelik saf siyah/beyaz çarpma karesi. Sonra renk geri patlar.
9. **Sessizlik vuruşun ve esprinin parçasıdır.** Müzik vuruştan hemen önce kesilir; punchline kuru sessizlikte gelir.
10. **Gösteriden sonra küçült.** Epik anı gündelik, mahcup, komik bir ayrıntı takip eder.

## İş akışı

Komutlarda `S` = bu skill klasörü, `P` = proje klasörü. Projeyi skill'in dışında tut.

```bash
cd $S/kit && npm install && pip install -r requirements.txt     # bir kez. Ayrıca ffmpeg ve Playwright/Chromium (referans/motor.md → Kurulum)
mkdir -p $P && cp -r $S/sablon/. $P/                             # başlangıç: 9 planlık çalışan şablon
```

1. **Senaryo.** `referans/sahne-dili.md` oku. Film bir küçük gündelik istek + bir orantısız olay + bir kuru espri üzerine kurulur. Replikler 1–6 kelime. Plan listesini tabloda yaz: `ad | sn | ölçek/açı | ne olur | ses`.
2. **Oyuncular.** `referans/kadro.md`den seç, `film/cast.js`e yaz. Yeni karakter gerekiyorsa `referans/karakter.md` oku. Siluet + tek baskın renk + tek aksesuar ile ayrışsınlar.
3. **Set.** `film/film.js` içinde `kit/sets.js` parçalarıyla kur. Eksik doku/arka plan: `python3 $S/araclar/doku_uret.py istekler.json $P/assets` (proje `assets/` klasörü kitinkinin önüne geçer).
4. **Ses.** `referans/ses.md`. Replikleri üret, sürelerini ölç, plan sürelerini **sesten** çıkar (`film/edl.js`).
5. **Planlar.** Her plan `shots.ad(t)` fonksiyonudur ve `t`nin saf fonksiyonu olmalıdır. `referans/motor.md` API'dir.
6. **Kontrol sayfası.** `$S/kit/kontrol.sh $P` → `$P/out/kontrol.jpg`. **Aç ve bak.** Sonra `UC=1 $S/kit/kontrol.sh $P 640 6` ile her planın ilk ve son karesine de bak: kamera duvarın içinden başlıyorsa yalnız orada görünür. Aşağıdaki listeyi geçmeden render alma.
7. **Miks.** `node film/mkmix.mjs`, sonra `python3 $S/kit/audio/mix.py film/mix.json out/mix.wav --env film/env.json` ($P içinde). `env.json` dudak senkronudur; render'dan önce üretilir.
8. **Render.** `node $S/kit/render.mjs --root $P --film film/film.js --audio $P/out/mix.wav --out $P/out/film.mp4` (GPU'suz 4 çekirdekte 1080p kare başı ~0,5–0,8 sn; arka planda çalıştır, kesilirse aynı komut kaldığı yerden sürer).
9. **Ölç.** `python3 $S/araclar/stil_kiyasla.py $P/out/film.mp4` → referans hedeflerinden sapanları listeler. Sonra filmi baştan sona kare örnekleriyle izle.
10. **Denetlet (isteğe bağlı).** `python3 $S/araclar/astra_denetle.py $P/out/film.mp4` → Astra filmi izler, dinler, kusur listesi yazar. Seyrek karelere bakar; her bulguyu düzeltmeden önce karede doğrula.

## Kontrol sayfasında bak

- Yakın planlarda yüzü bölen çapraz gölge var mı, yoksa yüz tamamen aydınlık/karanlık mı? (Işık: `G.uL`)
- Plaka kenarı, boş gökyüzü, tavan boşluğu görünüyor mu? Ters açılarda `SET.panorama` kullan.
- Arka arkaya iki plan aynı ölçekte mi? Ölçek ya da açı her kesmede değişsin.
- Kadraja istemeden giren karakter var mı? O planda `root.visible = false`.
- **Neden–sonuç görünüyor mu?** Kim attı, kim ısırdı, ne neye değdi: temas karesi kadrajda ve engelsiz olsun, varsayıma kalmasın.
- Konuşanın ağzını elindeki nesne ya da öndeki kafa kapatıyor mu?
- Günün saati planlar arasında tutuyor mu? Dışarısı geceyse içerideki pencere de gece olmalı.
- El, diz, saç kıyafeti deliyor mu? Göz başka yere mi bakıyor (`gx`, `gy`)?
- Siyah-beyaz planda yalnız istenen şey mi renkli?
- Genel ton sarıya/kahveye kaçıyor mu? Ten şeftali-krem kalmalı.

## Dosyalar

| Yol | İçerik |
|---|---|
| `referans/stil-kitabi.md` | Görünüm, ışık, palet, efekt; ölçülmüş sayılar |
| `referans/sahne-dili.md` | Kurgu, kamera, hazır sahne kalıpları, yazım teknikleri |
| `referans/kadro.md`, `kadro.jpg` | Hazır özgün oyuncular, huyları, sesleri, yeni karakter kuralları |
| `referans/karakterler/` | Her oyuncunun referans sayfası (yönler, pozlar, ifadeler, renkler) ve `kartlar.json`; eski kadro da burada |
| `referans/karakter.md` | Oyunculuk kuralları, karakter/yüz/poz/saç seçenekleri |
| `referans/ses.md` | Miks reçetesi, müzik ve efekt haritası, seslendirme |
| `referans/motor.md` | Motor API'si, komutlar, sorun giderme |
| `referans/olcumler.json` | Makinece okunur hedefler ve plan istatistikleri |
| `kit/` | Motor, dokular, ses sentezi, render |
| `sablon/` | Yeni film için başlangıç projesi |
| `ornek/fener/` | Bitmiş örnek: kaynak + MP4 |
| `araclar/` | Video analizi (Astra izler ve dinler), film denetimi (`astra_denetle.py`), doku üretimi, stil kıyaslama, karakter sayfası (`kunye.py`) |

## Başka bir videonun stilini öğrenmek

```bash
python3 $S/araclar/video_analiz.py video.mp4 is/            # kesmeler, her planın baş+son karesi, renk/kamera/ses ölçümü
python3 $S/araclar/astra_izle.py is/ "3D kısa film"          # Astra her bölümü izler + dinler (Codex'te ChatGPT girişi gerekir)
python3 $S/araclar/astra_ozet.py is/                         # plan istatistikleri
```

`codex exec` ses kabul etmez; `astra.py` bu yüzden `codex app-server` üzerinden görüntü + ses yollar. Abonelik kotası dolarsa biten bölümler saklanır, aynı komut sonra kaldığı yerden devam eder. Kaynak filmi, karelerini ve replik dökümünü depoya koyma.
