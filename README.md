# Optale Console downloads

This repository holds public desktop release assets and the static download page in `docs/`. The page uses HTML, CSS and plain JavaScript. It needs no build step.

## Preview locally

```sh
python3 -m http.server 8080 --directory docs
```

Open `http://localhost:8080`. All page assets, including Inter and the app icon, are self-hosted. The page makes one request to the public GitHub latest-release API. There are no trackers or analytics.

## Release downloads

The page reads `https://api.github.com/repos/Optale-no/desktop-releases/releases/latest` at load and links to that release’s signed, notarized `*-mac-universal.zip` for Apple silicon and Intel Macs. No page edit is needed for a new version. The page shows the release tag and publication date in UTC. If the API fails or the Mac asset is missing, the button links to the latest release on GitHub.

The page offers Mac installation instructions only. Windows and Linux downloads are withheld until signed builds are available.

## Hosting

GitHub Pages serves `main` with `/docs` as its source at `https://download.optale.com`. Keep `docs/CNAME` when updating the page.

The footer's Release notes link opens the public changelog at `https://optale.com/changelog`.

## Visual sources

`docs/assets/icon.png` and `docs/assets/inter.woff2` come from `Optale-no/console`, branch `origin/desktop/m1`, at `desktop/build/icon.png` and `desktop/src/picker/inter.woff2`. Colors and typography follow the native picker and the Console dark-zinc theme.

## Historical browser acceptance evidence (before the Mac-only change)

Captured with Chrome for Testing on KS-7, against the locally served page:

- Mac, Windows and Linux desktop user agents at 1440 by 1000.
- iPhone user agent at 390 by 844.
- Each platform with mocked release `v0.1.0`, publication date November 11, 2026, and the three matching assets.
- Each platform with an API HTTP 503 response.

The original screenshots are in `/home/thor/optale-artifacts/desktop-primary/download-page/`. Updated screenshots and motion evidence are in its `v2/` directory, named `<platform>-success.png` and `<platform>-api-failure.png`. Browser checks cover page behavior, not installation or real release binaries.
