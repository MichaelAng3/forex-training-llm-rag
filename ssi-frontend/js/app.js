// js/app.js
(function initAppDashboard() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  document.getElementById("userPill").textContent = `${user.name || "User"} • ${user.email}`;
  document.getElementById("profileName").textContent = user.name || "(not set)";
  document.getElementById("profileEmail").textContent = user.email;
  document.getElementById("profileId").textContent = String(user.id);

  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearStoredUser();
    window.location.href = "./login.html";
  });

  const overviewBox = document.getElementById("overviewOut");
  const quickStatsBox = document.getElementById("quickStatsOut");

  function formatOverview(ov) {
    return `
      <div style="display: grid; gap: var(--space-3);">
        <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--space-3); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--accent-blue);">
          <span style="color: var(--text-secondary);">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
              <line x1="8" y1="21" x2="16" y2="21"/>
              <line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
            Total Flashcards
          </span>
          <strong style="font-size: 1.5rem; color: var(--accent-blue);">${ov.total_flashcards || 0}</strong>
        </div>
        
        <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--space-3); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--success);">
          <span style="color: var(--text-secondary);">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
            Total Quizzes
          </span>
          <strong style="font-size: 1.5rem; color: var(--success);">${ov.total_quizzes || 0}</strong>
        </div>
        
        <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--space-3); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--warning);">
          <span style="color: var(--text-secondary);">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
            Avg Quiz Score
          </span>
          <strong style="font-size: 1.5rem; color: var(--warning);">${ov.avg_quiz_score !== null && ov.avg_quiz_score !== undefined ? ov.avg_quiz_score.toFixed(1) : '0'}%</strong>
        </div>
        
        <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--space-3); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--danger);">
          <span style="color: var(--text-secondary);">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
              <path d="M18 20V10M12 20V4M6 20v-6"/>
            </svg>
            Last Quiz Score
          </span>
          <strong style="font-size: 1.5rem; color: var(--danger);">${ov.last_quiz_score !== null && ov.last_quiz_score !== undefined ? ov.last_quiz_score.toFixed(1) : '0'}%</strong>
        </div>

        ${ov.accuracy_last_10_questions !== null && ov.accuracy_last_10_questions !== undefined ? `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--space-3); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--accent-blue-bright);">
            <span style="color: var(--text-secondary); font-size: 0.875rem;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              Accuracy (Last 10)
            </span>
            <strong style="font-size: 1.25rem; color: var(--accent-blue-bright);">${ov.accuracy_last_10_questions.toFixed(1)}%</strong>
          </div>
        ` : ''}
      </div>
    `;
  }

  function formatQuickStats(chats, flashcards, quizzes) {
    return `
      <div style="display: grid; gap: var(--space-4);">
        <div style="text-align: center; padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-lg); border: 1px solid var(--border-default);">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" stroke-width="2" style="margin-bottom: var(--space-2);">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <div style="font-size: 2rem; font-weight: 700; color: var(--accent-blue); margin-bottom: var(--space-1);">${chats.length}</div>
          <div style="font-size: 0.875rem; color: var(--text-tertiary);">Chat Sessions</div>
        </div>

        <div style="text-align: center; padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-lg); border: 1px solid var(--border-default);">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="2" style="margin-bottom: var(--space-2);">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
          <div style="font-size: 2rem; font-weight: 700; color: var(--success); margin-bottom: var(--space-1);">${flashcards.length}</div>
          <div style="font-size: 0.875rem; color: var(--text-tertiary);">Flashcards</div>
        </div>

        <div style="text-align: center; padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-lg); border: 1px solid var(--border-default);">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" stroke-width="2" style="margin-bottom: var(--space-2);">
            <path d="M9 11l3 3L22 4"/>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
          </svg>
          <div style="font-size: 2rem; font-weight: 700; color: var(--warning); margin-bottom: var(--space-1);">${quizzes.length}</div>
          <div style="font-size: 0.875rem; color: var(--text-tertiary);">Quizzes Taken</div>
        </div>
      </div>
    `;
  }

  async function loadOverview() {
    try {
      const ov = await apiRequest(`/users/${user.id}/stats/overview`);
      overviewBox.innerHTML = formatOverview(ov);
    } catch (e) {
      overviewBox.innerHTML = `<div style="color: var(--danger); text-align: center; padding: var(--space-6);">Failed to load overview: ${e.message}</div>`;
    }
  }

  async function loadQuick() {
    try {
      const [chats, flashcards, quizzes] = await Promise.all([
        apiRequest(`/users/${user.id}/chat-sessions`),
        apiRequest(`/users/${user.id}/flashcards`),
        apiRequest(`/users/${user.id}/quizzes`),
      ]);

      quickStatsBox.innerHTML = formatQuickStats(chats, flashcards, quizzes);
    } catch (e) {
      quickStatsBox.innerHTML = `<div style="color: var(--danger); text-align: center; padding: var(--space-4);">Failed to load stats</div>`;
    }
  }

  document.getElementById("refreshBtn").addEventListener("click", async () => {
    await Promise.all([loadOverview(), loadQuick()]);
  });

  Promise.all([loadOverview(), loadQuick()]);
})();