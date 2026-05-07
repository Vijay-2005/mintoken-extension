/**
 * Popup script — toolbar button dropdown.
 *
 * All state lives in chrome.storage.sync (synced across the user's
 * Chrome profile). Content scripts read + write the same keys so the
 * badge + popup stay in lockstep.
 */

const SUPPORTED_SITES = 14;

const toggle = document.getElementById("toggle");
const savedEl = document.getElementById("saved");
const sitesEl = document.getElementById("sites");

sitesEl.textContent = SUPPORTED_SITES.toString();

chrome.storage.sync.get(["mintokenEnabled", "mintokenSaved"], (data) => {
  toggle.checked = data.mintokenEnabled !== false;
  savedEl.textContent = formatNumber(data.mintokenSaved || 0);
});

toggle.addEventListener("change", () => {
  chrome.storage.sync.set({ mintokenEnabled: toggle.checked });
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.mintokenSaved && typeof changes.mintokenSaved.newValue === "number") {
    savedEl.textContent = formatNumber(changes.mintokenSaved.newValue);
  }
  if (changes.mintokenEnabled) {
    toggle.checked = !!changes.mintokenEnabled.newValue;
  }
});

function formatNumber(n) {
  if (n < 1000) return n.toString();
  if (n < 1_000_000) return (n / 1000).toFixed(1) + "k";
  return (n / 1_000_000).toFixed(1) + "M";
}
