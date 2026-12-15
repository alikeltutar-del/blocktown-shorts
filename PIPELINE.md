# Blocktown Tales — daily Shorts pipeline

Channel: YouTube "RBLX EDİTS" (@robloxeditorss) → being renamed **Blocktown Tales**. Owner speaks Turkish; talk to him in Turkish.
Content: original 3D, blocky (Roblox-like but no Roblox logos/assets) "In This Town…" story Shorts, English captions + English narration, 45–55 s, 1080x1920.
The owner loved the first video (stories/stone-giant-p1). Keep that quality bar every time: strong script, strong character design, striking first 3 s.

## Posting schedule (Europe/Istanbul)
Four slots per day: **01:00** and **04:00** (US evening: 17:00/20:00 New York), **13:00** and **19:00** (Turkey).
A scheduled run fires ~3 h before each slot and prepares exactly ONE video for the next free slot,
uploading it as private with `publish_at` = the slot time, so YouTube publishes it on time.

## Series rules (from the owner — follow exactly)
- Mostly **2-part** stories, sometimes **3-part**, sometimes a **single** standalone Short.
- A next part is NEVER posted right after the previous part: **2–3 other Shorts must go out in between** so people get curious.
  When a part is posted, store `gap` = 2 or 3 (alternate / random) for that series.
- Choosing what to make for the slot (read `state/state.json`):
  1. If an open series has `posts_since_last >= gap` → make its next part (oldest such series first).
  2. Else start something new. If 2 or more series are already open → make a standalone single.
     Otherwise pick: ~55% new 2-part, ~20% new 3-part, ~25% standalone.
- After every post, increment `posts_since_last` of every OTHER open series; reset it to 0 for the series just posted.
- Part 1/2 endings = cliffhanger + small "PART 2 SOON" badge in the last 1.5 s. Final parts must pay off and feel complete.
- Titles: `In This Town, <rule/hook> (Part N)` for series, no "Part" for singles. ≤ 70 chars, curiosity, no clickbait lies.

## Story writing rules (what made the first one work)
- Format: first line is always "In this town, <strange rule>…" spoken + shown in the first 0–3.8 s.
- **Frame 0 must already be striking** (glowing eyes, a giant, something impossible). Never a dark/empty/blown-out first frame.
- Narrator = the kid hero, first person ("Then it was my turn."). Underdog / unexpected twist / payoff / hook to the next part.
- 22–30 caption beats, each 1.2–2.5 s, 2–6 words, highlighted key word in yellow via `*WORD*`. Narration lines match captions.
- Cut every 1.5–3 s. Mix close-ups of faces (expressive anime eyes), low-angle giant shots, wide establishing shots, 1–2 comedy beats.
- **Change concepts a lot.** Never repeat a town rule or setting from `state.used_concepts`. Vary: the rule (turning 12/13/10, full moon,
  first snow, birthday, lottery, school exam…), setting (snow town, beach town, desert, floating islands, school, carnival, haunted forest),
  the "power" (pets, shadows, colors, numbers above heads, dragons, robots, giants, voices, memories, mirrors), tone (epic, funny, spooky, emotional).
- Kid-friendly: no gore, no real brands, no Roblox logo, no real people. Comedy and heart.
- Series keep the same hero, sidekick and look across parts; store a short "bible" (names, looks, colors, what happened, cliffhanger) in state.

## Engine
- `index.html?story=<id>&w=1080&h=1920` loads `engine/engine.js`, which builds the shared night town, lights, HUD captions, and
  imports `stories/<id>/story.js`. A story exports `default (E) => ({ CAPS, DURATION, SEGMENTS, frame })`.
  `frame(t)` sets up the shot for time t (engine already called `hideAll()`), and returns `{ flash, fade, extra, env, shk, bloomS }`.
  - `env`: 0 night, 1 storm (purple), 2 dawn, 3 ominous red; fractional values blend.
  - `extra`: optional function drawing on the HUD canvas `hg` (counters, badges like "PART 2 SOON").
- Builders in `engine/lib.js`: `makeAvatar({skin, hair:'spiky|pigtails|swoop|cap|bun', hairColor, iris, shirt:{style:'jacket|hoodie|varsity|tee', base, inner, trim, emblem}, sleeve, pants, shoes, seed})`
  + `poseAvatar(av,{walk,walkAmp,sit,armsUp,armsOut,wave,belly,yaw,pitch,roll,bob,expr:'neutral|worried|shock|happy|laugh|determined|smile'})`;
  `makeGolem({h, rock, crack, eye, spikes, horns, cuteEyes})` + `poseGolem`; `makePebble()` + `posePebble` (cute small creature template).
- A story's `frame` may also return `post` (a function run right after `setEnv`) to override sky/fog/hemi/exposure, e.g. a day sky.
  `E` also has `H`, `hg` (HUD 2D context), `sky`, `moonCore`. Snow town example: `stories/snowman-sunrise` (snowman builder, fake tower shadow).
- Reuse the town; for a new setting, build extra props ONCE inside the story factory (with `E.THREE`, `E.box`, `E.mat`, `mergeGeometries`) and add to `E.scene`;
  your own objects are not touched by `hideAll`, so set their `.visible` every frame. Recolor the ground/sky via `setEnv` blends or your own materials
  (e.g. white ground + snow particles for a snow town). New creatures: compose from boxes like the golems.
- Story-specific actors from the stone giant (hookG, fireG, iceG, colossal, storm, pebble, stones…) are available to reuse or restyle.

### Hard-won camera/lighting lessons (read before staging)
- Vertical frame is narrow: horizontal action must be ~10+ units from the camera or staged in depth.
- Keep cameras inside the plaza (radius < 38) or above roofs (y > 25). Houses start at radius 44 — a camera there sees a wall.
- Clock tower is at (0,0,-50), lantern posts at radius 31: don't park a lantern or the tower in front of the subject.
- Point light intensities: lanterns 60, effect lights 20–250, lightning flash ≤ 900. Bigger values blow the frame out.
- Emissive glow > 3 or big additive sprites near the camera = white frame. Bloom threshold is 1.0; bloomS ~0.7.
- Put faces in the upper half; captions sit at 64% of the height.
- Giants: 55–60 units tall read best from distance 45–60 with a low camera; scale golems with `h`.

## Run procedure (one scheduled run = one video)
1. Setup: attach repo (`add_repo alikeltutar-del/blocktown-shorts`, access push), clone to /home/claude/blocktown-shorts,
   `npm install three@0.170.0`, link playwright (`ln -sf /opt/npm-tools/node_modules/playwright node_modules/playwright`, same for playwright-core),
   `pip install --break-system-packages -q kokoro-onnx soundfile`, start `python3 -m http.server 8123` in the repo root (background).
2. **Pending uploads first.** `state.pending` lists finished videos already on the `media` branch that YouTube has not received yet
   (e.g. the Windsor plan's daily upload limit was hit). If any pending item exists, upload the oldest one for the next free slot
   (step 7, skip the git part — its raw URL is stored in the item), move it to `posts`, and only then continue. If the upload fails again
   because of the daily limit, do NOT make a new video when 2 or more items are already pending; report and stop.
   A pending item with a `slot` keeps that slot while it is still at least 15 min away; other runs must not book it.
   Windsor errors saying "daily YouTube upload limit" reset at midnight Pacific Time (11:00 Istanbul).
3. Read `state/state.json`, decide the slot (next slot ≥ now + 90 min with nothing booked) and what to make (series rules above).
4. Write `stories/<id>/story.js` + `story.json` (copy the stone-giant files as a template; `story.json` holds title, description, tags,
   series info, duration, VO lines with start times, music sections and sfx — moods: hook, pulse, mystery, comic, warm, storm, chase, hope,
   build, epic, resolve, sad, ominous, silence; sfx: boom, bigboom, rumble, longrumble, whoosh, whoosh_down, shimmer, thunder, crack, pop,
   boing, bonk, riser, longriser, growl, tick, clack, wahwah).
5. `node tools/check.mjs <id> every:1.25` → look at every `out/<id>/check/row*.jpg`. Fix framing/exposure problems. Re-check full-size
   (`node tools/check.mjs <id> 0.2,<key times> 1080 1920`) for the first frame and 3–4 key moments. Do at least two fix rounds.
6. `node tools/render.mjs <id>` (≈ 1 s per frame; run in background with nohup and poll), `python3 tools/vo.py <id>` (fix any OVER line),
   `python3 tools/audio.py <id>`, `bash tools/finalize.sh <id>` → `out/<id>/final.mp4` (must be < 95 MB).
   Check 6 stills of final.mp4 before publishing.
7. Publish: put the file on the `media` branch and upload from its raw URL:
   ```
   git fetch --depth 1 origin media
   git checkout --orphan media-tmp && git rm -rf --cached . -q
   git checkout origin/media -- v/ 2>/dev/null; git rm -rq --cached v 2>/dev/null   # bring back files still pending
   rm -f v/<every story that is NOT in state.pending>.mp4                          # drop already-uploaded ones
   mkdir -p v && cp out/<id>/final.mp4 v/<id>.mp4 && git add -f v/ && git commit -qm "media <id>"
   git push -f origin media-tmp:media && git checkout -q -f main && git branch -D media-tmp && rm -rf v
   ```
   Commit any engine/ changes BEFORE this step: `git checkout -f main` throws away uncommitted edits to tracked files.
   URL: `https://raw.githubusercontent.com/alikeltutar-del/blocktown-shorts/media/v/<id>.mp4` (check with `curl -sI` that it is 200).
   Then Windsor `youtube_upload_video` with account `206821`, title, description (+ hashtags #inthistown #robloxstory #shorts),
   tags, `category_id` "24", `made_for_kids` **false** (owner's decision), `privacy_status` "private", `publish_at` = slot (ISO with +03:00).
   If the upload fails (limit or other error), add the item to `state.pending` with its raw URL, title, description, tags, story id and series info.
8. Update `state/state.json` (post entry with video id, slot, series counters, used concept, bible) and commit + push `main`
   (`git -c push.negotiate=true push origin main`). Never commit `out/`, models or node_modules.
9. Report in one short Turkish message: title, slot, part info, YouTube link. If any step failed, say exactly what and leave the slot free.
