import json,re,wave,numpy as np,sys
w=wave.open('full.wav');sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
h=sr//100;e=np.array([np.sqrt(np.mean(a[i:i+h]**2)) for i in range(0,len(a)-h,h)]);v=e>.012
# fill tiny dips (<0.12s) as voiced
n=len(v);i=0
while i<n:
  j=i
  while j<n and v[j]==v[i]:j+=1
  if not v[i] and i>0 and j<n and j-i<12:v[i:j]=True
  i=j
out=[];segs=[];t=0.0;i=0
while i<n:
  j=i
  while j<n and v[j]==v[i]:j+=1
  L=j-i
  if not v[i]:
    keep=min(L,38) if i>0 else min(L,5)
    out.append(a[i*h:(i+keep)*h]);t+=keep/100
  else:
    segs.append([t,t+L/100]);out.append(a[i*h:j*h]);t+=L/100
  i=j
y=np.concatenate(out)
L=[l.strip() for l in open('lines.txt') if l.strip()]
chunks=[];lineof=[]
for li,l in enumerate(L):
  c=[]
  for wd in l.split():
    c.append(wd)
    if re.search(r'[.,:?!…]$',wd):chunks.append(c);lineof.append(li);c=[]
  if c:chunks.append(c);lineof.append(li)
def let(c):return sum(len(re.sub(r'[^֐-׿0-9]','',wd))*(1.6 if re.search(r'\d',wd) else 1)+1 for wd in c)
tot_l=sum(let(c) for c in chunks);tot_d=sum(s[1]-s[0] for s in segs);rate=tot_d/tot_l
C,S=len(chunks),len(segs);print('chunks',C,'segs',S)
INF=1e9;D=np.full((C+1,S+1),INF);B={};D[0,0]=0
for ci in range(1,C+1):
  for sj in range(1,S+1):
    for nc in range(1,4):
      c0=ci-nc
      if c0<0:break
      ex=sum(let(chunks[q]) for q in range(c0,ci))*rate
      for k in range(max(0,sj-8),sj):
        if D[c0,k]>=INF:continue
        d=sum(segs[q][1]-segs[q][0] for q in range(k,sj))
        cost=D[c0,k]+np.log(d/ex)**2*(1+.5*(nc-1))+.25*(nc-1)
        if cost<D[ci,sj]:D[ci,sj]=cost;B[ci,sj]=(c0,k)
assert D[C,S]<INF
grp=[];ci,sj=C,S
while ci>0:c0,k=B[ci,sj];grp.append((c0,ci,k,sj));ci,sj=c0,k
grp=grp[::-1]
words=[];LI=[];curl=-1
for (c0,c1,k,sj) in grp:
  sub=segs[k:sj];dd=sum(s[1]-s[0] for s in sub)
  allw=[(wd,lineof[q]) for q in range(c0,c1) for wd in chunks[q]]
  lens=[len(re.sub(r'[^֐-׿0-9]','',wd))*(1.6 if re.search(r'\d',wd) else 1)+1.2 for wd,_ in allw];T=sum(lens)
  def at(frac):
    r=frac*dd
    for s in sub:
      if r<=s[1]-s[0]:return s[0]+r
      r-=s[1]-s[0]
    return sub[-1][1]
  acc=0
  for (wd,li),ln in zip(allw,lens):
    if li!=curl:LI.append([len(words),0]);curl=li
    st=at(acc/T);acc+=ln;en=at(acc/T)
    words.append({"text":re.sub(r'[.,:?!…"״]','',wd),"start":round(st,3),"end":round(st+(en-st)*.92,3)});LI[-1][1]+=1
json.dump(words,open('words.json','w'),ensure_ascii=False);json.dump(LI,open('lines.json','w'))
ww=wave.open('voice.wav','w');ww.setnchannels(1);ww.setsampwidth(2);ww.setframerate(sr);ww.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());ww.close()
n=sr//30;fr=[float(np.sqrt(np.mean(y[q*n:(q+1)*n]**2))) for q in range(len(y)//n)];mm=np.percentile(fr,97)
json.dump([round(min(1,x/mm)**.8,3) for x in fr],open('amp.json','w'))
print('dur',len(y)/sr,'segs',[f'{s[0]:.1f}-{s[1]:.1f}' for s in segs[:12]])
for li,(s,c) in enumerate(LI):print(li,' '.join(f'{i}:{words[s+i]["text"]}@{words[s+i]["start"]:.1f}' for i in range(c)))
