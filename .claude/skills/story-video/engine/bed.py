import json,numpy as np,wave
W=json.load(open('words.json'));LI=json.load(open('lines.json'))
WT=lambda li,wi=0:W[LI[li][0]+wi]['start']
sr=44100;D=W[-1]["end"]+5.1;t=np.arange(int(sr*D))/sr;out=np.zeros_like(t);rng=np.random.default_rng(3)
N=lambda n:440*2**((n-69)/12)
def tone(f,t0,dur,vol=.2,typ='sin',att=.005,rel=None):
  i0=int(t0*sr);i1=min(len(t),int((t0+dur)*sr))
  if i1<=i0:return
  tt=t[i0:i1]-t0
  if typ=='sin':s=np.sin(2*np.pi*f*tt)
  elif typ=='m':s=np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt)+.15*np.sin(6*np.pi*f*tt)
  elif typ=='saw':s=sum(np.sin(2*np.pi*f*k*tt)/k for k in range(1,8))*.5
  elif typ=='pluck':s=np.sin(2*np.pi*f*tt)*np.exp(-tt*9)+.4*np.sin(4*np.pi*f*tt)*np.exp(-tt*14)
  e=np.minimum(1,tt/att)*np.exp(-tt/((rel or dur)/3));out[i0:i1]+=s*e*vol
def noise(t0,dur,vol,smooth=1,fade='hann'):
  i0=int(t0*sr);L=min(int(dur*sr),len(t)-i0)
  if L<=0:return
  nz=rng.standard_normal(L)
  if smooth>1:nz=np.convolve(nz,np.ones(smooth)/smooth,'same')
  k=np.hanning(L) if fade=='hann' else np.exp(-np.arange(L)/(L/4))
  out[i0:i0+L]+=nz*k*vol
def sweep(t0,dur,f0,f1,vol):
  i0=int(t0*sr);L=min(int(dur*sr),len(t)-i0);f=np.linspace(f0,f1,L);out[i0:i0+L]+=np.sin(2*np.pi*np.cumsum(f)/sr)*np.hanning(L)*vol
def section(t0,t1,prog,b,mel,bassv=.16,melv=.1,typ='pluck',perc=True):
  n=int((t1-t0)/b)
  for i in range(n):
    tt=t0+i*b;ch=prog[(i//8)%len(prog)]
    tone(N(ch[mel[i%len(mel)]]+12),tt,b*1.6,melv,typ,.003,b*1.4)
    if i%4==0:tone(N(ch[0]-12),tt,b*4,bassv,'sin',.01,b*4)
    if perc and i%2==1:noise(tt,.05,.03,1,'exp')
    if perc and i%4==0:tone(60,tt,.2,.25,'sin',.002,.15)
def drone(t0,t1,n,v=.3):tone(N(n),t0,t1-t0,v,'m',.8,(t1-t0)*.8)
def hb(t0,t1,step=.85,v=.35):
  for k in range(int((t1-t0)/step)):tt=t0+k*step;tone(55,tt,.15,v,'sin',.002,.12);tone(50,tt+.22,.15,v*.7,'sin',.002,.12)
b=.32;prog=[[62,65,69,72],[58,62,65,69],[60,64,67,70],[57,61,64,67]]
def vol_at(tt):
  if WT(6,0)<=tt<WT(15,8):return 0.0
  if WT(15,8)<=tt:return 1.15
b=.3
def secp(t0,t1,prog,v=1,mode='mys'):
  i=int(t0/b)
  while i*b<t1:
    tt=i*b;ch=prog[(i//8)%len(prog)]
    if mode=='mys':
      if i%2==0:tone(N(ch[(i//2)%4]+12),tt,b*1.6,.04*v,'pluck',.003,b*1.4)
      if i%8==0:tone(N(ch[0]-24),tt,b*8,.16*v,'m',.08,b*8)
      if i%4==2:noise(tt,.03,.015*v,1,'exp')
    elif mode=='dark':
      if i%4==0:tone(N(ch[0]-24),tt,b*4,.22*v,'m',.05,b*4)
      if i%8==0:tone(48,tt,.35,.4*v,'sin',.002,.3)
      if i%2==1:tone(N(ch[2]+12),tt,b,.025*v,'sin',.01,b)
    elif mode=='epic':
      if i%2==0:tone(N(ch[(i//2)%4]+12),tt,b*1.4,.05*v,'pluck',.003,b*1.2)
      if i%4==0:tone(N(ch[0]-24),tt,b*3.8,.2*v,'m',.01,b*3.6);tone(56,tt,.2,.32*v,'sin',.002,.15)
      if i%4==2:noise(tt,.1,.06*v,2,'exp')
    i+=1
PM=[[57,60,64,69],[53,57,60,65],[55,59,62,67],[52,56,59,64]]
PD=[[50,53,57,62],[49,52,56,61],[46,50,53,58],[45,49,52,57]]
PL=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]]
secp(0,WT(1,0),PL,1.0,'epic');secp(WT(1,0),WT(2,3),PM,.75,'mys');secp(WT(2,3),WT(4,0),PM,.9,'mys');secp(WT(4,0),D,PD,.55,'dark')
for w in (WT(0,8),):
  for k in range(8):tone(N(84+(k%4)*3),w+k*.06,.35,.07,'pluck',.002,.3)
hb(WT(1,0),WT(1,7),.8,.3)
tone(N(36),WT(2,3)-.05,1.2,.3,'m',.01,1)
sweep(WT(3,9)-.1,.9,200,1400,.18)
tone(N(31),WT(4,0)-.05,2.5,.3,'m',.01,2.2)
dl=int(.13*sr);y=out.copy()
for k in range(1,4):y[k*dl:]+=out[:-k*dl]*(.3**k)
y/=np.max(np.abs(y))*1.12
ww=wave.open('bed.wav','w');ww.setnchannels(1);ww.setsampwidth(2);ww.setframerate(sr);ww.writeframes((y*32767).astype(np.int16).tobytes());ww.close();print('bed',D)
