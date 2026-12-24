# usage: pv.sh "t1,t2,.." out  (parallel 3)
rm -rf pv_$2; mkdir pv_$2; python3 - "$1" > pv_$2/l <<'P'
import sys
t=sys.argv[1].split(',');n=3
for i in range(n):print(','.join(t[i::n]))
P
while read l; do [ -n "$l" ] && timeout 115 node rn.js pv "$l" pv_$2 & done < pv_$2/l; wait
python3 - $2 <<'P'
import sys,glob
from PIL import Image,ImageDraw
f=sorted(glob.glob(f'pv_{sys.argv[1]}/*.jpg'));n=8
for k in range(0,len(f),24):
  g=f[k:k+24];w,h=250,444;im=Image.new('RGB',(w*n,h*((len(g)+n-1)//n)))
  for i,q in enumerate(g):
    a=Image.open(q).resize((w,h));ImageDraw.Draw(a).text((4,4),q.split('/')[-1][:-4],fill='red',stroke_fill='white',stroke_width=2);im.paste(a,(i%n*w,i//n*h))
  im.save(f'{sys.argv[1]}_{k//24}.jpg',quality=85);print(len(g))
P
