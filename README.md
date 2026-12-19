# Shuttlebug

Free red-and-black streaming web app at https://shuttlebug.onrender.com, maintained in Reggie720/shuttlebug. Static HTML/CSS/JS; no Base44, database, subscriptions, API keys, or new hosting resources required.

## Non-negotiable product rules

- Shuttlebug is its own streaming station. Never add Tubi, another streaming service, another channel, or a movie link that sends the viewer away from Shuttlebug.
- A title may be advertised as watchable only when Shuttlebug has verified permission to stream that exact copy and playback stays inside Shuttlebug's own player. If rights or an in-app compatible source are missing, leave it out of the playable catalog.
- The website catalog and Roku app catalog/build are separate. A website edit does not update the Roku app. Roku catalog changes require a new validated Roku developer package and a device install/replacement.
- The owner is **A-HOGG Entertainment** (A-H-O-G-G, two Gs).

## Included

- Home, Movies, TV short series, Originals, My List, Settings; search and genre filters.
- 25 reviewed playable titles across movies and TV, including Big Buck Bunny, Elephants Dream, Sintel, Glass Half, HERO, Spring, Cosmos Laundromat, Coffee Run, Valkaama, three Caminandes episodes, three Pepper & Carrot motion-comic episodes, eight BBS documentary episodes and three SideWays episodes. Coffee Run is currently web-player only because its reviewed source is WebM; the native Roku catalog uses MP4/HLS sources.
- Official Blender-hosted H.264/AAC MP4 streams, selectable 360/480/720p, source fallback, seek, restart, fullscreen, device-local resume, episode-next action and watchlist backup export.
- Film-specific attribution, license deed and publisher links. Original film credits remain intact. Poster thumbnails come from the official publisher; their display is scaled and cropped to fit cards. No endorsement is implied.
- Installable web app: manifest, PNG/maskable/Apple icons, Android install prompt and iOS instructions. Offline navigation shell; videos require internet. Defaults to Home on launch.
- TV layout, visible focus, directional remote/keyboard navigation and Back/Escape handling. Native Remote Playback/AirPlay picker when supported; screen mirroring/HDMI help otherwise.
- Direct sponsor placement and optional AdSense display ad adapter with consent/configuration gates. No ads or tracking scripts run in the default configuration.

## Advertising activation

`config.js` is PUBLIC. Never enter secrets. A sponsor needs an approved name, message and HTTPS destination. Configure `sponsor` to display a labeled link; this does not bill or collect payment.

For AdSense, obtain account/site approval and a real publisher ID and responsive display slot. Complete the provider's required consent/CMP and regional setup first, then populate `adsense`, set `consentReady: true` and enable. The adapter requests ads only if the visitor allows optional ads. The local toggle is not a certified CMP. Add the exact provider-issued ads.txt record if required; do not invent seller IDs. This is a display ad integration, not video pre-roll/VAST. No ad revenue is active until a provider/sponsor is approved and configured. No purchases or paid accounts have been created.

Reference: https://support.google.com/adsense/answer/9183460

## Content permissions

`catalog.js` records exact license versions, credit, publisher, sources and permission links. Caminandes 2's official closing card (about 142s) states CC BY 3.0; Caminandes 3's closing card (about 147s) states CC BY 4.0. Their older mirror copies may differ. Use the rights of the exact film copy being served. Elephants Dream attribution includes Netherlands Media Art Institute.

`python3 tools/refresh-catalog.py` refreshes only the manually curated official publisher IDs. Review changed stream URLs, license records, creator credits and closing cards before publishing the result. Some legacy publisher API license fields are empty; the film-specific permission page and closing card are authoritative. Never add commercial titles or live feeds without documented streaming rights, territories and term. Current open films are globally licensed under the linked CC deeds; media delivery remains a third-party dependency.

## Testing

Install development tools with `npm install`, then run `npm test`. No build step is needed for hosting. Tests cover DOM behavior, storage, catalog contracts, manifest, ad consent and sponsor gates. DOM tests simulate media APIs and do not prove browser playback.

For a full browser check, serve this folder with `npm run serve`, then run `npm run test:browser` in a second terminal. `tests/smoke.cjs` uses Chromium at `/usr/bin/chromium` by default; override `CHROMIUM_PATH` for a different installation. `TEST_URL` can target the live site. It checks real playback, desktop/phone layout, remote focus, saved data, install assets and offline navigation. Real TV receivers and physical phone installation require device testing.

Pre-release verification on 2026-11-15: JS syntax and DOM test suite passed; all five official 360p files downloaded, ffprobe confirmed H.264 video plus AAC audio and full durations, and sample frames/audio decoded with ffmpeg. Full local Chromium execution was unavailable in the agent test environment. Post-deploy browser checks confirmed series and movie playback at 480p, quality switching, seeking, persisted watchlist/progress, navigation, genre filters, search, TV layout and installation instructions. Physical phone installation, TV receivers, offline browser simulation and ad delivery remain unverified. These checks do not certify all smart TVs or ad-network approval.

## Deployment and cost

Keep the existing Render static site's GitHub auto-deploy settings. Serve the repository root; no runtime service or build is needed. All production files are committed together. Keep config.js network-only so withdrawn ads aren't retained offline; the service worker caches only the app shell, never films or ads. Run `python3 tools/prepare-release.py` before committing changed app assets. Publisher media is streamed directly, avoiding video storage on the existing host. No usage-limit or third-party availability guarantees are made.

Native Roku, Fire TV, Android TV and Apple TV store packages, full-length licensed television/live channels, finished Shuttlebug Originals, ad account approval and revenue are not included in this web release.

## First content and production expansion — 2026-11-16

The now-withdrawn `the-move-scene-1-preview.mp4` was a 44-second 2D animated preview with synthetic scratch dialogue, a newly synthesized instrumental/ambient cue, mouth/eye/gesture animation, captions and scene cuts. It is **new provisional dialogue**, based on the recovered New York-to-Memphis synopsis and Marcus/Denise character names. The previously described 15-scene screenplay was not present in the saved app files. The preview does not replace that screenplay or represent the completed 35-minute episode. Source and notes: `tools/build-opening-scene.py` and `production/the-move-scene-1.md`. No paid APIs, external music or celebrity voice models are used. The free voices are deliberately temporary.

The first library expansion adds the 93-minute feature Valkaama and Pepper & Carrot episodes 3, 4 and 6. Permission is grounded in the creators’ own publications, with Internet Archive copies providing streaming delivery. The original CC BY-SA 3.0 permission for Valkaama is retained even though one mirror labels the item 4.0. Pepper & Carrot uses CC BY-SA 4.0. Full closing credits remain in each film; thumbnails are cropped film frames. All supplied subtitle files retain their original contents except timestamp conversion to WebVTT. Valkaama has mature themes and Swedish dialogue with English subtitles enabled by default.

Internet Archive streams are requested without a CORS attribute because its range responses do not supply Access-Control-Allow-Origin. Their same-origin subtitle files remain available. No movie downloads are cached by the service worker. Use `tools/expand-library.py` for this reviewed batch; do not automatically publish search results. Sources and permission links are visible in each title’s credits. Archive-hosted media can be temporarily unavailable.

Direct title links use `?watch=TITLE_ID`. Opening does not autoplay or bypass the viewer’s Play action. The former `block-scene-1` preview was canceled and is no longer available.

## Original preview canceled — 2026-11-16

The owner rejected the robotic voice quality and canceled this version. Remove the preview and original listing from the public catalog, withdraw its media files, and retire its generator. Do not recreate it, resume production or use these synthetic voices again unless the owner explicitly requests a new direction. Existing movie and TV library entries remain available. Story notes are retained only as an archive, not as an active production.

## Natural-audio library expansion and homepage curation — 2026-11-16

See `CURATION.md` for the owner's standing audio and content requirements. No generated voices, artificial narration, or dubs have been added. The canceled original remains absent.

The second batch adds Spring (no dialogue), Cosmos Laundromat (original recorded actors), and the eight complete episodes of BBS: The Documentary (original interviews). `tools/add-curated-batch-two.py` imports only these reviewed IDs and file names after codec/range checks. Exact film closing credits, creator licensing statements and audio provenance are recorded with the titles. New documentary streams are archival 480p; no HD restoration is claimed.

`config.js` now sets the featured film, Start Here selection and series order. The red-and-black layout is retained. New on Shuttlebug and Longer Episodes give visitors a clear place to start. Favorites and viewing progress keep their existing IDs and storage keys. No paid services or ad accounts are activated.

## Release cache consistency

Run `python3 tools/prepare-release.py` after changing the catalog, app, configuration or styles and before committing a release. It assigns one content-derived version to the linked assets and service-worker cache. The worker refreshes shell requests through HTTP revalidation and activates only after its full new shell is cached. It never caches publisher config, media or ads. This prevents an older cached catalog from being mixed with a newly published homepage.

### Reviewed live-action additions
Three short SideWays documentary episodes (1, 2, 4) use original filmed interviews and the creator's CC BY-SA 3.0 permission. Episode 1 is English; 2 and 4 have the publisher's English subtitles enabled by default. No new animation or feature film was added in this batch. See CURATION.md for held candidates and permission evidence.

Release preparation now writes content-fingerprinted paths under assets/ and a matching review entry under releases/. This avoids stale catalog responses from CDNs that ignore query strings. Keep previous fingerprinted releases available for cached pages. Source files remain at the root for development; run tools/prepare-release.py after app, catalog, config or style edits.
