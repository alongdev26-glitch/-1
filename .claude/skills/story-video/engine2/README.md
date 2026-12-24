# engine2 – rounded toy-style engine (since 2026-12-24)
The higher-design engine used for "ניב – קבוצת הוואטסאפ". Prefer it over `engine/` for new videos (24 fps, 1080x1920).

Files: `ch.js` characters (makeChar spec, 512px canvas faces, EX expressions + exMix, walk/run/panic/jump, makeLion, props, particles) · `cast.js` cast specs · `world.js` city/living room/stage/stairwell + MOOD (day/red/rise/dusk) · `core.js` stage direction (put, prop, hold, mcu, camMove, card = group-chat notification, phoneUI, letters with a swapping glowing letter, captions, post, draw) · `shots.js` the shot list (worked example of a full 2-minute video) · `main.html` page + sponsor card + `cover()` · `rn.js` renderer · `snd.py` music + SFX synth · `mk.py` joins the voice clips into `voice.wav` + `tl.json` word timings.

Steps in a work folder (copy everything there, `node_modules/three` 0.170 linked in):
1. `script.txt` (id|speaker|mood|text) → `tb.py` records per speaker in batches (Gemini TTS; the proxy adds the key; daily quota is per model). Put the style direction BEFORE a colon and blank line, not in square brackets – the brackets get read aloud. Verify with `segtr.py`/`seg.py`.
2. Fill the segment table `TL` in `mk.py` (start, end, words), run it → timings.
3. Write `shots.js`: `shot(T(line,word),{w,mood,foc,upd(t,u,l),ov(t,u,l),capY})`; `fx(time,name)` places a sound.
4. `python3 -m http.server 9980` · `node rn.js meta` · `bash pv.sh "t1,t2,.." A` (contact sheets A_0.jpg…) – check every shot.
5. `node rn.js full <startFrame> <endFrame> part.mp4` in 3 parallel processes (about 20 min for 2:18), concat, `python3 snd.py` → `mix.wav`, mux.
