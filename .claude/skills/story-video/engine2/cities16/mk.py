# voice + word timing for every story: mk.py -> voice_N.wav, tl_N.json
import json,re,subprocess,numpy as np,wave
from tts import S
SR=24000
F={'N':(1.17,1.11),'K':(1.27,1.09),'G':(1.36,1.08),'O':(1.0,1.12),'P':(.93,1.12),'M':(.96,1.12),'S':(1.34,1.12),'Z':(.88,1.02),'D':(1.18,1.1),'B':(.8,1.0)}
from gaps import G,GP,LG
let=lambda w:len(re.sub('[^א-ת]','',w))+1.
def rd(n,f):
  p,t=F[f];ex=',aecho=0.85:0.7:24|37:0.4|0.3,flanger=depth=3:speed=1' if f=='B' else ''
  return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'b/s{n}.wav','-af',f'asetrate={int(24000*p)},aresample=24000,atempo={t/p:.4f}'+ex,'-ac','1','-ar','24000','-f','f32le','-'],capture_output=True).stdout,np.float32)
tot=0
import sys
for n in [int(a) for a in sys.argv[1:]] or sorted(S):
  if n==0:continue
  A=json.load(open(f'b/a{n}.json'));RW={};A0=json.load(open('b/a0.json'));out=np.zeros(SR*260,np.float32);t=.35;words=[];LI={}
  for li,(f,tx) in enumerate(S[n]):
    if f not in RW:RW[f]=rd(n,f)
    raw=RW[f];K=F[f][1];u=[o for o in A if o['li']==li]
    if n==1 and li<4:raw=rd(0,f);u=[o for o in A0 if o['li']==li]
    id=str(li);LI[id]=[len(words),0]
    for q,o in enumerate(u):
      last=q==len(u)-1;a,b=o['a']-.04,o['b']+.06
      if not last:b=min(b,(o['b']+u[q+1]['a'])/2)
      if q:a=max(a,(u[q-1]['b']+o['a'])/2)
      p=raw[int(a/K*SR):int(b/K*SR)].copy();m=min(120,len(p)//4);p[:m]*=np.linspace(0,1,m);p[-m:]*=np.linspace(1,0,m)
      v=p[np.abs(p)>.02];lv=.135*(1.1 if '!' in ' '.join(o['w']) else 1)
      if len(v):p*=min(6,lv/np.sqrt((v**2).mean()))
      i=int(t*SR);out[i:i+len(p)]+=p;d=(b-a)/K;W=o['w'];L=[let(w) for w in W];T=sum(L);acc=0
      for k,(w,l) in enumerate(zip(W,L)):words.append(dict(text=w,start=round(t+d*acc/T,3),end=round(t+d*(acc+l)/T,3),sp=f,id=id,b=int(k==0)));acc+=l;LI[id][1]+=1
      e=W[-1];gp=(G.get((n,li),None) if last else GP.get((n,li,q)))
      if gp is None:gp=(LG if last else .06 if e.endswith(',') else .32 if '…' in e else .18 if e[-1] in '!?.:' else 0.)
      if not last and u[q+1]['a']-o['b']<.09:gp=min(gp,.04)
      t+=d+gp
  D=t;y=np.tanh(out[:int(D*SR)]*1.1)*.9
  w=wave.open(f'voice_{n}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
  h=SR//24;fr=np.array([np.sqrt((y[q*h:(q+1)*h]**2).mean()) for q in range(len(y)//h)]);mm=np.percentile(fr[fr>.01],85)
  json.dump(dict(words=words,LI=LI,amp=[round(float(min(1,x/mm)**.8),3) for x in fr],voiceEnd=D),open(f'tl_{n}.json','w'),ensure_ascii=False)
  tot+=D;print(n,round(D,1),end=' | ')
print('TOTAL',round(tot,1),round(tot/60,2))
