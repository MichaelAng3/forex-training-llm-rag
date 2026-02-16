// js/take-quiz.js
(function initTakeQuiz() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  document.getElementById("userPill").textContent = `${user.name || "User"} • ${user.email}`;
  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearStoredUser();
    window.location.href = "./login.html";
  });

  const container = document.getElementById("quizContainer");
  const urlParams = new URLSearchParams(window.location.search);
  const quizId = urlParams.get('id');

  if (!quizId) {
    container.innerHTML = `
      <div class="card">
        <div class="card-inner" style="text-align: center; padding: var(--space-10);">
          <p style="color: var(--danger); font-size: 1.125rem;">No quiz selected</p>
          <a href="./quizzes.html" class="btn btn-primary" style="margin-top: var(--space-4);">Go to Quizzes</a>
        </div>
      </div>
    `;
    return;
  }

  let quizData = null;
  let currentQuestionIndex = 0;
  let userAnswers = {};

  async function loadQuiz() {
    container.innerHTML = `
      <div class="card">
        <div class="card-inner" style="text-align: center; padding: var(--space-10);">
          <p style="color: var(--text-tertiary);">Loading quiz...</p>
        </div>
      </div>
    `;

    try {
      const data = await apiRequest(`/quizzes/${quizId}`);
      quizData = data;
      
      // Initialize user answers
      quizData.questions.forEach(q => {
        userAnswers[q.id] = q.user_answer;
      });

      renderQuiz();
    } catch (e) {
      container.innerHTML = `
        <div class="card">
          <div class="card-inner" style="text-align: center; padding: var(--space-10);">
            <p style="color: var(--danger); font-size: 1.125rem;">Error loading quiz: ${e.message}</p>
            <a href="./quizzes.html" class="btn btn-primary" style="margin-top: var(--space-4);">Go to Quizzes</a>
          </div>
        </div>
      `;
    }
  }

  function renderQuiz() {
    const currentQuestion = quizData.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex) / quizData.questions.length) * 100;
    const answeredCount = Object.values(userAnswers).filter(a => a !== null && a !== undefined).length;

    container.innerHTML = `
      <div class="stack-16" style="padding: var(--space-4) 0;">
        <!-- Quiz Header -->
        <div class="card">
          <div class="card-inner" style="padding: var(--space-4);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-3);">
              <div>
                <h2 style="margin: 0; font-size: 1.25rem;">${quizData.quiz.title || 'Quiz'}</h2>
                <p style="color: var(--text-tertiary); margin: var(--space-1) 0 0; font-size: 0.875rem;">
                  Question ${currentQuestionIndex + 1} of ${quizData.questions.length}
                </p>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 0.75rem; color: var(--text-tertiary); margin-bottom: var(--space-1);">
                  Progress
                </div>
                <div style="font-size: 1.125rem; font-weight: 700; color: var(--accent-blue);">
                  ${answeredCount} / ${quizData.questions.length}
                </div>
              </div>
            </div>
            
            <!-- Progress Bar -->
            <div style="width: 100%; height: 6px; background: var(--surface-300); border-radius: var(--radius-full); overflow: hidden;">
              <div style="width: ${progress}%; height: 100%; background: linear-gradient(90deg, var(--accent-blue), var(--accent-blue-bright)); transition: width 0.3s ease;"></div>
            </div>
          </div>
        </div>

        <!-- Question Card -->
        <div class="card">
          <div class="card-inner stack-12" style="padding: var(--space-5);">
            <div>
              <div style="display: inline-block; padding: 4px 10px; background: var(--accent-blue-subtle); color: var(--accent-blue); border-radius: var(--radius-md); font-size: 0.8125rem; font-weight: 600; margin-bottom: var(--space-2);">
                Question ${currentQuestionIndex + 1}
              </div>
              <h3 style="font-size: 1.125rem; margin: var(--space-2) 0 0; line-height: 1.5;">
                ${currentQuestion.question_text}
              </h3>
            </div>

            ${renderQuestionOptions(currentQuestion)}

            <!-- Navigation -->
            <div style="display: flex; justify-content: space-between; align-items: center; padding-top: var(--space-3); border-top: 1px solid var(--border-subtle); margin-top: var(--space-3);">
              <button 
                id="prevBtn" 
                class="btn btn-ghost"
                ${currentQuestionIndex === 0 ? 'disabled' : ''}
                style="padding: var(--space-2) var(--space-4);"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
                Previous
              </button>

              ${currentQuestionIndex === quizData.questions.length - 1 ? `
                <button id="finishBtn" class="btn btn-success" style="padding: var(--space-2) var(--space-4);">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Finish Quiz
                </button>
              ` : `
                <button id="nextBtn" class="btn btn-primary" style="padding: var(--space-2) var(--space-4);">
                  Next
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </button>
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    attachEventListeners();
  }

  function renderQuestionOptions(question) {
    if (!question.mcq_options || !question.mcq_options.options) {
      return `
        <div>
          <label for="answerInput" style="display: block; margin-bottom: var(--space-2);">Your Answer:</label>
          <textarea 
            id="answerInput" 
            class="input" 
            rows="3" 
            placeholder="Type your answer here..."
            style="width: 100%;"
          >${userAnswers[question.id] || ''}</textarea>
        </div>
      `;
    }

    const selectedAnswer = userAnswers[question.id];

    return `
      <div style="display: grid; gap: var(--space-3);">
        ${question.mcq_options.options.map(opt => {
          const isSelected = selectedAnswer === opt.label;
          return `
            <label class="mcq-option ${isSelected ? 'selected' : ''}" data-option="${opt.label}">
              <input 
                type="radio" 
                name="answer" 
                value="${opt.label}"
                ${isSelected ? 'checked' : ''}
                style="position: absolute; opacity: 0; pointer-events: none;"
              />
              <div style="
                padding: var(--space-4);
                background: ${isSelected ? 'var(--accent-blue-subtle)' : 'var(--surface-200)'};
                border: 2px solid ${isSelected ? 'var(--accent-blue)' : 'var(--border-default)'};
                border-radius: var(--radius-lg);
                cursor: pointer;
                transition: all var(--transition-fast);
                display: flex;
                align-items: center;
                gap: var(--space-3);
              ">
                <div style="
                  width: 32px;
                  height: 32px;
                  background: ${isSelected ? 'var(--accent-blue)' : 'var(--surface-100)'};
                  color: ${isSelected ? 'white' : 'var(--text-tertiary)'};
                  border-radius: var(--radius-full);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: 700;
                  flex-shrink: 0;
                ">
                  ${opt.label}
                </div>
                <div style="color: ${isSelected ? 'var(--text-primary)' : 'var(--text-secondary)'}; font-size: 1rem; flex: 1;">
                  ${opt.text}
                </div>
                ${isSelected ? `
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                ` : ''}
              </div>
            </label>
          `;
        }).join('')}
      </div>

      <style>
        .mcq-option:hover > div {
          border-color: var(--accent-blue) !important;
          background: var(--accent-blue-subtle) !important;
        }
      </style>
    `;
  }

  function attachEventListeners() {
    const currentQuestion = quizData.questions[currentQuestionIndex];

    // MCQ option selection
    document.querySelectorAll('.mcq-option').forEach(option => {
      option.addEventListener('click', async () => {
        const selectedValue = option.dataset.option;
        userAnswers[currentQuestion.id] = selectedValue;
        
        // Save answer to backend
        try {
          await apiRequest(`/quizzes/${quizId}/questions/${currentQuestion.id}/answer`, {
            method: 'POST',
            body: JSON.stringify({ user_answer: selectedValue })
          });
        } catch (e) {
          console.error('Failed to save answer:', e);
        }
        
        renderQuiz();
      });
    });

    // Text answer input
    const answerInput = document.getElementById('answerInput');
    if (answerInput) {
      answerInput.addEventListener('blur', async () => {
        const answer = answerInput.value.trim();
        if (answer) {
          userAnswers[currentQuestion.id] = answer;
          
          try {
            await apiRequest(`/quizzes/${quizId}/questions/${currentQuestion.id}/answer`, {
              method: 'POST',
              body: JSON.stringify({ user_answer: answer })
            });
          } catch (e) {
            console.error('Failed to save answer:', e);
          }
        }
      });
    }

    // Navigation buttons
    document.getElementById('prevBtn')?.addEventListener('click', () => {
      if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuiz();
      }
    });

    document.getElementById('nextBtn')?.addEventListener('click', () => {
      if (currentQuestionIndex < quizData.questions.length - 1) {
        currentQuestionIndex++;
        renderQuiz();
      }
    });

    document.getElementById('finishBtn')?.addEventListener('click', () => {
      if (confirm('Are you sure you want to finish this quiz?')) {
        window.location.href = `./quizzes.html`;
      }
    });

    // Question navigator
    document.querySelectorAll('[data-question-index]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentQuestionIndex = parseInt(btn.dataset.questionIndex);
        renderQuiz();
      });
    });
  }

  loadQuiz();
})();