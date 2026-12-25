import sys,wave,numpy as np
# energy based segments: threshold relative to the speech level
for f in sys.argv[1:]:
  w=wave.open(f'b/{f}.wav');x=np.frombuffer(w.readframes(-1),np.int16)/32768;h=240;r=np.array([np.sqrt((x[i:i+h*2]**2).mean()) for i in range(0,len(x)-h*2,h)])
  th=np.percentile(r,85)*.09;on=r>th;S=[];a=None;last=0
  for i,o in enumerate(on):
    if o:
      if a is None:a=i
      last=i
    elif a is not None and i-last>13:
      if last-a>7:S.append((a*.01,last*.01+.03))
      a=None
  if a is not None:S.append((a*.01,last*.01+.03))
  print(f,' '.join(f'{a:.2f}-{b:.2f}' for a,b in S))
