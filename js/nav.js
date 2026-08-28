/* AethyrosOnline — shared nav bar + auth gate (vanilla port of Nav.tsx + AuthGate.tsx) */

const TABS = [
  { href: "index.html", label: "Home", page: "home" },
  { href: "creator.html", label: "Creator", page: "creator" },
  { href: "gallery.html", label: "Gallery", page: "gallery" },
  { href: "arena.html", label: "Battle Arena", page: "arena" },
  { href: "gacha.html", label: "Gacha", page: "gacha" },
  { href: "profile.html", label: "Profile", page: "profile" },
  { href: "chat.html", label: "Chat", page: "chat" },
];

function renderNav(activePage) {
  const root = document.getElementById("nav-root");
  if (!root) return;

  const isAuthenticated = Store.state.isAuthenticated;

  function tabHtml(t, mobile) {
    const active = t.page === activePage;
    const cls = mobile
      ? `nav-tab-mobile ${active ? "active" : ""}`
      : `nav-tab ${active ? "active" : ""}`;
    return `<a href="${t.href}" class="${cls}">${t.label}</a>`;
  }

  root.innerHTML = `
    <div class="nav-bar">
      <div class="nav-inner container">
        <a href="index.html" class="brand">
          <span class="brand-mark" aria-hidden="true"><span>A</span></span>
          <span class="brand-text"><span class="brand-primary">AETHYROS</span><span class="brand-secondary">ONLINE</span></span>
        </a>
        <div class="nav-tabs">${TABS.map((t) => tabHtml(t, false)).join("")}</div>
        <div class="nav-right">
          <button type="button" id="auth-btn" class="auth-btn">${isAuthenticated ? "Sign out" : "Login"}</button>
          <div class="crystal-badge">
            <span class="crystal-dot">◆</span>
            <span id="crystal-count">${Store.state.crystals.toLocaleString()}</span>
          </div>
        </div>
      </div>
      <div class="nav-tabs-mobile container">${TABS.map((t) => tabHtml(t, true)).join("")}</div>
    </div>
  `;

  document.getElementById("auth-btn").addEventListener("click", () => {
    if (Store.state.isAuthenticated) {
      Store.signOut();
      window.location.href = "login.html";
    } else {
      window.location.href = "login.html";
    }
  });
}

/**
 * Call at the top of every page except login.html.
 * Redirects to login.html if not signed in.
 */
function requireAuth() {
  if (!Store.state.isAuthenticated) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}
