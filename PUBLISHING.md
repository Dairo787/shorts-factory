# Automatic posting and analytics: one-time setup (owner)

Videos post to YouTube Shorts, Instagram Reels and TikTok from GitHub Actions, with the Mac off:
`.github/workflows/publish.yml` (code: `agents/publish.py`). A daily job, `.github/workflows/metrics.yml`
(code: `agents/metrics.py`), stores each video's real numbers at 48 h, 7 d and 28 d in `performance/videos.jsonl`.

- YouTube and Instagram: their own free official APIs.
- TikTok: through Zernio. TikTok lets only audited apps post publicly, and Zernio's app is audited. Zernio also returns TikTok numbers, included in its price.

Rules:
- Every login, consent screen, app and payment is yours, in your own browser.
- Tokens go straight from the script into GitHub secrets. Never paste a token into a chat.
- Claude never types passwords or keys, and never presses Allow for you.

## The channels

| Style id | Channel | Posts automatically |
|---|---|---|
| `stick-figure` | StickFolkFacts | yes |
| `kurzgesagt` | Explainer Atlas | yes |
| `motion-graphics` | InfoMotion Daily | yes |
| `minecraft` | Cubic Curious | yes |
| `dan-koe` | Glow of Wealth | yes |
| `minimalistic-graphics` | WireFocus | yes |
| `low-poly` | Poly Jitter | not yet (connected, `live: false` until you approve) |
| `roblox-in-this-town` | BloxTown | not yet (connected, `live: false` until you approve) |
| `zach-3d-films` | Zany Experiments | never automatically (`auto_publish: false`); it can be connected |

A channel posts only if `agents/channels.json` has both `"auto_publish": true` and `"live": true`. Connecting a channel never posts anything.

Run the Terminal commands from this folder:
```
cd "/Users/dairosilvaboldescu/AI Automation/shorts-factory"
```

## 1. YouTube (about 15 minutes, then 1 minute per channel)
1. Go to https://console.cloud.google.com. Create a project named `shorts-publisher`. It is free, and no billing is needed.
2. **APIs & Services → Library**: enable **YouTube Data API v3**. Then also enable **YouTube Analytics API** (for the numbers).
3. **Google Auth Platform** (the OAuth consent screen):
   - Choose External. App name: `shorts-publisher`. Use your email as the support and developer contact.
   - Under **Audience**, press **Publish app**, so the status is **In production**. In "Testing", the connection stops after 7 days.
4. **Clients → Create client → Desktop app**. Download the JSON and save it as `~/Downloads/client_secret.json`.
5. For each channel, run its line. In the browser, pick that channel's YouTube account.
   - Google warns that the app is unverified. Press **Advanced → Go to shorts-publisher**. That warning is normal for your own app.
   - Tick every box Google shows (upload, read, analytics).
```
python3 agents/publish.py yt-connect stick-figure
python3 agents/publish.py yt-connect kurzgesagt
python3 agents/publish.py yt-connect motion-graphics
python3 agents/publish.py yt-connect minecraft
python3 agents/publish.py yt-connect dan-koe
python3 agents/publish.py yt-connect minimalistic-graphics
python3 agents/publish.py yt-connect low-poly
python3 agents/publish.py yt-connect roblox-in-this-town
python3 agents/publish.py yt-connect zach-3d-films
```
Each line prints the channel it connected to. If it is the wrong one, run the same line again.

Limits (Google's docs, checked 2026-12-21): 100 uploads a day per project, at no cost. No audit is needed to upload public videos.

## 2. Instagram (about 30 minutes, then 2 minutes per account)
1. Each Instagram account must be a **Professional account** (Creator or Business). In the app: Settings → Account type and tools.
2. Go to https://developers.facebook.com → My Apps → **Create app**.
   - Use case: **Manage messaging & content on Instagram**. Name it `shorts-publisher`.
3. In the app's Instagram use case, make sure these permissions are added:
   - `instagram_business_basic`
   - `instagram_business_content_publish`
   - `instagram_business_manage_insights` (for the numbers)
4. **App roles → Roles → Add people → Instagram Tester**. Add each account's username.
   - Then accept each invite: log in to instagram.com as that account → Settings → **Apps and websites → Tester invites** → Accept.
5. In the app: **Instagram → API setup with Instagram login → Generate access tokens**. Add each account.
   - Next to the account, press **Generate token** and copy it.
   - Run the matching line. It asks you to paste the token and shows nothing while you paste.
```
python3 agents/publish.py ig-connect stick-figure
python3 agents/publish.py ig-connect kurzgesagt
python3 agents/publish.py ig-connect motion-graphics
python3 agents/publish.py ig-connect minecraft
python3 agents/publish.py ig-connect dan-koe
python3 agents/publish.py ig-connect minimalistic-graphics
python3 agents/publish.py ig-connect low-poly
python3 agents/publish.py ig-connect roblox-in-this-town
python3 agents/publish.py ig-connect zach-3d-films
```
Each line prints the account it connected to.

## 3. GitHub (5 minutes, once; needed for Instagram)
Instagram fetches each video from a public link. Its tokens are also renewed every Monday (`ig-refresh.yml`). Both need a GitHub token:
1. The public repo for short-lived video links already exists: `Dairo787/shorts-public`. Each file is deleted right after posting.
2. Make a fine-grained personal access token at https://github.com/settings/personal-access-tokens → **Generate new token**.
   - Name: `shorts-publisher`. Expiration: as long as allowed.
   - Repositories: **shorts-factory** and **shorts-public**.
   - Permissions: **Contents: Read and write** and **Secrets: Read and write**.
3. Store it (paste it when asked):
```
~/.local/bin/gh secret set GH_PAT -R Dairo787/shorts-factory
```

## 4. TikTok through Zernio (about 20 minutes)
Zernio charges per connected account (zernio.com/pricing, checked 2026-12-21): the first 2 are free, accounts 3 to 10 cost $6 a month each. Analytics is included.
- 6 accounts = $24 a month. This is the amount you approved on 2026-12-19.
- All 6 auto-posting channels plus Poly Jitter and BloxTown = 8 accounts = $36 a month. This needs your OK first.

Steps:
1. Sign up at https://zernio.com. Add a card only when Zernio asks, at the 3rd account.
2. Connect each TikTok account. Log in to each one in your browser when Zernio asks.
3. Create an API key in Zernio's settings and store it (paste it when asked):
```
~/.local/bin/gh secret set ZERNIO_API_KEY -R Dairo787/shorts-factory
```
4. Tell Claude. Claude runs the `zernio-accounts` workflow and puts each account's id into `agents/channels.json` (ids are not secret).

## After setup: checks
For each connected channel and platform, Claude:
1. Checks the token works: a **private** YouTube test upload (only you can see it), or reading the account's name.
2. Posts nothing public until you approve that specific post in chat.
3. Tests the render → publish chain on one approved video first.

## Analytics (`metrics.yml`, daily at 07:23 UTC)
- Every post is logged in `publish/log.jsonl` (platform, id, link, time, video length).
- Each day `agents/metrics.py` checks which posts are 48 h, 7 d or 28 d old. For each one it appends one line per platform to `performance/videos.jsonl`, in the format of `writing-standard/performance-review.md` (section 7).
- Sources:
  - YouTube: Analytics API (views, engaged views, average view duration and percentage, likes, comments, shares, subscribers gained) plus the Data API counters.
  - Instagram: media insights (views, reach, likes, comments, shares, saves, average watch time).
  - TikTok: Zernio analytics (views, likes, comments, shares).
- Only numbers an API returned are stored. Anything missing is `null`; nothing is estimated. The platform's own numbers are kept as returned in `platform_metrics`.
- YouTube and Instagram can be a day or two late with numbers. A snapshot then waits for the next run, inside a fixed window (48 h: up to 96 h; 7 d: up to 10 days; 28 d: up to 35 days). The real age is stored as `age_h`. A missed window is skipped, never filled in later.
- "Stayed to watch" and the retention curve are not in the API answers we use. They stay a manual YouTube Studio reading (`08-performance.md`).

## Where the videos are (GitHub Releases)
- Every video has exactly **one** release, tag `<style>--<slug>` (e.g. `stick-figure--the-emu-war`), made by `agents/release.py`. Title: `<channel> · <video title>`.
- The release notes start with the status: **Posts automatically** (channel live), **Waiting for your approval** (not live yet) or **Post it yourself**. Then come the caption and sources.
- A re-render replaces the files on the same release; it never adds a copy.
- `publish.yml` finds a video by style and slug alone (its `tag` input may stay empty).
- A manual render run never posts unless its `post` input (or `publish` for motion-graphics) is set.
