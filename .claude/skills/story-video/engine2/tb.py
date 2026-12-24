import json,base64,urllib.request,urllib.error,time,wave,re,sys
from concurrent.futures import ThreadPoolExecutor
T={l.split('|')[0]:l.rstrip('\n').split('|') for l in open('script.txt') if l.strip()}
NV="Read aloud in native Israeli Hebrew, in the voice of an energetic, funny young guy telling his friends a crazy story, quick and expressive, with great comic timing and a clear pause between paragraphs:\n\n"
B={'nA':('Puck',NV,'00 01 02 03 04 05 07'),'nB':('Puck',NV,'08 09 10 12 13 14 15'),'nC':('Puck',NV,'16 18 20 21 23 24'),'nD':('Puck',NV,'25 26 28 30'),
'd':('Algenib',"Read aloud in native Israeli Hebrew, in a very deep, slow, lazy, deadpan comic male voice, with a clear pause between paragraphs:\n\n",'06 19 31'),
'a':('Puck',"Read aloud in native Israeli Hebrew, as a man doing a hilarious high-pitched panicking mother voice, shouting:\n\n",'22')}
pick=sys.argv[1].split(',') if len(sys.argv)>1 else list(B)
def go(k):
  vo,st,ids=B[k];txt='\n\n'.join(T[i][3] for i in ids.split());log=[]
  for m in ['gemini-3.1-flash-tts-preview','gemini-2.5-pro-preview-tts','gemini-2.5-flash-preview-tts']:
    body={"contents":[{"parts":[{"text":st+txt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":vo}}}}}
    try:
      r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"}),timeout=75))
      d=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
      if d[:4]==b'RIFF':open(f'b/{k}.wav','wb').write(d)
      else:
        w=wave.open(f'b/{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d);w.close()
      return f'{k} {m} {len(d)/48000:.1f}s {log}'
    except urllib.error.HTTPError as e:log.append((m,e.code,re.findall(r'limit: \d+',e.read().decode())[:2]))
    except Exception as e:log.append((m,repr(e)[:80]))
  return f'{k} FAIL {log}'
with ThreadPoolExecutor(3) as ex:
  for r in ex.map(go,pick):print(r,flush=True)
