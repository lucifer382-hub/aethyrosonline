/* AethyrosOnline — battle arena page logic (vanilla port of app/arena/page.tsx) */

(function () {
  if (!requireAuth()) return;
  renderNav("arena");

  const root = document.getElementById("app-root");

  class Ability {
    constructor(name, damage, cooldown) {
      this.name = name;
      this.damage = damage;
      this.cooldown = cooldown;
      this.lastUsed = -Infinity;
    }

    use(attacker, target, currentTime) {
      if (currentTime - this.lastUsed < this.cooldown) return `${this.name} is on cooldown!`;
      this.lastUsed = currentTime;
      if (this.damage < 0) {
        const healed = target.heal(-this.damage);
        return `${attacker.name} uses ${this.name} and restores ${healed} HP!`;
      }
      const damage = target.takeDamage(this.damage);
      return `${attacker.name} uses ${this.name} on ${target.name} for ${damage} damage!`;
    }
  }

  class Player {
    constructor(character) {
      this.name = character.name;
      this.hp = character.hp;
      this.maxHp = character.hp;
      this.attack = character.atk;
      this.defense = character.def;
      this.abilities = [];
    }

    addAbility(ability) {
      this.abilities.push(ability);
    }

    takeDamage(amount) {
      const reduced = Math.max(0, amount - Math.floor(this.defense * 0.5));
      this.hp = Math.max(0, this.hp - reduced);
      return reduced;
    }

    heal(amount) {
      const healed = Math.min(amount, this.maxHp - this.hp);
      this.hp += healed;
      return healed;
    }

    basicAttack(target) {
      return target.takeDamage(this.attack);
    }
  }

  class Enemy {
    constructor(character) {
      this.name = character.name;
      this.hp = character.hp;
      this.maxHp = character.hp;
      this.attack = character.atk;
      this.defense = character.def;
    }

    takeDamage(amount) {
      const reduced = Math.max(0, amount - Math.floor(this.defense * 0.5));
      this.hp = Math.max(0, this.hp - reduced);
      return reduced;
    }

    attackPlayer(player) {
      return player.takeDamage(this.attack);
    }
  }

  function abilitiesFor(character) {
    if (character.cls === "Mystic") return [new Ability("Rift Mend", -18, 8)];
    if (character.cls === "Guardian") return [new Ability("Shield Breaker", character.atk + 12, 5)];
    return [new Ability("Stealth Strike", character.atk + 14, 5)];
  }

  const roster = Store.state.roster;
  const heroes = roster.filter((c) => c.alignment === "hero");
  const villains = roster.filter((c) => c.alignment === "villain");

  let aId = heroes[0] && heroes[0].id;
  let bId = villains[0] && villains[0].id;
  let fighting = false;
  let log = [];
  let hpA = null;
  let hpB = null;
  let winner = null;
  let timeouts = [];

  function getA() { return roster.find((c) => c.id === aId); }
  function getB() { return roster.find((c) => c.id === bId); }

  function resetBattle(aChar, bChar) {
    timeouts.forEach(clearTimeout);
    timeouts = [];
    log = [];
    winner = null;
    hpA = aChar ? aChar.hp : null;
    hpB = bChar ? bChar.hp : null;
  }

  function startBattle() {
    const a = getA();
    const b = getB();
    if (!a || !b || a.id === b.id) return;
    resetBattle();
    fighting = true;
    render();

    const player = new Player(a);
    const enemy = new Enemy(b);
    player.addAbility(abilitiesFor(a)[0]);
    const events = [];
    let turn = a.spd >= b.spd ? "a" : "b";
    let round = 1;
    let battleTime = 0;

    while (player.hp > 0 && enemy.hp > 0 && round < 40) {
      if (turn === "a") {
        const ability = player.abilities[0];
        const useAbility = round % 3 === 1;
        const text = useAbility
          ? ability.use(player, ability.damage < 0 ? player : enemy, battleTime)
          : `${player.name} attacks ${enemy.name} for ${player.basicAttack(enemy)} damage!`;
        events.push({ text, hpA: player.hp, hpB: enemy.hp });
      } else {
        const damage = enemy.attackPlayer(player);
        events.push({ text: `${enemy.name} attacks ${player.name} for ${damage} damage!`, hpA: player.hp, hpB: enemy.hp });
      }
      turn = turn === "a" ? "b" : "a";
      round++;
      battleTime += 1;
    }

    const win = player.hp > 0 ? a : b;
    events.push({ text: `${win.name} wins the battle!`, hpA: player.hp, hpB: enemy.hp, final: true });

    hpA = player.hp;
    hpB = enemy.hp;

    events.forEach((ev, i) => {
      const t = setTimeout(() => {
        log = [...log, ev];
        hpA = ev.hpA;
        hpB = ev.hpB;
        if (ev.final) {
          winner = win.id;
          fighting = false;
          Store.registerBattle(win.id === a.id);
        }
        render();
      }, i * 550);
      timeouts.push(t);
    });
  }

  function pickerColumn(label, accent, list, selectedId, kind) {
    if (list.length === 0) {
      return `<div><div class="picker-label" style="color:${accent}">${label}</div><div class="picker-empty">No eligible combatants available.</div></div>`;
    }
    return `<div>
      <div class="picker-label" style="color:${accent}">${label}</div>
      <div class="picker-row">
        ${list
          .map((c) => {
            const r = RARITIES[c.rarity] || RARITIES.D;
            const active = selectedId === c.id;
            return `<button type="button" class="picker-card" data-pick="${kind}" data-id="${c.id}" style="border-color:${active ? accent : "rgba(255,255,255,0.1)"};background:${active ? accent + "18" : "#14141d"};">
              <div class="pc-name">${c.name}</div>
              <span class="pc-stars" style="color:${r.color}">${"★".repeat(r.stars)}</span>
              <div class="pc-pwr">PWR ${powerScore(c)}</div>
            </button>`;
          })
          .join("")}
      </div>
    </div>`;
  }

  function hpBar(name, hp, maxHp, color, isWinner, alignRight) {
    const pct = Math.max(0, (hp / maxHp) * 100);
    return `<div class="hp-block ${alignRight ? "align-right" : ""}">
      <div class="hp-name-row">
        <span class="hp-name">${name} ${isWinner ? "🏆" : ""}</span>
        <span class="hp-nums">${Math.round(hp)}/${maxHp}</span>
      </div>
      <div class="hp-bar-track">
        <div class="hp-bar-fill" style="width:${pct}%;background:${color};${alignRight ? `margin-left:${100 - pct}%` : ""}"></div>
      </div>
    </div>`;
  }

  function abilityPanel(character) {
    if (!character) return "";
    const ability = abilitiesFor(character)[0];
    const effect = ability.damage < 0
      ? `Restores ${Math.abs(ability.damage)} HP`
      : `Deals ${ability.damage} damage`;
    return `<div class="ability-panel">
      <div>
        <div class="picker-label" style="color:#FBBF24">Equipped ability</div>
        <div class="ability-name">${ability.name}</div>
        <div class="ability-meta">${effect} · ${ability.cooldown}s cooldown</div>
      </div>
      <span class="ability-badge">AUTO-CAST</span>
    </div>`;
  }

  function render() {
    const a = getA();
    const b = getB();

    root.innerHTML = `
      <h2 class="section-title" style="font-size:1.875rem;margin-bottom:0.25rem;">Battle Arena</h2>
      <p class="text-dim" style="margin-bottom:1.5rem;">Pick two combatants and watch the fight play out turn by turn.</p>

      <div class="picker-grid">
        ${pickerColumn("Combatant A · Heroes", "#22D3EE", heroes, aId, "a")}
        ${pickerColumn("Combatant B · Villains", "#FF3864", villains, bId, "b")}
      </div>

      ${abilityPanel(a)}

      <button type="button" id="start-btn" class="btn btn-primary" style="margin-bottom:1.5rem;" ${fighting || !a || !b || (a && b && a.id === b.id) ? "disabled" : ""}>
        ⚔️ ${fighting ? "Fighting..." : "Start battle"}
      </button>

      ${
        a && b && hpA !== null
          ? `<div class="hp-panel"><div class="hp-grid">
              ${hpBar(a.name, hpA, a.hp, "#22D3EE", winner === a.id, false)}
              ${hpBar(b.name, hpB !== null ? hpB : b.hp, b.hp, "#FF3864", winner === b.id, true)}
            </div></div>`
          : ""
      }

      ${
        log.length > 0
          ? `<div class="battle-log">${log
              .map((ev) => `<div class="log-line ${ev.final ? "final" : ""}">${ev.text}</div>`)
              .join("")}</div>`
          : ""
      }
    `;

    root.querySelectorAll("[data-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.pick === "a") aId = btn.dataset.id;
        else bId = btn.dataset.id;
        resetBattle();
        render();
      });
    });

    const startBtn = document.getElementById("start-btn");
    if (startBtn) startBtn.addEventListener("click", startBattle);
  }

  render();
})();
