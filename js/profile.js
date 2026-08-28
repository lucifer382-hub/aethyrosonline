/* AethyrosOnline — profile page logic (vanilla port of app/profile/page.tsx) */

(function () {
  if (!requireAuth()) return;
  renderNav("profile");

  const root = document.getElementById("app-root");
  let editing = false;
  let draft = Store.state.username;

  function render() {
    const s = Store.state;
    const favorite = s.roster.find((c) => c.id === s.favoriteId) || s.roster[0];
    const sRankTotal = s.roster.filter((c) => c.rarity === "S").length;
    const winRate = s.stats.battles > 0 ? Math.round((s.stats.wins / s.stats.battles) * 100) : 0;

    const statCards = [
      { label: "Characters owned", value: s.roster.length, icon: "👥" },
      { label: "Total gacha pulls", value: s.stats.pulls, icon: "🎲" },
      { label: "S rank in collection", value: sRankTotal, icon: "👑" },
      { label: "Battles fought", value: s.stats.battles, icon: "⚔️" },
      { label: "Battles won", value: s.stats.wins, icon: "🏆" },
      { label: "Win rate", value: `${winRate}%`, icon: "🎯" },
    ];

    root.innerHTML = `
      <h2 class="section-title" style="font-size:1.875rem;margin-bottom:0.25rem;">Profile</h2>
      <p class="text-dim" style="margin-bottom:1.5rem;">Your summoner record and collection stats.</p>

      <div class="profile-grid">
        <div class="profile-col-1">
          <div class="profile-card">
            <div class="avatar">👤</div>
            ${
              editing
                ? `<div class="username-edit-row">
                    <input id="username-input" class="username-input" maxlength="18" value="${draft.replace(/"/g, "&quot;")}" />
                    <button type="button" id="username-confirm" class="username-confirm">✓</button>
                  </div>`
                : `<button type="button" id="username-btn" class="username-btn font-display">${s.username}</button>`
            }
            <div class="tap-hint">Tap name to edit</div>
            <div class="crystals-row">
              <span style="color:var(--frost);">◆</span>
              <span style="font-weight:500;">${s.crystals.toLocaleString()}</span>
              <span class="cr-label">crystals</span>
            </div>
          </div>

          ${
            favorite
              ? `<div class="champion-block">
                  <div class="champion-heading">👑 Champion</div>
                  ${characterCardHtml(favorite)}
                </div>`
              : ""
          }
        </div>

        <div class="profile-col-2">
          <div class="profile-stat-grid">
            ${statCards
              .map(
                (c) => `<div class="stat-box"><span class="icon">${c.icon}</span><div class="value font-display">${c.value}</div><div class="label">${c.label}</div></div>`
              )
              .join("")}
          </div>

          <div>
            <div class="field-label">Rarity breakdown</div>
            <div class="rarity-breakdown">
              ${Object.keys(RARITIES)
                .map((rk) => {
                  const count = s.roster.filter((c) => c.rarity === rk).length;
                  const pct = s.roster.length ? (count / s.roster.length) * 100 : 0;
                  const r = RARITIES[rk];
                  return `<div class="rarity-row">
                    <span class="rr-label" style="color:${r.color}">${rk}</span>
                    <div class="rr-track"><div class="rr-fill" style="width:${pct}%;background:${r.color}"></div></div>
                    <span class="rr-count">${count}</span>
                  </div>`;
                })
                .join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    const usernameBtn = document.getElementById("username-btn");
    if (usernameBtn) {
      usernameBtn.addEventListener("click", () => {
        draft = Store.state.username;
        editing = true;
        render();
      });
    }
    const confirmBtn = document.getElementById("username-confirm");
    if (confirmBtn) {
      const input = document.getElementById("username-input");
      input.addEventListener("input", (e) => { draft = e.target.value; });
      confirmBtn.addEventListener("click", () => {
        Store.setUsername(draft.trim() || Store.state.username);
        editing = false;
        renderNav("profile");
        render();
      });
    }
  }

  render();
})();
