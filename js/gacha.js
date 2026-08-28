/* AethyrosOnline — gacha page logic (vanilla port of app/gacha/page.tsx) */

(function () {
  if (!requireAuth()) return;
  renderNav("gacha");

  const PULL_COST = 160;
  const root = document.getElementById("app-root");

  let pulling = false;
  let revealed = [];
  let showResults = false;

  function doPull(count) {
    const cost = PULL_COST * count;
    if (Store.state.crystals < cost || pulling) return;
    pulling = true;
    showResults = false;
    render();
    Store.spendCrystals(cost);

    const results = [];
    const clsKeys = Object.keys(CLASSES);
    const elKeys = Object.keys(ELEMENTS);

    for (let i = 0; i < count; i++) {
      const rarity = rollRarity();
      const budget = statBudgetForRarity(rarity);
      const { atk, def, spd, hp } = genStatsFromBudget(budget);
      const cls = clsKeys[Math.floor(Math.random() * clsKeys.length)];
      const element = elKeys[Math.floor(Math.random() * elKeys.length)];
      results.push(makeCharacter(randomName(), cls, element, rarity, atk, def, spd, hp, false));
    }

    results.forEach((c) => Store.addCharacter(c));
    const sRankGained = results.filter((c) => c.rarity === "S").length;
    Store.registerPulls(count, sRankGained);

    setTimeout(() => {
      revealed = results;
      pulling = false;
      showResults = true;
      render();
    }, 900);
  }

  function render() {
    const crystals = Store.state.crystals;

    root.innerHTML = `
      <h2 class="section-title" style="font-size:1.875rem;margin-bottom:0.25rem;">Gacha Summon</h2>
      <p class="text-dim" style="margin-bottom:1.5rem;">Spend crystals to summon new allies. Rank odds: D 50%, C 25%, B 15%, A 5%, S 5%.</p>

      <div class="gacha-banner">
        <div class="gacha-inner">
          <div class="gacha-orb ${pulling ? "pulling" : ""}">
            <span class="gacha-dice ${pulling ? "spinning" : ""}">🎲</span>
          </div>
          <div class="gacha-actions">
            <button type="button" id="pull1" class="btn btn-primary" ${pulling || crystals < PULL_COST ? "disabled" : ""}>◆ Summon x1 (${PULL_COST})</button>
            <button type="button" id="pull10" class="btn btn-secondary" ${pulling || crystals < PULL_COST * 10 ? "disabled" : ""}>◆ Summon x10 (${PULL_COST * 10})</button>
          </div>
        </div>
      </div>

      ${
        showResults && revealed.length > 0
          ? `<div>
              <div class="field-label">Summon results</div>
              <div class="cards-grid">${revealed.map((c, i) => characterCardHtml(c, { index: i })).join("")}</div>
            </div>`
          : ""
      }
    `;

    document.getElementById("pull1").addEventListener("click", () => doPull(1));
    document.getElementById("pull10").addEventListener("click", () => doPull(10));
  }

  render();
})();
