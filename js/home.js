/* AethyrosOnline — home page logic (vanilla port of app/page.tsx) */

(function () {
  if (!requireAuth()) return;
  renderNav("home");

  const s = Store.state;
  const favorite = s.roster.find((c) => c.id === s.favoriteId) || s.roster[0];

  const kingdomsHtml = KINGDOMS.map(
    (k) => `
      <div class="lore-item">
        <div class="lore-name">${k.name}</div>
        <div class="lore-sub">${k.capital} · ${k.element} · ruled by ${k.ruler}</div>
        <p class="lore-text">${k.summary}</p>
      </div>`
  ).join("");

  const guildsHtml = GUILDS.map(
    (g) => `
      <div class="lore-item">
        <div class="lore-name">${g.name}</div>
        <div class="lore-sub">${g.hq} · led by ${g.leader}</div>
        <p class="lore-motto">&ldquo;${g.motto}&rdquo;</p>
        <p class="lore-text">${g.specialty}</p>
      </div>`
  ).join("");

  document.getElementById("app-root").innerHTML = `
    <div class="hero-banner">
      <div class="hero-inner">
        <div class="hero-eyebrow">✨ Season 1 · Rift of Echoes</div>
        <h1 class="hero-title font-display">FORGE YOUR<br />LEGEND</h1>
        <p class="hero-desc">Welcome to Aethyria — a realm shattered by the Axis Rift. Build custom fighters from 20 preset heroes and villains, save them to your roster, and send them into battle.</p>
        <div class="hero-actions">
          <a href="creator.html" class="btn btn-primary">🪄 Create a character</a>
          <a href="gacha.html" class="btn btn-secondary">🎲 Summon allies</a>
        </div>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-box"><span class="icon">👥</span><div class="value font-display">${s.roster.length}</div><div class="label">Roster</div></div>
      <div class="stat-box"><span class="icon">⚔️</span><div class="value font-display">${s.stats.battles}</div><div class="label">Battles fought</div></div>
      <div class="stat-box"><span class="icon">🏆</span><div class="value font-display">${s.stats.wins}</div><div class="label">Battles won</div></div>
      <div class="stat-box"><span class="icon">👑</span><div class="value font-display">${s.stats.ssrCount}</div><div class="label">SSR summoned</div></div>
    </div>

    <div style="margin-top:2rem;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
        <h2 class="section-title">Your Champion</h2>
        <a href="gallery.html" style="font-size:12px;color:rgba(255,255,255,0.5);">View gallery →</a>
      </div>
      ${favorite ? characterCardHtml(favorite, { large: true }) : ""}
    </div>

    <div style="margin-top:2.5rem;">
      <div class="world-heading">
        <span>🗺️</span><h2 class="section-title">World of Aethyria</h2>
      </div>
      <div class="world-grid">
        <div class="panel"><h3 style="font-size:0.875rem;font-weight:600;margin-bottom:0.75rem;color:rgba(255,255,255,0.8);">Kingdoms</h3>${kingdomsHtml}</div>
        <div class="panel"><h3 style="font-size:0.875rem;font-weight:600;margin-bottom:0.75rem;color:rgba(255,255,255,0.8);">Guilds</h3>${guildsHtml}</div>
      </div>
    </div>
  `;
})();
