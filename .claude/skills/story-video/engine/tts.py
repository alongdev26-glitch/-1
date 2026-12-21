import json,base64,urllib.request,time,sys,subprocess
d=sys.argv[1];L=[l.strip() for l in open(d+'/lines.txt') if l.strip()]
txt="[intense, mysterious Israeli storyteller telling his own story in first person, deep male voice, native Israeli Hebrew, dramatic tension, short pauses before twists, clear full voice, not whispering] "+"\n".join(L)
body={"contents":[{"parts":[{"text":txt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":"Fenrir"}}}}}
for a in range(6):
  try:
    req=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"})
    r=json.load(urllib.request.urlopen(req,timeout=600));p=r['candidates'][0]['content']['parts'][0]['inlineData'];open(d+'/full.wav','wb').write(base64.b64decode(p['data']));print(d,'ok');break
  except urllib.error.HTTPError as e:print(d,'retry',e.code,e.read()[:200]);time.sleep(40)
