import json,sys
from tts import S
n=int(sys.argv[1]);tl=json.load(open(f'tl_{n}.json'))
for i,(f,t) in enumerate(S[n]):
  a,c=tl['LI'][str(i)];print(i,f,f"{tl['words'][a]['start']:.1f}-{tl['words'][a+c-1]['end']:.1f}",' '.join(f"{k}:{w['text']}" for k,w in enumerate(tl['words'][a:a+c])))
