s=open('../niv/snd.py').read()
a,b=s.split('# ---- music\n');mus,sf=b.split('# ---- sfx\n')
gr=mus[:mus.index("C=[[60")]
i=mus.index("def tense(");j=mus.index("RO=F('roar')");ten=mus[i:j]
i=sf.index('# full silence just before');j=sf.index('def rev(');sf=sf[:i]+sf[j:]
new="""
CUT=[c for c in m['cuts'] if c<m['SPON']-.1];LAST=CUT[-1];SPK=F('magic',-1)
CH=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]]
TH=[76,79,84,83,79,76, 72,76,81,79,76,72, 69,72,77,76,72,69, 71,74,79,77,74,71]
MN=[[45,52,57,60],[41,48,53,57],[50,57,62,65],[40,47,52,56]]
TM=[69,72,76,75,72,69, 65,69,72,71,69,65, 62,65,69,68,65,62, 64,68,71,69,68,64]
def mbx(k,d=1.1):t=tt(d);f=N(k+12);return (np.sin(2*np.pi*f*t)*np.exp(-t*4)+.3*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*12)+.1*np.sin(2*np.pi*f*5.9*t)*np.exp(-t*25))*.8
def pno(k,d=1.8):t=tt(d);f=N(k);return sum(np.sin(2*np.pi*f*h*(1+.0003*h*h)*t)*np.exp(-t*(1.6+h*1.1))*q for h,q in enumerate([1,.55,.3,.18,.1,.05],1))*np.minimum(1,t/.004)*.75
def strs(ks,d,b=2600):return pad(ks,d,b)*(1+.12*np.sin(2*np.pi*5*tt(d)))
def theme(t0,t1,st=.34,inst=mbx,v=.13,ch=CH,ml=TH,arp=.05,pd=.2,pb=1500,lo=None,o=0,start=0):
  i=0
  while t0+i*st<t1-.12:
    t=t0+i*st;k=start+i;c=ch[(k//6)%4];put(mus,t,inst(ml[k%24]+o),v*(1.15 if k%3==0 else .9))
    if k%6==0 or i==0:
      d=min(st*(6-k%6)+.3,t1-t);put(mus,t,pad(c,d,pb),pd)
      if lo:put(mus,t,lo(c[0],1.6),.16)
    if k%3 and arp:put(mus,t,pluck(c[1+k%3]+12,.4),arp)
    i+=1
theme(.15,W('02')-.15,.33,arp=.04,pd=.2)
groove(W('02')-.05,W('03')-.1,116,[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]],[0,None,2,3,None,2,4,None],.7,1)
for i,k in enumerate([76,72,69]):put(mus,W('03')+i*.36,pno(k),.13)
theme(W('04')-.1,W('06')-.1,.36,v=.09,ch=MN,ml=TM,arp=.05,pd=.27,pb=900,lo=pno)
A0,A1=W('06')-.1,W('07')-.1;put(mus,A0,strs([57,60,64,69,72],A1-A0+.1,2600)*np.linspace(.3,1,int((A1-A0+.1)*sr)),.36)
for i in range(int((A1-A0)/.17)):put(mus,A0+i*.17,mbx([69,72,76,81,84,81,76,72][i%8]),.05+.03*i*.17/(A1-A0))
P=[[53,57,60,65],[55,59,62,67],[57,60,64,69],[60,64,67,72]];groove(W('07')-.05,W('08')-.25,132,P,[4,None,3,4,None,5,4,3,2,None,3,None,4,None,None,None],1.0,2,lambda k,d:brass(k-12,.3)*.5+marimba(k,.3)*.5)
theme(W('08')-.1,W('10',3)-.15,.36,v=.12,arp=.04,pd=.24,lo=pno)
X=W('10',3)-.1;put(mus,X,pad([52,55,59,64],W('12')-X+.2,900),.26)
for i in range(5):put(mus,X+.2+i*1.1,mbx([76,75,76,71,70][i]),.07)
theme(W('12')-.1,W('15')-.15,.46,pno,.17,MN,TM,.0,.17,900)
theme(W('15')-.1,W('15',7)-.2,.33,mbx,.13,arp=.05,pd=.26,lo=pno)
for i,k in enumerate([69,68,64,60]):put(mus,W('15',7)+i*.55,pno(k),.17)
tense(W('16')-.1,En('17')+.05,.95,146,40,1)
put(mus,En('17')+.05,sw(80,24,1.4,.35)*env(1.4,.003,5),.6)
X=W('18')-.1;put(mus,X,pad([45,52,57,60],W('19')-X,700),.4);put(mus,W('19'),pad([44,50,53,59],W('20',4)-W('19'),800),.36)
for i,q in enumerate(np.arange(W('20')-.1,W('20',4)-.2,.62)):put(mus,q,sw(70,40,.2)*env(.2,.004,5),.5);put(mus,q+.17,sw(62,38,.18)*env(.18,.004,5),.35)
theme(W('20',4)-.1,W('21')-.1,.42,pno,.18,MN,TM,.0,.3,1600)
X=W('21')-.05;Y=F('cork',1);put(mus,X,pad([50,57,62,65],Y-X,1100)*np.linspace(.3,1,int((Y-X)*sr)),.36)
theme(W('22',3)-.15,W('24')-.25,.3,lambda k,d=1.4:pno(k,d)+mbx(k)*.5+brass(k-12,.5)*.25,.17,arp=.07,pd=.42,pb=3200,lo=pno)
for q in np.arange(W('22',3)-.15,W('24')-.6,1.8):put(mus,q,kick(),.3)
X=W('24')-.15
for i,k in enumerate([76,72,69,71,64]):put(mus,X+.2+i*1.15,pno(k,2.2),.14)
put(mus,X,pad([57,60,64],W('26')-X+.2,700),.16)
theme(W('26')-.1,W('26',6)-.2,.44,pno,.16,arp=0,pd=.2)
theme(W('26',6)-.12,SPK-.35,.34,lambda k,d=1.5:pno(k,d)+mbx(k)*.4,.15,arp=.055,pd=.33,pb=2300,lo=pno)
X=SPK-.1;put(mus,X,pad([53,60,65,69],LAST-X+.1,1500)*np.linspace(.2,1,int((LAST-X+.1)*sr)),.3)
theme(LAST,m['SPON']-.05,.3,lambda k,d=1.5:pno(k,d)+mbx(k)*.6+brass(k-12,.5)*.25,.17,arp=.07,pd=.42,pb=3200,lo=pno)
for i,k in enumerate([72,76,79,84]):put(mus,m['SPON']+i*.11,mbx(k),.14)
put(mus,m['SPON'],strs([48,55,60,64,67],3.1,2600),.36)
# rain bed (street loud, muffled inside)
r0,r1=W('16')-.15,W('26',6)-.15;L=int((r1-r0)*sr);rn=filt(nz(r1-r0),900,7000)[:L]*.10;g_=np.interp(np.arange(L)/sr+r0,[r0,r0+.2,W('17')-.15,W('17')-.05,W('24'),W('24')+.6,r1-.3,r1],[0,1,1,.3,.2,.3,.3,0]);put(sfx,r0,rn*g_)
w0=W('01',4)-.1;put(sfx,w0,filt(nz(1.7),900,7000)*np.hanning(int(1.7*sr))*.07)
"""
S="""
def seq(l,d):return sum(PD(x,(int(o*sr),0)) for o,x in l)
S.update({'low':lambda:boom(1.3,52)*.8,'forget':lambda:sum(PD(bell(f,1.0),(int(i*.16*sr),0))for i,f in enumerate([2093,1865,1568,1244]))*.12+sw(900,200,1.0)*np.hanning(int(sr*1.0))*.12,
'splash':lambda:filt(nz(.9),500,6500)*env(.9,.01,5)*.8+sw(300,90,.25)*env(.25,.005,4)*.5+sum(PD(pop(f)*.25,(int(o*sr),0)) for o,f in((.3,700),(.42,900),(.5,620),(.63,1000))),
'kiss':lambda:filt(nz(.07),1500,5000)*np.hanning(int(.07*sr))*.6+PD(sw(900,2200,.06)*np.hanning(int(.06*sr))*.45,(int(.05*sr),0)),
'ting':lambda:bell(2349,1.0)*.22+PD(bell(3520,.6)*.08,(int(.03*sr),0)),'bell':lambda:seq([(o,bell(2093,.35)*.22+bell(2637,.35)*.14) for o in(0,.09,.26,.35)],1),
'bell2':lambda:seq([(o,bell(f,.7)*.17) for o,f in((0,1568),(.11,1976),(.24,1568),(.4,1976))],1),'cork':lambda:sw(260,900,.07)*env(.07,.001,3)*.9+filt(nz(.05),1000,5000)*env(.05,.001,5)*.6,
'door':lambda:sum(PD(filt(np.sign(sw(f,f*1.5,.16)),300,1800)*np.hanning(int(.16*sr))*.12,(int(o*sr),0)) for o,f in((0,95),(.15,120),(.31,140)))+PD(whoosh(.5)*.25,(int(.1*sr),0)),
'warmth':lambda:sum(PD(bell(f,1.4),(int(i*.07*sr),0))for i,f in enumerate([523,659,784,1047,1319]))*.12,'drop':lambda:sw(1400,2400,.07)*env(.07,.002,3)*.35+PD(bell(1900,.4)*.05,(int(.05*sr),0)),
'shutter':lambda:clicks([0,.07],2200)*.75,'steps':lambda:np.concatenate([np.concatenate([filt(nz(.06),150,1300)*env(.06,.002,5),np.zeros(int(.24*sr))])for _ in range(5)])*.8,
'thunder':lambda:filt(nz(2.4),35,420)*env(2.4,.02,3.4)*(1+.7*np.sin(2*np.pi*7*tt(2.4)))*3.2+filt(nz(.25),800,5000)*env(.25,.002,6)*.6,
'splashrun':lambda:np.concatenate([np.concatenate([filt(nz(.12),500,5000)*env(.12,.004,4),np.zeros(int(.065*sr))])for _ in range(9)])*.5,
'doorslam':lambda:boom(.6,85)*.9+filt(nz(.12),300,3000)*env(.12,.001,5)*.9+PD(bell(1568,.6)*.12,(int(.12*sr),0)),
'song':lambda:sum(PD(marimba(k,.4)*.35,(int(i*.17*sr),0)) for i,k in enumerate([72,76,79,76,84]))})
miss={f[1] for f in fx}-set(S)
if miss:print('MISSING',miss);raise SystemExit
"""
sf=sf.replace("bad=0\n",S+"bad=0\n",1)
open('snd.py','w').write(a+gr+ten+new+'# ---- sfx\n'+sf)
