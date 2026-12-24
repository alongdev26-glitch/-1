s=open('../niv/snd.py').read()
a,b=s.split('# ---- music\n');mus,sf=b.split('# ---- sfx\n')
gr=mus[:mus.index("C=[[60")]
i=sf.index('# full silence just before');j=sf.index('def rev(')
sf=sf[:i]+sf[j:]
new="""
SN=F('snap');S2=F('snap',1);G=F('gem')
# before the snap: tension; after: time stands still
put(mus,0,pad([38,45,50,53],SN+.1,800),.5)
t=SN+.15
while t<S2-.3:
  d=min(4.5,S2-t);put(mus,t,pad([50,57,62,65] if int(t/4)%2==0 else [46,53,58,65],d+.4,1500),.27);t+=4.2
for i,q in enumerate(np.arange(SN+.6,S2-.5,.42)):put(mus,q,marimba([74,81,77,86,74,84,77,82][i%8],.8),.05)
for q in np.arange(SN+.8,G-.2,1.0):put(mus,q,pluck(98,.12),.05)
for q in np.arange(W('01')-.1,G,.8):put(mus,q,sw(70,40,.2)*env(.2,.004,5),.5);put(mus,q+.18,sw(62,38,.18)*env(.18,.004,5),.32)
put(mus,G,pad([57,64,69,73],S2-G+.2,2400),.25)
W2=F('land')-.75
put(mus,S2,sum(PD(brass(k,1.3),0) for k in(62,66,69,74)),.12)
groove(W2+.75,W('04',4)-.35,96,[[50,53,57,62],[49,52,57,61]],[0,None,None,1,None,None,0,None],.75,0,lambda k,d:brass(k-12,.2)*.6)
P=[[60,64,67,72],[57,60,64,69]];groove(W('04',7),W('05')-.1,124,P,[0,2,None,3,None,2,1,None],.8,1)
V=[[53,57,60,65],[55,59,62,67],[57,60,64,69],[60,64,67,72]];V0,V1=W('05')-.05,W('06')-.2
groove(V0,V1,132,V,[4,None,3,4,None,5,4,3,2,None,3,None,4,None,None,None],1.05,2,lambda k,d:brass(k-12,.3)*.55+marimba(k,.3)*.5)
b=60/132*4;k=V0;i=0
while k<V1-.3:put(mus,k,pad(V[i%4],min(b,V1-k),2600),.24);k+=b;i+=1
put(mus,V1,pad([45,52,57,60],F('forget')-V1+.3,900),.16);fo_=F('forget');put(mus,fo_,pad([44,50,53,59],m['END']-fo_,700),.5)
for i,k in enumerate([81,80,76,75]):put(mus,fo_+.1+i*.42,pluck(k,1.6),.17)
"""
S="""
S.update({'snap':lambda:filt(nz(.05),1500,7000)*env(.05,.0008,7)*2.2+sw(2300,900,.04)*env(.04,.001,5)*.9,
'stop':lambda:sw(420,36,1.0,.5)*env(1.0,.004,3.2)*.7+S['freeze']()*.9+whoosh(.9,200,3000)*.5,
'go':lambda:whoosh(.8)*.8+S['chime']()*1.2+sw(60,500,.6)*env(.6,.2,2)*.3,'low':lambda:boom(1.2,55)*.8,'whooshs':lambda:whoosh(.5,200,2500)*.3,
'steps':lambda:np.concatenate([np.concatenate([filt(nz(.06),150,1300)*env(.06,.002,5),np.zeros(int(.416*sr))])for _ in range(4)])*.8,
'gem':lambda:S['magic']()*1.1+bell(1760,1.0)*.2,'land':lambda:sum(PD(boom(.5,80),(int(o*sr),0))for o in(0,.09,.16,.24))*.55,
'fizz':lambda:sw(700,90,.8)*(np.sin(2*np.pi*11*tt(.8))>-.3)*env(.8,.01,2)*.35,'forget':lambda:sum(PD(bell(f,1.0),(int(i*.16*sr),0))for i,f in enumerate([2093,1865,1568,1244]))*.12+sw(900,200,1.0)*np.hanning(int(sr*1.0))*.12})
"""
sf=sf.replace("bad=0\n",S+"bad=0\n",1)
open('snd.py','w').write(a+gr+new+'# ---- sfx\n'+sf)
