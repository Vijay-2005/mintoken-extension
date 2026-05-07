/**
 * Mintoken content script.
 *
 * Injected on AI chat sites. Finds the message input, intercepts the submit
 * gesture (Enter key + send button), and prepends the mintoken preamble to
 * the user's message before the site sees it. Adds a small floating toggle
 * badge so users can flip it on/off per-session.
 *
 * Works by setting the value via the React-aware native setter so the host
 * page's framework sees the change and re-renders with the new text.
 */

(function () {
  const PREAMBLE_MARKER = "[mintoken";
  const LS_ENABLED = "mintoken:enabled";
  const LS_SAVED = "mintoken:estimatedSaved"; // token count, rough

  let enabled = true;
  let savedEstimate = 0;

  try {
    const stored = localStorage.getItem(LS_ENABLED);
    if (stored === "false") enabled = false;
    const n = parseInt(localStorage.getItem(LS_SAVED) || "0", 10);
    if (!isNaN(n)) savedEstimate = n;
  } catch {}

  // Prefer the cross-tab synced count if larger — keeps the badge honest
  // when the user has been active on multiple sites.
  if (chrome && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(["mintokenSaved"], (data) => {
      if (typeof data.mintokenSaved === "number" && data.mintokenSaved > savedEstimate) {
        savedEstimate = data.mintokenSaved;
        updateBadge();
      }
    });
  }

  // Let the popup drive enable/disable via chrome.storage.
  if (chrome && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(["mintokenEnabled"], (data) => {
      if (typeof data.mintokenEnabled === "boolean") {
        enabled = data.mintokenEnabled;
        try {
          localStorage.setItem(LS_ENABLED, String(enabled));
        } catch {}
        updateBadge();
      }
    });
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.mintokenEnabled) {
        enabled = !!changes.mintokenEnabled.newValue;
        try {
          localStorage.setItem(LS_ENABLED, String(enabled));
        } catch {}
        updateBadge();
      }
    });
  }

  // ------------------------------------------------------------------
  // Input detection — each site is slightly different; try generic first.
  // ------------------------------------------------------------------

  function findInput() {
    const candidates = [
      "#prompt-textarea", // ChatGPT
      'div[contenteditable="true"][data-virtualkeyboard]', // Claude (newer)
      'div[contenteditable="true"][translate="no"]', // Claude (alt)
      "rich-textarea .ql-editor", // Gemini
      "rich-textarea textarea",
      'textarea[data-testid*="prompt"]',
      'textarea[placeholder*="Message"]',
      'textarea[placeholder*="message"]',
      'textarea[placeholder*="Ask"]',
      'textarea[placeholder*="ask"]',
      'textarea[placeholder*="Send"]',
      "main form textarea",
      "form textarea",
      'main div[contenteditable="true"]',
      'div[contenteditable="true"][role="textbox"]',
      "textarea",
    ];
    for (const sel of candidates) {
      const el = document.querySelector(sel);
      if (el && isVisible(el)) return el;
    }
    return null;
  }

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 15;
  }

  function getText(el) {
    if (!el) return "";
    if (el.tagName === "TEXTAREA") return el.value || "";
    return el.textContent || "";
  }

  function setText(el, value) {
    if (!el) return;
    if (el.tagName === "TEXTAREA") {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        "value"
      ).set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    } else if (el.isContentEditable) {
      // For contenteditable divs (Claude, Gemini's rich-textarea)
      el.focus();
      // Wipe existing content then insert
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand("insertText", false, value);
      el.dispatchEvent(new InputEvent("input", { bubbles: true }));
    }
  }

  function estimateTokens(text) {
    // Cheap heuristic — 1 token ≈ 4 chars on average English.
    return Math.max(1, Math.round((text || "").length / 4));
  }

  // ------------------------------------------------------------------
  // Inject the preamble into the input if not already there.
  // ------------------------------------------------------------------

  function injectPreamble() {
    if (!enabled) return false;
    const el = findInput();
    if (!el) return false;

    const current = getText(el);
    if (!current.trim()) return false;
    if (current.includes(PREAMBLE_MARKER)) return false;

    const preamble = window.MINTOKEN_SKILL || window.MINTOKEN_SKILL_TINY;
    const combined = preamble + "\n\n" + current;
    setText(el, combined);

    // Rough savings tracking. We assume the model would've produced a
    // response ~3x the size of a compressed one; conservative ~100
    // tokens saved per message on average.
    savedEstimate += 100;
    try {
      localStorage.setItem(LS_SAVED, String(savedEstimate));
    } catch {}
    if (chrome && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set({ mintokenSaved: savedEstimate });
    }
    updateBadge();
    return true;
  }

  // ------------------------------------------------------------------
  // Hook submit: Enter key (not Shift-Enter) + Send button clicks.
  // ------------------------------------------------------------------

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Enter") return;
      if (e.shiftKey || e.altKey) return;
      const active = document.activeElement;
      const input = findInput();
      if (!input) return;
      if (active !== input && !input.contains(active)) return;
      // Inject BEFORE the Enter reaches the site's handler.
      injectPreamble();
    },
    true // capture — runs before bubbled site listeners
  );

  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const hint = (
        btn.getAttribute("aria-label") ||
        btn.getAttribute("data-testid") ||
        btn.textContent ||
        ""
      ).toLowerCase();
      if (/send|submit|arrow-up|generate|ask/.test(hint)) {
        injectPreamble();
      }
    },
    true
  );

  // ------------------------------------------------------------------
  // Floating toggle badge — bottom-right corner, small + unobtrusive.
  // ------------------------------------------------------------------

  let badge;

  function renderBadge() {
    if (badge) return;
    badge = document.createElement("div");
    badge.id = "__mintoken_badge__";
    badge.addEventListener("click", () => {
      enabled = !enabled;
      try {
        localStorage.setItem(LS_ENABLED, String(enabled));
      } catch {}
      if (chrome && chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.set({ mintokenEnabled: enabled });
      }
      updateBadge();
    });
    document.body.appendChild(badge);
    updateBadge();
  }

  function updateBadge() {
    if (!badge) return;
    badge.className = enabled
      ? "__mintoken_badge on"
      : "__mintoken_badge off";
    badge.innerHTML = `
      <span class="dot"></span>
      <span class="label">${enabled ? "MINTOKEN" : "MINTOKEN OFF"}</span>
      ${
        enabled && savedEstimate > 0
          ? `<span class="sep">·</span><span class="saved">~${formatN(savedEstimate)} tok saved</span>`
          : ""
      }
    `;
  }

  function formatN(n) {
    if (n < 1000) return n.toString();
    if (n < 1_000_000) return (n / 1000).toFixed(1) + "k";
    return (n / 1_000_000).toFixed(1) + "M";
  }

  // Wait for body, then render. Some SPAs replace the body later — re-render
  // if needed.
  function ensureBadge() {
    if (document.body) {
      renderBadge();
    } else {
      setTimeout(ensureBadge, 200);
    }
  }
  ensureBadge();

  // Re-render if site SPA unmounts us during nav
  const mo = new MutationObserver(() => {
    if (!document.body) return;
    if (!document.getElementById("__mintoken_badge__")) {
      badge = null;
      renderBadge();
    }
  });
  if (document.body) mo.observe(document.body, { childList: true });
})();
