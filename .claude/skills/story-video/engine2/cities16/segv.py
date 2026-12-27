import wave,numpy as np,sys,json
n,a,b=int(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3])
w=wave.open(f'b/s{n}.wav');r=w.getframerate();x=np.frombuffer(w.readframes(-1),np.int16)/32768;h=int(.01*r);e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);on=e>max(.004,np.percentile(e,90)*.035);o=[];s=None
for i in range(int(a*100),int(b*100)):
  if on[i] and s is None:s=i
  if s is not None and not on[i:i+7].any():o.append((s/100,i/100));s=None
print(n,o);print('  ',[(q['li'],' '.join(q['w'])[:14],q['a'],q['b']) for q in json.load(open(f'b/a{n}.json')) if q['b']>a and q['a']<b])
