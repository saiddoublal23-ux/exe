/* Main controller: renders localized pillar cards, links, portals, settings, and scene theme. */
(function () {
  const profile = window.SAID_PROFILE;
  const i18n = window.SAID_I18N;
  let activeLang = "en";
  const tagKeys = {
    "Kotlin": "tagKotlin", "UPnP / Wi-Fi": "tagUpnp", "IR / Smart TV": "tagSmartTv", "PDF Engine": "tagPdf", "E-Sign": "tagSign", "Mobile UX": "tagMobile", "Streaming UI": "tagStreaming", "Media Discovery": "tagDiscovery", "Android": "tagAndroid", "Blog": "tagBlog", "Creative Patterns": "tagPatterns", "Printable Guides": "tagGuides", "Pinterest": "tagPinterest", "Visual Discovery": "tagVisual", "Newsletter": "tagNewsletter", "Writing": "tagWriting", "Ideas": "tagIdeas"
  };

  function t(key) { const dict = i18n[activeLang] || i18n.en; return dict[key] || i18n.en[key] || key; }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }
  function localizedTag(tag) { return t(tagKeys[tag] || tag); }

  function renderApps() {
    const grid = document.getElementById("apps-grid");
    if (!grid || !profile) return;
    grid.innerHTML = profile.apps.map((app) => `<article class="holo-card inventory-card"><span class="card-index">${escapeHtml(app.platform)}</span><h3>${escapeHtml(app.name)}</h3><p>${escapeHtml(t(app.descKey))}</p><div class="tag-row">${app.tags.map((tag) => `<span class="tech-tag">${escapeHtml(localizedTag(tag))}</span>`).join("")}</div><a class="card-link" href="${escapeHtml(app.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("visitStore"))}</a></article>`).join("");
  }

  function renderBlogs() {
    const grid = document.getElementById("blog-portals");
    if (!grid || !profile) return;
    const cards = [
      { id: "reader", icon: "✎", index: "TRANSMISSION // 01", title: t("blogSlipTitle"), desc: t("blogSlipDesc"), tags: ["Blog", "Creative Patterns", "Printable Guides"] },
      { id: "reader", icon: "◌", index: "TRANSMISSION // 02", title: t("blogPinTitle"), desc: t("blogPinDesc"), tags: ["Pinterest", "Visual Discovery"] },
      { id: "reader", icon: "✉", index: "TRANSMISSION // 03", title: t("blogSubTitle"), desc: t("blogSubDesc"), tags: ["Newsletter", "Writing", "Ideas"] }
    ];
    grid.innerHTML = cards.map((card) => `<button class="portal-module blog-module" data-open-portal="${card.id}"><span class="module-icon">${card.icon}</span><span class="module-index">${escapeHtml(card.index)}</span><strong>${escapeHtml(card.title)}</strong><p>${escapeHtml(card.desc)}</p><div class="tag-row">${card.tags.map((tag) => `<span class="tech-tag">${escapeHtml(localizedTag(tag))}</span>`).join("")}</div><em>${escapeHtml(t("blogOpenPortal"))}</em></button>`).join("");
  }

  function renderDevPortals() {
    const grid = document.getElementById("dev-portals");
    if (!grid) return;
    const cards = [
      { id: "remote", icon: "⌁", index: "DEV PORTAL // 01", title: t("devRemoteTitle"), desc: t("devRemoteDesc"), tags: ["tagWifi", "tagUpnp", "tagSmartTv"] },
      { id: "pdf", icon: "▧", index: "DEV PORTAL // 02", title: t("devPdfTitle"), desc: t("devPdfDesc"), tags: ["tagPdf", "tagSign", "tagMobile"] },
      { id: "boxa", icon: "◉", index: "DEV PORTAL // 03", title: t("devBoxaTitle"), desc: t("devBoxaDesc"), tags: ["tagStreaming", "tagDiscovery", "tagAndroid"] },
      { id: "indie", icon: "⌘", index: "DEV PORTAL // 04", title: t("devIndieTitle"), desc: t("devIndieDesc"), tags: ["tagBlueprint", "tagNetwork", "tagKotlin"] }
    ];
    grid.innerHTML = cards.map((card) => `<button class="portal-module" data-open-portal="${card.id}"><span class="module-icon">${card.icon}</span><span class="module-index">${escapeHtml(card.index)}</span><strong>${escapeHtml(card.title)}</strong><p>${escapeHtml(card.desc)}</p><div class="tag-row">${card.tags.map((key) => `<span class="tech-tag">${escapeHtml(t(key))}</span>`).join("")}</div><em>${escapeHtml(t("devOpenPortal"))}</em></button>`).join("");
  }

  function renderAiPortals() {
    const grid = document.getElementById("ai-portals");
    if (!grid) return;
    grid.innerHTML = `<button class="portal-module ai-module" data-open-portal="director"><span class="module-icon">◈</span><span class="module-index">AI LAB // 01</span><strong>${escapeHtml(t("aiDirectorTitle"))}</strong><p>${escapeHtml(t("aiDirectorDesc"))}</p><em>${escapeHtml(t("aiOpenPortal"))}</em></button><button class="portal-module ai-module" data-open-portal="classified"><span class="module-icon">⊘</span><span class="module-index">AI LAB // 02</span><strong>${escapeHtml(t("aiLoreTitle"))}</strong><p>${escapeHtml(t("aiLoreDesc"))}</p><em>${escapeHtml(t("portalOpen"))}</em></button>`;
  }

  function renderCombatPortals() {
    const grid = document.getElementById("combat-portals");
    if (!grid) return;
    const cards = [
      { id: "arena", icon: "🥊", index: "COMBAT // 01", title: t("combatBoxTitle"), desc: t("combatBoxDesc"), tags: ["tagBoxing", "tagKickboxing", "tagMuayThai"] },
      { id: "arena", icon: "⚡", index: "COMBAT // 02", title: t("combatLabTitle"), desc: t("combatLabDesc"), tags: ["tagFootwork", "tagTiming", "tagMorocco"] }
    ];
    grid.innerHTML = cards.map((card) => `<button class="portal-module combat-module" data-open-portal="${card.id}"><span class="module-icon">${card.icon}</span><span class="module-index">${escapeHtml(card.index)}</span><strong>${escapeHtml(card.title)}</strong><p>${escapeHtml(card.desc)}</p><div class="tag-row">${card.tags.map((key) => `<span class="tech-tag">${escapeHtml(t(key))}</span>`).join("")}</div><em>${escapeHtml(t("combatOpenPortal"))}</em></button>`).join("");
  }

  function renderSocialConstellation() {
    const field = document.getElementById("social-constellation");
    if (!field || !profile) return;
    field.innerHTML = profile.socials.map((social) => `<a class="space-orb-btn" href="${escapeHtml(social.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(social.icon)}</span><span>${escapeHtml(social.label)}</span></a>`).join("");
  }

  function applyLanguage(lang) {
    activeLang = i18n[lang] ? lang : "en";
    const dict = i18n[activeLang];
    document.body.classList.toggle("rtl", dict.dir === "rtl");
    document.documentElement.lang = activeLang === "darija" ? "ar" : activeLang;
    document.title = dict.pageTitle || i18n.en.pageTitle;
    const description = document.querySelector('meta[name="description"]');
    if (description && dict.pageDescription) description.content = dict.pageDescription;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key] !== undefined && typeof dict[key] !== "object") el.textContent = dict[key];
    });
    const input = document.getElementById("bot-input");
    if (input) input.placeholder = dict.botPlaceholder;
    const launcher = document.getElementById("said-character");
    if (launcher) launcher.title = dict.botHint;
    renderDevPortals(); renderApps(); renderAiPortals(); renderCombatPortals(); renderBlogs(); renderSocialConstellation();
    if (window.SAID_BOT) window.SAID_BOT.setLanguage(activeLang);
    window.dispatchEvent(new CustomEvent("said:language", { detail: { lang: activeLang, dict } }));
  }

  function initAudioBindings() {
    if (!window.SAID_SFX) return;
    document.querySelectorAll(".space-orb-btn, .hud-pill, .holo-card, .chip-btn, .portal-module").forEach((el) => el.addEventListener("mouseenter", () => window.SAID_SFX.play("hover")));
    document.addEventListener("click", (event) => { if (event.target.closest(".space-orb-btn, .portal-module, .portal-action")) window.SAID_SFX.play("click"); });
  }

  function initSettings() {
    const modal = document.getElementById("settings-modal"); const input = document.getElementById("llm-endpoint"); const status = document.getElementById("endpoint-status");
    const open = () => { input.value = localStorage.getItem("said_llm_proxy_url") || (window.SAID_PROFILE && window.SAID_PROFILE.llmProxyUrl) || ""; status.textContent = input.value ? t("endpointSaved") : t("endpointEmpty"); modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); };
    const close = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); };
    document.getElementById("settings-open")?.addEventListener("click", open); document.getElementById("bot-settings-open")?.addEventListener("click", open); document.querySelectorAll("[data-settings-close], #settings-cancel").forEach((el) => el.addEventListener("click", close));
    document.getElementById("settings-save")?.addEventListener("click", () => { const url = input.value.trim(); if (url) localStorage.setItem("said_llm_proxy_url", url); else localStorage.removeItem("said_llm_proxy_url"); if (window.SAID_PROFILE) window.SAID_PROFILE.llmProxyUrl = url; status.textContent = url ? t("endpointSaved") : t("endpointEmpty"); setTimeout(close, 650); });
  }

  renderDevPortals(); renderApps(); renderAiPortals(); renderCombatPortals(); renderBlogs(); renderSocialConstellation(); applyLanguage("en");
  if (window.SAID_INIT_ORBS) window.SAID_INIT_ORBS();
  document.getElementById("lang-select")?.addEventListener("change", (event) => applyLanguage(event.target.value));
  document.getElementById("hud-warp-btn")?.addEventListener("click", () => { if (!window.SAID_3D) return; const next = !window.SAID_3D.isWarp(); window.SAID_3D.setWarp(next); document.body.classList.toggle("warp-on", next); document.getElementById("hud-warp-btn").classList.toggle("warp-active", next); if (window.SAID_SFX) { window.SAID_SFX.play(next ? "open" : "close"); window.SAID_SFX.setWarp(next); } });
  document.getElementById("orb-tour-btn")?.addEventListener("click", () => window.SAID_BOT?.startTour());
  initAudioBindings(); initSettings();
  window.SAID_APP = { applyLanguage, getLanguage: () => activeLang };
})();
