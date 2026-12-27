import json,base64,urllib.request,sys
from concurrent.futures import ThreadPoolExecutor
def go(f):
  err=''
  p=[{"inlineData":{"mimeType":"audio/wav","data":base64.b64encode(open(f,'rb').read()).decode()}},{"text":"Transcribe the Hebrew words heard in this short clip. Output only the words."}]
  for m in ['gemini-3.5-flash','gemini-3.8-flash','gemini-3.1-flash-lite']:
    try:
      r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps({"contents":[{"parts":p}]}).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"}),timeout=50))
      return f+' '+m+'\n'+r['candidates'][0]['content']['parts'][-1]['text']
    except Exception as e:err+=repr(e)
  return f+err
with ThreadPoolExecutor(8) as ex:
  for r in ex.map(go,sys.argv[1:]):print(r)
