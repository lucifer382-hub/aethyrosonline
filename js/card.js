/* AethyrosOnline — character card renderer (vanilla port of components/CharacterCard.tsx) */

/**
 * Returns an HTML string for a character card.
 * opts: { large, selected, clickable, editLabel, badgeHtml, index }
 * The returned markup has data-card-id / data-edit-id hooks for event delegation.
 */
function characterCardHtml(c, opts) {
  opts = opts || {};
  const r = RARITIES[c.rarity] || RARITIES.D;
  const e = ELEMENTS[c.element] || ELEMENTS.Flame;
  const delay = (opts.index || 0) * 0.06;

  const starsFull = "★".repeat(r.stars);
  const starsEmpty = "★".repeat(Math.max(0, 5 - r.stars));

  const hookQuote =
    c.hook || c.quote
      ? `<div class="cc-hookquote">
          ${c.hook ? `<p class="cc-hook">${escapeHtml(c.hook)}</p>` : ""}
          ${c.quote ? `<p class="cc-quote">&ldquo;${escapeHtml(c.quote)}&rdquo;</p>` : ""}
        </div>`
      : "";

  const tags =
    c.weapon || c.faction
      ? `<div class="cc-tags">
          ${c.weapon ? `<span class="cc-tag">${escapeHtml(c.weapon)}</span>` : ""}
          ${c.faction ? `<span class="cc-tag">${escapeHtml(c.faction)}</span>` : ""}
        </div>`
      : "";

  const alignmentBadge = c.alignment
    ? `<span class="cc-alignment cc-alignment-${c.alignment}">${c.alignment}</span>`
    : "";

  const editBtn = opts.editLabel !== undefined
    ? `<button type="button" class="cc-edit-btn" data-edit-id="${c.id}" title="${escapeHtml(opts.editLabel)}: ${escapeHtml(c.name)}">${escapeHtml(opts.editLabel)}</button>`
    : "";

  return `
    <div class="char-card ${opts.large ? "char-card-large" : ""} ${opts.clickable ? "clickable" : ""}"
         data-card-id="${c.id}"
         style="background:linear-gradient(160deg, ${r.bg}, #0c0c13 70%);
                border-color:${opts.selected ? r.color : "rgba(255,255,255,0.1)"};
                border-width:${opts.selected ? "2px" : "1px"};
                box-shadow:${opts.selected ? `0 0 0 3px ${r.color}22` : "none"};
                animation-delay:${delay}s;">
      <div class="cc-glow" style="background:radial-gradient(circle at 80% 0%, ${e.glow}, transparent 60%)"></div>
      <div class="cc-body">
        <div class="cc-top">
          <div>
            <div class="cc-name-row">
              <span class="cc-name">${escapeHtml(c.name)}</span>
              ${c.custom ? `<span class="cc-custom">Custom</span>` : ""}
            </div>
            <span class="cc-stars" style="color:${r.color}">${starsFull}<span class="cc-stars-empty">${starsEmpty}</span></span>
          </div>
          <div class="cc-top-right">
            <span class="cc-rarity" style="background:${r.color}22;color:${r.color}">${c.rarity}</span>
            ${opts.badgeHtml || ""}
            ${editBtn}
          </div>
        </div>

        <div class="cc-meta">
          <span class="cc-title">${escapeHtml(c.title || c.cls)}</span>
          <span class="cc-element" style="background:${e.glow};color:${e.color}">${c.element}</span>
          ${alignmentBadge}
        </div>

        ${hookQuote}
        ${tags}

        <div class="cc-stats">
          <div class="cc-stat"><div class="cc-stat-val">${c.atk}</div><div class="cc-stat-label">ATK</div></div>
          <div class="cc-stat"><div class="cc-stat-val">${c.def}</div><div class="cc-stat-label">DEF</div></div>
          <div class="cc-stat"><div class="cc-stat-val">${c.spd}</div><div class="cc-stat-label">SPD</div></div>
          <div class="cc-stat"><div class="cc-stat-val">${c.hp}</div><div class="cc-stat-label">HP</div></div>
        </div>

        <div class="cc-power">
          <span>Power score</span>
          <span class="cc-power-val">${powerScore(c)}</span>
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}
