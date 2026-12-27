---
name: story-video
description: Make any vertical (9:16) Hebrew 3D animated story video in the "בעיר הזאת" style – any story, any characters (superheroes, mystery, comedy, horror, series episodes) – scene by scene with the user's approval. Includes the recurring hero Yoav as a ready preset. Use whenever the user asks for a new video, story, episode, scene, character, or a change to one.
---

# Animated story videos – full workflow (general guide)

Reply to the user **only in Hebrew**. Never put the user's email or personal details in anything you publish.

This guide works for **any** story and any characters. Yoav and his cast are one ready-made series (below); for a new series, design a new main character first (rule 0) and add him to `_cast.js` (copied from `characters/cast_blocky.js`) the same way `yoav()` is built.

**Character style (since 2026-12-22): blocky, Roblox-like characters** built from boxes by `engine/_blk.js` (`makeQ` replacement, same `P.pose({...})` API: expr/blink/talk/look/pitch/yaw/armR/armL/armRz/armLz/walk/anim:'Run'|'SitDown'|'Victory'). Spec fields: `shirt pants shorts skirt shoes hair hairStyle(short|messy|spiky|long|buzz|swept) bow beard mustache cap mask belt gloves longSleeve adult iris brow`. Helpers: `cape(P,col)`, `emblem(P,col or D_BOLT/D_STAR/D_PENT/D_DUMB(col))`, `bDecal(P,drawFn)`. Kids `kid(spec,x,z,ry,s)` (scale .82), adults `P0(spec,...)` with `adult:1`. Line-up picture: `characters/cast_blocky.png`. The old gltf models (`engine/q/`) are still there but the user rejected them as glitchy – don't use them.
- `engine.js` camPath/camAt pull close cameras back ×1.3 (`window.CAMK`); for a shot that must stay exact (inside a room) pass `camk:1` in the S() options.
- `_school.js`: the user's own school model (`school.fbx`, copied by new_project.sh) → `school(s,x,zFront)` with `.userData.boom(d)` (real pieces fly apart). Tune with `window.SCH_H/SCH_DX/SCH_DZ/SCH_RY` before load.
- Grey freeze wave (the user's snap effect): `greyable(s,[Y.root])` once per scene, then in upd `GWU.gwA.value=1;GWU.gwC.value.set(x,y,z);GWU.gwR.value=radius` – everything inside the growing sphere turns grey with a blue edge, the kept objects stay in color.

**Newest engine (since 2026-12-24): `engine2/`** – rounded toy-style characters with big expressive faces, a rich Israeli street, sky moods (day / red / sunrise), 24 fps, several male voices, real group-chat UI. Read `engine2/README.md` and use it for new videos; the user asked for this higher design level. `engine/` stays for the Yoav episodes.

## Ready series: Niv (ניב – קבוצת הוואטסאפ)
In this town everything written in the neighbourhood group chat really happens; Niv (10) has spelling mistakes, so he is not allowed to write. Cast in `engine2/cast.js`: niv, uncle (always with a falafel pita), mom, shoshi, moti, gran, mayor, cop, and a three-storey lion. Never change their looks. All voices are male.

## Ready series: Yoav (יואב – האחרון בעיר)
- Hero: **יואב – "האחרון בעיר"**. In this town every kid gets a superpower on their 12th birthday; Yoav got nothing. Look (approved, see `characters/yoav_sheet.png`): messy dark-brown hair, brown eyes, forest-green T-shirt with a hand-stitched white lightning patch, dark-grey cargo shorts, orange backpack with taped strap, black watch on the left wrist. Built by `yoav()` in `characters/cast.js` — never change his look.
- Recurring cast (cast.js / scene templates): יוסי (speed, yellow shirt, navy cape), נועה (flight, pink, purple cape), רון the league bully (red shirt, black cape, `RON`), mom `YMOM`, dad `YDAD`. Heroes League HQ = `hqTown(s)` (town hall with sign "ליגת הגיבורים").
- Episode 1 story (by the user): everyone gets powers, Yoav doesn't → day 1 he asks the Heroes League to join, they laugh, bully Ron throws his bag → next day villain "איש המחשבות" (telekinesis) attacks, heroes fail, he destroys the school, approaches Yoav → Yoav, scared, snaps his fingers → close-up → time freezes → END (cliffhanger, "המשך בחלק 2").

- **Episode 2 "המחיר של הנקישה"** (idea picked 2026-12-24), in the new engine: `engine2/yoav2/` (Yoav, league, mom, villain, pyjama-villain and the neighbour in `cast.js`; grey freeze wave = `GW` in `core.js`; `mksnd.py` builds the sound script from `../snd.py`, so run it beside a copy named `../niv/snd.py` or fix the path). Outline: 1) he takes the villain's stone, snaps, the town cheers, but the neighbour forgets him → 2) night: every snap makes one more person forget him (Yossi, Noa) → 3) the villain returns stronger → 4) another snap would make mom forget him; he looks at her, raises his hand… END.
- **Standalone story "החנות שמוכרת זיכרונות"** (idea picked 2026-12-24, 2:13, made in one go, no scene approvals): `engine2/maya/`. Maya (10, red bow, overalls), grandpa `sab`, shopkeeper `keep` in `cast.js`; `shop`/`sea` worlds and `rain` mood in `world.js`; jars, bicycle, shop front, golden stream `gold()`, photo wall (`photo()` renders cast into framed pictures) in `shots.js`; `mem:1` on a shot adds the golden memory frame; the cover is a hidden shot after `END`. `CM()` lifts the character so captions stay under the mouth. `pvs.sh name width cols perSheet` reads times from `name.t` and builds contact sheets. `mksnd.py` builds `snd.py` from the Niv one (`theme()` = one melody as music box / piano / full).
- **Standalone story "המעלית לקומה מינוס 13"** (idea picked 2026-12-25, 2:24, made in one go): `engine2/elevator/`. Tom (`tom`) and his mirrored double (`dbl`: plaster and bolt on the other side), neighbour `shk`, mum `mm`, dog `dog()` (bark/growl/wag/run) in `cast.js`/`shots.js`; worlds `cor` (corridor + sliding elevator doors), `rev` (upside-down version), `lng` (dark corridor), `cab` (cabin with see-through mirror `cab.mirror(k)`), `bed`; `night` mood; button panel prop `panel`, `clockG`, door slabs `slab`, `vhs()` rewind, `ring()` highlight. In `EX`, positive `ba` = angry/evil brows. `segs.py` finds speech segments, `tr3.py` checks clips by transcription.
- **"בעיר הזאת אסור להפליץ", part 1** (2026-12-27, 1:42, port 9984): `engine2/fart/`. Ido (`ido`: orange cap with a paw, blue paw shirt, inflatable belly `C.bel`), golden dog Shoko (`dog()` with `paw`, `sad`, `fl`), grandma `sv`, mayor `myr` (flying hat `C.hat`), gas-mask cops `cp1`/`cp2` (`C.mk(k)`). Props: sniffing snout sensors `sn()`, bubbles `bub0-3`, pressure gauge, puff with a face, podium, hatch `hat`, world `den` (giant eyes). Synth sounds: `fart()`, `gurg()`, `sirenS()`. Version 2 (user feedback 2026-12-27): camera pulled back with `KK` so whole bodies and the other characters are in the shot, captions under the feet; no farting mayor. Ending: the city shakes, a secret gate opens in the plaza, the smell woke a giant nosy monster (`den.mon`) that sleeps under the city, Shoko and the missing people float around it in bubbles, it asks "מי... הפליץ?!". Open threads for part 2: who the monster is, how Ido saves Shoko.
- **Framing default since 2026-12-27:** further back, all characters visible, faces to the camera (replaces the medium close-up default).
- **What gets views on this channel** (user's stats, Dec 2026): one absurd rule for the whole city, understood in one second ("אסור לצחוק" 45K, median of rule videos about 7.9K against 1K for the rest); the boy in the orange cap and blue shirt with a golden dog (all five above 4K). Vague mystery titles do worst. Prefer about 75-100 s and a cliffhanger into the next part.

## Working rules (the user's own rules – follow strictly)
0. **New series / new main character**: propose 3–4 original character ideas (name, power, weakness, look, conflict) and let the user choose. Then give an English image-generator prompt for the look only (character sheet: front/3-4/side/back + 4 emotion close-ups). When the user sends the approved image, save it in `characters/` and build the character to match it.
1. **New story → first propose 3 story ideas** (short, with conflict / emotion / twist). Wait for the user to pick or correct. If the user writes their own story, use it as-is.
2. Split the story into **scenes of ~20 seconds**. Make **one scene at a time**, send it, and **wait for approval ("יופי", "תמשיך", "2"…) before the next scene**.
3. **Lots of emotion**: tears, held breath, heartbeat, silence before the twist, reaction shots.
4. **Camera**: medium close-ups (head + shoulders + some background) on faces. **Never show a character's back** or the back of the head. Not too close either (the user said "קרוב מדי לפנים" when the face filled the frame). Zoom in on powers and on faces when a power appears.
5. Natural movement (walk/climb normally). For two-shots of characters facing each other, "cheat" both ~0.75 rad toward the camera so both faces show.
6. Wide camera for establishing shots, normal full narrator voice (not whisper).
7. After every scene, list the narration and the shots in Hebrew and ask: approve and continue, or fix?
8. The final full video ends with the sponsor card "הסרטון בחסות דיל סיטי". Description link: https://alongdev26-glitch.github.io/-1/?ref=669VVX and hashtag #דיל_סיטי. Give 3 titles + a description with the finished video. Scene clips do **not** include the sponsor card.
9. Original characters only – never recreate an existing franchise's characters.

## Pipeline (per scene)
```bash
SK=<this skill dir>; W=<scratchpad>/yvN
bash $SK/engine/new_project.sh $W && cd $W
# 1. narration: one sentence-group per line
cat > lines.txt <<'T'
...hebrew lines...
T
python3 tts.py .            # Gemini TTS (voice Fenrir). The proxy injects the key – the script uses a dummy key; never paste a real key.
mv full.wav full_orig.wav && ffmpeg -v error -y -i full_orig.wav -filter:a atempo=1.05 full.wav
python3 align.py .          # -> words.json, lines.json, voice.wav, amp.json (prints word timings)
```
- `WT(line,word)` = start time of a word; use it for cuts and effects.
- To add a dramatic pause after a word: insert silence into voice.wav, shift later words in words.json and pad amp.json (30 values/sec) – see "pause" below.
- 2. Write `_body.js`: `cat _cast.js` content first, then shots. Each shot: `{ const s=newScene(DAYS); town(s); const Y=yoav(x,z,ry,s); S([line,word],{s,upd(t){... camPath(cam,u,[[t,[camPos],[target],fov],...])},ov(t){bubbles/text},capY:1600}); }`. A shot starts at word `[line,word]` and lasts until the next shot. Copy patterns from `templates/` (birthday countdown, tears, league laughing, bag throw tracking shot, sunset bench, speed lines, sparks/glow powers).
  - Laughing with a raised arm triggers the Victory animation (head tilts back) → pass `noV:true` in `pose()`. Do NOT pass `anim:` for that: any `anim` disables the arm controls (armR/armL).
  - Expressions: smile, laugh, sad, worry, shock; `blink:true` closes eyes; `talk` 0–.6 opens mouth; `pitch` tilts head.
  - Models face +z at ry=0. Kid scale .82 (head ≈ y 2.0), adults scale 1.
- 3. Music: edit the cue block in `bed.py` between `secp(0,` and `dl=int(.13*sr)` (it must only reference existing lines/words), then `python3 bed.py .`
- 4. Caption highlight words: edit line 3 of `build.sh` (`new Set([...])`).
- 5. Build + serve + preview:
```bash
cat _hdr.js _body.js > _shots.js && bash build.sh
(setsid nohup python3 -m http.server PORT --bind 127.0.0.1 >/dev/null 2>&1 < /dev/null &)
node render.js . preview PORT 30 1.5,4,7,...   # -> pv_<t>.jpg
python3 grid.py g.jpg 1.5 4 7 ...              # look at g.jpg with Read
```
  If a preview hangs: `node dbg.js PORT` shows the JS error. If "connection refused": restart the server.
  Check EVERY shot: no backs, faces visible, not too close, nothing blocking the camera, objects visible.
- 6. Full render (DUR = last word end + ~1.0; stop before the sponsor card which starts at last word end + 1.1):
```bash
OUT=sv.mp4 node render.js . full PORT DUR      # ~1.2 fps; run in background, wait with a long timeout
bash mix.sh sv.mp4 "<scratchpad>/יואב - סצנה N.mp4" <DUR-0.6>
```
  Patch one shot without re-rendering everything: `START=<frame> OUT=patch.mp4 node render.js . full PORT <end_sec>` then splice with ffmpeg trim/concat.
- 7. Send the file with SendUserFile, then explain in Hebrew and ask for approval.

### Pause snippet
```python
import json,subprocess
w=json.load(open('words.json'));i=<word index>;T=w[i]['end']+.05;P=1.1
for x in w[i+1:]:x['start']+=P;x['end']+=P
json.dump(w,open('words.json','w'),ensure_ascii=False)
a=json.load(open('amp.json'));f=int(T*30);json.dump(a[:f]+[0]*int(P*30)+a[f:],open('amp.json','w'))
subprocess.run(f'ffmpeg -v error -y -i voice.wav -filter_complex "[0]atrim=0:{T},asetpts=N/SR/TB[a];aevalsrc=0:d={P}:s=24000[s];[0]atrim={T},asetpts=N/SR/TB[b];[a][s][b]concat=n=3:v=0:a=1" v2.wav && mv v2.wav voice.wav',shell=True)
```

## Joining scenes into the final video
Concatenate approved scene mp4s (`ffmpeg concat` with re-encode), then append the sponsor card: render the sponsor from any scene project (`node render.js . full PORT <DUR incl. card>` from the card start using `START=`) or keep the last scene's tail with the card. Make a TikTok cover (1080x1920) from an emotional face frame with title "בעיר הזאת" + episode name, without spoilers.

## Long compilation (20+ minutes)
`engine2/cities16/` – 16 cities, 16 laws, one hero and a door between stories. Start from its README; add a story by writing one `sN.js` with `cityDef`, `arrive`, `S(line, word, {...})` and `leave`.
