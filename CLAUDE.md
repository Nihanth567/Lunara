# Lunara

One small question a night, for two people. The answer is one line, an optional photo, and an optional voice note. It stays sealed until both have answered, then opens on Tonight.

## Tabs

Tonight, Memories, Us. The nightly question, photos, holds, and every memory are free. Lunara Plus is unlimited promises, a bonus question any night, and longer voice notes. One plan covers both partners.

## Design

Tokens live in `constants/theme.ts`, taken from `design/royal-purple/tokens.ts` (light and dark). Type is Alegreya and Alegreya Sans in `constants/type.ts`. Royal `#4A1C6C` is the signature. Candle gold `#F2C46D` is the only accent and only means lit tonight. Errors are words plus an icon, never gold. One primary button per screen. Every pressable uses the press scale in `lib/motion.ts` and a haptic from `lib/haptics.ts`. Reduce Motion shows a still fox and static sparkles.

The mascot is the realistic plum fox in `assets/companion/fox-v2/`. The partner's fox is ember red and appears in the reunion still. Play the HEVC loops with `components/fox/FoxClip.tsx`: looped, muted, the resting still as the poster, paused off screen, still only under Reduce Motion. The fox must never look sly. Never use a mid-blink frame as a poster. Do not generate new fox art.

## Rules

- Copy is sentence case. No em dashes, no exclamation marks, and none of the banned words in `.github/pull_request_template.md`. `npm run lint:copy` checks `app/` and `components/`.
- Prompts come from `lib/questions.ts`. Nothing in Phase 1 calls OpenAI.
- Memory stones are derived from nights you both answered (`lib/stones.ts`). Market stones are earned only, never sold for real money: one when both answer, two on a full moon. Nothing in the Moon Market is sold for money.
- Streak dates stay local midnight (`lib/streak.ts` `todayKey()`). The question night rolls at 05:00 local (`lib/questionNight.ts`).
- Demo mode stays, because App Review uses it.
- Old nights with grateful, cute, and grow still render when `prompt_key` is empty.

## Checks

`npm run typecheck`, `npm test`, and `npm run lint:copy`. Deno errors under `supabase/functions` are expected.
