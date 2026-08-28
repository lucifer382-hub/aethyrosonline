/* AethyrosOnline — character creator page logic (vanilla port of app/creator/page.tsx) */

(function () {
  if (!requireAuth()) return;
  renderNav("creator");

  const CLASS_ICONS = { Blade: "⚔️", Guardian: "🛡️", Mystic: "🪄", Ranger: "🎯" };
  const ELEMENT_ICONS = { Flame: "🔥", Frost: "❄️", Volt: "⚡", Void: "💀", Radiant: "✨" };
  const STAT_COLORS = { atk: "#FF3864", def: "#22D3EE", spd: "#FBBF24" };
  const STAT_LABELS = { atk: "Attack", def: "Defense", spd: "Speed" };
  const BUDGET = 60;

  const root = document.getElementById("app-root");

  // ---- state ----
  let name = "";
  let cls = "Blade";
  let element = "Flame";
  let rarity = "B";
  let alloc = { atk: 20, def: 20, spd: 20 };
  let justCreated = null;
  let editingId = null;
  let presetTab = "hero";

  // Pre-fill from ?edit=<id> query param, like useSearchParams in the original.
  const params = new URLSearchParams(window.location.search);
  const editId = params.get("edit");
  if (editId) {
    const character = Store.state.roster.find((c) => c.id === editId);
    if (character) {
      editingId = character.id;
      name = character.name;
      cls = character.cls;
      element = character.element;
      rarity = character.rarity;
      alloc = { atk: character.atk, def: character.def, spd: character.spd };
    }
  }

  function budget() {
    return editingId ? Math.max(BUDGET, statBudgetForRarity(rarity)) : statBudgetForRarity(rarity);
  }

  function used() {
    return alloc.atk + alloc.def + alloc.spd;
  }

  function remaining() {
    return budget() - used();
  }

  function adjust(stat, delta) {
    const next = { ...alloc, [stat]: Math.max(5, alloc[stat] + delta) };
    if (!editingId && next.atk + next.def + next.spd > budget()) return;
    alloc = next;
    render();
  }

  function loadPreset(preset) {
    editingId = preset.id;
    name = preset.name;
    cls = preset.cls;
    element = preset.element;
    rarity = preset.rarity;
    alloc = { atk: preset.atk, def: preset.def, spd: preset.spd };
    render();
  }

  function handleCreate() {
    if (!name.trim()) return;
    const hp = 150 + alloc.def * 4 + Math.floor(alloc.atk * 0.5);
    let c;
    if (editingId) {
      const existing = Store.state.roster.find((character) => character.id === editingId);
      c = Object.assign({}, existing, {
        name: name.trim().slice(0, 20),
        cls, element, rarity,
        atk: alloc.atk, def: alloc.def, spd: alloc.spd, hp,
      });
      Store.updateCharacter(c);
    } else {
      c = makeCharacter(name.trim(), cls, element, rarity, alloc.atk, alloc.def, alloc.spd, hp, true);
      Store.addCharacter(c);
    }
    justCreated = c.name;
    editingId = null;
    name = "";
    rarity = "B";
    alloc = { atk: 20, def: 20, spd: 20 };
    render();
  }

  function preview() {
    return {
      id: "preview",
      name: name || "Unnamed",
      cls, element, rarity,
      atk: alloc.atk, def: alloc.def, spd: alloc.spd,
      hp: 150 + alloc.def * 4 + Math.floor(alloc.atk * 0.5),
      custom: true,
    };
  }

  function render() {
    const presets = presetTab === "hero" ? PRESET_HEROES : PRESET_VILLAINS;
    const rem = remaining();
    const bud = budget();

    root.innerHTML = `
      <h2 class="section-title" style="font-size:1.875rem;margin-bottom:0.25rem;">Character Creator</h2>
      <p class="text-dim" style="margin-bottom:1.5rem;">Forge a custom fighter or start from an Aethyria preset.</p>

      <div class="panel preset-panel">
        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.75rem;">
          <span>📖</span><h3 class="section-title" style="font-size:1.125rem;">Aethyria Presets</h3>
        </div>
        <div class="preset-tabs">
          <button type="button" class="preset-tab ${presetTab === "hero" ? "active-hero" : ""}" data-tab="hero">heroes</button>
          <button type="button" class="preset-tab ${presetTab === "villain" ? "active-villain" : ""}" data-tab="villain">villains</button>
        </div>
        <div class="preset-list">
          ${presets
            .map(
              (p) => `<button type="button" class="preset-item" data-preset-id="${p.id}">
                <div class="p-name">${p.name}</div>
                <div class="p-title">${p.title || ""}</div>
              </button>`
            )
            .join("")}
        </div>
      </div>

      <div class="creator-grid">
        <div class="creator-form">
          <div>
            <label class="field-label">Name</label>
            <input id="name-input" class="text-input" value="${name.replace(/"/g, "&quot;")}" placeholder="e.g. Hikari Stormblade" maxlength="20" />
          </div>

          <div>
            <label class="field-label">Rank</label>
            <div class="rank-grid" id="rank-grid">
              ${Object.keys(RARITIES)
                .map((key) => {
                  const info = RARITIES[key];
                  const active = rarity === key;
                  return `<button type="button" class="rank-btn" data-rank="${key}" style="border-color:${active ? info.color : "rgba(255,255,255,0.1)"};background:${active ? info.color + "18" : "#14141d"};color:${active ? info.color : "#9CA3AF"};">
                    <div class="r-key">${key}</div><div class="r-stars">${"★".repeat(info.stars)}</div>
                  </button>`;
                })
                .join("")}
            </div>
          </div>

          <div>
            <label class="field-label">Class</label>
            <div class="class-grid" id="class-grid">
              ${Object.keys(CLASSES)
                .map((key) => {
                  const active = cls === key;
                  return `<button type="button" class="class-btn" data-class="${key}" style="border-color:${active ? "#FF3864" : "rgba(255,255,255,0.1)"};background:${active ? "rgba(255,56,100,0.1)" : "#14141d"};">
                    <span class="c-icon">${CLASS_ICONS[key]}</span>
                    <div class="c-name">${key}</div>
                    <div class="c-desc">${CLASSES[key].desc}</div>
                  </button>`;
                })
                .join("")}
            </div>
          </div>

          <div>
            <label class="field-label">Element</label>
            <div class="element-grid" id="element-grid">
              ${Object.keys(ELEMENTS)
                .map((key) => {
                  const info = ELEMENTS[key];
                  const active = element === key;
                  return `<button type="button" class="element-btn" data-element="${key}" style="border-color:${active ? info.color : "rgba(255,255,255,0.1)"};background:${active ? info.glow : "#14141d"};">
                    <span>${ELEMENT_ICONS[key]}</span>
                    <div class="e-name">${key}</div>
                  </button>`;
                })
                .join("")}
            </div>
          </div>

          <div>
            <div class="stat-alloc-header">
              <label class="field-label" style="margin-bottom:0;">Stat budget</label>
              <span class="points" style="color:${rem >= 0 ? "#22D3EE" : "#FBBF24"}">${rem} points left · ${rarity} budget ${bud}</span>
            </div>
            <div id="stat-rows">
              ${["atk", "def", "spd"]
                .map(
                  (key) => `
                <div class="stat-row">
                  <span class="s-label" style="color:${STAT_COLORS[key]}">${STAT_LABELS[key]}</span>
                  <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${Math.min(100, (alloc[key] / bud) * 100)}%;background:${STAT_COLORS[key]}"></div></div>
                  <button type="button" class="stat-adj-btn" data-stat="${key}" data-delta="-5">−</button>
                  <span class="stat-val">${alloc[key]}</span>
                  <button type="button" class="stat-adj-btn" data-stat="${key}" data-delta="5">+</button>
                </div>`
                )
                .join("")}
            </div>
          </div>

          <button type="button" id="save-btn" class="btn btn-primary btn-full" ${!name.trim() || (!editingId && rem < 0) ? "disabled" : ""}>
            🪄 Save character
          </button>
        </div>

        <div class="creator-preview">
          <div class="field-label">Live preview</div>
          ${characterCardHtml(preview(), { large: true })}
          ${
            justCreated
              ? `<div class="created-toast"><span style="color:var(--frost);">✓</span><span><strong>${justCreated}</strong> joined your roster.</span></div>`
              : ""
          }
        </div>
      </div>
    `;

    // wire events
    document.getElementById("name-input").addEventListener("input", (e) => {
      name = e.target.value;
      // Re-render just enough: full re-render keeps things simple and stays in sync.
      const caret = e.target.selectionStart;
      render();
      const el = document.getElementById("name-input");
      el.focus();
      el.setSelectionRange(caret, caret);
    });

    root.querySelectorAll(".preset-tab").forEach((btn) => {
      btn.addEventListener("click", () => { presetTab = btn.dataset.tab; render(); });
    });
    root.querySelectorAll("[data-preset-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = presets.find((p) => p.id === btn.dataset.presetId);
        if (preset) loadPreset(preset);
      });
    });
    root.querySelectorAll("[data-rank]").forEach((btn) => {
      btn.addEventListener("click", () => { rarity = btn.dataset.rank; render(); });
    });
    root.querySelectorAll("[data-class]").forEach((btn) => {
      btn.addEventListener("click", () => { cls = btn.dataset.class; render(); });
    });
    root.querySelectorAll("[data-element]").forEach((btn) => {
      btn.addEventListener("click", () => { element = btn.dataset.element; render(); });
    });
    root.querySelectorAll("[data-stat]").forEach((btn) => {
      btn.addEventListener("click", () => adjust(btn.dataset.stat, parseInt(btn.dataset.delta, 10)));
    });
    document.getElementById("save-btn").addEventListener("click", handleCreate);
  }

  render();
})();
