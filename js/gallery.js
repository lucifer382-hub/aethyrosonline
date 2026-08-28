/* AethyrosOnline — gallery page logic (vanilla port of app/gallery/page.tsx) */

(function () {
  if (!requireAuth()) return;
  renderNav("gallery");

  let elementFilter = "All";
  let rarityFilter = "All";
  let alignmentFilter = "All";

  const root = document.getElementById("app-root");

  function pillGroup(value, options, onSelect) {
    return `<div class="pill-group">${options
      .map((o) => `<button type="button" class="pill ${value === o ? "active" : ""}" data-val="${o}">${o}</button>`)
      .join("")}</div>`;
  }

  function render() {
    const s = Store.state;
    const filtered = s.roster.filter((c) => {
      if (elementFilter !== "All" && c.element !== elementFilter) return false;
      if (rarityFilter !== "All" && c.rarity !== rarityFilter) return false;
      if (alignmentFilter === "custom" && !c.custom) return false;
      if (alignmentFilter === "hero" && c.alignment !== "hero") return false;
      if (alignmentFilter === "villain" && c.alignment !== "villain") return false;
      return true;
    });

    root.innerHTML = `
      <h2 class="section-title" style="font-size:1.875rem;margin-bottom:0.25rem;">Character Gallery</h2>
      <p class="text-dim" style="margin-bottom:1.5rem;">${s.roster.length} characters in your roster. Select a card to edit it or set it as your champion.</p>

      <div class="pills-row">
        <div id="pills-alignment"></div>
        <div id="pills-element"></div>
        <div id="pills-rarity"></div>
      </div>

      ${
        filtered.length === 0
          ? `<div style="text-align:center;padding:4rem 0;color:rgba(255,255,255,0.4);font-size:0.875rem;">No characters match these filters.</div>`
          : `<div class="cards-grid">${filtered
              .map((c, i) =>
                characterCardHtml(c, {
                  index: i,
                  clickable: true,
                  selected: c.id === s.favoriteId,
                  editLabel: "Set champion",
                  badgeHtml: c.id === s.favoriteId ? `<span style="color:var(--volt);font-size:13px;">👑</span>` : "",
                })
              )
              .join("")}</div>`
      }
    `;

    document.getElementById("pills-alignment").innerHTML = pillGroup(alignmentFilter, ["All", "hero", "villain", "custom"]);
    document.getElementById("pills-element").innerHTML = pillGroup(elementFilter, ["All", ...Object.keys(ELEMENTS)]);
    document.getElementById("pills-rarity").innerHTML = pillGroup(rarityFilter, ["All", ...Object.keys(RARITIES)]);

    document.getElementById("pills-alignment").querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => { alignmentFilter = btn.dataset.val; render(); });
    });
    document.getElementById("pills-element").querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => { elementFilter = btn.dataset.val; render(); });
    });
    document.getElementById("pills-rarity").querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => { rarityFilter = btn.dataset.val; render(); });
    });

    root.querySelectorAll(".char-card[data-card-id]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-edit-id]")) return;
        window.location.href = `creator.html?edit=${encodeURIComponent(card.dataset.cardId)}`;
      });
    });
    root.querySelectorAll("[data-edit-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        Store.setFavoriteId(btn.dataset.editId);
        render();
      });
    });
  }

  render();
})();
