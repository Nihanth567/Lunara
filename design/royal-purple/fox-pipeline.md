# Lunara fox: AI character pipeline (concept stage)

Everything in `fox-concept/` and `fox-video/` is **concept art**, made with Grok Bot's built-in image and video generation. The v2 "gentle fox" set was generated on Dec 9, 2026 (America/Los_Angeles). It is not final production art, and every render and the Page label it "Concept art".

Optional later upgrade, not the plan: a freelance 3D artist could rebuild the hero fox as a rigged model once the product proves out.

## Gentle fox (hard rule, approved Dec 9, 2026)

The fox must **never** give a sly or sneaky impression. It is a tender, trusting companion for two people at night.

**Do**
- Soft, **round** eyes, wide open, with visible catchlights (two is ideal).
- **Slow blinks** where the eyes close fully and reopen wide. A held half-lid is banned.
- Ears **relaxed or slightly forward**, upright. Never pinned sideways or back.
- A **closed-mouth soft smile**, symmetrical.
- **Curled or seated cozy** postures: seated with the tail around the paws, curled on a blanket, nose to nose with its partner.
- A **fluffy, rounded silhouette**: plump cheeks, thick ruff, a big soft tail.
- A **slightly softer, shorter muzzle**, not a long pointed one.
- Eye contact is direct and kind. When it looks away, it looks up in wonder (at the star).

**Never**
- Narrowed or half-lidded eyes, or side-eye.
- Smirks or one-sided grins.
- Showing teeth.
- A low stalking crouch.
- A pointed, sharp face or long snout.
- Peeking from behind things, or anything that reads as lurking.
- Flattened, pinned-back ears (they read as scared or scheming).

**Animation rules that follow from it**
- A blink is a full close, about 0.25 s. The eyes never rest half-closed.
- Mouth stays closed in every loop.
- The head stays level or tilts gently. It never lowers while the eyes stay on the viewer.
- The tail stays attached to the body: only the tip moves. A wide tail swing looks odd and can read as agitation.
- Sleepy means curled with the eyes fully closed, never "heavy-lidded and watching".

## 0. The character lock (paste into every prompt)

> **Positive:** the exact same gentle fox as the reference images: plum-aubergine fur with silvery-lilac frosted guard hairs, thick cream-white chest ruff and cream tail tip, two small pale cream eyebrow dots, black nose, dark socks. Large soft round warm amber eyes with bright catchlights, wide open and kind. Ears upright, relaxed and slightly forward. Short soft rounded muzzle, plump fluffy cheeks, closed mouth with a gentle symmetrical smile. Fluffy rounded silhouette, seated or curled cozy. Feature-film quality 3D render, strand-level realistic fur, warm candle-gold rim light, cool moonlight fill. Plain smooth deep royal purple (#2E1446) studio gradient background, no text.
>
> **Negative:** NEVER narrowed or half-lidded eyes, side-eye, smirk, one-sided grin, teeth, long pointed snout or sharp face, crouching or stalking, peeking from behind something, flattened or pinned-back ears. Not flat, not anime, not 2D.

Why this fox: the original Lunara fox (`assets/companion/fox/*.png` at 59b56a7) was a stylized purple-coated fox with a cream chest, two cream eyebrow dots, glowing amber eyes and gold sparkles. This keeps those identity marks and makes the animal realistic: a silver-fox morph in plum under moonlight. The partner's fox is a natural ember-red fox (russet-copper, cream chest, white tail tip) generated from the same reference.

## 1. Audit of the v1 set against the gentle rules (Dec 9)

The v1 master idle was already the problem: three-quarter view, small narrow eyes, a head-turned glance and a one-sided smile that read as a smirk. Everything made from it inherited that, so the whole set was redone from a new master rather than patched.

| v1 item | Verdict | Why | v2 action |
|---|---|---|---|
| fox-idle (master) | **Sly** | narrow eyes, side-glance, smirk-like smile, long muzzle | New master: near-frontal, big round catchlit eyes, soft closed smile, shorter muzzle |
| ref-turnaround | **Sly** | standing, long pointed side profile | Redone seated with a short rounded muzzle in all 3 views |
| ref-expressions | **Sly** | half-lidded "sleepy" and flattened ears | Redone (v3): fully closed sleepy eyes, upright ears in all six |
| fox-curious | Fine, **off-motif** | 5-point star | Redone with a 4-point star, upright, wide round eyes |
| fox-sleepy | Fine | eyes closed, curled | Redone for the new master's face |
| fox-scarf-happy | Mostly fine | wide grin, head-turned | Redone: sweet closed-mouth smile, front-facing |
| fox-reunion | **Borderline** | the purple fox's half-closed eye plus smile read as smug | Redone: both foxes' eyes fully closed in peaceful curves, soft symmetrical smiles |
| fox-crown, fox-beanie | **Sly** | side-glance with a smirk | Redone on the new master |
| fox-meadow | Fine, **has a seam** | visible band at y≈300 px | Redone: one continuous sky; fox from behind, sitting upright |
| 5 loops (idle, sleepy, happy, seal, reunion) | Redone | built on the v1 stills | All five re-animated. In the audit pass, idle and happy came back with a wide tail swing that detached from the body, so they were regenerated with the tail-tip-only instruction (v3). |

The v1 set is archived in `fox-concept/superseded-v1/`, and the wide-tail loops in `fox-video/rejected-tail/`.

Audit of the v2 loops (12 frames each, plus close-ups of the blink and tail frames): faces stay round-eyed, mouths stay closed and ears stay upright in all five. The only half-lidded frames are the 2–3 frames inside the blink itself, which is how a blink looks.

## 2. Reference set (generate once, then always pass these in)

| File | Role | Made from |
|---|---|---|
| `fox-concept/fox-idle.jpg` | **Master reference (v2).** Reference #1 in every later prompt. | v1 idle for colour only, plus the gentle redesign prompt (Prompt A) |
| `fox-concept/ref-turnaround.jpg` | Front / ¾ / side, seated | idle (Prompt B) |
| `fox-concept/ref-expressions.jpg` | 6 expressions: neutral, happy, sleepy, curious, delighted, tender | idle (Prompt C) |
| `fox-concept/fox-curious.jpg`, `fox-sleepy.jpg`, `fox-scarf-happy.jpg`, `fox-reunion.jpg`, `fox-meadow.jpg` | Poses / scenes | idle |
| `fox-concept/fox-crown.jpg`, `fox-beanie.jpg` | Store items worn | idle + market-items |
| `fox-concept/market-items.jpg` | Store product sheet (6 items, no fox, unchanged) | text only |

**Seeds.** The built-in generator does not expose or accept seeds. Consistency comes from **reference images, not seeds**. If you move to a tool that has seeds (Midjourney `--seed` / `--cref`, Flux + IP-Adapter, Leonardo Character Reference), record the seed next to each file in this table.

### Prompt A: master idle (aspect 3:4, ref: the previous idle for colour)
Premium feature-film quality 3D character render of a gentle, cuddly young fox sitting upright and calm, facing the viewer almost straight on with the head very slightly tilted, full body visible, fluffy tail curled around the front paws. Same coloring as the reference image: deep plum-aubergine fur with silvery-lilac frosted guard hairs, thick cream-white chest ruff and cream tail tip, two small pale cream eyebrow dots, black nose, dark socks. REDESIGNED FACE for warmth: large soft ROUND warm amber-gold eyes, wide open and kind, each with two clear bright catchlights, eyes level and looking directly and softly at the viewer; ears upright and relaxed, angled slightly forward; short, soft, slightly rounded muzzle (not long or pointed); closed mouth with a gentle soft symmetrical smile; plump fluffy cheeks and a fluffy rounded silhouette overall. Strand-level realistic groomed fur with soft subsurface scattering, warm candle-gold rim light from behind right, cool moonlight fill from the left, a few very faint tiny gold starlight motes near the tail. Plain smooth deep royal purple (#2E1446) studio gradient background, no text. Mood: tender, trusting, cozy, innocent. NEVER: narrowed or half-lidded eyes, side-eye, smirk, asymmetrical grin, teeth, pointed sharp face, crouching, peeking.

### Prompt B: turnaround (16:9, ref: idle)
Character turnaround reference sheet of [LOCK]. Three views side by side at identical scale: front, three-quarter and side profile facing left, all SITTING upright in the same cozy seated pose with the tail curled around the paws. The profile keeps a short soft rounded muzzle (not long or pointed). Friendly open round eyes in every view, ears relaxed and slightly forward, closed-mouth soft smile. Even studio lighting with soft warm gold rim light … no text, no labels, no grid lines.

### Prompt C: expressions (4:3, ref: idle)
Facial expression reference sheet of [LOCK]. Six head-and-shoulders portraits in a 3 by 2 grid, identical scale and lighting, all closed mouths with a tiny soft symmetrical smile and NO teeth. In EVERY portrait both ears stay upright and slightly forward, never flattened. 1 calm neutral; 2 happy, eyes closed into soft upward crescents; 3 sleepy, eyes fully closed in peaceful curves (never half-lidded); 4 curious, head tilted, both eyes wide and round, ears forward; 5 delighted, extra-wide sparkling round eyes; 6 tender, big soft round eyes gazing gently up. NEVER: half-lidded eyes, side-eye, smirk, narrowed eyes, teeth, flattened ears.

### Pose prompts (ref: idle)
- **Curious / seal (4:3):** sitting upright and slightly leaning forward, head tilted gently, both ears upright and slightly forward, eyes wide, round and bright with catchlights, looking up in wonder at a single small glowing gold **FOUR-POINTED** sparkle star (long thin vertical and horizontal rays, not a five-pointed star) floating above its head, mouth closed with a soft smile.
- **Sleepy (4:3):** curled into a plump round ball on a small soft folded cream wool blanket, tail wrapped around and resting over its paws and nose, eyes gently closed in peaceful soft curves, ears relaxed and rounded, a faint contented smile; warm glow from the lower right like a lantern just out of frame.
- **Happy + scarf (3:4):** seated front-facing in the same pose as idle, wearing a hand-knitted chunky scarf in candle-gold and cream wool, eyes gently closed in soft upward happy crescents, a small closed-mouth sweet symmetrical smile, ears relaxed and slightly forward. NEVER smirk, teeth, one-sided grin.
- **Reunion (4:3):** [LOCK] meeting a second gentle fox, a realistic ember-red fox with russet-copper fur, cream chest and white tail tip, large soft round eyes, short rounded muzzle. They sit facing each other in profile, noses gently touching, both with eyes softly and fully closed in peaceful curves, soft closed-mouth smiles, ears relaxed and slightly forward, tails curling toward each other, a small cluster of faint gold four-point sparkles rising.
- **Onboarding meadow (9:16):** [LOCK], small in frame, sitting upright and cozy on a mossy rise in a moonlit meadow, seen from behind in ¾ view, ears upright and relaxed, looking up at a large soft full moon … ONE continuous seamless sky gradient with no horizontal bands, and the top third smooth empty sky for text. The fox sits low-centre in the open, never peeking from behind anything.

## 3. Store items (Moon Market)

**Product sheet prompt (4:3, no ref):** Product shot sheet of six cozy fox accessories arranged in a tidy 3 by 2 grid … chunky hand-knitted scarf in candle-gold and cream; small brass lantern with a glowing candle; crown of tiny dried wildflowers and lavender; folded cream wool blanket with a thin gold moon embroidery; small round velvet floor cushion in plum; tiny knitted beanie in heather lilac with a pompom … photoreal 3D product render, wool fibres, brushed brass, velvet, soft warm gold key light.

`market-items/item-*.jpg` are 600×600 crops with an edge feather into #2A163A. That colour is the tile well colour on the Market screens. They contain no fox, so they were unchanged in the gentle redo.

**Worn-item prompt template (3:4, refs: idle, market-items):**
> The exact same gentle fox as the reference image, seated front-facing in the identical pose, now wearing **{item description}** {placement}, large soft round amber eyes with catchlights looking kindly at the viewer, closed-mouth gentle symmetrical smile, short soft muzzle, fluffy rounded silhouette. … visible {material} texture … NEVER: smirk, narrowed eyes, side-eye, teeth.

Made so far: scarf, crown and beanie. Rule for new items: **always the same seated idle pose** so the try-on screen can crossfade between items without the fox jumping (220 ms crossfade).

## 4. Animation (image-to-video)

Tool used: Grok Bot GenerateVideo, image-to-video with **the same still as first and last frame**, which makes it loop. Runway Gen-4 (first/last keyframe), Kling 2.x (start/end frame) and Veo 3 (image-to-video) are drop-in equivalents.

Every prompt ends with: *"Locked-off static camera, no zoom. Lighting constant. Ends in exactly the same pose it starts."* and carries the gentle animation rules from the top of this file.

| Loop | Source still | Length | Prompt (shortened) | First↔last diff* |
|---|---|---|---|---|
| `idle-loop` | fox-idle | 6 s | slow breathing, **one slow full blink** mid-loop (eyes close completely, reopen wide), tiny ear twitch, ears stay upright; **tail stays curled, only the tip shifts**; mouth closed, head level | 3.3 |
| `sleepy-loop` | fox-sleepy | 6 s | eyes closed throughout, slow deep breaths, one relaxed ear flick, tail shifts slightly, gold motes drift up | 3.1 |
| `happy-scarf-loop` | fox-scarf-happy | 5 s | very gentle head sway, closed-eye crescents, closed sweet smile, scarf fringe moves, **tail only the tip** | 3.2 |
| `seal-reaction` | fox-curious | 4 s | gaze up at the 4-point star, it drifts down and settles as a glow in the chest fur, eyes follow, ears lift forward, one slow full blink, look up again with a soft smile | 3.3 |
| `reunion-loop` | fox-reunion | 6 s | eyes softly closed, breathe together, nuzzle a touch closer and back, tails curl, faint gold sparkles rise from the noses | 2.8 |

\*Mean per-channel pixel difference between the first and last frame on a 0–255 scale. Around 3 is compression noise. No loop shows a visible pop on the box.

Source clips: `fox-video/*.mp4` (H.264, 480×640 or 640×480, 24 fps, ~1 MB).

### Export spec for the app

| Format | Use | Settings | Size target | Measured |
|---|---|---|---|---|
| **HEVC MP4, no alpha (primary)** | Hero card, seal, reveal, try-on. The fox sits on its baked royal-purple backdrop, and the card is styled to that colour. | libx265 CRF 30, `-tag:v hvc1`, faststart, no audio, 24 fps | ≤ 300 KB per loop at 480p; ≤ 700 KB at 720p | 90–165 KB (`fox-video/export/*.hevc.mp4`) |
| **HEVC with alpha** (a transparent fox, e.g. widgets or dressing over scenes) | Needs a matte pass first (see limits) | `hevc_videotoolbox -alpha_quality 0.75` on a Mac, or Compressor; MOV, `hvc1` | ≤ 900 KB | not made yet |
| **Animated WebP (fallback / Android / tiny slots)** | Avatars, market thumbnails, list rows | 360 px, 20 fps, q 55, loop 0 | ≤ 400 KB | 0.3–1.0 MB. **Over target** for the larger loops: drop to 240 px / 15 fps for small slots. |

Playback in React Native (Expo SDK 54): `expo-video`, `useVideoPlayer(src, p => { p.loop = true; p.muted = true; p.play(); })` + `<VideoView contentFit="cover" nativeControls={false} />`.
- Show the matching still (`fox-*.jpg`) as the poster until the first frame renders.
- Pause when off-screen.
- Under Reduce Motion, show the still only.
- Keep at most 2 players mounted at a time.

## 5. Honest limits

- **Consistency drift.** The plum/cream/eyebrow-dot identity held across the v2 set, and the face now matches well between stills. Proportions still drift a little: in the turnaround the profile muzzle is slightly longer than in the idle, and body size varies by a few percent between stills. Fix: always pass idle as reference #1, keep the seated idle pose for items, and discard any output where the eyebrow dots move or vanish, or the eyes narrow.
- **Alpha.** Generators can't output transparency. Every asset has a baked #1C0A30–#2E1446 backdrop. The UI is designed around that backdrop, so this is fine for v1. A transparent fox needs per-frame matting (rembg/BiRefNet, Runway's "Remove background", or After Effects Roto Brush). Fur edges are the hardest case, so expect a lilac fringe that needs a spill pass.
- **Loop seams.** First/last-frame pinning gets you close, but it isn't a guarantee. Mitigations: a 0.3 s crossfade of the tail into the head (`ffmpeg xfade`), ping-pong playback for breathing-only loops, and rejecting clips where the head ends off-axis. The video model also likes to swing the tail wildly, so say "tail tip only" in every prompt.
- **Blink frames.** Mid-blink frames are half-closed for 2–3 frames. That's natural, but if a still of that frame is ever used as a poster, it will look sleepy-sly. Always poster with the idle still.
- **Video resolution.** Clips are 480p: fine for card-sized slots at 3× density, soft full-bleed. Re-run at 720p/1080p for full-screen moments (1080p image-to-video has no last frame, so loop it via crossfade).
- **The star in the seal still** is a 4-point star with fine diagonal sub-rays, so it reads as an eight-ray twinkle at zoom. The UI draws its own clean 4-point star for the coin and stars, and the still's star is only seen at card size.
- **Licensing.** Before shipping, check the commercial-use terms of whichever generator makes the final set.
