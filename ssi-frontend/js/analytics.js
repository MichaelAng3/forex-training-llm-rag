// js/analytics.js
(function initAnalytics() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  document.getElementById("userPill").textContent = `${user.name || "User"} • ${user.email}`;
  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearStoredUser();
    window.location.href = "./login.html";
  });

  const overview = document.getElementById("overviewOut");
  const progress = document.getElementById("progressOut");
  const flashstats = document.getElementById("flashstatsOut");
  const msg = document.getElementById("msg");

  function formatOverview(data) {
    return `
      <div style="display: grid; gap: var(--space-4);">
        <div style="display: flex; justify-content: space-between; padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--accent-blue);">
          <span style="color: var(--text-tertiary);">Total Flashcards</span>
          <strong style="color: var(--accent-blue); font-size: 1.25rem;">${data.total_flashcards || 0}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--success);">
          <span style="color: var(--text-tertiary);">Total Quizzes</span>
          <strong style="color: var(--success); font-size: 1.25rem;">${data.total_quizzes || 0}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--warning);">
          <span style="color: var(--text-tertiary);">Average Quiz Score</span>
          <strong style="color: var(--warning); font-size: 1.25rem;">${data.avg_quiz_score !== null && data.avg_quiz_score !== undefined ? data.avg_quiz_score.toFixed(1) : '0'}%</strong>
        </div>
        <div style="display: flex; justify-content: space-between; padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--danger);">
          <span style="color: var(--text-tertiary);">Last Quiz Score</span>
          <strong style="color: var(--danger); font-size: 1.25rem;">${data.last_quiz_score !== null && data.last_quiz_score !== undefined ? data.last_quiz_score.toFixed(1) : '0'}%</strong>
        </div>
        ${data.accuracy_last_10_questions !== null && data.accuracy_last_10_questions !== undefined ? `
          <div style="display: flex; justify-content: space-between; padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid var(--accent-blue-bright);">
            <span style="color: var(--text-tertiary);">Accuracy (Last 10 Questions)</span>
            <strong style="color: var(--accent-blue-bright); font-size: 1.25rem;">${data.accuracy_last_10_questions.toFixed(1)}%</strong>
          </div>
        ` : ''}
      </div>
    `;
  }

  function formatProgress(data) {
    if (!data.quizzes || data.quizzes.length === 0) {
      return '<p style="color: var(--text-tertiary); text-align: center; padding: var(--space-6);">No quiz progress data available yet.</p>';
    }

    return `
      <div style="display: grid; gap: var(--space-3);">
        ${data.quizzes.map((quiz, index) => `
          <div style="padding: var(--space-4); background: var(--surface-300); border-radius: var(--radius-md); border: 1px solid var(--border-default);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-2);">
              <div>
                <h4 style="font-size: 0.9375rem; margin: 0; color: var(--text-primary);">${quiz.title || `Quiz #${quiz.quiz_id}`}</h4>
                <p style="font-size: 0.8125rem; color: var(--text-tertiary); margin: var(--space-1) 0 0;">
                  ${new Date(quiz.created_at).toLocaleString()}
                </p>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 1.5rem; font-weight: 700; color: ${quiz.score_percent >= 70 ? 'var(--success)' : quiz.score_percent >= 50 ? 'var(--warning)' : 'var(--danger)'};">
                  ${quiz.score_percent.toFixed(1)}%
                </div>
              </div>
            </div>
            <div style="width: 100%; height: 6px; background: var(--surface-100); border-radius: var(--radius-full); overflow: hidden;">
              <div style="width: ${quiz.score_percent}%; height: 100%; background: ${quiz.score_percent >= 70 ? 'var(--success)' : quiz.score_percent >= 50 ? 'var(--warning)' : 'var(--danger)'}; transition: width 0.3s ease;"></div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function formatFlashcardStats(stats) {
    if (!stats || stats.length === 0) {
      return '<p style="color: var(--text-tertiary); text-align: center; padding: var(--space-6);">No flashcard statistics available yet.</p>';
    }

    const totalAttempts = stats.reduce((sum, s) => sum + (s.total_attempts || 0), 0);
    const totalCorrect = stats.reduce((sum, s) => sum + (s.correct_attempts || 0), 0);
    const overallAccuracy = totalAttempts > 0 ? (totalCorrect / totalAttempts * 100) : 0;

    return `
      <div style="display: grid; gap: var(--space-4);">
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3);">
          <div style="padding: var(--space-4); background: var(--accent-blue-subtle); border-radius: var(--radius-md); border: 1px solid rgba(94, 156, 255, 0.2); text-align: center;">
            <div style="font-size: 2rem; font-weight: 700; color: var(--accent-blue); margin-bottom: var(--space-2);">${stats.length}</div>
            <div style="font-size: 0.875rem; color: var(--text-secondary);">Total Cards</div>
          </div>
          <div style="padding: var(--space-4); background: var(--success-subtle); border-radius: var(--radius-md); border: 1px solid rgba(45, 212, 191, 0.2); text-align: center;">
            <div style="font-size: 2rem; font-weight: 700; color: var(--success); margin-bottom: var(--space-2);">${totalAttempts}</div>
            <div style="font-size: 0.875rem; color: var(--text-secondary);">Total Attempts</div>
          </div>
          <div style="padding: var(--space-4); background: var(--warning-subtle); border-radius: var(--radius-md); border: 1px solid rgba(251, 191, 36, 0.2); text-align: center;">
            <div style="font-size: 2rem; font-weight: 700; color: var(--warning); margin-bottom: var(--space-2);">${overallAccuracy.toFixed(1)}%</div>
            <div style="font-size: 0.875rem; color: var(--text-secondary);">Overall Accuracy</div>
          </div>
        </div>
        
        <div style="max-height: 400px; overflow-y: auto; display: grid; gap: var(--space-2);">
          ${stats.map(card => `
            <div style="padding: var(--space-3); background: var(--surface-300); border-radius: var(--radius-md); border-left: 3px solid ${card.accuracy && card.accuracy >= 70 ? 'var(--success)' : card.accuracy && card.accuracy >= 50 ? 'var(--warning)' : 'var(--danger)'};">
              <div style="font-size: 0.875rem; color: var(--text-primary); margin-bottom: var(--space-1);">
                <strong>Q:</strong> ${(card.question || '').substring(0, 80)}${(card.question || '').length > 80 ? '...' : ''}
              </div>
              <div style="font-size: 0.8125rem; color: var(--text-tertiary); margin-bottom: var(--space-2);">
                <strong>A:</strong> ${(card.answer || '').substring(0, 80)}${(card.answer || '').length > 80 ? '...' : ''}
              </div>
              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); font-size: 0.75rem;">
                <div style="text-align: center; padding: var(--space-2); background: var(--surface-200); border-radius: var(--radius-sm);">
                  <div style="color: var(--text-muted); margin-bottom: 2px;">Attempts</div>
                  <div style="color: var(--text-primary); font-weight: 600;">${card.total_attempts || 0}</div>
                </div>
                <div style="text-align: center; padding: var(--space-2); background: var(--surface-200); border-radius: var(--radius-sm);">
                  <div style="color: var(--text-muted); margin-bottom: 2px;">Correct</div>
                  <div style="color: var(--success); font-weight: 600;">${card.correct_attempts || 0}</div>
                </div>
                <div style="text-align: center; padding: var(--space-2); background: var(--surface-200); border-radius: var(--radius-sm);">
                  <div style="color: var(--text-muted); margin-bottom: 2px;">Accuracy</div>
                  <div style="color: ${card.accuracy && card.accuracy >= 70 ? 'var(--success)' : card.accuracy && card.accuracy >= 50 ? 'var(--warning)' : 'var(--danger)'}; font-weight: 600;">
                    ${card.accuracy !== null && card.accuracy !== undefined ? card.accuracy.toFixed(1) + '%' : 'N/A'}
                  </div>
                </div>
              </div>
              ${card.last_attempt_at ? `
                <div style="margin-top: var(--space-2); font-size: 0.75rem; color: var(--text-muted); text-align: right;">
                  Last attempt: ${new Date(card.last_attempt_at).toLocaleString()}
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  async function loadAll() {
    msg.textContent = "Loading analytics...";
    msg.style.color = "var(--text-tertiary)";
    
    try {
      const [ov, pr, fs] = await Promise.all([
        apiRequest(`/users/${user.id}/stats/overview`),
        apiRequest(`/users/${user.id}/stats/progress`),
        apiRequest(`/users/${user.id}/stats/flashcards`),
      ]);

      overview.innerHTML = formatOverview(ov);
      progress.innerHTML = formatProgress(pr);
      flashstats.innerHTML = formatFlashcardStats(fs);
      
      msg.textContent = "Analytics loaded successfully.";
      msg.style.color = "var(--success)";
    } catch (e) {
      msg.textContent = `Error: ${e.message}`;
      msg.style.color = "var(--danger)";
      overview.innerHTML = '<p style="color: var(--danger); text-align: center; padding: var(--space-6);">Failed to load overview data.</p>';
      progress.innerHTML = '<p style="color: var(--danger); text-align: center; padding: var(--space-6);">Failed to load progress data.</p>';
      flashstats.innerHTML = '<p style="color: var(--danger); text-align: center; padding: var(--space-6);">Failed to load flashcard stats.</p>';
    }
  }

  document.getElementById("refreshBtn").addEventListener("click", loadAll);
  loadAll();
})();