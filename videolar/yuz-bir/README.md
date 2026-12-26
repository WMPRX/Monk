# Yüz Bir

30 saniyelik kısa film. Oyuncular: Juno ve Pip. Stil: `oyuncak-toon-film` skill'i.

Pip yüzüncü denemede ilk düzgün donutunu yapar, donut denize yuvarlanır, Juno onu kurtarır. Sonra bir ısırık eksik çıkar.

Bitmiş film: `yuz-bir.mp4`

Yeniden üretmek için (bu klasörde, `S` = `../../.claude/skills/oyuncak-toon-film`):

```bash
node film/mkmix.mjs
python3 $S/kit/audio/mix.py film/mix.json out/mix.wav --env film/env.json
node $S/kit/render.mjs --root $PWD --film film/film.js --audio $PWD/out/mix.wav --out $PWD/out/film.mp4
```

Plan süreleri ve replik anları `film/edl.js`, replikler `film/lines.json`, planlar `film/film.js` içindedir.
