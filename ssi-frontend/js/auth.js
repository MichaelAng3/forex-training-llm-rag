// js/auth.js
function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function setStoredUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

function clearStoredUser() {
  localStorage.removeItem("user");
  localStorage.removeItem("activeChatId");
}

function requireAuthOrRedirect() {
  const u = getStoredUser();
  if (!u?.id) {
    window.location.href = "./login.html";
    return null;
  }
  return u;
}
