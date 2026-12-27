# transcribe only the even / odd lines of a story; words that spill over a line border show up as a diff
import json,sys,subprocess,base64,urllib.request,re,difflib,io,wave,numpy as np
from concurrent.futures import ThreadPoolExecutor
from tts import S
NUM={'12:00':'שתים עשרה','100':'מאה','20':'עשרים','1000':'אלף','50':'חמישים','12':'שנים עשר','1':'אחת','13':'שלוש עשרה','11':'אחד עשר','14':'ארבע עשרה','15':'חמש עשרה','16':'שש עשרה','17':'שבע עשרה','999':'תשע מאות תשעים ותשע','998':'תשע מאות תשעים ושמונה'}
nn=lambda s:[re.sub('[יוא]','',re.sub('[^א-ת]','',w)) for w in re.sub(r'\d[\d:]*',lambda m:NUM.get(m[0],m[0]),s).split() if re.sub('[^א-ת]','',w)]
def run(a):
  n,par=a;A=json.load(open(f'b/a{n}.json'));w=wave.open(f'b/s{n}.wav');r=w.getframerate();x=np.frombuffer(w.readframes(-1),np.int16);o=[];tx=[]
  for i in range(par,len(S[n]),2):
    u=[q for q in A if q['li']==i];o+=[x[int(max(0,u[0]['a']-.05)*r):int((u[-1]['b']+.08)*r)],np.zeros(int(.7*r),np.int16)];tx.append(S[n][i][1])
  f=io.BytesIO();q=wave.open(f,'wb');q.setnchannels(1);q.setsampwidth(2);q.setframerate(r);q.writeframes(np.concatenate(o).tobytes());q.close()
  p=[{"inlineData":{"mimeType":"audio/wav","data":base64.b64encode(f.getvalue()).decode()}},{"text":"Transcribe this Hebrew audio word for word, including single stray words or cut words. Sentences do not have to connect. Output only the transcript."}]
  T=None
  for m in ['gemini-3.5-flash','gemini-3.8-flash','gemini-3.1-flash-lite']:
    try:
      R=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps({"contents":[{"parts":p}]}).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"}),timeout=45));T=R['candidates'][0]['content']['parts'][-1]['text'];break
    except Exception as e:er=repr(e)[:60]
  if T is None:return f'{n}/{par} FAIL {er}'
  a,b=nn(' '.join(tx)),nn(T);sm=difflib.SequenceMatcher(None,a,b,autojunk=False);d=[(' '.join(a[i:j]),'→',' '.join(b[k:l])) for t,i,j,k,l in sm.get_opcodes() if t!='equal' and difflib.SequenceMatcher(None,''.join(a[i:j]),''.join(b[k:l])).ratio()<.7]
  return f'{n}/{par} {m} {sm.ratio():.2f} {d}'
if __name__=='__main__':
  with ThreadPoolExecutor(4) as ex:
    for r in ex.map(run,[(int(n),p) for n in sys.argv[1:] for p in(0,1)]):print(r,flush=True)
