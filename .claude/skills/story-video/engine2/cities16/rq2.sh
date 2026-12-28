# render end scenes: rq2.sh 201 203 ... (4 at a time)
printf '%s\n' $@ | xargs -P4 -I{} sh -c 'node rn.js {} meta; F=$(python3 -c "import json;print(round(json.load(open(\"meta_{}.json\"))[\"END\"]*24))"); node rn.js {} r 0 $F shorts/o{}.mp4 > shorts/o{}.log 2>&1'; echo RQ2 done
