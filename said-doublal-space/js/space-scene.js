/**
 * SAID DOUBLAL — 3D SCI-FI COSMOS ENGINE (Three.js r128, custom GLSL shaders)
 * - Procedural FBM nebula skydome shader
 * - GPU twinkling starfield with warp acceleration
 * - Black hole with swirling accretion-disk shader (doppler-look)
 * - 3 shader-surfaced orbiting planets (clickable -> pillar portal)
 * - 3D holo-drone bot "SAID" with scanline hologram shader + speech pulse
 */
(function () {
  const canvas = document.getElementById("cosmos-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const isMobile = /Mobi|Android/i.test(navigator.userAgent) || window.innerWidth < 720;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x03030a, 0.008);

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 1200);
  camera.position.set(0, 2, 26);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: false, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 1.75));

  // Lights
  scene.add(new THREE.AmbientLight(0x4455aa, 0.7));
  const cyanLight = new THREE.PointLight(0x00f5ff, 3.0, 150);
  cyanLight.position.set(14, 12, 18);
  scene.add(cyanLight);
  const violetLight = new THREE.PointLight(0x9d4edd, 2.8, 150);
  violetLight.position.set(-16, -8, 12);
  scene.add(violetLight);
  const crimsonLight = new THREE.PointLight(0xff2a85, 2.0, 110);
  crimsonLight.position.set(0, 14, -10);
  scene.add(crimsonLight);

  // =========================================================================
  // GLSL NOISE CHUNK (shared by shaders)
  // =========================================================================
  const NOISE_GLSL = `
  float hash(vec3 p){ p = fract(p*0.3183099 + vec3(0.1,0.2,0.3)); p *= 17.0;
    return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float noise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x),
                   mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                   mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float fbm(vec3 p){
    float v = 0.0; float a = 0.5;
    for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }`;

  // =========================================================================
  // 1. PROCEDURAL NEBULA SKYDOME
  // =========================================================================
  const nebulaUniforms = {
    uTime: { value: 0 },
    uWarp: { value: 0 }
  };
  const nebulaMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: nebulaUniforms,
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }`,
    fragmentShader: `
      varying vec3 vDir;
      uniform float uTime; uniform float uWarp;
      ${NOISE_GLSL}
      void main(){
        vec3 d = vDir;
        float n1 = fbm(d*2.6 + vec3(0.0, uTime*0.012, uTime*0.008));
        float n2 = fbm(d*5.2 - vec3(uTime*0.01, 0.0, 0.0));
        float clouds = smoothstep(0.35, 0.95, n1*0.75 + n2*0.45);

        vec3 deep   = vec3(0.012, 0.010, 0.045);
        vec3 violet = vec3(0.38, 0.12, 0.72);
        vec3 cyan   = vec3(0.00, 0.75, 0.92);
        vec3 magenta= vec3(0.95, 0.10, 0.48);

        vec3 col = deep;
        col = mix(col, violet*0.55, clouds);
        col += cyan * pow(smoothstep(0.55,1.0,n2), 2.0) * 0.35 * clouds;
        col += magenta * pow(smoothstep(0.6,1.0,n1), 3.0) * 0.4;

        // dark dust lanes
        float dust = fbm(d*7.0 + vec3(uTime*0.02));
        col *= mix(1.0, 0.35, smoothstep(0.45,0.75,dust)*clouds);

        // faint band across sky (galactic plane)
        float band = exp(-pow(d.y*3.2, 2.0));
        col += vec3(0.10, 0.06, 0.22) * band * (0.5 + 0.5*fbm(d*4.0));

        col *= 1.0 + uWarp*0.35;
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(500, 32, 32), nebulaMat));

  // =========================================================================
  // 2. GPU STARFIELD (twinkle shader, CPU warp scroll)
  // =========================================================================
  const STAR_COUNT = isMobile ? 1400 : 3200;
  const starGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(STAR_COUNT * 3);
  const sSeed = new Float32Array(STAR_COUNT);
  const sScale = new Float32Array(STAR_COUNT);
  const starPalette = [
    [0.0, 0.96, 1.0],   // cyan
    [0.62, 0.30, 0.87], // violet
    [1.0, 1.0, 1.0],    // white
    [1.0, 0.16, 0.52],  // magenta
    [1.0, 0.82, 0.40]   // gold
  ];
  const sColor = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    const i3 = i * 3;
    sPos[i3]     = (Math.random() - 0.5) * 220;
    sPos[i3 + 1] = (Math.random() - 0.5) * 220;
    sPos[i3 + 2] = -260 + Math.random() * 320;
    sSeed[i] = Math.random() * 100;
    sScale[i] = 0.6 + Math.random() * 1.8;
    const c = starPalette[Math.floor(Math.random() * starPalette.length)];
    sColor[i3] = c[0]; sColor[i3 + 1] = c[1]; sColor[i3 + 2] = c[2];
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute("aSeed", new THREE.BufferAttribute(sSeed, 1));
  starGeo.setAttribute("aScale", new THREE.BufferAttribute(sScale, 1));
  starGeo.setAttribute("aColor", new THREE.BufferAttribute(sColor, 3));

  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uWarp: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float aSeed; attribute float aScale; attribute vec3 aColor;
      uniform float uTime; uniform float uWarp; uniform float uPixelRatio;
      varying vec3 vColor; varying float vTw;
      void main(){
        vColor = aColor;
        vTw = 0.65 + 0.35*sin(uTime*(1.5+fract(aSeed)*2.0) + aSeed);
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = aScale * uPixelRatio * (1.0 + uWarp*1.6) * (140.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vColor; varying float vTw;
      void main(){
        float d = length(gl_PointCoord - vec2(0.5));
        float core = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vColor, core * vTw);
      }`
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Near-camera drifting space dust for depth
  const DUST_COUNT = isMobile ? 200 : 500;
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(DUST_COUNT * 3);
  for (let i = 0; i < DUST_COUNT; i++) {
    const i3 = i * 3;
    dPos[i3] = (Math.random() - 0.5) * 60;
    dPos[i3 + 1] = (Math.random() - 0.5) * 60;
    dPos[i3 + 2] = (Math.random() - 0.5) * 60;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0x77aaff, size: 0.06, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  scene.add(dust);

  // =========================================================================
  // 3. BLACK HOLE + ACCRETION DISK SHADER
  // =========================================================================
  const wormholeGroup = new THREE.Group();
  wormholeGroup.position.set(0, 0, -16);
  scene.add(wormholeGroup);

  wormholeGroup.add(new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x000003 })
  ));

  const photonRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.10, 16, 128),
    new THREE.MeshBasicMaterial({ color: 0xbffaff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  wormholeGroup.add(photonRing);

  const diskUniforms = { uTime: { value: 0 }, uWarp: { value: 0 } };
  const accretionDisk = new THREE.Mesh(
    new THREE.RingGeometry(3.1, 9.0, 128, 8),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: diskUniforms,
      vertexShader: `
        varying vec2 vP;
        void main(){
          vP = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }`,
      fragmentShader: `
        varying vec2 vP;
        uniform float uTime; uniform float uWarp;
        ${NOISE_GLSL}
        void main(){
          float r = length(vP);
          float a = atan(vP.y, vP.x);
          // differential rotation: inner spins faster
          float spin = uTime*(2.2 + 6.0/(r+0.5)) * (1.0 + uWarp*1.2);
          float sw = a + 4.0/(r*0.55 + 0.4);
          float n = fbm(vec3(cos(sw)*r*0.55, sin(sw)*r*0.55, spin*0.35));
          float bands = 0.55 + 0.45*sin(r*7.0 - uTime*2.5 + n*6.0);

          float radial = smoothstep(3.1, 3.7, r) * smoothstep(9.0, 5.2, r);
          float bright = radial * bands * (0.35 + n*0.9);
          // relativistic-ish doppler beaming on one side
          bright *= 1.0 + 0.65*sin(a);
          // white-hot inner edge
          float inner = smoothstep(3.9, 3.15, r) * radial;
          vec3 hot  = vec3(1.0, 0.97, 0.90);
          vec3 cyan = vec3(0.0, 0.85, 1.0);
          vec3 mag  = vec3(1.0, 0.18, 0.55);
          vec3 violet = vec3(0.55, 0.25, 1.0);
          vec3 col = mix(mag, cyan, smoothstep(3.4, 6.5, r));
          col = mix(col, violet, smoothstep(6.0, 9.0, r));
          col = mix(col, hot, inner*1.4);
          gl_FragColor = vec4(col * bright * 1.35, bright);
        }`
    })
  );
  accretionDisk.rotation.x = Math.PI * 0.42;
  wormholeGroup.add(accretionDisk);

  const wireCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.3, 2),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff, wireframe: true, transparent: true, opacity: 0.22 })
  );
  wormholeGroup.add(wireCore);

  // Gravitational lensing hint ring
  const lensRing = new THREE.Mesh(
    new THREE.TorusGeometry(10.2, 0.05, 8, 100),
    new THREE.MeshBasicMaterial({ color: 0x9d4edd, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  lensRing.rotation.x = Math.PI * 0.42;
  wormholeGroup.add(lensRing);

  // =========================================================================
  // 4. SHADER PLANETS (clickable -> sector)
  // =========================================================================
  const PLANET_VERT = `
    varying vec3 vNormal; varying vec3 vPos; varying vec3 vWorld;
    void main(){
      vNormal = normalize(normalMatrix * normal);
      vPos = normalize(position);
      vec4 wp = modelMatrix * vec4(position,1.0);
      vWorld = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`;
  const PLANET_FRAG = `
    varying vec3 vNormal; varying vec3 vPos; varying vec3 vWorld;
    uniform vec3 uColor; uniform vec3 uEmissive; uniform float uTime; uniform vec3 uCamPos;
    ${NOISE_GLSL}
    void main(){
      float n = fbm(vPos*3.2 + vec3(uTime*0.03));
      float n2 = fbm(vPos*7.0 - vec3(uTime*0.02));
      vec3 base = mix(uColor*0.35, uColor, n);
      base += uEmissive * pow(n2, 3.0) * 0.9;

      vec3 L = normalize(vec3(0.6, 0.8, 0.5));
      float diff = max(dot(vNormal, L), 0.0);
      float terminator = smoothstep(-0.15, 0.25, dot(vNormal, L));
      vec3 col = base * (0.25 + diff*0.95);

      // fresnel atmosphere
      vec3 V = normalize(uCamPos - vWorld);
      float fres = pow(1.0 - max(dot(vNormal, V), 0.0), 2.6);
      col += uEmissive * fres * 1.4 * (0.35 + 0.65*terminator);

      // glowing city lights on night side
      float lights = smoothstep(0.72, 0.95, n2) * (1.0 - terminator);
      col += uEmissive * lights * 0.8;

      gl_FragColor = vec4(col, 1.0);
    }`;

  const planets = [];
  const planetSectorMap = ["#sector-dev", "#sector-ai", "#sector-blog"];
  function createPlanet(radius, color, emissive, orbitR, speed, yOffset, hasRing, tilt) {
    const pivot = new THREE.Group();
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uEmissive: { value: new THREE.Color(emissive) },
        uTime: { value: 0 },
        uCamPos: { value: new THREE.Vector3() }
      },
      vertexShader: PLANET_VERT,
      fragmentShader: PLANET_FRAG
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 48), mat);
    mesh.position.set(orbitR, yOffset, 0);
    mesh.rotation.z = tilt;
    mesh.userData.sector = planets.length;
    pivot.add(mesh);

    // atmosphere shell
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.12, 32, 32),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color(emissive) } },
        vertexShader: `
          varying vec3 vN; varying vec3 vW;
          void main(){
            vN = normalize(normalMatrix * normal);
            vec4 wp = modelMatrix * vec4(position,1.0); vW = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }`,
        fragmentShader: `
          varying vec3 vN; varying vec3 vW;
          uniform vec3 uColor;
          void main(){
            vec3 V = normalize(cameraPosition - vW);
            float f = pow(max(dot(vN, V), 0.0), 3.0);
            gl_FragColor = vec4(uColor, f*0.35);
          }`
      })
    );
    atmo.scale.copy(mesh.scale);
    mesh.add(atmo);

    if (hasRing) {
      const pRing = new THREE.Mesh(
        new THREE.RingGeometry(radius * 1.5, radius * 2.2, 64),
        new THREE.MeshBasicMaterial({
          color: emissive, transparent: true, opacity: 0.35,
          side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      pRing.rotation.x = Math.PI * 0.45;
      mesh.add(pRing);
    }

    wormholeGroup.add(pivot);
    planets.push({ pivot, mesh, mat, speed, angle: Math.random() * Math.PI * 2 });
  }

  createPlanet(1.25, 0x00b4d8, 0x00f5ff, 11, 0.35, 2.2, true, 0.15);   // Dev
  createPlanet(1.5, 0x7b2cbf, 0xc77dff, 15, -0.25, -2.6, true, -0.3);  // AI
  createPlanet(0.95, 0xf4a261, 0xffd166, 22, -0.18, -1.2, false, 0.2); // Blog

  // =========================================================================
  // 5. 3D HOLO-DRONE BOT "SAID"
  // =========================================================================
  const botGroup = new THREE.Group();
  botGroup.position.set(-13.5, -6.0, 6.5);
  scene.add(botGroup);

  const botHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.65, 0.055, 16, 64),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  botGroup.add(botHalo);

  const botOuterHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.03, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xff2a85, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  botOuterHalo.rotation.x = Math.PI / 3;
  botGroup.add(botOuterHalo);

  const podGeo = new THREE.OctahedronGeometry(0.32, 0);
  const podMat = new THREE.MeshStandardMaterial({ color: 0x0a1026, emissive: 0x00f5ff, emissiveIntensity: 0.9, metalness: 0.9, roughness: 0.2 });
  const leftPod = new THREE.Mesh(podGeo, podMat);
  leftPod.position.set(-2.3, 0, 0);
  const rightPod = new THREE.Mesh(podGeo, podMat);
  rightPod.position.set(2.3, 0, 0);
  botGroup.add(leftPod, rightPod);

  // Thruster glow trails
  const trailMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const leftTrail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.6, 12, 1, true), trailMat);
  leftTrail.position.set(-2.3, 0, 0.9);
  leftTrail.rotation.x = -Math.PI / 2;
  const rightTrail = leftTrail.clone();
  rightTrail.position.x = 2.3;
  botGroup.add(leftTrail, rightTrail);

  // Holographic face medallion (drone disc)
  const faceMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
  const faceDisc = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48), faceMat);
  botGroup.add(faceDisc);

  const faceBackMat = faceMat.clone();
  const faceBack = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48), faceBackMat);
  faceBack.position.z = -0.01;
  faceBack.rotation.y = Math.PI;
  botGroup.add(faceBack);

  // Metallic rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.09, 12, 48),
    new THREE.MeshStandardMaterial({ color: 0x1a2440, emissive: 0x00f5ff, emissiveIntensity: 0.5, metalness: 0.95, roughness: 0.25 })
  );
  botGroup.add(rim);

  // Hologram scanline shader overlay on the face
  const holoUniforms = { uTime: { value: 0 }, uPulse: { value: 0 } };
  const holoOverlay = new THREE.Mesh(
    new THREE.CircleGeometry(1.42, 48),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: holoUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime; uniform float uPulse;
        void main(){
          float scan = 0.5 + 0.5*sin(vUv.y*60.0 - uTime*6.0);
          float sweep = smoothstep(0.0, 0.15, abs(fract(uTime*0.22) - vUv.y));
          sweep = 1.0 - sweep;
          float flicker = 0.85 + 0.15*sin(uTime*30.0);
          vec3 col = vec3(0.0, 0.95, 1.0);
          float alpha = (scan*0.10 + sweep*0.30) * flicker * (1.0 + uPulse*1.5);
          gl_FragColor = vec4(col, alpha);
        }`
    })
  );
  holoOverlay.position.z = 0.02;
  botGroup.add(holoOverlay);

  new THREE.TextureLoader().load(
    "assets/said-bot.jpg",
    (texture) => {
      faceMat.map = texture;
      faceMat.color.setHex(0xffffff);
      faceMat.needsUpdate = true;
      faceBackMat.map = texture;
      faceBackMat.color.setHex(0xffffff);
      faceBackMat.needsUpdate = true;
    },
    undefined,
    () => {
      const fallbackHead = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.1, 1),
        new THREE.MeshBasicMaterial({ color: 0x00f5ff, wireframe: true })
      );
      botGroup.add(fallbackHead);
    }
  );

  // =========================================================================
  // STATE + INTERACTION
  // =========================================================================
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollProgress = 0;
  let warpActive = false;
  let warpAmount = 0;
  let botSpeaking = false;
  let hoveredPlanet = -1;
  let sceneTheme = "cyan";
  const themeColors = {
    cyan: { primary: 0x00f5ff, secondary: 0x3484ff },
    ai: { primary: 0xd691ff, secondary: 0xff2a85 },
    gold: { primary: 0xffd166, secondary: 0xff7a59 },
    violet: { primary: 0x9d4edd, secondary: 0x65ffd7 }
  };

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  window.SAID_3D = {
    setWarp(enabled) { warpActive = !!enabled; },
    isWarp() { return warpActive; },
    setBotSpeaking(speaking) { botSpeaking = !!speaking; },
    pulseBot() { botGroup.scale.set(1.22, 1.22, 1.22); },
    setTheme(theme) {
      sceneTheme = themeColors[theme] ? theme : "cyan";
      const colors = themeColors[sceneTheme];
      cyanLight.color.setHex(colors.primary);
      violetLight.color.setHex(colors.secondary);
      crimsonLight.color.setHex(colors.secondary);
      document.body.dataset.sceneTheme = sceneTheme;
    }
  };

  window.addEventListener("mousemove", (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    ndc.set(mouse.tx, mouse.ty);
  });

  let clickHandled = false;
  canvas.addEventListener("click", () => {
    if (hoveredPlanet >= 0) {
      const target = document.querySelector(planetSectorMap[hoveredPlanet]);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      clickHandled = true;
      setTimeout(() => { clickHandled = false; }, 400);
    }
  });

  window.addEventListener("scroll", () => {
    const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
    scrollProgress = window.scrollY / maxScroll;
  }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    starMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  });

  // =========================================================================
  // ANIMATION LOOP
  // =========================================================================
  const clock = new THREE.Clock();
  let running = true;
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) clock.getDelta();
  });

  const baseFov = 62;
  const tmpV = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    warpAmount += ((warpActive ? 1 : 0) - warpAmount) * dt * 2.5;
    const w = warpAmount;

    // Camera: scroll dolly + mouse parallax + warp FOV kick + roll
    const targetCamZ = 26 - scrollProgress * 16;
    const targetCamX = mouse.x * 4.5 + Math.sin(scrollProgress * Math.PI * 2) * 3.5;
    const targetCamY = 2 + mouse.y * 3.0 - scrollProgress * 4;
    camera.position.x += (targetCamX - camera.position.x) * 0.05;
    camera.position.y += (targetCamY - camera.position.y) * 0.05;
    camera.position.z += (targetCamZ - camera.position.z) * 0.05;
    camera.lookAt(0, -scrollProgress * 2, -8);
    camera.rotation.z = Math.sin(t * 0.4) * 0.012 + w * 0.03;
    camera.fov = baseFov + w * 13;
    camera.updateProjectionMatrix();

    // Starfield warp scroll (CPU positions, GPU twinkle)
    const speed = 3.2 + w * 46;
    const posArr = starGeo.attributes.position.array;
    for (let i = 0; i < STAR_COUNT; i++) {
      const i3 = i * 3;
      posArr[i3 + 2] += dt * speed;
      if (posArr[i3 + 2] > 60) posArr[i3 + 2] = -260;
    }
    starGeo.attributes.position.needsUpdate = true;
    starField.rotation.z += dt * (0.02 + w * 0.22);
    starMat.uniforms.uTime.value = t;
    starMat.uniforms.uWarp.value = w;

    dust.rotation.y += dt * 0.01;
    dust.rotation.x += dt * 0.006;

    // Nebula & disk
    nebulaUniforms.uTime.value = t;
    nebulaUniforms.uWarp.value = w;
    diskUniforms.uTime.value = t;
    diskUniforms.uWarp.value = w;

    wormholeGroup.rotation.y += dt * 0.04;
    wireCore.rotation.y += dt * 0.35;
    wireCore.rotation.x += dt * 0.18;
    photonRing.rotation.z += dt * 0.6;
    lensRing.rotation.z -= dt * 0.12;
    photonRing.material.opacity = 0.75 + Math.sin(t * 2.2) * 0.15;

    // Planets
    const camPos = camera.position;
    planets.forEach((p, idx) => {
      p.angle += dt * p.speed * (1 + w * 1.6);
      p.pivot.rotation.y = p.angle;
      p.mesh.rotation.y += dt * 0.5;
      p.mat.uniforms.uTime.value = t;
      p.mat.uniforms.uCamPos.value.copy(camPos);
    });

    // Hover raycast against planets
    raycaster.setFromCamera(ndc, camera);
    let newHover = -1;
    for (let i = 0; i < planets.length; i++) {
      if (raycaster.intersectObject(planets[i].mesh, false).length > 0) { newHover = i; break; }
    }
    if (newHover !== hoveredPlanet) {
      hoveredPlanet = newHover;
      document.body.classList.toggle("planet-hover", hoveredPlanet >= 0);
      if (window.SAID_SFX && hoveredPlanet >= 0) window.SAID_SFX.play("hover");
    }

    // Bot drone flight + speech resonance (kept near screen edges, away from UI)
    const botTargetX = -13.5 + Math.sin(t * 0.8) * 0.8 + mouse.x * 1.2 - scrollProgress * 2.0;
    const botTargetY = -6.0 + Math.cos(t * 1.1) * 0.7 + mouse.y * 0.8 - scrollProgress * 1.0;
    const botTargetZ = 6.5 + Math.sin(t * 0.5) * 0.9 - scrollProgress * 8;
    botGroup.position.x += (botTargetX - botGroup.position.x) * 0.04;
    botGroup.position.y += (botTargetY - botGroup.position.y) * 0.04;
    botGroup.position.z += (botTargetZ - botGroup.position.z) * 0.04;
    botGroup.lookAt(camPos);

    botHalo.rotation.z += dt * (botSpeaking ? 3.5 : 0.9);
    botOuterHalo.rotation.y += dt * (botSpeaking ? 4.2 : 1.1);
    rim.rotation.z -= dt * 0.5;
    leftPod.rotation.y += dt * 2.0;
    rightPod.rotation.y -= dt * 2.0;
    faceDisc.lookAt(camPos);
    faceBack.lookAt(camPos);
    holoOverlay.lookAt(camPos);

    holoUniforms.uTime.value = t;
    holoUniforms.uPulse.value += ((botSpeaking ? 1 : 0) - holoUniforms.uPulse.value) * 0.1;

    trailMat.opacity = 0.25 + Math.abs(Math.sin(t * 6.0)) * 0.15 + (botSpeaking ? 0.2 : 0);

    const pulseScale = botSpeaking ? 1.0 + Math.sin(t * 18) * 0.07 : 1.0;
    botGroup.scale.lerp(tmpV.set(pulseScale, pulseScale, pulseScale), 0.15);

    renderer.render(scene, camera);
  }

  animate();
})();
