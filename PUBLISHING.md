# Connecting the channels: your step-by-step guide

This guide connects every AI Town channel, in this order: **YouTube**, then **Instagram**, then **TikTok**. After that, videos post by themselves from GitHub, with your Mac off.

Do one step, tell Claude **"done"** (plus what the step says to send), and Claude gives you the next one.

**Safety rules:**
- Every login, every "Allow" button and every payment is yours, in your own browser.
- **Never paste a password, key or token into the chat.** Tokens go only into the Terminal commands below, which store them straight in GitHub.
- Connecting a channel never posts anything.

**Where to run the Terminal commands:** open Terminal and run this first, every time:
```
cd "/Users/dairosilvaboldescu/AI Automation/shorts-factory-setup"
```

## The channels

| Code name | Channel | YouTube + Instagram | TikTok |
|---|---|---|---|
| `stick-figure` | StickFolkFacts | posts automatically | none |
| `kurzgesagt` | Explainer Atlas | posts automatically | none |
| `dan-koe` | Glow of Wealth | automatic (2026-12-26) | automatic (Zernio) once connected |
| `minimalistic-graphics` | WireFocus | automatic (2026-12-26) | automatic (Zernio) once connected |
| `motion-graphics` | InfoMotion Daily | posts automatically | not set up yet |
| `minecraft` | Cubic Curious | posts automatically | not set up yet |
| `low-poly` | Poly Jitter | after you approve the channel | not set up yet |
| `roblox-in-this-town` | BloxTown | after you approve the channel | not set up yet |
| `zach-3d-films` | Zany Experiments | posts automatically (approved videos, rendered on the Mac; started by hand with `publish.yml`) | planned: Zernio, third account, $6/month (owner approved 2026-12-24), not connected |

**Costs:**
- YouTube, Instagram, GitHub and Telegram are free.
- Zernio: the first 2 TikTok accounts are free and need no card. You connect only 2, so it costs **$0**.

---

## Part A: YouTube (all channels)

**A1. Tell Claude which channels already have a YouTube channel.** For example: "all 9" or "StickFolkFacts and Cubic Curious".
- Claude never creates accounts. Make any missing channel yourself on youtube.com: profile picture → Settings → **Add or manage your channel(s)** → **Create a channel**.

**A2. Create the Google project (free, about 3 minutes).**
1. Open https://console.cloud.google.com and sign in with the Google account that owns the channels.
2. At the top, click the project picker → **New project**.
3. Name: `shorts-publisher` → **Create**. No billing is needed.
4. Send Claude: **"A2 done"**.

**A3. Turn on the two YouTube APIs.**
1. Left menu → **APIs & Services** → **Library**.
2. Search **YouTube Data API v3** → open it → **Enable**.
3. Go back to Library. Search **YouTube Analytics API** → open it → **Enable**.
4. Send Claude: **"A3 done"**.

**A4. Set up the consent screen.**
1. Left menu → **Google Auth Platform** (it may be called **OAuth consent screen**) → **Get started**.
2. App name: `shorts-publisher`. Support email: your email → **Next**.
3. Audience: **External** → **Next**.
4. Contact email: your email → **Next** → tick the agreement → **Create**.
5. Left menu → **Audience** → **Publish app** → **Confirm**. The status must say **In production**. In "Testing", the connection stops after 7 days.
6. Send Claude: **"A4 done"**.

**A5. Make the login file.**
1. Left menu → **Clients** → **Create client**.
2. Application type: **Desktop app**. Name: `shorts-publisher` → **Create**.
3. Click **Download JSON**. It goes to your Downloads folder. You don't need to rename it.
4. Send Claude: **"A5 done"**. Do not send the file or its contents.

**A6. Connect each channel (1 minute each).** In Terminal (after the `cd` line above), run one line at a time.
- A browser page opens. Pick that channel's account or brand channel.
- Google says the app is unverified: click **Advanced** → **Go to shorts-publisher (unsafe)**. That warning is normal for your own app.
- Tick every box (upload, view, analytics) → **Continue**.
- Terminal prints `Connected <code name> to YouTube channel: <name>`. Send Claude that line. If the name is wrong, run the same line again.
```
python3 agents/publish.py yt-connect stick-figure
python3 agents/publish.py yt-connect kurzgesagt
python3 agents/publish.py yt-connect motion-graphics
python3 agents/publish.py yt-connect minecraft
python3 agents/publish.py yt-connect low-poly
python3 agents/publish.py yt-connect roblox-in-this-town
python3 agents/publish.py yt-connect zach-3d-films
```

**A7. Claude checks each channel.** Claude uploads one **private** test video per channel (only you can see it) and tells you the link. Nothing goes public until you approve that exact post in chat.

---

## Part B: GitHub token (5 minutes, once; needed for Instagram and Telegram)

1. Open https://github.com/settings/personal-access-tokens → **Generate new token**.
2. Name: `shorts-publisher`. Expiration: the longest offered.
3. Repository access: **Only select repositories** → pick **shorts-factory** and **shorts-public**.
4. Permissions → Repository permissions: **Contents: Read and write**, **Secrets: Read and write**.
5. **Generate token** → click the copy button.
6. In Terminal run this, paste when it asks, press Enter (nothing is shown while you paste):
```
~/.local/bin/gh secret set GH_PAT -R Dairo787/shorts-factory
```
7. Send Claude: **"B done"**.

---

## Part C: Instagram

**C1. Tell Claude which channels already have an Instagram account.**
- Each one must be a **Professional account**. In the Instagram app: profile → ☰ → **Account type and tools** → **Switch to professional account** (Creator is fine).
- A Facebook Page is **not** needed.

**C2. Create the Meta app.**
1. Open https://developers.facebook.com → **My Apps** → **Create app**.
2. Use case: **Manage messaging & content on Instagram** → Next.
3. App name: `shorts-publisher` → **Create app**.
4. Send Claude: **"C2 done"**.

**C3. Add the permissions.**
1. In the app: **Use cases** → the Instagram use case → **Customize** (or **Permissions and features**).
2. Make sure these show as added:
   - `instagram_business_basic`
   - `instagram_business_content_publish`
   - `instagram_business_manage_insights`
3. Send Claude: **"C3 done"**.

**C4. Add each account as a tester.**
1. In the app: **App roles** → **Roles** → **Add people** → **Instagram Tester**. Type each account's username.
2. Accept each invite: log in to instagram.com as that account → **Settings** → **Apps and websites** → **Tester invites** → **Accept**.
3. Send Claude: **"C4 done"**.

**C5. Connect each account (2 minutes each).**
1. In the app: **Instagram** → **API setup with Instagram login** → **Generate access tokens** → **Add account**, and log in as that account.
2. Next to the account, click **Generate token** → copy it.
3. In Terminal run the matching line, paste when it asks, press Enter.
4. Terminal prints `Connected <code name> to Instagram @<name>`. Send Claude that line.
```
python3 agents/publish.py ig-connect stick-figure
python3 agents/publish.py ig-connect kurzgesagt
python3 agents/publish.py ig-connect motion-graphics
python3 agents/publish.py ig-connect minecraft
python3 agents/publish.py ig-connect low-poly
python3 agents/publish.py ig-connect roblox-in-this-town
python3 agents/publish.py ig-connect zach-3d-films
```
Instagram tokens last 60 days. GitHub renews them every Monday by itself (`ig-refresh`).

---

## Part D: TikTok

### D1. Zernio: automatic TikTok for 2 channels (free)
For StickFolkFacts and Explainer Atlas. Glow of Wealth and WireFocus are not connected: you post them by hand and choose the sound.
1. Sign up at https://zernio.com. No card is needed for 2 accounts. If Zernio asks for a card, you are adding a 3rd account: stop.
2. Connect the WireFocus and Glow of Wealth TikTok accounts in Zernio. Log in to each one when Zernio asks.
3. In Zernio's settings, create an **API key** and copy it.
4. In Terminal run this, paste, press Enter:
```
~/.local/bin/gh secret set ZERNIO_API_KEY -R Dairo787/shorts-factory
```
5. Send Claude: **"D1 done"**. Claude runs `zernio-accounts`, which stores the 2 account ids as secrets (GH_PAT from Part B is needed). Each TikTok name or display name must contain the channel name.

### D2. Telegram: the two channels you post by hand (free)
Each new video for Glow of Wealth and WireFocus arrives in your Telegram with its caption, so you can post it and pick the sound. No other channel is sent to Telegram. The caption there has the message and up to 5 hashtags, without sources.
1. Install Telegram on your phone, and open https://web.telegram.org on the Mac (log in with your phone).
2. On the Mac, in Telegram, search **@BotFather** (blue check mark) → **Start**.
3. Send `/newbot`. Name: `AI Town Posts`. Username: anything ending in `bot`, for example `aitown_posts_bot`.
4. BotFather replies with a token (a long line with a colon). Copy it. **Do not send it to Claude.**
5. In Terminal run this, paste, press Enter:
```
~/.local/bin/gh secret set TELEGRAM_BOT_TOKEN -R Dairo787/shorts-factory
```
6. Click the link to your new bot in BotFather's message → **Start**.
7. Within 24 hours, send Claude: **"D2 done"**. Claude runs `telegram-connect`, which finds your chat by itself, and your bot says "Connected".

**Posting a Telegram video to TikTok (about 30 seconds):**
1. In Telegram, tap the video → **⋯** → **Save to Photos**.
2. Tap the caption message below it once: the caption is copied.
3. In TikTok: **+** → upload the video → paste the caption → **Post**.

---

## When videos go out (YouTube)
- A public post is **scheduled**, not instant: YouTube makes it public at **12:00 US Eastern (18:00 Copenhagen)**, at most one video per channel per day. Extra videos queue on the following days. This needs no Mac.
- A title that is already public or scheduled on the channel is not uploaded again.
- To move or cancel one: YouTube Studio (signed in as that channel) → Content → the video → Visibility.
- To pick a date: run `publish.yml` with `publish_at`, for example `2026-12-27T17:00:00Z`.

## After setup
- **Checks:** Claude checks each channel and platform: a private YouTube test, reading each Instagram account, a test message on Telegram. The first public post of each kind happens only after you approve that exact post.
- **Numbers:** every day (`metrics.yml`), GitHub saves each post's real numbers at 48 hours, 7 days and 28 days in `performance/videos.jsonl`. It uses YouTube Analytics, Instagram insights and Zernio for TikTok. Missing numbers stay empty; nothing is estimated. Telegram (by-hand) TikTok posts have no automatic numbers.

## Reference (for Claude)
- A channel posts only if `agents/channels.json` has `"auto_publish": true` and `"live": true`.
- TikTok goes through Zernio when the channel has `"tiktok_via": "zernio"` and a `TIKTOK_ACCOUNT_<STYLE>` secret. For a `send_to_phone` channel without that secret, `publish.py tiktok` sends the video and caption to Telegram (secrets `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`). Every other channel posts no TikTok copy. A video over 49 MB gets a smaller copy for Telegram.
- To send a Glow of Wealth or WireFocus video to Telegram again: run `publish.yml` with `platforms=tiktok`.
- `metrics.py` snapshot windows: 48 h is taken up to 96 h, 7 d up to 10 days, 28 d up to 35 days. A missed window is skipped. "Stayed to watch" and the retention curve stay a manual YouTube Studio reading.
- Checked 2026-12-21:
  - YouTube: 100 uploads a day per project; no private lock for unverified projects since 2026-11-02.
  - Instagram (Instagram Login): no Facebook Page needed; 100 API posts per account per 24 h.
  - Telegram bots: files up to 50 MB.
  - Zernio: per-account price; analytics included.
- Videos: one GitHub release per video, tag `<style>--<slug>` (`agents/release.py`). `publish.yml` finds it by style and slug.
