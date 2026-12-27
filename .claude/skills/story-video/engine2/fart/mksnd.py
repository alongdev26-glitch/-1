s=open('../niv/snd.py').read()
a,b=s.split('# ---- music\n');mus,sf=b.split('# ---- sfx\n')
gr=mus[:mus.index("C=[[60")]
i=mus.index("def tense(");j=mus.index("RO=F('roar')");ten=mus[i:j]
i=sf.index('# full silence just before');j=sf.index('def rev(');sf=sf[:i]+sf[j:]
new="""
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
groove(W('18')-.15,En('18')+.3,104,[[55,59,62,67],[60,64,67,72]],[0,0,2,None,3,None,2,None],.95,1,lambda k,d:brass(k-12,.22)*.55)
drone(En('19',)-1.2,W('20')-.1,.32,(36,42,43),500)
drone(W('20',4)-.2,W('20',8)-.15,.4,(38,44,45,50),900,1);hearts(W('20',4),W('20',8)-.2,.6,.4)
groove(W('20',8)-.05,En('21')+.05,104,[[55,59,62,67]],[0,None,None,2,None,None,1,None],.6,0,lambda k,d:brass(k-24,.3)*.5)
drone(W('22')-.1,W('23')-.1,.5,(38,45,50,53),1500,1);tense(W('22')-.1,F('hatch')-.05,.6,150,38)
FZ=F('shutter')
theme(W('23')-.1,FZ,.24,mbx,.1,pd=.3,pb=1100);drone(W('23')-.1,FZ,.38,(45,51,57,60),1700,1)
DZ=F('drone');drone(DZ,m['SPON']-.05,.55,(33,34,40,45),650,1);hearts(DZ+.3,m['SPON']-.1,.62,.55)
for i,k in enumerate([72,76,79,84]):put(mus,m['SPON']+i*.11,mbx(k),.14)
put(mus,m['SPON'],pad([48,55,60,64,67],3.1,2600),.36)
"""
S="""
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
"""
sf=sf.replace("bad=0\n",S+"bad=0\n",1)
sf=sf.replace("np.asarray(S[k]()),v)","np.asarray(S[k]()),v*{'bubble':.55,'flyup':.5,'pop':.6,'freeze':.45,'hit':.75,'chime':.6,'whine':.6}.get(k,1))",1).replace("mus*=.085/","mus*=.066/").replace("sfx*(.3+.7*duck)","sfx*(.12+.88*duck)")
sf=sf.replace("mus=rev(mus)","i0,i1=int((F('squeak2')-.45)*sr),int((W('10',3)-.1)*sr);mus[i0:i1]=0;i0,i1=int((E19+.05)*sr),int((F('BIG')+.0)*sr);mus[i0:i1]=0;i0,i1=int((F('shutter')+.03)*sr),int(F('drone')*sr);mus[i0:i1]=0;mus=rev(mus)",1)
a=a.replace("En=lambda id:","E19=tl['words'][tl['LI']['19'][0]]['end'];En=lambda id:",1)
open('snd.py','w').write(a+gr+ten+new+'# ---- sfx\n'+sf)
