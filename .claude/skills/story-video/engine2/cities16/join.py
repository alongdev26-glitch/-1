# joins rendered parts + mixes; per-story picture/sound are frame-locked, so no drift. usage: python3 join.py
import subprocess,json,glob,concurrent.futures as cf
R=lambda c:subprocess.run(c,shell=True,capture_output=True,text=True)
open('v.txt','w').write(''.join(f"file 'out/s{n}_{i}.mp4'\n" for n in range(1,17) for i in range(3)))
open('a.txt','w').write(''.join(f"file 'mix_{n}.wav'\n" for n in range(1,17)))
R("ffmpeg -v error -y -f concat -i a.txt -c copy all.wav")
j=R("ffmpeg -hide_banner -i all.wav -af loudnorm=I=-15:TP=-1.8:LRA=11:print_format=json -f null -").stderr;m=json.loads(j[j.rindex('{'):])
af=f"loudnorm=I=-15:TP=-1.8:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
print(R(f"ffmpeg -v error -y -f concat -i v.txt -c copy vid.mp4 && ffmpeg -v error -y -i vid.mp4 -i all.wav -map 0:v -map 1:a -c:v copy -af {af} -ar 48000 -c:a aac -b:a 160k -movflags +faststart full.mp4").stderr)
