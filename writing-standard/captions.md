# Captions, labels and in-scene text

Part of the [master standard](STANDARD.md). Many viewers watch with the sound off or half-listening. For them the captions are the narration. They are written, broken and timed with the same care as the script.

## 1. Three kinds of text

| | Narration captions | On-screen labels | In-scene text |
|---|---|---|---|
| What it is | The narrator's words, shown as they are spoken | Text added over the picture that the narrator does not say | Text that belongs to the drawn world: a sign, a stamp, a screen |
| Job | Carry the story for the eye | Add a name, a place, a date, a number or a source | Make the world believable |
| Wording | Exactly the narration | 3 words and 28 characters at most | 3 words at most |
| Timing | From real word timings | Anchored to the word that names the thing; on screen 1.5 s or more | Visible as long as the object is |
| Position | Fixed caption band | Inside the safe box, above the caption band, off the action | On its object |
| How many | Always on while someone speaks | One at a time, two per scene at most, none in the first 1.0 s | As few as the scene needs |
| Specified in | `captions` in the scene spec | `labels` in each scene | The entity's `description` |

A caption never does a label's job, and a label never repeats the caption that is on screen with it.

## 2. What a caption says

- **Word for word.** Captions match the narration exactly. No paraphrase, no trimming.
- **The only allowed differences** are listed as `swaps` in the scene spec: a spelled-out number shown as digits, a symbol for a unit.
- **Numbers:** one to ten as words, 11 and above as digits. Years, measurements and anything with a unit are always digits ("38 minutes", "1955"). Netflix's English style guide uses the same split, with zero to ten written out [Netflix style].
- **Case:** sentence case. A capital at the start of each sentence and on names. Never all capitals.
- **Punctuation:** drop full stops and commas at the end of a caption. Keep apostrophes, hyphens inside words, question marks and digits.
- **No emoji, no symbols for emotion.**

## 3. Where to break

A caption is a phrase, not a slice of N words. Rules in order of priority; when two conflict, the higher one wins.

1. **Never cross a sentence end.** A caption belongs to one line.
2. **A reveal word starts its own caption,** so it appears when it is spoken and not before. A script has at most two reveal words: the turn and the payoff.
3. **Keep units together.** Never split an article from its noun, an adjective from its noun, a first name from a surname, a number from its unit, "to" from its verb, or a verb from its helper or its "not".
4. **Break after punctuation, and before a joining word or a preposition** (and, but, so, of, in, on, under, with).
5. **Do not end a caption on a small word** (a, an, the, of, to, and, in, on, as).
6. **Balance.** Avoid a four-word caption next to a one-word caption unless rule 2 asks for it.

Rules 3 and 4 follow the line-break rules professional subtitlers use [Netflix style]. Rules 1, 2, 5 and 6 are ours.

## 4. How much per caption

| Limit | Value |
|---|---|
| Words | 4 at most. Usually 2 or 3 |
| Characters, with spaces | 18 at most |
| Lines | 1 |
| Shortest time on screen | 0.3 s (9 frames). Anything shorter merges with its neighbour |
| Longest time on screen | 2.0 s. Longer means there is a pause: clear the caption |

A check, not a rule: Netflix caps adult subtitles at 20 characters per second [Netflix style]. If a caption's characters divided by its time on screen is well above that, the voice is rushing or the caption is too full.

## 5. Timing from real audio

Final captions are timed from the word-level timings of the real voice take. Timings estimated from word counts are for previews only.

- **Input:** the words file from the project's alignment tool, a list of `{"w": word, "s": start, "e": end}` in seconds. Starts are measured. Ends are inferred by that tool and capped at 1.2 s after the start, so trust starts more than ends (`../animation-style-tests/REPO-INSPECTION.md`).
- **In:** the start of the caption's first word, rounded down to a frame (30 fps). Never late. Netflix asks for the in-time on the first frame of audio or within one or two frames of it [Netflix timing].
- **Out, inside a sentence:** the in-time of the next caption. No gap and no flicker.
- **Out, at a sentence end:** the last word's end plus 0.15 s, or the next caption's in-time, whichever comes first.
- **During a pause** longer than 0.6 s: the caption clears 0.3 s after its last word. Silence has no caption.
- **At a scene cut:** a caption should not hang across a cut. Scene starts are anchored to words, so place the cut on a caption boundary. Move the cut, not the caption.
- **After any change to the voice take,** rebuild captions from the new words file. Never nudge old timings by hand.

## 6. Safe areas for 9:16

Frame: 1080 x 1920. Platform buttons, names and descriptions sit on top of the video. Text placed under them is lost.

**What the platforms publish (all for ads; opened 2026-12-05):**

| Platform | Keep clear | In pixels at 1080 x 1920 | Source |
|---|---|---|---|
| YouTube (vertical video ads, which run in Shorts) | 288 top, 672 bottom, 48 left, 192 right | Safe area x 48 to 888, y 288 to 1248 | Google's "Universal Video Ad Safe Zones" diagram [Google PDF] |
| Instagram and Facebook Reels | 14% top, 35% bottom, 6% each side | 269 top, 672 bottom, 65 each side | Meta ads guide for Reels; Meta's developer page repeats the 35% bottom [Meta guide], [Meta dev] |
| TikTok | No figures in text. TikTok says the safe zone depends on the video's shape and the length of the post caption, and offers template files to download | Not verified | TikTok ads help [TikTok] |

**Our safe box is the overlap of the two sets we could verify: x 65 to 888, y 288 to 1248.**

| Zone | Pixels | What goes there |
|---|---|---|
| Full frame | 0 to 1080, 0 to 1920 | Background art only |
| Safe box | x 65 to 888, y 288 to 1248 | All text and everything the viewer must see |
| Label zone | y 300 to 460 by default, or beside the object | Labels |
| Action zone | y 330 to 1040 | The subject and the point of action |
| Caption band | y 1060 to 1240, centred on x 540, 690 px wide at most | Narration captions |

**Read this before trusting the box.**

- All published figures are for ads, which carry extra buttons. No platform page we opened gives figures for ordinary posts. Ordinary posts probably allow more room; we could not confirm how much.
- Google's own diagram notes that screens vary and that some elements may still be cut off on some devices.
- TikTok's numbers are unverified. Third-party sites give figures that disagree with each other, so none is used here.
- The engine's current defaults differ. The repository's contact sheet marks an Instagram safe area of x 100 to 980, y 220 to 1500, and three of its styles place captions at y 1272, 1345 and 1408, all below our 1248 line (`../animation-style-tests/REPO-INSPECTION.md`). Until a real test settles it, use the stricter box above.
- **The test that settles it:** the owner uploads one unlisted or private test video with a pixel grid to each platform and screenshots it on a phone. Record the result in [`knowledge-base.md`](knowledge-base.md), Calibration, and update this section.

## 7. Emphasis

Emphasis in captions gives the eye what a synthetic voice cannot give the ear ([`narration.md`](narration.md), section 8).

- **One emphasised word per line at most. Eight per video at most.**
- **Emphasise the word that carries the new information:** a noun, a number, a name, the turn, the payoff. Never an article, a preposition, an adverb or an intensifier.
- **The payoff word is always emphasised.**
- **One treatment for the whole video:** one accent colour, and at most a small scale-up. No shake, flash, emoji or font change.
- **Never two emphasised words side by side.**
- **Test:** read only the emphasised words in order. They should sketch the story. In the worked example: burr, hooks, loop, Velcro.

## 8. Consistency

- One font, weight, size, colour, outline, case, position and entry animation for every caption in a video, and across the channel.
- Captions do not move to avoid something in the picture. The picture is framed to leave the caption band clear ([`handoff-format.md`](handoff-format.md)).
- Labels share one style, clearly different from captions (smaller, different weight or a plain backing).
- Spell a name the same way in the narration, the caption, the label and the ledger.

## 9. What text must never cover

- The face or eyes of the character in focus.
- The point of action: the place where the visible change happens.
- A label, or in-scene text that has to be read.
- The reveal object at the moment of the reveal.
- Another caption or label.

And text never sits outside the safe box.

## 10. Rules for labels and in-scene text

**Labels**

- Use a label to add what the narration leaves out or what the ear cannot catch: an unfamiliar name's spelling, a place, a date, an exact figure, a source ("Drew et al., 2013").
- Labels are how we keep commitment 1 of the standard (named and checkable) without spending narration words.
- Every label is a factual claim. It needs a ledger row like any narrated fact.
- A label appears on the word that names its subject and stays 1.5 s or more.
- Never a joke, a comment or a second narration.

**In-scene text**

- It must be accurate. A stamp reading "1955" is a claim that needs the ledger.
- If it matters, it is readable for 1.0 s or more and the narration also says it. If it does not matter, make it clearly unreadable rather than half-readable.
- No real brand names or logos.
- Essential information is never carried by in-scene text alone.

## 11. Worked example

Lines from [`scene-spec.example.json`](scene-spec.example.json). Emphasised words are in capitals here only to mark them.

| Line | Narration | Captions |
|---|---|---|
| L01 | The strap on a child's shoe began as a burr stuck in a dog's fur. | The strap / on a child's shoe / began as a BURR / stuck / in a dog's fur |
| L04 | He put one under a microscope. | He put one / under a microscope |
| L05 | It was covered in hundreds of tiny hooks. | It was covered / in hundreds / of tiny HOOKS |
| L10 | He joined the French words for velvet and hook, and called it Velcro. | He joined / the French words / for velvet / and hook / and called it / VELCRO |

Why: in L01 "on a child's shoe" keeps the article and the owner with the noun (rule 3) and fits 18 characters. "stuck" stands alone so that the next caption does not end on "in" (rule 5). In L10 "Velcro" is a reveal word, so it gets its own caption (rule 2) and appears on the beat it is spoken. The label "velours + crochet" is on screen from "French" to "called", in the label zone, and gives the eye the two words the narrator does not attempt to pronounce.

## 12. What to file

`06-narration-captions.md` in the script folder holds one row per line: line id, narration, caption breaks, emphasised word, reveal word if any, labels with their anchor word, and in-scene text. It also lists the `swaps`. The same choices go into `captions` and `labels` in `scene-spec.json`.

## Sources

Opened 2026-12-05.

- [Google PDF] Google, "Universal Video Ad Safe Zones" (figures read from the vertical diagram): https://services.google.com/fh/files/misc/universalsafezones-youtube.pdf
- Google Ads Help, "Use square and vertical video to engage mobile customers" (says vertical ads can show in Shorts and points to the same diagram): https://support.google.com/google-ads/answer/9128498?hl=en
- [Meta guide] Meta ads guide, Instagram Reels video (served to us in Danish; figures 14%, 35%, 6%): https://www.facebook.com/business/ads-guide/update/video/instagram-reels
- [Meta dev] Meta for Developers, Reels ads (bottom 35%): https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/reels-ads
- [TikTok] TikTok Business Help Center, auction in-feed ads: https://ads.tiktok.com/help/article/tiktok-auction-in-feed-ads?lang=en
- [Netflix style] Netflix, English Timed Text Style Guide (42 characters per line, 20 characters per second for adults, line-break rules, numbers): https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-Timed-Text-Style-Guide
- [Netflix timing] Netflix, Subtitle Timing Guidelines: https://partnerhelp.netflixstudios.com/hc/en-us/articles/360051554394-Timed-Text-Style-Guide-Subtitle-Timing-Guidelines
- Engine facts (words file format, inferred word ends, current caption positions): `/Users/dairosilvaboldescu/AI Automation/animation-style-tests/REPO-INSPECTION.md`, read 2026-12-05.

Not verified: the BBC subtitle guidelines (the page could not be opened), TikTok's template files (not downloaded), and safe areas for ordinary, non-ad posts on any platform. The word, character and duration limits in section 4 are our choices, not platform rules.
