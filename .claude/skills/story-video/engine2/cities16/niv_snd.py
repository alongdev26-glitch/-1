import json,numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
m=json.load(open('meta.json'));tl=json.load(open('tl.json'));sr=44100;D=m['END']+.1;n=int(D*sr);rng=np.random.default_rng(5)
class A(np.ndarray):
  def __array_ufunc__(self,uf,method,*inp,**kw):
    inp=[np.asarray(i) if isinstance(i,np.ndarray) else i for i in inp]
    if method=='__call__':
      L=[len(i) for i in inp if isinstance(i,np.ndarray) and i.ndim==1 and len(i)>1]
      if L and max(L)!=min(L):
        if uf is np.add:inp=[np.concatenate([i,np.zeros(max(L)-len(i))]) if isinstance(i,np.ndarray) and i.ndim==1 else i for i in inp]
        else:inp=[i[:min(L)] if isinstance(i,np.ndarray) and i.ndim==1 else i for i in inp]
    o=kw.pop('out',None)
    r=getattr(uf,method)(*inp,**kw)
    if o is not None and o[0].shape==r.shape:np.asarray(o[0])[...]=r;return o[0]
    return r.view(A) if isinstance(r,np.ndarray) else r
mus=np.zeros(n);sfx=np.zeros(n)
def put(b,t,s,v=1):
  i=int(t*sr)
  if i<0:s=s[-i:];i=0
  s=s[:max(0,n-i)];b[i:i+len(s)]+=s*v
PD=lambda x,w:np.pad(np.asarray(x),w).view(A)
tt=lambda d:(np.arange(int(d*sr))/sr).view(A)
def filt(x,lo=None,hi=None):
  if lo and hi:s=butter(2,[lo,hi],'band',fs=sr,output='sos')
  elif lo:s=butter(2,lo,'high',fs=sr,output='sos')
  else:s=butter(2,hi,'low',fs=sr,output='sos')
  return sosfilt(s,np.asarray(x)).view(A)
nz=lambda d:rng.standard_normal(int(d*sr)).view(A)
env=lambda d,a=.005,k=5:np.minimum(1,tt(d)/a)*np.exp(-tt(d)*k/d)
sw=lambda f0,f1,d,e=1:np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(np.linspace(0,1,int(d*sr))**e))/sr)
N=lambda k:440*2**((k-69)/12)
def marimba(k,d=.5):t=tt(d);f=N(k);return (np.sin(2*np.pi*f*t)*np.exp(-t*9)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*26)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*60))
def pluck(k,d=.6):t=tt(d);f=N(k);return sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(4+h*3))/h for h in range(1,7))*.6
def bass(k,d=.4):t=tt(d);f=N(k);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)))*np.minimum(1,t/.006)*np.exp(-t*4/d*.7)
def pad(ks,d,b=1200):
  t=tt(d);x=np.zeros(len(t))
  for k in ks:
    for dt in(-.06,.0,.07):f=N(k+dt);x+=2*((f*t+rng.random())%1)-1
  return filt(x,hi=b)*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.25)/len(ks)/2
def brass(k,d):
  t=tt(d);f=N(k)*(1+.004*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.3));p=2*np.pi*np.cumsum(f)/sr;b=np.minimum(1,t/.05);x=sum(np.sin(p*h)/h*np.clip(b*9-h+1,0,1) for h in range(1,9));return x*np.minimum(1,t/.025)*np.minimum(1,(d-t)/.08)*.5
kick=lambda:sw(150,42,.26,.4)*np.exp(-tt(.26)*11)
snare=lambda:filt(nz(.18),lo=1200)*np.exp(-tt(.18)*22)*.5+np.sin(2*np.pi*190*tt(.18))*np.exp(-tt(.18)*28)*.5
hat=lambda d=.05:filt(nz(d),lo=7000)*np.exp(-tt(d)*70)
clap=lambda:sum(PD(filt(nz(.12),900,4000)*np.exp(-tt(.12)*30),(int(o*sr),int((.04-o)*sr)))[:int(.15*sr)] for o in(0,.012,.026))*.6
W=lambda id,i=0:tl['words'][tl['LI'][id][0]+i]['start'];En=lambda id:tl['words'][sum(tl['LI'][id])-1]['end']
fx=m['FX'];F=lambda k,i=0:[f[0] for f in fx if f[1]==k][i]
# ---- music
def groove(t0,t1,bpm,prog,mel,v=1,drums=1,lead=marimba):
  b=60/bpm;i=0
  while t0+i*b/2<t1-.05:
    t=t0+i*b/2;ch=prog[(i//8)%len(prog)];st=i%8
    if st in(0,3,6):put(mus,t,bass(ch[0]-12,b*.7),.34*v)
    if st%2==1:
      for k in ch[:3]:put(mus,t,pluck(k+12,.22),.075*v)
    q=mel[i%len(mel)]
    if q is not None:put(mus,t,lead(ch[q%len(ch)]+12*(1+q//len(ch)),.5),.17*v)
    if drums:
      if st in(0,4):put(mus,t,kick(),.42*v)
      if st in(2,6):put(mus,t,clap() if drums>1 else snare(),.2*v)
      put(mus,t,hat(),.09*v*(1.3 if st%2 else .8))
    i+=1
C=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]]
ml=[0,None,2,3,None,2,1,None,4,None,3,2,None,1,2,None]
groove(0,W('09')-.05,124,C,ml,1,2)
# sad piano 09
t0=W('09',2);
for i,k in enumerate([69,72,76,74,72,69,67]):put(mus,t0+i*.42,pluck(k,1.4),.2)
put(mus,t0-.1,pad([57,60,64],3.6,900),.2)
# march for mayor
groove(W('10')-.3,En('12')+.1,112,[[55,59,62,67],[60,64,67,72]],[0,0,2,None,3,None,2,None],.9,1,lambda k,d:brass(k-12,.22)*.55)
TH=[f[0] for f in fx if f[1]=='thump'][:3]
put(mus,TH[0],pad([38,45,50,51],W('13')-TH[0]+2,500)*np.linspace(.2,1,int((W('13')-TH[0]+2)*sr)),.4)
def tense(t0,t1,v=1,bpm=138,root=38,up=0):
  b=60/bpm/2;i=0;P=[0,0,1,0,3,0,1,0];R=[0,0,-2,1]
  L=t1-t0
  while t0+i*b<t1-.04:
    t=t0+i*b;r=root+R[(i//16)%4]+(up*int(4*(t-t0)/L));put(mus,t,filt(bass(r+P[i%8],b*1.1),hi=900),.36*v)
    if i%2==0:put(mus,t,pluck(r+36+P[(i*3)%8],.16),.075*v)
    if i%8==0:put(mus,t,kick(),.6*v);put(mus,t,brass(r+12,b*3)+brass(r+19,b*3),.1*v)
    if i%8==6:put(mus,t,kick(),.4*v)
    if i%8==4:put(mus,t,snare(),.22*v)
    put(mus,t,hat(),.05*v);i+=1
  k=t0
  while k<t1-.2:
    d=min(3.5,t1-k);put(mus,k,pad([root+12,root+15,root+19,root+24],d,1100),.17*v);k+=3.4
RO=F('roar');tense(RO+.2,W('18')-.1,1);
put(mus,W('18')-.1,pad([38,39,45,51],W('19',4)-W('18')+.1,700),.42)
b=.62;k=W('18')
while k<W('19',4)-.1:put(mus,k,sw(70,40,.2)*env(.2,.004,5),.6);put(mus,k+.17,sw(62,38,.18)*env(.18,.004,5),.4);k+=b
# idea
t0=W('20')-.1
for i in range(26):
  t=t0+i*.2
  if t<W('21')-.35:put(mus,t,marimba([74,77,81,86,89,86,81,77][i%8]+(2 if t>W('20',6) else 0),.6),.1+.05*(t>W('20',6)))
put(mus,t0,pad([50,57,62,65],W('21')-t0-.3,1300),.25)
tense(W('21')-.35,W('24',9)-.2,1.0,150,40,1);tense(W('24',9)-.2,F('send')-.02,.75,168,43,2)
# after silence : wonder
FZ=F('freeze');MO=F('morph');put(mus,FZ,pad([62,69,74,76],MO-FZ,2400)*np.linspace(.3,1,int((MO-FZ)*sr)),.3)
for i in range(int((MO-FZ)/.15)):put(mus,FZ+i*.15,marimba([86,93,88,98,90,93][i%6],.7),.05)
put(mus,MO,pad([53,60,65,69,72],F('bigthud')-MO+.2,3000),.32)
for i in range(18):
  if MO+i*.16<F('bigthud')-.1:put(mus,MO+i*.16,marimba([77,81,84,89,84,81][i%6],.6),.09)
# victory
V0=W('26')-.05
def vic(t0,t1,v=1,bpm=126):
  P=[[53,57,60,65],[55,59,62,67],[57,60,64,69],[60,64,67,72]];groove(t0,t1,bpm,P,[4,None,3,4,None,5,4,3,2,None,3,None,4,None,None,None],v,2,lambda k,d:brass(k-12,.3)*.55+marimba(k,.3)*.5)
  b=60/bpm*4;k=t0;i=0
  while k<t1-.3:d=min(b,t1-k);put(mus,k,pad(P[i%4],d,2600),.24*v);k+=b;i+=1
vic(V0,W('28')-.45,1.05)
put(mus,W('28')-.4,pad([53,60,65,69],1.7,1800),.34);put(mus,W('28')+1.25,pad([55,62,67,71],1.6,2200),.34)
for i,k in enumerate([72,77,81,84,83,79,83,86]):put(mus,W('28')-.35+i*.36,pluck(k,1.3),.2)
vic(W('29')-.15,F('poof',-1)-.15,.85,120)
groove(W('30',5)+.15,F('tada',-1)-.05,118,C,ml,.95,2)
vic(F('tada',-1),m['END']-.25,1.05,126);put(mus,m['END']-.3,sum(pluck(k,1) for k in(53,60,65,69)),.12)
# ---- sfx
def bell(f,d=.5):t=tt(d);return(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.01*t)+.2*np.sin(2*np.pi*f*3.02*t))*np.exp(-t*6/d)*np.minimum(1,t/.003)
def whoosh(d=.45,a=300,b=5000):x=nz(d);t=np.linspace(0,1,len(x));return (filt(x,a,1400)*np.sin(np.pi*t)**2+filt(x,1500,b)*np.sin(np.pi*t**1.6)**3)*.9
def boom(d=1.1,f=70):return sw(f*1.6,f*.45,d,.35)*env(d,.003,5)+filt(nz(d),hi=260)*env(d,.003,8)*2.2
def poof():return filt(nz(.55),250,3200)*env(.55,.006,5)*1.1+sw(380,90,.35)*env(.35,.004,5)*.7
def pop(f=520):return sw(f,f*1.9,.09)*env(.09,.002,3)
def voice(f0,d,vib=6,form=(700,1200,2600)):
  t=tt(d);f=f0 if hasattr(f0,'__len__') else f0*np.ones(len(t));f=f*(1+.03*np.sin(2*np.pi*vib*t));p=np.cumsum(f)/sr;s=2*(p%1)-1;return sum(filt(s,q*.85,q*1.18)*g for q,g in zip(form,(1,.6,.25)))
def crowd(d,k=26,hi=1.0,shape='yay'):
  x=np.zeros(int(d*sr))
  for i in range(k):
    dd=d*(.6+.4*rng.random());t=np.linspace(0,1,int(dd*sr));f=rng.uniform(130,360)*hi*(1+.35*np.sin(np.pi*t)*rng.random());v=voice(f,dd,rng.uniform(4,8),(rng.uniform(600,850),rng.uniform(1100,1500),2600))*np.sin(np.pi*t)**.6;o=int(rng.random()*(d-dd)*sr);x[o:o+len(v)]+=v[:len(x)-o]
  return x/np.sqrt(k)*.8+filt(nz(d),700,3500)*np.hanning(int(d*sr))*.12
def laugh(d=1.2,k=7):
  x=np.zeros(int((d+.3)*sr))
  for i in range(k):
    f=rng.uniform(260,480);r=rng.uniform(.13,.18);o=rng.random()*.15
    for j in range(int(d/r)):
      v=voice(np.linspace(f*1.1,f*.85,int(.09*sr)),.09,0,(850,1400,2800))*np.hanning(int(.09*sr));q=int((o+j*r)*sr);x[q:q+len(v)]+=v[:max(0,len(x)-q)]*(1-j*r/d*.4)
  return x/np.sqrt(k)
def roar(d=2.0):
  t=tt(d);e=np.minimum(1,t/.12)*np.minimum(1,(d-t)/.6);f=95*(1+.35*np.sin(np.pi*np.minimum(1,t/d)))*(1+.06*rng.standard_normal(len(t)).cumsum()/60);am=1+.7*np.sign(np.sin(2*np.pi*(31+6*np.sin(t*3))*t));s=2*((np.cumsum(f)/sr)%1)-1;x=(filt(s*am,120,900)*1.4+filt(nz(d)*am,250,1900)*.8+filt(s*am,hi=160)*1.3);return np.tanh(x*2.4)*e
def clicks(ts,f=2600):
  x=np.zeros(int((max(ts)+.05)*sr))
  for q in ts:k=filt(nz(.025),lo=f)*env(.025,.001,5);i=int(q*sr);x[i:i+len(k)]+=k
  return x
S={
'ding':lambda:np.concatenate([bell(1180,.12)[:int(.09*sr)],bell(1570,.5)])*.33,'whoosh':lambda:whoosh()*.6,'pop':lambda:pop()*.6,'sparkle':lambda:sum(PD(bell(f,.4),(int(i*.055*sr),int((.4-i*.055)*sr)))for i,f in enumerate([1568,1976,2349,2637,3136]))*.13,
'type':lambda:clicks([i*.085+rng.random()*.03 for i in range(9)])*.5,'key':lambda:(clicks([0])+PD(pop(900)*.35,(0,2000))[:len(clicks([0]))])*.55,'rattle':lambda:filt(nz(1.0),300,2500)*(np.sin(2*np.pi*27*tt(1.0))>0)*np.linspace(.3,1,int(sr*1.0))*.35,
'fire':lambda:(PD(boom(.7,80),(0,int(.9*sr)))*.7+filt(nz(1.6),200,2600)*env(1.6,.05,3)*(.7+.6*(rng.random(int(1.6*sr))>.9995))*.8),'boing':lambda:sw(180,520,.45)*np.sin(2*np.pi*13*tt(.45))*env(.45,.004,3)*.5,
'launch':lambda:PD(boom(.6,85),(0,int(.8*sr)))*.6+sw(240,1700,1.4)*np.hanning(int(1.4*sr))*.22+filt(nz(1.4),300,3500)*env(1.4,.03,3)*.55,'fall':lambda:sw(1500,320,.75)*np.minimum(1,tt(.75)/.05)*.2,'thud':lambda:boom(.6,90)*.75,'dizzy':lambda:sum(PD(bell(f,.25),(int(i*.12*sr),int((.6-i*.12)*sr)))for i,f in enumerate([1800,2200,1900,2300,2000]))*.1,
'pops':lambda:sum(PD(pop(f),(int(i*.09*sr),int((.8-i*.09)*sr)))for i,f in enumerate([400,520,460,640,560,700,620,800]))*.45,'burst':lambda:PD(poof(),(0,int(.5*sr)))*.9+whoosh(1.05)[:int(1.05*sr)]*.5,'stamp':lambda:boom(.35,120)*.7,'scratch':lambda:filt(nz(.12),2200,6000)*np.hanning(int(.12*sr))*.45,
'poof':lambda:poof()*.85,'burp':lambda:voice(np.linspace(95,70,int(.32*sr)),.32,18,(350,700,1500))*env(.32,.02,2)*.55,'ticks':lambda:clicks([i*.1 for i in range(13)],3500)*.4,'applause':lambda:sum(PD(filt(nz(.03),900,3500)*env(.03,.001,4),(int(o*sr),int((1.5-o)*sr)))[:int(1.5*sr)]for o in rng.random(130)*1.3)*.28,'laugh':lambda:laugh()*.75,'grab':lambda:whoosh(.22)*.8,'sadtone':lambda:np.concatenate([brass(k,d)for k,d in((62,.28),(61,.28),(60,.7))])*.12,
'feedback':lambda:np.sin(2*np.pi*1850*tt(.28))*np.hanning(int(.28*sr))*.1,'tada':lambda:sum(PD(brass(k,.5),(int(.12*sr),0))for k in(65,69,72,77))*.1+sum(PD(brass(k,.1),(0,int(.52*sr)))[:int(.62*sr)]for k in(65,69,72))*.1,'thump':lambda:boom(1.0,58)*1.15,'heart':lambda:np.concatenate([np.concatenate([sw(75,42,.16)*env(.16,.004,4),np.zeros(int(.04*sr)),sw(65,40,.16)*env(.16,.004,4)*.7,np.zeros(int(.3*sr))])for _ in range(3)])*.8,
'roar':lambda:roar(2.0)*.82,'screams':lambda:crowd(2.4,16,1.8)*.55,'error':lambda:np.concatenate([np.sign(np.sin(2*np.pi*170*tt(.09))),np.zeros(int(.03*sr)),np.sign(np.sin(2*np.pi*150*tt(.13)))])*.13,'whistle':lambda:np.sin(2*np.pi*(2700*tt(.55)+4*np.sin(2*np.pi*28*tt(.55))))*np.minimum(1,tt(.55)/.01)*np.minimum(1,(.55-tt(.55))/.05)*.2,'paper':lambda:filt(nz(.25),lo=3000)*np.hanning(int(.25*sr))*.35,'chomp':lambda:boom(.3,130)*.8+filt(nz(.3),800,3000)*env(.3,.002,9)*.9,'chew':lambda:np.concatenate([np.concatenate([filt(nz(.09),500,2500)*np.hanning(int(.09*sr)),np.zeros(int(.13*sr))])for _ in range(5)])*.6,
'shrink':lambda:sw(1300,180,.55)*np.sin(2*np.pi*15*tt(.55))**2*env(.55,.01,1.5)*.35,'squeak':lambda:np.concatenate([sw(1500,2300,.08)*np.hanning(int(.08*sr)),np.zeros(int(.03*sr)),sw(1700,2600,.1)*np.hanning(int(.1*sr))])*.25,'growl':lambda:roar(1.4)*.38,'scratchrec':lambda:filt(nz(.3),900,5000)*np.abs(np.sin(2*np.pi*5*tt(.3)))*.55,'sting':lambda:sum(brass(k,.9)*env(.9,.004,3)for k in(50,56,62,65,68))*.17+boom(.9,70)*.7,'splat':lambda:filt(nz(.2),200,1400)*env(.2,.003,6)*.9,
'chime':lambda:(PD(bell(1318,.8),(0,int(.12*sr)))+PD(bell(1976,.8),(int(.12*sr),0)))*.17,'magic':lambda:sum(PD(bell(f,.6),(int(i*.05*sr),int((.6-i*.05)*sr)))for i,f in enumerate([880,1108,1318,1760,2217,2637,3520]))*.15+PD(sw(400,2400,.6)*np.hanning(int(.6*sr))*.12,(0,int(.6*sr))),'run':lambda:np.concatenate([np.concatenate([filt(nz(.05),200,1500)*env(.05,.002,5),np.zeros(int(.07*sr))])for _ in range(5)])*.7,'herohit':lambda:sum(brass(k,.7)*env(.7,.01,2.5)for k in(50,57,62,69))*.14+boom(.5,80)*.5,'gulp':lambda:np.concatenate([sw(420,150,.1)*np.hanning(int(.1*sr)),sw(200,330,.09)*np.hanning(int(.09*sr))])*.55,
'send':lambda:PD(whoosh(.5),(0,int(.6*sr)))*.7+bell(1568,1.1)*.3+PD(bell(2093,.95),(int(.15*sr),0))*.25,'silence':lambda:np.zeros(10),'freeze':lambda:sum(PD(bell(f,1.1),(int(i*.03*sr),int((.3-i*.03)*sr)))for i,f in enumerate([3136,2637,3520,4186,2349]))*.14+PD(filt(nz(.7),lo=4500)*env(.7,.01,5)*.4,(0,int(.7*sr))),'riser':lambda:(sw(180,1500,.4)*.3+filt(nz(.4),500,6000)*.5)*np.linspace(0,1,int(.4*sr))**2,'morph':lambda:PD(boom(.9,75),(0,int(.5*sr)))*.9+PD(S['magic'](),(0,int(1.4*sr)))[:int(1.4*sr)]*1.2,'ting':lambda:bell(2794,1.2)*.3+bell(4186,1.2)*.12,
'bigthud':lambda:boom(1.6,50)*1.4+PD(filt(nz(.4),1500,6000)*env(.4,.002,8)*.5,(0,int(1.2*sr))),'crowdup':lambda:crowd(2.0)*np.linspace(.2,1,int(2*sr))*.7,'crowdhit':lambda:crowd(1.0,30,1.1)*.6,'warm':lambda:np.zeros(10),'shaker':lambda:np.concatenate([np.concatenate([filt(nz(.09),lo=4500)*np.hanning(int(.09*sr)),np.zeros(int(.1*sr))])for _ in range(5)])*.6}
bad=0
for k in S:
  try:S[k]()
  except Exception as e:print('BAD',k,e);bad=1
if bad:raise SystemExit
for t,k,v in fx:put(sfx,t,np.asarray(S[k]()),v)
# full silence just before the freeze
i0,i1=int((F('silence')+.0)*sr),int((F('freeze')-.02)*sr);r=int(.15*sr)
g=np.ones(n);g[i0:i1]=0;g[i0-r:i0]=np.linspace(1,0,r);mus*=g;g2=np.ones(n);g2[i0+int(.5*sr):i1]=.0;g2[i0:i0+int(.5*sr)]=np.linspace(1,0,int(.5*sr));sfx*=g2
def rev(x,d=.9,mix=.14):
  ir=rng.standard_normal(int(d*sr))*np.exp(-tt(d)*6);ir=filt(ir,300,5000);ir/=np.sqrt((ir**2).sum());return x+mix*fftconvolve(x,ir)[:len(x)]
mus=rev(mus);sfx=rev(sfx,1.1,.16)
w=wave.open('voice.wav');vs=w.getframerate();vo=np.frombuffer(w.readframes(-1),np.int16)/32768;vo=np.interp(np.arange(int(len(vo)*sr/vs))*vs/sr,np.arange(len(vo)),vo);v=np.zeros(n);v[:min(n,len(vo))]=vo[:n]
rms=lambda x:np.sqrt((x[np.abs(x)>1e-3]**2).mean());mus*=.085/rms(mus);sfx=np.tanh(sfx*.55)
e=np.sqrt(np.maximum(0,filt(v**2,hi=5)));d=1-.52*np.clip(e/.05,0,1);duck=np.clip(filt(d-1,hi=8)+1,.35,1)
L=v*1.15+mus*duck+sfx*(.3+.7*duck)
fo=np.ones(n);q=int(.5*sr);fo[-q:]=np.linspace(1,0,q);L=np.tanh(L*fo*1.5)*.92
wv=wave.open('mix.wav','w');wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((L*32767).astype(np.int16).tobytes());wv.close()
print('ok',D,'rms v/m/s',rms(v),rms(mus),rms(sfx),'peak',abs(L).max())
