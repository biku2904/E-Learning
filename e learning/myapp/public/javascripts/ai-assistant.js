const chatMessages = document.getElementById("ai-chat-messages");
const chatForm = document.getElementById("ai-chat-form");
const chatInput = document.getElementById("ai-user-input");
const sendBtn = document.getElementById("ai-send-btn");
const suggestionBtns = document.querySelectorAll(".ai-suggestion");

// Conversation sent to the server (only user and bot turns)
const history = [];

function addMessage(role, text) {
  const wrap = document.createElement("div");
  wrap.className = `ai-message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "user" ? "🙂" : "🤖";

  const content = document.createElement("div");
  content.className = "message-content";

  const name = document.createElement("strong");
  name.textContent = role === "user" ? "You" : "AI Assistant";

  const p = document.createElement("p");
  p.textContent = text;

  content.append(name, p);
  wrap.append(avatar, content);
  chatMessages.appendChild(wrap);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  return p;
}

function setBusy(busy) {
  sendBtn.disabled = busy;
  suggestionBtns.forEach((b) => (b.disabled = busy));
}

async function sendMessage(rawText) {
  const text = rawText.trim();
  if (!text || sendBtn.disabled) return;

  addMessage("user", text);
  history.push({ role: "user", text });
  chatInput.value = "";
  setBusy(true);

  const thinking = addMessage("bot", "Thinking...");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Request failed");

    thinking.textContent = data.reply;
    history.push({ role: "bot", text: data.reply });
  } catch (err) {
    // Remove the unanswered user message so the history stays valid
    history.pop();
    thinking.textContent = err instanceof TypeError
      ? "Cannot reach the server. Start it with 'node server.mjs' and open http://localhost:3000"
      : "Sorry, something went wrong: " + err.message;
  } finally {
    setBusy(false);
    chatInput.focus();
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage(chatInput.value);
});

suggestionBtns.forEach((btn) => {
  btn.addEventListener("click", () => sendMessage(btn.dataset.question));
});