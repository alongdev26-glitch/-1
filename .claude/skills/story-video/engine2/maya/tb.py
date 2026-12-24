import json,base64,urllib.request,urllib.error,time,wave,re,sys
from concurrent.futures import ThreadPoolExecutor
T={l.split('|')[0]:l.rstrip('\n').split('|') for l in open('script.txt') if l.strip()}
NV="Read aloud in native Israeli Hebrew, in the clear, warm, expressive voice of a young girl telling the most important story of her life, normal full volume, natural pace, very emotional, with a clear pause between paragraphs:\n\n"
B={'m1':('Leda',NV,'00 01 02 03 05 06 07 08 10 11 12'),'m2':('Leda',NV,'14 15 16 17 19 21 22 23 24 26 27'),
'k':('Charon',"Read aloud in native Israeli Hebrew, in a low, slow, velvety, mysterious male shopkeeper voice, with a clear pause between paragraphs:\n\n",'04 18 20'),
'g':('Algieba',"Read aloud in native Israeli Hebrew, as a very old, gentle, loving grandfather with a warm shaky voice, with a clear pause between paragraphs:\n\n",'09 13 25 28')}
MD={'m1':['gemini-3.1-flash-tts-preview','gemini-3.8-flash-tts'],'m2':['gemini-3.1-flash-tts-preview'],'k':['gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts'],'g':['gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts']}
pick=sys.argv[1].split(',') if len(sys.argv)>1 else list(B)
def go(k):
  vo,st,ids=B[k];txt='\n\n'.join(T[i][2] for i in ids.split());log=[]
  for m in MD[k]:
    body={"contents":[{"parts":[{"text":st+txt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":vo}}}}}
    try:
      r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"}),timeout=80))
      d=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
      if d[:4]==b'RIFF':open(f'b/{k}.wav','wb').write(d)
      else:
        w=wave.open(f'b/{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d);w.close()
      return f'{k} {m} {len(d)/48000:.1f}s {log}'
    except urllib.error.HTTPError as e:log.append((m,e.code,re.findall(r'limit: \d+',e.read().decode())[:2]))
    except Exception as e:log.append((m,repr(e)[:80]))
  return f'{k} FAIL {log}'
with ThreadPoolExecutor(4) as ex:
  for r in ex.map(go,pick):print(r,flush=True)
