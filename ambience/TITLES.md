# Poly Jitter: titles and descriptions

Permanent rules from the owner, 2027-01-02. For Poly Jitter only; no other channel uses them.
Poly Jitter is a collection of different peaceful worlds. Each video has its own place and its own voice, and still belongs to the same quiet channel.

**The test:** someone who reads the title and description should feel that a person who loves this small place wrote them. Natural writing comes before search words.

## When
Write them **after the film is finished**, while looking at its final pictures and with its sound list (`SCENES` in `sound.py`) and music mood open. The first idea does not count, only what is really in the film: place, weather, time of day, sounds, music. Then set `written_after` in `videos/SLUG.json` to the run number of that film. Without the right number the upload step refuses.

## Title
`a scene you can step into.. 1 hour of the main sounds and the music`

- Lower case, calm, two dots, the real length, at most 100 letters. The first 50 letters must work alone, because phones cut the rest.
- The first half puts the reader inside the place: a moment, not a category. "snowed in at the cabin" says more than "cozy winter cabin ambience".
- The second half says plainly what one hears. Name only sounds that are in the film.
- Curious is fine, clickbait is not. No exaggeration.
- The order is a habit, not a law. When another wording is more natural, use it, but keep the two dots and the length.
- No second half may be the same as on another video.

Examples from the owner:
- `a quiet winter night in the cabin.. 1 hour of fireplace sounds and relaxing music`
- `the last train around the lake.. 1 hour of night train, rain and quiet music`
- `alone at the lighthouse.. 1 hour of ocean waves, storm sounds and ambient music`
- `a rainy evening at the harbour café.. 1 hour of cosy café ambience`

## 4K (owner, 2027-01-02: "If videos are 4k. Also mention that in title or description. But dont put 4k in every title.")
- Say 4K only when the film is 4K **and YouTube already offers 2160p** for it. A 4K render alone is not enough. Never for a 1080p film.
- The description carries it, in a natural sentence ("enjoy this cosy low-poly world in 4K"). A title may end with ` (4K)`, but not on every video. No big 4K label on the thumbnail.
- The upload step adds this line to the description of every 4K film by itself: "For the best viewing experience, select 2160p (4K) in video quality settings." Keep it out of `videos/SLUG.json`, and never put it in a title.
- A new upload is private or scheduled, so YouTube has time to make 2160p. Before the video is shared or promoted as 4K, check that 2160p is there. Do not delay publishing because YouTube does not pick 4K by itself for every viewer.
- Our upload key cannot edit text after the upload. A `(4K)` in a title is added in Studio, signed in as Poly Jitter, once 2160p shows.
- The upload step refuses "4K" when the film is narrower than 3840.

## Description
1. Two or three sentences about the place, like a small invitation. Use things that are really in the picture: whose coat is drying, what is on the table, who took the good chair.
2. What one hears, in one short sentence.
3. What it suits: sleeping, reading, studying, working, resting. Pick what fits this place.
4. 2 to 5 hashtags.

Parts 2 and 3 may be one sentence, may change places, and must not sound the same every week.
No credits, no sources, nothing about how the picture or the music was made. Never "no AI", "human made" or a made-up personal story of the maker.

## How it should sound
- Warm, simple, a little understated. Short words. At most one adjective for a thing.
- One odd, exact detail beats three moods.
- Do not explain what the viewer sees and hears anyway.
- Change the rhythm: one video may start with the weather, the next with an object, the next with who just left.
- Not allowed (the upload step checks the worst ones): immerse yourself, escape into, experience the magic, unwind in serenity, let the … wash over you, transport you, step into a world, whisk away, nestled, tranquil, haven, oasis, tapestry, symphony of, "whether you're … or …", "not just … but …", lists of three adjectives, long dashes, exclamation marks, emoji.

| machine | person |
|---|---|
| Immerse yourself in the tranquil beauty of a cozy winter cabin nestled in the snow. | It has been snowing since lunch and nobody is going anywhere. |
| Let the soothing sounds of rain wash over you as you unwind. | Rain on the glass, wheels on the rails. |
| Perfect for sleep, study, relaxation, meditation, focus and stress relief! | Good for getting through a few chapters. |

## Check before it is used
1. `python3 ambience/upload.py text SLUG` shows the text and refuses what breaks a fixed rule: capitals, dots, length, hashtags, worn-out phrases, a sound in the title that is not in the film, five words in a row taken from another video, the same second half.
2. Give a fresh agent the final pictures, the sound list, this text and the texts of the last four videos. Ask: is anything said that is not there? Which words sound like an advert or a machine? Does it repeat the others? Rewrite until the answers are no, none, no.
