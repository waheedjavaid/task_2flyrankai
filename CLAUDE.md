# CLAUDE.md — project rules

Rules learned from FE-05 (vague-prompt vs. spec-driven-prompt drill).
Each rule below failed in round 1 and is testable, not vibes.

## 1. Validation logic lives in a DOM-free module and ships with unit tests.
Never inline validation directly inside a form's submit handler. Write it
as pure functions (input in, `{valid, message}` out) in its own file with
no `document` access, so it can be unit tested under `node:test` (or the
project's test runner) without a browser. A PR that adds or changes a
validation rule without a corresponding test is not done. This is the
single biggest gap round 1 had: zero tests meant zero caught bugs.

## 2. Every optional-pair field (e.g. password + confirm) must have an
explicit three-state check: both-empty (valid, unchanged), both-filled
(validate + compare), and exactly-one-filled (its own named error, not a
generic mismatch). Round 1 collapsed this into a single equality check
and had no path for "user is halfway through changing their password."
If a form has any field that's optional-but-paired, write the
exactly-one-filled case as its own test before writing the UI.

## 3. No `alert()` for form errors, ever. Errors render inline, next to
the field that caused them, in an element wired via `aria-describedby`
with `aria-live="polite"`, and the invalid input gets `aria-invalid="true"`.
On failed submit, focus moves to the first invalid field. This is a hard
rule, not a nice-to-have — `alert()` blocks the page, isn't associated
with any field, and is the first thing round 1 reached for.

## 4. Every visible form input has a real `<label for="...">`. Placeholder
text is never a substitute for a label — it disappears on focus and
isn't reliably exposed to assistive tech. Round 1 used placeholders as
labels on every field.

## 5. When prompting for a feature, always give: the exact files to
create/modify, the validation/business rules per field in plain language,
2+ concrete example inputs and their expected outputs, and a verification
step ("write tests, run them, don't stop until they pass"). A one-line
prompt with no constraints reliably produces code that looks done but
skips edge cases, accessibility, and tests — confirmed directly by this
drill's round 1 vs. round 2 diff.
