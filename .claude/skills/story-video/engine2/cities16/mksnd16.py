# builds snd16.py = library part of ../pf/snd.py + generic per-story score. usage: python3 snd16.py N
s=open('../pf/snd.py').read()
a=s.index("SQ=F('squeak')");b=s.index('# ---- sfx');c=s.index('miss={f[1]')
s0=s[:a].replace("json.load(open('meta.json'))","json.load(open(f'meta_{NN}.json'))").replace("json.load(open('tl.json'))","json.load(open(f'tl_{NN}.json'))").replace("import json,","import sys,json,",1)
s0=s0.replace("m=json.load","NN=int(sys.argv[1]);FR=round(json.load(open(f'meta_{NN}.json'))['END']*24)\nm=json.load",1).replace("D=m['END']+.1;n=int(D*sr)","D=FR/24;n=round(D*sr)").replace("default_rng(5)","default_rng(5+NN)")
import re
s0=re.sub(r";E19=.*?;En=",";En=",s0)
open('snd16.py','w').write(s0+s[b:c]+r'''
CU={17:'0G 4H 5G 8S 11F 12S 13T 15X 17S 19F 20G 22X 23F 24H 25G',1:'0G 3D 4G 9F 11S 15F 17T 19F 21S 23H 24G',2:'0G 1T 2G 4F 6T 8D 10X 11F 14G 16S 17H 18G',3:'0G 4H 7G 8S 13D 14G 16H 18G',4:'0G 2F 13G 15D 16X 17T 18X 19T 21H 23G',5:'0F 3D 7T 8B 9D 11H 13S 16H 18G',6:'0G 4F 5S 8D 9G 10H 11X 12G 14S 16H 18G',7:'0G 1F 6T 8S 12L 16H 18G',8:'0G 8T 11X 12D 13S 15X 16H 18G',9:'0G 5F 7T 8S 10D 11S 12T 13X 14H 16G',10:'0F 2G 3T 5S 11H 12G 13X 14H 15S 16H 17G',11:'0F 5D 6S 10X 11H 12F 13S 14H 16G',12:'0F 4D 8X 9T 10G 13S 15X 16S 18G',13:'0G 4F 6X 7S 9G 10D 12S 15H 17G',14:'0F 5D 8F 10G 12F 13H 14G 15H 16G',15:'0G 6S 12X 13B 14G 15H 16G',16:'0D 3X 4T 5S 12X 13S 14D 15B 16H 17G 18F 19G 21H 22X 23D 24T 25G'}
ls=lambda i:tl['words'][tl['LI'][str(i)][0]]['start']
cu=[(int(re_[:-1]),re_[-1]) for re_ in CU[NN].split()];END=m['SPON'] if NN==16 else D
tr=[0,2,-3,4,-1,3,-4,1,5,-2,2,-5,3,0,-3,4][NN-1];bpm=[122,132,118,126,112,124,116,130,136,114,120,126,134,140,118,122][NN-1]
P1=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]];P2=[[60,64,67,72],[53,57,60,65],[57,60,64,69],[55,59,62,67]];P3=[[60,64,67,72],[55,59,62,67],[53,57,60,65],[55,59,62,65]]
sh=lambda c:[[k+tr for k in x] for x in c];PG=sh([P1,P2,P3][NN%3])
ML=[[0,None,2,None,3,2,None,0,1,None,2,4,None,2,1,None],[0,2,3,None,4,None,3,2,0,None,2,None,3,2,0,None],[3,None,2,3,None,2,0,None,1,2,None,3,None,4,3,None],[0,0,None,2,None,2,3,None,4,3,None,2,0,None,1,None]][NN%4]
LD=[marimba,lambda k,d:pluck(k,.4)*1.25,lambda k,d:mbx(k-12,.6)*.8,lambda k,d:brass(k-12,.2)*.5][(NN*3)%4]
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
  if k=='G':groove(t0,t1,bpm,PG,ML,.95,1+(NN%2),LD)
  elif k=='F':sneak(t0,t1)
  elif k=='T':tense(t0,t1,.9,138+NN,36+NN%5,2)
  elif k=='S':theme(t0,t1,.3,pno,.15,SP,SM,.32,900)
  elif k=='H':theme(t0,t1,.235,lambda k,d=1.1:.6*mbx(k-12,1.4)+.6*pno(k,1.6),.15,HP,HM,.42,1500,.35)
  elif k=='L':theme(t0,t1,.36,mbx,.13,HP,HM,.26,800,0,-12)
  elif k=='D':r=36+NN%4;drone(t0,t1,.42,(r,r+7,r+13,r+15),650,1);hearts(t0+.3,t1-.2,.85,.35)
  elif k=='B':
    put(mus,t0,sum(brass(q+tr%5,1.6) for q in(48,55,60,64)),.2);put(mus,t0,boom(1.2,60),.6);groove(t0+.05,t1,bpm,PG,ML,1,2,LD)
if NN==16:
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
fo=np.ones(n);q=int((.5 if NN==16 else .06)*sr);fo[-q:]=np.linspace(1,0,q);L=np.tanh(L*fo*1.5)*.9
wv=wave.open(f'mix_{NN}.wav','w');wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((L*32767).astype(np.int16).tobytes());wv.close()
r=lambda a,b:round(20*np.log10(np.sqrt((L[int(a*sr):int(b*sr)]**2).mean())+1e-9),1)
print(NN,'len',round(D,2),'m/s rms',round(rms(mus),3),round(rms(sfx),3),'peak',round(abs(L).max(),2),'min 1s',min(r(a,a+1) for a in np.arange(0,D-1,.5)))
''')
