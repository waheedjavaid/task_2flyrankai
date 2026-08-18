document.getElementById('settingsForm').addEventListener('submit', function(e) {
  e.preventDefault();

  var name = document.getElementById('displayName').value;
  var email = document.getElementById('email').value;
  var password = document.getElementById('password').value;
  var confirmPassword = document.getElementById('confirmPassword').value;

  if (name == "") {
    alert("Name is required");
    return;
  }

  if (!email.includes("@")) {
    alert("Invalid email");
    return;
  }

  if (password != confirmPassword) {
    alert("Passwords don't match");
    return;
  }

  alert("Settings saved!");
});
