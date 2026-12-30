import sys,json,numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
NN=int(sys.argv[1]);BB=NN%200;SPN=NN in(16,17) or NN>200;FR=round(json.load(open(f'meta_{NN}.json'))['END']*24)
m=json.load(open(f'meta_{NN}.json'));tl=json.load(open(f'tl_{NN}.json'));sr=44100;D=FR/24;n=round(D*sr);rng=np.random.default_rng(5+NN)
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

def mbx(k,d=1.1):t=tt(d);f=N(k+12);return (np.sin(2*np.pi*f*t)*np.exp(-t*4)+.3*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*12)+.1*np.sin(2*np.pi*f*5.9*t)*np.exp(-t*25))*.8
def pno(k,d=1.8):t=tt(d);f=N(k);return sum(np.sin(2*np.pi*f*h*(1+.0003*h*h)*t)*np.exp(-t*(1.6+h*1.1))*q for h,q in enumerate([1,.55,.3,.18,.1,.05],1))*np.minimum(1,t/.004)*.75
MC=[[45,52,57,60],[44,52,56,59],[41,48,53,57],[40,47,52,56]]
MM=[69,None,72,None,76,75, 71,None,68,None,64,68, 69,None,65,None,72,69, 71,68,None,64,None,None]
def theme(t0,t1,st=.25,inst=mbx,v=.12,ch=MC,ml=MM,pd=.24,pb=900,beat=0,o=0):
  i=0
  while t0+i*st<t1-.1:
    t=t0+i*st;c=ch[(i//6)%4];q=ml[i%24]
    if q is not None:put(mus,t,inst(q+o),v)
    if i%6==0:d=min(st*6+.3,t1-t);put(mus,t,pad(c,d,pb),pd);put(mus,t,bass(c[0]-12 if c[0]>44 else c[0],.5),.2)
    if i%3==0:put(mus,t,pluck(c[1+(i//3)%3]+12,.3),.07)
    if beat and i%3==0:put(mus,t,kick(),.3*beat)
    if beat and i%6==3:put(mus,t,hat(.05),.12*beat)
    i+=1
def drone(t0,t1,v=.36,ks=(38,45,50,51),b=600,rise=0):
  d=t1-t0;x=pad(list(ks),d,b)
  if rise:x=x*np.linspace(.25,1,len(x))
  put(mus,t0,x,v)
def hearts(t0,t1,p=.8,v=.5):
  for q in np.arange(t0,t1,p):put(mus,q,sw(70,40,.2)*env(.2,.004,5),v);put(mus,q+.18,sw(62,38,.18)*env(.18,.004,5),v*.65)
CC=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]]
FM=[0,None,2,None,3,2,None,0, 1,None,2,4,None,2,1,None]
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

def seq(l):return sum(PD(x,(int(o*sr),0)) for o,x in l)
def barkS():
  t=tt(.2);f=430*np.exp(-t*5)+210;p=np.cumsum(f)/sr;s=2*(p%1)-1
  return (filt(s,500,1500)*1.6+filt(nz(.2),700,3000)*.5)*np.minimum(1,t/.008)*np.exp(-t*13)
def growlS(d):
  t=tt(d);f=82+8*np.sin(t*5);p=np.cumsum(f)/sr;s=2*(p%1)-1;am=.55+.45*np.sign(np.sin(2*np.pi*27*t));return (filt(s*am,120,900)*1.3+filt(nz(d)*am,300,1400)*.35)*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.3)
def fart(d,f0,f1,wob=.35,lo=60,hi=1500,q=7):
  t=tt(d);r=np.cumsum(rng.standard_normal(len(t)))*.0;w=np.interp(t,np.linspace(0,d,int(d*q)+2),rng.uniform(1-wob,1+wob,int(d*q)+2));f=np.geomspace(f0,f1,len(t))*w;p=np.cumsum(f)/sr%1
  x=np.where(p<.28,np.sin(np.pi*p/.28),-.18)+.25*np.where(p<.12,1,0);x=x*(.75+.25*np.interp(t,np.linspace(0,d,int(d*q*3)+2),rng.uniform(0,1,int(d*q*3)+2)))
  return (np.tanh(filt(x,lo,hi)*2.2)+filt(nz(d),300,2500)*.09)*np.minimum(1,t/.012)*np.minimum(1,(d-t)/.05)
def gurg(d,b=120):
  x=0
  for i in range(int(d*11)):
    o=i/11+rng.uniform(0,.05);f=b*rng.uniform(.8,2.2);x=PD(sw(f,f*rng.uniform(1.4,2.4),.13)*np.hanning(int(.13*sr)),(int(o*sr),0))*rng.uniform(.4,1)+x
  g=growlS(d)*.35;return x*.75+g
def sirenS(d):t=tt(d);f=760+240*np.sign(np.sin(2*np.pi*2.6*t));p=np.cumsum(f)/sr;return filt(np.sign(np.sin(2*np.pi*p)),500,3500)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.15)*.22
S.update({'squeak2':lambda:np.concatenate([fart(.34,300,520,.16,250,3500,14)*.55,np.zeros(int(.05*sr)),fart(.12,560,760,.1,300,4000,14)*.45]),
'squeak':lambda:fart(.42,240,150,.25,150,2500,11)*.7,'BIG':lambda:PD(fart(1.75,95,58,.4,45,1300,9)*1.5+PD(sw(60,34,1.7)*env(1.7,.02,2)*.8,0),(0,int(.1*sr)))+PD(fart(.5,150,70,.3,60,1500,12)*.9,(int(1.35*sr),0)),
'gurgle':lambda:gurg(.8)*.9,'gurgleL':lambda:gurg(1.1,85)*1.15,'siren':lambda:sirenS(1.1),'alarm':lambda:sirenS(3.4)*.8+seq([(i*.23,np.sin(2*np.pi*1760*tt(.1))*.12) for i in range(14)]),
'slam':lambda:boom(.8,70)*1.1+filt(nz(.1),600,4000)*env(.1,.001,5)*.6,'sniff':lambda:seq([(0,filt(nz(.2),900,4500)*np.linspace(0,1,int(.2*sr))**1.5*.5),(.24,filt(nz(.2),1100,5000)*np.linspace(0,1,int(.2*sr))**1.5*.6)]),
'gasm':lambda:filt(nz(.8),250,1300)*np.hanning(int(.8*sr))*.8+sw(120,90,.8)*np.hanning(int(.8*sr))*.12,'step':lambda:filt(nz(.09),120,1100)*env(.09,.002,5)*1.0+sw(110,60,.1)*env(.1,.002,5)*.7,
'bubble':lambda:sw(180,900,.45)*np.hanning(int(.45*sr))*.4+PD(sw(700,1500,.12)*np.hanning(int(.12*sr))*.3,(int(.4*sr),0)),'flyup':lambda:sw(320,1500,1.3)*(1+.0*tt(1.3))*np.hanning(int(1.3*sr))*.2+whoosh(1.0)*.5,
'plate':lambda:seq([(0,bell(2350,.3)*.3),(.02,bell(3170,.22)*.2),(0,filt(nz(.03),2000,8000)*env(.03,.001,4)*.4)]),'munch':lambda:seq([(o,filt(nz(.08),400,2600)*env(.08,.004,4)*.9) for o in(0,.12)]),
'strain':lambda:filt(np.sign(sw(170,230,.9)),200,900)*np.hanning(int(.9*sr))*.16,'drip':lambda:sw(700,1500,.07)*env(.07,.003,3)*.4,'quack':lambda:filt(2*((np.cumsum(np.linspace(420,280,int(.11*sr)))/sr)%1)-1,600,2200)*env(.11,.005,3)*.45,
'hihi':lambda:seq([(i*.11,sw(900+i*70,1300+i*70,.08)*np.hanning(int(.08*sr))*.3) for i in range(5)]),'gasp':lambda:filt(nz(.5),700,3500)*np.linspace(0,1,int(.5*sr))**1.3*.6+crowd(.5,12,1.2)*.35,
'hit':lambda:boom(.45,80)*.9+sum(brass(k,.35) for k in(38,44,50))*.16,'sadp':lambda:sum(PD(pno(k,1.8),(int(i*.06*sr),0)) for i,k in enumerate([57,60,64]))*.25,
'quake':lambda:(filt(nz(1.8),30,260)*1.6+sw(48,30,1.8)*.7)*np.hanning(int(1.8*sr)),'nope':lambda:seq([(0,np.sign(np.sin(2*np.pi*175*tt(.12)))*.14),(.16,np.sign(np.sin(2*np.pi*140*tt(.25)))*.14)]),
'creak':lambda:filt(2*((np.cumsum(np.linspace(70,150,int(.4*sr)))/sr)%1)-1,500,2600)*np.hanning(int(.4*sr))*.35,'sting2':lambda:sum(brass(k,.9)*np.exp(-tt(.9)*2) for k in(50,56,62,65))*.24+boom(.9,60)*.7,
'cricket':lambda:seq([(o,np.sin(2*np.pi*4300*tt(.16))*(np.sin(2*np.pi*38*tt(.16))>0)*.1) for o in(0,.28)]),'hatch':lambda:boom(1.2,55)*1.2+filt(np.sign(sw(80,140,.9)),200,1200)*np.hanning(int(.9*sr))*.2+PD(whoosh(.7),(0,int(.5*sr)))*.7,
'mystic':lambda:sum(PD(bell(f,1.4),(int(i*.16*sr),0)) for i,f in enumerate([622,740,932,1245]))*.13,'stop':lambda:boom(1.1,48)*1.1,'drone':lambda:boom(1.5,40)*.7,'eyes':lambda:sw(90,240,.5)*np.hanning(int(.5*sr))*.4+growlS(1.8)*.8,
'low':lambda:boom(1.3,52)*.8,'boomy':lambda:boom(1.0,60)*.9,'ting':lambda:bell(2349,1.0)*.22,
'owl':lambda:seq([(o,np.sin(2*np.pi*f*tt(d))*np.hanning(int(d*sr))*.22) for o,f,d in((0,390,.22),(.34,400,.16),(.56,385,.5))]),
'hum':lambda:(filt(np.sign(sw(98,104,1.4)),80,700)*.25+sw(300,620,1.4)*.08)*np.hanning(int(1.4*sr)),
'clock':lambda:seq([(o,(bell(196,2.0)+.6*bell(392,1.6)+.4*bell(587,1.2))*.24) for o in(0,.75)]),
'gulp':lambda:seq([(0,sw(330,140,.11)*env(.11,.004,3)*.6),(.1,sw(150,300,.09)*env(.09,.004,3)*.5)]),
'btn':lambda:(filt(nz(.04),900,5000)*env(.04,.001,5)*.9+sw(180,90,.09)*env(.09,.002,4)*.8),
'bark':lambda:seq([(0,barkS()),(.33,barkS()*.95),(.8,barkS())])*.8,'whine':lambda:sw(900,1300,.35)*np.hanning(int(.35*sr))*.16+PD(sw(1250,700,.5)*np.hanning(int(.5*sr))*.16,(int(.33*sr),0)),
'growl':lambda:growlS(1.6)*.75,'slide':lambda:filt(nz(1.0),200,1800)*np.hanning(int(1.0*sr))*.5+filt(np.sign(sw(70,95,1.0)),100,500)*np.hanning(int(1.0*sr))*.12,
'thud':lambda:boom(.5,85)*.8+filt(nz(.08),500,3000)*env(.08,.001,5)*.6,'bang':lambda:seq([(o,boom(.3,110)*.7+filt(nz(.1),300,2500)*env(.1,.001,5)*.6) for o in(.12,.3)]),
'descend':lambda:(filt(np.sign(sw(120,62,5.0)),60,420)*.28+filt(nz(5.0),100,500)*.5)*np.minimum(1,tt(5.0)/.3)*np.minimum(1,(5-tt(5.0))/.4),
'beep':lambda:np.sin(2*np.pi*880*tt(.16))*np.minimum(1,(.16-tt(.16))/.03)*.22,
'flick':lambda:seq([(o,filt(np.sign(np.sin(2*np.pi*100*tt(d)))+nz(d)*.5,900,6000)*.28) for o,d in((0,.06),(.1,.03),(.17,.09),(.33,.04))]),
'poweroff':lambda:sw(520,38,.8)*env(.8,.005,3)*.45+boom(.7,60)*.5,'dinglow':lambda:(bell(622,1.6)+.5*bell(466,1.6))*.3,'ding2':lambda:seq([(0,bell(1318,.9)*.25),(.22,bell(1046,1.2)*.25)]),
'warp':lambda:sw(700,90,1.2)*(.6+.4*np.sin(2*np.pi*9*tt(1.2)))*np.hanning(int(1.2*sr))*.4+whoosh(1.0)*.4,
'tickrev':lambda:seq([(i*.22,(filt(nz(.03),2200,6000)*env(.03,.001,5))[::-1]*.9+bell(2600,.05)*.06) for i in range(8)]),
'echo':lambda:seq([(i*.28,filt(nz(.12),500,1600)*np.hanning(int(.12*sr))*.3*.6**i) for i in range(4)]),
'step1':lambda:filt(nz(.09),120,1100)*env(.09,.002,5)*1.2+sw(110,60,.1)*env(.1,.002,5)*.6,
'steps':lambda:seq([(i*.32,filt(nz(.07),150,1300)*env(.07,.002,5)) for i in range(5)])*.8,
'riserl':lambda:(sw(110,900,1.4)*.18+filt(nz(1.4),400,5000)*.35)*np.linspace(0,1,int(1.4*sr))**2,
'exhale':lambda:filt(nz(.6),700,2600)*np.hanning(int(.6*sr))*.35,'warmth':lambda:sum(PD(bell(f,1.4),(int(i*.07*sr),0))for i,f in enumerate([523,659,784,1047,1319]))*.12,
'shutter':lambda:clicks([0,.07],2200)*.75,'rewind':lambda:sw(500,2600,.8)*(np.sin(2*np.pi*24*tt(.8))>0)*.12+filt(nz(.8),1500,7000)*(np.sin(2*np.pi*24*tt(.8))>-.3)*.22,
'glass':lambda:filt(nz(.1),350,2200)*env(.1,.001,5)*.9+bell(1450,.18)*.08+sw(170,90,.14)*env(.14,.002,4)*.7,
'laughk':lambda:seq([(i*.17,filt(2*((np.cumsum(np.linspace(300,250,int(.1*sr)))/sr)%1)-1,500,1600)*np.hanning(int(.1*sr))*.5*(1-.1*i)) for i in range(5)]),
'boing':lambda:sw(180,520,.45)*np.sin(2*np.pi*13*tt(.45))*env(.45,.004,3)*.5})

CU={17:'0G 4H 5G 8S 11F 12S 13T 15X 17S 19F 20G 22X 23F 24H 25G',1:'0G 3D 4G 9F 11S 15F 17T 19F 21S 23H 24G',2:'0G 1T 2G 4F 6T 8D 10X 11F 14G 16S 17H 18G',3:'0G 4H 7G 8S 13D 14G 16H 18G',4:'0G 2F 13G 15D 16X 17T 18X 19T 21H 23G',5:'0F 3D 7T 8B 9D 11H 13S 16H 18G',6:'0G 4F 5S 8D 9G 10H 11X 12G 14S 16H 18G',7:'0G 1F 6T 8S 12L 16H 18G',8:'0G 8T 11X 12D 13S 15X 16H 18G',9:'0G 5F 7T 8S 10D 11S 12T 13X 14H 16G',10:'0F 2G 3T 5S 11H 12G 13X 14H 15S 16H 17G',11:'0F 5D 6S 10X 11H 12F 13S 14H 16G',12:'0F 4D 8X 9T 10G 13S 15X 16S 18G',13:'0G 4F 6X 7S 9G 10D 12S 15H 17G',14:'0F 5D 8F 10G 12F 13H 14G 15H 16G',15:'0G 6S 12X 13B 14G 15H 16G',16:'0D 3X 4T 5S 12X 13S 14D 15B 16H 17G 18F 19G 21H 22X 23D 24T 25G'}
ls=lambda i:tl['words'][tl['LI'][str(i)][0]]['start']
cu=[(int(re_[:-1]),re_[-1]) for re_ in (CU[NN] if NN<200 else '0G').split()];END=m['SPON'] if SPN else D
tr=[0,2,-3,4,-1,3,-4,1,5,-2,2,-5,3,0,-3,4,2][BB-1];bpm=[122,132,118,126,112,124,116,130,136,114,120,126,134,140,118,122,128][BB-1]
P1=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]];P2=[[60,64,67,72],[53,57,60,65],[57,60,64,69],[55,59,62,67]];P3=[[60,64,67,72],[55,59,62,67],[53,57,60,65],[55,59,62,65]]
sh=lambda c:[[k+tr for k in x] for x in c];PG=sh([P1,P2,P3][BB%3])
ML=[[0,None,2,None,3,2,None,0,1,None,2,4,None,2,1,None],[0,2,3,None,4,None,3,2,0,None,2,None,3,2,0,None],[3,None,2,3,None,2,0,None,1,2,None,3,None,4,3,None],[0,0,None,2,None,2,3,None,4,3,None,2,0,None,1,None]][BB%4]
LD=[marimba,lambda k,d:pluck(k,.4)*1.25,lambda k,d:mbx(k-12,.6)*.8,lambda k,d:brass(k-12,.2)*.5][(BB*3)%4]
HP=sh([[48,55,60,64],[45,52,57,60],[41,48,57,60],[43,50,55,59]]);HM=[k and k+tr for k in [72,None,76,None,79,76,72,None,69,None,72,None,69,72,None,77,None,76,74,None,71,74,None,None]]
SP=sh(MC) if abs(tr)<4 else MC;SM=[k and k+(tr if abs(tr)<4 else 0) for k in MM]
def sneak(t0,t1):
  b=60/(bpm*.86);i=0;R=[36,36,39,41,36,34,31,33]
  while t0+i*b/2<t1-.05:
    t=t0+i*b/2;r=R[(i//4)%8]+tr
    if i%4==0:put(mus,t,bass(r,.28),.36)
    if i%4==2:put(mus,t,bass(r+7,.2),.24)
    if i%2:put(mus,t,pluck(r+24+[0,3,7,6][(i//2)%4],.16),.1)
    if i%8 in(3,4,6):put(mus,t,marimba(r+36+[7,6,3][[3,4,6].index(i%8)],.3),.13)
    if i%4==2:put(mus,t,clicks([0],3000)*.5,.13)
    i+=1
for j,(l,k) in enumerate(cu):
  t0=0.02 if j==0 else ls(l)-.12;t1=END-.05 if j+1==len(cu) else ls(cu[j+1][0])-.14
  if k=='G':groove(t0,t1,bpm,PG,ML,.95,1+(BB%2),LD)
  elif k=='F':sneak(t0,t1)
  elif k=='T':tense(t0,t1,.9,138+BB,36+BB%5,2)
  elif k=='S':theme(t0,t1,.3,pno,.15,SP,SM,.32,900)
  elif k=='H':theme(t0,t1,.235,lambda k,d=1.1:.6*mbx(k-12,1.4)+.6*pno(k,1.6),.15,HP,HM,.42,1500,.35)
  elif k=='L':theme(t0,t1,.36,mbx,.13,HP,HM,.26,800,0,-12)
  elif k=='D':r=36+BB%4;drone(t0,t1,.42,(r,r+7,r+13,r+15),650,1);hearts(t0+.3,t1-.2,.85,.35)
  elif k=='B':
    put(mus,t0,sum(brass(q+tr%5,1.6) for q in(48,55,60,64)),.2);put(mus,t0,boom(1.2,60),.6);groove(t0+.05,t1,bpm,PG,ML,1,2,LD)
if SPN:
  for i,k in enumerate([72,76,79,84]):put(mus,END+i*.11,mbx(k),.14)
  put(mus,END,pad([48,55,60,64,67],D-END,2600),.36)
hn=lambda d:np.hanning(int(d*sr))
def vow(f0,f1,d,fo=(600,1000,2400),vib=5):return voice(np.geomspace(f0,f1,int(d*sr)),d,vib,fo)*hn(d)
S.update({'warm':S['warmth'],'laugh':lambda:laugh()*.7,'silence':lambda:np.zeros(10),'lullaby':lambda:np.zeros(10),
'snore':lambda:seq([(0,filt(nz(.9)*(.5+.5*np.sign(np.sin(2*np.pi*24*tt(.9)))),90,700)*hn(.9)*1.3),(1.0,sw(500,900,.5)*hn(.5)*.12)]),
'yawn':lambda:vow(330,170,1.3,(800,1200,2500),4)*.5,'yawn2':lambda:vow(620,330,1.0,(900,1600,2800),5)*.4,
'bell':lambda:seq([(o,(bell(587,1.6)+.5*bell(1174,1.0)+.3*bell(1660,.7))*.24) for o in(0,.45)]),'ring':lambda:seq([(o,(bell(1318,.25)+bell(1568,.25))*(.6+.4*np.sin(2*np.pi*22*tt(.25)))*.3) for o in(0,.13,.26,.75,.88,1.01)]),
'zombie':lambda:vow(110,85,1.5,(400,800,2200),7)*.55+PD(vow(140,100,1.1,(450,900,2200),6)*.4,(int(.3*sr),0)),
'softthud':lambda:boom(.35,100)*.45,'sip':lambda:filt(nz(.5)*(.6+.4*np.sin(2*np.pi*38*tt(.5))),1200,4500)*hn(.5)*.5,'bonk':lambda:sw(620,210,.22)*env(.22,.002,5)*.7+clicks([0],1500)[:int(.05*sr)]*.4,
'trumpet':lambda:seq([(0,filt(brass(62,.28)*2,500,4000)*.4),(.26,filt(np.tanh(brass(74,.8)*3)*(.8+.2*np.sin(2*np.pi*11*tt(.8))),500,4500)*.42)]),
'wind':lambda:(filt(nz(3.0),250,900)*(.6+.4*np.sin(2*np.pi*.6*tt(3.0)))+filt(nz(3.0),900,1500)*.25*(.5+.5*np.sin(2*np.pi*.9*tt(3.0)+1)))*np.sin(np.pi*np.linspace(0,1,int(3*sr)))*.8,
'beatdance':lambda:seq([(i*.24,kick()*.7) for i in range(0,8,2)]+[(i*.24,clap()*.5) for i in range(1,8,2)]+[(i*.12,hat()*.2) for i in range(16)]),
'funk':lambda:seq([(i*.22,kick()*.7) for i in(0,3,4,7,8)]+[(i*.22,clap()*.55) for i in(2,6,10)]+[(i*.22,bass(k,.2)*.6) for i,k in enumerate([36,None,48,39,None,41,42,43,36,None,48]) if k]),
'stone':lambda:seq([(i*.09,filt(nz(.12),180,1600)*env(.12,.002,5)*.9) for i in range(7)])+PD(boom(.7,70)*.6,0),'crack':lambda:seq([(o,filt(nz(.06),900,6000)*env(.06,.001,6)*1.0) for o in(0,.05,.13,.17,.3,.34)]),
'knock':lambda:seq([(o,sw(260,140,.1)*env(.1,.002,5)*.8+clicks([0],900)[:int(.05*sr)]*.4) for o in(0,.19,.38)]),'whisper':lambda:seq([(i*.17,filt(nz(.15),1500,5500)*hn(.15)*.3) for i in range(6)]),
'click':lambda:clicks([0,.05],2500)*.7,'clap1':lambda:clap()*.8,'sobs':lambda:seq([(i*.38,vow(520-i*20,360,.26,(700,1200,2600),9)*.3) for i in range(4)]),
'cryall':lambda:sum(PD(vow(f,f*.6,1.5,(750,1200,2600),7),(int(o*sr),0)) for f,o in((420,0),(330,.2),(520,.35),(260,.1),(610,.5)))*.17,
'babyw':lambda:seq([(i*.55,vow(560,470,.5,(950,1500,3000),7)*.42) for i in range(3)]),'kids':lambda:crowd(1.6,14,1.9)*.35+PD(S['hihi'](),(int(.4*sr),0))*.4,
'whistletune':lambda:seq([(i*.2,np.sin(2*np.pi*f*tt(.19)+.4*np.sin(2*np.pi*6*tt(.19)))*hn(.19)*.2) for i,f in enumerate([1318,1568,1760,1568,1318,1174,1318])]),
'raspberry':lambda:filt(np.sign(np.sin(2*np.pi*np.cumsum(np.linspace(70,48,int(.6*sr)))/sr))+nz(.6)*.5,200,2400)*np.minimum(1,tt(.6)/.02)*np.minimum(1,(.6-tt(.6))/.08)*.3,
'zip':lambda:sw(300,2400,.28)*.12*np.minimum(1,(.28-tt(.28))/.03)+filt(nz(.28),2000,7000)*np.linspace(.2,1,int(.28*sr))*.3,
'birds':lambda:seq([(o,sw(f,f*1.35,.09)*hn(.09)*.16) for o,f in((0,2600),(.12,3000),(.24,2700),(.7,3300),(.8,2900),(1.3,2500),(1.42,3100))]),
'stomp':lambda:boom(.35,75)*.9+filt(nz(.06),300,1500)*env(.06,.001,5)*.5,'hammer':lambda:sw(900,500,.1)*env(.1,.001,6)*.4+boom(.2,130)*.6,
'harpup':lambda:seq([(i*.06,pluck(k,.7)*.2) for i,k in enumerate([60,64,67,72,76,79,84,88])]),'blow':lambda:filt(nz(.7),500,2800)*hn(.7)*.5,'waves':lambda:filt(nz(2.6),300,2600)*(np.sin(np.pi*np.linspace(0,1,int(2.6*sr)))**2)*.45,
'drumroll':lambda:seq([(i*.05,snare()*.28*(.4+i/40)) for i in range(28)]+[(1.45,kick()*.9+0*tt(.26))]),'typeglitch':lambda:clicks([i*.07 for i in range(34)],2800)*.4+PD(sw(300,1400,2.3)*.05,(0,int(.13*sr)))[:int(2.36*sr)],
'clunk':lambda:boom(.4,110)*.7+bell(420,.4)*.25+clicks([0,.06],1200)*.6,'record':lambda:S['scratchrec']()*.9})
miss={f[1] for f in fx}-set(S)
if miss:print('MISSING',miss);raise SystemExit(1)
for t,k,v in fx:
  try:x=np.asarray(S[k]())
  except Exception as e:print('BAD',k,e);raise SystemExit(1)
  put(sfx,t,x,v*{'bubble':.55,'flyup':.5,'pop':.6,'freeze':.45,'hit':.75,'chime':.6,'whine':.6,'quake':.6,'tada':.8}.get(k,1))
def rev(x,d=.9,mix=.14):
  ir=rng.standard_normal(int(d*sr))*np.exp(-tt(d)*6);ir=filt(ir,300,5000);ir/=np.sqrt((ir**2).sum());return x+mix*fftconvolve(x,ir)[:len(x)]
mus=rev(mus);sfx=rev(sfx,1.1,.16)
w=wave.open(f'voice_{NN}.wav');vs=w.getframerate();vo=np.frombuffer(w.readframes(-1),np.int16)/32768
if w.getnchannels()>1:vo=vo.reshape(-1,w.getnchannels()).mean(1)
vo=np.interp(np.arange(int(len(vo)*sr/vs))*vs/sr,np.arange(len(vo)),vo);v=np.zeros(n);v[:min(n,len(vo))]=vo[:n]
rms=lambda x:np.sqrt((x[np.abs(x)>1e-3]**2).mean());v*=.13/rms(v);mus*=.066/rms(mus);sfx=np.tanh(sfx*.55)
e=np.sqrt(np.maximum(0,filt(v**2,hi=5)));d=1-.52*np.clip(e/.05,0,1);duck=np.clip(filt(d-1,hi=8)+1,.35,1)
L=v*1.15+mus*duck+sfx*(.14+.86*duck)
fo=np.ones(n);q=int((.5 if SPN else .06)*sr);fo[-q:]=np.linspace(1,0,q);L=np.tanh(L*fo*1.5)*.9
wv=wave.open(f'mix_{NN}.wav','w');wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((L*32767).astype(np.int16).tobytes());wv.close()
r=lambda a,b:round(20*np.log10(np.sqrt((L[int(a*sr):int(b*sr)]**2).mean())+1e-9),1)
print(NN,'len',round(D,2),'m/s rms',round(rms(mus),3),round(rms(sfx),3),'peak',round(abs(L).max(),2),'min 1s',min(r(a,a+1) for a in np.arange(0,D-1,.5)))
