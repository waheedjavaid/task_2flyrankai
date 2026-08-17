# WORKFLOW.md — Vague Prompt vs. Spec-Driven Prompt

**Feature:** account settings form (display name, email, password change,
timezone, notification toggle) with client-side validation.

**Round 1 prompt** (fresh session, one sentence): *"Build a settings form
with validation."*

**Round 2 prompt** (separate fresh session): file layout specified
(`settings.html` / `settings.js` / a DOM-free `validation.js`), explicit
per-field rules — required vs. optional, trimming, length limits, and the
password-pair rule — plus six example input→output pairs, and a
verification step: write `validation.js`, then write `node:test` unit
tests, run them, don't stop until they pass.

## Correctness

Round 1's email check (`email.includes("@")`) passes obviously-broken
input like `"jane@"`. It also never validates password *length* —
`password="a"`, `confirmPassword="a"` is accepted as "valid." Round 2's
`validateEmail` uses an anchored regex requiring a real TLD, and
`validatePasswordChange` enforces an 8-character minimum — both are
covered by dedicated tests (see `diff-round1-vs-round2.patch` and
`round-2/tests/validation.test.js`).

## The AI mistake I caught

Round 1 has no concept of "changing your password is optional." If a
user fills in `password` but leaves `confirmPassword` blank (or vice
versa), round 1 treats that as a plain mismatch and blocks the *whole
form* — including the display name and timezone changes the user was
also trying to save — with no explanation beyond a generic alert. Round
2's `validatePasswordChange` treats "exactly one of the two fields
filled" as its own distinct error state, separate from "not changing
password" and "mismatched," with a message that says so, and it's the
only branch with two dedicated tests.

## Accessibility

Round 1 uses `placeholder` as the only label (disappears on focus, never
exposed to assistive tech) and reports every error via a blocking
`alert()` disconnected from the field that caused it. Round 2 gives every
input a real `<label for>`, wires `aria-describedby` to an inline
`aria-live="polite"` error region, marks invalid fields with
`aria-invalid`, and moves focus to the first invalid field on failed
submit. None of this showed up in round 1's output on its own — it only
appeared because round 2's prompt named it as a constraint.

## Review effort

Round 1 took under a minute to generate and looked done at a glance —
that's what made it risky; its bugs only surface if you deliberately try
bad input by hand. Round 2 took longer up front (writing the spec,
watching 15 `node:test` cases run) but needed almost no manual poking
afterward. Net time was lower for round 2: round 1's fast build cost 15+
minutes of me manually retesting edge cases and still not trusting the
result; round 2's automated suite covered the same ground in under a
second, and I trust it because I can read exactly what was checked.

## Bottom line

Round 1 optimizes for looking finished. Round 2 optimizes for being
finished. Output quality tracked prompt specificity far more than it
tracked the "difficulty" of the feature — a settings form is trivial
either way, but only one version is safe to ship.
