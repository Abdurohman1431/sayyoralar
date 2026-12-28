/**
 * SAYYORALAR 3D — Jonli Ob-havo, Real-Vaqt Soat, Astronomik Masofa va Kosmik Yangiliklar Servisi
 * - Open-Meteo API: real harorat, his qilinishi, namlik, bosim, quyosh chiqishi/botishi, aniq UTC offset
 * - NOAA SWPC API: jonli quyosh shamoli tezligi (km/soniya)
 * - WhereTheISS API: Xalqaro Kosmik Stansiya (ISS) jonli koordinatasi va tezligi
 * - Spaceflight News API: oxirgi real kosmik yangiliklar
 * - J2000 orbital elementlari: bugungi kundagi Yergacha va Quyoshgacha aniq masofalar
 */
class LiveWeatherService {
  constructor() {
    this.cache = new Map();
    this.newsCache = new Map();
    this.solarWindCache = null;
    this.issCache = null;

    // J2000.0 (2000-01-01 12:00 UTC) soddalashtirilgan Kepler elementlari
    this.orbitalElements = {
      mercury: { a: 0.387098, e: 0.205635, L0: 252.2509, dL: 4.09233445, wBar: 77.4561 },
      venus:   { a: 0.723330, e: 0.006773, L0: 181.9798, dL: 1.60213034, wBar: 131.5637 },
      earth:   { a: 1.000001, e: 0.016709, L0: 100.4664, dL: 0.98560028, wBar: 102.9373 },
      mars:    { a: 1.523679, e: 0.093405, L0: 355.4330, dL: 0.52402068, wBar: 336.0602 },
      jupiter: { a: 5.202603, e: 0.048498, L0: 34.3515,  dL: 0.08308529, wBar: 14.3312 },
      saturn:  { a: 9.554909, e: 0.055546, L0: 50.0774,  dL: 0.03344414, wBar: 93.0572 },
      uranus:  { a: 19.21845, e: 0.046381, L0: 314.0550, dL: 0.01172834, wBar: 173.0052 },
      neptune: { a: 30.11039, e: 0.009456, L0: 304.3487, dL: 0.00598103, wBar: 48.1202 },
      pluto:   { a: 39.48212, e: 0.248827, L0: 238.9290, dL: 0.00396400, wBar: 224.0689 }
    };
  }

  static getStrings() {
    return (window.I18N && window.I18N.getStrings()) || null;
  }

  static getWeatherIcon(code, isDay) {
    if (isDay === 0 && (code === 0 || code === 1)) return "🌙";
    const icons = {
      0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️", 45: "🌫️", 48: "🌫️",
      51: "🌦️", 53: "🌧️", 55: "🌧️", 56: "🌨️", 57: "🌨️",
      61: "🌧️", 63: "🌧️", 65: "⛈️", 66: "🌨️", 67: "🌨️",
      71: "🌨️", 73: "❄️", 75: "❄️", 77: "❄️",
      80: "🌦️", 81: "🌧️", 82: "⛈️", 85: "🌨️", 86: "❄️",
      95: "⚡", 96: "⛈️", 99: "⛈️"
    };
    return icons[code] || (isDay ? "🌤️" : "🌙");
  }

  static getWeatherText(code, isDay, temp) {
    const s = LiveWeatherService.getStrings();
    const w = s?.weather || {};
    if (w[code]) return w[code];
    if (typeof temp === "number" && temp < 0 && !isDay) return w.fallbackCold || "Sovuq ob-havo";
    return isDay ? (w.fallbackDay || "Barqaror havo") : (w.fallbackNight || "Tungi musaffo osmon");
  }

  // Ayni damdagi jonli ob-havoni, quyosh chiqishi/botishi va bosimni olish
  async getWeather(lat, lng) {
    const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;

    if (this.cache.has(key)) {
      const cached = this.cache.get(key);
      if (Date.now() - cached.timestamp < 5 * 60 * 1000) {
        return {
          ...cached.data,
          statusText: cached.data.live
            ? LiveWeatherService.getWeatherText(cached.data.weatherCode, cached.data.isDay ? 1 : 0, cached.data.temp)
            : LiveWeatherService.getWeatherText(-1, cached.data.isDay ? 1 : 0, cached.data.temp)
        };
      }
    }

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure&daily=sunrise,sunset&forecast_days=1&timezone=auto`;
      const response = await fetch(url, { cache: "no-store" });

      if (!response.ok) throw new Error("API javob bermadi");

      const json = await response.json();
      const current = json.current;
      if (!current) throw new Error("Current data missing");

      const code = current.weather_code;
      const temp = Math.round(current.temperature_2m);
      const isDay = current.is_day === 1;
      const sunriseRaw = json.daily?.sunrise?.[0] || "";
      const sunsetRaw = json.daily?.sunset?.[0] || "";

      const weatherData = {
        weatherCode: code,
        temp: temp,
        apparentTemp: Math.round(current.apparent_temperature ?? current.temperature_2m),
        windSpeed: Math.round(current.wind_speed_10m),
        humidity: Math.round(current.relative_humidity_2m ?? 50),
        pressure: current.surface_pressure ? Math.round(current.surface_pressure) : 1013,
        sunrise: sunriseRaw.includes("T") ? sunriseRaw.split("T")[1] : "—",
        sunset: sunsetRaw.includes("T") ? sunsetRaw.split("T")[1] : "—",
        statusText: LiveWeatherService.getWeatherText(code, current.is_day, temp),
        statusIcon: LiveWeatherService.getWeatherIcon(code, current.is_day),
        isDay: isDay,
        utcOffsetSeconds: typeof json.utc_offset_seconds === "number" ? json.utc_offset_seconds : null,
        timezoneAbbr: json.timezone_abbreviation || "",
        live: true,
        updatedAt: LiveWeatherService.formatShortTime(new Date())
      };

      this.cache.set(key, { timestamp: Date.now(), data: weatherData });
      return weatherData;
    } catch (err) {
      console.warn("Jonli ob-havo API ga ulanmadi, astronomik hisoblagich ishga tushadi:", err);
      return this.generateRealisticWeather(lat, lng);
    }
  }

  generateRealisticWeather(lat, lng) {
    const now = new Date();
    const month = now.getMonth();
    const hour = now.getUTCHours() + Math.round(lng / 15);
    const localHour = (hour + 24) % 24;

    const latAbs = Math.abs(lat);
    let baseTemp = 30 - (latAbs * 0.7);
    if (lat > 0) baseTemp -= (Math.cos((month - 6) * Math.PI / 6) * 12);
    else baseTemp += (Math.cos((month - 6) * Math.PI / 6) * 12);

    const dayNightOffset = Math.sin((localHour - 9) * Math.PI / 12) * 5;
    const finalTemp = Math.round(baseTemp + dayNightOffset);
    const isDay = localHour >= 6 && localHour < 18;

    return {
      weatherCode: -1,
      temp: finalTemp,
      apparentTemp: finalTemp,
      windSpeed: Math.round(8 + Math.random() * 14),
      humidity: Math.round(45 + Math.random() * 30),
      pressure: 1013,
      sunrise: "06:30",
      sunset: "18:15",
      statusText: LiveWeatherService.getWeatherText(-1, isDay ? 1 : 0, finalTemp),
      statusIcon: isDay ? (finalTemp < 0 ? "❄️" : "☀️") : "🌙",
      isDay: isDay,
      utcOffsetSeconds: null,
      timezoneAbbr: "",
      live: false,
      updatedAt: LiveWeatherService.formatShortTime(now)
    };
  }

  static formatShortTime(dateObj) {
    const h = String(dateObj.getHours()).padStart(2, "0");
    const m = String(dateObj.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }

  static getCountryCurrentTime(timezoneStr, utcOffsetSeconds = null) {
    try {
      let offsetHours = 5;
      if (typeof utcOffsetSeconds === "number") {
        offsetHours = utcOffsetSeconds / 3600;
      } else if (timezoneStr) {
        const match = timezoneStr.match(/UTC([+-]\d+)(?::(\d+))?/i);
        if (match) {
          const hrs = parseInt(match[1], 10);
          const mins = match[2] ? parseInt(match[2], 10) : 0;
          offsetHours = hrs + (hrs < 0 ? -mins / 60 : mins / 60);
        }
      }

      const now = new Date();
      const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
      const targetTime = new Date(utcTime + (3600000 * offsetHours));

      const hours = String(targetTime.getHours()).padStart(2, "0");
      const minutes = String(targetTime.getMinutes()).padStart(2, "0");
      const seconds = String(targetTime.getSeconds()).padStart(2, "0");

      const s = LiveWeatherService.getStrings();
      const months = s?.months || ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"];
      const days = s?.days || ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
      const dateString = `${targetTime.getDate()}-${months[targetTime.getMonth()]}, ${days[targetTime.getDay()]}`;

      return {
        timeString: `${hours}:${minutes}:${seconds}`,
        dateString: dateString,
        isNight: targetTime.getHours() < 6 || targetTime.getHours() >= 20
      };
    } catch (e) {
      return {
        timeString: new Date().toLocaleTimeString(),
        dateString: "",
        isNight: false
      };
    }
  }

  computePlanetHelioXY(id, daysSinceJ2000) {
    const el = this.orbitalElements[id];
    if (!el) return { x: 0, y: 0, r: 0 };

    const deg2rad = Math.PI / 180;
    const L = (el.L0 + el.dL * daysSinceJ2000) % 360;
    const M = (L - el.wBar) * deg2rad;
    const E = M + el.e * Math.sin(M) * (1 + el.e * Math.cos(M));

    const xv = el.a * (Math.cos(E) - el.e);
    const yv = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
    const v = Math.atan2(yv, xv);
    const r = Math.hypot(xv, yv);
    const lon = v + el.wBar * deg2rad;

    return { x: r * Math.cos(lon), y: r * Math.sin(lon), r };
  }

  getPlanetLiveTelemetry(planetId) {
    const s = LiveWeatherService.getStrings() || {};
    const now = Date.now();
    const d = (now / 86400000) - 10957.5;
    const AU_KM = 149.59787;
    const earthPos = this.computePlanetHelioXY("earth", d);

    const formatDist = (mlnKm) => {
      if (mlnKm >= 1000) return `${(mlnKm / 1000).toFixed(2)} ${s.mlrdKm || "mlrd km"}`;
      return `${mlnKm.toFixed(1)} ${s.mlnKm || "mln km"}`;
    };

    const formatLightTime = (mlnKm) => {
      const sec = Math.round((mlnKm * 1e6) / 299792.458);
      if (sec < 90) return `${sec} ${s.lightSec || "soniya"}`;
      if (sec < 3600) {
        const m = Math.floor(sec / 60);
        const rem = sec % 60;
        return `${m} ${s.lightMin || "daq"} ${rem} ${s.sec || "son"}`;
      }
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      return `${h} ${s.lightHr || "soat"} ${m} ${s.lightMin || "daq"}`;
    };

    if (planetId === "sun") {
      const distKm = earthPos.r * AU_KM;
      return {
        distSun: "0 km",
        distEarth: `${distKm.toFixed(2)} ${s.mlnKm || "mln km"} (${s.todayLabel || "bugun"})`,
        lightTime: formatLightTime(distKm),
        extraLabel: s.sunActivityLabel || "Quyosh faolligi",
        extraVal: s.sunActiveNow || "Hozir faol"
      };
    }

    if (planetId === "moon") {
      const synodicDays = 29.530588853;
      const daysSinceNewMoon = (now / 86400000) - 10962.76;
      const phase = ((daysSinceNewMoon % synodicDays) + synodicDays) % synodicDays / synodicDays;
      const illum = Math.round(((1 - Math.cos(phase * Math.PI * 2)) / 2) * 100);
      const anomPhase = (((now / 86400000) - 10960) % 27.55455) / 27.55455;
      const moonDistKm = Math.round(384400 - 21000 * Math.cos(anomPhase * Math.PI * 2));

      const lang = (window.I18N && window.I18N.getLang()) || "uz";
      const phaseLabels = {
        uz: ["Yangi oy 🌑", "O'sayotgan hilol 🌒", "Birinchi chorak 🌓", "To'lishayotgan oy 🌔", "To'lin oy 🌕", "Kamayayotgan oy 🌖", "Oxirgi chorak 🌗", "Eski hilol 🌘"],
        ru: ["Новолуние 🌑", "Растущий серп 🌒", "Первая четверть 🌓", "Растущая луна 🌔", "Полнолуние 🌕", "Убывающая луна 🌖", "Последняя четверть 🌗", "Старый серп 🌘"],
        en: ["New Moon 🌑", "Waxing Crescent 🌒", "First Quarter 🌓", "Waxing Gibbous 🌔", "Full Moon 🌕", "Waning Gibbous 🌖", "Last Quarter 🌗", "Waning Crescent 🌘"]
      }[lang];

      let idx = 1;
      if (phase < 0.04 || phase > 0.96) idx = 0;
      else if (phase < 0.22) idx = 1;
      else if (phase < 0.29) idx = 2;
      else if (phase < 0.46) idx = 3;
      else if (phase < 0.54) idx = 4;
      else if (phase < 0.72) idx = 5;
      else if (phase < 0.79) idx = 6;
      else idx = 7;

      return {
        distSun: `${(earthPos.r * AU_KM).toFixed(1)} ${s.mlnKm || "mln km"}`,
        distEarth: `${moonDistKm.toLocaleString("en-US")} km (${s.todayLabel || "bugun"})`,
        lightTime: `1.28 ${s.lightSec || "soniya"}`,
        extraLabel: s.moonPhaseLabel || "Bugungi Oy fazasi",
        extraVal: `${phaseLabels[idx]} (${illum}%)`
      };
    }

    const pos = this.computePlanetHelioXY(planetId, d);
    const distSunMln = pos.r * AU_KM;
    const distEarthMln = Math.hypot(pos.x - earthPos.x, pos.y - earthPos.y) * AU_KM;

    return {
      distSun: `${formatDist(distSunMln)} (${pos.r.toFixed(2)} AU)`,
      distEarth: `${formatDist(distEarthMln)} (${s.todayLabel || "bugun"})`,
      lightTime: formatLightTime(distEarthMln),
      extraLabel: s.lightTimeLabel || "Yorug'lik yetib borishi",
      extraVal: formatLightTime(distEarthMln)
    };
  }

  async getSolarWindLive() {
    if (this.solarWindCache && Date.now() - this.solarWindCache.ts < 5 * 60 * 1000) {
      return this.solarWindCache.data;
    }
    try {
      const res = await fetch("https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json", { cache: "no-store" });
      if (!res.ok) throw new Error("NOAA error");
      const arr = await res.json();
      const latest = Array.isArray(arr) && arr.length > 0 ? arr[arr.length - 1] : null;
      const speed = latest?.proton_speed || latest?.WindSpeed || null;
      if (!speed) throw new Error("No speed");

      const data = { speed: Math.round(Number(speed)), timeTag: latest.time_tag || "" };
      this.solarWindCache = { ts: Date.now(), data };
      return data;
    } catch (e) {
      return { speed: 450, timeTag: "" };
    }
  }

  async getISSLive() {
    if (this.issCache && Date.now() - this.issCache.ts < 15 * 1000) {
      return this.issCache.data;
    }
    try {
      const res = await fetch("https://api.wheretheiss.at/v1/satellites/25544", { cache: "no-store" });
      if (!res.ok) throw new Error("ISS error");
      const json = await res.json();
      const data = {
        lat: Number(json.latitude.toFixed(2)),
        lng: Number(json.longitude.toFixed(2)),
        altitudeKm: Math.round(json.altitude),
        velocityKmh: Math.round(json.velocity)
      };
      this.issCache = { ts: Date.now(), data };
      return data;
    } catch (e) {
      return null;
    }
  }

  async getSpaceNews(query = "", limit = 5) {
    const cacheKey = `${query}|${limit}`;
    if (this.newsCache.has(cacheKey)) {
      const cached = this.newsCache.get(cacheKey);
      if (Date.now() - cached.ts < 5 * 60 * 1000) {
        return cached.data.map(item => ({
          ...item,
          timeAgo: LiveWeatherService.formatRelative(item.publishedAt)
        }));
      }
    }

    try {
      const searchParam = query ? `&search=${encodeURIComponent(query)}` : "";
      const url = `https://api.spaceflightnewsapi.net/v4/articles/?limit=${limit}${searchParam}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("News API error");
      const json = await res.json();
      const results = (json.results || []).map(item => ({
        title: item.title,
        summary: item.summary,
        source: item.news_site,
        url: item.url,
        publishedAt: item.published_at,
        timeAgo: LiveWeatherService.formatRelative(item.published_at)
      }));

      this.newsCache.set(cacheKey, { ts: Date.now(), data: results });
      return results;
    } catch (e) {
      return [];
    }
  }

  static formatRelative(isoString) {
    try {
      const s = LiveWeatherService.getStrings();
      const ta = s?.timeAgo || { min: "daq oldin", hr: "soat oldin", day: "kun oldin" };
      const months = s?.months || ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"];

      const d = new Date(isoString);
      const diffMs = Date.now() - d.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 60) return `${Math.max(1, diffMins)} ${ta.min}`;
      const diffHrs = Math.floor(diffMins / 60);
      if (diffHrs < 24) return `${diffHrs} ${ta.hr}`;
      const diffDays = Math.floor(diffHrs / 24);
      if (diffDays < 7) return `${diffDays} ${ta.day}`;
      return `${d.getDate()}-${months[d.getMonth()]}`;
    } catch (e) {
      return "";
    }
  }
}

window.liveWeather = new LiveWeatherService();
