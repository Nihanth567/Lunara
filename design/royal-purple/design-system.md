# Lunara · Royal Purple

This is the lead direction as of Dec 9, 2026. It replaces Buoy, which is kept under "Explored". It keeps Buoy's structure:
- the hero card on Tonight
- the floating tab bar
- a single accent for "live tonight"
- the honest paywall
- the motion table

It brings back what Lunara originally had: the purple, the sparkles and the fox. All fox imagery is **AI concept art** (see `fox-pipeline.md`).

## What the original app had (from repo history, read-only)

| Era | Commit | Base | Accent | Notes |
|---|---|---|---|---|
| Cosmic | 3cfac76 / acc1fd1 `constants/colors.ts` | indigo #0F0C29 → #1A1635 → #24243E, cards #1E1B3A | soft coral #FF9A8B, glow #FECFEF, lavender #C3B1E1 | Dark only, frosted glass, 50-star starfield |
| Candlelight | 5af1f72 | plum ramp around 290°: #150F19 / #1C1421 / #251B2B / #312338 / #42304A | rose action, lilac brand | "dark, warm, romantic" |
| Night nursery | ebc47dc → 59b56a7 | ink #0E0B14 / #1A1524 / #221C30 | apricot #FFB86B (the fox's light), heart #FF7A9A, moon violet #A78BFA | Fox-first |

- **Sparkles.** `components/StarField.tsx` started as 50 twinkling stars, up to 2.6 px at 0.6 opacity. It was later cut to 14 sub-pixel stars at 0.04–0.14 opacity, twinkling over 3.5–7 s, with a comment calling the starfield "the other half of the cosmic-app signature". Sparkles also appeared in:
  - MilestoneBanner, HoldToHug, ThinkingOrb and MoonPhaseIndicator
  - NightFoxArt, LanternLoft and TogetherPointsChip
- **Fox.** `assets/companion/fox/` has seven 768×768 AI-generated states:
  - nesting, waiting, ready, glowing, streaklit, resting, sleeping
  - The source column credits **Runway** (ref `waiting`).
  - The fox is a stylized, painted **purple-coated fox** with a cream chest, two cream eyebrow dots, glowing amber eyes and gold sparkles in the fur.
  - There is also a geometric vector fallback (`NightFoxArt.tsx`) and a pixel-sprite set (`lib/pixelSprites.ts`) for the Lantern Loft.

## Palette

The signature colour is **Lunara Royal #4A1C6C** (hue 274°). It's a red-leaning royal purple, not a blue-violet, and it's never used as a neon gradient.

| Token | Light | Dark | Contrast |
|---|---|---|---|
| bg | #F7F1F4 moon-milk | #130A1D night plum | n/a |
| surface | #FFFBFD | #1E1130 | n/a |
| sunken / raised | #EEE4EC | #180D26 / #291840 | n/a |
| ink | #21102E | #F7EEF2 | 16.0 / 17.0 |
| ink2 | #55426A | #CDBAD6 | 7.9 / 10.6 |
| ink3 | #6E5C7C | #A08BAE | 5.4 / 6.2 (≥4.9 on sunken/raised) |
| primary button | #4A1C6C (gradient #5A2585→#3E1660), label #FBF4F1 | #FBF4F1, label #3A1557 | 11.5 / 13.0 |
| accent: candle gold | #E9B65A (fills only), text #875A12 | #F2C46D | text 5.4 / 11.8 |
| hero card (both modes) | #2A1043 → #4A1C6C | same | cream ink 8.9–14.5, gold 6.2 |

**Gold rule.** Gold means *something is lit tonight*. It's used for:
- the live star next to "Maya sealed hers"
- sparkles
- the selected sky ring
- the seal coin
- the stone count you just earned

It's never used for a primary button, a warning or a price you owe.

The weather skies run on the purple ramp (Clear is gold breaking through royal). The partner avatars are lilac (#E9DDF1/#4A1C6C) for Maya's plum fox and peach (#F4D9C6/#7A3A1E) for Sam's ember fox.

## Type (both OFL, in `fonts/`)

- **Alegreya** (Huerta Tipográfica) is the display face, used at weights 500–600. It's a calligraphic book serif with warm, slightly irregular strokes. It's literary rather than tech, and it isn't Newsreader, Fraunces, Playfair or Instrument.
- **Alegreya Sans** is the UI face, used at weights 400, 500, 700 and 800. It's a humanist sans from the same superfamily, so the pairing is coherent without looking like a template.
- **Numerals.** Alegreya defaults to old-style figures. Set `lining-nums tabular-nums` on times, counts and prices. No mono font is needed.
- **Scale.**
  - H1 38/42 600
  - H2 30/34 600
  - Question 31/35 500
  - Answer 19/27 (serif, so answers read like handwriting-adjacent letters)
  - Body 18/25
  - Sub 16/22
  - Eyebrow 13 caps +0.09em
  - Foot 14/19

Candidates that were rendered and rejected: Brygada 1918, Petrona, Young Serif, Gloock, Gelasio, Source Serif 4, Ibarra Real Nova and Rufina (all in `fonts/candidates/`).

## Starlight motif

- Use a 4-point star (path in `tokens.ts`). It's the same glyph as the sparkles in the original fox's eyes.
- Gold only, 5–11 pt, 0.35–0.7 opacity, at most 6 per screen.
- Place them only on royal or dark surfaces, never over body text.
- One star per screen can be *live*: it gets a radial halo and breathes over 4.8 s.
- Twinkle timing is borrowed from the original StarField (3.5–7 s, min 15%, delay up to 6 s).
- Under Reduce Motion, everything is static.

## Components

- **Hero card**
  - radius 34, squircle corners
  - fox image well at the top (300 pt), fading into #2A1043, then a gradient down to #4A1C6C
  - inner 1 px highlight, plus two shadows (tight and 26/50 royal bloom)
  - cream pill button
- **Buttons:** 56 pt pills. Primary is royal on light and cream on dark. Secondary is a 1.5 px outline, the same size and the same weight. "Not now" is never smaller.
- **Floating tab bar:** 66 pt, inset 20, blur 24, with an active pill. Tabs are Tonight, Us, Market and Fox.
- **Market tile:** an 8 pt padded card with an 18 pt squircle image well in #2A163A (the jewel-box look), the name, the category, and the price with a moonstone glyph.
- **Moonstone glyph:** a pearl-lilac radial gradient. Stones are a visual currency only.

## Screens (`screens/`, 1290×2796, headless Chrome with real fonts)

| Screen | File | Notes |
|---|---|---|
| Tonight · light / dark | tonight-light, tonight-dark | The hero holds the idle fox loop, the live gold star sits on the partner status, plus the weather row |
| Seal | seal | Curious fox; the star sinks into its chest (`seal-reaction` loop); gold coin; "+3 stones"; "whenever that is" (no pressure) |
| Reveal | reveal | Reunion loop of both foxes, the two answers in serif, Hold / Reply |
| Paywall | paywall | Sleepy fox, 3-node timeline (Today / Day 5 reminder / Day 7 $29.99/yr), equal-weight "Not now", "Nothing due today" |
| Onboarding | onboarding | Moonlit meadow, "A little fox keeps your nights.", invite-code path |
| Moon Market | market | Featured royal card (scarf fox), grid of cozy and wear items, "Stones only. Nothing here is sold for money." |
| Item detail | market-detail | Wildflower crown, Try on + Get for 90 |
| Try-on | market-tryon | The fox wearing the crown, item rail, "Preview only. Nothing is spent until you keep it." |

`preview-strip.png` shows Tonight (light), Reveal, Market and Try-on.

## Gentle fox (hard rule, approved Dec 9, 2026)

The fox must **never** give a sly or sneaky impression. Full rules, audit and prompt text are in `fox-pipeline.md`.

- **Do:** soft round eyes with visible catchlights; slow full blinks; relaxed or slightly forward ears; a closed-mouth soft smile; curled or seated cozy postures; a fluffy rounded silhouette; a slightly shorter, softer muzzle.
- **Never:** narrowed or half-lidded eyes or side-eye; smirks; showing teeth; a low stalking crouch; a pointed sharp face; peeking from behind things; flattened ears.
- **Animation:** blinks fully close and reopen wide. Mouth stays closed. Tail moves at the tip only. Sleepy means curled with the eyes closed.
- **Review test for every fox image or loop:** cover the screen except the face. If it could read as scheming, smug or lurking, regenerate it.

## Fox character spec

- **Identity:** plum-aubergine silver-fox coat, silvery-lilac guard hairs, cream ruff and tail tip, two cream eyebrow dots, large round catchlit amber eyes, short soft muzzle, dark socks. The partner fox is an ember-red fox.
- **Poses:**
  - idle: seated, near-frontal, kind round eyes
  - happy: closed-eye crescents and a smile
  - sleepy: curled on a blanket, tail over the nose
  - curious: seated, leaning forward, head tilt, looking up at a 4-point star
  - reunion: nose to nose
  - (also neutral, delighted and tender, in `ref-expressions.jpg`)
- **Animation list:**

| Loop / moment | Length | Behaviour | When |
|---|---|---|---|
| Idle | 6 s loop | chest breath (~2 breaths), 1 slow full blink at ~3 s, ear twitch, tail-tip only | Tonight hero, Fox tab |
| Happy | 5 s loop | gentle head sway, crescent eyes, tail tip | after you answer, item kept |
| Sleepy | 6 s loop | eyes closed throughout, slow breath, ear flick, motes drift | late night, paywall, "Not tonight" |
| Seal reaction | 4 s one-shot, then back to idle | 4-point star sinks into the chest glow, eyes follow, ears lift forward, one slow blink | on Seal |
| Reunion | 6 s loop, 1.4 s UI reveal on top | nose-touch with eyes softly closed, nuzzle, sparkles rise | Reveal |
| Wearing items | same idle loop per item | items are generated on the idle pose so a try-on swap is a 220 ms crossfade | Market try-on |

- **Production path:** an AI pipeline (`fox-pipeline.md`). Generate stills from the gentle-fox master reference, loop them with image-to-video, export HEVC (≤300 KB per loop, measured 90–165 KB), and play them via expo-video. Optional later upgrade, in one line: a freelance 3D artist rebuilds the fox as a rig once the product proves out.

## Motion (Reanimated 4 `withSpring({duration, dampingRatio})`)

| Moment | Value | Reference |
|---|---|---|
| Button press | scale 0.97, 180 ms, ratio 1 | iOS default press, Apple "smooth" spring |
| Release | 320 ms, ratio 0.8 | Apple "snappy" |
| Seal light-up | coin scales 0.6→1 over 400 ms ease-out, halo fades in; fox `seal-reaction` plays | Buoy LED light-up |
| Live star | breathes 4.8 s, opacity .55↔1, halo 0.9↔1.15 | original StarField cadence |
| Sparkle twinkle | 3.5–7 s, min 15%, delay ≤6 s | original StarField |
| Reveal | answers stagger 60 ms, total ≤1.4 s, over the reunion loop | Co–Star-style card stagger (Mobbin study) |
| Paywall nodes | 120 ms apart | Mobbin trial-timeline pattern |
| Stone pop | 300 ms, ratio 0.6 | Apple "bouncy" |
| Tab | 150 ms crossfade, 380 ms pill slide | n/a |
| Try-on swap | 220 ms crossfade, same pose | n/a |
| Reduce Motion | fox shows its still, sparkles static, springs become 150 ms fades | n/a |

## Ethics

- No streaks, countdowns or "your fox is sad". A sleepy fox is *resting*, never punished.
- Copy says "whenever that is".
- The paywall has an equal-weight "Not now".
- Market items are stones-only, and there's no limited-time pressure ("New this week" is the most it says).

## Mobbin

Mobbin is used for flow and layout only: the hero + floating tab bar, the 3-node trial timeline, the try-on preview-before-purchase pattern, and the 2-column shop grid with a featured card. These come from the existing `mobbin-study.md`.

Two new searches this round (a pet shop grid and avatar try-on) **failed with a tool "Aborted" error**, so the Market layout uses general iOS store conventions rather than a fresh Mobbin pull. No colours or assets were taken from Mobbin.
