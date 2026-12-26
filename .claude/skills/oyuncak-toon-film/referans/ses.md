# Ses

## 1. Ölçülmüş miks (referans)

| Ölçü | Değer |
|---|---|
| Bütünleşik | -13,7 LUFS (`mix.py` -14'e, -1 dBTP'ye getirir) |
| LRA | 6,3 LU |
| Yan/orta | -7,4 dB (diyalog ortada, müzik/efekt geniş) |
| Bant (toplama göre dB; `mix.py` en alt bası buna göre kısar) | 20–60: -14 · 60–120: -7 · 120–250: -6 · 250–500: -7 · 500–1k: -10 · 1–2k: -12 · 2–4k: -12 · 4–8k: -14 · 8–16k: -17 |
| ≥0,25 sn sessizlik | 37 dakikada 115 adet: ~19 sn'de bir |

## 2. Kurallar

1. **Diyalog en önde**, yakın, ortada, kuru. Nefes duyulur. Fısıltı bile anlaşılır.
2. Müzik diyalog altında ~7 dB iner (otomatik).
3. **Vuruştan hemen önce boşluk.** Yükselen ses birden kesilir, 0,1–0,9 sn hiç ses yok, sonra çarpma.
4. **Esprinin cevabı müziksiz gelir.** Müziği sert kes (`"cut": true`).
5. Efekt azdır ama tektir: her planda en fazla bir okunur efekt. Bazı şiddetli görüntüler bilerek neredeyse sessizdir.
6. Vuruş sesi kesmeye değil **temas karesine** oturur.
7. Duygusal anda boşluğu piyano doldurur; önce tek kelime çıplak kalır.

## 3. Müzik haritası

| Sahne | Çalgı |
|---|---|
| Ev, komedi | Akustik gitar, pizzicato, hafif stakato yaylı, yuvarlak tahta üflemeli |
| Merak/şüphe | Pes pizzicato, tek tek piyano ya da metal nota |
| Yüzleşme | Uzun pes yaylı, boş alan |
| Dövüş | Hızlı yaylı ostinato, ağır davul, bakır üflemeli, koro |
| Saray/kutsal | Çan, uzun yaylı, sözsüz koro, bol salon |
| Ayrılık/itiraf | Çıplak piyano + yumuşak yaylı |
| Çözülme | Parlak pizzicato, çan, sıcak yaylı |

`audio/music.py cues.json klasör` ElevenLabs Music ile üretir. İstemde her zaman yaz: *instrumental, no vocals, starts immediately*. Doruk parçası için *starts at full force on the first beat*.

## 4. Efekt paleti (`kit/audio/sfx.py`, tamamı sentez, lisanssız)

`whoosh riser boom impact thud knock click clunk powerdown ting shimmer heartbeat drone steam rattle wind blink plop splash boing slide sea hum roll bite scuff` ve `reverb`.

**Önce fizik, sonra süs.** Görünen her temasın kendi malzeme sesi olsun; `boing`, `slide`, `blink`, `ting` gibi elektronik tınılar sahnede en fazla bir şakaya kalsın.

| Görüntü | Ses |
|---|---|
| Ahşaba iniş | `thud` + `knock` (f 150) + `scuff` |
| Yuvarlanan nesne | `roll`: taşta f 420, ahşapta f 210; zemin değişince ton da değişir |
| Isırma | `bite` |
| Lamba, makine | açılışta `clunk`, yanarken `hum` (g .06–.10), kapanışta `click` + `clunk` |
| Deniz kıyısı | film boyunca `sea`: dışarıda g .13, içeride g .035. Müzik kesilince de sürer, boşluk ölü kalmaz |

Donma sahnesi reçetesi: `boom` (renk çekilince, g .6, rev .35) + `drone` (g .16) + `heartbeat` (0,5 sn sonra) → `riser` (temasa kadar, g .42) → sessizlik → `impact` (g .95, geniş) → `shimmer`.

## 5. mix.json

```json
{ "dur": 25.0,
  "vo":    [{ "id": "d1", "f": "audio/vo/d1.mp3", "t": 1.4, "g": 1, "rev": 0.12 }],
  "music": [{ "f": "audio/mus/gerilim.mp3", "t": 0, "end": 10.7, "g": 0.34, "cut": true }],
  "sfx":   [{ "s": "boom", "t": 10.7, "g": 0.6, "rev": 0.35, "len": 2.2, "pan": 0, "wide": 1, "a": { "d": 2.2 } }] }
```

`rev` 0,08–0,12 oda, 0,3+ salon. `a` sentez parametreleridir. Zamanları elle yazma: `ornek/fener/film/mkmix.mjs` gibi `edl.js`den türet; kurgu değişince ses kendiliğinden kayar.

## 6. Seslendirme

`audio/voices.py lines.json audio/vo` (ElevenLabs `eleven_v4`, dil `tr`). Var olan dosyayı yeniden üretmez, kredi harcamaz.

- Oyun yönergesi köşeli parantezle: `[whispers]`, `[gasps]`, `[deadpan, cheerful]`, `[amazed, breathless]`.
- `ELEVENLABS_API_KEY` ortam değişkeni ya da kimliği ekleyen bir proxy gerekir.
- Hesaptaki klon sesleri kullanıcı açıkça istemedikçe kullanma. Kullanılan kütüphane sesleri: Kaptan Opal `2w5twzryiFg9VNnXphRP`, Juno `oPC5I9GKjMReiaM29gjY`, Pip `8LQS4H6IYf1unP46qbKD`.
- Tonlar: kahraman sakin ve düz; kötü alçak, ölçülü, uzun duraklı; yaşlı telaşlı ve nefesli; çocuk net ve şaşırtıcı derecede ciddi.

## 7. Dudak senkronu

`mix.py --env film/env.json` her repliğin ses zarfını yazar. `talk(EXPR.x, t + T.plan, env.id, replikBaslangici)` saniyede 12 kez küçük ağız şekli seçer (çizgi / küçük O / açık). Referans da hece hızında birkaç şekille konuşur; gerçekçi fonem senkronu yapma.
