// js/flashcards.js
(function initFlashcards() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  document.getElementById("userPill").textContent = `${user.name || "User"} • ${user.email}`;
  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearStoredUser();
    window.location.href = "./login.html";
  });

  const tbody = document.getElementById("cardsBody");
  const msg = document.getElementById("msg");
  const onlyActive = document.getElementById("onlyActive");

  async function loadCards() {
    msg.textContent = "Loading...";
    tbody.innerHTML = "";

    try {
      const q = onlyActive.checked ? "?only_active=true" : "";
      const cards = await apiRequest(`/users/${user.id}/flashcards${q}`);

      if (!cards.length) {
        msg.textContent = "No flashcards found.";
        return;
      }

      msg.textContent = `${cards.length} flashcards loaded`;
      for (const c of cards) {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${c.id}</td>
          <td>${c.question || ""}</td>
          <td>${c.answer || ""}</td>
          <td>${c.is_active ? "Yes" : "No"}</td>
          <td>${new Date(c.created_at).toLocaleString()}</td>
          <td>
            <div class="btn-row">
              <button class="btn btn-ghost" data-act="toggle" data-id="${c.id}" data-next="${!c.is_active}">
                ${c.is_active ? "Deactivate" : "Activate"}
              </button>
              <button class="btn btn-danger" data-act="del" data-id="${c.id}">Delete</button>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      }
    } catch (e) {
      msg.textContent = `Error: ${e.message}`;
    }
  }

  tbody.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const act = btn.dataset.act;

    try {
      if (act === "toggle") {
        const next = btn.dataset.next === "true";
        await apiRequest(`/users/${user.id}/flashcards/${id}/active?is_active=${next}`, {
          method: "PATCH",
        });
      } else if (act === "del") {
        if (!confirm("Delete this flashcard?")) return;
        await apiRequest(`/users/${user.id}/flashcards/${id}`, { method: "DELETE" });
      }
      await loadCards();
    } catch (e2) {
      alert(e2.message);
    }
  });

  document.getElementById("refreshBtn").addEventListener("click", loadCards);
  onlyActive.addEventListener("change", loadCards);

  loadCards();
})();
