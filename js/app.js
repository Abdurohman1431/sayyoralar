/**
 * SAYYORALAR 3D — Asosiy Ilova Boshqaruvi (App Controller)
 * - 3 til (O'zbek, Русский, English)
 * - Tun / Kun rejimi (Dark / Light Glassmorphism)
 * - Sayyoralar (Vazn + Yosh kalkulyatori, Fizik ko'rsatkichlar, Missiyalar, Jonli yangiliklar)
 * - Davlatlar (Jonli ob-havo, Bosim, Quyosh chiqishi/botishi, Toshkentdan masofa, Zichlik)
 * - 3D Quyosh Sistemasi va Kinematik Tomosha
 */
document.addEventListener("DOMContentLoaded", () => {
  const sidePanel = document.getElementById("side-panel");
  const countryDrawer = document.getElementById("country-drawer");
  const planetDrawer = document.getElementById("planet-drawer");
  const quizPanel = document.getElementById("quiz-panel");
  const distanceModal = document.getElementById("distance-modal");
  const newsModal = document.getElementById("news-modal");
  const cinemaExitPill = document.getElementById("cinema-exit-pill");
  const solarTooltip = document.getElementById("solar-hover-tooltip");

  const dockCloudsBtn = document.getElementById("dock-toggle-clouds");
  const dockArcsBtn = document.getElementById("dock-toggle-arcs");
  const dockEarthThemes = document.getElementById("dock-earth-themes");
  const dockDivider1 = document.getElementById("dock-divider-1");
  const dockDivider2 = document.getElementById("dock-divider-2");

  const modeButtons = document.querySelectorAll(".mode-btn");
  const planetTabButtons = document.querySelectorAll(".planet-tab-btn");
  const themeButtons = document.querySelectorAll(".theme-btn");
  const langButtons = document.querySelectorAll(".lang-btn");

  let currentMode = "explorer";
  let activeContinent = "all";
  let activeFilter = "name";
  let searchQuery = "";
  let quizScore = 0;
  let quizTimeout = null;
  let liveClockInterval = null;
  let planetClockInterval = null;
  let newsClockInterval = null;
  let latestISS = null;
  let currentActivePlanet = null;
  let currentActiveCountry = null;

  // 0. TUN / KUN REJIMI (Dark / Light) VA TILNI YUKLASH
  const themeToggleBtn = document.getElementById("btn-theme-toggle");
  function applySavedUiTheme() {
    let savedTheme = "dark";
    try { savedTheme = localStorage.getItem("sayyoralar_ui_theme") || "dark"; } catch (e) {}
    const isLight = savedTheme === "light";
    document.body.classList.toggle("light-theme", isLight);
    if (themeToggleBtn) themeToggleBtn.textContent = isLight ? "☀️" : "🌙";
  }
  applySavedUiTheme();

  themeToggleBtn?.addEventListener("click", () => {
    const isLight = !document.body.classList.contains("light-theme");
    document.body.classList.toggle("light-theme", isLight);
    themeToggleBtn.textContent = isLight ? "☀️" : "🌙";
    try { localStorage.setItem("sayyoralar_ui_theme", isLight ? "light" : "dark"); } catch (e) {}
    if (window.sound) window.sound.playClick();
  });

  // TILNI QO'LLASH (UZ / RU / EN)
  function renderContinentTabs() {
    const continentTabsContainer = document.getElementById("continent-tabs");
    const s = window.I18N.getStrings();
    if (!continentTabsContainer || !window.CONTINENTS) return;

    continentTabsContainer.innerHTML = window.CONTINENTS.map(c => `
      <button class="continent-pill ${c.id === activeContinent ? 'active' : ''}" data-continent="${c.id}">
        ${c.icon} ${s.continents[c.id] || c.name}
      </button>
    `).join("");
  }

  function applyTranslations() {
    const s = window.I18N.getStrings();
    const lang = window.I18N.getLang();
    document.documentElement.lang = lang;

    langButtons.forEach(b => b.classList.toggle("active", b.dataset.lang === lang));

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };
    const setTitle = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.title = val;
    };

    setText("logo-tag-text", s.logoTag);
    setText("mode-lbl-explorer", s.modeExplorer);
    setText("mode-lbl-filter", s.modeFilter);
    setText("mode-lbl-quiz", s.modeQuiz);
    setText("mode-lbl-solar", s.modeSolar);

    setText("cinema-badge-text", s.cinemaBadge);
    setText("btn-exit-cinema", s.cinemaExit);

    setTitle("btn-theme-toggle", s.btnThemeTitle);
    setTitle("btn-live-news", s.btnNewsTitle);
    setTitle("btn-cinema-view", s.btnCinemaTitle);
    setTitle("random-country-btn", s.btnRandomTitle);
    setTitle("dock-distance-tool", s.btnDistanceTitle);

    planetTabButtons.forEach(btn => {
      const pid = btn.dataset.planet;
      const span = btn.querySelector(".p-tab-name");
      if (span && s.planets[pid]) span.textContent = s.planets[pid];
    });

    // Bottom Dock
    setText("dock-toggle-clouds", s.dockClouds);
    setText("dock-auto-rotate", s.dockSpin);
    setText("dock-lbl-speed", s.dockSpeed);
    setText("dock-btn-real", s.dockRealEarth);
    setText("dock-btn-night", s.dockNightLights);
    setText("dock-btn-topo", s.dockRelief);
    setText("dock-toggle-arcs", s.dockFlights);

    // Katalog
    setText("catalog-title-text", s.catalogTitle);
    const searchInput = document.getElementById("country-search-input");
    if (searchInput) searchInput.placeholder = s.searchPlaceholder;
    setText("sort-btn-name", s.sortName);
    setText("sort-btn-pop", s.sortPop);
    setText("sort-btn-area", s.sortArea);
    renderContinentTabs();
    renderCountryList();

    // Sayyora paneli sarlavhalari
    setText("p-lbl-live-title", s.pLiveTitle);
    setText("p-lbl-solar-wind", s.pSolarWind);
    setText("p-lbl-weather-title", s.pWeatherTitle);
    setText("p-lbl-avg-temp", s.pAvgTemp);
    setText("p-lbl-wind", s.pWind);
    setText("p-lbl-temp-range", s.pTempRange);
    setText("p-lbl-atmo", s.pAtmoLabel);
    setText("p-lbl-time-title", s.pTimeTitle);
    setText("p-lbl-day-len", s.pDayLen);
    setText("p-lbl-year-len", s.pYearLen);
    setText("p-lbl-calc-title", s.pCalcTitle);
    setText("p-lbl-your-weight", s.pYourWeight);
    setText("p-lbl-your-age", s.pYourAge);
    setText("p-lbl-weight-res", s.pWeightRes);
    setText("p-lbl-age-res", s.pAgeRes);
    setText("p-lbl-dist-sun", s.pDistSun);
    setText("p-lbl-dist-earth", s.pDistEarth);
    setText("p-lbl-diameter", s.pDiameter);
    setText("p-lbl-orbital-speed", s.pOrbitalSpeed);
    setText("p-lbl-escape-vel", s.pEscapeVel);
    setText("p-lbl-axial-tilt", s.pAxialTilt);
    setText("p-lbl-moons", s.pMoons);
    setText("p-lbl-gravity", s.pGravity);
    setText("p-lbl-structure-title", s.pStructureTitle);
    setText("p-lbl-missions-title", s.pMissionsTitle);
    setText("p-lbl-discovery-title", s.pDiscoveryTitle);
    setText("p-lbl-fact-title", s.pFactTitle);
    setText("p-lbl-news-title", s.pNewsTitle);

    // Davlat paneli sarlavhalari
    setText("c-lbl-wind", s.cWind);
    setText("c-lbl-humidity", s.cHumidity);
    setText("c-lbl-pressure", s.cPressure);
    setText("c-lbl-sunrise", s.cSunrise);
    setText("c-lbl-sunset", s.cSunset);
    setText("c-lbl-capital", s.cCapital);
    setText("c-lbl-pop", s.cPop);
    setText("c-lbl-area", s.cArea);
    setText("c-lbl-density", s.cDensity);
    setText("c-lbl-currency", s.cCurrency);
    setText("c-lbl-language", s.cLanguage);
    setText("c-lbl-timezone", s.cTimezone);
    setText("c-lbl-code-domain", s.cCodeDomain);
    setText("c-lbl-dist-tashkent", s.cDistTashkent);
    setText("c-lbl-famous-title", s.cFamousTitle);
    setText("c-lbl-fact-title", s.cFactTitle);
    setText("c-lbl-neighbors-title", s.cNeighborsTitle);
    setText("c-lbl-fly-btn", s.cFlyBtn);

    // Modallar
    setText("quiz-title-text", s.quizTitle);
    setText("quiz-score-badge", `${s.quizScore}: ${quizScore}`);
    setText("dist-title-text", s.distTitle);
    setText("dist-lbl-prefix", s.distLabel);
    setText("news-modal-title-text", s.newsModalTitle);
    setText("news-lbl-tashkent", s.newsTashkent);
    setText("news-lbl-solar-wind", s.newsSolarWind);
    setText("news-lbl-iss", s.newsIssLabel);
    setText("btn-fly-iss", s.newsFlyIss);
    setText("news-feed-heading", s.newsFeedTitle);

    // Ochiq bo'lgan panellarni joriy tilda darhol yangilash
    if (planetDrawer.classList.contains("open") && currentActivePlanet) {
      openPlanetDrawer(currentActivePlanet);
    }
    if (countryDrawer.classList.contains("open") && currentActiveCountry) {
      openCountryDrawer(currentActiveCountry);
    }
    if (quizPanel.classList.contains("open")) {
      generateQuizQuestion();
    }
    if (distanceModal.classList.contains("open")) {
      populateDistanceSelects(true);
    }
    if (newsModal?.classList.contains("open")) {
      openLiveNewsModal();
    }
    if (globeManager && globeManager.globe && !globeManager.isSolarSystemMode) {
      globeManager.setupPointsLayer();
    }
  }

  langButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      window.I18N.setLang(btn.dataset.lang);
      applyTranslations();
      if (window.sound) window.sound.playClick();
    });
  });

  function setEarthDockControlsVisible(visible) {
    const flexVal = visible ? "flex" : "none";
    const blockVal = visible ? "block" : "none";
    if (dockCloudsBtn) dockCloudsBtn.style.display = flexVal;
    if (dockArcsBtn) dockArcsBtn.style.display = flexVal;
    if (dockEarthThemes) dockEarthThemes.style.display = flexVal;
    if (dockDivider1) dockDivider1.style.display = blockVal;
    if (dockDivider2) dockDivider2.style.display = blockVal;
  }

  // 1. 3D Globus va Kosmik Dvigatelni ishga tushirish
  const globeManager = new GlobeManager("globe-canvas-container", {
    onSelectCountry: (country) => {
      openCountryDrawer(country);
    },
    onSelectPlanet: (planetId) => {
      planetTabButtons.forEach(b => b.classList.toggle("active", b.dataset.planet === planetId));
      selectPlanet(planetId);
    },
    onHoverPlanet: (hit, clientX, clientY) => {
      if (!solarTooltip) return;
      const s = window.I18N.getStrings();
      if (hit && clientX !== undefined && clientY !== undefined) {
        const pLabel = s.planets[hit.id] || hit.name;
        solarTooltip.innerHTML = `🪐 <strong>${pLabel}</strong> <span style="color:var(--accent-cyan)">— ${s.solarHoverHint}</span>`;
        solarTooltip.style.left = `${clientX}px`;
        solarTooltip.style.top = `${clientY}px`;
        solarTooltip.style.display = "block";
      } else {
        solarTooltip.style.display = "none";
      }
    }
  });

  // 2. SAYYORALAR KARUSELI
  planetTabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      planetTabButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectPlanet(btn.dataset.planet);
      if (window.sound) window.sound.playSelect();
    });
  });

  function selectPlanet(planetId) {
    const planets = window.PLANETS_DATA || [];
    const planet = planets.find(p => p.id === planetId);

    if (globeManager.isSolarSystemMode) {
      globeManager.hideSolarSystemView();
      currentMode = "explorer";
      modeButtons.forEach(b => b.classList.toggle("active", b.dataset.mode === "explorer"));
    }

    if (planetId === "earth") {
      const activeThemeBtn = document.querySelector(".theme-btn.active");
      const targetEarthTheme = activeThemeBtn ? activeThemeBtn.dataset.theme : "satellite";
      globeManager.setTheme(targetEarthTheme);

      planetDrawer.classList.remove("open");
      setEarthDockControlsVisible(true);
    } else {
      globeManager.setTheme(planetId);

      countryDrawer.classList.remove("open");
      sidePanel.classList.remove("open");
      quizPanel.classList.remove("open");
      distanceModal.classList.remove("open");
      newsModal?.classList.remove("open");
      setEarthDockControlsVisible(false);

      if (planet) {
        openPlanetDrawer(planet);
      }
    }
  }

  // 3. SAYYORA HAQIDA MA'LUMOT DRAWERI
  async function openPlanetDrawer(rawPlanet) {
    if (!planetDrawer || !rawPlanet) return;
    currentActivePlanet = rawPlanet;
    const planet = window.I18N.getPlanetData(rawPlanet);
    const s = window.I18N.getStrings();

    const content = planetDrawer.querySelector(".drawer-content");
    const minBtn = document.getElementById("planet-drawer-min-btn");
    if (content) content.style.display = "flex";
    if (minBtn) {
      minBtn.textContent = s.pView3D;
    }

    const telemetry = window.liveWeather.getPlanetLiveTelemetry(planet.id);

    document.getElementById("p-drawer-name").textContent = `${planet.icon} ${planet.name}`;
    document.getElementById("p-drawer-type").textContent = planet.type;
    document.getElementById("p-drawer-avg-temp").textContent = planet.weather.avgTemp;
    document.getElementById("p-drawer-wind").textContent = planet.weather.windSpeed;
    document.getElementById("p-drawer-temp-range").textContent = `${planet.weather.minTemp} ... ${planet.weather.maxTemp}`;
    document.getElementById("p-drawer-climate").textContent = planet.weather.climate;
    document.getElementById("p-drawer-atmo").textContent = planet.weather.atmosphere;

    document.getElementById("p-drawer-day").textContent = planet.dayLengthText;
    document.getElementById("p-drawer-year").textContent = planet.yearLengthText;
    document.getElementById("p-drawer-day-compare").textContent = `${planet.dayComparison} • ${planet.yearComparison}`;

    document.getElementById("p-drawer-dist-sun").textContent = telemetry.distSun || planet.distanceFromSunKm;
    document.getElementById("p-drawer-dist-earth").textContent = telemetry.distEarth || planet.distanceFromEarthKm;
    document.getElementById("p-drawer-diameter").textContent = planet.diameterKm || "—";
    document.getElementById("p-drawer-orbital-speed").textContent = planet.orbitalSpeedKms || "—";
    document.getElementById("p-drawer-escape-vel").textContent = planet.escapeVelocityKms || "—";
    document.getElementById("p-drawer-axial-tilt").textContent = planet.axialTilt || "—";
    document.getElementById("p-drawer-extra-label").textContent = telemetry.extraLabel;
    document.getElementById("p-drawer-extra-val").textContent = telemetry.extraVal;
    document.getElementById("p-drawer-moons").textContent = planet.moonsList || `${planet.moons}`;
    document.getElementById("p-drawer-gravity").textContent = `${planet.gravity} G (${Math.round(planet.gravity * 100)}%)`;

    document.getElementById("p-drawer-structure").textContent = planet.structure || "—";
    document.getElementById("p-drawer-missions").textContent = planet.missions || "—";
    document.getElementById("p-drawer-discovery").textContent = planet.discovery || "—";
    document.getElementById("p-drawer-fact").textContent = planet.funFact;

    if (planetClockInterval) clearInterval(planetClockInterval);
    const pClockEl = document.getElementById("p-drawer-live-clock");
    const updatePClock = () => {
      const t = LiveWeatherService.getCountryCurrentTime("UTC+5");
      if (pClockEl) pClockEl.textContent = `${t.timeString} (${s.tashkentTag})`;
    };
    updatePClock();
    planetClockInterval = setInterval(updatePClock, 1000);

    updatePlanetCalculators();
    planetDrawer.classList.add("open");

    const solarWindEl = document.getElementById("p-drawer-solar-wind");
    if (solarWindEl) {
      solarWindEl.textContent = s.cLoading;
      window.liveWeather.getSolarWindLive().then(sw => {
        if (currentActivePlanet && currentActivePlanet.id === planet.id) {
          solarWindEl.textContent = `${sw.speed} ${s.kmSec}`;
        }
      });
    }

    const pNewsEl = document.getElementById("p-drawer-news");
    if (pNewsEl) {
      pNewsEl.innerHTML = `<span class="muted-small">${s.newsLoading}</span>`;
      window.liveWeather.getSpaceNews(planet.nameEn, 2).then(articles => {
        if (!currentActivePlanet || currentActivePlanet.id !== planet.id) return;
        if (!articles.length) {
          pNewsEl.innerHTML = `<span class="muted-small">${s.newsEmpty}</span>`;
          return;
        }
        pNewsEl.innerHTML = articles.map(a => `
          <a href="${a.url}" target="_blank" rel="noopener noreferrer" class="news-card-item">
            <div class="news-item-meta"><span>${a.source}</span><span>${a.timeAgo}</span></div>
            <div class="news-item-title">${a.title}</div>
          </a>
        `).join("");
      });
    }
  }

  document.getElementById("planet-drawer-close-btn")?.addEventListener("click", () => {
    planetDrawer.classList.remove("open");
    if (planetClockInterval) clearInterval(planetClockInterval);
    if (window.sound) window.sound.playClick();
  });

  const minBtn = document.getElementById("planet-drawer-min-btn");
  if (minBtn) {
    minBtn.addEventListener("click", () => {
      const s = window.I18N.getStrings();
      const content = planetDrawer.querySelector(".drawer-content");
      if (content.style.display === "none") {
        content.style.display = "flex";
        minBtn.textContent = s.pView3D;
      } else {
        content.style.display = "none";
        minBtn.textContent = s.pViewInfo;
      }
      if (window.sound) window.sound.playClick();
    });
  }

  const weightInput = document.getElementById("weight-calc-input");
  const ageInput = document.getElementById("age-calc-input");
  weightInput?.addEventListener("input", updatePlanetCalculators);
  ageInput?.addEventListener("input", updatePlanetCalculators);

  function updatePlanetCalculators() {
    if (!currentActivePlanet) return;
    const s = window.I18N.getStrings();
    const userWeight = parseFloat(weightInput?.value) || 70;
    const userAge = parseFloat(ageInput?.value) || 20;

    const targetWeight = (userWeight * currentActivePlanet.gravity).toFixed(1);
    const weightResultEl = document.getElementById("weight-calc-val");
    if (weightResultEl) weightResultEl.textContent = `${targetWeight} kg`;

    const yearDays = currentActivePlanet.yearDays || 365.25;
    const planetAgeRaw = (userAge * 365.25) / yearDays;
    const ageFormatted = planetAgeRaw >= 10 ? planetAgeRaw.toFixed(1) : (planetAgeRaw >= 0.01 ? planetAgeRaw.toFixed(2) : planetAgeRaw.toExponential(1));
    const ageResultEl = document.getElementById("age-calc-val");
    if (ageResultEl) ageResultEl.textContent = `${ageFormatted} ${s.pAgeUnit}`;
  }

  // 4. REJIMLARNI ALMASHTIRISH
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchMode(btn.dataset.mode);
      if (window.sound) window.sound.playClick();
    });
  });

  function switchMode(mode) {
    currentMode = mode;
    modeButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.mode === mode));

    if (mode === "solar") {
      sidePanel.classList.remove("open");
      countryDrawer.classList.remove("open");
      planetDrawer.classList.remove("open");
      quizPanel.classList.remove("open");
      distanceModal.classList.remove("open");
      newsModal?.classList.remove("open");
      setEarthDockControlsVisible(false);
      globeManager.showSolarSystemView();
      return;
    }

    newsModal?.classList.remove("open");

    if (globeManager.isSolarSystemMode) {
      globeManager.hideSolarSystemView();
    }

    if (globeManager.currentPlanetId !== "earth") {
      planetTabButtons.forEach(b => b.classList.toggle("active", b.dataset.planet === "earth"));
      selectPlanet("earth");
    } else {
      setEarthDockControlsVisible(true);
    }

    if (mode === "explorer") {
      sidePanel.classList.remove("open");
      quizPanel.classList.remove("open");
      distanceModal.classList.remove("open");
    } else if (mode === "filter") {
      sidePanel.classList.add("open");
      quizPanel.classList.remove("open");
      distanceModal.classList.remove("open");
      renderCountryList();
    } else if (mode === "quiz") {
      sidePanel.classList.remove("open");
      countryDrawer.classList.remove("open");
      distanceModal.classList.remove("open");
      quizPanel.classList.add("open");
      generateQuizQuestion();
    }
  }

  // 5. KINEMATIK TO'LIQ 3D TOMOSHA
  document.getElementById("btn-cinema-view")?.addEventListener("click", () => {
    document.body.classList.add("cinema-mode-active");
    if (cinemaExitPill) cinemaExitPill.style.display = "flex";
    if (window.sound) window.sound.playFly();
  });

  document.getElementById("btn-exit-cinema")?.addEventListener("click", () => {
    document.body.classList.remove("cinema-mode-active");
    if (cinemaExitPill) cinemaExitPill.style.display = "none";
    if (window.sound) window.sound.playClick();
  });

  // 6. QIT'ALAR VA FILTRLAR
  const continentTabsContainer = document.getElementById("continent-tabs");
  continentTabsContainer?.addEventListener("click", (e) => {
    const btn = e.target.closest(".continent-pill");
    if (!btn) return;
    document.querySelectorAll(".continent-pill").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    activeContinent = btn.dataset.continent;
    if (window.sound) window.sound.playClick();
    renderCountryList();
  });

  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.sort;
      if (window.sound) window.sound.playClick();
      renderCountryList();
    });
  });

  document.getElementById("country-search-input")?.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderCountryList();
  });

  function renderCountryList() {
    const listContainer = document.getElementById("country-list");
    if (!listContainer) return;
    const s = window.I18N.getStrings();

    let countries = [...(window.COUNTRIES_DATA || [])].map(c => window.I18N.getCountryData(c));

    if (activeContinent !== "all") {
      countries = countries.filter(c => c.continent === activeContinent);
    }

    if (searchQuery) {
      countries = countries.filter(c =>
        c.displayName.toLowerCase().includes(searchQuery) ||
        c.name.toLowerCase().includes(searchQuery) ||
        c.nameEn.toLowerCase().includes(searchQuery) ||
        c.displayCapital.toLowerCase().includes(searchQuery) ||
        c.capital.toLowerCase().includes(searchQuery)
      );
    }

    if (activeFilter === "name") {
      countries.sort((a, b) => a.displayName.localeCompare(b.displayName));
    } else if (activeFilter === "pop") {
      countries.sort((a, b) => b.population - a.population);
    } else if (activeFilter === "area") {
      countries.sort((a, b) => b.area - a.area);
    }

    if (countries.length === 0) {
      listContainer.innerHTML = `<div class="muted-center">${s.noCountryFound}</div>`;
      return;
    }

    listContainer.innerHTML = countries.map(c => `
      <div class="country-item" data-id="${c.id}">
        <div class="country-item-left">
          <img src="${c.flagUrl}" class="item-flag-img" alt="${c.displayName}" loading="lazy" onerror="this.style.display='none'">
          <div>
            <div class="item-name">${c.displayName}</div>
            <div class="item-capital">🏛️ ${c.displayCapital}</div>
          </div>
        </div>
        <div class="item-badge">
          ${activeFilter === 'pop' ? (c.population / 1e6).toFixed(1) + ' M' :
            activeFilter === 'area' ? (c.area / 1000).toFixed(0) + 'k km²' :
            c.displayContinent}
        </div>
      </div>
    `).join("");

    listContainer.querySelectorAll(".country-item").forEach(item => {
      item.addEventListener("click", () => {
        const id = item.dataset.id;
        const country = (window.COUNTRIES_DATA || []).find(c => c.id === id);
        if (country) {
          globeManager.focusOnCountry(country);
          openCountryDrawer(country);
        }
      });
    });
  }

  // 7. DAVLAT HAQIDA BOY MA'LUMOT VA JONLI OB-HAVO
  async function openCountryDrawer(rawCountry) {
    if (!countryDrawer || !rawCountry) return;
    currentActiveCountry = rawCountry;
    const country = window.I18N.getCountryData(rawCountry);
    const s = window.I18N.getStrings();

    planetDrawer.classList.remove("open");

    const flagImg = document.getElementById("drawer-flag");
    if (flagImg) {
      flagImg.style.display = "block";
      flagImg.src = country.flagUrl;
      flagImg.onerror = () => { flagImg.style.display = "none"; };
    }

    document.getElementById("drawer-name").textContent = country.displayName;
    document.getElementById("drawer-en-name").textContent = `${country.nameEn} • ${country.displayContinent}`;
    document.getElementById("drawer-capital").textContent = country.displayCapital;
    document.getElementById("drawer-population").textContent = `${(country.population).toLocaleString("en-US")} ${s.peopleUnit}`;
    document.getElementById("drawer-area").textContent = `${(country.area).toLocaleString("en-US")} km²`;

    const density = Math.round(country.population / Math.max(1, country.area));
    document.getElementById("drawer-density").textContent = `${density.toLocaleString("en-US")} ${s.densityUnit}`;

    document.getElementById("drawer-currency").textContent = country.displayCurrency;
    document.getElementById("drawer-language").textContent = country.displayLanguage;
    document.getElementById("drawer-timezone").textContent = country.timezone;
    document.getElementById("drawer-code-domain").textContent = `${country.phoneCode} • ${country.tld}`;

    // Toshkentdan masofa va taxminiy parvoz vaqti
    const uzb = (window.COUNTRIES_DATA || []).find(c => c.id === "UZB") || { lat: 41.3775, lng: 64.5853 };
    if (country.id === "UZB") {
      document.getElementById("drawer-tashkent-dist").textContent = "0 km";
    } else {
      const distKm = GlobeManager.calculateDistance(uzb, country);
      const flightHrs = Math.max(1, Math.round(distKm / 820 * 10) / 10);
      document.getElementById("drawer-tashkent-dist").textContent = `${distKm.toLocaleString("en-US")} km (~${flightHrs} ${s.flightApprox})`;
    }

    document.getElementById("drawer-fact").textContent = country.fact;
    document.getElementById("drawer-famous").textContent = country.famousFor;

    const neighborsContainer = document.getElementById("drawer-neighbors");
    if (neighborsContainer) {
      if (country.neighbors && country.neighbors.length > 0) {
        neighborsContainer.innerHTML = country.neighbors.map(n => `<span class="neighbor-tag">${n}</span>`).join("");
      } else {
        neighborsContainer.innerHTML = `<span class="neighbor-tag">${s.cNoLandBorder}</span>`;
      }
    }

    if (liveClockInterval) clearInterval(liveClockInterval);
    const clockEl = document.getElementById("country-live-clock");
    let activeUtcOffset = null;

    const updateLiveClock = () => {
      const timeInfo = LiveWeatherService.getCountryCurrentTime(country.timezone, activeUtcOffset);
      if (clockEl) {
        clockEl.textContent = `${timeInfo.timeString} (${timeInfo.dateString})`;
      }
    };
    updateLiveClock();
    liveClockInterval = setInterval(updateLiveClock, 1000);

    const tempEl = document.getElementById("country-weather-temp");
    const descEl = document.getElementById("country-weather-desc");
    const feelsEl = document.getElementById("country-weather-feels");
    const iconEl = document.getElementById("country-weather-icon");
    const windEl = document.getElementById("country-weather-wind");
    const humidityEl = document.getElementById("country-weather-humidity");
    const pressureEl = document.getElementById("country-weather-pressure");
    const sunriseEl = document.getElementById("country-sunrise-val");
    const sunsetEl = document.getElementById("country-sunset-val");
    const statusBadgeEl = document.getElementById("country-live-status");

    tempEl.textContent = s.cLoading;
    descEl.textContent = `${country.displayCapital}: ${s.cWeatherLoading}`;
    if (feelsEl) feelsEl.textContent = "";

    countryDrawer.classList.add("open");

    try {
      const weather = await window.liveWeather.getWeather(country.lat, country.lng);
      if (!currentActiveCountry || currentActiveCountry.id !== country.id) return;

      if (typeof weather.utcOffsetSeconds === "number") {
        activeUtcOffset = weather.utcOffsetSeconds;
        updateLiveClock();
      }
      tempEl.textContent = (weather.temp > 0 ? `+${weather.temp}` : `${weather.temp}`) + "°C";
      descEl.textContent = weather.statusText;
      if (feelsEl) {
        const feelsStr = weather.apparentTemp > 0 ? `+${weather.apparentTemp}°C` : `${weather.apparentTemp}°C`;
        feelsEl.textContent = `${s.cFeelsLike}: ${feelsStr} • ${s.cUpdated}: ${weather.updatedAt}`;
      }
      iconEl.textContent = weather.statusIcon;
      windEl.textContent = `${weather.windSpeed} ${s.kmHour}`;
      humidityEl.textContent = `${weather.humidity}%`;
      if (pressureEl) pressureEl.textContent = `${weather.pressure} hPa`;
      if (sunriseEl) sunriseEl.textContent = weather.sunrise || "—";
      if (sunsetEl) sunsetEl.textContent = weather.sunset || "—";
      statusBadgeEl.textContent = weather.live
        ? `${s.cLiveBadge}${weather.timezoneAbbr ? " • " + weather.timezoneAbbr : ""}`
        : s.cAstroBadge;
    } catch (e) {
      tempEl.textContent = "+18°C";
    }
  }

  document.getElementById("drawer-close-btn")?.addEventListener("click", () => {
    countryDrawer.classList.remove("open");
    if (liveClockInterval) clearInterval(liveClockInterval);
    if (window.sound) window.sound.playClick();
  });

  document.getElementById("panel-close-btn")?.addEventListener("click", () => {
    sidePanel.classList.remove("open");
    switchMode("explorer");
  });

  document.getElementById("drawer-fly-btn")?.addEventListener("click", () => {
    if (globeManager.selectedCountry) {
      globeManager.focusOnCountry(globeManager.selectedCountry, 1.15);
    }
  });

  // 8. VIKTORINA
  function generateQuizQuestion() {
    const rawCountries = window.COUNTRIES_DATA || [];
    if (rawCountries.length < 4) return;
    const s = window.I18N.getStrings();

    const correctIdx = Math.floor(Math.random() * rawCountries.length);
    const correctRaw = rawCountries[correctIdx];
    const correct = window.I18N.getCountryData(correctRaw);

    const wrongOptions = [];
    while (wrongOptions.length < 3) {
      const randIdx = Math.floor(Math.random() * rawCountries.length);
      if (randIdx !== correctIdx && !wrongOptions.includes(rawCountries[randIdx])) {
        wrongOptions.push(rawCountries[randIdx]);
      }
    }

    const options = [correctRaw, ...wrongOptions]
      .sort(() => Math.random() - 0.5)
      .map(c => window.I18N.getCountryData(c));

    const isFlagQuestion = Math.random() > 0.4;
    const flagDisplay = document.getElementById("quiz-flag-display");
    const questionEl = document.getElementById("quiz-question");
    const optionsContainer = document.getElementById("quiz-options");

    if (isFlagQuestion) {
      flagDisplay.innerHTML = `<img src="${correct.flagUrl}" class="quiz-flag-img" alt="Flag">`;
      questionEl.textContent = s.quizFlagQ;
    } else {
      flagDisplay.textContent = "🏛️";
      questionEl.textContent = s.quizCapQ(correct.displayCapital);
    }

    optionsContainer.innerHTML = options.map((opt) => `
      <button class="quiz-opt-btn" data-id="${opt.id}">
        ${opt.displayName}
      </button>
    `).join("");

    optionsContainer.querySelectorAll(".quiz-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        handleQuizAnswer(btn, btn.dataset.id === correct.id, correctRaw);
      });
    });
  }

  function handleQuizAnswer(clickedBtn, isCorrect, country) {
    const s = window.I18N.getStrings();
    const allBtns = document.querySelectorAll(".quiz-opt-btn");
    allBtns.forEach(b => b.disabled = true);

    if (isCorrect) {
      clickedBtn.classList.add("correct");
      quizScore += 10;
      document.getElementById("quiz-score-badge").textContent = `${s.quizScore}: ${quizScore}`;
      if (window.sound) window.sound.playSuccess();
      globeManager.focusOnCountry(country);
    } else {
      clickedBtn.classList.add("wrong");
      allBtns.forEach(b => {
        if (b.dataset.id === country.id) b.classList.add("correct");
      });
      if (window.sound) window.sound.playWrong();
    }

    clearTimeout(quizTimeout);
    quizTimeout = setTimeout(() => {
      if (quizPanel.classList.contains("open")) {
        generateQuizQuestion();
      }
    }, 2000);
  }

  document.getElementById("quiz-close-btn")?.addEventListener("click", () => {
    quizPanel.classList.remove("open");
    clearTimeout(quizTimeout);
    switchMode("explorer");
  });

  document.getElementById("random-country-btn")?.addEventListener("click", () => {
    if (globeManager.isSolarSystemMode || globeManager.currentPlanetId !== "earth") {
      planetTabButtons.forEach(b => b.classList.toggle("active", b.dataset.planet === "earth"));
      selectPlanet("earth");
    }

    const countries = window.COUNTRIES_DATA || [];
    const randomCountry = countries[Math.floor(Math.random() * countries.length)];
    if (randomCountry) {
      globeManager.focusOnCountry(randomCountry);
      openCountryDrawer(randomCountry);
    }
  });

  // 9. PASTKI BOSHQARUV PANELI
  dockCloudsBtn?.addEventListener("click", () => {
    const state = !globeManager.showClouds;
    globeManager.toggleClouds(state);
    dockCloudsBtn.classList.toggle("active", state);
    if (window.sound) window.sound.playClick();
  });

  const autoRotateBtn = document.getElementById("dock-auto-rotate");
  autoRotateBtn?.addEventListener("click", () => {
    const state = !globeManager.isAutoRotating;
    globeManager.setAutoRotate(state);
    autoRotateBtn.classList.toggle("active", state);
    if (window.sound) window.sound.playClick();
  });

  document.getElementById("rotate-speed-slider")?.addEventListener("input", (e) => {
    globeManager.setRotateSpeed(e.target.value);
  });

  themeButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      themeButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      planetTabButtons.forEach(b => b.classList.toggle("active", b.dataset.planet === "earth"));
      planetDrawer.classList.remove("open");
      setEarthDockControlsVisible(true);

      globeManager.setTheme(btn.dataset.theme);
      if (window.sound) window.sound.playClick();
    });
  });

  dockArcsBtn?.addEventListener("click", () => {
    globeManager.showArcs = !globeManager.showArcs;
    globeManager.toggleArcs(globeManager.showArcs);
    dockArcsBtn.classList.toggle("active", globeManager.showArcs);
    if (window.sound) window.sound.playClick();
  });

  const toggleSoundBtn = document.getElementById("dock-toggle-sound");
  toggleSoundBtn?.addEventListener("click", () => {
    const isMuted = !window.sound.toggle();
    toggleSoundBtn.textContent = isMuted ? "🔇" : "🔊";
    toggleSoundBtn.classList.toggle("active", !isMuted);
  });

  // 10. MASOFA KALKULYATORI
  document.getElementById("dock-distance-tool")?.addEventListener("click", () => {
    const willOpen = !distanceModal.classList.contains("open");
    if (willOpen && (globeManager.isSolarSystemMode || globeManager.currentPlanetId !== "earth")) {
      planetTabButtons.forEach(b => b.classList.toggle("active", b.dataset.planet === "earth"));
      selectPlanet("earth");
    }

    distanceModal.classList.toggle("open", willOpen);
    if (willOpen) {
      populateDistanceSelects(false);
    } else {
      globeManager.resetArcs();
    }
    if (window.sound) window.sound.playClick();
  });

  document.getElementById("distance-close-btn")?.addEventListener("click", () => {
    distanceModal.classList.remove("open");
    globeManager.resetArcs();
  });

  function populateDistanceSelects(preserveSelection = false) {
    const selA = document.getElementById("dist-country-a");
    const selB = document.getElementById("dist-country-b");
    if (!selA || !selB) return;

    const prevA = preserveSelection && selA.value ? selA.value : "UZB";
    const prevB = preserveSelection && selB.value ? selB.value : "USA";
    const countries = (window.COUNTRIES_DATA || []).map(c => window.I18N.getCountryData(c));

    const optionsHtml = countries.map(c => `<option value="${c.id}">${c.displayName} (${c.displayCapital})</option>`).join("");
    selA.innerHTML = optionsHtml;
    selB.innerHTML = optionsHtml;
    selA.value = prevA;
    selB.value = prevB;

    if (!selA.dataset.bound) {
      selA.addEventListener("change", calculateAndDrawDistance);
      selB.addEventListener("change", calculateAndDrawDistance);
      selA.dataset.bound = "1";
    }
    calculateAndDrawDistance();
  }

  function calculateAndDrawDistance() {
    const idA = document.getElementById("dist-country-a")?.value;
    const idB = document.getElementById("dist-country-b")?.value;
    const countries = window.COUNTRIES_DATA || [];
    const cA = countries.find(c => c.id === idA);
    const cB = countries.find(c => c.id === idB);

    if (cA && cB) {
      if (cA === cB) {
        document.getElementById("distance-val").textContent = "0 km";
        globeManager.resetArcs();
      } else {
        const dist = GlobeManager.calculateDistance(cA, cB);
        document.getElementById("distance-val").textContent = `${dist.toLocaleString("en-US")} km`;
        globeManager.drawDistanceArc(cA, cB);
        if (window.sound) window.sound.playFly();
      }
    }
  }

  // 11. OXIRGI YANGILIKLAR VA JONLI KOSMIK TELEMETRIYA MODALI
  const liveNewsBtn = document.getElementById("btn-live-news");
  const newsCloseBtn = document.getElementById("news-close-btn");
  const flyIssBtn = document.getElementById("btn-fly-iss");

  async function openLiveNewsModal() {
    if (!newsModal) return;
    const s = window.I18N.getStrings();
    quizPanel.classList.remove("open");
    distanceModal.classList.remove("open");
    newsModal.classList.add("open");

    const tashkentEl = document.getElementById("news-tashkent-live");
    const solarWindEl = document.getElementById("news-solar-wind");
    const issEl = document.getElementById("news-iss-val");
    const feedEl = document.getElementById("news-feed-list");

    let tashkentTempStr = "";
    const updateTashkentClock = () => {
      const t = LiveWeatherService.getCountryCurrentTime("UTC+5");
      if (tashkentEl) {
        tashkentEl.textContent = `${t.timeString}${tashkentTempStr ? " • " + tashkentTempStr : ""}`;
      }
    };
    if (newsClockInterval) clearInterval(newsClockInterval);
    updateTashkentClock();
    newsClockInterval = setInterval(updateTashkentClock, 1000);

    window.liveWeather.getWeather(41.2995, 69.2401).then(w => {
      tashkentTempStr = `${w.statusIcon} ${w.temp > 0 ? "+" + w.temp : w.temp}°C`;
      updateTashkentClock();
    });

    window.liveWeather.getSolarWindLive().then(sw => {
      if (solarWindEl) solarWindEl.textContent = `${sw.speed} ${s.kmSec}`;
    });

    window.liveWeather.getISSLive().then(iss => {
      latestISS = iss;
      if (issEl) {
        issEl.textContent = iss
          ? `${iss.lat}°, ${iss.lng}° • ${iss.altitudeKm} km • ${iss.velocityKmh.toLocaleString("en-US")} ${s.kmHour}`
          : s.newsEmpty;
      }
    });

    if (feedEl) {
      feedEl.innerHTML = `<div class="muted-center">${s.newsLoading}</div>`;
      const articles = await window.liveWeather.getSpaceNews("", 5);
      if (!articles.length) {
        feedEl.innerHTML = `<div class="muted-center">${s.newsEmpty}</div>`;
      } else {
        feedEl.innerHTML = articles.map(a => `
          <a href="${a.url}" target="_blank" rel="noopener noreferrer" class="news-card-item">
            <div class="news-item-meta"><span>🛰️ ${a.source}</span><span>${a.timeAgo}</span></div>
            <div class="news-item-title">${a.title}</div>
          </a>
        `).join("");
      }
    }
  }

  liveNewsBtn?.addEventListener("click", () => {
    if (newsModal?.classList.contains("open")) {
      newsModal.classList.remove("open");
      if (newsClockInterval) clearInterval(newsClockInterval);
    } else {
      openLiveNewsModal();
    }
    if (window.sound) window.sound.playClick();
  });

  newsCloseBtn?.addEventListener("click", () => {
    newsModal?.classList.remove("open");
    if (newsClockInterval) clearInterval(newsClockInterval);
    if (window.sound) window.sound.playClick();
  });

  flyIssBtn?.addEventListener("click", () => {
    if (!latestISS) return;
    if (globeManager.isSolarSystemMode || globeManager.currentPlanetId !== "earth") {
      planetTabButtons.forEach(b => b.classList.toggle("active", b.dataset.planet === "earth"));
      selectPlanet("earth");
    }
    newsModal?.classList.remove("open");
    if (newsClockInterval) clearInterval(newsClockInterval);
    globeManager.focusOnCountry({ lat: latestISS.lat, lng: latestISS.lng }, 1.5);
  });

  // Boshlang'ich tarjimalar va ro'yxatni qo'llash
  applyTranslations();
});
