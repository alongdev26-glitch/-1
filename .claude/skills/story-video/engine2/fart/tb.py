import json,base64,urllib.request,urllib.error,time,wave,re,sys
from concurrent.futures import ThreadPoolExecutor
T={l.split('|')[0]:l.rstrip('\n').split('|') for l in open('script.txt') if l.strip()}
NV="Read aloud in native Israeli Hebrew, as an 11 year old boy telling his friends a hilarious crazy story, clear bright young voice, fast, energetic, full volume, cheeky, very expressive, with a clear pause between paragraphs:\n\n"
B={'na':('Puck',NV,'00 01 02 03 04 06 07 09 10'),'nb':('Puck',NV,'12 14 15 16 19 20 22 23'),
'k':('Puck',"Read aloud in native Israeli Hebrew, as an 11 year old boy, panicking and shouting, the last line is amazed and breathless, with a clear pause between paragraphs:\n\n",'08 17 24'),
'g':('Gacrux',"Read aloud in native Israeli Hebrew, as a loving, pushy, cheerful old grandmother, with a clear pause between sentences:\n\n",'05'),
'c':('Algenib',"Read aloud in native Israeli Hebrew, as an angry tough police officer shouting slowly, each word separately:\n\n",'13'),
'm':('Orus',"Read aloud in native Israeli Hebrew, as a pompous loud comic mayor. The first paragraph is a proud speech, the second is embarrassed and stammering, with a clear pause between paragraphs:\n\n",'18 21')}
pick=sys.argv[1].split(',') if len(sys.argv)>1 else list(B)
def go(k):
  vo,st,ids=B[k];txt='\n\n'.join(T[i][2] for i in ids.split());log=[]
  for m in ['gemini-3.1-flash-tts-preview']*2:
    body={"contents":[{"parts":[{"text":st+txt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":vo}}}}}
    try:
      r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"}),timeout=80))
      d=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
      if d[:4]==b'RIFF':open(f'b/{k}.wav','wb').write(d)
      else:
        w=wave.open(f'b/{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d);w.close()
      return f'{k} {m} {len(d)/48000:.1f}s {log}'
    except urllib.error.HTTPError as e:log.append((e.code,re.findall(r'(?:limit: \d+|PerDay|PerMinute|retry in [\d.]+)',e.read().decode())[:4]))
    except Exception as e:log.append(repr(e)[:80])
  return f'{k} FAIL {log}'
with ThreadPoolExecutor(6) as ex:
  for r in ex.map(go,pick):print(r,flush=True)
