// js/quizzes.js
(function initQuizzes() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  document.getElementById("userPill").textContent = `${user.name || "User"} • ${user.email}`;
  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearStoredUser();
    window.location.href = "./login.html";
  });

  const listBox = document.getElementById("quizList");
  const detailBox = document.getElementById("quizDetail");
  const msg = document.getElementById("msg");

  let selectedQuizId = null;
  let currentQuizData = null;

  function formatQuizReview(detail) {
    const quiz = detail.quiz;
    const questions = detail.questions || [];

    return `
      <div style="display: grid; gap: var(--space-5);">
        <div style="padding: var(--space-5); background: var(--surface-300); border-radius: var(--radius-lg); border: 1px solid var(--border-default);">
          <h3 style="margin: 0 0 var(--space-3); color: var(--text-primary);">${quiz.title || `Quiz #${quiz.id}`}</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--space-3); margin-top: var(--space-4);">
            <div>
              <div style="font-size: 0.8125rem; color: var(--text-tertiary); margin-bottom: var(--space-1);">Score</div>
              <div style="font-size: 1.75rem; font-weight: 700; color: ${Number(quiz.score_percent) >= 70 ? 'var(--success)' : Number(quiz.score_percent) >= 50 ? 'var(--warning)' : 'var(--danger)'};">
                ${Number(quiz.score_percent).toFixed(1)}%
              </div>
            </div>
            <div>
              <div style="font-size: 0.8125rem; color: var(--text-tertiary); margin-bottom: var(--space-1);">Questions</div>
              <div style="font-size: 1.75rem; font-weight: 700; color: var(--text-primary);">${quiz.total_questions}</div>
            </div>
            <div>
              <div style="font-size: 0.8125rem; color: var(--text-tertiary); margin-bottom: var(--space-1);">Correct</div>
              <div style="font-size: 1.75rem; font-weight: 700; color: var(--success);">${quiz.correct_answers}</div>
            </div>
            <div>
              <div style="font-size: 0.8125rem; color: var(--text-tertiary); margin-bottom: var(--space-1);">Created</div>
              <div style="font-size: 0.875rem; font-weight: 600; color: var(--text-secondary); margin-top: var(--space-2);">
                ${new Date(quiz.created_at).toLocaleDateString()}<br/>
                <span style="font-size: 0.75rem; color: var(--text-tertiary);">
                  ${new Date(quiz.created_at).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 style="margin: 0 0 var(--space-4); color: var(--text-primary); font-size: 1.125rem;">Review (${questions.length} Questions)</h4>
          <div style="display: grid; gap: var(--space-4);">
            ${questions.map((q, index) => {
              const isCorrect = q.is_correct;
              const hasAnswer = q.user_answer !== null && q.user_answer !== undefined;
              
              return `
                <div style="padding: var(--space-5); background: var(--surface-300); border-radius: var(--radius-lg); border-left: 4px solid ${isCorrect ? 'var(--success)' : hasAnswer ? 'var(--danger)' : 'var(--text-muted)'};">
                  <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: var(--space-3);">
                    <div style="font-size: 0.875rem; font-weight: 600; color: var(--accent-blue);">Question ${q.order_index + 1}</div>
                    ${hasAnswer ? `<div style="padding: 4px 12px; background: ${isCorrect ? 'var(--success-subtle)' : 'var(--danger-subtle)'}; color: ${isCorrect ? 'var(--success)' : 'var(--danger)'}; border-radius: var(--radius-full); font-size: 0.75rem; font-weight: 600;">${isCorrect ? '✓ Correct' : '✗ Incorrect'}</div>` : ''}
                  </div>
                  <div style="margin-bottom: var(--space-4); font-size: 1rem; color: var(--text-primary); line-height: 1.6; font-weight: 500;">${q.question_text}</div>
                  ${q.mcq_options && q.mcq_options.options ? `
                    <div style="display: grid; gap: var(--space-2);">
                      ${q.mcq_options.options.map(opt => {
                        const isUserAnswer = q.user_answer === opt.label;
                        const isCorrectAnswer = q.mcq_options.correct_label === opt.label;
                        
                        // Determine styling - only show green for correct answer, red ONLY if user was wrong
                        let bgColor = 'var(--surface-200)';
                        let borderColor = 'var(--border-default)';
                        let labelBg = 'var(--surface-100)';
                        let labelColor = 'var(--text-tertiary)';
                        let textColor = 'var(--text-secondary)';
                        let icon = '';
                        
                        // Always show the correct answer in green
                        if (isCorrectAnswer) {
                          bgColor = 'var(--success-subtle)';
                          borderColor = 'var(--success)';
                          labelBg = 'var(--success)';
                          labelColor = 'white';
                          textColor = 'var(--text-primary)';
                          icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="2.5" style="flex-shrink: 0;"><polyline points="20 6 9 17 4 12"/></svg>';
                        }
                        
                        // Only show user's answer in red if they were actually incorrect AND this was their choice
                        if (isUserAnswer && !isCorrect && !isCorrectAnswer) {
                          bgColor = 'var(--danger-subtle)';
                          borderColor = 'var(--danger)';
                          labelBg = 'var(--danger)';
                          labelColor = 'white';
                          textColor = 'var(--text-primary)';
                          icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" stroke-width="2.5" style="flex-shrink: 0;"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
                        }
                        
                        return `
                          <div style="padding: var(--space-3); background: ${bgColor}; border: 1px solid ${borderColor}; border-radius: var(--radius-md); display: flex; align-items: center; gap: var(--space-3);">
                            <div style="width: 28px; height: 28px; background: ${labelBg}; color: ${labelColor}; border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.875rem; flex-shrink: 0;">${opt.label}</div>
                            <div style="color: ${textColor}; flex: 1;">${opt.text}</div>
                            ${icon}
                          </div>
                        `;
                      }).join('')}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function formatQuizTaking(detail) {
    const quiz = detail.quiz;
    const questions = detail.questions || [];
    currentQuizData = detail;

    return `
      <div style="display: grid; gap: var(--space-5);">
        <div style="padding: var(--space-5); background: var(--surface-300); border-radius: var(--radius-lg); border: 1px solid var(--border-default);">
          <h3 style="margin: 0 0 var(--space-2); color: var(--text-primary);">${quiz.title || `Quiz #${quiz.id}`}</h3>
          <p style="color: var(--text-tertiary); margin: 0;">Answer all ${quiz.total_questions} questions and submit to see your score.</p>
        </div>

        <div id="quizQuestionsContainer">
          <h4 style="margin: 0 0 var(--space-4); color: var(--text-primary); font-size: 1.125rem;">Questions (${questions.length})</h4>
          <div style="display: grid; gap: var(--space-4);">
            ${questions.map((q, index) => `
              <div style="padding: var(--space-5); background: var(--surface-300); border-radius: var(--radius-lg); border: 1px solid var(--border-default);">
                <div style="margin-bottom: var(--space-3);">
                  <div style="font-size: 0.875rem; font-weight: 600; color: var(--accent-blue); margin-bottom: var(--space-2);">Question ${q.order_index + 1}</div>
                  <div style="font-size: 1rem; color: var(--text-primary); line-height: 1.6; font-weight: 500;">${q.question_text}</div>
                </div>
                ${q.mcq_options && q.mcq_options.options ? `
                  <div style="display: grid; gap: var(--space-2);" data-question-id="${q.id}">
                    ${q.mcq_options.options.map(opt => `
                      <label class="quiz-option" style="padding: var(--space-3); background: var(--surface-200); border: 1px solid var(--border-default); border-radius: var(--radius-md); display: flex; align-items: center; gap: var(--space-3); cursor: pointer; transition: all var(--transition-fast);">
                        <input type="radio" name="question_${q.id}" value="${opt.label}" style="width: 18px; height: 18px; cursor: pointer; accent-color: var(--accent-blue);">
                        <div style="width: 28px; height: 28px; background: var(--surface-100); color: var(--text-tertiary); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.875rem; flex-shrink: 0;">${opt.label}</div>
                        <div style="color: var(--text-secondary); flex: 1;">${opt.text}</div>
                      </label>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="display: flex; justify-content: center; padding: var(--space-4);">
          <button id="submitQuizBtn" class="btn btn-success" style="padding: var(--space-4) var(--space-8); font-size: 1rem;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 8px;">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Submit Quiz
          </button>
        </div>
      </div>
    `;
  }

  async function submitQuiz() {
    if (!currentQuizData) return;

    const questions = currentQuizData.questions || [];
    const answered = [];

    for (const q of questions) {
      const selected = document.querySelector(`input[name="question_${q.id}"]:checked`);
      if (selected) {
        answered.push({ questionId: q.id, answer: selected.value });
      }
    }

    if (answered.length !== questions.length) {
      alert(`Please answer all ${questions.length} questions before submitting.`);
      return;
    }

    msg.textContent = "Submitting quiz...";
    msg.style.color = "var(--warning)";

    try {
      for (const ans of answered) {
        await apiRequest(`/quizzes/${selectedQuizId}/questions/${ans.questionId}/answer`, {
          method: "POST",
          body: JSON.stringify({ user_answer: ans.answer }),
        });
      }

      msg.textContent = "Quiz submitted! Loading results...";
      msg.style.color = "var(--success)";

      const detail = await apiRequest(`/quizzes/${selectedQuizId}`);
      detailBox.innerHTML = formatQuizReview(detail);
      await loadQuizzes();
      msg.textContent = `Quiz completed! Score: ${detail.quiz.score_percent.toFixed(1)}%`;
    } catch (e) {
      msg.textContent = `Error: ${e.message}`;
      msg.style.color = "var(--danger)";
    }
  }

  async function loadQuizzes() {
    listBox.innerHTML = '<div style="text-align: center; padding: var(--space-6); color: var(--text-tertiary);">Loading...</div>';
    if (!selectedQuizId) {
      detailBox.innerHTML = '<div style="text-align: center; padding: var(--space-10); color: var(--text-tertiary);">Select a quiz to view details</div>';
    }
    msg.textContent = "Loading quizzes...";
    msg.style.color = "var(--text-tertiary)";

    try {
      const quizzes = await apiRequest(`/users/${user.id}/quizzes`);
      
      if (!quizzes.length) {
        listBox.innerHTML = '<p style="text-align: center; padding: var(--space-6); color: var(--text-tertiary);">No quizzes found.</p>';
        msg.textContent = "No quizzes found.";
        msg.style.color = "var(--text-muted)";
        return;
      }

      msg.textContent = `${quizzes.length} quiz${quizzes.length !== 1 ? 'zes' : ''} found`;
      msg.style.color = "var(--success)";
      
      listBox.innerHTML = '';
      quizzes.forEach((q) => {
        const div = document.createElement("div");
        div.className = "chat-item";
        if (selectedQuizId === q.id) {
          div.classList.add("active");
        }
        
        const scorePercent = Number(q.score_percent);
        const hasBeenTaken = q.correct_answers > 0 || scorePercent > 0;
        
        div.innerHTML = `
          <div class="title">${q.title || "Quiz #" + q.id}</div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: var(--space-2);">
            <span style="font-size: 1.25rem; font-weight: 700; color: ${hasBeenTaken ? (scorePercent >= 70 ? 'var(--success)' : scorePercent >= 50 ? 'var(--warning)' : 'var(--danger)') : 'var(--text-muted)'};">
              ${hasBeenTaken ? scorePercent.toFixed(1) + '%' : 'Not taken'}
            </span>
            <span class="meta">${new Date(q.created_at).toLocaleDateString()}</span>
          </div>
          ${hasBeenTaken ? `
            <div style="width: 100%; height: 4px; background: var(--surface-100); border-radius: var(--radius-full); margin-top: var(--space-2); overflow: hidden;">
              <div style="width: ${scorePercent}%; height: 100%; background: ${scorePercent >= 70 ? 'var(--success)' : scorePercent >= 50 ? 'var(--warning)' : 'var(--danger)'}; transition: width 0.3s ease;"></div>
            </div>
          ` : `
            <a href="./take-quiz.html?id=${q.id}" class="btn btn-primary" style="width: 100%; margin-top: var(--space-2); text-align: center; display: inline-flex; align-items: center; justify-content: center; text-decoration: none;" onclick="event.stopPropagation();">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 6px;">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
              Take Quiz
            </a>
          `}
        `;
        
        div.addEventListener("click", async () => {
          selectedQuizId = q.id;
          document.querySelectorAll(".chat-item").forEach(item => item.classList.remove("active"));
          div.classList.add("active");
          
          detailBox.innerHTML = '<div style="text-align: center; padding: var(--space-10); color: var(--text-tertiary);">Loading quiz...</div>';
          
          try {
            const detail = await apiRequest(`/quizzes/${q.id}`);
            const hasAnswers = detail.questions.some(q => q.user_answer !== null && q.user_answer !== undefined);
            
            if (hasAnswers) {
              detailBox.innerHTML = formatQuizReview(detail);
            } else {
              // Quiz not taken yet - show message and button to take it
              detailBox.innerHTML = `
                <div style="text-align: center; padding: var(--space-10);">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" stroke-width="1.5" style="margin: 0 auto var(--space-4); opacity: 0.5;">
                    <path d="M9 11l3 3L22 4"/>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                  </svg>
                  <h3 style="color: var(--text-primary); margin-bottom: var(--space-2);">Quiz Not Started</h3>
                  <p style="color: var(--text-tertiary); margin-bottom: var(--space-6);">
                    This quiz hasn't been taken yet. Click below to start answering the questions.
                  </p>
                  <a href="./take-quiz.html?id=${q.id}" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: var(--space-2);">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polygon points="5 3 19 12 5 21 5 3"/>
                    </svg>
                    Take Quiz Now
                  </a>
                </div>
              `;
            }
          } catch (e) {
            detailBox.innerHTML = `<div style="text-align: center; padding: var(--space-10); color: var(--danger);">Error: ${e.message}</div>`;
          }
        });
        
        listBox.appendChild(div);
      });
      
      if (!selectedQuizId && quizzes.length > 0) {
        listBox.firstChild.click();
      }
    } catch (e) {
      msg.textContent = `Error: ${e.message}`;
      msg.style.color = "var(--danger)";
      listBox.innerHTML = `<p style="text-align: center; padding: var(--space-6); color: var(--danger);">Failed to load quizzes</p>`;
    }
  }

  async function createAutoQuiz() {
    msg.textContent = "Preparing auto quiz...";
    msg.style.color = "var(--warning)";
    
    try {
      const cards = await apiRequest(`/users/${user.id}/flashcards?only_active=true`);
      const ids = cards.slice(0, 10).map((c) => c.id);
      
      if (!ids.length) {
        msg.textContent = "No active flashcards available.";
        msg.style.color = "var(--danger)";
        return;
      }

      await apiRequest(`/users/${user.id}/quizzes/auto-mcq`, {
        method: "POST",
        body: JSON.stringify({ title: "Auto MCQ Quiz", flashcard_ids: ids }),
      });

      msg.textContent = "Auto quiz created successfully!";
      msg.style.color = "var(--success)";
      selectedQuizId = null;
      await loadQuizzes();
    } catch (e) {
      msg.textContent = `Error: ${e.message}`;
      msg.style.color = "var(--danger)";
    }
  }

  document.getElementById("refreshBtn").addEventListener("click", loadQuizzes);
  document.getElementById("autoQuizBtn").addEventListener("click", createAutoQuiz);

  loadQuizzes();
})();