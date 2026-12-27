# pv.sh n [w cols per]  : preview two moments of each shot of story n
n=$1; node rn.js $n meta || exit 1; python3 - $n <<'P'
import json,sys
n=sys.argv[1];m=json.load(open(f'meta_{n}.json'));c=m['cuts']+[m['END']];o=[]
for i in range(len(c)-1):
  d=c[i+1]-c[i]
  if d<.25:print('SHORT',i,c[i],d)
  if d>5.2:print('LONG',i,round(c[i],2),round(d,2))
  o+=[c[i]+d*.3,c[i]+d*.82]
T=sorted(set(round(q,2) for q in o));open(f'pt_{n}','w').write('\n'.join(','.join(str(x) for x in T[i::3]) for i in range(3)))
print(n,'shots',len(c)-1,'len',round(m['END'],1))
P
rm -rf pv_$n; mkdir pv_$n; for i in 1 2 3; do (RS=.4 timeout 170 node rn.js $n pv $(sed -n ${i}p pt_$n) pv_$n) & done; wait
python3 - $n ${2:-190} ${3:-10} ${4:-40} <<'P'
import sys,glob
from PIL import Image,ImageDraw
n_,w,n,per=sys.argv[1],*map(int,sys.argv[2:5]);h=w*16//9
f=sorted(glob.glob(f'pv_{n_}/*.jpg'))
for k in range(0,len(f),per):
  g=f[k:k+per];im=Image.new('RGB',(w*n,h*((len(g)+n-1)//n)))
  for i,q in enumerate(g):
    a=Image.open(q).resize((w,h));ImageDraw.Draw(a).text((4,4),q.split('/')[-1][:-4],fill='red',stroke_fill='white',stroke_width=2);im.paste(a,(i%n*w,i//n*h))
  im.save(f'c_{n_}_{k//per}.jpg',quality=85)
print(len(f))
P
