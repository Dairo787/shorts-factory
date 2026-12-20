# Automatic posting: one-time setup (owner)

Posts go to YouTube Shorts, Instagram Reels and TikTok from GitHub Actions (`.github/workflows/publish.yml`, code in `agents/publish.py`), free, with the Mac off. Channels and their settings: `agents/channels.json`. Zach 3D is never posted automatically; Dan Koe (Glow of Wealth) and WireFocus post automatically since 2026-12-20 (owner approved). TikTok goes through Zernio (owner approved, 2026-12-19: about $24/month for 6 accounts, first 2 free), because TikTok only lets audited apps post publicly.

Every login below is yours, in your own browser. Tokens go straight from the script into GitHub secrets; never paste one into a chat.

Run the Terminal commands from the repo folder:
```
cd "/Users/dairosilvaboldescu/AI Automation/shorts-factory"
```

## 1. YouTube (about 15 minutes, once)
1. Go to https://console.cloud.google.com, create a project named `shorts-publisher` (free; no billing needed).
2. **APIs & Services → Library**: enable **YouTube Data API v3**.
3. **Google Auth Platform** (OAuth consent screen): External; app name `shorts-publisher`; your email as support and developer contact. Under **Audience**, press **Publish app** so the status is **In production**. (In "Testing", the connection dies after 7 days.)
4. **Clients → Create client → Desktop app**. Download the JSON and keep it as `~/Downloads/client_secret.json`.
5. For each channel, run the line and pick that brand's YouTube channel in the browser. Google warns the app is unverified: press **Advanced → Go to shorts-publisher**. That warning is normal for your own app.
```
python3 agents/publish.py yt-connect stick-figure
python3 agents/publish.py yt-connect kurzgesagt
python3 agents/publish.py yt-connect low-poly
python3 agents/publish.py yt-connect minecraft
python3 agents/publish.py yt-connect motion-graphics
python3 agents/publish.py yt-connect roblox-in-this-town
```
Each prints the channel it connected to. If it is the wrong one, run the same line again.

## 2. Instagram (about 30 minutes, once)
1. Each of the 6 Instagram accounts must be a **Professional account** (Creator or Business): in the app, Settings → Account type and tools.
2. Go to https://developers.facebook.com → My Apps → **Create app**. Use case: **Manage messaging & content on Instagram**. Name it `shorts-publisher`.
3. In the app: **App roles → Roles → Add people → Instagram Tester**, and add the 6 account usernames. Then accept each invite: log in to instagram.com as that account → Settings → **Apps and websites → Tester invites** → Accept.
4. In the app: **Instagram → API setup with Instagram login → Generate access tokens**. Add each account. Next to each account press **Generate token**, copy it, and run the matching line (it asks you to paste; nothing is shown):
```
python3 agents/publish.py ig-connect stick-figure
python3 agents/publish.py ig-connect kurzgesagt
python3 agents/publish.py ig-connect low-poly
python3 agents/publish.py ig-connect minecraft
python3 agents/publish.py ig-connect motion-graphics
python3 agents/publish.py ig-connect roblox-in-this-town
```
Each prints the account it connected to.

## 3. GitHub (5 minutes, once)
Instagram fetches the video from a public link, and its tokens are renewed every week. Both need:
1. A public repo for short-lived video links (each file is deleted right after posting): `Dairo787/shorts-public` (created 2026-12-19).
2. A fine-grained personal access token: https://github.com/settings/personal-access-tokens → **Generate new token**. Name `shorts-publisher`; expiration as long as allowed; repositories **shorts-factory** and **shorts-public**; permissions **Contents: Read and write** and **Secrets: Read and write**. Then store it (paste when asked):
```
~/.local/bin/gh secret set GH_PAT -R Dairo787/shorts-factory
```

## 4. TikTok through Zernio (about 20 minutes, once)
1. Sign up at https://zernio.com (the first 2 accounts are free; add a card when you connect the 3rd).
2. Connect the 6 TikTok accounts (StickFolkFacts, Explainer Atlas, Poly Jitter, Cubic Curious, InfoMotion Daily, BloxTown). Log in to each in your browser when Zernio asks.
3. Create an API key in Zernio's settings and store it (paste when asked):
```
~/.local/bin/gh secret set ZERNIO_API_KEY -R Dairo787/shorts-factory
```
4. Tell Claude. Claude runs the `zernio-accounts` workflow and puts each account's id into `agents/channels.json`.

## After setup
Claude runs one test per channel: a **private** YouTube upload first (only you can see it), then the first public post only after you say go.

## Where the videos are (GitHub Releases)
Every video has exactly **one** release, tag `<style>--<slug>` (e.g. `stick-figure--the-emu-war`), made by `agents/release.py`. Title: `<channel> · <video title>`. The notes start with the status: **Posts automatically** (channel live), **Waiting for your approval** (not live yet) or **Post it yourself** (Glow of Wealth, WireFocus, Zany Experiments), then the caption and sources. A re-render replaces the files on the same release; it never adds a copy. `publish.yml` finds a video by style and slug alone (its `tag` input may stay empty). A manual render run never posts unless its `post` (stick-figure, kurzgesagt, low-poly, minecraft) or `publish` (motion-graphics) input is set.
