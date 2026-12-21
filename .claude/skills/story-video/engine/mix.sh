#!/bin/bash
# usage: bash mix.sh <video_noaudio.mp4> <out.mp4> <fade_start_sec>
ffmpeg -y -v error -i "$1" -i voice.wav -i bed.wav -filter_complex "[1]aresample=44100,apad,volume=1.25,asplit[v1][v2];[2]volume=0.55[b];[b][v1]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[bd];[v2][bd]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95,afade=t=out:st=$3:d=0.6[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$2"
