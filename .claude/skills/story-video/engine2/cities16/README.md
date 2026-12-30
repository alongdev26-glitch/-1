# בעיר הזאת – 16 ערים, 16 חוקים (22 minutes)
16 back-to-back stories, each its own file (`s1.js`…`s16.js`), sharing the staging library `lib.js`.

1. Setup: copy this folder to the scratchpad, add from `../`: rubik-*.woff2 and spon_icon.png, `npm i three@0.170`, put `tl/tl_*.json` next to the js files.
2. Voices: `script.txt` (`#N` = story, first letter = speaker) → `tts.py`, `al.py` (alignment) → `voice_N.wav`, `tl_N.json`.
3. Serve on port 9985, then `node rn.js N meta`; `bash pv.sh N` = contact sheets; `bash pvt.sh N t1 t2` = single frames.
4. `touch ok_N` when a story is approved; `bash rq.sh` renders approved stories in 3 parallel parts to `out/`.
5. Sound: `python3 mksnd16.py` (uses base_snd.py as `../pf/snd.py`) then `python3 snd16.py N`. Music per line is the `CU` table: G groove, F sneaky, T tense, S sad, H hope, L lullaby, D drone, X silence, B big.
6. `python3 join.py` joins, normalises the loudness and checks. Cover: `RS=1 node rn.js 99 cover cover.png`.

## Shorts
Every city as its own short: `mkq.py` (question voice) → `rq2.sh 201 …` (question scene + sponsor, `outro.js`) → `snd16.py 20N` → `mkshort.py N`. Covers: `RS=1 node rn.js N cvr <time> "<law>" out.png` with `covers.txt`.

## City 17 (idea from a viewer comment)
`s17.js` "every km = 100 ₪": a stand-alone short with its own question and sponsor card (like story 16). `python3 mk.py 17` builds one story only; then meta, `snd16.py 17`, render in 3 parts, `mkshort.py 17`. The opening shows the viewer's comment as a bubble.
