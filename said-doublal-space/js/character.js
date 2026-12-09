/* Living SAID character: lightweight articulated DOM astronaut for static hosting. */
(function () {
  const character = document.getElementById("said-character");
  if (!character) return;
  const caption = character.querySelector(".character-caption");
  const humanoid = character.querySelector(".humanoid");
  const root = document.documentElement;
  let target = { x: 7, y: 76 };
  let position = { x: 7, y: 76 };
  let destination = "home";
  let pointer = { x: 0.5, y: 0.5 };
  let speaking = false;
  const spots = {
    home: { x: 7, y: 76 }, dev: { x: 82, y: 33 }, remote: { x: 78, y: 43 }, pdf: { x: 80, y: 47 }, boxa: { x: 76, y: 40 }, indie: { x: 78, y: 45 }, ai: { x: 10, y: 40 }, director: { x: 14, y: 46 }, classified: { x: 17, y: 42 }, combat: { x: 16, y: 58 }, arena: { x: 20, y: 52 }, blog: { x: 78, y: 62 }, reader: { x: 74, y: 61 }, comm: { x: 88, y: 73 }
  };
  function moveTo(name) {
    destination = name;
    target = spots[name] || spots.home;
    character.dataset.location = name;
    if (caption) caption.textContent = name === "home" ? "" : `// ${name.toUpperCase()} //`;
  }
  function updatePointer(event) {
    pointer.x = event.clientX / window.innerWidth;
    pointer.y = event.clientY / window.innerHeight;
    const tilt = (pointer.x - 0.5) * 14;
    root.style.setProperty("--said-look", `${tilt.toFixed(2)}deg`);
  }
  function speakStart(value) { speaking = value; character.classList.toggle("speaking", value); }
  function frame() {
    position.x += (target.x - position.x) * 0.045;
    position.y += (target.y - position.y) * 0.045;
    character.style.left = `${position.x}%`;
    character.style.top = `${position.y}%`;
    if (humanoid) {
      const walking = Math.abs(target.x - position.x) + Math.abs(target.y - position.y) > 1.2;
      character.classList.toggle("walking", walking);
      humanoid.style.setProperty("--walk-phase", `${performance.now() / 120}deg`);
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener("pointermove", updatePointer, { passive: true });
  window.addEventListener("said:character", (event) => moveTo(event.detail.location));
  window.addEventListener("said:speaking", (event) => speakStart(event.detail.value));
  window.SAID_CHARACTER = { moveTo, speak: speakStart };
  moveTo("home"); frame();
})();
