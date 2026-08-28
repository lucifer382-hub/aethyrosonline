/* AethyrosOnline — login page logic (vanilla port of app/login/page.tsx) */

(function () {
  // If already signed in, skip straight to home.
  if (Store.state.isAuthenticated) {
    window.location.href = "index.html";
    return;
  }

  const form = document.getElementById("login-form");
  const input = document.getElementById("summoner-name");
  const errorEl = document.getElementById("login-error");

  input.addEventListener("input", () => {
    errorEl.style.display = "none";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const trimmed = input.value.trim();
    if (!trimmed) {
      errorEl.textContent = "Enter a summoner name to continue.";
      errorEl.style.display = "block";
      return;
    }
    Store.signIn(trimmed.slice(0, 18));
    window.location.href = "index.html";
  });
})();
