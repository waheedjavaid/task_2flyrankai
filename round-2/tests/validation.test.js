const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateDisplayName,
  validateEmail,
  validatePasswordChange,
  validateTimezone,
  validateSettingsForm,
} = require('../validation.js');

const TIMEZONES = ['UTC', 'EST', 'PST'];

test('displayName: trims and accepts a normal name', () => {
  const r = validateDisplayName(' Jane ');
  assert.equal(r.valid, true);
  assert.equal(r.value, 'Jane');
});

test('displayName: rejects empty / whitespace-only', () => {
  assert.equal(validateDisplayName('').valid, false);
  assert.equal(validateDisplayName('   ').valid, false);
});

test('displayName: rejects over 50 chars', () => {
  assert.equal(validateDisplayName('a'.repeat(51)).valid, false);
});

test('email: accepts and trims/lowercases a normal address', () => {
  const r = validateEmail('  Jane@X.com  ');
  assert.equal(r.valid, true);
  assert.equal(r.value, 'jane@x.com');
});

test('email: rejects missing TLD', () => {
  assert.equal(validateEmail('jane@x').valid, false);
});

test('email: rejects missing @', () => {
  assert.equal(validateEmail('jane.com').valid, false);
});

test('password: blank/blank is valid (not changing password)', () => {
  const r = validatePasswordChange('', '');
  assert.equal(r.valid, true);
  assert.equal(r.changing, false);
});

test('password: exactly one field filled is an error (round-1 missed this)', () => {
  assert.equal(validatePasswordChange('abc123', '').valid, false);
  assert.equal(validatePasswordChange('', 'abc123').valid, false);
});

test('password: too short is rejected even if it matches', () => {
  assert.equal(validatePasswordChange('short', 'short').valid, false);
});

test('password: mismatched values rejected', () => {
  assert.equal(validatePasswordChange('longenough1', 'longenough2').valid, false);
});

test('password: valid change accepted', () => {
  const r = validatePasswordChange('longenough1', 'longenough1');
  assert.equal(r.valid, true);
  assert.equal(r.changing, true);
});

test('timezone: rejects value not in allowed list (covers empty/placeholder)', () => {
  assert.equal(validateTimezone('', TIMEZONES).valid, false);
  assert.equal(validateTimezone('Mars', TIMEZONES).valid, false);
});

test('timezone: accepts an allowed value', () => {
  assert.equal(validateTimezone('UTC', TIMEZONES).valid, true);
});

test('full form: valid submission with no password change', () => {
  const r = validateSettingsForm(
    { displayName: ' Jane ', email: ' jane@x.com ', password: '', confirmPassword: '', timezone: 'UTC' },
    TIMEZONES
  );
  assert.equal(r.valid, true);
  assert.deepEqual(r.errors, {});
});

test('full form: collects multiple simultaneous errors', () => {
  const r = validateSettingsForm(
    { displayName: '', email: 'bad', password: 'x', confirmPassword: '', timezone: '' },
    TIMEZONES
  );
  assert.equal(r.valid, false);
  assert.ok(r.errors.displayName);
  assert.ok(r.errors.email);
  assert.ok(r.errors.password);
  assert.ok(r.errors.timezone);
});
