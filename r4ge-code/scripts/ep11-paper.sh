#!/bin/sh
# Ep11: builds the picture of the study's page 9 that the research scene shows.
#   sh scripts/ep11-paper.sh /path/to/Task-analysis-for-intensive-braking-of-a-motorcycle-in-a-straight-line.pdf
# The paper is the Promocycle Foundation's "Braking Primer" (January 2004), hosted on msf-usa.org.
# The picture is third-party material: it stays in public/ep11-local/, which git ignores. Never commit it.
set -e
[ -f "$1" ] || { echo "give the path of the paper's PDF"; exit 1; }
mkdir -p public/ep11-local
pdftoppm -r 220 -f 9 -l 9 -png "$1" public/ep11-local/p
mv public/ep11-local/p-09.png public/ep11-local/paper-p09-full.png 2>/dev/null || mv public/ep11-local/p-9.png public/ep11-local/paper-p09-full.png
python3 -I - <<'P'
from PIL import Image
im = Image.open('public/ep11-local/paper-p09-full.png').convert('RGB')
W, H = im.size
# the printed area above the blank lower half: the running head down to the recommendation
im.crop((int(W * 0.045), int(H * 0.035), int(W * 0.955), int(H * 0.70))).save('public/ep11-local/paper-p09.png')
print(Image.open('public/ep11-local/paper-p09.png').size)
P
rm -f public/ep11-local/paper-p09-full.png
