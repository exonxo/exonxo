#!/bin/bash
# New Year Ride poster, last step: the painted background and the type; the riders are drawn in 2D by Poster.tsx. usage: make.sh <beauty tag> <depth tag> <scale> <out name>
# All steps (work folder W, default /tmp/nyr27-poster; Blender as a Python module in $W/bpy):
#   python3 fetch.py $W/ph get hdri:qwantani_sunrise_puresky tex:asphalt_02 tex:leafy_grass model:island_tree_01 ...   (Poly Haven, CC0)
#   npx tsx export.ts                                    our own bikes and riders -> crew.json
#   PYTHONPATH=$W/bpy BG=1 python3 scene.py $W/poster3d/bG.exr 2160 24 beauty ; ... zG.exr 2160 2 depth   (BG=1: only the riders' shadows, not the riders)
#   BG=1 make.sh G G 2 poster2x
H=$(cd "$(dirname "$0")" && pwd); R=$(cd "$H/../.." && pwd); S=${W:-/tmp/nyr27-poster}; P=$S/poster3d; mkdir -p $P/lay $R/public/nyr27
PYTHONPATH=$S/bpy python3 $H/load.py $P/b$1.exr $P/b$1.npy $P/z$2.exr $P/z$2.npy >/dev/null 2>&1
python3 -I $H/comp.py $P/b$1.npy $P/z$2.npy $P/lay || exit 1
convert $P/lay/sky.png -quality 93 $R/public/nyr27/poster-sky.jpg; cp $P/lay/fore.png $R/public/nyr27/poster-crew.png
cd $R; timeout 90 env ENTRY=src/episodes/nyr27/poster/entry.tsx SLIM=1 SCALE=$3 OUT=out/frames/nyr27-poster node scripts/stills.mjs Dev $4:0 </dev/null 2>&1 | tail -2 | cut -c1-300
