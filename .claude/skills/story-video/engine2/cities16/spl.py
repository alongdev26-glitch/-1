import wave,numpy as np,sys
w=wave.open(sys.argv[1]);x=np.frombuffer(w.readframes(-1),np.int16)/32768;h=240
e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);on=e>max(.004,np.percentile(e,90)*.035);o=[];s=None;off=0
for i,v in enumerate(list(on)+[False]*60):
    if v:
        if s is None:s=i
        off=0
    elif s is not None:
        off+=1
        if off>=45:o.append((s/100,(i-off+1)/100));s=None;off=0
print(o)
