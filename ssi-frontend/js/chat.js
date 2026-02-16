// js/chat.js
let currentUser = null;
let activeChatId = null;
let sending = false;

const els = {
  userPill: document.getElementById("userPill"),
  logoutBtn: document.getElementById("logoutBtn"),
  newChatBtn: document.getElementById("newChatBtn"),
  renameBtn: document.getElementById("renameBtn"),
  deleteBtn: document.getElementById("deleteBtn"),
  chatList: document.getElementById("chatList"),
  chatTitle: document.getElementById("chatTitle"),
  messages: document.getElementById("messages"),
  form: document.getElementById("composerForm"),
  input: document.getElementById("messageInput"),
  sendBtn: document.getElementById("sendBtn"),
};

function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString();
}
function esc(s) {
  return (s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
function scrollToBottom() {
  els.messages.scrollTop = els.messages.scrollHeight;
}
function setSending(v) {
  sending = v;
  els.input.disabled = v;
  els.sendBtn.disabled = v;
}

function renderMsg(m, extraClass = "") {
  const div = document.createElement("div");
  div.className = `msg ${m.sender_role === "user" ? "user" : "assistant"} ${extraClass}`.trim();
  div.innerHTML = `
    <div>${esc(m.content)}</div>
    <div class="meta">${m.sender_role} • ${fmtDate(m.created_at)}</div>
  `;
  els.messages.appendChild(div);
}

function renderTyping() {
  const wrap = document.createElement("div");
  wrap.id = "typing";
  wrap.className = "msg assistant";
  wrap.innerHTML = `
    <div class="typing">
      <span>Assistant is typing</span>
      <span class="dot"></span><span class="dot"></span><span class="dot"></span>
    </div>
  `;
  els.messages.appendChild(wrap);
  scrollToBottom();
}
function removeTyping() {
  document.getElementById("typing")?.remove();
}

function clearMessages() {
  els.messages.innerHTML = "";
}

function renderChatList(chats) {
  els.chatList.innerHTML = "";
  if (!chats.length) {
    els.chatList.innerHTML = `<p class="muted">No chats yet.</p>`;
    return;
  }

  chats.forEach((c) => {
    const item = document.createElement("div");
    item.className = `chat-item ${c.id === activeChatId ? "active" : ""}`;
    item.innerHTML = `
      <div class="title">${esc(c.title || "New chat")}</div>
      <div class="meta">${esc(c.model_name || "gpt-4o-mini")} • ${fmtDate(c.created_at)}</div>
    `;
    item.addEventListener("click", async () => {
      activeChatId = c.id;
      localStorage.setItem("activeChatId", String(c.id));
      await refreshChats();
      await loadMessages(c.id);
    });
    els.chatList.appendChild(item);
  });
}

async function refreshChats() {
  const chats = await apiRequest(`/users/${currentUser.id}/chat-sessions`);
  renderChatList(chats);
  return chats;
}

async function loadMessages(chatId) {
  clearMessages();
  const msgs = await apiRequest(`/users/${currentUser.id}/chat-sessions/${chatId}/messages`);
  if (!msgs.length) {
    els.messages.innerHTML = `<p class="muted">No messages yet. Ask your first question.</p>`;
  } else {
    msgs.forEach((m) => renderMsg(m));
  }
  const titleEl = document.querySelector(".chat-item.active .title");
  els.chatTitle.textContent = titleEl?.textContent || "Chat";
  scrollToBottom();
}

async function createChat() {
  const chat = await apiRequest(`/users/${currentUser.id}/chat-sessions`, {
    method: "POST",
    body: JSON.stringify({ title: "New chat", model_name: "gpt-4o-mini" }),
  });
  activeChatId = chat.id;
  localStorage.setItem("activeChatId", String(chat.id));
  await refreshChats();
  await loadMessages(chat.id);
}

async function renameChat() {
  if (!activeChatId) return alert("Select a chat first.");
  const title = prompt("New chat title:");
  if (!title || !title.trim()) return;

  await apiRequest(`/users/${currentUser.id}/chat-sessions/${activeChatId}`, {
    method: "PATCH",
    body: JSON.stringify({ title: title.trim() }),
  });
  await refreshChats();
  els.chatTitle.textContent = title.trim();
}

async function deleteChat() {
  if (!activeChatId) return alert("Select a chat first.");
  if (!confirm("Delete this chat session?")) return;

  await apiRequest(`/users/${currentUser.id}/chat-sessions/${activeChatId}`, {
    method: "DELETE",
  });

  activeChatId = null;
  localStorage.removeItem("activeChatId");
  els.chatTitle.textContent = "Select or create a chat";
  clearMessages();
  els.messages.innerHTML = `<p class="muted">Start a new chat from the left panel.</p>`;
  await refreshChats();
}

async function sendMessage(content) {
  if (!activeChatId) {
    await createChat();
  }

  // Optimistic user message
  renderMsg({
    sender_role: "user",
    content,
    created_at: new Date().toISOString(),
  });
  scrollToBottom();

  renderTyping();
  setSending(true);

  try {
    const res = await apiRequest(
      `/users/${currentUser.id}/chat-sessions/${activeChatId}/messages`,
      {
        method: "POST",
        body: JSON.stringify({ content }),
      }
    );

    removeTyping();
    if (res?.assistant_message) {
      renderMsg(res.assistant_message);
    } else {
      renderMsg({
        sender_role: "assistant",
        content: "No assistant response received.",
        created_at: new Date().toISOString(),
      }, "error");
    }

    await refreshChats();
    scrollToBottom();
  } catch (e) {
    removeTyping();
    renderMsg({
      sender_role: "assistant",
      content: `Error: ${e.message}`,
      created_at: new Date().toISOString(),
    }, "error");
    scrollToBottom();
  } finally {
    setSending(false);
  }
}

(function init() {
  currentUser = requireAuthOrRedirect();
  if (!currentUser) return;

  els.userPill.textContent = `${currentUser.name || "User"} • ${currentUser.email}`;

  els.logoutBtn.addEventListener("click", () => {
    clearStoredUser();
    window.location.href = "./login.html";
  });

  els.newChatBtn.addEventListener("click", createChat);
  els.renameBtn.addEventListener("click", renameChat);
  els.deleteBtn.addEventListener("click", deleteChat);

  els.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    const text = els.input.value.trim();
    if (!text) return;
    els.input.value = "";
    await sendMessage(text);
  });

  els.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      els.form.requestSubmit();
    }
  });

  (async () => {
    const chats = await refreshChats();
    const saved = Number(localStorage.getItem("activeChatId"));

    if (saved && chats.some((c) => c.id === saved)) {
      activeChatId = saved;
      await refreshChats();
      await loadMessages(saved);
      return;
    }

    if (chats.length) {
      activeChatId = chats[0].id;
      localStorage.setItem("activeChatId", String(activeChatId));
      await refreshChats();
      await loadMessages(activeChatId);
    }
  })().catch((e) => {
    alert(`Chat initialization failed: ${e.message}`);
  });
})();
