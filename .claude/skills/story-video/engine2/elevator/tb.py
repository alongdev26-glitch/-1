import json,base64,urllib.request,urllib.error,time,wave,re,sys
from concurrent.futures import ThreadPoolExecutor
T={l.split('|')[0]:l.rstrip('\n').split('|') for l in open('script.txt') if l.strip()}
NV="Read aloud in native Israeli Hebrew, as an 11 year old boy telling a spooky mystery story to his friends, clear bright young voice, normal full volume, suspenseful and expressive, with a clear pause between paragraphs:\n\n"
B={'na':('Puck',NV,'00 01 02 04 05 06'),'nb':('Puck',NV,'07 08 09 11 12'),'n2':('Puck',NV,'16 17 18 19 21 22 23 24 25 26 27'),
'd':('Puck',"Read aloud in native Israeli Hebrew, as a calm, creepy, smiling boy who has waited a very long time, slow and chilling, normal volume, with a clear pause between paragraphs:\n\n",'14 15'),
't':('Puck',"Read aloud in native Israeli Hebrew, as a frightened 11 year old boy, scared trembling voice, the last line is a desperate shout for help, with a clear pause between paragraphs:\n\n",'10 13 28'),
's':('Gacrux',"Read aloud in native Israeli Hebrew, as an old neighbour lady giving a dramatic frightening warning, with a clear pause between sentences:\n\n",'03'),
'a':('Leda',"Read aloud in native Israeli Hebrew, as a relieved, worried, loving mother:\n\n",'20')}
MD={k:['gemini-3.1-flash-tts-preview','gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts'] for k in B}
MD['na']=MD['nb']=['gemini-3.8-flash-tts','gemini-3.1-flash-tts-preview','gemini-3.8-flash-tts']
B|={'pb':('Puck',NV,'07 08 09 11 12'),'pc':('Puck',NV,'16 17 18 19 21 22'),'pd':('Puck',NV,'23 24 25 26 27')}
for q in('pb','pc','pd'):MD[q]=['gemini-3.1-flash-tts-preview']*3
for q in('pe','pf','pg'):B[q]=('Puck',NV,'24 25 26');MD[q]=['gemini-3.1-flash-tts-preview']*3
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
