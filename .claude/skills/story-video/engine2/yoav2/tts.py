import json,base64,urllib.request,urllib.error,re
L=[l.strip() for l in open('lines.txt') if l.strip()]
st="Read aloud in native Israeli Hebrew, as a gripping storyteller telling his own story in first person, deep clear male voice, full normal volume, tense and emotional, warm and proud when the town cheers, with a short dramatic pause at each ellipsis and a clear pause between paragraphs:\n\n"
for m in ['gemini-3.8-flash-lite-tts','gemini-3.8-flash-tts','gemini-3.1-flash-tts-preview','gemini-2.5-flash-preview-tts']:
  body={"contents":[{"parts":[{"text":st+'\n\n'.join(L)}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":"Fenrir"}}}}}
  try:
    r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"}),timeout=90))
    d=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    open('raw.bin','wb').write(d);import wave
    if d[:4]==b'RIFF':open('full.wav','wb').write(d)
    else:
      w=wave.open('full.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(d);w.close()
    print('ok',m,len(d)/48000);break
  except urllib.error.HTTPError as e:print(m,e.code,re.findall(r'limit: \d+',e.read().decode())[:2])
  except Exception as e:print(m,repr(e)[:90])
