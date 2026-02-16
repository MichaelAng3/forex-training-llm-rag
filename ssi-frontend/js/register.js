// js/register.js
(function initRegister() {
  const form = document.getElementById("registerForm");
  const msg = document.getElementById("msg");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.className = "form-msg";
    msg.textContent = "";

    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirm").value;
    if (password !== confirm) {
      msg.classList.add("error");
      msg.textContent = "Passwords do not match.";
      return;
    }

    const payload = {
      name: document.getElementById("name").value.trim() || null,
      email: document.getElementById("email").value.trim(),
      password,
      confirm_password: confirm,
    };

    try {
      const user = await apiRequest("/users", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStoredUser(user);
      msg.classList.add("ok");
      msg.textContent = "Account created. Redirecting...";
      setTimeout(() => (window.location.href = "./app.html"), 450);
    } catch (err) {
      msg.classList.add("error");
      msg.textContent = err.message || "Registration failed";
    }
  });
})();
