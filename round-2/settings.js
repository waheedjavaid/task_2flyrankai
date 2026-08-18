(function () {
  const form = document.getElementById('settingsForm');
  const status = document.getElementById('formStatus');
  const TIMEZONES = ['UTC', 'EST', 'PST'];

  const fieldOrder = ['displayName', 'email', 'password', 'timezone'];
  const errorElFor = {
    displayName: document.getElementById('displayName-error'),
    email: document.getElementById('email-error'),
    password: document.getElementById('password-error'),
    timezone: document.getElementById('timezone-error'),
  };
  const inputElFor = {
    displayName: document.getElementById('displayName'),
    email: document.getElementById('email'),
    password: document.getElementById('password'),
    confirmPassword: document.getElementById('confirmPassword'),
    timezone: document.getElementById('timezone'),
  };

  function clearErrors() {
    for (const field of fieldOrder) {
      errorElFor[field].textContent = '';
      inputElFor[field].removeAttribute('aria-invalid');
    }
    inputElFor.confirmPassword.removeAttribute('aria-invalid');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrors();
    status.textContent = '';

    const fields = {
      displayName: inputElFor.displayName.value,
      email: inputElFor.email.value,
      password: inputElFor.password.value,
      confirmPassword: inputElFor.confirmPassword.value,
      timezone: inputElFor.timezone.value,
    };

    const result = window.Validation.validateSettingsForm(fields, TIMEZONES);

    if (!result.valid) {
      let firstInvalidEl = null;
      for (const field of fieldOrder) {
        const message = result.errors[field];
        if (!message) continue;
        errorElFor[field].textContent = message;
        inputElFor[field].setAttribute('aria-invalid', 'true');
        if (field === 'password') inputElFor.confirmPassword.setAttribute('aria-invalid', 'true');
        if (!firstInvalidEl) firstInvalidEl = inputElFor[field];
      }
      if (firstInvalidEl) firstInvalidEl.focus();
      status.textContent = 'Please fix the errors above.';
      return;
    }

    status.textContent = 'Settings saved.';
  });
})();
