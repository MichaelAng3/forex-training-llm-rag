// js/login.js
(function initLogin() {
  const form = document.getElementById("loginForm");
  const msg = document.getElementById("msg");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.className = "form-msg";
    msg.textContent = "";

    const payload = {
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value,
    };

    try {
      const user = await apiRequest("/users/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStoredUser(user);
      msg.classList.add("ok");
      msg.textContent = "Login successful. Redirecting...";
      setTimeout(() => (window.location.href = "./app.html"), 400);
    } catch (err) {
      msg.classList.add("error");
      msg.textContent = err.message || "Login failed";
    }
  });
})();
