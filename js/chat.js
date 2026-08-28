/* AethyrosOnline — chat page logic (vanilla port of app/chat/page.tsx) */

(function () {
  if (!requireAuth()) return;
  renderNav("chat");

  const CHANNELS = [
    { id: "global", label: "Riftwatch Lounge", description: "The main gathering hall", icon: "#" },
    { id: "guild", label: "Guild Strategy", description: "Builds, quests, and lore", icon: "🛡️" },
    { id: "battle", label: "Battle Calls", description: "Find your next rival", icon: "⚔️" },
  ];
  const QUICK_REACTIONS = ["✨", "🔥", "⚔️", "❤️"];

  const root = document.getElementById("app-root");
  let channel = "global";
  let draft = "";

  function formatTime(timestamp) {
    return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function submitMessage() {
    const text = draft.trim();
    if (!text) return;
    Store.sendChatMessage(channel, text.slice(0, 240));
    draft = "";
    render();
    scrollToBottom();
  }

  function scrollToBottom() {
    const box = document.getElementById("chat-messages");
    if (box) box.scrollTop = box.scrollHeight;
  }

  function render() {
    const s = Store.state;
    const currentChannel = CHANNELS.find((c) => c.id === channel) || CHANNELS[0];
    const visibleMessages = s.chatMessages.filter((m) => m.channel === channel);
    const onlinePlayers = [s.username, ...s.roster.slice(0, 4).map((c) => c.name)];

    root.innerHTML = `
      <div class="chat-header">
        <div>
          <div class="chat-eyebrow">💬 Social hub</div>
          <h2 class="chat-title font-display">Riftwatch Chat</h2>
          <p class="chat-desc">Trade strategies, celebrate pulls, and find your next battle.</p>
        </div>
        <div class="chat-room-badge"><span class="chat-room-dot"></span> Local room</div>
      </div>

      <div class="chat-layout">
        <aside class="chat-sidebar">
          <div class="chat-sidebar-head"><span>Channels</span><span>#</span></div>
          <div>
            ${CHANNELS.map(
              (c) => `<button type="button" class="channel-btn ${c.id === channel ? "active" : ""}" data-channel="${c.id}">
                <span>${c.icon}</span>
                <span class="min-w-0">
                  <span class="ch-name">${c.label}</span>
                  <span class="ch-desc">${c.description}</span>
                </span>
              </button>`
            ).join("")}
          </div>
          <div class="chat-rules-box">⚡ Keep messages friendly. Aethyria is stronger when every summoner gets a turn.</div>
        </aside>

        <section class="chat-main">
          <div class="chat-main-head">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="color:var(--flame);">#</span>
              <div><h3>${currentChannel.label}</h3><p>${currentChannel.description}</p></div>
            </div>
            <span class="chat-msg-count">${visibleMessages.length} messages</span>
          </div>

          <div class="chat-messages" id="chat-messages">
            ${
              visibleMessages.length === 0
                ? `<div class="chat-empty">No messages here yet. Start the conversation.</div>`
                : visibleMessages
                    .map(
                      (m) => `
                <article class="chat-msg">
                  <div class="chat-avatar ${m.system ? "system" : m.author === s.username ? "self" : ""}">${m.system ? "A" : m.author.slice(0, 2).toUpperCase()}</div>
                  <div class="chat-msg-body">
                    <div class="chat-msg-head">
                      <span class="chat-author ${m.system ? "system" : ""}">${m.author}</span>
                      ${m.system ? `<span class="chat-system-tag">System</span>` : ""}
                      <time class="chat-time">${formatTime(m.timestamp)}</time>
                    </div>
                    <p class="chat-text">${escapeHtmlChat(m.text)}</p>
                    <div class="chat-reactions">
                      ${Object.entries(m.reactions)
                        .map(([emoji, count]) => `<button type="button" class="reaction-pill" data-react="${m.id}" data-emoji="${emoji}">${emoji} ${count}</button>`)
                        .join("")}
                      <div class="quick-reactions">
                        ${QUICK_REACTIONS.map((emoji) => `<button type="button" class="quick-reaction-btn" data-react="${m.id}" data-emoji="${emoji}" title="React with ${emoji}">${emoji}</button>`).join("")}
                      </div>
                    </div>
                  </div>
                </article>`
                    )
                    .join("")
            }
          </div>

          <form id="composer-form" class="chat-composer">
            <div class="composer-row">
              <button type="button" title="Add a reaction" style="background:none;border:none;color:rgba(255,255,255,0.35);">🙂</button>
              <textarea id="composer-input" class="composer-textarea" rows="1" maxlength="240" placeholder="Message ${currentChannel.label}">${draft}</textarea>
              <button type="submit" title="Send message" class="composer-send" ${!draft.trim() ? "disabled" : ""}>➤</button>
            </div>
            <div class="composer-hint"><span>Enter to send · Shift + Enter for a new line</span><span>${draft.length}/240</span></div>
          </form>
        </section>

        <aside class="chat-online">
          <div class="chat-online-head"><span>Online now</span><span class="count">👥 ${onlinePlayers.length}</span></div>
          <div>
            ${onlinePlayers
              .map(
                (p, i) => `<div class="online-player">
                  <span class="online-avatar">${p.slice(0, 2).toUpperCase()}<span class="online-dot"></span></span>
                  <span class="online-name">${p}${i === 0 ? " (you)" : ""}</span>
                </div>`
              )
              .join("")}
          </div>
          <div style="margin-top:1.5rem;border-top:1px solid rgba(255,255,255,0.1);padding-top:1rem;">
            <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.18em;color:rgba(255,255,255,0.4);margin-bottom:0.5rem;">Room rules</div>
            <ul class="chat-rules-list">
              <li>Be kind to fellow summoners.</li>
              <li>No spoilers without warning.</li>
              <li>Keep battle calls constructive.</li>
            </ul>
          </div>
        </aside>
      </div>
    `;

    root.querySelectorAll("[data-channel]").forEach((btn) => {
      btn.addEventListener("click", () => { channel = btn.dataset.channel; render(); });
    });
    root.querySelectorAll("[data-react]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Store.toggleChatReaction(btn.dataset.react, btn.dataset.emoji);
        render();
      });
    });

    const input = document.getElementById("composer-input");
    input.addEventListener("input", (e) => { draft = e.target.value; render(); input.focus(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submitMessage();
      }
    });
    document.getElementById("composer-form").addEventListener("submit", (e) => {
      e.preventDefault();
      submitMessage();
    });

    scrollToBottom();
  }

  function escapeHtmlChat(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  render();
})();
