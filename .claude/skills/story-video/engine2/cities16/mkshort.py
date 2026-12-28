# mkshort.py N : story + question scene + sponsor -> shorts/עיר NN - law.mp4
import sys,subprocess
n=int(sys.argv[1]);R=lambda c:subprocess.run(c,shell=True,capture_output=True,text=True)
law=[l.strip().split('|') for l in open('covers.txt')][n-1][2].rstrip('!');ss=23.875 if n==1 else 0
vs=[f'out/s{n}_{i}.mp4' for i in range(3)]+([f'shorts/o{200+n}.mp4'] if n<16 else []);as_=[f'mix_{n}.wav']+([f'mix_{200+n}.wav'] if n<16 else [])
open(f'shorts/v{n}.txt','w').write(''.join(f"file '../{v}'\n" for v in vs));open(f'shorts/a{n}.txt','w').write(''.join(f"file '../{a}'\n" for a in as_))
tr=f'atrim=start={ss},asetpts=PTS-STARTPTS,afade=t=in:d=0.04'
j=R(f'ffmpeg -hide_banner -f concat -safe 0 -i shorts/a{n}.txt -af "{tr},ebur128" -f null -').stderr;I=float(j[j.rindex('I: ')+2:].split()[0])
o=f'shorts/עיר {n:02d} - {law}.mp4'
r=R(f'ffmpeg -v error -y -f concat -safe 0 -i shorts/v{n}.txt -f concat -safe 0 -i shorts/a{n}.txt -filter_complex "[0:v]trim=start={ss},setpts=PTS-STARTPTS[v];[1:a]{tr},volume={-15-I:.2f}dB,aresample=176400,alimiter=limit=0.66:attack=2:release=60:level=false,aresample=48000[a]" -map "[v]" -map "[a]" -r 24 -c:v libx264 -preset fast -crf 20 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a aac -b:a 192k -threads 2 -movflags +faststart "{o}"');print(n,r.stderr[-300:])
q=R(f'ffmpeg -hide_banner -nostats -i "{o}" -vf scale=180:-1,blackdetect=d=0.4:pix_th=0.06,freezedetect=n=0.0008:d=1.2 -af ebur128=peak=true -f null -').stderr
P=R(f'ffprobe -v error -show_entries stream=duration -of csv=p=0 "{o}"').stdout.split();S=R(f'stat -c %s "{o}"').stdout
print(n,'len v/a',P,'MB',int(S)//1048576,'I/peak',[l.split()[1] for l in q.splitlines() if l.strip().startswith(('I:','Peak:'))],'black',q.count('black_start'),'freeze',q.count('freeze_start:'),flush=True)
