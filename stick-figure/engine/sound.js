// ---------- sound cues (StickFolkFacts, shorts-factory 2026-12-19) ----------
// Call these at the top level of shots.js (not inside draw). stick-figure/mix.cjs synthesises every sound in code.
//   sfx('soft_pop', wt(3, 2), .3)       one sound effect at a time in seconds; gain .2 to .4 (capped 6 dB under the voice)
//   bed('wind_soft', S[2], S[4], .15)   an ambience bed from t0 to t1; gain .1 to .2
//   tension(S[3], S[5])                 the music turns tense (A minor, ostinato) between these times; at most once
// Whip transitions get a whoosh automatically. The music is the approved plucked underscore, ducked under the voice;
// it releases on the last line. Names: `node stick-figure/mix.cjs names`.
const CUES = [], BEDS = [], MUSIC = { tense: null };
const sfx = (name, t, gain = .3) => { CUES.push({ name, t: +t, gain }); };
const bed = (name, t0, t1, gain = .15) => { BEDS.push({ name, t0: +t0, t1: +t1, gain }); };
const tension = (t0, t1) => { MUSIC.tense = [+t0, +t1]; };
