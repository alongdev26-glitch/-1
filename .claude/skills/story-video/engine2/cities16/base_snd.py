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
W=lambda id,i=0:tl['words'][tl['LI'][id][0]+i]['start'];E19=tl['words'][tl['LI']['19'][0]]['end'];En=lambda id:tl['words'][sum(tl['LI'][id])-1]['end']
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
SQ=F('squeak');put(mus,.05,bass(48,.4),.3)
groove(W('00',2)-.05,W('03')-.12,126,CC,FM,1,2)
groove(W('03')-.1,W('04')-.15,112,CC,[0,None,2,None,3,None,2,None],.75,1,lambda k,d:pluck(k,.4)*1.3)
groove(W('04')-.1,W('07')-.12,132,[CC[0],CC[3]],[0,2,3,2,4,3,2,None],.9,1)
groove(W('07')-.1,W('07',3)-.12,120,CC,FM,.8,1)
k0=W('07',3)-.1
for i,q in enumerate(np.arange(k0,W('09')-.2,.46)):put(mus,q,bass(33+(i%4==3),.3),.32);put(mus,q+.23,pluck(57+[0,1,0,3][i%4],.18),.09)
tense(W('09')-.1,En('09')+.7,.85,140,38,3)
hearts(W('10')-.15,F('squeak2')-.45,.42,.6)
put(mus,W('10',3)-.05,sum(PD(mbx(k,.7),(int(i*.09*sr),0)) for i,k in enumerate([72,76,79,76])),.12)
tense(W('12')-.1,En('12')+.45,1.0,160,40)
drone(W('13')-.1,En('13')+.35,.4,(38,44,45,50),700)
theme(W('14',4)-.05,W('17')-.1,.27,lambda k,d=1.1:.7*mbx(k,1.5)+.55*pno(k,1.6),.15,pd=.38,pb=1000)
theme(W('17')-.1,En('17')+.45,.21,pno,.14,pd=.42,pb=1500)
groove(W('18')-.15,En('18')+.2,104,[[55,59,62,67],[60,64,67,72]],[0,0,2,None,3,None,2,None],.95,1,lambda k,d:brass(k-12,.22)*.55)
drone(W('19')-.1,F('hatch'),.45,(36,42,43,48),800,1);hearts(W('20')-.2,F('hatch')-.1,.45,.5)
put(mus,F('hatch')+.1,sum(brass(k,2.0) for k in(38,45,50,53,57)),.16);drone(F('hatch'),W('21')-.1,.42,(38,45,50,53),1700)
tense(W('21')-.15,W('23')-.15,1.0,150,38,2)
DN=F('drone');theme(W('23')-.1,DN,.24,mbx,.1,pd=.3,pb=1100);drone(W('23')-.1,DN,.36,(45,51,57,60),1700,1)
EY=F('hit',-1);drone(DN,EY,.5,(33,34,40,45),520,1);hearts(DN+.3,EY-.1,.62,.6)
put(mus,EY,sum(brass(k,1.6) for k in(33,39,45,46)),.2);drone(EY,F('shutter'),.55,(33,39,45,46),1200)
tense(F('shutter')+.15,m['SPON']-.05,.9,140,40)
for i,k in enumerate([72,76,79,84]):put(mus,m['SPON']+i*.11,mbx(k),.14)
put(mus,m['SPON'],pad([48,55,60,64,67],3.1,2600),.36)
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
miss={f[1] for f in fx}-set(S)
if miss:print('MISSING',miss);raise SystemExit
bad=0
for k in S:
  try:S[k]()
  except Exception as e:print('BAD',k,e);bad=1
if bad:raise SystemExit
for t,k,v in fx:put(sfx,t,np.asarray(S[k]()),v*{'bubble':.55,'flyup':.5,'pop':.6,'freeze':.45,'hit':.75,'chime':.6,'whine':.6,'quake':.6}.get(k,1))
def rev(x,d=.9,mix=.14):
  ir=rng.standard_normal(int(d*sr))*np.exp(-tt(d)*6);ir=filt(ir,300,5000);ir/=np.sqrt((ir**2).sum());return x+mix*fftconvolve(x,ir)[:len(x)]
i0,i1=int((F('squeak2')-.45)*sr),int((W('10',3)-.1)*sr);mus[i0:i1]=0;i0,i1=int((F('hit',-1)-.3)*sr),int(F('hit',-1)*sr);mus[i0:i1]=0;mus=rev(mus);sfx=rev(sfx,1.1,.16)
w=wave.open('voice.wav');vs=w.getframerate();vo=np.frombuffer(w.readframes(-1),np.int16)/32768;vo=np.interp(np.arange(int(len(vo)*sr/vs))*vs/sr,np.arange(len(vo)),vo);v=np.zeros(n);v[:min(n,len(vo))]=vo[:n]
rms=lambda x:np.sqrt((x[np.abs(x)>1e-3]**2).mean());mus*=.066/rms(mus);sfx=np.tanh(sfx*.55)
e=np.sqrt(np.maximum(0,filt(v**2,hi=5)));d=1-.52*np.clip(e/.05,0,1);duck=np.clip(filt(d-1,hi=8)+1,.35,1)
L=v*1.15+mus*duck+sfx*(.12+.88*duck)
fo=np.ones(n);q=int(.5*sr);fo[-q:]=np.linspace(1,0,q);L=np.tanh(L*fo*1.5)*.92
wv=wave.open('mix.wav','w');wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((L*32767).astype(np.int16).tobytes());wv.close()
print('ok',D,'rms v/m/s',rms(v),rms(mus),rms(sfx),'peak',abs(L).max())
