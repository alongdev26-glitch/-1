import json,base64,urllib.request,urllib.error,re,sys,wave
from concurrent.futures import ThreadPoolExecutor
S={};k=None
for l in open('script.txt'):
  l=l.strip()
  if l.startswith('#'):k=int(l[1:]);S[k]=[]
  elif l:S[k].append((l[0],l[2:]))
S[0]=S[1][:4];PV='NKG'
ST="""Read aloud in native Israeli Hebrew. Tal is an 11 year old boy telling his friends a hilarious, exciting story: bright young voice, fast, energetic, full volume, cheeky, very expressive, softer and moving in the emotional parts. Omer plays all the adult characters: comic, big, theatrical voice. Leave a clear one second pause between lines. Do not say the names Tal and Omer.

"""
def go(n,model):
  txt='\n'.join(('Tal: ' if a in PV else 'Omer: ')+b for a,b in S[n])
  sp=[{"speaker":q,"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}} for q,v in(('Tal','Puck'),('Omer','Orus'))]
  body={"contents":[{"parts":[{"text":ST+txt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"multiSpeakerVoiceConfig":{"speakerVoiceConfigs":sp}}}}
  try:
    r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"}),timeout=170))
    d=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    if d[:4]==b'RIFF':open(f'b/s{n}.wav','wb').write(d)
    else:
      w=wave.open(f'b/s{n}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d);w.close()
    return f'{n} OK {len(d)/48000:.1f}s'
  except urllib.error.HTTPError as e:return f"{n} {e.code} {re.findall(r'(?:limit: \d+|PerDay|PerMinute|retry in [\d.]+)',e.read().decode())[:5]}"
  except Exception as e:return f'{n} {e!r}'[:200]
if __name__=='__main__':
  m=sys.argv[1]
  with ThreadPoolExecutor(3) as ex:
    for r in ex.map(lambda n:go(int(n),m),sys.argv[2:]):print(r,flush=True)
