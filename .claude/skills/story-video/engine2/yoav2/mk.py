import wave,numpy as np,json,re,subprocess
SR=24000;K=1.12
rd=lambda K:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','full.wav','-af',f'atempo={K}','-ac','1','-ar','24000','-f','f32le','-'],capture_output=True).stdout,np.float32)
K0=K;RW={1.12:rd(1.12),1.0:rd(1.0)}
# id, segs (start,end in full.wav, words, gap after)
TL=[('00',[(19.24,20.22,'הכול עצר',.45),(20.82,22.88,'הציפורים המכוניות',.35),(23.38,24.8,'אפילו איש המחשבות',.75)]),
('01',[(25.52,26.73,'רק אני זזתי',.8)]),
('02',[(27.57,29.12,'התקרבתי אליו לאט',.45),(29.42,31.86,'ולקחתי לו את האבן שנתנה לו את הכוח',.75)]),
('03',[(32.78,33.28,'ואז',.45),(33.98,34.81,'נקשתי שוב',2.0)]),
('04',[(35.87,38.03,'והנבל הכי מפחיד בעיר',.75),(38.34,40.01,"היה סתם איש בפיג'מה",.8)]),
('05',[(41.06,42.99,'כל העיר צעקה את השם שלי',.16),(43.1,43.72,'יואב!',.35),(43.8,44.47,'יואב!',.35),(44.54,45.28,'יואב!',.75)]),
('06',[(46.08,47.93,'אבל אף אחד לא סיפר לי',.45),(48.15,49.44,'שלכל נקישה',.32),(49.7,50.5,'יש מחיר',2.6)])]
let=lambda w:len(re.sub('[^א-ת]','',w))+1.
out=np.zeros(SR*60,np.float32);t=1.75;words=[];LI={};rng=np.random.default_rng(2)
for id,segs in TL:
  LI[id]=[len(words),0];K=1.0 if id=='06' else K0;raw=RW[K]
  for a,b,ws,g in segs:
    p=raw[int(a/K*SR):int(b/K*SR)].copy();n=200;p[:n]*=np.linspace(0,1,n);p[-n:]*=np.linspace(1,0,n);v=p[np.abs(p)>.02];p*=.135/np.sqrt((v**2).mean())
    i=int(t*SR);
    if ws=='יואב!':
      mixv=p*1.0
      for r in(.78,.85,.92,1.08,1.16,1.25,.81,1.2,.97,1.3):
        z=np.interp(np.arange(0,len(p)-1,r),np.arange(len(p)),p).astype(np.float32);j=i+int(rng.random()*.09*SR);out[j:j+len(z)]+=z*.38
      p=mixv
    out[i:i+len(p)]+=p;d=(b-a)/K;W=ws.split();L=[let(w) for w in W];T=sum(L);acc=0
    for k,(w,l) in enumerate(zip(W,L)):words.append(dict(text=w,start=round(t+d*acc/T,3),end=round(t+d*(acc+l)/T,3),sp='N',id=id,b=int(k==0)));acc+=l;LI[id][1]+=1
    t+=d+g
D=t;y=np.tanh(out[:int(D*SR)]*1.1)*.9
w=wave.open('voice.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
n=SR//24;fr=np.array([np.sqrt((y[q*n:(q+1)*n]**2).mean()) for q in range(len(y)//n)]);mm=np.percentile(fr,95)
json.dump(dict(words=words,LI=LI,amp=[round(float(min(1,x/mm)**.8),3) for x in fr],voiceEnd=D),open('tl.json','w'),ensure_ascii=False)
print(D,' '.join(f"{q['text']}@{q['start']:.2f}" for q in words))
