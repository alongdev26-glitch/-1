# end questions for the shorts, one take, split at the long pauses -> b/q_N.wav
import json,sys,wave,numpy as np,tts
Q=json.load(open('qs2.json'));tts.S['q2']=[('N',q) for q in Q];tts.ST=tts.ST.replace('one second pause','two second pause')
print(tts.go('q2',sys.argv[1]))
