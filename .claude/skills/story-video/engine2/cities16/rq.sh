# render queue: waits for ok_N, renders 3 segments of each story in parallel, skips finished ones
for n in ${@:-1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16}; do while [ ! -f ok_$n ]; do sleep 5; done
 [ -f out/s$n.done ] && continue
 F=$(python3 -c "import json;print(round(json.load(open('meta_$n.json'))['END']*24))"); for i in 0 1 2; do node rn.js $n r $((F*i/3)) $((F*(i+1)/3)) out/s${n}_$i.mp4 > out/s${n}_$i.log 2>&1 & done; wait
 if [ $(grep -l "^done" out/s${n}_?.log | wc -l) = 3 ]; then echo $F > out/s$n.done; echo "$(date +%T) story $n done"; else echo "story $n FAILED"; fi; done
