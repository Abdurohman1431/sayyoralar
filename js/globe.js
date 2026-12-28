/**
 * SAYYORALAR 3D — Quyosh Sistemasi va 3D Kosmik Sahnasi
 * 1. Butun Quyosh Sistemasi (Quyosh, 8 ta sayyora va Oy o'z orbitalarida 3D aylanadi)
 * 2. Alohida Sayyoralarni 3D Yaqindan Tomosha qilish (Saturn va Uran halqalari, dinamik bulutlar)
 * 3. Kinematik 3D Ko'rinish (Hech qanday panel to'sqinlik qilmaydi)
 */
class GlobeManager {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.options = options;
    this.globe = null;
    this.cloudsMesh = null;
    this.planetRingMesh = null;
    this.solarSystemGroup = null;
    this.orbitingPlanets = [];
    this.isSolarSystemMode = false;
    this.selectedCountry = null;
    this.currentPlanetId = "earth";
    this.isAutoRotating = true;
    this.rotationSpeed = 0.5;
    this.currentTheme = "satellite";
    this.showClouds = true;
    this.showArcs = true;
    this.geoJsonFeatures = [];
    this.earthWaterTexture = null;
    this.resizeObserver = null;

    const earthConfig = {
      id: "earth",
      globe: "textures/earth_blue.jpg?v=2k",
      bump: "textures/earth_topo.png?v=2k",
      bumpScale: 8,
      water: "textures/earth_water.png?v=2k",
      clouds: "textures/earth_clouds.png?v=2k",
      bg: "textures/night_sky.png?v=2k",
      atmoColor: "#4ea8de",
      atmoAlt: 0.2,
      rotateSpeed: 0.5,
      hasClouds: true,
      hasGeo: true,
      hasSpecular: true,
      viewAlt: 2.1
    };

    // Barcha sayyoralar, Quyosh, Pluton va Yer mavzulari uchun 2K HD mahalliy teksturalar
    this.planetTextures = {
      sun: {
        id: "sun",
        globe: "textures/sun.jpg?v=2k",
        bump: "",
        bumpScale: 0,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#ff9f1c",
        atmoAlt: 0.32,
        rotateSpeed: 0.35,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        isEmissive: true,
        viewAlt: 2.15
      },
      mercury: {
        id: "mercury",
        globe: "textures/mercury.jpg?v=2k",
        bump: "textures/mercury.jpg?v=2k",
        bumpScale: 4.5,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#8d99ae",
        atmoAlt: 0.03,
        rotateSpeed: 0.18,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.1
      },
      venus: {
        id: "venus",
        globe: "textures/venus.jpg?v=2k",
        bump: "",
        bumpScale: 0,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#f4a261",
        atmoAlt: 0.24,
        rotateSpeed: -0.1,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.1
      },
      earth: earthConfig,
      satellite: earthConfig,
      moon: {
        id: "moon",
        globe: "textures/moon.jpg?v=2k",
        bump: "textures/moon.jpg?v=2k",
        bumpScale: 4.0,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#94a3b8",
        atmoAlt: 0.02,
        rotateSpeed: 0.2,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.1
      },
      mars: {
        id: "mars",
        globe: "textures/mars.jpg?v=2k",
        bump: "textures/mars.jpg?v=2k",
        bumpScale: 4.5,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#e07a5f",
        atmoAlt: 0.12,
        rotateSpeed: 0.48,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.1
      },
      jupiter: {
        id: "jupiter",
        globe: "textures/jupiter.jpg?v=2k",
        bump: "",
        bumpScale: 0,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#d4a373",
        atmoAlt: 0.2,
        rotateSpeed: 1.1,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.1
      },
      saturn: {
        id: "saturn",
        globe: "textures/saturn.jpg?v=2k",
        bump: "",
        bumpScale: 0,
        bg: "textures/night_sky.png?v=2k",
        ringType: "saturn",
        atmoColor: "#f4a261",
        atmoAlt: 0.18,
        rotateSpeed: 0.95,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.45
      },
      uranus: {
        id: "uranus",
        globe: "textures/uranus.jpg?v=2k",
        bump: "",
        bumpScale: 0,
        bg: "textures/night_sky.png?v=2k",
        ringType: "uranus",
        atmoColor: "#48cae4",
        atmoAlt: 0.18,
        rotateSpeed: -0.65,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.25
      },
      neptune: {
        id: "neptune",
        globe: "textures/neptune.jpg?v=2k",
        bump: "",
        bumpScale: 0,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#0077b6",
        atmoAlt: 0.22,
        rotateSpeed: 0.8,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.1
      },
      pluto: {
        id: "pluto",
        globe: "textures/pluto.jpg?v=2k",
        bump: "textures/pluto_bump.jpg?v=2k",
        bumpScale: 4.5,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#94a3b8",
        atmoAlt: 0.05,
        rotateSpeed: -0.25,
        hasClouds: false,
        hasGeo: false,
        hasSpecular: false,
        viewAlt: 2.1
      },
      night: {
        id: "earth",
        globe: "textures/earth_night.jpg?v=2k",
        bump: "textures/earth_topo.png?v=2k",
        bumpScale: 6,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#ffb703",
        atmoAlt: 0.18,
        rotateSpeed: 0.5,
        hasClouds: true,
        hasGeo: true,
        hasSpecular: false,
        viewAlt: 2.1
      },
      topo: {
        id: "earth",
        globe: "textures/earth_day.jpg?v=2k",
        bump: "textures/earth_topo.png?v=2k",
        bumpScale: 12,
        bg: "textures/night_sky.png?v=2k",
        atmoColor: "#4ea8de",
        atmoAlt: 0.2,
        rotateSpeed: 0.5,
        hasClouds: true,
        hasGeo: true,
        hasSpecular: true,
        viewAlt: 2.1
      }
    };

    this.init();
  }

  init() {
    if (typeof Globe === "undefined" || typeof THREE === "undefined") {
      setTimeout(() => this.init(), 250);
      return;
    }

    const tex = this.planetTextures.earth;

    this.globe = Globe()
      .globeImageUrl(tex.globe)
      .bumpImageUrl(tex.bump)
      .backgroundImageUrl(tex.bg)
      .showAtmosphere(true)
      .atmosphereColor(tex.atmoColor)
      .atmosphereAltitude(tex.atmoAlt)
      (this.container);

    this.syncRendererSize();

    const controls = this.globe.controls();
    if (controls) {
      controls.autoRotate = this.isAutoRotating;
      controls.autoRotateSpeed = this.rotationSpeed;
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.minDistance = 120;
      controls.maxDistance = 1200;
    }

    this.globe.pointOfView({ lat: 41.3775, lng: 64.5853, altitude: 2.1 }, 1400);

    this.enhanceMaterialsAndLighting();
    this.setupDynamicClouds();
    this.setupPointsLayer();
    this.setupArcsLayer();
    this.setupPolygonsLayer();
    this.initSolarSystemScene();

    window.addEventListener("resize", () => this.syncRendererSize());
    if (typeof ResizeObserver !== "undefined" && this.container) {
      this.resizeObserver = new ResizeObserver(() => this.syncRendererSize());
      this.resizeObserver.observe(this.container);
    }

    this.container.addEventListener("pointerdown", () => {
      if (window.sound) window.sound.playClick();
    });
  }

  syncRendererSize() {
    if (this.globe && this.container && this.container.clientWidth > 0 && this.container.clientHeight > 0) {
      this.globe.width(this.container.clientWidth);
      this.globe.height(this.container.clientHeight);
    }
  }

  enhanceMaterialsAndLighting() {
    try {
      const scene = this.globe.scene();
      const globeMat = this.globe.globeMaterial();

      if (globeMat) {
        globeMat.bumpScale = 12;

        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(this.planetTextures.earth.water, (specularTexture) => {
          this.earthWaterTexture = specularTexture;
          const activeTex = this.planetTextures[this.currentTheme] || this.planetTextures.earth;
          if (activeTex.hasSpecular) {
            globeMat.specularMap = specularTexture;
            globeMat.specular = new THREE.Color(0x334455);
            globeMat.shininess = 22;
            globeMat.needsUpdate = true;
          }
        });
      }

      const sunLight = new THREE.DirectionalLight(0xffffff, 1.55);
      sunLight.position.set(-2.2, 1.4, 2.5).normalize();
      scene.add(sunLight);

      const fillLight = new THREE.DirectionalLight(0x90b8ff, 0.55);
      fillLight.position.set(2.5, -1.0, -1.5).normalize();
      scene.add(fillLight);

      const ambientLight = new THREE.AmbientLight(0x9bb2d0, 1.05);
      scene.add(ambientLight);
    } catch (e) {
      console.warn("Yoritishda xatolik:", e);
    }
  }

  setupDynamicClouds() {
    try {
      const scene = this.globe.scene();
      const radius = (typeof this.globe.getGlobeRadius === "function" && this.globe.getGlobeRadius()) ? this.globe.getGlobeRadius() : 100;

      const cloudGeometry = new THREE.SphereGeometry(radius * 1.01, 75, 75);
      const textureLoader = new THREE.TextureLoader();

      textureLoader.load(this.planetTextures.earth.clouds, (cloudTexture) => {
        const cloudMaterial = new THREE.MeshStandardMaterial({
          map: cloudTexture,
          alphaMap: cloudTexture,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          roughness: 0.9
        });

        this.cloudsMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
        const currentPlanet = this.planetTextures[this.currentTheme] || this.planetTextures.earth;
        this.cloudsMesh.visible = this.showClouds && currentPlanet.hasClouds && !this.isSolarSystemMode;
        scene.add(this.cloudsMesh);

        const animateClouds = () => {
          const active = this.planetTextures[this.currentTheme] || this.planetTextures.earth;
          if (this.cloudsMesh && this.showClouds && active.hasClouds && !this.isSolarSystemMode) {
            this.cloudsMesh.rotation.y += 0.00035;
          }
          requestAnimationFrame(animateClouds);
        };
        animateClouds();
      });
    } catch (e) {
      console.warn("Bulutlarda xatolik:", e);
    }
  }

  // Halqa teksturasini radial (aylanasimon) koordinatalar bilan chizish
  createRadialRingTexture(innerRatio, ringType = "saturn") {
    const size = 512;
    const half = size / 2;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createRadialGradient(half, half, half * innerRatio, half, half, half);

    if (ringType === "uranus") {
      grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
      grad.addColorStop(0.25, "rgba(112, 214, 255, 0.18)");
      grad.addColorStop(0.45, "rgba(180, 238, 255, 0.35)");
      grad.addColorStop(0.55, "rgba(0, 0, 0, 0.04)");
      grad.addColorStop(0.75, "rgba(144, 224, 239, 0.28)");
      grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    } else {
      // Saturn halqalari + Kassini bo'shlig'i
      grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
      grad.addColorStop(0.08, "rgba(175, 152, 118, 0.38)");
      grad.addColorStop(0.22, "rgba(218, 194, 152, 0.85)");
      grad.addColorStop(0.46, "rgba(240, 220, 180, 0.95)");
      grad.addColorStop(0.56, "rgba(210, 185, 140, 0.88)");
      grad.addColorStop(0.61, "rgba(15, 15, 18, 0.08)"); // Kassini bo'shlig'i
      grad.addColorStop(0.66, "rgba(222, 198, 158, 0.88)");
      grad.addColorStop(0.84, "rgba(195, 170, 132, 0.72)");
      grad.addColorStop(0.95, "rgba(165, 142, 108, 0.25)");
      grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  // SATURN / URAN 3D HALQALARI
  setupPlanetRings(ringType = "saturn") {
    this.removePlanetRings();
    try {
      const scene = this.globe.scene();
      const radius = (typeof this.globe.getGlobeRadius === "function" && this.globe.getGlobeRadius()) ? this.globe.getGlobeRadius() : 100;

      const isUranus = ringType === "uranus";
      const innerRadius = radius * (isUranus ? 1.38 : 1.32);
      const outerRadius = radius * (isUranus ? 1.85 : 2.32);
      const ringGeo = new THREE.RingGeometry(innerRadius, outerRadius, 96);
      ringGeo.rotateX(Math.PI / 2);

      const ringTexture = this.createRadialRingTexture(innerRadius / outerRadius, ringType);
      const ringMat = new THREE.MeshBasicMaterial({
        map: ringTexture,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isUranus ? 0.65 : 0.92,
        depthWrite: false
      });

      this.planetRingMesh = new THREE.Mesh(ringGeo, ringMat);
      this.planetRingMesh.rotation.z = isUranus ? 1.48 : 0.42;
      this.planetRingMesh.rotation.x = isUranus ? 0.25 : 0.08;
      scene.add(this.planetRingMesh);
    } catch (e) {
      console.warn("Halqa yaratishda xatolik:", e);
    }
  }

  removePlanetRings() {
    if (this.planetRingMesh) {
      try {
        const scene = this.globe.scene();
        scene.remove(this.planetRingMesh);
        if (this.planetRingMesh.geometry) this.planetRingMesh.geometry.dispose();
        if (this.planetRingMesh.material) {
          if (this.planetRingMesh.material.map) this.planetRingMesh.material.map.dispose();
          this.planetRingMesh.material.dispose();
        }
        this.planetRingMesh = null;
      } catch (e) {}
    }
  }

  // BUTUN QUYOSH SISTEMASI (3D Orrery Solar System)
  initSolarSystemScene() {
    try {
      const scene = this.globe.scene();
      this.solarSystemGroup = new THREE.Group();
      this.solarSystemGroup.visible = false;
      scene.add(this.solarSystemGroup);

      const textureLoader = new THREE.TextureLoader();

      // 0. 3D Kosmik Yulduzlar Maydoni (Parallax yulduzlar)
      const starCount = 1800;
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const r = 800 + Math.random() * 900;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        starPositions[i * 3 + 2] = r * Math.cos(phi);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xdbeafe,
        size: 2.2,
        transparent: true,
        opacity: 0.85
      });
      const starsPoints = new THREE.Points(starGeo, starMat);
      this.solarSystemGroup.add(starsPoints);

      // 1. Markazda Quyosh (Sun) + tashqi korona nurlanishi
      const sunGeo = new THREE.SphereGeometry(22, 48, 48);
      const sunMat = new THREE.MeshBasicMaterial({
        map: textureLoader.load("textures/sun.jpg"),
        color: 0xffe4a0
      });
      const sunMesh = new THREE.Mesh(sunGeo, sunMat);
      sunMesh.userData = { id: "sun", name: "Quyosh (Yulduz)" };
      this.sunMesh = sunMesh;
      this.solarSystemGroup.add(sunMesh);

      const coronaGeo = new THREE.SphereGeometry(26.5, 32, 32);
      const coronaMat = new THREE.MeshBasicMaterial({
        color: 0xffa62b,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
      this.solarSystemGroup.add(coronaMesh);

      // Quyosh nuri — decay = 0 bo'lishi shart, aks holda Three.js r160 da uzoq sayyoralar qorayib qoladi!
      const sunPointLight = new THREE.PointLight(0xfff6e5, 2.8, 0, 0);
      this.solarSystemGroup.add(sunPointLight);

      const solarHemiLight = new THREE.HemisphereLight(0xa5b4fc, 0x1e293b, 0.85);
      this.solarSystemGroup.add(solarHemiLight);

      // 2. Sayyoralar parametrlari (Masofa, o'lcham, tezlik)
      const planetsConfig = [
        { id: "mercury", name: "Merkuriy", dist: 42, size: 3.4, speed: 0.036, tex: this.planetTextures.mercury.globe },
        { id: "venus", name: "Venera", dist: 62, size: 5.6, speed: 0.025, tex: this.planetTextures.venus.globe },
        { id: "earth", name: "Yer", dist: 88, size: 6.2, speed: 0.018, tex: this.planetTextures.earth.globe, hasMoon: true },
        { id: "mars", name: "Mars", dist: 118, size: 4.5, speed: 0.014, tex: this.planetTextures.mars.globe },
        { id: "jupiter", name: "Yupiter", dist: 165, size: 14.0, speed: 0.008, tex: this.planetTextures.jupiter.globe },
        { id: "saturn", name: "Saturn", dist: 220, size: 11.5, speed: 0.006, tex: this.planetTextures.saturn.globe, ringType: "saturn" },
        { id: "uranus", name: "Uran", dist: 272, size: 8.2, speed: 0.004, tex: this.planetTextures.uranus.globe, ringType: "uranus" },
        { id: "neptune", name: "Neptun", dist: 318, size: 8.0, speed: 0.003, tex: this.planetTextures.neptune.globe },
        { id: "pluto", name: "Pluton", dist: 364, size: 3.1, speed: 0.0022, tex: this.planetTextures.pluto.globe, orbitColor: 0xa78bfa }
      ];

      planetsConfig.forEach(cfg => {
        // A. 3D Orbita chizig'i
        const orbitCurve = new THREE.EllipseCurve(0, 0, cfg.dist, cfg.dist);
        const points2D = orbitCurve.getPoints(128);
        const points3D = points2D.map(p => new THREE.Vector3(p.x, 0, p.y));
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(points3D);
        const orbitMat = new THREE.LineBasicMaterial({
          color: cfg.orbitColor || 0x00f5d4,
          transparent: true,
          opacity: 0.26
        });
        const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
        this.solarSystemGroup.add(orbitLine);

        // B. Sayyora 3D sferasi
        const pGeo = new THREE.SphereGeometry(cfg.size, 36, 36);
        const pMat = new THREE.MeshStandardMaterial({
          map: textureLoader.load(cfg.tex),
          roughness: 0.65,
          metalness: 0.05
        });
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pMesh.userData = { id: cfg.id, name: cfg.name };

        // Halqa (Saturn va Uran uchun)
        if (cfg.ringType) {
          const isUranus = cfg.ringType === "uranus";
          const innerR = cfg.size * (isUranus ? 1.38 : 1.32);
          const outerR = cfg.size * (isUranus ? 1.85 : 2.3);
          const rGeo = new THREE.RingGeometry(innerR, outerR, 48);
          rGeo.rotateX(Math.PI / 2);
          const rMat = new THREE.MeshStandardMaterial({
            map: this.createRadialRingTexture(innerR / outerR, cfg.ringType),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: isUranus ? 0.65 : 0.92,
            roughness: 0.75,
            depthWrite: false
          });
          const rMesh = new THREE.Mesh(rGeo, rMat);
          rMesh.rotation.z = isUranus ? 1.48 : 0.42;
          pMesh.add(rMesh);
        }

        // Yer atrofidagi Oy
        let moonMesh = null;
        if (cfg.hasMoon) {
          const mGeo = new THREE.SphereGeometry(1.55, 20, 20);
          const mMat = new THREE.MeshStandardMaterial({
            map: textureLoader.load(this.planetTextures.moon.globe),
            roughness: 0.8
          });
          moonMesh = new THREE.Mesh(mGeo, mMat);
          moonMesh.userData = { id: "moon", name: "Oy" };
          pMesh.add(moonMesh);
        }

        this.solarSystemGroup.add(pMesh);

        this.orbitingPlanets.push({
          id: cfg.id,
          mesh: pMesh,
          dist: cfg.dist,
          speed: cfg.speed,
          angle: Math.random() * Math.PI * 2,
          moonMesh: moonMesh,
          moonAngle: 0
        });
      });

      // 3. Quyosh Sistemasi orbital harakat sikli (Avto-aylanish va Tezlik bilan boshqariladi)
      const animateSolarSystem = () => {
        if (this.isSolarSystemMode) {
          const speedScale = this.isAutoRotating ? (0.25 + Math.abs(this.rotationSpeed) * 0.65) : 0;
          sunMesh.rotation.y += 0.0025;

          this.orbitingPlanets.forEach(p => {
            p.angle += p.speed * speedScale;
            p.mesh.position.x = Math.cos(p.angle) * p.dist;
            p.mesh.position.z = Math.sin(p.angle) * p.dist;
            p.mesh.rotation.y += 0.018 * (this.isAutoRotating ? 1 : 0.15);

            if (p.moonMesh) {
              p.moonAngle += 0.045 * (this.isAutoRotating ? Math.max(0.4, speedScale) : 0);
              p.moonMesh.position.x = Math.cos(p.moonAngle) * 10;
              p.moonMesh.position.z = Math.sin(p.moonAngle) * 10;
            }
          });
        }
        requestAnimationFrame(animateSolarSystem);
      };
      animateSolarSystem();

      // Sayyoralar ustiga borganda hover va bosganda tanlash (drag va click ni ajratib)
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();
      let pointerDownPos = { x: 0, y: 0 };

      this.container.addEventListener("pointerdown", (e) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
      });

      const pickPlanetAtPointer = (clientX, clientY) => {
        const rect = this.container.getBoundingClientRect();
        mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        const camera = this.globe.camera();
        raycaster.setFromCamera(mouse, camera);

        const meshes = [sunMesh, ...this.orbitingPlanets.map(p => p.mesh)];
        const intersects = raycaster.intersectObjects(meshes, true);
        if (intersects.length > 0) {
          let hitMesh = intersects[0].object;
          while (hitMesh && !hitMesh.userData.id) {
            hitMesh = hitMesh.parent;
          }
          if (hitMesh && hitMesh.userData && hitMesh.userData.id) {
            return hitMesh.userData;
          }
        }
        return null;
      };

      this.container.addEventListener("pointermove", (event) => {
        if (!this.isSolarSystemMode) {
          if (this.options.onHoverPlanet) this.options.onHoverPlanet(null);
          return;
        }
        const hit = pickPlanetAtPointer(event.clientX, event.clientY);
        this.container.style.cursor = hit ? "pointer" : "grab";
        if (this.options.onHoverPlanet) {
          this.options.onHoverPlanet(hit, event.clientX, event.clientY);
        }
      });

      this.container.addEventListener("click", (event) => {
        if (!this.isSolarSystemMode) return;
        const moveDist = Math.hypot(event.clientX - pointerDownPos.x, event.clientY - pointerDownPos.y);
        if (moveDist > 6) return; // Sichqoncha bilan sudralganda tasodifan bosilmasin

        const hit = pickPlanetAtPointer(event.clientX, event.clientY);
        if (hit) {
          this.container.style.cursor = "default";
          if (this.options.onHoverPlanet) this.options.onHoverPlanet(null);
          if (window.sound) window.sound.playSelect();
          if (this.options.onSelectPlanet) {
            this.options.onSelectPlanet(hit.id);
          }
        }
      });
    } catch (e) {
      console.warn("Quyosh sistemasi sahnasida xatolik:", e);
    }
  }

  // 3D QUYOSH SISTEMASI REJIMINI YOQISH
  showSolarSystemView() {
    this.isSolarSystemMode = true;
    if (this.solarSystemGroup) {
      this.solarSystemGroup.visible = true;
    }

    // Yakka globusni vaqtinchalik yashirish
    try {
      const scene = this.globe.scene();
      scene.children.forEach(c => {
        if (c !== this.solarSystemGroup && c !== this.cloudsMesh && c !== this.planetRingMesh) {
          if (c.type === "Group" || c.type === "Mesh" || (c.isMesh && c !== this.solarSystemGroup)) {
            c.userData._wasVisible = c.visible;
            c.visible = false;
          }
        }
      });
    } catch (e) {}

    if (this.cloudsMesh) this.cloudsMesh.visible = false;
    if (this.planetRingMesh) this.planetRingMesh.visible = false;
    this.globe.arcsData([]);
    this.globe.pointsData([]);
    this.globe.ringsData([]);
    this.globe.polygonsData([]);

    const controls = this.globe.controls();
    if (controls) {
      controls.autoRotate = false; // Kamera aylanib sayyora tanlashga xalaqit bermasin
    }

    // Butun 9 orbitali tizimni (Pluton bilan birga) chiroyli burchakdan to'liq ko'rsatish
    this.globe.pointOfView({ lat: 30, lng: 15, altitude: 6.1 }, 1100);
  }

  // ALOHIDA SAYYORA 3D KO'RINISHIGA QAYTISH
  hideSolarSystemView() {
    this.isSolarSystemMode = false;
    this.container.style.cursor = "grab";
    if (this.options.onHoverPlanet) this.options.onHoverPlanet(null);

    if (this.solarSystemGroup) {
      this.solarSystemGroup.visible = false;
    }

    try {
      const scene = this.globe.scene();
      scene.children.forEach(c => {
        if (c !== this.solarSystemGroup) {
          if (c.userData._wasVisible !== undefined) {
            c.visible = c.userData._wasVisible;
            delete c.userData._wasVisible;
          } else if (c.type === "Group" || c.type === "Mesh") {
            c.visible = true;
          }
        }
      });
    } catch (e) {}

    const controls = this.globe.controls();
    if (controls) {
      controls.autoRotate = this.isAutoRotating;
    }

    const tex = this.planetTextures[this.currentTheme] || this.planetTextures.earth;
    if (this.cloudsMesh) this.cloudsMesh.visible = this.showClouds && tex.hasClouds;
    if (tex.ringType) this.setupPlanetRings(tex.ringType);

    this.setupPointsLayer();
    this.setupArcsLayer();
    this.renderPolygons();

    this.globe.pointOfView({ altitude: tex.viewAlt || 2.1 }, 1100);
  }

  getIsoCode(feat) {
    const iso = feat?.properties?.ISO_A3;
    return (iso && iso !== "-99") ? iso : feat?.properties?.ADM0_A3;
  }

  // Three.js sahnasidagi Yer qatlamlarini (tayoqchalar, halqalar, yoylar, chegaralar) majburan ko'rsatish/yashirish
  setEarthGeoLayersVisibility(visible) {
    try {
      const scene = this.globe.scene();
      const geoTypes = new Set(["point", "ring", "arc", "polygon", "polygons"]);
      scene.traverse((obj) => {
        if (obj && geoTypes.has(obj.__globeObjType)) {
          obj.visible = visible;
        }
      });
    } catch (e) {}
  }

  setupPointsLayer() {
    if (this.isSolarSystemMode) return;
    const isEarth = (this.planetTextures[this.currentTheme] || {}).hasGeo;
    const countries = isEarth ? (window.COUNTRIES_DATA || []) : [];

    this.globe
      .pointsTransitionDuration(isEarth ? 600 : 0)
      .pointsData(countries)
      .pointLat("lat")
      .pointLng("lng")
      .pointColor(d => d.color || "#00f5d4")
      .pointAltitude(0.045)
      .pointRadius(0.55)
      .pointResolution(24)
      .pointLabel(d => {
        const loc = window.I18N ? window.I18N.getCountryData(d) : null;
        const s = window.I18N ? window.I18N.getStrings() : {};
        const name = loc ? loc.displayName : d.name;
        const capital = loc ? loc.displayCapital : d.capital;
        return `
        <div class="globe-tooltip">
          <img src="${d.flagUrl}" class="tooltip-flag-img" alt="${name}" onerror="this.style.display='none'">
          <div class="tooltip-body">
            <strong class="tooltip-title">${name}</strong>
            <span class="tooltip-sub">${s.cCapital || "🏛️ Poytaxt"}: ${capital}</span>
            <span class="tooltip-sub">${s.cPop || "👥 Aholi"}: ${(d.population / 1e6).toFixed(1)} M</span>
            <span class="tooltip-action">${s.tooltipClick || "Batafsil ma'lumot va Jonli Ob-havo ➔"}</span>
          </div>
        </div>
      `;
      })
      .onPointClick((point) => {
        if (window.sound) window.sound.playSelect();
        if (this.options.onSelectCountry) {
          this.options.onSelectCountry(point);
        }
        this.focusOnCountry(point);
      });

    this.globe
      .ringsData(countries)
      .ringLat("lat")
      .ringLng("lng")
      .ringColor(() => (t) => `rgba(0, 245, 212, ${Math.pow(1 - t, 2) * 0.85})`)
      .ringMaxRadius(2.8)
      .ringPropagationSpeed(1.4)
      .ringRepeatPeriod(2000);

    this.setEarthGeoLayersVisibility(!!isEarth);
  }

  setupArcsLayer() {
    if (this.isSolarSystemMode) return;
    const isEarth = (this.planetTextures[this.currentTheme] || {}).hasGeo;
    if (!this.showArcs || !isEarth) {
      this.globe.arcsData([]);
      return;
    }

    const countries = window.COUNTRIES_DATA || [];
    const countryMap = new Map(countries.map(c => [c.id, c]));
    const routes = window.SAMPLE_FLIGHT_ROUTES || [];

    const arcs = routes.map(r => {
      const from = countryMap.get(r.from);
      const to = countryMap.get(r.to);
      if (!from || !to) return null;
      return {
        startLat: from.lat,
        startLng: from.lng,
        endLat: to.lat,
        endLng: to.lng,
        color: ["#00f5d4", "#ff007f"],
        name: r.name
      };
    }).filter(Boolean);

    this.globe
      .arcsData(arcs)
      .arcColor("color")
      .arcAltitude(0.24)
      .arcStroke(0.8)
      .arcDashLength(0.45)
      .arcDashGap(0.25)
      .arcDashAnimateTime(2000)
      .arcLabel(d => `<div class="globe-tooltip">✈️ <strong>${d.name}</strong></div>`);
  }

  setupPolygonsLayer() {
    fetch("https://raw.githubusercontent.com/vasturiano/globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson")
      .then(res => res.json())
      .then(geoJson => {
        this.geoJsonFeatures = geoJson.features;
        this.renderPolygons();
      })
      .catch(err => {
        console.log("GeoJSON yuklanmadi:", err);
      });
  }

  renderPolygons() {
    if (this.isSolarSystemMode) return;
    const isEarth = (this.planetTextures[this.currentTheme] || {}).hasGeo;
    if (!isEarth || !this.geoJsonFeatures.length) {
      this.globe.polygonsData([]);
      return;
    }

    const countriesMap = new Map((window.COUNTRIES_DATA || []).map(c => [c.id, c]));

    this.globe
      .polygonsData(this.geoJsonFeatures)
      .polygonAltitude(0.007)
      .polygonCapColor(feat => {
        const code = this.getIsoCode(feat);
        if (this.selectedCountry && this.selectedCountry.id === code) {
          return "rgba(0, 245, 212, 0.4)";
        }
        return "rgba(10, 25, 47, 0.05)";
      })
      .polygonSideColor(() => "rgba(0, 245, 212, 0.15)")
      .polygonStrokeColor(feat => {
        const code = this.getIsoCode(feat);
        if (this.selectedCountry && this.selectedCountry.id === code) {
          return "#00f5d4";
        }
        return "rgba(100, 200, 255, 0.28)";
      })
      .polygonLabel(feat => {
        const name = feat.properties.NAME || feat.properties.ADMIN;
        return `<div class="globe-tooltip">🌐 <strong>${name}</strong></div>`;
      })
      .onPolygonHover(hoverD => {
        this.globe.polygonAltitude(d => d === hoverD ? 0.04 : 0.007);
        this.globe.polygonCapColor(d => {
          const code = this.getIsoCode(d);
          if (this.selectedCountry && this.selectedCountry.id === code) {
            return "rgba(0, 245, 212, 0.45)";
          }
          return d === hoverD ? "rgba(0, 180, 216, 0.25)" : "rgba(10, 25, 47, 0.05)";
        });
        this.globe.polygonStrokeColor(d => {
          const code = this.getIsoCode(d);
          if (this.selectedCountry && this.selectedCountry.id === code) return "#00f5d4";
          return d === hoverD ? "#00f5d4" : "rgba(100, 200, 255, 0.28)";
        });
      })
      .onPolygonClick(feat => {
        const code = this.getIsoCode(feat);
        const country = countriesMap.get(code);
        if (country) {
          if (window.sound) window.sound.playSelect();
          if (this.options.onSelectCountry) {
            this.options.onSelectCountry(country);
          }
          this.focusOnCountry(country);
        }
      });
  }

  focusOnCountry(country, altitude = 1.35) {
    if (!this.globe || !country || !Number.isFinite(country.lat)) return;
    this.selectedCountry = country;

    if (window.sound) window.sound.playFly();

    this.globe.pointOfView({
      lat: country.lat,
      lng: country.lng,
      altitude: altitude
    }, 1500);

    if (this.globe.polygonsData().length > 0) {
      this.globe.polygonCapColor(feat => {
        const code = this.getIsoCode(feat);
        return (code === country.id) ? "rgba(0, 245, 212, 0.45)" : "rgba(10, 25, 47, 0.05)";
      });
      this.globe.polygonStrokeColor(feat => {
        const code = this.getIsoCode(feat);
        return (code === country.id) ? "#00f5d4" : "rgba(100, 200, 255, 0.28)";
      });
    }
  }

  setTheme(themeName) {
    if (this.isSolarSystemMode) {
      this.hideSolarSystemView();
    }

    if (!this.planetTextures[themeName] || !this.globe) return;
    this.currentTheme = themeName;
    const tex = this.planetTextures[themeName];

    this.currentPlanetId = tex.id || themeName;

    this.globe.globeImageUrl(tex.globe);
    this.globe.bumpImageUrl(tex.bump || "");
    this.globe.atmosphereColor(tex.atmoColor);
    this.globe.atmosphereAltitude(tex.atmoAlt);

    // Sayyora materialini tozalash (okean yaltirashi va Yer tog'lari boshqa sayyoraga o'tib qolmasligi uchun)
    const globeMat = this.globe.globeMaterial();
    if (globeMat) {
      if (!tex.bump) {
        globeMat.bumpMap = null;
        globeMat.bumpScale = 0;
      } else {
        globeMat.bumpScale = tex.bumpScale ?? 6;
      }

      if (tex.hasSpecular && this.earthWaterTexture) {
        globeMat.specularMap = this.earthWaterTexture;
        globeMat.specular = new THREE.Color(0x334455);
        globeMat.shininess = 22;
      } else {
        globeMat.specularMap = null;
        globeMat.specular = new THREE.Color(0x111111);
        globeMat.shininess = 2;
      }

      if (tex.isEmissive) {
        if (!this.sunEmissiveTexture) {
          this.sunEmissiveTexture = new THREE.TextureLoader().load("textures/sun.jpg?v=2k");
        }
        globeMat.emissiveMap = this.sunEmissiveTexture;
        globeMat.emissive = new THREE.Color(0xffaa33);
        globeMat.emissiveIntensity = 0.9;
      } else {
        globeMat.emissiveMap = null;
        globeMat.emissive = new THREE.Color(0x000000);
        globeMat.emissiveIntensity = 0;
      }

      globeMat.needsUpdate = true;
    }

    if (tex.rotateSpeed) {
      this.rotationSpeed = tex.rotateSpeed;
      if (this.globe.controls()) {
        this.globe.controls().autoRotateSpeed = this.rotationSpeed;
      }
    }

    if (tex.ringType) {
      this.setupPlanetRings(tex.ringType);
    } else {
      this.removePlanetRings();
    }

    if (this.cloudsMesh) {
      this.cloudsMesh.visible = this.showClouds && tex.hasClouds;
    }

    this.setupPointsLayer();
    this.setupArcsLayer();
    this.renderPolygons();
    this.setEarthGeoLayersVisibility(!!tex.hasGeo);

    this.globe.pointOfView({ altitude: tex.viewAlt || 2.1 }, 1000);
  }

  toggleClouds(show) {
    this.showClouds = show;
    const tex = this.planetTextures[this.currentTheme] || {};
    if (this.cloudsMesh) {
      this.cloudsMesh.visible = show && tex.hasClouds && !this.isSolarSystemMode;
    }
  }

  setAutoRotate(state) {
    this.isAutoRotating = state;
    if (this.globe && this.globe.controls() && !this.isSolarSystemMode) {
      this.globe.controls().autoRotate = state;
    }
  }

  setRotateSpeed(speed) {
    this.rotationSpeed = parseFloat(speed);
    if (this.globe && this.globe.controls()) {
      this.globe.controls().autoRotateSpeed = this.rotationSpeed;
    }
  }

  toggleArcs(show) {
    this.showArcs = show;
    this.setupArcsLayer();
  }

  drawDistanceArc(countryA, countryB) {
    if (!this.globe || !countryA || !countryB) return;

    const arc = [{
      startLat: countryA.lat,
      startLng: countryA.lng,
      endLat: countryB.lat,
      endLng: countryB.lng,
      color: ["#ffd166", "#00f5d4"],
      name: `${countryA.name} ⟷ ${countryB.name}`
    }];

    this.globe
      .arcsData(arc)
      .arcColor("color")
      .arcAltitude(0.35)
      .arcStroke(1.4)
      .arcDashLength(0.6)
      .arcDashGap(0.1)
      .arcDashAnimateTime(1600);

    const midLat = (countryA.lat + countryB.lat) / 2;
    const midLng = (countryA.lng + countryB.lng) / 2;
    this.globe.pointOfView({ lat: midLat, lng: midLng, altitude: 2.2 }, 1400);
  }

  resetArcs() {
    this.setupArcsLayer();
  }

  static calculateDistance(c1, c2) {
    const R = 6371;
    const dLat = (c2.lat - c1.lat) * Math.PI / 180;
    const dLng = (c2.lng - c1.lng) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(c1.lat * Math.PI / 180) * Math.cos(c2.lat * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }
}

window.GlobeManager = GlobeManager;
