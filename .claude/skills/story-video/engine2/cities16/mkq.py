# voice_20N.wav + tl_20N.json for the end question of every short
import json,wave,subprocess,re,numpy as np
SR=24000;Q=json.load(open('qs.json'));P=1.17;K=0.98
seg=[(0.29,2.68),(3.22,4.92),(5.48,7.84),(8.4,10.99),(11.94,13.75),(14.5,17.14),(17.66,20.06),(20.51,23.23),(23.96,25.91),(26.43,28.36),(28.97,30.64),(31.49,33.41),(34.35,36.26),(37.85,40.62),(41.86,43.81)]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',f'asetrate={int(24000*P)},aresample=24000,atempo={K/P:.4f}','-ac','1','-ar','24000','-f','f32le','-'],capture_output=True).stdout,np.float32)
let=lambda w:len(re.sub('[^א-ת]','',w))+1.
q=rd('b/sq.wav');q2=rd('b/sq2.wav');S2={2:(0.31,2.41),6:(3.31,5.49),10:(6.36,8.52),15:(9.54,11.05)};import sys;z=rd('b/s16.wav');u=[o for o in json.load(open('b/a16.json')) if o['li']==25][-1];print(u)
cta='תכתבו לנו בתגובות!'
for n in map(int,sys.argv[1:]):
  out=np.zeros(SR*9,np.float32);t=.15;words=[];LI={}
  for li,(raw,(a,b),tx) in enumerate([(q2 if n in S2 else q,S2.get(n,seg[n-1]),Q[n-1]),(z,(u['a'],u['b']),cta)]):
    a-=.04;b+=.07;p=raw[int(a/K*SR):int(b/K*SR)].copy();m=150;p[:m]*=np.linspace(0,1,m);p[-m:]*=np.linspace(1,0,m)
    v=p[np.abs(p)>.02];p*=.14/np.sqrt((v**2).mean());i=int(t*SR);out[i:i+len(p)]+=p;d=(b-a)/K;W=tx.split();L=[let(w) for w in W];acc=0;LI[str(li)]=[len(words),len(W)]
    for k,(w,l) in enumerate(zip(W,L)):words.append(dict(text=w,start=round(t+d*acc/sum(L),3),end=round(t+d*(acc+l)/sum(L),3),sp='N',id=str(li),b=int(k==0)));acc+=l
    t+=d+(.14 if li==0 else 0)
  y=np.tanh(out[:int((t+.5)*SR)]*1.1)*.9;w=wave.open(f'voice_{200+n}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
  h=SR//24;fr=np.array([np.sqrt((y[k*h:(k+1)*h]**2).mean()) for k in range(len(y)//h)]);mm=np.percentile(fr[fr>.01],85)
  json.dump(dict(words=words,LI=LI,amp=[round(float(min(1,x/mm)**.8),3) for x in fr],voiceEnd=t-1.05),open(f'tl_{200+n}.json','w'),ensure_ascii=False);print(n,round(t+.5,2),end=' ')
