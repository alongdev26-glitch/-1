import json,base64,urllib.request,sys,subprocess,io,wave,re
from concurrent.futures import ThreadPoolExecutor
def go(f):
  o=subprocess.run(['python3','seg.py',f],capture_output=True,text=True).stdout.split()[2:]
  w=wave.open(f);sr=w.getframerate();a=w.readframes(w.getnframes());p=[]
  ref=' '.join(l.split('|')[3].strip() for l in open('script.txt') if l.split('|')[0] in sys.argv[1+sys.argv[1:].index(f)+1].split(','))
  for k,s in enumerate(o):
    x,y=map(float,s.split('-'));b=io.BytesIO();q=wave.open(b,'wb');q.setnchannels(1);q.setsampwidth(2);q.setframerate(sr);q.writeframes(b'\0'*9600+a[int((x-.04)*sr)*2:int((y+.04)*sr)*2]+b'\0'*9600);q.close()
    p+=[{"text":f"segment {k}:"},{"inlineData":{"mimeType":"audio/wav","data":base64.b64encode(b.getvalue()).decode()}}]
  p.append({"text":f"These are consecutive fragments of this script: «{ref}». For each segment write exactly which words of the script are heard in it. Output lines: number | words. Nothing else."})
  e=''
  for m in ['gemini-3.5-flash','gemini-3.8-flash','gemini-3.1-flash-lite']:
    try:
      r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps({"contents":[{"parts":p}]}).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"}),timeout=55))
      t=r['candidates'][0]['content']['parts'][-1]['text'].strip().split('\n')
      return f+' '+m+'\n'+'\n'.join(f'{o[int(l.split("|")[0])]} {l}' for l in t if '|' in l)
    except Exception as x:e+=repr(x)
  return f+e
with ThreadPoolExecutor(5) as ex:
  for r in ex.map(go,sys.argv[1::2]):print(r)
