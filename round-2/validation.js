// Pure validation functions — no DOM access, so they can be unit tested
// directly under Node with no browser and no bundler.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateDisplayName(rawName) {
  const name = (rawName ?? '').trim();
  if (name.length === 0) {
    return { valid: false, message: 'Display name is required.' };
  }
  if (name.length > 50) {
    return { valid: false, message: 'Display name must be 50 characters or fewer.' };
  }
  return { valid: true, value: name };
}

function validateEmail(rawEmail) {
  const email = (rawEmail ?? '').trim();
  if (email.length === 0) {
    return { valid: false, message: 'Email is required.' };
  }
  if (!EMAIL_RE.test(email)) {
    return { valid: false, message: 'Enter a valid email address.' };
  }
  return { valid: true, value: email.toLowerCase() };
}

// Password change is OPTIONAL: blank/blank is a valid "not changing it" state.
// Exactly one filled is the mistake round-1 missed entirely.
function validatePasswordChange(rawPassword, rawConfirm) {
  const password = rawPassword ?? '';
  const confirm = rawConfirm ?? '';

  const passwordFilled = password.length > 0;
  const confirmFilled = confirm.length > 0;

  if (!passwordFilled && !confirmFilled) {
    return { valid: true, changing: false };
  }
  if (passwordFilled !== confirmFilled) {
    return {
      valid: false,
      message: 'Fill in both password fields to change your password.',
    };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters.' };
  }
  if (password !== confirm) {
    return { valid: false, message: 'Passwords do not match.' };
  }
  return { valid: true, changing: true, value: password };
}

function validateTimezone(rawTimezone, allowedTimezones) {
  if (!allowedTimezones.includes(rawTimezone)) {
    return { valid: false, message: 'Choose a timezone.' };
  }
  return { valid: true, value: rawTimezone };
}

// Runs every field check and returns a per-field error map plus overall validity.
// Order matters for focus-management in the UI (first error in field order).
function validateSettingsForm(fields, allowedTimezones) {
  const results = {
    displayName: validateDisplayName(fields.displayName),
    email: validateEmail(fields.email),
    password: validatePasswordChange(fields.password, fields.confirmPassword),
    timezone: validateTimezone(fields.timezone, allowedTimezones),
  };

  const errors = {};
  for (const [field, result] of Object.entries(results)) {
    if (!result.valid) errors[field] = result.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    results,
  };
}

const Validation = {
  validateDisplayName,
  validateEmail,
  validatePasswordChange,
  validateTimezone,
  validateSettingsForm,
};

// Works as a CommonJS module (for node:test) and as a plain <script> tag (for the browser).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Validation;
} else {
  window.Validation = Validation;
}
