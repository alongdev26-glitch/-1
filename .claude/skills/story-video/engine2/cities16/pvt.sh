# pvt.sh n t1 t2 ...  quick look at given times (one row)
n=$1;shift;rm -rf pq_$n;mkdir pq_$n;a=("$@");h=$(( (${#a[@]}+1)/2 ))
A=$(IFS=,;echo "${a[*]:0:$h}");B=$(IFS=,;echo "${a[*]:$h}")
(RS=.4 timeout 100 node rn.js $n pv $A pq_$n)& [ -n "$B" ]&&(RS=.4 timeout 100 node rn.js $n pv $B pq_$n)& wait
python3 - $n <<'P'
import sys,glob
from PIL import Image,ImageDraw
n=sys.argv[1];f=sorted(glob.glob(f'pq_{n}/*.jpg'));w=230;h=w*16//9;c=8
im=Image.new('RGB',(w*c,h*((len(f)+c-1)//c)))
for i,q in enumerate(f):
  a=Image.open(q).resize((w,h));ImageDraw.Draw(a).text((4,4),q.split('/')[-1][:-4],fill='red');im.paste(a,(i%c*w,i//c*h))
im.save(f'q_{n}.jpg',quality=85)
P
