import wave,numpy as np,sys
for f in sys.argv[1:]:
  w=wave.open(f);sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
  h=sr//50;e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)])>.01
  seg=[];s=None;last=-99
  for i,v in enumerate(e):
    if v:
      if s is None:s=i
      last=i
    elif s is not None and i-last>7:seg.append((s/50,last/50+.02));s=None
  if s is not None:seg.append((s/50,last/50+.02))
  print(f,len(a)/sr,' '.join(f'{x:.2f}-{y:.2f}' for x,y in seg if y-x>.05))
