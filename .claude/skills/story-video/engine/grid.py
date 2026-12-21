# usage: python3 grid.py out.jpg t1 t2 ...   (after a preview render) -> contact sheet of pv_<t>.jpg
import sys
from PIL import Image
o,T=sys.argv[1],sys.argv[2:];a=[Image.open(f'pv_{t}.jpg').resize((180,320)) for t in T];n=min(7,len(a));r=(len(a)+n-1)//n
c=Image.new('RGB',(180*n,320*r));[c.paste(x,((i%n)*180,(i//n)*320)) for i,x in enumerate(a)];c.save(o)
