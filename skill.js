// The mintoken compression preamble. Kept SHORT (≈70 tokens) so it costs
// almost nothing to inject per message. The full open-source skill is at
// skills/mintoken/SKILL.md — the short form below carries its essence.
//
// Loaded as a content-script alongside content.js and exposed on window.
window.MINTOKEN_SKILL = `[mintoken mode: respond terse. drop articles (a/an/the), filler (just/really/basically/actually), pleasantries (sure/of course/happy to), hedging. Fragments OK. Short synonyms (fix not "implement a fix for"). Keep code blocks, URLs, file paths, error messages, security warnings, numbers, and proper nouns EXACT. Pattern: [thing] [action] [reason]. Not: "Sure! I'd be happy to help you with that." Yes: "Bug in auth middleware. Fix:"]`;

// Even shorter variant for when the target site has tight character limits
// or the user has long prompts of their own.
window.MINTOKEN_SKILL_TINY = `[mintoken: terse, drop filler, fragments OK, keep code/urls/numbers/warnings exact]`;
