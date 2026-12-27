# align the lines of a story to the pauses in its recording: al.py n
import wave,numpy as np,re,sys,json
from tts import S
let=lambda w:len(re.sub('[^א-ת]','',w))+1.
def chunks(ln):  # (word, extra pause weight after it)
  o=[];ws=ln.split()
  for i,w in enumerate(ws):o.append((w,1.0 if re.search(r'[.!?…:]$',w) else .5 if w.endswith(',') else 0))
  return o
COST=[];TH=1
def solve(U,seg,RT=0):
  L=[sum(let(q) for q in u[1])+1.2 for u in U];tot=sum(b-a for a,b in seg);rate=RT or tot/sum(L)
  gaps=[seg[i+1][0]-seg[i][1] for i in range(len(seg)-1)]+[9]
  M,K=len(U),len(seg);INF=1e9;D=np.full((M+1,K+1),INF);B=np.zeros((M+1,K+1),int);D[0,0]=0
  cs=np.cumsum([0]+[b-a for a,b in seg])
  for i in range(1,M+1):
    for j in range(1,K+1):
      gp=gaps[j-1];want=U[i-1][2]
      pg=(max(0,(.45 if TH else .22)-gp)*14 if want==3 else max(0,.18-gp)*7 if want==1 else max(0,.08-gp)*3)
      for k in range(max(0,j-14),j+1):
        if D[i-1,k]>=INF:continue
        if k==j:c=9.0 if TH else 22.0 # unit swallowed by its neighbour
        else:
          d=cs[j]-cs[k];ex=L[i-1]*rate;c=6*np.log(d/ex)**2*min(1.6,.5+ex/1.2)+pg
          for q in range(k,j-1):c+=max(0,gaps[q]-.32)*5
        v=D[i-1,k]+c
        if v<D[i,j]:D[i,j]=v;B[i,j]=k
  COST.append(D[M,K]);j=K;R=[]
  for i in range(M,0,-1):
    k=B[i,j];R.append((i-1,k,j));j=k
  R.reverse();out=[]
  for i,k,j in R:
    li,ws,p=U[i]
    if k==j:out.append(dict(li=li,w=ws,a=None,b=None));continue
    out.append(dict(li=li,w=ws,a=round(seg[k][0],2),b=round(seg[j-1][1],2)))
  # give swallowed units a share of the neighbour
  for i,o in enumerate(out):
    if o['a'] is None:
      m=out[i-1] if i and out[i-1]['li']==o['li'] else out[i+1];
      if m['a'] is None:continue
      A=sum(map(let,m['w']));Bb=sum(map(let,o['w']));c=m['a']+(m['b']-m['a'])*(A/(A+Bb) if m is out[i-1] else Bb/(A+Bb))
      if m is out[i-1]:o['a'],o['b']=round(c,2),m['b'];m['b']=round(c,2)
      else:o['a'],o['b']=m['a'],round(c,2);m['a']=round(c,2)
  return out,rate
FIX={13:{1:(4.92,9.67),2:(9.97,11.97)},14:{17:(57.69,62.05),18:(62.35,65.98)},16:{20:(74.82,76.53),21:(76.75,79.18),22:(79.4,82.23),23:(82.47,86.57)},2:{2:(8.67,12.01),3:(12.45,13.9),4:(14.57,20.1)},4:{17:(61.15,62.83),18:(63.84,64.23),19:(64.97,67.93)},5:{2:(9.67,11.82),3:(12.64,18.5),15:(69.66,75.25),16:(76.34,82.6),17:(83.73,85.19)},7:{10:(48.48,51.77),11:(52.62,59.95),14:(70.83,75.12),15:(76.29,81.92)}}
def go(n):
  global TH;TH=0<n<12
  w=wave.open(f'b/s{n}.wav');r=w.getframerate();x=np.frombuffer(w.readframes(-1),np.int16)/32768;h=int(.01*r)
  e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);on=e>max(.004,np.percentile(e,90)*.035)
  # voiced runs split at gaps>=70ms
  seg=[];s=None;off=0
  for i,o in enumerate(list(on)+[False]*30):
    if o:
      if s is None:s=i
      off=0
    elif s is not None:
      off+=1
      if off>=(7 if 0<n<12 else 5):
        if i-off-s>=5:seg.append([s*.01,(i-off+1)*.01])
        s=None;off=0
  # phrases: units between punctuation marks
  U=[]
  for li,(a,b) in enumerate(S[n]):
    cu=[]
    for q,p in chunks(b):
      cu.append(q)
      if p>0:U.append((li,cu,p));cu=[]
    if cu:U.append((li,cu,1.0))
    U[-1]=(li,U[-1][1],3.0)
  F=FIX.get(n,{});out,rate=solve(U,seg)
  if F:
    lo=[];full=out;out=[]
    for li in range(len(S[n])):
      u=[o for o in full if o['li']==li];a,b=F.get(li,(u[0]['a'],u[-1]['b']))
      sg=[q for q in seg if q[0]>=a-.03 and q[1]<=b+.03];UU=[q for q in U if q[0]==li];out+=solve(UU,sg,rate)[0] if li in F else u
  json.dump(out,open(f'b/a{n}.json','w'),ensure_ascii=False)
  bad=[(o['li'],' '.join(o['w']),o['a'],o['b'],round((o['b']-o['a'])/(sum(map(let,o['w']))+1.2)/rate,2)) for o in out if o['a'] is None or not .5<(o['b']-o['a'])/(sum(map(let,o['w']))+1.2)/rate<1.9]
  print(n,'cost',round(COST[-1],1),'rate',round(rate,3),'BAD',bad)
if __name__=='__main__':
  for a in sys.argv[1:]:go(int(a))
