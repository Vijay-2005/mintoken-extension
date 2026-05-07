# Security Policy

The browser extension runs as a Manifest V3 content script with explicit host permissions on AI chat sites. Because it interacts with pages where users paste sensitive content (production code, prompts, API keys in chat), security reports are taken seriously.

## Reporting a vulnerability

**Please do not open a public GitHub issue for security reports.**

Email: **security@mintoken.dev**

Include:

- A description of the issue and its potential impact
- Steps to reproduce (a minimal proof-of-concept is ideal)
- Affected version (`manifest.json` "version" field)
- Affected sites if the bug is site-specific
- Your name / handle for credit (optional)

Acknowledgement within **3 working days**, status update within **7 working days**, **90-day coordinated disclosure** window. Public credit in the changelog and SECURITY advisory unless you ask us not to.

## In scope

- Content-script escape / privilege escalation beyond declared host permissions
- Cross-site scripting (XSS) introduced by the preamble injection on supported sites
- Bypassing the on/off toggle to run on disabled sites
- Supply chain — anything that lets a third party push code to users via this repo
- Persistence / data exfiltration via `chrome.storage.sync` or `localStorage`

## Out of scope

- Issues in the chat sites themselves (ChatGPT, Claude, Gemini, etc.) — report to those sites directly
- Issues in Chrome / Edge / Firefox — report upstream
- The model's response itself (terseness, accuracy, hallucination)
- Reports based purely on missing security headers without an exploit
- Self-XSS that requires the user to paste attacker-controlled content into their own browser console

## What we ask

- Do not access, modify, or destroy data that is not your own during testing
- Do not run automated scans that disrupt the supported chat sites
- Give us reasonable time to fix before public disclosure

Thank you for helping keep mintoken users safe.
