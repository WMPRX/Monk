# Motor (kit/)

Three.js + başsız Chromium. GPU gerekmez (SwiftShader). Her kare `t`nin saf fonksiyonudur: render paralel ve kaldığı yerden devam edebilir.

## Kurulum

`cd kit && npm install && pip install -r requirements.txt`. Gerekenler: Node 18+, ffmpeg, Playwright + Chromium. Playwright önce yerelde, sonra global `npm root -g` içinde aranır; yoksa `npm i playwright && npx playwright install chromium`.

## Komutlar

| İş | Komut |
|---|---|
| Kontrol sayfası | `kit/kontrol.sh P [genişlik] [sütun]` · belirli anlar: `TS=1.2,3.4 kit/kontrol.sh P` · her planın ilk ve son karesi: `UC=1 kit/kontrol.sh P` |
| Tek kareler | `node kit/render.mjs --root P --film film/film.js --stills 1.2,3.4 --out P/out/k.jpg` |
| Taslak video | `… --w 960 --h 540 --sub 1 --out P/out/taslak.mp4` |
| Son render | `… --jobs 3 --audio P/out/mix.wav --out P/out/film.mp4` (`--gl gpu` ekran kartı varsa) |
| Bölüm render | `--from 4 --to 9` (saniye) |
| Oyuncu sayfası | `--film film/lineup.js --stills 0,0.25,0.5,1,2,3…` |

`film.mp4.frames/` kare önbelleğidir. **Görüntüyü değiştirdiysen sil**, yoksa eski kareler kalır. `--sub` verilmezse her planın kendi hayalet sayısı kullanılır; verilirse hepsini ezer.

`--root P` verilince `film/ assets/ audio/` önce projede, bulunamazsa kitte aranır. Modül adları: `kit/…` → `kit/src/…`, `three`.

## Film iskeleti (`director.js`)

```js
export default ({ W, H, canvas }) => makeFilm({ W, H, canvas, SHOTS, async build({ S, scene, cam, G, T }) {
  /* set + oyuncular */
  return {
    blur:  { ayak: 6, carpma: 1 },          // plan başına hayalet sayısı (varsayılan 3)
    reset() { /* her alt kareden önce: karakterleri park et, efektleri gizle */ },
    after(T0, planAdi) { /* her zaman çalışan: toz zerresi, lamba */ },
    shots: { goz(t, T0) { … } },            // edl.js'deki her ad için bir fonksiyon
  }; } });
```
`T.goz` planın başlangıç saniyesidir. `flash, impact, radial, lines, fade, uMono, uBin` her alt karede sıfırlanır.

Not: `ornek/fener/film/film.js` `director.js`den önce yazıldı, aynı döngüyü içinde taşır; yeni filmde şablonu izle.

## Işık ve kamera (`stage.js`)

- `S.look('interior', { bloom:.5, vig:.5, lit:[…], shade:[…] })`: `day interior sunset night storm`.
- `G.uL.value.set(x,y,z).normalize()` ışığın **geldiği** yön; `look`tan sonra yaz. Yüzü bölen gölge için: karakter kameraya bakıyorsa ışığı yandan ver (`[-.8,.58,.2]`), üç çeyrekse `[-.62,.52,.58]`.
- `S.shadowBox([merkez], yarıçap)`: dar kutu = keskin gölge. Yakın planda 1,5–2,8; geniş planda 6–9.
- `G.uP0/uP1` nokta ışıklar: `.value.set(x,y,z,yarıçap)`, renk `uP0c/uP1c.value.setRGB(...)`. `look` söndürür.
- `shotCam(cam, { at, to, fov, push:.03, roll, move:[x,y,z], shake, shakeT }, t)`.

## Malzeme (`toon.js`)

`mesh(geo, toon({...}), { ink, inkW, inkC, pos, rot, scl, shadow })`

`toon` alanları: `color map tri scale` (tri:1 = üç eksenli kaplama, UV gerekmez) · `metal` · `spec gloss` · `emissive` · `flat` (ışıksız: plaka) · `rim` · `th` gölge eşiği · `soft` · `keep` (S/B'de renkli kal) · `transparent alpha`.

- `keepColour(obj)` S/B donmada özneyi renkli tutar. `C.headM.uniforms.uEyeKeep.value = 1` yalnız gözü.
- `binary(obj)` çarpma karesinde görünecekleri işaretler; işaretsizler siyaha gömülür. Az nesne işaretle: karakterler + çarpılan şey.
- Renkler yazıldığı gibi çıkar (renk yönetimi kapalı). `.convertLinearToSRGB()` kullanma.

## Set (`sets.js`)

`mats(A)` → `wood dark beam stone plaster roof brass copper iron grass…` · `box plate panorama plankFloor ladder bunting barrel cottage tree fence sea`

`plate` tek yönlü plandır; kamera yana bakacaksa `panorama(tex, R, h, y0)` kullan (aynalı tekrar). İç mekânda tavan ve koyu arka köşe koymayı unutma.

## Efekt (`fx.js`)

`Dust Rings Sparks Motes`: nesneyi bir kez kur, `x.g.position` ver, her karede `x.at(t - an, cam, ölçek)`; `at(-1)` gizler. (`Rings.at(t, R, ömür)`, `Motes.at(T0, cam, alfa)`.) `sprite(ad, renk, {add, order})`: `glow star puff ring beam ray`; her karede `face(m, cam)`. `shaft(nereden, nereye, genişlik)` ışık huzmesi.

## Kitteki dokular

`tex_wood wood_dark stone cobble roof plaster grass dirt fabric`, `bg_coast bg_harbour bg_sky_day bg_sky_sunset bg_sky_night bg_workshop`. `loadAssets(['tex_wood'])` → `A.wood`.

## Sorun giderme

| Belirti | Neden / çözüm |
|---|---|
| Saç kapkara/tek renk, S/B'de renkli kalıyor | Üçgen yönü ters; `Clumps` dışında elle örgü yazdıysan indeks sırasını çevir |
| Parlak yerde camgöbeği/yeşil leke | Değer 1'i aştı; `emissive`/`uP0c` düşür |
| Yüz tamamen aydınlık ya da karanlık | `G.uL` kameraya göre yanlış, ya da `look`tan önce yazıldı |
| Karakter bacağı etek/paltoyu deliyor | `coat.flare`/`r0` artır, `crouch` azalt |
| Çarpma karesi kargaşa | Çok nesne `binary`; kamerayı yaklaştır, işaretlileri azalt |
| Karakter bir planda donuk/yanlış pozda | Plan fonksiyonu `update` çağırmıyor; `reset`teki park pozu kalıyor |
| `EDL shot without a function` | `edl.js` adı ile `shots` anahtarı farklı |
| Konsolda `env.json 404` | Zararsız; miks henüz `--env` ile alınmadı, ağız oynamaz |
