# pvs.sh name w cols  (times read from file $1.t)
rm -rf pv_$1; mkdir pv_$1; for i in 0 1 2; do (timeout 170 node rn.js pv $(python3 -c "print(','.join(open('$1.t').read().strip().split(',')[$i::3]))") pv_$1) & done; wait
python3 - $1 $2 $3 $4 <<'P'
import sys,glob
from PIL import Image,ImageDraw
n_,w,n,per=sys.argv[1],*map(int,sys.argv[2:5]);h=w*16//9
f=sorted(glob.glob(f'pv_{n_}/*.jpg'))
for k in range(0,len(f),per):
  g=f[k:k+per];im=Image.new('RGB',(w*n,h*((len(g)+n-1)//n)))
  for i,q in enumerate(g):
    a=Image.open(q).resize((w,h));ImageDraw.Draw(a).text((4,4),q.split('/')[-1][:-4],fill='red',stroke_fill='white',stroke_width=2);im.paste(a,(i%n*w,i//n*h))
  im.save(f'{n_}_{k//per}.jpg',quality=85)
print(len(f))
P
