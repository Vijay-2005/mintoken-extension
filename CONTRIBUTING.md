# Contributing

Thanks for considering a contribution. The browser extension is small and easy to hack on — most useful PRs are 5-50 line changes.

## What's most useful

| Type | Difficulty | Impact |
|---|---|---|
| **New site coverage** — add a host pattern + verify selector | S | High — every new site is more saved tokens for users |
| **Selector patches** — site changed its DOM, injection broken | S | High — keeps the extension working |
| **Preamble translations** — wenyan-style compression in other languages | M | Medium |
| **Per-site presets** in popup UI | M | Medium |
| **Smart detection** — auto-intensity based on site | M-L | High but architectural |

## Local development

```bash
git clone https://github.com/Vijay-2005/mintoken-extension
cd mintoken-extension

# Generate icons (one-time)
# See icons/README.md — needs ImageMagick or any SVG-to-PNG tool
# Output: icons/icon16.png, icon48.png, icon128.png

# Load unpacked
# Chrome: chrome://extensions -> Developer mode ON -> Load unpacked -> pick this folder
# Firefox: about:debugging -> This Firefox -> Load Temporary Add-on -> pick manifest.json
```

To iterate: edit a file, click the **reload** icon on the extension card in `chrome://extensions`, refresh the chat site tab.

## Adding a new chat site

1. Add the host pattern to **both** arrays in `manifest.json`:

   ```json
   "host_permissions": [
     ...,
     "https://newsite.com/*"
   ],
   "content_scripts": [
     {
       "matches": [
         ...,
         "https://newsite.com/*"
       ],
       ...
     }
   ]
   ```

2. Reload the extension and visit `newsite.com`. If the **MINTOKEN** badge appears bottom-right and a test message gets the preamble, you're done.

3. If the badge appears but the preamble doesn't get prepended → the site uses a non-standard input. Open `content.js`, find the input-finder (`querySelector` chain), and add the site's specific selector. Test against ChatGPT + Claude to make sure your selector change doesn't break them.

4. Bump the `version` in `manifest.json` (semver patch).

5. PR with:
   - Title: `feat(extension): add <site name> coverage`
   - One-line summary in the body
   - A screenshot of the badge appearing on the new site (any tool — Snipping Tool is fine)

## Selector patches when a site breaks

If the extension stopped injecting on a site that used to work:

1. Open the site, hit F12, find the message input element. Note its tag, class, and any `contenteditable` / `aria-label` / `data-testid` attributes.
2. In `content.js`, find the input-finder block, add or update the selector for that site.
3. Test on the affected site + 2 other sites to confirm you didn't break them.

## What NOT to do

- **Don't add network calls.** This extension is pure client-side and that's a feature. The hosted product is at mintoken.dev for anyone who needs server-side compression.
- **Don't add `<all_urls>`** or wildcard host patterns. Manifest review will reject them.
- **Don't request additional permissions** (cookies, history, downloads, etc.) without a specific justified use case.
- **Don't ship analytics, telemetry, or remote config.** The privacy guarantee in the README is a promise to users; PRs that violate it will be rejected.

## PR style

- Branch naming: `fix/<short>` or `feat/<short>`
- Commit style: conventional commits (`feat(extension): add meta.ai coverage`)
- One change per PR — if you fix a selector AND add a site, two PRs is cleaner

## Code review

Maintainer reviews within 3-5 days for non-trivial changes, faster for selector patches. If a chat site is currently broken (extension fails to inject), tag the issue `urgent` and we prioritize.
