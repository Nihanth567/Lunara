# Lunara redesign spec: "Hold paws"

Prepared 2026-12-07 (America/Los_Angeles) by the product lead for Lunara. Research and design only; no code changed, nothing posted, nothing bought.

Repo baseline: github.com/Nihanth567/Lunara, branch `cursor/lantern-loft-00c9` at `59b56a7` ("Credit embers, sync the market, and add promises"), stacked on PR #3. Read from a local checkout at `/workspace/lunara-research/repo`.

Builds on, and does not repeat: `finch-starterstory.md`, `lovelee-teardown.md`, `lunara-game-design.md`, `pricing.md`, `video-design-secrets.md`, `features-add-remove.md`. Where this spec overrules one of them, it says so.

**Labels.** **[S]** read on the source page this session. **[T]** search snippet or third-party aggregator. **[SR]** self-reported by the company. **[I]** my reading of a screenshot. **[R]** my recommendation or estimate. Every target number in section 15 is [R] unless it names a benchmark.

---

## 0. The decision in one page

1. **Art direction: replace pixel art.** New direction is "Moonlit cove": a calm, typographic, Apple-grade UI with one hand-drawn illustrated world (vector, flat fills, one ink line, animated in Rive) and **two sea otters, one per partner, who hold paws when both of you have answered**. Pixel art goes. Reasons in section 2.
2. **One question a night, not three cards.** The ritual drops from three cards (Grateful, Cute, Grow; 2 to 4 minutes) to **one question, one line, under 60 seconds**, sealed until both answer, then a one-tap reply. The three old card types become days in a weekly rhythm.
3. **No currency.** Embers, Glow, the Moon Market, decor slots and fox stages are removed. The only collectible is a **stone for every night you both answered**, and each stone opens that night's words. Your memory archive is the collection.
4. **Three tabs:** Tonight, Memories, Us. The List tab, Market, Keepsakes Q&A, Know-me, Grow coaching, the generic tip pool and every streak widget are cut or folded in.
5. **Partner-first onboarding with a Day-0 offer**, using Superwall's best-performing onboarding paywall shape: promise, reminder, offer (three screens), yearly-led, then one discounted offer only if the App Store sheet is cancelled.
6. **Memories, photos, doodles, holds and the nightly question are free forever.** Lunara Plus sells extras: unlimited promises, extra question packs, cove sets and widget styles, recap keepsakes. Price unchanged: $29.99/yr per couple with a 7-day trial, $2.99/week, $19.99 first-year offer.
7. **Phase 1 ships to TestFlight with no commissioned art**: the otters are stood in for by two soft lights on moonlit water (a deliberate, abstract Skia scene, not fake character art). Rive otters arrive in Phase 2 once the illustrator delivers.

---

## 1. Positioning

**Promise (one line):** *One small question a night, and you never drift apart.*

**App Store subtitle (30 chars max):** `A nightly ritual for two` (24).

**For:** couples 20 to 35, together 6 months to 8 years, on iPhone, often long distance or on opposite schedules. They already text all day. They want something that is *only* the two of them, takes a minute, and leaves a record. They have tried Paired or a question app and found it "like therapy sessions not fun" (r/LDR, 2026 [S]) or "100 questions behind" (Paired review, Aug 2026 [S]).

**Why it wins (the wedge):**
- **Smaller than everyone else.** One question, one line. Paired's 1-star reviews are about falling behind and repetition; Lunara has no backlog because a missed night simply isn't there.
- **The picture explains itself.** Two otters holding paws so they don't drift apart is a single frame that sells the app on a lock screen, a widget and a 7-second TikTok. Sea otters really do sometimes link paws while sleeping [S: Seattle Aquarium], so the metaphor is true, not invented.
- **Your memories are never held hostage.** Lovelee's sharpest review is "I don't like the idea of having to pay for our memories" (`lovelee-teardown.md`), and Between deleted years of free users' photos in 2025 [S: r/LongDistance; mt.co.kr]. Lunara keeps every night free, exportable, and says so on the paywall.
- **One price for two, and cheap.** $29.99 a year covers both phones, below Paired ($39.99 to $74.99/yr [S: apppricer]) and Flamme ($44.49 [S: apppricer]).

What Lunara is not: not therapy, not a chat app, not a game you have to tend. The otters can't get hungry, sad or die.

---

## 2. Art direction: the decision and why

### 2.1 Options weighed

| Option | Premium feel | AI-slop risk | Emotional range | Motion (Rive) | Cost to commission [R] | Verdict |
|---|---|---|---|---|---|---|
| **Keep pixel art** (32×32 fox, Press Start 2P) | Reads retro and "game", not "relationship". The owner now asks to "change up the design completely" | Low | **Low**: a 32 px face can't carry a soft look, a blink and a sigh at the same time | Poor: Rive is vector; pixel art means sprite sheets, which lose the state-machine blending that makes characters feel alive | Low | Drop |
| **Evolve pixel art** (hi-bit, 64×64) | Better, still gamey | Low | Medium | Same sprite-sheet limits | Medium | Drop |
| **Glossy 3D / gradient mascot** | "Premium" in a generic way | **High**: this is the look AI image tools default to, and the current `assets/companion/fox/*` PNGs already have it (`features-add-remove.md` B6) | High | Good | High | Reject |
| **Hand-drawn vector, flat fills, one ink line, Rive** ("Moonlit cove") | Calm, editorial, like Headspace or Finch but quieter | Low if one human hand owns it | High: Rive state machines blend idle, blink, reach, hold | Native fit | Medium (budget in 2.4) | **Choose** |
| **No character, typographic only** | Very premium (Apple Journal) | None | Low; nothing to share or love | n/a | None | Use as Phase 1 stand-in only |

### 2.2 Recommendation

**Replace pixel art with "Moonlit cove".** Calm system UI carries the words; one small illustrated world carries the feeling. Three reasons:

1. **The feeling of this product is tenderness, and pixel art's strongest note is nostalgia.** The reveal moment (two otters reaching for each other) needs a soft arm, a turned head, an eye that closes slowly. That is vector-and-rig territory.
2. **Rive is the right engine for a character that reacts.** One rig, one state machine (idle, float, swim in, reach, hold, sleep, celebrate), two skins. Pixel art forces hand-drawn frames for every state and every pairing.
3. **Premium couples apps that people praise are smooth and quiet.** Lovelee's reviews love "cute and cozy"; How We Feel and Gentler Streak win design awards with soft, flat, generous layouts [I: App Store screenshots in `redesign-refs/`]. Lovelee's 3.0 game layer was called "too much going on but also not enough" (`lovelee-teardown.md`). We take the calm, not the clutter.

**Why otters, not the fox.** The fox had no meaning beyond being cute; the night walk and postcard were invented lore that needed explaining. Otters holding paws *is* the product, in one image, with a true fact behind it. Each partner is an otter, so there is no pet to neglect, nothing to feed, and no guilt mechanic is even possible. Cost of switching is low today: the fox exists only as placeholder pixels and unused AI PNGs.

If the owner strongly prefers to keep the fox: the system in this spec still works (two foxes curled tail-to-tail), but the self-explaining hook is lost. My recommendation stays otters.

### 2.3 What this means for commissioning real art

- **One illustrator owns the style.** One Rive animator (can be the same person) owns the rig. No AI-generated art in anything that ships; AI is fine for private mood boards. Contract: work-for-hire or exclusive licence, source files (`.ai`/`.fig` and `.riv`), a clause that deliverables are made without generative tools. (Process and price ranges carried over from `lunara-game-design.md` §10, which cites public Rive pricing [T].)
- **Paid style test** (3 artists, about $100 to $200 each [R]): an otter in 3 poses (float, reach, sleep holding paws), one cove background at night, one stone.
- **Model sheet:** otter turnaround, 6 expressions, 4 fur tones, 5 accessories (scarf, flower, beanie, round glasses, none), 12 stones, the cove at 4 times of day.
- **Rive deliverable:** `otters.riv`, one artboard per scene size (widget, cove, reveal), one state machine named `Cove` with the inputs in §11.3. Each `.riv` under 300 KB.
- **Budget [R]:** style test $300 to $600; model sheet $600 to $1,200; Rive rig with 8 states $1,200 to $3,000 (public Rive mascot pricing starts about $1,200 for 6 states [T: `lunara-game-design.md` §10.2]). Total roughly **$2,000 to $5,000**. That is the single highest-leverage spend in the company right now, because every widget, share card and TikTok uses it.
- **Sound:** one composer, about 12 sounds (§10.8). No AI music.

---

## 3. Research digest

### 3.1 What couples actually want (jobs to be done)

| # | Insight | Evidence | What Lunara does |
|---|---|---|---|
| C1 | **Small, frequent, answered bids matter more than big talks.** Couples still married six years later turned toward each other's bids 86% of the time; those who divorced, 33%. A bid can be as small as "look, a bird". | Gottman Institute, "Turn Towards Instead of Away" [S] https://www.gottman.com/blog/turn-toward-instead-of-away/ ; Gottman, *The New Marriage Clinic* excerpt [S] | The ritual is a bid (one line) and the reply is a turn-toward (one tap: "Tell me more"). A long-press "hold" is the smallest possible bid. |
| C2 | **How you react to good news predicts satisfaction.** Active-constructive responses to a partner's good news go with higher satisfaction, intimacy and trust. | Gable, Reis, Impett & Asher, JPSP 2004 [T] https://pubmed.ncbi.nlm.nih.gov/15301629/ | Monday is "Good news". The reply chips include "Tell me more". |
| C3 | **Gratitude binds when it is specific and the partner feels seen.** | Algoe, Fredrickson & Gable 2013 [T] https://doi.org/10.1037/a0032701 ; Algoe 2012 "Find, remind, and bind" [T] | Tuesday is "Thank you", with specific prompts ("What did I do recently that you never thanked me for?"). |
| C4 | **New things done together lift relationship quality.** | Aron et al. 2000, JPSP [T] https://pubmed.ncbi.nlm.nih.gov/10707334/ ; Tomlinson et al. 2019 [T] | Friday is "Plans", and any answer can become a Promise in one tap. |
| C5 | **The biggest complaint is "everything is paywalled".** 28% of 1 to 3 star couples-app reviews in one 2026 analysis; "Paired gives you one question, then locks literally everything else". | Unstar, 2026-06-27 [S] https://unstar.app/blog/paired-lasting-love-nudge-evergreen-cupla-couples-apps-ranked-2026 ; Pookie reviews: "that writing on the phone feature? Pay." [S: Airbridge] | The nightly question, memories, photos, doodles and holds are free. Plus sells extras only. |
| C6 | **Content repeats and turns into homework.** "Next thing I know I'm 100 questions behind"; "the same questions repeated over and over"; Paired removed shuffle and reviewers want it back. | Paired reviews via apppricer, Aug to Sep 2026 [S] https://apppricer.com/app/1469609343 ; Unstar: repetition 22% of low reviews [S] | One question a night, no backlog, a free "Swap question" each night, 70 prompts at launch across 7 kinds. |
| C7 | **The widget is what people actually love; low effort wins.** "I would... randomly see that the picture had changed cause my bf sent a new one" (r/LongDistance); "the 'best' one is whatever you'll both actually open daily". | r/LongDistance 2023 [S]; r/LDR 2026 [S] https://www.reddit.com/r/LDR/comments/1u6g1r7/best_app_for_ldr/ ; Locket 4.76★ on 600K ratings [S: iTunes API] | Home and lock-screen widgets show partner's photo and tonight's status. |
| C8 | **Nagging pets drive uninstalls.** Pengu: "over 50 notifications throughout the day from your pengu needing to be loved or fed is what made me uninstall"; "do you miss me?" pushes. | Pengu negative reviews [S] https://appsupports.co/6462927800/friends-pengu-bao-mellow/negative-reviews | No needs meters. At most one reminder a day; none once you've answered. |
| C9 | **Trust and memory safety.** Between's 2025 deletion of free users' photos older than 3 months: "Do not trust this app with your important memories." | r/LongDistance [S] https://www.reddit.com/r/LongDistance/comments/1nqfmam/ ; Money Today (Korean press) [T] | Export everything (photos, words, voice) in one tap; memories never expire; say it plainly. |
| C10 | **Dark-only themes put some partners off.** "gf hated dark theme" about Candle. | r/LDR 2026 [S] | Light and dark, following the system. The cove changes with local time. |
| C11 | **Long distance needs a countdown and a sense of the other's day.** Countdown widgets are a staple of LDR apps (Couple Joy, I Choose You, Between). | ichooseyou.app comparison, Dec 2026 [S]; Couple Joy site [T] | "Next time together" countdown, free, on a widget. Wednesday "Snapshot" asks for a photo of where you are. |
| C12 | **"Everything feels like it's ai"** is now a 1-star reason. | Flamme review, Mar 2026 [S] https://apppricer.com/app/1583601044 | Human-written prompts and copy; no AI-generated art; AI features off in Phase 1. |

### 3.2 Starter Story and indie couples-app lessons

| # | Lesson | Evidence | Applied |
|---|---|---|---|
| S1 | **The partner is the re-engagement channel, and the daily question is the retention feature**, not the AI coach. Flamme day-30 went from 4.2% to 50%+ after partner-triggered nudges [SR]. | Starter Story / Price Power, in `finch-starterstory.md` §1 | Every push in Lunara is partner-triggered except one optional reminder. |
| S2 | **A cute couples pet is not a business on its own.** FurTwo (couples virtual pet that "only grows when both partners show up") is at about $350/month [T]; Obimy has 5M+ downloads and tiny revenue [T]. | Starter Story profile https://www.starterstory.com/businesses/furtwo [S, AI-compiled]; `finch-starterstory.md` | The otters are the frame, not the product. The product is the nightly exchange and the archive. |
| S3 | **Don't paywall the feature people came for.** Pookie ($12K/month est., invite-led, almost no ads) gets 1-star reviews because the doodle-on-screen feature seen on Instagram is paid. | Airbridge, Oct 2026 [T] https://www.airbridge.io/en/app-revenue/pookie | Doodles and photos to the widget are free. |
| S4 | **Show the product on screen, fast.** Flamme: aha-moment videos converted 0.5 to 1% vs 0.05 to 0.1% for memes; Lovelee grew on phone-to-phone message videos; Locked requires the app on screen in 15 s. | `finch-starterstory.md` §4, `lovelee-teardown.md` §1 | The reveal (two otters taking paws) is designed to be filmed: the paws meet about 1 s after the tap, centred, readable at TikTok size. |
| S5 | **Annual about $35 to $50 with a short trial, a weekly anchor, and an abandon downsell** (Locked: $40 to $20). Per-couple pricing in couples apps. | `finch-starterstory.md` §4, `pricing.md` | Keep $29.99/yr + $2.99/wk + $19.99 first-year offer, trigger moved to checkout abandon. |
| S6 | **A game layer can blur a partner app.** Lovelee's v3 boat: revenue fell from $8,976 (Dec 2025) to $2,017 (Oct 2026) per its Superwall feed [T], with reviews saying it no longer feels like a partner app. | `lovelee-teardown.md` | Tonight opens on the question and your partner, not a room of hotspots. |

### 3.3 Superwall lessons (paywall and monetization)

| # | Lesson | Evidence | Applied |
|---|---|---|---|
| W1 | **Three-screen onboarding paywall: promise, reminder, offer.** Most common 3-screen sequence; median conversion 17.8% vs 13.4% for all 3 to 5 screen onboarding paywalls. No buy button on screen 1 (8.8% vs 13.6%). Five or more screens is no better than one. | Michal Parizek (Superwall), "Anatomy of the best-performing onboarding paywalls", 2026-10-27, 3,313 paywalls [S] https://thepaywallindex.substack.com/p/the-anatomy-of-the-best-performing | §8.1 screens P1 to P3. |
| W2 | **The reminder screen is the strongest single signal**: 14.8% vs 8.7% conversion, $1.53 vs $0.96 per view. Button says "Continue", not "Turn on reminders". Promising and sending a trial reminder adds 4% trial starts with no drop in trial-to-paid. | Same [S]; Superwall, "State of App Monetization 2026", 2026-11-16, 9,770 apps [S] https://superwall.com/blog/state-of-app-monetization-2026 | P2 is the reminder screen; the reminder is a local notification 2 days before day 7. |
| W3 | **Lead with the yearly plan** (about 1.5x a yearly + monthly picker); the yearly carries the trial; spell out the trial on the button ("Start my free week"). Social proof lifts conversion 14.1% vs 11.9% (but only if real). | Parizek 2026 [S] | Yearly pre-selected and alone; weekly behind "Other plans". No social proof until real ratings exist. |
| W4 | **One tasteful offer when the App Store sheet is cancelled**, not on every close. Abandon offers reach about 1 in 5 onboarding viewers and convert 7.4%; discounted yearly is the best-supported rescue; decline offers on plain close convert only 2%. Apple allows a one-time offer, not nagging. | Parizek 2026 [S]; Superwall 2026 [S]; Superwall case study (18 apps, refund rate 3.3% vs 6.8%) [S] https://superwall.com/blog/17-revenue-boost-with-transaction-abandon-paywalls-a-case-study | `decline_offer` ($19.99 first year) moves to the transaction-abandon trigger, once per install. |
| W5 | **80 to 90% of new installs should see a paywall in the first session**; revenue rises linearly with that share. 93% of first purchases happen on install day (Adapty). | GTM Sauce quoting Superwall's Nick Godwin [S] https://gtmsauce.com/tactics/make-sure-80-90-percent-of-new-users-see-a-paywall-in-their-first-session ; `pricing.md` §3.2 | The paywall sits inside onboarding for both partners (invited partner sees it after their first reveal, if the couple isn't on Plus). |
| W6 | **Personalize paywall copy from an onboarding answer.** Apps personalize copy 3.5x more than anything else on the paywall. | Superwall 2026 [S] | P3 headline uses the "more of" answer. |
| W7 | **Match the trial to the aha.** 7-day trials are the norm from $100K/month; 7-day trial-to-paid 35% vs 29% for 3-day at $100K to $500K. | Superwall 2026 [S] | Keep 7 days: a couple needs several nights to feel the ritual. |
| W8 | **Cancel-screen words beat discounts**, and specific words beat vague ones. | Superwall 2026 (Apple retention messaging) [S] | Retention message: "Your nights, photos and stones stay yours either way. Plus keeps your promises and cove sets." True, specific, no threat. |
| W9 | **Test less, cleanly.** Only 40% of variants win; at small scale run one test at a time. | Superwall 2026 [S]; `features-add-remove.md` B10 | One paywall layout and one price in Phase 1. |

### 3.4 Visual and motion references (public App Store screenshots)

Mobbin search is behind a paid plan (`mobbin-study.md`), so references are App Store listing screenshots pulled through the iTunes lookup API on 2026-12-07 and saved in `/workspace/lunara-research/redesign-refs/` (`<app>-1..3.jpg|png`, contact sheets `sheet-a.jpg`, `sheet-b.jpg`). Ratings from the same API [S].

| App (rating) | What to take | What to leave |
|---|---|---|
| **How We Feel** (4.87★, 30.6K) | The partner's words set huge in a serif over a full-bleed photo ("I'm feeling grateful" over a picture) [I]. Lunara's reveal shows your partner's line the same way. A colour field you tap to pick a feeling, no forms. | The dense pattern charts. |
| **Locket** (4.76★, 600K) | Widget-first; the camera is the home screen; black chrome so the photo is the only colour [I]. Rollcall's weekly Live Activity [SR, `features-add-remove.md`]. | Friend lists, feeds. |
| **Finch** (4.95★, 784K) | A soft, flat, outlined character who reacts; pastel sky; speech bubbles as choices [I]. Hatch-and-name before questions. | Energy bars, adventures timers, shop clutter. |
| **Gentler Streak** (4.71★, 8.9K; Apple Design Award) | A kind mascot and language that treats rest as part of progress [I]. Lunara copies the stance: a missed night is just a quiet night. | Fitness charts. |
| **Opal** (4.72★, 92.7K) | Personalized outcome as the headline ("Get back 1h23m every day"), big numerals, one gem object as the hero [I]. P3 headline is personal. | The dark gradient sameness. |
| **(Not Boring) Weather** (4.75★, 19.5K; ADA) | Bold, tactile objects; sound and haptics as part of the brand; widgets that look designed, not generated [I]. | Heavy 3D. |
| **Duolingo** (4.72★, 5.67M) | Instant reaction to every tap; character emotion; one primary button per screen [I]. | Loss-aversion streak pushes. |
| **Headspace** (4.84★, 974K) | Warm flat illustration, rounded characters with dot eyes, generous colour fields [I]. | Library-style browsing. |
| **Paired** (4.72★, 212K) | The sealed-answer lock ("Unlock your partner's answer") works and is familiar [I]. | Purple everything; "Unlock" copy; the content treadmill. |

Motion patterns worth emulating, each mapped to Lunara in §11:
1. **Send button morphs into its result** (Raroque, `video-design-secrets.md`): "Seal" becomes a wax-seal stamp, then a check.
2. **Characters breathe** (Duolingo idle, Phantom peeking): otters bob on water at 0.25 Hz and blink every 3 to 6 s.
3. **The reward is a physical object, not confetti**: a stone rises from the water and drops into the Memories tab icon (like Things' "magic plus" and the App Store's "get" morph).
4. **A ticket that prints with haptics** (FocusFlight, Mobbin video): the trial timeline draws itself top to bottom with a light tick per row.
5. **Lock screen as stage** (Locket Rollcall): the Live Activity is two lights drifting toward each other.

---

## 4. Product principles (the rules every screen obeys)

1. **One second to understand.** Opening the app shows tonight's question and where your partner is. Nothing else competes.
2. **One thing to do.** Every screen has one primary action. Secondary actions are text.
3. **Under a minute.** The nightly answer is one line, one photo, or 15 seconds of voice.
4. **Your partner is the notification.** Lunara itself sends at most one reminder a day.
5. **Nothing is ever taken away.** No hunger, no decay, no broken streak, no expiring memories, no "you'll make Sam sad".
6. **Words over numbers.** One count is shown ("41 nights together"). No meters, no points.
7. **Free means the real product.** The nightly ritual, every memory, photos, doodles, holds and the countdown are free.
8. **Written by a person.** Sentence case, plain words, no exclamation marks in system copy, no "journey", "unlock", "elevate", "deepen your connection", no em dashes in UI copy.

---

## 5. Core loop

### 5.1 The one daily interaction (under 60 seconds)

**Tonight's question.** Each couple gets one question a day. You answer with one line (up to 280 characters), a photo with a caption, or a voice note up to 15 seconds. Your answer is **sealed** until your partner answers. When both have answered, the two answers open together, your otters take paws, a stone rises from the water, and you each send **one tap reply** ("Love this", "Ha", "Tell me more", "Same").

Timing budget [R]: open from widget or push (2 s) → read the question (3 s) → type a line (30 to 40 s) → Seal (1 s) → later, reveal (2 s) → read (5 to 10 s) → reply (1 s). Under 60 s per partner.

Why this is the loop: it is a bid and a turn-toward (C1), it is small enough to never become homework (C6), the seal makes it a reason to return when the partner answers (S1, Paired and Agapé both use the seal), and it leaves a record that becomes the archive (C9).

**Day boundary.** Keep the current `entries.date` key logic. A new question appears at 5:00 local time, so a 1 am answer still belongs to "last night" (check `lib/streak.ts` / `lib/dailyPrompts.ts` for the existing boundary before changing anything; if the boundary is midnight today, keep midnight in Phase 1 and log it as a follow-up).

**Swap.** One free swap per night, per couple: either partner can swap before anyone has answered. After the first answer, the question is locked for both.

### 5.2 Small moments in between (optional, never asked for)

- **Hold.** Long-press your partner's otter (Phase 1: their light) for 0.8 s. They get a soft push: "Nihanth is holding your paw." Capped at 3 a day per sender, silently.
- **Send a photo or note.** Locket-style, to their home-screen widget. Free, capped at 12 a day (existing `DROP_DAILY_CAP`). Doodle in Phase 2, also free.

### 5.3 Weekly loop

- **The weekly rhythm.** Each weekday has a kind of question (Monday Good news, Tuesday Thank you, Wednesday Snapshot, Thursday Play, Friday Plans, Saturday Remember, Sunday Check-in). The couple learns the week without a menu.
- **Your week (Sunday, from 6 pm local).** A three-card recap: nights this week as 7 moon dots, your couple type for the week, and one line you both agreed to keep (§8.6). Shareable as a picture. Free.
- **Promises.** Small things you'll do together this week. Friday answers can become a promise in one tap.

### 5.4 Seasonal loop

- **Full moon nights.** On each real full moon (computed, not hard-coded; with a ±1 day window), the question is special and the stone is a moonstone. If you miss it, there's another next month. Nothing is lost.
- **Anniversary.** The day you got together (from onboarding) gets its own question and a stone with the year on it.
- **Your year (December).** A five-card year recap from the stones: nights, the month you were closest, your most-used reply, the first and the latest stone. Plus can export a printable "year book" PDF.
- **Cove seasons (Phase 3).** The cove's background follows the season in the user's hemisphere (snow on the rocks in winter, fireflies in summer).

### 5.5 What is removed, merged or hidden

| Current feature (file) | Decision | Why |
|---|---|---|
| Three ritual cards Grateful / Cute / Grow (`components/RitualCard.tsx`, `entries.grateful/cute/grow`) | **Merged** into one question a night; the three kinds become Tuesday / Thursday / Sunday | 2 to 4 min is homework (C6). Old nights still render with three answers in Memories |
| Grow AI guidance, Grow check-back, growth follow-up, tip pool (`GrowGuidance.tsx`, `GrowCheckBackCard.tsx`, `GrowthFollowUpCard.tsx`, `GrowthTipCard.tsx`, `lib/growth.ts`, `lib/growGuidance.ts`, `hooks/useGrowth.ts`, `hooks/useGrowCheckBack.ts`, `SingleNudgeSlot.tsx`, `lib/nudge.ts`) | **Removed** from UI; edge function `grow-guidance` left deployed but unused | Generic, therapist-flavoured, and the AI consent gap (B8) disappears if nothing goes to OpenAI |
| Voice transcription via Whisper (`transcribe-voice`) | **Hidden** (voice notes still play as audio) | Same consent issue; audio is more intimate untranscribed |
| Embers, Glow, Moon Market, decor slots, fox stages, postcards, night walk (`lib/economy.ts`, `app/market.tsx`, `lib/foxStage.ts`, `lib/loft.ts`, `app/postcard.tsx`, `components/LanternLoft.tsx`, `lib/pixelSprites.ts`, `lib/pixelPalette.ts`, `components/PixelSprite.tsx`) | **Removed** from UI and code; DB tables (`loft_state`, `ember_grants`, `postcards`) left in place, unused | No currency (§7). Stones replace postcards as the morning reward |
| Shared streak counter, streak chip, spotlight, moon-phase indicator, milestone banner, rests card, "protect your streak" push (`lib/streak.ts` UI uses, `StreakSpotlight.tsx`, `MoonPhaseIndicator.tsx`, `MilestoneBanner.tsx`, `StreakFreezeCard.tsx`, `lib/streakFreeze.ts` UI, `TogetherPointsChip.tsx`) | **Removed** from UI. Keep `lib/streak.ts` for analytics only | One number: nights together. Weekly moon dots instead of a chain that can break |
| Shared List tab (`app/(app)/list.tsx`, `lib/list.ts`) | **Merged** into Promises ("tick it off together") | A generic to-do list doesn't belong in a ritual app; overlaps Promises |
| Keepsakes long-form Q&A (`app/keepsakes.tsx`) | **Hidden** (route kept, unlinked) | Third question surface; becomes a Plus question pack later |
| Know-me weekly round (`app/know-me.tsx`) | **Hidden** (route kept, unlinked) | Fourth question surface; can return as a Thursday "Play" variant |
| Date ideas section (`DateNightSection.tsx`) | **Removed** | Generic list; Friday "Plans" does the job with their own ideas |
| Reveal as a separate full-screen route (`app/reveal.tsx`) | **Rewritten** as an in-place reveal on Tonight | One place for the ritual |
| Moments tab (`history.tsx`, `moment/[date].tsx`) | **Rewritten** as Memories (stones) | Same data, made into the collection |
| Six orphaned onboarding screens, quiz lib, funnel hook (`quiz`, `belief`, `notifications`, `tutorial`, `who-pays`, `pro-preview`, `lib/onboardingQuiz.ts`, `hooks/useOnboardingFunnel.ts`) | **Deleted** (copy rescued where useful) | Dead code that misleads agents |
| `NightFoxArt.tsx`, `CoupleCompanion.tsx`, `assets/companion/fox/*`, `useCompanion.ts`, `lib/companion.ts` | **Deleted** after moving any shared types | AI-glossy fox, and the fox is gone |
| `GlassCard.tsx`, `StarField.tsx`, `ThinkingOrb.tsx`, `ConfettiBurst.tsx` | **Deleted** if unused after the rewrite | Glass, star particles and stock confetti are on the slop list |
| `TonightHero`, Loft card, three-card form on `app/(app)/index.tsx` (1,452 lines) | **Rewritten** (target under 400 lines, logic moved to hooks) | |
| Paywall `steps`/`simple` variants, `trial_arm`, `price_arm` arms | **Replaced** by one three-screen paywall; arms removed | Not enough traffic to read tests (W9) |
| Demo mode | **Kept** and updated to the new loop | App Review needs it |

---

## 6. The animal companion: two sea otters

### 6.1 Concept

Each partner is a sea otter. Your otter floats on the cove; theirs floats a little way off. When you answer, your otter turns toward theirs and waits, calm, looking at the moon. When they answer too, both otters paddle in, reach out, and **hold paws**. A stone rises between them. That's the whole story, every night, and it never needs a caption.

Fact check for copy: sea otters *sometimes* link paws while sleeping to avoid drifting apart, and they keep food and rocks in loose skin pouches under their forelegs [S: Seattle Aquarium https://www.seattleaquarium.org/animal/sea-otter/ ; Monterey Bay Aquarium https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/sea-otter]. Copy says "sometimes" and never claims they mate for life.

### 6.2 Personality (what the illustrator and animator are given)

- **Playful, unhurried, a little clumsy.** They float on their backs. They spin once when happy. They are never anxious.
- **Loyal without drama.** When alone, an otter looks at the moon, not at the camera. No sad eyes, no tears, no sighing at the user.
- **Collectors.** Otters keep stones. Each stone is a night.
- **Silent.** Otters never talk and never speak in the first person. The app speaks plainly in its own voice. (This also keeps Lunara clear of AI-companion disclosure rules such as California SB 243, since there is no chatting character.)

### 6.3 Making your otter (two taps, in onboarding)

- **Fur:** Chestnut `#8A5A3C`, Caramel `#B07F52`, Cocoa `#5C4536`, Sand `#C9A27E`.
- **One thing:** Scarf, Flower, Beanie, Round glasses, Nothing.
- Partner colour (the ring on your avatar and your text accents) is chosen separately (§10.2).

### 6.4 How it grows (nothing to tend)

Growth lives in the **cove**, not in the otters' bodies, and it is driven by cumulative nights you've both answered. It never goes backwards.

| Nights together | What appears in the cove | Copy on the day it appears |
|---|---|---|
| 1 | The first stone on the rock | "Your first night together. Here's your first stone." |
| 3 | A little kelp bed (otters wrap in it to sleep) | "Three nights. The kelp has started to grow." |
| 7 | A lantern on the rock | "A week of nights. Someone left a lantern." |
| 14 | Fireflies over the water at night | "Two weeks. The fireflies found you." |
| 30 | A moonstone shelf in Memories, and a small dock | "Thirty nights together." |
| 60 | A rowboat tied to the dock | "Sixty nights. You have a boat now." |
| 100 | A lighthouse far off, its light sweeps once at reveal | "One hundred nights together." |
| 365 | The two otters' first stone, engraved with the date, set in the rock | "A year of nights." |

Rules: thresholds are counts of nights, not consecutive days (no chain to break). Nothing is purchasable and nothing is premium-only in this table. Lunara Plus adds *alternative* cove sets (§7.4), never the growth itself.

### 6.5 Emotional moments (authored, not effects)

| Moment | What happens | Feeling |
|---|---|---|
| First open (welcome) | Two otters drift on dark water, a few metres apart. As the welcome copy appears, one reaches out and the other notices. Loop stops before they touch. | Curiosity, a little ache |
| Partner joins | Their otter swims in from the edge of the screen and does one spin. | "They're here" |
| You seal | Your otter turns to face theirs and settles. | Calm waiting, not suspense |
| Partner answered first | Their otter is already facing yours, floating closer. | Gentle pull, no pressure |
| Reveal | Both paddle in, reach, hold paws; the stone rises; the moon brightens 10%. | The payoff |
| Hold (long-press) | Your otter reaches toward theirs and squeezes; on their phone, the push arrives. | Tiny bid |
| A quiet night (nobody answered) | Next morning the otters are asleep in the kelp, side by side. No message. | Rest is fine (Gentler Streak's stance) |
| Milestones | The new cove object arrives with its own small animation (the lantern lights, the boat bumps the dock). | Quiet pride |
| Anniversary | The otters have a little party hat each, once. | Delight |
| Leaving a couple | The cove fades to just your otter; your stones stay in your Memories. No farewell animation. | Respect |

**Never:** hunger, thirst, sickness, sadness, tears, running away, dying, "your otter misses you", a meter of any kind.

---

## 7. Gamification

### 7.1 Principles

1. **One collectible, and it is a memory.** Stones are not points. Each opens a real night.
2. **Progress by doing it together, never by doing it often in a row.**
3. **Everyone earns the same things.** Plus buys alternatives and extras, never the earnable progression and never memories.
4. **No paid randomness, no paid streak repair, no wagers** (Apple 3.1.1 loot-box rules; ethics in `finch-starterstory.md` §6).
5. **No gating anything paid behind check-in counts** (Apple 3.1.2(a), as recorded in earlier research). Cove growth is free and cosmetic.

### 7.2 Stones

- **You get one stone for every night you both answered.** Its colour comes from the kind of question (Good news amber, Thank you rose, Snapshot sea, Play coral, Plans kelp, Remember sand, Check-in mist). Its shape is chosen deterministically from the date (`hash(couple_id + date) % 12` shapes), so both phones show the same stone.
- **Special stones:** first night (a heart-shaped pebble), every 30th night (moonstone), full moon nights (moonstone with a glow ring), anniversary (engraved year), first kept promise (sea glass).
- **Where they live:** Memories tab, grouped by month like a shelf. Tap a stone and it turns over to show the night.
- **No stone for a one-sided night.** The one-sided answer still shows in Memories as a single sealed-looking note ("Only you answered this night"), visible to its author only, unchanged from today's reveal rule.

### 7.3 Weekly moon dots

Seven small circles on Tonight and in the recap, filled for each night you both answered this week (Monday start, locale aware). They reset every week, so a missed night never "breaks" anything. This replaces the streak chip.

### 7.4 What Lunara Plus adds (one plan covers both)

Phase 1 ships only the rows marked P1, and the paywall copy lists only what exists in the build (Apple 2.3: don't advertise what isn't there).

| Plus | Free |
|---|---|
| Unlimited promises at once (P1) | 1 promise at a time |
| A bonus question any night, from another day's kind (P1) | The nightly question |
| Question packs on demand, beyond the nightly one: "Long distance", "Big talks", "Firsts", "Silly" (24 each, written by us; Phase 3) | The nightly question, the free swap |
| Cove sets: "Snowy cove", "Lantern festival", "Spring rain" (cosmetic alternatives; Phase 3) | The cove and everything it grows |
| Widget styles: medium and large "Photo + tonight", "Stones" (Phase 2) | Small widgets, lock-screen widgets, the photo widget |
| "Your year" printable book (PDF) and extra recap card layouts (Phase 3) | Weekly and yearly recaps, sharing |
| Longer voice notes, 60 s (P1) | 15 s voice notes |
| | All memories, export, photos, doodles, holds, countdown |

### 7.5 Moon Market

A simple shop, brought back for launch. It does not bring back Embers, Glow, decor slots, or fox stages.

The purse is one shared balance of memory stones. A couple earns 1 stone on a night both partners answer, and 2 on a full moon. No solo earning, no login reward, no streak bonus. Grants are server-side and idempotent, one row per couple per night (`stone_grants`). Spending is `purchase_market_item`, which checks the balance and is idempotent per couple and item. Items never expire and are never taken away. There is no real-money purchase of stones or items. Plus may open one extra seasonal set, the winter set, which returns every winter and says so. It does not change the nightly question.

The catalog is about 14 items in three groups: For the otters, For the cove, and Sky, priced from 3 to 20 stones. The Market lives on Us, not as a fourth tab. Buying plays a short drift into the cove. The other partner sees "{name} placed {item} in the cove" the next time they open Tonight. Placed items render as minimal Skia glyphs until real art arrives. Each item keeps an `assetKey` for that later file.

Demo mode starts with 12 stones on top of any stones the seeded nights earned, so review can buy something.

### 7.6 Launch features

**Answer before they join.** An unpaired person can seal tonight's question. It is stored on them, and attached to the couple when a partner arrives. It stays valid for 48 hours after the 05:00 boundary of that night. Tonight shows the sealed line and a calm invite, with the share link and the code.

**Question night.** A night starts at 05:00 local, not midnight. For a couple, the shared night follows the earlier 05:00, which is the partner further east. `lib/questionNight.ts` is the definition.

**Doodles.** Free. A small ink canvas on Tonight, saved as a PNG for the couple only, shown on the partner's widget, and kept in Memories. The server limits how often a doodle can be sent. The app does not show that limit.

**Their question, once a week.** Sunday by default, changeable in settings. The partners alternate writing it. Starters are offered earlier that day. If it is still blank by 18:00 local, the bank question is used and nothing is said about the blank. The card says "Asked by {name}" when they wrote it. A short keyword check blocks a few unsafe phrases. No model is called.

**Mood.** One tap sets the sky: clear, soft clouds, rain, storm, or starry. It tints Tonight and the partner widget. An optional line can sit with it. It resets at the next question night. Pushes about a mood are off unless turned on.

---

## 8. Information architecture

```
Onboarding (stack)
  welcome → name → otter → more-of → how-you-live → together-since → account → invite → first-question → notifications → paywall(3) → Tonight
  invited partner: welcome("I have an invite") or link → name → otter → account → joined → first-question → reveal → paywall(3, only if couple not on Plus) → Tonight

Tabs (native tabs, 3)
  Tonight      app/(app)/index.tsx      the cove, the question, partner status, send, hold
  Memories     app/(app)/memories.tsx   stones by month, rewind, recaps
  Us           app/(app)/us.tsx         couple, countdown, promises, Plus, settings

Pushed / sheets
  /answer            sheet: write, photo, voice; seal
  /night/[date]      a stone turned over: both answers, photos, replies
  /send              sheet: photo, note (doodle in Phase 2)
  /promises/new      sheet
  /promises/[id]     a promise
  /recap/week/[date] three-card recap + share
  /settings/*        notifications, appearance, sound & haptics, privacy & data, couple
  /(modals)/paywall  three screens + abandon offer
  /join/[code]       invite link landing (existing)
  /tonight           widget deep-link redirect (existing)
```

Tab bar: SF Symbols through NativeTabs. Tonight `moon.stars` / `moon.stars.fill`; Memories `circle.hexagongrid` / `.fill` (reads as a pile of stones); Us `person.2` / `person.2.fill`. Labels: "Tonight", "Memories", "Us".

---

## 9. Screens and flows (final copy)

Conventions: `{me}` = my first name, `{p}` = partner's first name, `{n}` = number. Copy is final for Phase 1 unless marked **[OWNER]**. Buttons are listed as **Primary** / *secondary (text)*. Every screen respects Dynamic Type and VoiceOver labels in brackets where the visual isn't text.

### 9.1 Onboarding (inviter, 10 screens + 3 paywall screens)

Progress: no step counter. A thin 2 pt progress line at the very top, Moon colour, eased.

**O1 Welcome**
- Visual: full-bleed cove at night. Phase 1: two soft lights on the water drifting slowly toward each other, stopping short. Phase 2: two otters.
- Title (Display L): "Stay close, one night at a time."
- Body: "Sea otters sometimes hold paws while they sleep, so they don't drift apart. Lunara is that, for two people."
- **Start** / *I have an invite* / footnote link: "Already have an account? Sign in"
- [VoiceOver: "Two otters floating on moonlit water."]

**O2 Name**
- Title: "What's your first name?"
- Field placeholder: "First name". Helper: "Only your partner will see it."
- **Continue** (disabled until 1+ letters)
- Error (emoji or 40+ chars): "Just your first name is perfect."

**O3 Your otter** (Phase 1: "Your color")
- Title: "Make your otter." (Phase 1: "Pick your color.")
- Body: "This is you in the cove." (Phase 1: "This is how you'll show up in the cove.")
- Controls: fur swatches (4), one-thing chips (5). Phase 1: 5 colour swatches (§10.2).
- Live preview animates on every change (selection haptic).
- **Continue**

**O4 More of** (multi-select; Headspace-style, +10% trial conversion reported in `video-design-secrets.md`)
- Title: "What would you like more of?"
- Helper: "Pick any. We'll shape your first week around them."
- Options (pill rows, icon left):
  - "Feeling close on busy days"
  - "Staying close across the distance"
  - "Remembering the little things"
  - "Laughing together"
  - "Talking about the real stuff"
  - "Things to look forward to"
- **Continue** (enabled with 0 selected too; label becomes "Skip" when none)

**O5 How you live**
- Title: "How do you two live right now?"
- Options (single): "Together", "Same city, different places", "Long distance"
- If Long distance, inline below: "When do you see each other next?" date picker, *Not sure yet*
- **Continue**

**O6 Together since**
- Title: "When did it start?"
- Body: "We'll mark your anniversary so you never have to."
- Month + year wheel (default: 1 year ago). *Skip*
- **Continue**

**O7 Account**
- Title: "Keep your nights safe."
- Body: "Your notes stay with you if you change phones."
- **Continue with Apple** / **Continue with Google** / *Use email instead*
- Legal footnote: "By continuing you agree to the Terms and Privacy Policy." (links)
- Errors: cancelled sign-in: no message, stay. Network: "That didn't go through. Check your connection and try again."

**O8 Invite**
- Title: "Bring {p_placeholder: your person} in."
- Preview card (what they'll see in Messages): two otters + "{me} saved you a spot in Lunara." + the code "K7QH2P"
- **Send invite** (system share sheet) / *Copy code K7QH2P* / *I'll do it later*
- After the share sheet closes: toast "Invite sent. We'll tell you when they join."
- Invite message text (prefilled, replaces `inviteShareMessage` in `lib/inviteLinks.ts`): "I saved us a spot in Lunara. One small question a night, just us. Get the app and enter K7QH2P, or tap lunara://join/K7QH2P if you have it." (App Store link appended once the app is live. Codes stay 6 characters, per `create_couple`.)

**O9 First question** (the aha before the paywall: you write the first note)
- Eyebrow: "Your first question"
- Question (Title): picked from the O4 answer:
  - Close on busy days → "What's one small thing I do that makes your day better?"
  - Distance → "What's the first thing we're doing next time we're together?"
  - Little things → "What's something small about us you never want to forget?"
  - Laughing → "What's the funniest thing that's happened to us?"
  - Real stuff → "What's one thing you'd love us to talk about soon?"
  - Look forward → "What's something you can't wait to do together?"
  - None → "What's one thing about us you'd never want to change?"
- Field placeholder: "Say it the way you'd say it out loud."
- **Seal it** / *Swap question*
- After sealing: the seal animation, then "Sealed. It opens when {p or 'your partner'} answers theirs." **Continue**

**O10 Notifications** (pre-prompt, then the system dialog)
- Title: "Want to know when it opens?"
- Body: "We'll tell you when {p} joins and when your notes open. One gentle reminder a night at most. Change it anytime."
- **Turn on notifications** / *Not now*
- If denied in the system dialog: no extra screen, continue.

**P1 to P3 Paywall** (§9.7). Then Tonight in the "waiting for partner" state.

### 9.2 Invited partner and pairing

**Entry A: invite link** `lunara://join/K7QH2P` (existing scheme and `app/join/[code].tsx`, including the pending-invite cold-start path). Universal links on a real domain are a later owner step (§17).

**I1 Invite landing**
- Visual: {inviter}'s otter floating, looking toward the edge of the screen.
- Title: "{inviter} saved you a spot."
- Body: "One small question a night, just the two of you."
- **Join {inviter}**

**I2 to I4:** same as O2 Name, O3 Otter, O7 Account.

**I5 Joined**
- Animation: your otter swims in, both spin once.
- Title: "You're in."
- Body: "{inviter} already answered your first question. Answer yours to open both."
- **Answer**

**I6 First question** (same prompt the inviter got, so the reveal happens now): same as O9. After sealing, the reveal plays immediately (§9.5).

**I7 Paywall** (only if the couple isn't on Plus and this partner hasn't seen it): P1 to P3 with copy for the second partner (§9.7).

**Entry B: code** (from O1 "I have an invite")
- Title: "Enter your invite code."
- 6 boxes, uppercase, auto-advance, paste-aware (`normalizeInviteCode`).
- **Join**
- Errors: unknown code: "That code doesn't match anyone. Check the letters and try again." Already used: "This invite has already been used. Ask for a new one." Own code: "That's your own code. Send it to your partner instead." Partner's 7-day plan cooldown (from PR #4) never blocks joining; it only blocks *covering* a new partner with Plus, and copy for that lives in §9.9.

**Inviter's waiting state on Tonight** (no partner yet)
- Cove: your otter alone, facing the edge of the screen.
- Card: "Waiting for your person." Body: "Your first note is sealed and waiting." **Send invite again** / *Copy code K7QH2P*
- When they join: push "{p} joined you in Lunara." and the join animation the next time Tonight is open.

### 9.3 Tonight (home)

**Layout (top to bottom, 390 pt wide):**
1. **Header row** (56 pt): left "Tuesday night" (Footnote, secondary); right your partner's small avatar ring (tap → Us).
2. **Cove** (scene, 300 pt tall, full-bleed, under the status bar). Your otter left, theirs right. The real moon phase top-right. Under Reduce Motion: a still frame.
3. **Week dots** (7 circles, 8 pt, 10 pt gap), centred under the cove, with "{n} nights together" (Footnote) under them.
4. **Question card** (paper surface, 24 pt radius, 20 pt padding):
   - Eyebrow (Caption, kind colour): "Thank you"
   - Question (Title, Fraunces 26/32)
   - State block (below)
5. **Bottom actions** (above the tab bar): round camera button (56 pt) "Send something" [VoiceOver: "Send {p} a photo or note"]. The hold gesture lives on the partner's otter, discoverable through a one-time tip (below).

**Question card states (exact copy):**

| State | Status line | Primary | Secondary |
|---|---|---|---|
| Neither answered | "{p} hasn't answered yet." | **Answer** | *Swap question* |
| You answered, {p} not | "Yours is sealed. It opens when {p} answers." | none | *Edit my answer* |
| {p} answered, you not | "{p} answered. Yours opens theirs." | **Answer** | none |
| Both answered, not yet opened by you | "You both answered." | **Open tonight** | none |
| Opened | Both answers, replies (§9.5) | none | *See this night* |
| Quiet morning (nobody answered last night, new day) | Today's question as normal; no mention of last night | **Answer** | *Swap question* |

**One-time tips** (once each, dismiss on tap, never again):
- After the first reveal: small tooltip pointing at {p}'s otter: "Press and hold {p}'s otter to let them know you're thinking of them."
- After the first week: card under the question "Put {p} on your home screen. Add the Lunara widget." **Show me** (opens a 3-step illustrated sheet) / *Not now*.

**Rewind card** (appears under the question card when the archive has it; free; at most one at a time):
- "One year ago tonight" / "A month ago today" / "From your first week"
- Shows the stone and the first line of each answer. Tap → `/night/[date]`. Long-press menu: "Hide this night" (it's never resurfaced again).

**Sunday recap card** (Sunday 6 pm to Monday 5 am): "Your week is ready." **Open** → `/recap/week/[date]`.

**Errors on Tonight:**
- Offline: banner under the header "You're offline. Anything you write is saved and sends when you're back."
- Load failure: the card shows "Couldn't load tonight's question." **Try again**.

### 9.4 Answer sheet (the daily ritual)

- Presentation: sheet, large detent, keyboard up immediately for text.
- Top: the question in Fraunces 22, kind eyebrow above it.
- Field: multiline, 280 characters, placeholder rotates by kind:
  - Good news: "Something that went right, even a little."
  - Thank you: "Be specific. They'll love that."
  - Snapshot: "Add a photo, or tell me about it."
  - Play: "First answer that comes to mind."
  - Plans: "Big or tiny, both count."
  - Remember: "Tell it like a story."
  - Check-in: "One word, then one line."
- Tools row above the keyboard: camera, photo library, mic (hold to record, 15 s; Plus 60 s). A photo attaches as a 72 pt thumbnail with a remove "x".
- Counter appears at 240+ characters: "40 left".
- **Seal** (Primary, disabled when empty). On tap: button morphs into a wax-seal stamp (§11), sheet closes, Tonight shows the sealed state.
- Close with unsaved text: "Keep this draft?" **Keep** / *Discard*. Drafts are local.
- Errors: send failure: "That didn't send. It's saved here, so try again in a moment." **Try again**. Photo upload failure: "The photo didn't upload. Your words are sealed; try the photo again?" **Retry photo** / *Send without it*.

**Swap question sheet (confirm):** "Swap tonight's question? You get one swap a night, for both of you." **Swap** / *Keep this one*. After swap, the card cross-fades to the new question. Once used: *Swap question* disappears.

### 9.5 Reveal and celebration

**Trigger:** "Open tonight" on Tonight, the push "Tonight's notes are open", or automatically right after the second partner seals (they're already looking).

**Sequence (about 2.8 s end to end; the paws meet about 1 s after the tap; full timing in §11.2 M6):**
1. The cove dims 8%; both otters paddle in (Phase 1: the two lights drift together and overlap).
2. Paws meet. Medium haptic. A soft two-note chime.
3. A stone rises from the water between them (stone colour = kind), hangs, then the card below expands.
4. The answers fade up: {p}'s first, set large in Fraunces 22 over their photo if any (How We Feel pattern), then yours in Body.
5. Success haptic, the reply chips slide up.
6. The stone flies to the Memories tab icon, which bumps once.

**Opened card copy:**
- "{p}" (Caption, partner colour) over their answer.
- "You" over yours.
- Reply row label: "Reply to {p}"
- Chips: "Love this", "Ha", "Tell me more", "Same". Tapping one fills it (Light haptic), and it shows on their side as "{me}: Tell me more".
- Under it, once replies exist: "{p} replied: Love this".
- Footnote: "Night {n} together."

**Milestones** (on the reveal that crosses a threshold in §6.4): after step 6, a centred moment (no modal): the new cove object animates in; one line of copy from §6.4 in Display L; **Lovely** dismisses. Share icon top-right: creates the milestone card (§9.6).

**"Tell me more" push to the author:** "{me} wants to hear more about tonight's answer." (no quote of the content on the lock screen).

### 9.6 Recap and share

**Weekly recap** `/recap/week/[date]`, three full-screen cards, swipe or tap to advance, progress ticks at top (story pattern).

1. **Your week.** Seven moon dots, filled per shared night. Title: "{n} of 7 nights." Body by n:
   - 7: "Every night this week. That's rare."
   - 4 to 6: "Most nights this week."
   - 1 to 3: "A few good nights this week."
   - 0: (recap is not shown)
2. **Your couple type this week** (one, from real behaviour, first match wins):
   - "Night owls": most answers after 11 pm. Line: "Most of your notes were written after 11."
   - "Quick replies": median gap between your answers under 30 min. "You answered within half an hour of each other."
   - "Photo people": 3+ photo answers. "You sent {n} photos with your answers."
   - "Storytellers": median answer over 140 characters. "You wrote long this week."
   - "Big repliers": 5+ replies sent. "You replied to almost everything."
   - "Steady": fallback. "You kept showing up."
3. **A line to keep.** Each partner sees a picker of their *own* answers from the week: "Pick one line of yours to keep on this card." If both pick, the card shows both lines; if one or neither picks, the card shows the stones from the week instead. Nothing is shared outside the couple without this choice.

**Share** (button on any card): renders a 1080×1920 PNG: the card, the two otters, "Lunara" wordmark small at the bottom, and "Lunara on the App Store" (no invite code, no answers unless chosen). Answers appear on the image only if both chose them on card 3. Share sheet title: "Share your week".

**Milestone card:** cove with the new object, "{n} nights together", wordmark. **Hatch-equivalent card** (after the first reveal): two otters holding paws, "{me} and {p}, night one."

**Your year** (December 1 to January 7): five cards: nights this year; the month you were closest (most shared nights); your most-used reply; your first stone of the year; your latest stone. Same share rules. Plus: "Make our year book" → PDF with every night of the year.

### 9.7 Paywall (three screens, Day 0)

Presented as a full-screen modal with its own horizontal paging (no swipe back, a back chevron on P2 and P3). Close "x" top-left on every screen (soft paywall), appears after 1 s fade.

**P1 Promise** (no price, no buy button: W1)
- Visual: the two otters asleep holding paws in the kelp (Phase 1: two lights together under the moon).
- Title (Display L): "Try Lunara Plus free for a week."
- Body: "One plan covers both of you."
- Reassurance (Footnote, with a check glyph): "No payment due now."
- **Continue**

**P2 Reminder** (W2)
- Visual: a small bell on the rock, swinging once.
- Title: "We'll remind you two days before your trial ends."
- Body: "No surprises. If it's not for you, cancel in Settings and you won't be charged."
- **Continue**

**P3 Offer**
- Title (personalized from O4; first selected wins):
  - Busy days → "More close moments on busy days, for both of you."
  - Distance → "Closer across the distance, for both of you."
  - Little things → "Every little thing, kept for both of you."
  - Laughing → "More to laugh about, for both of you."
  - Real stuff → "Room for the real stuff, for both of you."
  - Look forward → "More to look forward to, for both of you."
  - None → "Lunara Plus, for both of you."
- **Trial timeline** (draws in row by row, Light haptic per row):
  - "Today" · "Plus for you and {p or 'your partner'}." Second line lists what's in the build. Phase 1: "Unlimited promises, a bonus question any night, longer voice notes." Later phases append "question packs" and "cove sets" only once they ship.
  - "{day 5 weekday}" · "We'll send you a reminder."
  - "{day 7 weekday}" · "Your plan starts. Cancel anytime before."
- **Plan** (one card, pre-selected): "Yearly" / "$29.99 a year" / "7 days free, then $2.50 a month for both of you". Prices come from RevenueCat `priceString`; the per-month line is computed and only shown when the store currency formats cleanly.
- Text link under the card: *Other plans* → reveals "Weekly · $2.99 a week · no free trial" as a second selectable card.
- **Start my free week** (if yearly selected and trial eligible) / **Subscribe for $2.99 a week** (weekly) / **Subscribe for $29.99 a year** (not trial-eligible).
- Disclosure (Footnote, always visible, not collapsed): "7 days free, then $29.99 per year. Renews automatically until cancelled. Cancel anytime in Settings > Apple ID > Subscriptions at least 24 hours before renewal." (`lib/paywall.ts` `renewalDisclosure` already builds platform text; reuse it.)
- Links row: *Restore* · *Terms* · *Privacy*
- What stays free line (Footnote, above links): "Your nightly question, photos and every memory are always free."
- Founder note slot **[OWNER]**: a single line in Fraunces italic with his first name, e.g. "Hi, I'm Nihanth. I made Lunara for two people who'd rather not drift. Thank you for trying it." He should write or approve the exact words. Omit if he doesn't want it.
- No ratings or review quotes until the App Store has real ones (never invent social proof).

**Second partner copy changes** (I7): P1 body becomes "One plan covers you and {inviter}." P3 timeline row 1 becomes "Plus for you and {inviter}." Everything else is the same. If the inviter already started a trial or subscribed, skip the paywall entirely and show on Us: "{inviter} has Plus. It covers you too."

**Abandon offer** (W4): shown once per install, only when the App Store payment sheet is dismissed without purchase from P3. Uses the existing `decline_offer` product ($19.99 first year).
- Sheet (medium detent), visual: one stone.
- Title: "Your first year for $19.99."
- Body: "For both of you. Then $29.99 a year. We'll only show this once."
- **Get the first year for $19.99** / *No thanks*
- Disclosure: "$19.99 for the first year, then $29.99 per year. Renews automatically until cancelled."

**Errors:** purchase failed: "The App Store couldn't finish that. You haven't been charged." **Try again**. Restore found nothing: "We didn't find a Lunara purchase on this Apple ID." Offline: "You're offline. Plans will load when you're back." Products failed to load: show "Plans aren't loading right now." **Try again**, and keep the close "x".

**Placement rules:** onboarding (both partners), tapping any Plus item, and at most once more in the first 14 days on the 3rd reveal if not subscribed, as a quiet card on Tonight ("Lunara Plus is free for a week. See what's in it.") rather than a modal. Never on app open. Never more than once per session.

### 9.8 Promises

**Where:** Us tab, section "Promises". Also from a Friday Plans answer: on the opened card, *Make this a promise*.

**List (Us):**
- Section title: "Promises"
- Sub: "Small things you'll do together."
- Each row: title, "This week" / "This month" / "No rush", progress ("You did yours", "{p} did theirs", "Kept, together").
- Empty state: otters looking at a little flag on the rock. "No promises yet." Body: "Pick something small you'll both do, like a walk after dinner." **Make a promise**

**New promise sheet:**
- "What's the promise?" placeholder "Walk after dinner"
- "How do you keep it?" segmented: "Both send a photo" / "Both tick it off"
- "By when?" chips: "This week", "This month", "No rush"
- **Make the promise**
- Free limit reached: replace the button with the line "You have one promise going. With Lunara Plus you can keep as many as you like." **See Plus** / *Finish the other one first*
- Both partners see the new promise; push to partner: "{me} made a promise: {title}" (title shown only if under 40 chars, else "a new promise").

**Promise detail:**
- Title, timeframe, two halves (you / {p}) each with "Done" or the photo.
- Primary: **I did my part** (tick) or **Add my photo** (photo).
- After you, before them: "You did yours. {p} can do theirs whenever." One button *Remind {p}* (once per promise, ever): push "{me} did their part of '{title}'."
- When both: the promise turns into sea glass in Memories; reveal-like small moment: "Kept, together." Success haptic.
- Past its timeframe, unkept: it quietly moves to "Earlier" with the label "Not this time". *Try again* re-creates it. No red, no failure language.
- Delete: "Let this promise go?" **Let it go** / *Keep it*.

### 9.9 Us

Top to bottom:
1. **Couple card:** both avatars (otter faces, rings in partner colours), "{me} and {p}", "Together since March 2023" (if set), "{n} nights together". Tap → edit names, colours, together-since.
2. **Next time together** (countdown): "12 days until you're together" with the date; edit; empty: "Seeing each other soon? Add the date and we'll count down." **Add a date**. Shown by default for long distance, optional for others.
3. **Promises** (§9.8).
4. **Lunara Plus row:** free: "Lunara Plus · Try it free for a week" → paywall. Subscribed: "Lunara Plus · Covers you and {p}" → manage (system).
5. **Your cove** (Phase 3, Plus sets).
6. **Settings** rows: Notifications · Reminder time · Appearance (System, Light, Dark) · Sound and haptics · Privacy and data · Help.
   - **Privacy and data:** "Export everything" (ZIP of JSON + media; copy: "A copy of every night, photo and voice note, yours to keep.") · Privacy Policy · Terms · "Delete my account" (existing flow).
   - **Couple:** "Leave this couple" (existing unpair, PR #4). Confirm: "Leave {p}? You'll each keep your own memories. If you pay for Plus, it stays with you, and it can cover a new partner after 7 days." **Leave** (destructive) / *Cancel*.
   - Sign out.
7. Footer: version, "Made by [OWNER: his name or studio name]".

### 9.10 Memories

- **Header:** "{n} nights together" (Display L), under it the moon dots for this week.
- **Rewind** (if any): same card as on Tonight.
- **Filter chips:** "All" · "Photos" · "Voice" · "Promises" · "Starred".
- **Shelf:** sections by month ("December 2026"), stones in a 5-column grid (56 pt stones, 12 pt gap). Special stones have a small glyph. Weekly recaps appear inline as a wide "Your week · Dec 1 to 7" card at the end of each week.
- **Night detail** `/night/[date]`: the stone at top, which turns over (Y-axis flip) as you arrive; date ("Tuesday, December 8"); the question; both answers with photos and voice; replies; star toggle ("Star this night"); share (only your own answer, or both if both opt in). Old three-card nights show the three labelled answers, unchanged.
- **Empty state:** a single stone outline on the rock. "Your first stone shows up after your first night together." If unpaired: "Once {p or 'your partner'} joins, every night you both answer becomes a stone here."
- **Search** (Phase 2): pull down to search words in your answers.

### 9.11 Widgets and Live Activity

All widgets read from the shared App Group the existing `targets/widget` uses; images are rendered by the app (existing `widgetImage.ts`) and written to the group container.

| Widget | Size | Content | Tap |
|---|---|---|---|
| **Tonight** | Small | The cove (pre-rendered image per state), status line: "Your turn" / "{p}'s turn" / "Opened" / "Waiting for {p}", plus week dots | Tonight |
| **{p}'s photo** | Small | Latest photo or note from partner, full bleed, caption 1 line, "2h" | The photo |
| **Photo + tonight** (Plus) | Medium | Photo left, tonight status + countdown right | Tonight |
| **Countdown** (free) | Small | "12 days" big, "until Lisbon" (or "until you're together") | Us |
| **Lock screen, circular** | Accessory circular | A moon split in two halves; each half fills when that partner answered | Tonight |
| **Lock screen, rectangular** | Accessory rectangular | "{p} answered · your turn" / "Opened tonight" / "12 days until you're together" | Tonight |
| **Lock screen, inline** | Accessory inline | "Lunara · your turn" | Tonight |

Rules: never show answer text on any widget (privacy; existing PR #3 rule). Photo widgets show captions only from drops (which are made to be seen). Refresh on push via the existing pipeline; timeline reload at the day boundary.

**Live Activity "Waiting for {p}"** (Phase 2):
- Start: when you seal and {p} hasn't answered, only if the user turned on "Show on Lock Screen while you wait" (asked once, on the first seal, in a small sheet: "Show a little waiting light on your Lock Screen until {p} answers?" **Show it** / *No thanks*).
- Lock screen: two lights (Phase 2: otter heads) with a dotted line between them, "Yours is sealed. Waiting for {p}." Right side: "Sealed 9:41 pm".
- Dynamic Island compact: left a small moon, right "{p}". Minimal: the moon.
- Update: when {p} answers → "{p} answered. Tap to open." with the two lights touching, then end after 15 min.
- End: on reveal, or at the 8-hour limit, or at the day boundary, whichever first. Dismissal policy: `.after(15 min)` on success; immediate when time runs out.
- Never used for promotion (Apple 4.5.3/Live Activity rules, `features-add-remove.md` A1).

### 9.12 Notifications (opt-in, gentle)

Ask once in onboarding (O10). Settings has one switch per category.

| Category (default) | Trigger | Copy | Caps |
|---|---|---|---|
| Partner joined (on) | Partner pairs | "{p} joined you in Lunara." | once |
| Partner answered (on) | {p} seals, you haven't | "{p} answered tonight's question. Yours opens theirs." | 1/day |
| Opened (on) | Second partner seals | "Tonight's notes are open." | 1/day |
| Replies (on) | Reply chip | "{p}: Love this" / "{p}: Ha" / "{p} wants to hear more about tonight's answer." / "{p}: Same" | 4/day |
| Holds (on) | Long-press | "{p} is holding your paw." (Phase 1: "{p} is thinking of you.") | 3/day per sender |
| Photos and notes (on) | Drop | "{p} sent you a photo." / "{p} sent you a note." (rich preview of the photo, never caption text on lock screen if Hide Previews is on) | existing caps |
| Promises (on) | New / part done | "{me} made a promise: {title}" / "{me} did their part of '{title}'." | 1/promise/event |
| Reminder (on, 9:00 pm, editable) | At your reminder time, only if you haven't answered and the reveal hasn't happened | Tonight's question itself, truncated to 60 chars: "Tonight: What went right today, even a little?" | 1/day, skipped if you answered |
| Sunday recap (on) | Sunday 6 pm, only if at least 1 shared night | "Your week is ready." | weekly |
| Full moon (on) | Full moon, 7 pm | "Full moon tonight. There's a special question waiting." | monthly |
| Anniversary (on) | Day of | "Happy anniversary, {me} and {p}." | yearly |
| Trial reminder (always, promised on P2) | Day 5 of trial, 10 am local | "Your free week of Lunara Plus ends on {weekday}. Cancel in Settings before then and you won't be charged." | once |

Quiet hours: 11 pm to 8 am local for anything not partner-triggered. **Removed:** "protect your streak", "A minute now keeps it whole", Grow check-back, any "{p} is waiting" pressure. No notification ever mentions what you didn't do.

---

## 10. Design system

The UI is quiet so the words and the cove can be loud. Think Apple Journal's restraint with Headspace's warmth. **Retire:** Press Start 2P, Nunito, Inter, `PIXEL_HEX`, the pixel border/hard-shadow "sticker" chrome, `expo-blur` glass cards, the `#0E0B14` violet-black ramp.

### 10.1 Type

Two families only.
- **Fraunces** (OFL, `@expo-google-fonts/fraunces` 0.4.1 [S: npm]): a soft, slightly old-style serif. Used for questions, the couple's words, titles and big numbers. It makes their words feel kept, like a letter, not like a form field.
- **SF Pro** (system font, no import; Roboto on Android): everything functional.

| Token | Family / weight | Size / line | Tracking | Use |
|---|---|---|---|---|
| `display` | Fraunces 500 | 40 / 44 | -0.5 | Milestone numbers, "41 nights together" in Memories |
| `title1` | Fraunces 600 | 30 / 36 | -0.3 | Onboarding and paywall titles |
| `question` | Fraunces 500 | 26 / 32 | -0.2 | Tonight's question |
| `words` | Fraunces 400 | 22 / 30 | 0 | Partner's answer on reveal and night detail |
| `wordsItalic` | Fraunces 400 italic | 17 / 24 | 0 | Founder note, quoted lines on share cards |
| `headline` | SF Pro Semibold | 17 / 22 | -0.4 | Row titles, button labels |
| `body` | SF Pro Regular | 17 / 24 | -0.4 | Your own answer, body copy |
| `callout` | SF Pro Regular | 15 / 20 | -0.2 | Secondary copy, status lines |
| `footnote` | SF Pro Regular | 13 / 18 | -0.1 | Dates, legal, helper text |
| `eyebrow` | SF Pro Semibold | 13 / 16 | +0.2 | Kind labels ("Thank you"), sentence case, kind colour |

Rules: sentence case everywhere; never all caps; Dynamic Type on with `maxFontSizeMultiplier` 1.3 for `display`/`title1`/`question` and 1.6 for the rest; no text under 13 pt; numerals in Fraunces use lining figures.

### 10.2 Colour

Two themes following the system appearance. The cove scene has its own time-of-day palette (§10.6) independent of the UI theme.

**Day**

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `bg` | `#FBF6EE` Paper | Screen background | |
| `surface` | `#FFFFFF` | Cards, sheets | |
| `surface2` | `#F3ECE0` | Inputs, pressed rows, chips | |
| `line` | `#E9E2D6` | Hairlines (0.5 pt) | |
| `text` | `#1E2233` Ink | Primary text, primary button fill | 14.7:1 on bg |
| `text2` | `#5E6377` | Secondary text | 5.5:1 on bg, 5.1:1 on surface2 |
| `text3` | `#8A8E9C` | Placeholders, disabled only (never essential) | 3.0:1 |
| `accent` | `#E3A23B` Moon | Seal stamp, progress line, week dots (fill only, never text) | 2.1:1, so always with an ink glyph or outline |
| `link` | `#2F6F8F` Tide | Text links | 5.2:1 |
| `onPrimary` | `#FBF6EE` | Text on Ink buttons | 14.7:1 |
| `danger` | `#B3412E` | Destructive text only, in Settings | |

**Night**

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `bg` | `#0E1726` Lagoon | Screen background | |
| `surface` | `#16223A` | Cards, sheets | |
| `surface2` | `#1E2D4A` | Inputs, chips | |
| `line` | `#263655` | Hairlines | |
| `text` | `#F5EBD7` Moonlight | Primary text, primary button fill | 15.2:1 on bg |
| `text2` | `#A7B1C6` Mist | Secondary text | 8.3:1 on bg |
| `text3` | `#76809A` | Placeholders, disabled | 4.6:1 |
| `accent` | `#F2C66D` Moon | Seal, dots, progress | 11.2:1 on bg |
| `link` | `#7CC3DC` | Links | 9.2:1 |
| `onPrimary` | `#0E1726` | Text on Moonlight buttons | 15.2:1 |

**Partner colours** (each person picks one in onboarding; used for their avatar ring, name label, light/otter scarf tint). Two partners may not pick the same one; the second gets the first unused.

| Name | Fill (day) | Text on Paper | Night | Notes |
|---|---|---|---|---|
| Coral | `#E0694F` | `#B84A33` (4.8:1) | `#F08A70` (7.3:1 on Lagoon) | |
| Sea | `#3B88A6` | `#2C6E88` (5.3:1) | `#7CC3DC` (9.2:1) | |
| Moss | `#6E9A55` | `#4D7339` (5.1:1) | `#A3CC8A` (9.9:1) | |
| Plum | `#9A5C8C` | `#7D4470` (6.7:1) | `#D29AC4` (7.8:1) | |
| Honey | `#D9A23A` | `#8C6416` (4.9:1) | `#F2C66D` (11.2:1) | Day fill is 2.1:1, so the ring gets a 1 pt Ink stroke |

**Question kind colours** (eyebrow text uses the "text" variant; stones use the fill): Good news = Honey, Thank you = Coral, Snapshot = Sea, Play = Plum, Plans = Moss, Remember = Sand `#C9A27E` (text `#7A5A3A`), Check-in = Mist `#A7B1C6` (text `#5E6377`).

Contrast ratios above were computed with the WCAG 2.x formula on 2026-12-07 [S: my script].

### 10.3 Spacing, layout, radii, elevation

- **Grid:** 4 pt. Tokens `s1 4, s2 8, s3 12, s4 16, s5 20, s6 24, s8 32, s10 40, s14 56`.
- **Screen margins:** 20. Card padding 20. Gap between cards 16. Between sections 32.
- **Hit targets:** 44×44 minimum. Primary button height 54, full width minus margins.
- **Radii:** `chip 12`, `input 16`, `card 24`, `sheet 32` (top corners), `button` capsule, avatars circle, stones are their own shapes.
- **Elevation:** Day: cards use one shadow only, `#1E2233` at 6%, y 6, blur 16. Night: no shadows; elevation is the `surface` step. No glass, no blur on content.
- **Buttons:** Primary = `text` fill with `onPrimary` label (ink on day, moonlight on night). Secondary = text button in `link`. Destructive = text in `danger`. One primary per screen.

### 10.4 Iconography

- **System chrome:** SF Symbols, weight `.medium`, scale `.medium`, outline when idle and `.fill` when selected (Raroque's filled-active rule). On Android, Material Symbols Rounded at weight 500.
- **Three custom glyphs** drawn by the illustrator at 24 pt on a 2 pt stroke with round caps, matching SF Symbols' medium weight: *seal* (wax seal), *hold* (two paws), *stone*. Phase 1 uses SF Symbols stand-ins: `seal`, `hand.raised`, `circle.hexagongrid.fill`.
- **Never:** emoji as UI icons; mixed icon sets; Ionicons (currently used in `lib/reactions.ts`, remove).

### 10.5 Illustration style ("Moonlit cove")

For the commissioned artist (Phase 2). Phase 1 uses the abstract stand-in in §10.6.
- **Line:** one ink colour `#1E2233` (never pure black), 2.5 pt at 128 pt character height, round caps, hand-drawn wobble from the artist's own stroke, not a filter. Outlines on characters and props; none on sky, water, moon.
- **Fill:** flat, palette-only. One shade step per object (hard-edged, 12% toward Lagoon). One highlight sliver. No gradients on objects, no rim light, no sparkles.
- **Texture:** a gouache grain on sky and water only, at 4 to 6% opacity, baked into the background image. Never on characters or UI.
- **Glow:** only two sources may glow: the moon and lit lanterns (radial, ≤25% opacity). Phase 1's two lights count as lanterns.
- **Otter construction:** bean body, round head about 40% of body length, small round ears, two ink dot eyes (6% of head width), a soft triangle nose in Ink, 3 whisker dots each side, cheek tone at 30% Coral. Paws are simple ovals. Expressions: neutral, content (eyes closed arcs), delighted (open mouth arc), sleepy, curious (head tilt), proud (chin up). No eyebrows, no tears.
- **Scale rules:** otters are 120 pt long in the cove, 44 pt in avatars, 64 pt on widgets. Test every pose at all three sizes against both day and night backgrounds.

### 10.6 The cove scene and the Phase 1 stand-in

- **Composition** (390×300 pt): horizon at 62% height; moon top-right at (300, 70), 44 pt, real phase; rock bottom-left holding the stones and growth objects; water fills the bottom 38%.
- **Time of day** (by local clock): Dawn 05:00 to 08:00 (sky `#F6D9C4` to `#C8D7E6`), Day 08:00 to 17:00 (`#CFE3EE`), Dusk 17:00 to 20:00 (`#4B4A86` to `#E9A27A` at horizon), Night 20:00 to 05:00 (`#0E1726` to `#1C2D52`).
- **Moon phase:** computed from the date with the synodic month 29.530588853 days, epoch new moon 2000-01-06 18:14 UTC. Pure function `lib/moonPhase.ts`, unit tested.
- **Phase 1 stand-in (Skia, no character art):** two soft lights on the water, one per partner, in partner colours: a 14 pt disc with a 28 pt radial glow at 35%, and a 1 pt reflection streak below. Water: two layered sine bands drawn as paths, 0.25 Hz drift. Lights bob 2 pt at 0.25 Hz, out of phase. States map exactly to the otter states (§11.3) so Phase 2 swaps the renderer, not the logic.
- **Stones (Phase 1):** 12 procedural flat shapes (superellipse with seeded wobble), kind-colour fill, 1.5 pt Ink outline, one highlight sliver. Phase 2 replaces them with the illustrator's 12 stones.

### 10.7 Haptics (expo-haptics)

| Moment | Call |
|---|---|
| Any button press-in | `impactAsync(Light)` |
| Tab change, picker, chip select, swatch | `selectionAsync()` |
| Seal | `impactAsync(Rigid)` at the stamp, then `impactAsync(Soft)` at settle |
| Swap question | `selectionAsync()` |
| Hold (while pressing) | `impactAsync(Soft)` every 250 ms, ramping; on send `impactAsync(Medium)` |
| Receiving a hold with the app open | `impactAsync(Soft)` ×2, 120 ms apart |
| Reveal: paws meet | `impactAsync(Medium)` (synced to Rive `pawsMet` event) |
| Reveal: answers shown | `notificationAsync(Success)` |
| Stone lands in Memories tab | `impactAsync(Light)` |
| Reply chip | `impactAsync(Light)` |
| Milestone | `notificationAsync(Success)` then `impactAsync(Soft)` |
| Promise kept | `notificationAsync(Success)` |
| Trial timeline rows | `impactAsync(Light)` per row |
| Purchase success | `notificationAsync(Success)` |
| Errors | `notificationAsync(Warning)` (never `Error` near a relationship moment) |

All haptics respect a Settings switch "Haptics" (default on) and the system setting.

### 10.8 Sound (Phase 2, commissioned; Phase 1 ships silent)

Palette: felt piano, kalimba, soft marimba, water. No vocals, no synth stings, no AI music. Default on at low volume, respects the silent switch, Settings switch "Sounds".

| Sound | Character | Length |
|---|---|---|
| seal | soft wax press, a low wooden tap | 250 ms |
| reveal_paws | two kalimba notes, a major third, rising | 700 ms |
| stone_rise | a water bloop plus one high marimba note | 400 ms |
| stone_land | pebble tick | 120 ms |
| reply | one muted piano note (pitch varies by chip) | 200 ms |
| hold_send | breathy swell | 500 ms |
| hold_receive | same swell, reversed | 500 ms |
| milestone | three-note kalimba phrase | 1.2 s |
| promise_kept | sea-glass chime | 600 ms |
| partner_joined | splash + two notes | 800 ms |
| error | one low soft marimba note | 200 ms |
| ambient_night | water lapping, very low, cove only, off by default | loop |

---

## 11. Motion spec

### 11.1 Tokens (Reanimated 4)

| Token | Definition | Use |
|---|---|---|
| `spring.snappy` | `withSpring(v, { damping: 18, stiffness: 260, mass: 1 })` | Press scale, chips, tab icon bump |
| `spring.gentle` | `{ damping: 20, stiffness: 140, mass: 1 }` | Cards expanding, sheet content, list inserts |
| `spring.bouncy` | `{ damping: 11, stiffness: 180, mass: 1 }` | Stone landing, milestone object, seal stamp |
| `spring.float` | `{ damping: 26, stiffness: 60, mass: 1.2 }` | Lights/otters drifting together |
| `ease.standard` | `Easing.bezier(0.2, 0.8, 0.2, 1)` | Enter, cross-fades |
| `ease.exit` | `Easing.bezier(0.4, 0, 1, 1)` | Exit |
| `dur.fast / base / slow` | 160 / 280 / 480 ms | |

Global rules: max three ambient animations on screen; ambient animation pauses when the app is backgrounded or the view is off-screen; **Reduce Motion** replaces movement with 200 ms cross-fades and shows still frames of the cove; nothing loops faster than 0.5 Hz; 60 fps target on iPhone 12.

### 11.2 Key animations

| # | Animation | Trigger | Spec | Engine |
|---|---|---|---|---|
| M1 | Press feedback | Any pressable | scale 1 → 0.97 on press-in (`spring.snappy`), back on release; Light haptic | Reanimated |
| M2 | Tab change | Tab tap | Native tab transition; selected icon swaps outline→fill with scale 0.9 → 1 (`spring.snappy`) | Native + Reanimated |
| M3 | Seal morph | Tap Seal | Button label fades (120 ms), button shrinks to a 54 pt circle (`spring.gentle`, ~300 ms), Moon-coloured wax seal stamps in (scale 1.3 → 1, `spring.bouncy`), Rigid haptic at contact, then sheet dismisses (280 ms) and the card cross-fades to "sealed" | Reanimated |
| M4 | Question card state change | Data change | Height animates with `spring.gentle`; content cross-fades 200 ms `ease.standard` | Reanimated layout animations |
| M5 | Swap | Confirm swap | Old question slides up 12 pt and fades (160 ms), new one slides in from 12 pt below (280 ms) | Reanimated |
| M6 | **Reveal** | Open tonight | t=0 card content fades out (200 ms) and cove dims 8% (240 ms) · t=240 lights/otters drift together (`spring.float`, about 800 ms; Rive `reveal` trigger in Phase 2) · t≈1040 paws meet: Medium haptic + chime · t=1040 to 1600 stone rises 40 pt with fade-in (`spring.bouncy`) and moon brightens 10% · t=1600 card expands (`spring.gentle`), partner's words fade up, then yours 120 ms later · t=2000 Success haptic, reply chips slide up 8 pt with 40 ms stagger · t=2200 to 2800 stone flies on a curved path to the Memories tab (600 ms `ease.standard`, scale 1 → 0.4), tab icon bumps (`spring.snappy`) + Light haptic | Rive (characters), Skia (water, moon, stone), Reanimated (UI) |
| M7 | Reply chip | Tap | Fill colour wipes left to right (180 ms), label weight to semibold, scale bump 1.06 → 1 | Reanimated |
| M8 | Hold | Long-press partner | Ring draws around partner's light/otter over 800 ms (linear); Soft haptics ramp; on completion ring pulses once (`spring.bouncy`) and the light "reaches" 6 pt toward it; Medium haptic | Reanimated + Rive `hold` |
| M9 | Week dot fills | Reveal | Dot scales 0 → 1 with `spring.bouncy`, 150 ms after the stone lands | Reanimated |
| M10 | Night detail stone flip | Open `/night/[date]` | Shared element from the grid stone to the detail header (native stack shared transition if stable, else a 320 ms scale/translate), then rotateY 0 → 180° (480 ms `ease.standard`) revealing the date side | Reanimated |
| M11 | Trial timeline draw | P3 appears | Vertical line draws top to bottom (600 ms), each row's dot pops (`spring.snappy`) as the line passes it, Light haptic per row | Reanimated |
| M12 | Paywall paging | Continue | Horizontal slide 280 ms `ease.standard`; the visual does a small parallax (moves 30% of the text distance) | Reanimated |
| M13 | Milestone arrival | Threshold crossed | New cove object drops in 24 pt with `spring.bouncy`; for the lantern, glow fades up 480 ms | Rive (Phase 2) / Reanimated |
| M14 | Partner joins | First time after join | Partner light/otter slides in from the right edge (`spring.float`), spins once (Rive `join`) | Rive / Reanimated |
| M15 | Ambient cove | Always on Tonight | Lights/otters bob 2 pt at 0.25 Hz; water bands drift; otters blink every 3 to 6 s (random), ear flick every 8 to 14 s | Skia + Rive |
| M16 | Toasts | Events | Slide down from top 12 pt + fade (280 ms), auto-hide after 2.4 s | Reanimated |
| M17 | Loading | Any fetch over 300 ms | Static placeholder shapes in `surface2`, no shimmer. Under 300 ms show nothing | none |
| M18 | Onboarding progress line | Each step | Width animates with `spring.gentle` | Reanimated |

### 11.3 Rive contract (Phase 2; Phase 1 implements the same inputs on the Skia stand-in)

File `assets/rive/cove.riv`, artboards `Cove` (390×300), `Widget` (170×170, used only to pre-render widget images), `Avatar` (88×88). State machine `Cove`:

| Input | Type | Values |
|---|---|---|
| `me` | number | 0 away (no answer), 1 sealed (facing partner), 2 revealed |
| `partner` | number | 0 absent (unpaired), 1 present, 2 sealed, 3 revealed |
| `timeOfDay` | number | 0 dawn, 1 day, 2 dusk, 3 night |
| `asleep` | boolean | quiet morning after a night with no answers |
| `meFur`, `partnerFur` | number | 0 chestnut, 1 caramel, 2 cocoa, 3 sand |
| `meThing`, `partnerThing` | number | 0 none, 1 scarf, 2 flower, 3 beanie, 4 glasses |
| `reveal`, `hold`, `heldBy`, `join`, `celebrate` | trigger | |
| `reduceMotion` | boolean | holds poses, no idle loops |

Events out: `pawsMet`, `stoneSurfaced` (the app plays haptics and sounds on these so timing stays in sync).

What is Rive vs code: characters and their props are Rive; water, sky, moon, stones, lights and all UI are Skia/Reanimated; widgets use pre-rendered PNGs from the `Widget` artboard (WidgetKit can't run Rive).

---

## 12. Question bank v1 (70 prompts, human-written)

Rotation: the weekday picks the kind; within a kind, prompts rotate in a per-couple shuffled order (seeded by `couple_id`) so two couples don't get identical weeks and nothing repeats until all 10 are used. Special questions (first night, full moon, anniversary) override the day. Replace `lib/dailyPrompts.ts` pools with these; keep the "derived, never stored" rule but also store the `prompt_key` on the entry so history shows the exact wording.

**Monday · Good news**
1. What went right today, even a little?
2. What's one thing from today you want me to know about?
3. What made you proud of yourself this week?
4. What was the best five minutes of your day?
5. What's something you're looking forward to?
6. Who made your day better today, besides me?
7. What did you finally get done that you'd been putting off?
8. What's a small win you haven't told anyone yet?
9. What made you laugh today?
10. What's the best thing you ate today?

**Tuesday · Thank you**
1. What did I do recently that you never thanked me for?
2. What's something I do that makes your life easier?
3. When did I make you feel looked after this week?
4. What's a habit of mine you'd miss if it stopped?
5. What did I say lately that stayed with you?
6. What's one thing I did today that nobody else noticed?
7. What's something about me you'd brag about to a friend?
8. When did you last think, "I'm lucky"?
9. What's a way I've grown that you've noticed?
10. What do I do that makes a bad day a bit better?

**Wednesday · Snapshot** (photo suggested)
1. Show me where you are right now.
2. Send me the view from where you're sitting.
3. Show me something that reminded you of me today.
4. What's on your plate tonight?
5. Show me the last thing that made you smile.
6. Take a photo of your favorite thing in this room.
7. Show me your sky right now.
8. Something small and beautiful you saw today.
9. What's on your bedside table?
10. Show me what you're wearing. Honestly.

**Thursday · Play**
1. Lazy Sunday in bed or a surprise road trip with me?
2. What would our band be called?
3. If we opened a tiny shop together, what would it sell?
4. What's the most "us" thing we've ever done?
5. Which movie couple are we, honestly?
6. What would you order for me at a restaurant without asking?
7. What's a song that feels like us right now?
8. If our cove had one house rule, what would it be?
9. What's something weirdly attractive about me?
10. Describe our perfect day in exactly five words.

**Friday · Plans** (answer can become a promise)
1. What's one thing we should do this weekend?
2. Where should we go that neither of us has been?
3. What's something new you'd like to try together this month?
4. What should we cook together next?
5. Is there a show we should start together?
6. What's a small tradition we should start?
7. What do you want our next date to feel like?
8. Where's our next trip, if money didn't matter? And if it did?
9. What's a walk, a café or a view we should go back to?
10. What's one thing you'd like more of from us this week?

**Saturday · Remember**
1. What's a moment with me you'd happily live again?
2. What did you think the first time you saw me?
3. What's a trip of ours you still think about?
4. What's the funniest thing that's happened to us?
5. What's something small from early on that you still remember?
6. When did you first know this was something real?
7. What's a photo of us you love, and why?
8. What's a meal we had that you still think about?
9. What's an inside joke of ours, and where did it start?
10. What's a hard thing we got through together?

**Sunday · Check-in**
1. How was this week for you, in one word? And one line on why.
2. What would make next week a little easier for you?
3. Was there a moment this week you felt close to me?
4. Is there anything you'd like us to talk about soon?
5. What do you need more of next week: rest, fun, or us?
6. What was the best part of our week?
7. What's something I could do this week that would mean a lot?
8. How full is your tank right now, honestly?
9. What's one thing you'd like to leave behind with this week?
10. What are you looking forward to next week?

**Specials:** First night: O9 variants. Full moon: "Full moon tonight. What's something you're wishing for, for us?" Anniversary: "{years} years. What's your favorite thing about us now that you didn't know at the start?" (first anniversary: "One year. What surprised you most about us?").

Content plan: write 10 more per kind every month (owner or a hired writer, never generated), so by month 6 each kind has 60 and a prompt repeats less than once a year.

---

## 13. Anti-AI-slop checklist (PR template for this app)

Every PR that touches UI must tick all of these. A reviewer can check each one by looking.

**Words**
1. No banned words in UI copy: journey, unlock, elevate, deepen, empower, seamless, curated, magic, "your love story", "connection" as a noun on its own, "level up". (`scripts/copy-lint.mjs` greps `app/` and `components/` string literals; fails CI.)
2. No em dashes and no exclamation marks in system copy (the couple's own words are untouched).
3. Every string says who and what: "{p} answered", never "New activity".
4. Prompts come only from `lib/questions.ts`, written by a person. No generated prompts, recap lines or notification text.
5. Empty and error states use the exact copy in §9, never "Oops", "Something went wrong" alone, or "Nothing here yet".

**Pictures**
6. No AI-generated image, icon, character, sound or music in the bundle. `assets/` additions need a source line in `LICENSES.md` naming the human author or the CC0 pack.
7. Only two things glow: the moon and lanterns/partner lights.
8. No gradients on objects; no star particles; no sparkles; no stock confetti; no glassmorphism.
9. One ink colour for outlines (`#1E2233`), one line weight rule (§10.5).
10. Otters appear only in poses that exist on the model sheet; no new pose without the illustrator.
11. Emoji never used as icons. SF Symbols only in system chrome; the three custom glyphs everywhere they apply.

**Layout and motion**
12. One primary button per screen.
13. Only tokens from `constants/theme.ts`; no hex literals in components (lint rule).
14. Max three ambient animations on screen; Reduce Motion path exists and is tested.
15. Every pressable has M1 press feedback and the mapped haptic.
16. No spinner on screens that load under 300 ms; static placeholders otherwise.
17. Dark and light screenshots attached to the PR for every changed screen, at default and largest Dynamic Type.

**Trust**
18. No fake numbers: no invented ratings, user counts, "couples love it" lines, or fake partner activity outside demo mode.
19. Nothing a couple wrote appears on a widget, lock screen, share card or push unless the rule in §9 allows it.
20. No guilt: no copy about what someone didn't do; nothing ever decays or is taken away.

---

## 14. Compliance notes (carried from earlier research, re-checked against this design)

- **Apple 3.1.2(a)** (as recorded in `finch-starterstory.md`): no subscription value gated on check-in counts. Cove growth is free and cosmetic; Plus never depends on nights.
- **Apple 3.1.1:** no paid randomness. Stones are deterministic.
- **Apple 4.5.4:** push only after opt-in; no promotional push (the trial reminder is transactional and promised on screen).
- **Live Activities (4.5.3 and Apple guidance):** only for the waiting state, 8-hour cap, never promotional.
- **Apple 5.1.2(i) / AI consent:** Phase 1 sends nothing to OpenAI (Grow guidance and transcription hidden). If AI returns later, consent is per couple, names the provider, and can be revoked in Settings (`features-add-remove.md` B8).
- **California SB 243:** no chatting character. Otters never talk.
- **Apple 1.2 (user-generated content):** photo drops and promise proofs keep report and delete (existing); blocking is moot inside a couple but "Leave this couple" exists.
- **Apple 3.1.2 subscription disclosures:** price, period, trial length, auto-renew and how to cancel shown on P3 and the abandon sheet; Restore, Terms, Privacy links present.
- **Google Play:** the billed price is the most prominent price ("$29.99 a year" is larger than "$2.50 a month").
- **Transaction abandon offer:** shown once, only on payment-sheet cancel; Superwall notes some apps drew Apple scrutiny for this tactic [S], so keep it single, honest and easy to dismiss.
- **Privacy:** answers never on widgets, share cards or lock screen without both partners' choice; export and delete available in Settings.

---

## 15. Metrics and targets

Measured per user and per couple (a couple is "active" on a day if both opened). Targets are [R]; the benchmark column is the source.

| Metric | Target (first 90 days) | Benchmark |
|---|---|---|
| D1 retention (paired users) | 45% | Family & Relationships average 27.2% (AppsFlyer Q3 2026, via Spreadcast) [T] https://spreadcast.app/resources/app-retention-benchmarks ; Finch 54% (Deconstructor of Fun, in `finch-starterstory.md`) [T] |
| D7 retention | 30% | Family & Relationships 16.5% [T]; Finch 37% [T] |
| D30 retention | 18% | Family & Relationships 9.1% [T]; Flamme says 50%+ after partner nudges [SR] |
| Partner joins within 24 h of invite | 60% | No public benchmark [R]; Flamme partner-to-partner K about 0.5 [SR] |
| First reveal within 48 h of install | 50% of inviters | [R] |
| Nights both answered, per active couple per week | ≥ 4 | [R] |
| New installs that see a paywall in session 1 | ≥ 85% | Superwall: aim 80 to 90%, revenue rises linearly [S] |
| Trial starts per onboarding paywall view | 12% | Superwall 3-screen promise-reminder-offer median 17.8%; all multi-page 9.3%; single-page 6.3% [S: Parizek 2026] |
| Install to trial | 10% | Adapty SOIS 2026 synthesis 11.2% [T, `pricing.md`] |
| Trial to paid (7-day, yearly) | 35% | RevenueCat SOSA 2026: 5 to 9 day median 37.4% [S, `pricing.md`]; Superwall: 7-day trial-to-paid 35% at $100K to $500K tier, 30% at $10K to $100K [S]; Adapty US median 26.2% [S] |
| Day-0 trial cancellations | < 40% | RevenueCat: 39.8% of 7-day trial cancellations happen on day 0 [S, `pricing.md`] |
| Checkout abandonment | < 60% | Superwall: 73% for small apps, 57% at top tier [S] |
| Abandon-offer conversion | 7% of those shown | Superwall: 7.4% (Parizek), range 5 to 22% [S] |
| Download to paid by day 35 | 4% | RevenueCat freemium median 2.1%, top quartile above 4.5%; hard paywall median 10.7% [S, `pricing.md`] |
| Refund rate | < 4% | Superwall cohort control 6.8%, abandon-offer users 3.3% [S] |
| Widget installed by D7 (paired users) | 35% | No public benchmark; Duolingo reports widget users retain better [SR] |
| Notification opt-in | 60% | [R] |

**Events to log** (extend `lib/analytics.ts`; no answer text ever): `onboarding_step_viewed{step}`, `more_of_selected{options}`, `invite_sent{channel}`, `partner_joined{hours_since_invite}`, `answer_sealed{kind, has_photo, has_voice, chars_bucket}`, `swap_used`, `reveal_viewed{night_number}`, `reply_sent{chip}`, `hold_sent`, `drop_sent{type}`, `promise_created{mode}`, `promise_kept`, `paywall_viewed{screen, placement}`, `trial_started{plan}`, `checkout_abandoned`, `abandon_offer_viewed`, `abandon_offer_converted`, `widget_installed{family}`, `notification_permission{granted}`, `export_requested`.

---

## 16. Phased build plan

Sizes are [R] for a cloud coding agent.

### Phase 0: owner, starts now, in parallel (no code)
- Approve the otter direction (or say "keep the fox"; the code plan is the same).
- Run the paid style test with 3 illustrators; pick one; order the model sheet and the Rive rig (§2.3).
- Book a composer for the 12 sounds (§10.8).
- Write the founder note line for P3, or say to omit it.

### Phase 1: "Calm rebuild" (TestFlight-shippable, no commissioned art) · size L

New branch from `cursor/lantern-loft-00c9`. Full brief in `redesign-cloud-brief.md`.

**1. Foundations**
- Add: `constants/theme.ts` (tokens in §10.2 to 10.3, light + dark, `useTheme()`), `constants/type.ts` (§10.1), `lib/motion.ts` (§11.1), `lib/haptics.ts` rewritten to the §10.7 map with a settings switch.
- Fonts: add `@expo-google-fonts/fraunces`; remove Press Start 2P, Nunito, Inter from `app/_layout.tsx` and `package.json` once unused.
- Rewrite `constants/colors.ts` and `constants/tokens.ts` as thin re-exports of `theme.ts` until every import is moved, then delete them.

**2. Delete** (after moving any shared types)
- `app/(onboarding)/quiz.tsx`, `belief.tsx`, `notifications.tsx`, `tutorial.tsx`, `who-pays.tsx`, `pro-preview.tsx`, `building.tsx`, `intro.tsx`, `fox.tsx`, `profile-setup.tsx` (replaced by the new flow), `lib/onboardingQuiz.ts` (+test), `hooks/useOnboardingFunnel.ts`, `assets/images/ob-*`, `tutorial-*`.
- `app/market.tsx`, `app/postcard.tsx`, `lib/economy.ts`, `lib/foxStage.ts`, `lib/loft.ts` (+test), `lib/pixelSprites.ts`, `lib/pixelPalette.ts`, `lib/artManifest.ts`, `components/LanternLoft.tsx`, `components/PixelSprite.tsx`.
- `components/NightFoxArt.tsx`, `components/CoupleCompanion.tsx`, `assets/companion/fox/*`, `hooks/useCompanion.ts`, `lib/companion.ts` (+test).
- `components/StreakFreezeCard.tsx`, `StreakSpotlight.tsx`, `MoonPhaseIndicator.tsx`, `MilestoneBanner.tsx`, `TogetherPointsChip.tsx`, `GrowGuidance.tsx`, `GrowCheckBackCard.tsx`, `GrowthFollowUpCard.tsx`, `GrowthTipCard.tsx`, `SingleNudgeSlot.tsx`, `DateNightSection.tsx`, `GlassCard.tsx`, `StarField.tsx`, `ThinkingOrb.tsx`, `ConfettiBurst.tsx`, `WidgetHomeScreenPreview.tsx` (unless reused for the widget how-to).
- `lib/growth.ts`, `lib/growGuidance.ts`, `lib/growCheckBack.ts`, `lib/nudge.ts` (+test), `hooks/useGrowth.ts`, `hooks/useGrowCheckBack.ts`, `hooks/useNudge.ts`, `lib/streakFreeze.ts` (+test) UI uses, `lib/togetherPoints.ts` UI uses (keep the lib if the server trigger depends on it), `lib/aiConsent.ts` (no AI in Phase 1).
- `app/(app)/list.tsx`, `lib/list.ts` (tables stay).
- `app/reveal.tsx` (reveal moves in-place), `app/(app)/history.tsx`, `app/moment/[date].tsx` (replaced).
- Unlink (keep file): `app/keepsakes.tsx`, `app/know-me.tsx`, `app/weekly-recap.tsx`, `app/drops.tsx` (history of drops moves into Memories filter "Photos" in Phase 2).
- Update `package.json` `test` script to drop deleted tests and add new ones.

**3. Data** (one additive migration `supabase/migrations/20261209000000_one_question.sql`; no drops of old columns or tables)
- `entries`: add `prompt_key text`, `answer text not null default ''`, `answer_photo_path text`, `answer_voice_path text`, `answer_voice_duration_ms integer`. Old `grateful/cute/grow` columns stay for history. Existing reveal RLS and the `submitted` latch apply unchanged. `reaction` stores reply chips as `love | ha | more | same` (old values still render).
- `couple_prompt_swaps (couple_id uuid, date date, prompt_key text, swapped_by uuid, created_at timestamptz, primary key (couple_id, date))` with member-only RLS, and RPC `swap_prompt(p_date date, p_key text)` that refuses if either partner has `submitted` for that date or a swap row exists.
- `profiles`: add `color text`, `otter_fur smallint default 0`, `otter_thing smallint default 0`, `more_of text[] default '{}'`, `living text`.
- `couples`: add `next_together date`. Together-since and anniversary reuse the existing `couple_markers` / anniversary path (check `lib/anniversary.ts`).
- `promises`: add `mode text not null default 'photo' check (mode in ('photo','tick'))`, `timeframe text not null default 'week' check (timeframe in ('week','month','none'))`; ticks reuse `promise_proofs` with a null photo path.
- Holds reuse `drops` with the existing `hug` kind; `send-nudge` copy changes to §9.12.
- Regenerate `types/supabase.ts`.

**4. Logic (pure, tested)**
- `lib/questions.ts`: the 70 prompts (§12), kinds, weekday mapping, per-couple seeded order, specials (first night, full moon, anniversary), swap. Replaces `lib/dailyPrompts.ts` (keep its old pools exported read-only so history can show old questions if `prompt_key` is null).
- `lib/moonPhase.ts`: phase fraction and next full moon.
- `lib/stones.ts`: stones from shared nights (shape, colour, specials), cove growth thresholds (§6.4), week dots.
- `lib/tonightState.ts`: the six card states in §9.3 from (my entry, partner submitted, revealed, paired).
- `lib/replies.ts`: replaces `lib/reactions.ts`.
- `lib/paywall.ts`: trim to the three-screen flow, personalized P3 title, timeline dates, abandon-offer eligibility (once per install).
- `lib/notificationsCopy.ts`: every string in §9.12 in one place.

**5. Screens**
- `app/(app)/_layout.tsx`: three native tabs (Tonight, Memories, Us) with the SF Symbols in §8.
- `app/(app)/index.tsx` rewritten: header, `components/cove/CoveScene.tsx` (Skia stand-in implementing the §11.3 inputs), week dots, `components/tonight/QuestionCard.tsx`, rewind card (stretch), send button, hold gesture, one-time tips.
- `app/answer.tsx` (sheet), `components/tonight/SealButton.tsx` (M3), swap confirm.
- In-place reveal: `components/tonight/Reveal.tsx` (M6), `components/tonight/ReplyChips.tsx`.
- `app/(app)/memories.tsx`, `components/memories/StoneGrid.tsx`, `components/memories/Stone.tsx` (procedural, §10.6), `app/night/[date].tsx` (new and old formats).
- `app/(app)/us.tsx` (replaces `profile.tsx`): couple card, countdown, promises section, Plus row, settings rows; `app/settings/*` screens (notifications by category, reminder time, appearance, haptics, privacy and data with export, couple with leave). Keep delete-account and export flows from `profile.tsx`.
- `app/promises.tsx` restyled + `app/promises/new.tsx` + `app/promises/[id].tsx` with tick mode and "Not this time" archive; remove Embers/Glow from promise rewards.
- `app/send.tsx`: restyled `app/drop.tsx` (photo and note).
- Onboarding: `app/(onboarding)/welcome.tsx`, `name.tsx`, `color.tsx`, `more-of.tsx`, `living.tsx`, `since.tsx`, `auth.tsx` (restyle), `invite.tsx`, `first-question.tsx`, `notify.tsx`, `code.tsx`, `invited.tsx`, `joined.tsx`; `pairing.tsx` logic moved into `invite.tsx` / `code.tsx`.
- `app/(modals)/paywall.tsx` rewritten as P1 to P3 + `components/paywall/AbandonOffer.tsx`; schedule the trial reminder as a local notification on trial start.
- Demo mode (`context/AppContext.tsx`): scripted partner answers the nightly question 20 s after you seal, replies "Love this", accepts promises. Split question/reveal state out of `AppContext.tsx` into `hooks/useTonight.ts` while you're there.

**6. Notifications and widget**
- `services/notifications.ts`: remove streak protection and Grow check-back; add categories, reminder-time setting, quiet hours, trial reminder; copy from `lib/notificationsCopy.ts`.
- `supabase/functions/send-nudge`: new copy for answered/opened/reply/hold/promise.
- `targets/widget`: replace `LunaraStreakWidget` with "Tonight" (small: status line + week dots + pre-rendered stand-in image), keep the latest-drop widget, add lock-screen `accessoryCircular` (two half-moons) and `accessoryRectangular` (status line). App writes `{state, partnerName, weekDots, countdown}` to the App Group.

**7. Docs and guardrails**
- Rewrite `CLAUDE.md` to this spec: three tabs, one question, no currency, tokens only, the §13 checklist, no AI art, no AI copy.
- Add `docs/DESIGN.md` (short: tokens, type, motion, haptics, link to this spec) and `.github/pull_request_template.md` with §13.
- Add `scripts/copy-lint.mjs` (banned words, em dash, "!" in string literals under `app/` and `components/`), and wire it into `npm run lint:copy`.

**Phase 1 exit criteria:** typecheck clean; all `node --test` suites pass; a fresh install can go welcome → invite → first question → paywall → Tonight in demo mode; the partner flow works with `npm run dev:partner`; light and dark screenshots of every new screen in the PR; no import of any deleted file; `rg -n "Embers|Glow|Moon Market|PressStart|Nunito" app components lib` returns nothing user-facing.

### Phase 2: "The otters arrive" · size L (needs Phase 0 art)
- `@rive-app/react-native` (needs a development build and `react-native-nitro-modules` within the peer range `>=0.35.10 <0.38` [S: npm]; verify RN 0.81 compatibility first) and swap `CoveScene` to Rive behind the same props.
- Illustrated cove backgrounds (4 times of day), 12 stones, otter avatars, app icon, onboarding otter maker (fur + one thing).
- Sounds (§10.8) with a Settings switch.
- Live Activity "Waiting for {p}" via `expo-live-activity` (0.4.2 on npm [S]; claims SDK 54 support [T]) or a custom target in `targets/`.
- Weekly recap (`/recap/week/[date]`) with "a line to keep" and share card rendering (`react-native-view-shot` or Skia snapshot); milestone and night-one share cards.
- Doodle drop (Skia canvas, 6 palette colours, 3 brushes) to the widget, free.
- Plus widgets (medium Photo + tonight, Stones); countdown widget.
- Memories search and the "Photos" filter absorbing `app/drops.tsx`.
- App Store screenshots (6.9" and 6.5") from real builds; preview video of the reveal.

### Phase 3: "Seasons" · size M to L
- Full moon events with moonstones (logic shipped in Phase 1 prompts; add the cove moment and push).
- Your year (December) and the Plus year book PDF.
- Cove seasons by hemisphere; Plus cove sets.
- Plus question packs (4 × 24 prompts, human-written).
- Apple retention messaging and a winback paywall (W8).
- Android home-screen widget.
- Consider AI only if couples ask for it, behind per-couple consent.

---

## 17. Manual steps for the owner

1. **Decide:** otters (recommended) or keep the fox.
2. **Art:** run the style test and commission (§2.3). Budget roughly $2,000 to $5,000 [R].
3. **App Store Connect / RevenueCat:** confirm the existing products are live: `lunara_premium_yearly` ($29.99, 7-day free trial), `lunara_premium_weekly` ($2.99, no trial), and the first-year $19.99 product used by `decline_offer`. Add `lunara_premium_yearly` as the default package in the RevenueCat offering; remove `price_arm`/`trial_arm` metadata so the app shows one layout.
4. **Supabase:** apply migrations in order after `20261208000000_embers_promises_unpair.sql`: then `20261209000000_one_question.sql`. Deploy the updated `send-nudge` function.
5. **Build:** run `npm run build:preview` (or `eas build --profile preview --platform ios`) and submit to TestFlight with your Apple account; I can't sign into App Store Connect or EAS for you. Apple Team ID and app ID are still needed.
6. **Copy:** approve or write the founder line on P3; approve the welcome line about otters.
7. **Privacy labels:** update the App Store privacy details to drop "data shared with third-party AI" for Phase 1 if nothing else uses OpenAI.
8. **Universal links (later):** invites use `lunara://join/<code>` today because there is no domain (`lib/inviteLinks.ts`). Buying a domain and hosting `apple-app-site-association` would let links open the App Store when the app isn't installed.

---

## 18. Sources (this session)

**Couples research**
- Gottman Institute, "Turn Towards Instead of Away": https://www.gottman.com/blog/turn-toward-instead-of-away/ [S]
- Gottman, *The New Marriage Clinic* excerpt (130 newlywed couples, 86% vs 33%): https://www.collegesidekick.com/study-docs/16291697 [S]
- CNBC, Gottmans on turning toward, 2022-11-11: https://www.cnbc.com/make-it/2022/11/11/the-no-relationship-hack-according-to-psychologists-who-have-been-married-for-35-years.html [S]
- Gable, Reis, Impett & Asher 2004: https://pubmed.ncbi.nlm.nih.gov/15301629/ [T]
- Algoe, Fredrickson & Gable 2013: https://doi.org/10.1037/a0032701 [T]; Algoe 2012: https://doi.org/10.1111/j.1751-9004.2012.00439.x [T]
- Aron et al. 2000: https://pubmed.ncbi.nlm.nih.gov/10707334/ [T]; Tomlinson et al. 2019: https://journals.sagepub.com/doi/10.1177/0265407518801095 [T]
- Seattle Aquarium, sea otter: https://www.seattleaquarium.org/animal/sea-otter/ [T]; Monterey Bay Aquarium: https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/sea-otter [T]

**Reviews and Reddit**
- Paired reviews and prices (apppricer, Nov 2026): https://apppricer.com/app/1469609343 [S]
- Unstar, couples apps 1 to 3 star analysis, 2026-06-27: https://unstar.app/blog/paired-lasting-love-nudge-evergreen-cupla-couples-apps-ranked-2026 [S]
- Flamme reviews and prices (apppricer, Dec 2026): https://apppricer.com/app/1583601044 [S]
- Pengu negative reviews: https://appsupports.co/6462927800/friends-pengu-bao-mellow/negative-reviews [S]
- Pookie teardown (Airbridge, 2026-10-19): https://www.airbridge.io/en/app-revenue/pookie [T]
- r/LDR "Best app for LDR", 2026-06-15: https://www.reddit.com/r/LDR/comments/1u6g1r7/best_app_for_ldr/ [S]
- r/LongDistance "Apps for Long Distance Couples???", 2023: https://www.reddit.com/r/LongDistance/comments/14pv78p/apps_for_long_distance_couples/ [S]
- r/LongDistance "Do not trust the Between app": https://www.reddit.com/r/LongDistance/comments/1nqfmam/do_not_trust_the_between_app_they_just/ [S]
- Money Today on Between data loss, 2025-10-02: https://www.mt.co.kr/society/2025/10/02/2025100205021387556 [T]
- I Choose You, LDR apps compared (Dec 2026): https://ichooseyou.app/best-long-distance-relationship-apps/ [S]
- Phorb, LDR apps compared (Nov 2026): https://phorb.app/long-distance-relationship-apps [S]

**Starter Story and indie apps**
- Starter Story, FurTwo profile: https://www.starterstory.com/businesses/furtwo [S, AI-compiled by Starter Story]
- Starter Story, Flamme: https://www.starterstory.com/stories/the-exact-system-i-used-to-build-a-10k-month-app (via `finch-starterstory.md`)
- Other Starter Story cases: `finch-starterstory.md` §4

**Superwall and monetization**
- Superwall, "State of App Monetization 2026", 2026-11-16: https://superwall.com/blog/state-of-app-monetization-2026 [S]
- Michal Parizek, "The Anatomy of the Best-Performing Onboarding Paywalls", 2026-10-27: https://thepaywallindex.substack.com/p/the-anatomy-of-the-best-performing [S]
- Superwall, multi-page onboarding paywalls +37%: https://superwall.com/blog/new-postmulti-page-onboarding-paywalls-convert-37-better-than-single-page-heres-why [S]
- Superwall, two paywall trends (multi-page, design your trial): https://superwall.com/blog/two-paywall-trends-driving-arpu-gains/ [S]
- Superwall, 3 proven experiments (trial timeline): https://superwall.com/blog/3-proven-paywall-and-pricing-experiments-to-boost-indie-app-revenue [S]
- Superwall, Paywall Growth Lever Framework: https://superwall.com/blog/the-paywall-growth-lever-framework-how-to-build-smarter-experiments-faster [S]
- Superwall, transaction abandon case study (18 apps): https://superwall.com/blog/17-revenue-boost-with-transaction-abandon-paywalls-a-case-study [S]
- Superwall, transaction abandon recap: https://superwall.com/blog/growth-sessions-transaction-abandon-recap/ [S]
- GTM Sauce, 80 to 90% paywall exposure: https://gtmsauce.com/tactics/make-sure-80-90-percent-of-new-users-see-a-paywall-in-their-first-session [S]
- RevenueCat and Adapty figures: see `pricing.md` §3

**Benchmarks**
- Spreadcast, retention benchmarks (AppsFlyer Q3 2026 rows): https://spreadcast.app/resources/app-retention-benchmarks [T]

**Visual references** (iTunes lookup API, 2026-12-07; files in `redesign-refs/`)
- How We Feel https://apps.apple.com/us/app/how-we-feel/id1562706384 · Locket https://apps.apple.com/us/app/locket-widget/id1600525061 · Finch id1528595748 · Gentler Streak https://apps.apple.com/us/app/gentler-streak-workout-tracker/id1576857102 · Opal https://apps.apple.com/us/app/opal-screen-time-control/id1497465230 · (Not Boring) Weather https://apps.apple.com/us/app/not-boring-weather/id1531063436 · Duolingo https://apps.apple.com/us/app/duolingo-learn-languages/id570060128 · Headspace https://apps.apple.com/us/app/headspace-sleep-meditation/id493145008 · Paired https://apps.apple.com/us/app/paired-couples-relationship/id1469609343

**Packages** (npm, 2026-12-07) [S]: `@expo-google-fonts/fraunces` 0.4.1; `@rive-app/react-native` 0.5.20 (peer `react-native-nitro-modules >=0.35.10 <0.38`); `expo-live-activity` 0.4.2.
