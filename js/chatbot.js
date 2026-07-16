(function () {
  const launcher = document.getElementById("chatbot-launcher");
  const win = document.getElementById("chatbot-window");
  const closeBtn = document.getElementById("chatbot-close");
  const body = document.getElementById("chatbot-body");
  const form = document.getElementById("chatbot-form");
  const input = document.getElementById("chatbot-input");
  const suggestions = document.querySelectorAll(".chatbot-suggestions button");

  if (!launcher || !win) return;

  let opened = false;

  function openChat() {
    win.classList.add("open");
    opened = true;
    input.focus();
  }
  function closeChat() {
    win.classList.remove("open");
  }

  launcher.addEventListener("click", () => {
    win.classList.contains("open") ? closeChat() : openChat();
    if (!opened) {
      addMessage("bot", "Hi, I'm the Precision Draft assistant. Ask me about services, pricing, turnaround, or the team — or use one of the quick questions below.");
    }
  });
  closeBtn.addEventListener("click", closeChat);

  function addMessage(role, text) {
    const el = document.createElement("div");
    el.className = `chat-msg ${role}`;
    el.textContent = text;
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
  }

  function showTyping() {
    const el = document.createElement("div");
    el.className = "chat-typing";
    el.id = "typing-indicator";
    el.innerHTML = "<span></span><span></span><span></span>";
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
  }
  function hideTyping() {
    const el = document.getElementById("typing-indicator");
    if (el) el.remove();
  }

  async function askBot(message) {
    addMessage("user", message);
    showTyping();
    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      hideTyping();
      addMessage("bot", data.reply || "Sorry, I didn't catch that — could you rephrase?");
    } catch (err) {
      hideTyping();
      addMessage("bot", "I'm having trouble connecting right now. Please try the Contact form instead.");
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    input.value = "";
    askBot(value);
  });

  suggestions.forEach((btn) => {
    btn.addEventListener("click", () => askBot(btn.textContent.trim()));
  });
})();
