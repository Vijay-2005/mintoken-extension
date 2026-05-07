# Mintoken — Browser Extension

> **Same AI answers, ~65% fewer tokens.** Auto-injects a compression preamble on every supported AI chat site so the model returns terser, cheaper replies.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](manifest.json)
[![Hosted product](https://img.shields.io/badge/Hosted_API-mintoken.dev-orange)](https://mintoken.dev)

Pure client-side. No accounts. No API keys. No data leaves your browser.

---

## Supported sites (19)

ChatGPT · Claude (claude.ai + claude.com) · Gemini · DeepSeek · Perplexity · Grok · Mistral · Microsoft Copilot · Poe · HuggingChat · Kagi Assistant · OpenRouter · LMArena · Qwen · t3.chat · Meta AI (meta.ai + www.meta.ai) · DuckDuckGo AI Chat (duck.ai + duckduckgo.com/aichat) · You.com

Adding more is one line in `manifest.json` — see [Contributing](#contributing).

## How it works

When you hit Enter (or click Send) on a supported site:

1. Content script finds the message input (textarea or contenteditable).
2. Prepends a small preamble: `[mintoken mode: respond terse. drop filler...]` to your message.
3. The site's native send flow takes over — the chatbot reads the preamble and writes a 60–70% shorter reply.
4. A floating `MINTOKEN` badge bottom-right shows it's active and the rough token count saved this session.

No network calls. No telemetry. The extension only touches the DOM of pages you've explicitly granted host permissions on.

## Install

### Chrome / Edge / Brave / Opera (Chromium)

> Chrome Web Store listing: _coming soon_

For now, **load unpacked**:

1. Clone this repo or [download the latest release](https://github.com/Vijay-2005/mintoken-extension/releases) zip.
2. Visit `chrome://extensions` (or `edge://extensions`).
3. Toggle **Developer mode** ON (top-right).
4. Click **Load unpacked** → select the cloned/unzipped folder.
5. The Mintoken icon appears in your toolbar. Done.

### Firefox

> Firefox Add-ons listing: _coming soon_

For now: same as above but visit `about:debugging` → **This Firefox** → **Load Temporary Add-on** → pick `manifest.json`.

> Firefox MV3 needs a `browser_specific_settings.gecko.id` field in `manifest.json`. The repo's manifest is Chrome-default; for permanent Firefox install see the [packaging notes](#packaging-for-stores).

### Safari

Requires Xcode conversion + Apple Developer Program ($99/yr). Skip unless you specifically need Safari.

## Verify it works

1. Open ChatGPT, Claude, or any supported site.
2. Look bottom-right — a small **MINTOKEN** badge should appear.
3. Type "Explain TCP connection pooling" and hit Enter.
4. The model's reply should be noticeably terser than usual (compare against the same prompt with the extension off via the toolbar toggle).

## What gets injected

The preamble (in [`skill.js`](skill.js)) is roughly:

```
[mintoken mode: respond terse. drop filler. preserve technical accuracy.]
```

Plus a few rules about wenyan-optional, no opening pleasantries, no "happy to help" closings. Source of truth for the compression behavior is the public skill repo at <https://github.com/JuliusBrussee/mintoken>.

## Privacy

- **Zero data collected.** No analytics, no telemetry, no remote config.
- **Zero network calls** outside the chat sites you're already using.
- **Local state only.** On/off toggle and the savings counter live in `chrome.storage.sync` (Chrome's per-account sync) and `localStorage`. Nothing else.
- **Host permissions are explicit.** The extension only runs on the sites listed in [`manifest.json`](manifest.json) — no `<all_urls>`, no `*://*/*`.

## How the hosted product relates

This extension is the **free, fully client-side** way to use mintoken in browser-based chat.

For apps you're shipping (any app that calls the OpenAI / Anthropic / Google API), the hosted proxy at [**mintoken.dev**](https://mintoken.dev) does the same compression for you — change one `base_url` and your API calls get the same treatment. The extension and the proxy share the same compression skill source-of-truth.

## Contributing

PRs welcome — especially:

- **New site coverage** — add a host pattern to `manifest.json` (both `host_permissions` and `content_scripts.matches`), then verify the input selector in [`content.js`](content.js) finds the textarea/contenteditable.
- **Selector patches** — sites change their DOM every few months. If injection silently breaks on a site, file an issue with the site name + a short repro and we'll patch the selector.
- **Translation of the preamble** — the compression skill works in 文言文 (classical Chinese) too. Other languages welcome.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full guide.

## Security

For security disclosures (XSS bypass, content-script escape, supply chain): **do NOT open a public issue**. Email security@mintoken.dev — see [SECURITY.md](SECURITY.md).

## Packaging for stores

```bash
# Make sure icons/icon16.png, icon48.png, icon128.png exist
# (generated from icons/source.svg — see icons/README.md)

zip -r mintoken-extension-0.2.0.zip . \
  -x "README.md" \
  -x "LICENSE" \
  -x "CONTRIBUTING.md" \
  -x "SECURITY.md" \
  -x "icons/README.md" \
  -x "icons/source.svg" \
  -x ".git/*" \
  -x ".github/*"
```

The zip must have `manifest.json` at its root (not inside a sub-folder).

## Known limitations

- **Sites change their HTML.** ChatGPT, Claude, Gemini all rewrite their DOM every few months. Expect periodic selector patches.
- **Preamble is visible to you.** Users see the `[mintoken mode: ...]` text in their chat history. This is intentional (honesty + simplicity); a future version may use site-native "custom instructions" for ChatGPT and Claude.
- **Reasoning models compress less.** Internal reasoning tokens (gpt-5, o1, o3, o4 thinking) aren't shaped by system prompts. Savings drop to 20–40% on those.

## Roadmap

- [ ] Smart detection — auto-pick intensity per site
- [ ] Site-native custom-instructions setup for ChatGPT + Claude (invisible preamble)
- [ ] Per-site enable/disable toggle in popup
- [ ] Vertical presets (coding / support / docs modes)
- [ ] Cross-browser sync of savings via opt-in mintoken.dev account

## License

[MIT](LICENSE) — use it, fork it, ship it.
