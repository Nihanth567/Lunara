# Lunara

One small question a night, for two people. The answer is one line, an optional photo, and an optional voice note. It stays sealed until both have answered, then opens on Tonight.

## Tabs

Tonight, Memories, Us. The nightly question, photos, holds, and every memory are free. Lunara Plus is unlimited promises, a bonus question any night, and longer voice notes. One plan covers both partners.

## Design

Tokens live in `constants/theme.ts` (light and dark) and type in `constants/type.ts` (Fraunces for kept words, the system font for everything else). Components do not use hex literals. One primary button per screen. Every pressable uses the press scale in `lib/motion.ts` and a haptic from `lib/haptics.ts`. Reduce Motion cross-fades instead of moving, and the cove draws a still frame.

The cove is a Skia stand-in (`components/cove/CoveScene.tsx`) with the same inputs the later illustration will use. Do not add character art.

## Rules

- Copy is sentence case. No em dashes, no exclamation marks, and none of the banned words in `.github/pull_request_template.md`. `npm run lint:copy` checks `app/` and `components/`.
- Prompts come from `lib/questions.ts`. Nothing in Phase 1 calls OpenAI.
- Stones are derived from nights you both answered (`lib/stones.ts`). There is no currency.
- The day boundary stays local midnight (`lib/streak.ts` `todayKey()`).
- Demo mode stays, because App Review uses it.
- Old nights with grateful, cute, and grow still render when `prompt_key` is empty.

## Checks

`npm run typecheck`, `npm test`, and `npm run lint:copy`. Deno errors under `supabase/functions` are expected.
