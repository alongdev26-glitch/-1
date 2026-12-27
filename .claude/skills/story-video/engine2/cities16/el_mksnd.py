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
theme(.1,W('02')-.15,.27,beat=.5)
groove(W('02')-.05,W('02',7)-.1,112,[[57,60,64,69],[53,57,60,65]],[0,None,2,3,None,2,4,None],.75,1)
theme(W('02',7)-.1,W('04')-.15,.26,v=.09,pd=.3)
groove(W('04')-.05,F('btn')-.05,104,[[45,48,52,57]],[0,None,None,2,None,1,None,3],.6,0)
tense(W('05')-.1,W('06')-.15,.75,132,38);DN=F('descend')
drone(DN,F('poweroff'),.42,(38,44,50,53),900,1)
for i,q in enumerate(np.arange(DN,W('07')-.2,.36)):put(mus,q,bass(38-(i//4),.3),.3);put(mus,q+.18,pluck(74-(i//4),.15),.05)
OPN=F('dinglow');drone(F('poweroff')+.2,OPN,.2,(38,39),400);hearts(F('poweroff')+.4,OPN,.75,.45)
drone(OPN,W('08'),.34,(45,51,57,60),1400,1)
theme(W('08')-.1,W('10')-.25,.3,lambda k,d=1.1:mbx(k,d)[::1]+.4*pluck(k-12,.4),.12,pd=.32,pb=800)
drone(W('10')-.2,W('12')-.1,.26,(38,45,46),520);hearts(W('11')+.1,W('12')-.1,.7,.4)
drone(W('12')-.1,W('12',7),.4,(37,44,49,52),900,1)
for i,k in enumerate([81,80,77,76]):put(mus,W('12',3)+i*.5,mbx(k),.09)
drone(W('12',7),W('14')-.1,.4,(38,44,47,53),800);hearts(W('13')-.1,W('14')-.2,.45,.5)
theme(W('14')-.1,W('15',2)-.15,.42,mbx,.11,pd=.36,pb=600)
drone(W('15',2)-.15,W('16')-.15,.5,(36,42,48,51),1300,1);hearts(W('15',2),W('16')-.2,.5,.55)
tense(W('16')-.1,En('18')-.05,1.05,158,40,2)
put(mus,En('18')-.02,sw(80,24,1.6,.35)*env(1.6,.003,5),.6)
H0=W('19')-.2
groove(H0,W('21')-.15,100,[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]],[0,None,2,3,None,2,4,None],.6,0,lambda k,d:mbx(k-12,.9))
k=H0
while k<W('21')-.4:d=min(2.4,W('21')-.15-k);put(mus,k,pad([60,64,67],d,1400),.18);k+=2.4
drone(En('21',)-1.6,W('23')-.15,.38,(38,44,45,50),650,1)
theme(W('23')-.12,W('25')-.15,.24,mbx,.12,pd=.3,beat=.9)
drone(W('25')+.6,W('25',6)-.1,.5,(37,44,49,52,55),1500,1);hearts(W('25',1),W('25',6)-.2,.55,.55)
put(mus,W('25',6)-.1,sum(PD(brass(k,2.2),0) for k in(45,52,57,60,64)),.14);drone(W('25',6)-.1,W('26')-.2,.4,(45,52,57,60),1200)
G0=W('26')-.1
for i,k in enumerate([69,72,76,75,72,69,68,64,69,72,76,80]):
  if G0+i*.52<En('27')-.1:put(mus,G0+i*.52,mbx(k,1.6),.12)
drone(G0,En('27'),.22,(45,52,57),500)
drone(En('27')-.05,W('28')-.35,.5,(37,43,46,52),1000)
drone(W('28')-.35,En('28')+.6,.45,(38,44,50,53),1300);hearts(W('28')-.3,En('28')+.6,.42,.5)
theme(En('28')+.7,m['SPON']-.05,.24,mbx,.14,pd=.3,beat=1)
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
S.update({'low':lambda:boom(1.3,52)*.8,'boomy':lambda:boom(1.0,60)*.9,'ting':lambda:bell(2349,1.0)*.22,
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
open('snd.py','w').write(a+gr+ten+new+'# ---- sfx\n'+sf)
