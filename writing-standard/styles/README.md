# Style profiles

One file per animation style, named as the scene spec's `video.style`. Built 2026-12-05 from the creator research in
`/Users/dairosilvaboldescu/AI Automation/style-research/` (reports and evidence per style). Status of every profile:
**draft, not yet tested on a rendered video.**

## How a profile relates to the master standard

The master standard (`STANDARD.md`) always applies. A profile adds to it and never loosens it.

| Layer | When it applies | What it may set |
|---|---|---|
| `comparison` | Now, including the eight-style comparison, where story, script, narration and captions are identical for every style | Visual look, caption styling (not caption text or timing), music and sound effects, editing rhythm |
| `production` | Later, once a style gets its own scripts | Story shape, runtime, voice pace. Anything that differs from the standard is listed under `proposals_for_owner` and is **not active** until the owner accepts it |
| `checks` | Read by `tools/spec_qc.py` | Machine checks; a value looser than the standard is ignored |
| `human_checklist` | Before a video of this style is approved | What a person must look at, because a script cannot |

Shared decisions for the comparison (all eight styles):
- One narration, one voice, one set of captions, in the standard's caption band (y 1060-1240). Captions were first
  broken into **1-2 words** (the strictest style, stick-figure, allows 2). On the measured bm_george take that left
  captions under the 0.3 s minimum, so the owner approved a shared set of **1-4 words, 18 characters at most** on
  2026-12-07 (`captions.breaks` in the Gas and Hail specs). The stick-figure engine was patched on 2026-12-08 to show
  that set as written, with emphasis in one accent colour and captions in the band (`web/breaks.js`, written by
  `tools/stickfig_breaks.py`; 2026-12-08/09; tested on the caption code, not yet in a real render). Since 2026-12-09 the stick-figure profile allows 4 words when a spec has `captions.breaks` and 2 without (`caption_max_words_without_breaks`, checked by `tools/spec_qc.py`), so both specs pass.
- Runtime 35-45 s. The research places every style's proven length either side of this window (voxel, 3D and
  low-poly hits are shorter; Kurzgesagt, stick-figure and motion-graphics hits are longer), so the window is a fair
  middle for a like-for-like comparison. It is not evidence that any style is best at that length. (Comparison only: production has had no fixed length since 2026-12-20, `STANDARD.md` section 4.)
- Planning rate stays at the owner's 2.7 words per second of runtime.

## Run the checks

    python3 tools/spec_qc.py <spec.json> [--words <voice.words.json>] [--duration <seconds>]

## Ninth style: roblox-in-this-town (added 2026-12-09)
`roblox-in-this-town.json`, built from the installed skill `~/.claude/skills/roblox-in-this-town` (laSenu, commit b135266,
MIT). The skill's own files are the authority; the profile only maps them onto these checks. Its narration always opens
with "In this town" (owner), so it cannot share the eight styles' narration word for word: draft scripts keep the Gas
and Hail facts and wording and add the opener (`scripts/*/roblox-in-this-town/script.draft.txt`, not approved).
**Withdrawn 2026-12-09 (owner):** this style gets its own fictional rule-world stories, not Gas and Hail; the two
drafts are kept but not used.
Voice: Qwen3-TTS clone of the owner's ElevenLabs reference, separate from bm_george. Not yet rendered.
