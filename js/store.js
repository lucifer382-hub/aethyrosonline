/* AethyrosOnline — shared game state, persisted to localStorage (vanilla port of lib/store.ts) */

const STORAGE_KEY = "animeverse-storage-v2";

const STARTER_MESSAGES = [
  { id: "welcome", author: "Aethyria", text: "Welcome to the Riftwatch lounge, summoners. Keep the realm kind.", channel: "global", timestamp: Date.now() - 1000 * 60 * 18, system: true, reactions: { "✨": 4 } },
  { id: "guild-tip", author: "Lyra Sunveil", text: "The next arena rotation favors Frost teams. Prepare accordingly.", channel: "guild", timestamp: Date.now() - 1000 * 60 * 11, reactions: { "⚔️": 2, "❄️": 1 } },
  { id: "battle-call", author: "Ren Kurosaki", text: "Anyone testing a new build? Meet me at the training gate.", channel: "battle", timestamp: Date.now() - 1000 * 60 * 4, reactions: { "🔥": 2 } },
];

function defaultState() {
  return {
    roster: PRESET_ROSTER,
    crystals: 3000,
    stats: { pulls: 0, ssrCount: 0, battles: 0, wins: 0 },
    username: "Summoner",
    isAuthenticated: false,
    favoriteId: PRESET_ROSTER[0].id,
    chatMessages: STARTER_MESSAGES,
  };
}

function normalizeRoster(roster) {
  if (!Array.isArray(roster)) return PRESET_ROSTER;
  const rankMap = { N: "D", R: "C", SR: "B", SSR: "S" };
  return roster.map((character) => Object.assign({}, character, {
    rarity: rankMap[character.rarity] || character.rarity,
  }));
}

const Store = {
  state: defaultState(),

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.state = defaultState();
        return;
      }
      const parsed = JSON.parse(raw);
      const persisted = (parsed && parsed.state) || {};
      this.state = Object.assign(defaultState(), persisted, {
        roster: normalizeRoster(persisted.roster || defaultState().roster),
        stats: Object.assign(defaultState().stats, persisted.stats || {}),
      });
    } catch (e) {
      this.state = defaultState();
    }
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: this.state, version: 2 }));
    } catch (e) {
      /* storage unavailable — ignore */
    }
  },

  set(patch) {
    this.state = Object.assign({}, this.state, patch);
    this.save();
  },

  addCharacter(c) {
    this.set({ roster: [c, ...this.state.roster] });
  },

  updateCharacter(character) {
    this.set({
      roster: this.state.roster.map((c) => (c.id === character.id ? character : c)),
    });
  },

  spendCrystals(n) {
    this.set({ crystals: this.state.crystals - n });
  },

  setUsername(name) {
    this.set({ username: name });
  },

  signIn(name) {
    this.set({ username: name, isAuthenticated: true });
  },

  signOut() {
    this.set({ isAuthenticated: false });
  },

  setFavoriteId(id) {
    this.set({ favoriteId: id });
  },

  registerPulls(count, ssrGained) {
    const stats = this.state.stats;
    this.set({ stats: { ...stats, pulls: stats.pulls + count, ssrCount: stats.ssrCount + ssrGained } });
  },

  registerBattle(won) {
    const stats = this.state.stats;
    this.set({ stats: { ...stats, battles: stats.battles + 1, wins: won ? stats.wins + 1 : stats.wins } });
  },

  sendChatMessage(channel, text) {
    this.set({
      chatMessages: [
        ...this.state.chatMessages,
        {
          id: `chat-${Date.now()}`,
          author: this.state.username,
          text: text.trim(),
          channel,
          timestamp: Date.now(),
          reactions: {},
        },
      ],
    });
  },

  toggleChatReaction(messageId, emoji) {
    this.set({
      chatMessages: this.state.chatMessages.map((message) => {
        if (message.id !== messageId) return message;
        const count = message.reactions[emoji] || 0;
        return { ...message, reactions: { ...message.reactions, [emoji]: count + 1 } };
      }),
    });
  },
};

Store.load();
