# joins rendered parts + mixes; per-story picture/sound are frame-locked, so no drift. usage: python3 join.py
import subprocess,json,glob,concurrent.futures as cf
R=lambda c:subprocess.run(c,shell=True,capture_output=True,text=True)
open('v.txt','w').write(''.join(f"file 'out/s{n}_{i}.mp4'\n" for n in range(1,17) for i in range(3)))
open('a.txt','w').write(''.join(f"file 'mix_{n}.wav'\n" for n in range(1,17)))
R("ffmpeg -v error -y -f concat -i a.txt -c copy all.wav")
j=R("ffmpeg -hide_banner -i all.wav -af ebur128 -f null -").stderr;I=float(j[j.rindex('I: ')+2:].split()[0])
# plain gain + 4x oversampled limiter keeps the true peak under control
af=f"volume={-15-I:.2f}dB,aresample=176400,alimiter=limit=0.76:attack=2:release=60:level=false,aresample=48000"
print(R(f"ffmpeg -v error -y -f concat -i v.txt -c copy vid.mp4 && ffmpeg -v error -y -i vid.mp4 -i all.wav -map 0:v -map 1:a -c:v copy -af {af} -c:a aac -b:a 160k -movflags +faststart full.mp4").stderr)
