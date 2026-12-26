#!/bin/bash
# kontrol.sh <proje> [genislik] [sutun] : her plandan bir kare alir -> <proje>/out/kontrol.jpg  (TS=1.2,3.4 ile elle zaman; UC=1 ile her planin ILK ve SON karesi)
set -e; K="$(cd "$(dirname "$0")" && pwd)"; P="$(cd "$1" && pwd)"; W=${2:-800}; mkdir -p "$P/out/k"; rm -f "$P"/out/k/*.jpg
[ -n "$UC" ] && TS=$(node -e "import('file://$P/film/edl.js').then(m=>console.log(m.SHOTS.flatMap(s=>[s.t0+.001,Math.max(s.t0+.001,s.t1-.033)]).map(x=>x.toFixed(3)).join(',')))")
TS=${TS:-$(node -e "import('file://$P/film/edl.js').then(m=>console.log(m.SHOTS.map(s=>(s.t0+Math.min(s.d*.62,s.d-.05)).toFixed(2)).join(',')))")}
node "$K/render.mjs" --root "$P" --film film/film.js --w $W --h $((W*9/16)) --sub ${SUB:-1} --stills $TS --out "$P/out/k/k.jpg" | grep -v ' ms' || true
python3 "$K/sheet.py" "$P/out/kontrol.jpg" ${3:-4} $(ls "$P"/out/k/k_*.jpg | sort -V); echo "$P/out/kontrol.jpg"
