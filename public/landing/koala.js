// Koala landing: copy-to-clipboard for the install command, and quiet scroll reveals.
(() => {
  const btn = document.querySelector("[data-copy-btn]");
  const cmd = document.querySelector("[data-copy]");
  if (btn && cmd && navigator.clipboard) {
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(cmd.textContent.trim()); btn.textContent = "Copied"; }
      catch { btn.textContent = "Select"; }
      setTimeout(() => { btn.textContent = "Copy"; }, 1600);
    });
  } else if (btn) btn.hidden = true;

  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();

// Release: the version is baked into the HTML (scripts/sync-koala.mjs). If GitHub
// has a newer release, show that one. Text only; a failed check changes nothing.
(() => {
  const spots = document.querySelectorAll("[data-koala-version]");
  if (!spots.length || !window.fetch) return;
  const stageOf = (v) => (/-rc\./.test(v) ? "Release candidate" : /-preview\./.test(v) ? "Preview" : "Latest release");
  fetch("https://api.github.com/repos/kunalkushwaha/homebrew-koala/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((rel) => {
      const v = String(rel.tag_name || "").replace(/^v/, "");
      if (!/^\d+\.\d+\.\d+([-.][0-9A-Za-z.]+)?$/.test(v)) return;
      spots.forEach((el) => { el.textContent = v; });
      document.querySelectorAll("[data-koala-stage]").forEach((el) => { el.textContent = stageOf(v); });
    })
    .catch(() => {});
})();
