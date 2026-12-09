/**
 * ZERO-GRAVITY FLOATING SPACE BUTTONS ("Azrar Kaythrko f Lfadae")
 * Gives all .space-orb-btn elements continuous orbital drift + magnetic cursor pull
 */
(function () {
  const reticle = document.getElementById("cursor-reticle");
  let mouseX = -9999;
  let mouseY = -9999;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (reticle) {
      reticle.style.left = mouseX + "px";
      reticle.style.top = mouseY + "px";
    }
  });

  function initFloatingOrbs() {
    const orbs = Array.from(document.querySelectorAll(".space-orb-btn"));
    const state = orbs.map((el, idx) => ({
      el,
      phaseX: idx * 1.37,
      phaseY: idx * 2.11,
      ampX: 5 + (idx % 3) * 3,
      ampY: 6 + ((idx + 1) % 3) * 3,
      speed: 0.7 + (idx % 4) * 0.18,
      magX: 0,
      magY: 0,
      hovered: false
    }));

    orbs.forEach((el, idx) => {
      el.addEventListener("mouseenter", () => {
        state[idx].hovered = true;
        if (reticle) reticle.classList.add("locked");
      });
      el.addEventListener("mouseleave", () => {
        state[idx].hovered = false;
        if (reticle) reticle.classList.remove("locked");
      });
    });

    function tick(now) {
      const t = now * 0.001;
      for (const item of state) {
        const floatX = Math.sin(t * item.speed + item.phaseX) * item.ampX;
        const floatY = Math.cos(t * item.speed * 0.85 + item.phaseY) * item.ampY;

        // Magnetic pull near cursor
        const rect = item.el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = mouseX - cx;
        const dy = mouseY - cy;
        const dist = Math.hypot(dx, dy);

        let targetMagX = 0;
        let targetMagY = 0;
        if (dist < 160 && dist > 1) {
          const strength = (1 - dist / 160) * 14;
          targetMagX = (dx / dist) * strength;
          targetMagY = (dy / dist) * strength;
        }

        item.magX += (targetMagX - item.magX) * 0.12;
        item.magY += (targetMagY - item.magY) * 0.12;

        const scale = item.hovered ? 1.08 : 1;
        item.el.style.transform = `translate3d(${(floatX + item.magX).toFixed(2)}px, ${(floatY + item.magY).toFixed(2)}px, 0) scale(${scale})`;
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  window.SAID_INIT_ORBS = initFloatingOrbs;
})();
