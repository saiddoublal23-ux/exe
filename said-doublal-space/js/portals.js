/* Nested portal engine: every portal is a small interactive universe. */
(function () {
  const modal = document.getElementById("portal-modal");
  const content = document.getElementById("portal-content");
  const crumbs = document.getElementById("portal-breadcrumbs");
  if (!modal || !content || !crumbs) return;

  let language = "en";
  let active = null;
  let tvState = { connected: false, channel: 0, volume: 42, muted: false };
  let pdfState = { stamped: false, hasInk: false };
  let theaterState = { scene: 0, playing: false };
  let directorState = { lens: 0, environment: 0, motion: 0 };
  let readerTab = 0;
  let arenaState = { discipline: 0, seconds: 180, running: false, comboIndex: 0 };
  let arenaTimer = null;

  const profile = window.SAID_PROFILE;
  const labels = () => window.SAID_I18N[language] || window.SAID_I18N.en;
  const copy = (key) => labels()[key];
  const nested = (key) => labels()[key];
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

  function openPortal(name, sub) {
    active = { name, sub: sub || null };
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("portal-open");
    render();
    if (window.SAID_CHARACTER) window.SAID_CHARACTER.moveTo(name);
    window.dispatchEvent(new CustomEvent("said:character", { detail: { location: name } }));
    if (window.SAID_SFX) window.SAID_SFX.play("open");
  }

  function closePortal() {
    if (arenaTimer) { clearInterval(arenaTimer); arenaTimer = null; arenaState.running = false; }
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("portal-open");
    active = null;
    if (window.SAID_CHARACTER) window.SAID_CHARACTER.moveTo("home");
    window.dispatchEvent(new CustomEvent("said:character", { detail: { location: "home" } }));
    if (window.SAID_SFX) window.SAID_SFX.play("close");
  }

  function setBreadcrumb(parts) {
    crumbs.innerHTML = parts.map((part, index) => `<button class="crumb ${index === parts.length - 1 ? "current" : ""}" data-crumb="${esc(part.key || "")}">${esc(part.label)}</button>${index < parts.length - 1 ? '<span class="crumb-sep">›</span>' : ""}`).join("");
  }

  function shell(meta, body) {
    return `<div class="portal-kicker">${esc(meta.kicker)}</div><h2 id="portal-title">${esc(meta.title)}</h2><p class="portal-description">${esc(meta.desc)}</p>${body}`;
  }

  function linkButton(url, text) {
    return `<a class="portal-action external-action" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
  }

  function appRoot() {
    const t = labels();
    const apps = [
      { id: "remote", title: t.devRemoteTitle, desc: t.devRemoteDesc, icon: "⌁", tags: [t.tagWifi, t.tagUpnp, t.tagSmartTv], action: t.devOpenPortal },
      { id: "pdf", title: t.devPdfTitle, desc: t.devPdfDesc, icon: "▧", tags: [t.tagPdf, t.tagSign, t.tagMobile], action: t.devOpenPortal },
      { id: "boxa", title: t.devBoxaTitle, desc: t.devBoxaDesc, icon: "◉", tags: [t.tagStreaming, t.tagDiscovery, t.tagAndroid], action: t.devOpenPortal },
      { id: "indie", title: t.devIndieTitle, desc: t.devIndieDesc, icon: "⌘", tags: [t.tagBlueprint, t.tagNetwork, t.tagKotlin], action: t.devOpenPortal }
    ];
    return shell({ kicker: t.devCode, title: t.devTitle, desc: t.devIntro }, `<div class="portal-subgrid">${apps.map((app) => `<button class="portal-module" data-subportal="${app.id}"><span class="module-icon">${app.icon}</span><span class="module-index">${esc(t.portalDepth)} // 0${apps.indexOf(app) + 1}</span><strong>${esc(app.title)}</strong><p>${esc(app.desc)}</p><span class="module-tags">${app.tags.map(esc).join(" · ")}</span><em>${esc(app.action)}</em></button>`).join("")}</div>`);
  }

  function aiRoot() {
    const t = labels();
    return shell({ kicker: t.aiCode, title: t.aiTitle, desc: t.aiIntro }, `<div class="portal-subgrid"><button class="portal-module ai-module" data-subportal="director"><span class="module-icon">◈</span><span class="module-index">AI LAB // 01</span><strong>${esc(t.aiDirectorTitle)}</strong><p>${esc(t.aiDirectorDesc)}</p><em>${esc(t.aiOpenPortal)}</em></button><button class="portal-module ai-module" data-subportal="classified"><span class="module-icon">⊘</span><span class="module-index">AI LAB // 02</span><strong>${esc(t.aiLoreTitle)}</strong><p>${esc(t.aiLoreDesc)}</p><em>${esc(t.portalOpen)}</em></button></div>`);
  }

  function blogRoot() {
    const t = labels();
    return shell({ kicker: t.blogCode, title: t.blogTitle, desc: t.blogIntro }, `<div class="portal-subgrid"><button class="portal-module blog-module" data-subportal="reader"><span class="module-icon">✎</span><span class="module-index">TRANSMISSION // 01</span><strong>${esc(t.blogSlipTitle)}</strong><p>${esc(t.blogSlipDesc)}</p><em>${esc(t.blogOpenPortal)}</em></button><button class="portal-module blog-module" data-subportal="reader"><span class="module-icon">◌</span><span class="module-index">TRANSMISSION // 02</span><strong>${esc(t.blogPinTitle)}</strong><p>${esc(t.blogPinDesc)}</p><em>${esc(t.blogOpenPortal)}</em></button><button class="portal-module blog-module" data-subportal="reader"><span class="module-icon">✉</span><span class="module-index">TRANSMISSION // 03</span><strong>${esc(t.blogSubTitle)}</strong><p>${esc(t.blogSubDesc)}</p><em>${esc(t.blogOpenPortal)}</em></button></div>`);
  }

  function combatRoot() {
    const t = labels();
    return shell({ kicker: t.combatCode, title: t.combatTitle, desc: t.combatIntro }, `<div class="portal-subgrid"><button class="portal-module combat-module" data-subportal="arena"><span class="module-icon">🥊</span><span class="module-index">COMBAT // 01</span><strong>${esc(t.combatBoxTitle)}</strong><p>${esc(t.combatBoxDesc)}</p><em>${esc(t.combatOpenPortal)}</em></button><button class="portal-module combat-module" data-subportal="arena"><span class="module-icon">⚡</span><span class="module-index">COMBAT // 02</span><strong>${esc(t.combatLabTitle)}</strong><p>${esc(t.combatLabDesc)}</p><em>${esc(t.combatOpenPortal)}</em></button></div>`);
  }

  function arenaPortal() {
    const t = nested("arena");
    const disciplines = t.disciplines || ["BOXING", "KICKBOXING", "MUAY THAI"];
    const combos = t.combos || [
      ["JAB", "CROSS", "SLIP LEFT", "LEAD HOOK", "BODY SHOT"],
      ["JAB", "LOW KICK", "CROSS", "SWITCH HIGH KICK"],
      ["TEEP", "JAB", "ELBOW SLASH", "CLINCH KNEE", "LOW KICK"]
    ];
    const activeCombo = combos[(arenaState.discipline + arenaState.comboIndex) % combos.length] || combos[0];
    const mins = String(Math.floor(arenaState.seconds / 60)).padStart(2, "0");
    const secs = String(arenaState.seconds % 60).padStart(2, "0");
    return shell(t, `<div class="arena-lab"><div class="arena-ring-panel"><div class="lab-label">${esc(t.roundLabel)}</div><div id="arena-clock" class="ring-clock">${mins}:${secs}</div><div class="arena-controls"><button id="arena-toggle" class="portal-action">${esc(arenaState.running ? t.pauseRound : t.startRound)}</button><button id="arena-reset-clock" class="arena-btn">${esc(t.reset)}</button></div><div class="discipline-pills">${disciplines.map((d, i) => `<button class="arena-btn ${i === arenaState.discipline ? "active" : ""}" data-discipline="${i}">${esc(d)}</button>`).join("")}</div></div><div class="arena-combo-panel"><div class="lab-label">${esc(t.comboLabel)}</div><div class="combo-sequence">${activeCombo.map((step) => `<span class="combo-step">${esc(step)}</span>`).join("")}</div><button id="arena-next-combo" class="portal-action">${esc(t.nextCombo)}</button><p style="margin-top:16px;color:var(--text-dim);font-size:.86rem;line-height:1.65;">${esc(t.philosophy)}</p></div></div><div class="portal-footer-actions"><button class="text-action" data-portal-close>${esc(t.close)}</button></div>`);
  }

  function commRoot() {
    const t = labels();
    const links = profile.socials.map((social) => `<a class="comm-channel" href="${esc(social.url)}" target="_blank" rel="noopener noreferrer"><span class="comm-icon">${esc(social.icon)}</span><span><strong>${esc(social.label)}</strong><small>${esc(social.url.replace(/^https?:\/\//, ""))}</small></span><b>↗</b></a>`).join("");
    return shell({ kicker: t.contactCode, title: t.contactTitle, desc: t.contactIntro }, `<div class="comm-signal">${esc(t.contactProtocol)}</div><div class="comm-grid">${links}</div>`);
  }

  function remotePortal() {
    const t = nested("remote");
    const channels = t.channelNames || [];
    return shell(t, `<div class="remote-lab"><div class="holo-tv"><div class="tv-scan"></div><div class="tv-status">${esc(tvState.connected ? t.connected : t.screenStatus)}</div><div class="tv-channel">${esc(channels[tvState.channel] || channels[0])}</div><div class="tv-number">${String(tvState.channel + 1).padStart(2, "0")}</div><div class="tv-subtitle">${esc(t.nowPlaying)} // ${esc(t.playHint)}</div></div><div class="remote-console"><div class="packet-box"><div class="lab-label">${esc(t.packetHeader)}</div><div id="packet-log" class="packet-log"><span class="packet-dim">${esc(t.packetIdle)}</span></div><button id="scan-network" class="portal-action">${esc(tvState.connected ? t.connected : t.scan)}</button></div><div class="remote-controls"><div class="lab-label">${esc(t.dpad)}</div><div class="dpad"><button data-tv="up">▲</button><button data-tv="left">◀</button><button data-tv="ok">●</button><button data-tv="right">▶</button><button data-tv="down">▼</button></div><div class="remote-buttons"><button data-tv="power">${esc(t.power)}</button><button data-tv="mute">${esc(t.mute)}</button><button data-tv="volume">${esc(t.volume)} ${tvState.volume}</button><button data-tv="channel">${esc(t.channel)} ${tvState.channel + 1}</button></div></div></div></div><div class="portal-footer-actions">${linkButton(profile.apps[0].url, t.googlePlay)}<button class="text-action" data-reset="remote">${esc(t.reset)}</button></div>`);
  }

  function pdfPortal() {
    const t = nested("pdf");
    return shell(t, `<div class="pdf-lab"><div class="pdf-document"><div class="pdf-meta">${esc(t.document)}</div><h3>${esc(t.documentTitle)}</h3><p>${esc(t.documentBody)}</p><div class="signature-wrap"><canvas id="signature-canvas" width="720" height="180"></canvas><span>${esc(pdfState.hasInk ? t.saved : t.signature)}</span></div><div class="pdf-stamp ${pdfState.stamped ? "stamped" : ""}">${esc(pdfState.stamped ? t.stamped : t.stamp)}</div></div><aside class="pdf-inspector"><div class="lab-label">${esc(t.layers)}</div><label><i class="layer-dot base"></i>${esc(t.layerBase)}</label><label class="${pdfState.hasInk ? "layer-live" : ""}"><i class="layer-dot ink"></i>${esc(t.layerInk)}</label><label class="${pdfState.stamped ? "layer-live" : ""}"><i class="layer-dot seal"></i>${esc(t.layerSeal)}</label><button id="stamp-pdf" class="portal-action">${esc(t.stamp)}</button><button id="clear-pdf" class="text-action">${esc(t.clear)}</button></aside></div><div class="portal-footer-actions">${linkButton(profile.apps[1].url, t.googlePlay)}<button class="text-action" data-reset="pdf">${esc(t.reset)}</button></div>`);
  }

  function boxaPortal() {
    const t = nested("boxa");
    const scene = (t.scenes || [])[theaterState.scene] || "THE LAST ORBIT";
    return shell(t, `<div class="theater-lab"><div class="theater-screen"><div class="theater-stars"></div><div class="theater-orbit orbit-a"></div><div class="theater-orbit orbit-b"></div><div class="film-title">${esc(scene)}</div><div class="film-meta">BOXAFLIX // ${String(theaterState.scene + 1).padStart(2, "0")} // 4K SIGNAL</div></div><div class="reel-row">${(t.scenes || []).map((item, index) => `<button class="reel ${index === theaterState.scene ? "active" : ""}" data-scene="${index}"><span>${String(index + 1).padStart(2, "0")}</span>${esc(item)}</button>`).join("")}</div><div class="telemetry"><div class="lab-label">${esc(t.telemetry)}</div><div class="telemetry-bars"><span><b>${esc(t.latency)}</b><i style="--value:${theaterState.playing ? 28 : 46}%"></i><em>${theaterState.playing ? "28" : "46"}ms</em></span><span><b>${esc(t.buffer)}</b><i style="--value:82%"></i><em>82%</em></span><span><b>${esc(t.signal)}</b><i style="--value:96%"></i><em>96%</em></span><span><b>${esc(t.frames)}</b><i style="--value:72%"></i><em>72fps</em></span></div><button id="play-theater" class="portal-action">${esc(t.play)}</button></div></div><div class="portal-footer-actions">${linkButton(profile.apps[2].url, t.googlePlay)}<button class="text-action" data-reset="boxa">${esc(t.reset)}</button></div>`);
  }

  function indiePortal() {
    const t = nested("indie");
    return shell(t, `<div class="indie-lab"><div class="architecture-map">${(t.nodes || []).map((node, index) => `<button class="arch-node node-${index + 1}" data-node="${index}"><span>${String(index + 1).padStart(2, "0")}</span>${esc(node.name)}</button>`).join("")}<div class="arch-core">RECIPEOWN<br><small>SYSTEM CORE</small></div><div class="arch-lines"></div></div><div class="node-inspector"><div class="lab-label">${esc(t.codeLabel)}</div><pre>${esc(t.code)}</pre><div id="node-detail">${esc((t.nodes || [])[0]?.detail || "")}</div></div></div><div class="portal-footer-actions">${linkButton(profile.apps[0].url, t.googlePlay)}<button class="text-action" data-reset="indie">${esc(t.reset)}</button></div>`);
  }

  function directorPortal() {
    const t = nested("director");
    const values = [t.lensOptions || [], t.environmentOptions || [], t.motionOptions || []];
    const names = [t.lens, t.environment, t.motion];
    const selection = [values[0][directorState.lens], values[1][directorState.environment], values[2][directorState.motion]];
    const prompt = `Cinematic sci-fi sequence, ${selection[0] || "wide lens"}; set inside ${selection[1] || "a strange nebula"}; movement: ${selection[2] || "slow drift"}. Said Doublal direction: tactile atmosphere, coherent subject motion, luminous particles, impossible architecture, emotionally legible light, high detail, deliberate pacing.`;
    return shell(t, `<div class="director-lab"><div class="director-controls">${names.map((name, group) => `<label><span>${esc(name)}</span><select data-director="${group}">${values[group].map((value, index) => `<option value="${index}" ${index === [directorState.lens, directorState.environment, directorState.motion][group] ? "selected" : ""}>${esc(value)}</option>`).join("")}</select></label>`).join("")}<button id="recompose-cosmos" class="portal-action">${esc(t.generate)}</button></div><div class="director-preview"><div class="preview-vortex"></div><div class="preview-readout">${esc(selection[0] || "") }<br>${esc(selection[1] || "")}<br>${esc(selection[2] || "")}</div></div><div class="prompt-terminal"><div class="lab-label">${esc(t.promptLabel)}</div><p id="generated-prompt">${esc(prompt)}</p><button id="copy-prompt" class="text-action">${esc(t.copyPrompt)}</button></div><div class="director-telemetry"><span>${esc(t.coherence)} <b>94%</b></span><span>${esc(t.strange)} <b>81%</b></span><span>${esc(t.light)} <b>73%</b></span></div></div><div class="portal-footer-actions"><button class="text-action" data-subportal="classified">${esc(t.loreLink)}</button><button class="text-action" data-reset="director">${esc(t.reset)}</button></div>`);
  }

  function classifiedPortal() {
    const t = nested("classified");
    return shell(t, `<div class="classified-list">${(t.projects || []).map((project) => `<article class="classified-file"><div class="file-stamp">${esc(project.status)}</div><h3>${esc(project.title)}</h3><p>${esc(project.body)}</p><span class="file-code">ORBITAL RESEARCH // SAID-Δ</span></article>`).join("")}</div><div class="portal-footer-actions"><button class="text-action" data-subportal="director">${esc(t.back)}</button></div>`);
  }

  function readerPortal() {
    const t = nested("reader");
    const tabs = t.tabs || [];
    const body = readerTab === 0 ? `<div class="reader-guide"><h3>${esc(t.guideTitle)}</h3><p>${esc(t.guideBody)}</p><div class="stitch-grid">${Array.from({ length: 64 }, (_, i) => `<button class="stitch-cell ${i % 7 === 0 || i % 9 === 0 ? "lit" : ""}" aria-label="stitch ${i + 1}"></button>`).join("")}</div><span class="grid-label">${esc(t.gridLabel)}</span></div>` : readerTab === 1 ? `<div class="reader-guide visual-guide"><div class="visual-orbit"></div><h3>${esc(t.tabs[1])}</h3><p>${esc(t.guideBody)}</p></div>` : `<div class="reader-guide dispatch"><span class="card-index">${esc(t.dispatchTitle)}</span><p>${esc(t.dispatchBody)}</p></div>`;
    return shell(t, `<div class="reader-tabs">${tabs.map((tab, index) => `<button class="reader-tab ${index === readerTab ? "active" : ""}" data-reader-tab="${index}">${esc(tab)}</button>`).join("")}</div>${body}<div class="reader-links">${linkButton("https://slipstich.com/", t.realSlip)}${linkButton("https://www.pinterest.com/slipstich000/", t.realPin)}${linkButton("https://substack.com/@said115579", t.realSub)}</div><div class="portal-footer-actions"><button class="text-action" data-portal-close>${esc(t.close)}</button></div>`);
  }

  function commPortal() {
    const t = nested("comm");
    return shell(t, `<div class="comm-terminal"><div class="terminal-wave">⌁ ⌁ ⌁</div><p>${esc(t.desc)}</p><button class="portal-action" data-portal-close>${esc(t.return)}</button></div>`);
  }

  function render() {
    if (!active) return;
    const t = labels();
    const roots = { dev: [t.portalUniverse, t.portalDev], ai: [t.portalUniverse, t.portalAi], combat: [t.portalUniverse, t.portalCombat], blog: [t.portalUniverse, t.portalBlog], comm: [t.portalUniverse, t.portalContact] };
    const subLabels = { remote: t.devRemoteTitle, pdf: t.devPdfTitle, boxa: t.devBoxaTitle, indie: t.devIndieTitle, director: t.aiDirectorTitle, classified: t.aiLoreTitle, arena: t.combatLabTitle, reader: t.blogSlipTitle };
    const parentKey = active.name === "classified" || active.name === "director" ? "ai" : active.name === "arena" ? "combat" : active.name === "reader" ? "blog" : ["remote", "pdf", "boxa", "indie"].includes(active.name) ? "dev" : active.name;
    const crumbItems = (roots[parentKey] || roots.dev).map((label, index) => ({ key: index === 0 ? "root" : parentKey, label }));
    if (active.name !== parentKey) crumbItems.push({ key: active.name, label: subLabels[active.name] || active.name });
    setBreadcrumb(crumbItems);
    const body = active.name === "dev" ? appRoot() : active.name === "ai" ? aiRoot() : active.name === "combat" ? combatRoot() : active.name === "arena" ? arenaPortal() : active.name === "blog" ? blogRoot() : active.name === "comm" ? commRoot() : active.name === "remote" ? remotePortal() : active.name === "pdf" ? pdfPortal() : active.name === "boxa" ? boxaPortal() : active.name === "indie" ? indiePortal() : active.name === "director" ? directorPortal() : active.name === "classified" ? classifiedPortal() : active.name === "reader" ? readerPortal() : commPortal();
    content.innerHTML = body;
    bindInteractive();
  }

  function packet(text) { const log = document.getElementById("packet-log"); if (!log) return; const line = document.createElement("span"); line.textContent = text; log.appendChild(line); log.scrollTop = log.scrollHeight; }
  function scanNetwork() { const t = nested("remote"); const button = document.getElementById("scan-network"); if (!button) return; button.textContent = t.scanning; button.disabled = true; const steps = ["broadcast :: _services._upnp._tcp", "packet 0x7F2A :: device found", "handshake :: living-room-display", "capabilities :: volume / channel / power"]; const log = document.getElementById("packet-log"); if (log) log.innerHTML = ""; steps.forEach((step, index) => setTimeout(() => packet(step), index * 480)); setTimeout(() => { tvState.connected = true; render(); }, 2100); }
  function handleTv(action) { if (!tvState.connected) { packet(nested("remote").packetIdle); return; } if (action === "up" || action === "right") tvState.channel = (tvState.channel + 1) % 4; if (action === "down" || action === "left") tvState.channel = (tvState.channel + 3) % 4; if (action === "volume") tvState.volume = Math.min(100, tvState.volume + 5); if (action === "ok") theaterState.playing = !theaterState.playing; if (action === "mute") tvState.muted = !tvState.muted; packet(`command :: ${action} :: ACK`); render(); }

  function initSignature() { const canvas = document.getElementById("signature-canvas"); if (!canvas) return; const ctx = canvas.getContext("2d"); let drawing = false; const point = (event) => { const rect = canvas.getBoundingClientRect(); const source = event.touches ? event.touches[0] : event; return { x: (source.clientX - rect.left) * canvas.width / rect.width, y: (source.clientY - rect.top) * canvas.height / rect.height }; }; const start = (event) => { drawing = true; const p = point(event); ctx.beginPath(); ctx.moveTo(p.x, p.y); event.preventDefault(); }; const move = (event) => { if (!drawing) return; const p = point(event); ctx.lineTo(p.x, p.y); ctx.strokeStyle = "#00f5ff"; ctx.shadowColor = "#00f5ff"; ctx.shadowBlur = 9; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke(); pdfState.hasInk = true; const status = canvas.parentElement.querySelector("span"); if (status) status.textContent = nested("pdf").saved; event.preventDefault(); }; const end = () => { drawing = false; }; canvas.addEventListener("pointerdown", start); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", end); canvas.addEventListener("pointerleave", end); }
  function initDirector() { content.querySelectorAll("[data-director]").forEach((select) => select.addEventListener("change", (event) => { const group = Number(event.target.dataset.director); directorState[["lens", "environment", "motion"][group]] = Number(event.target.value); render(); if (window.SAID_3D) window.SAID_3D.setTheme(["ai", "gold", "violet"][directorState.environment % 3]); })); }

  function bindInteractive() {
    content.querySelectorAll("[data-subportal]").forEach((el) => el.addEventListener("click", () => { active = { name: el.dataset.subportal }; render(); if (window.SAID_CHARACTER) window.SAID_CHARACTER.moveTo(active.name); }));
    content.querySelectorAll("[data-tv]").forEach((el) => el.addEventListener("click", () => handleTv(el.dataset.tv)));
    const scan = document.getElementById("scan-network"); if (scan) scan.addEventListener("click", scanNetwork);
    const stamp = document.getElementById("stamp-pdf"); if (stamp) stamp.addEventListener("click", () => { pdfState.stamped = !pdfState.stamped; render(); });
    const clear = document.getElementById("clear-pdf"); if (clear) clear.addEventListener("click", () => { pdfState.hasInk = false; render(); });
    document.querySelectorAll("[data-scene]").forEach((el) => el.addEventListener("click", () => { theaterState.scene = Number(el.dataset.scene); render(); }));
    const play = document.getElementById("play-theater"); if (play) play.addEventListener("click", () => { theaterState.playing = !theaterState.playing; render(); });
    content.querySelectorAll("[data-node]").forEach((el) => el.addEventListener("click", () => { const node = nested("indie").nodes[Number(el.dataset.node)]; const detail = document.getElementById("node-detail"); if (detail && node) detail.textContent = node.detail; }));
    content.querySelectorAll("[data-reader-tab]").forEach((el) => el.addEventListener("click", () => { readerTab = Number(el.dataset.readerTab); render(); }));
    const recompose = document.getElementById("recompose-cosmos"); if (recompose) recompose.addEventListener("click", () => { if (window.SAID_3D) window.SAID_3D.setTheme("ai"); render(); });
    const copyPrompt = document.getElementById("copy-prompt"); if (copyPrompt) copyPrompt.addEventListener("click", async () => { const text = document.getElementById("generated-prompt")?.textContent || ""; try { await navigator.clipboard.writeText(text); copyPrompt.textContent = nested("director").copied; setTimeout(() => { if (copyPrompt) copyPrompt.textContent = nested("director").copyPrompt; }, 1500); } catch (_) {} });
    content.querySelectorAll("[data-reset]").forEach((el) => el.addEventListener("click", () => { const type = el.dataset.reset; if (type === "remote") tvState = { connected: false, channel: 0, volume: 42, muted: false }; if (type === "pdf") pdfState = { stamped: false, hasInk: false }; if (type === "boxa") theaterState = { scene: 0, playing: false }; if (type === "director") directorState = { lens: 0, environment: 0, motion: 0 }; render(); }));
    content.querySelectorAll("[data-discipline]").forEach((el) => el.addEventListener("click", () => { arenaState.discipline = Number(el.dataset.discipline); arenaState.comboIndex = 0; render(); }));
    const nextCombo = document.getElementById("arena-next-combo"); if (nextCombo) nextCombo.addEventListener("click", () => { arenaState.comboIndex += 1; render(); });
    const arenaToggle = document.getElementById("arena-toggle"); if (arenaToggle) arenaToggle.addEventListener("click", () => {
      if (arenaState.running) {
        clearInterval(arenaTimer); arenaTimer = null; arenaState.running = false; render();
      } else {
        arenaState.running = true; render();
        arenaTimer = setInterval(() => {
          if (!arenaState.running) return;
          arenaState.seconds = arenaState.seconds > 0 ? arenaState.seconds - 1 : 180;
          const clk = document.getElementById("arena-clock");
          if (clk) clk.textContent = `${String(Math.floor(arenaState.seconds / 60)).padStart(2, "0")}:${String(arenaState.seconds % 60).padStart(2, "0")}`;
        }, 1000);
      }
    });
    const arenaReset = document.getElementById("arena-reset-clock"); if (arenaReset) arenaReset.addEventListener("click", () => { if (arenaTimer) { clearInterval(arenaTimer); arenaTimer = null; } arenaState.running = false; arenaState.seconds = 180; render(); });
    initSignature(); initDirector();
  }

  document.addEventListener("click", (event) => {
    const open = event.target.closest("[data-open-portal]"); if (open) openPortal(open.dataset.openPortal);
    const close = event.target.closest("[data-portal-close]"); if (close) closePortal();
    const sub = event.target.closest("[data-subportal]"); if (sub && !content.contains(sub)) openPortal(sub.dataset.subportal);
    const crumb = event.target.closest("[data-crumb]"); if (crumb && crumb.dataset.crumb === "root") openPortal(active && ["remote", "pdf", "boxa", "indie"].includes(active.name) ? "dev" : active && ["director", "classified"].includes(active.name) ? "ai" : active && active.name === "arena" ? "combat" : "blog");
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && modal.classList.contains("open")) closePortal(); });
  window.addEventListener("said:language", (event) => { language = event.detail.lang; if (modal.classList.contains("open")) render(); });
  window.SAID_PORTALS = { open: openPortal, close: closePortal, current: () => active };
})();
