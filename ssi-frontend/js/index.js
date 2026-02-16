// js/index.js
(function initIndex() {
  const user = getStoredUser();
  const quick = document.getElementById("quickAccess");
  if (!quick) return;

  if (user?.id) {
    quick.innerHTML = `
      <h3 style="margin-bottom: var(--space-5);">Quick Access</h3>
      <div class="btn-row">
        <a class="btn btn-primary" href="./app.html">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"/>
            <rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/>
          </svg>
          Open Dashboard
        </a>
        <a class="btn btn-ghost" href="./chat.html">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Go to Chat
        </a>
        <button id="logoutBtn" class="btn btn-danger">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
          </svg>
          Logout
        </button>
      </div>
      <div style="margin-top: var(--space-4); padding: var(--space-4); background: var(--surface-200); border: 1px solid var(--border-default); border-radius: var(--radius-md);">
        <p class="muted" style="margin: 0; font-size: 0.9375rem;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          Signed in as <strong style="color: var(--text-primary);">${user.name || "User"}</strong> 
          <span style="color: var(--text-tertiary);">(${user.email})</span>
        </p>
      </div>
    `;
    document.getElementById("logoutBtn")?.addEventListener("click", () => {
      clearStoredUser();
      location.reload();
    });
  }
})();