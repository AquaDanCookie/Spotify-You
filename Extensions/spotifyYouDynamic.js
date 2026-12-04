// Spotify You: recolours the SpotifyYou theme from the playing album cover.
(function () {
  "use strict";

  const THEME_NAME = "spotifyyou";
  const VARS = [
    "--spice-main",
    "--spice-sidebar",
    "--spice-player",
    "--spice-card",
    "--spice-main-secondary",
    "--spice-text",
    "--spice-subtext",
    "--spice-button",
    "--spice-button-active",
    "--spice-button-secondary",
    "--spice-button-disabled",
    "--spice-nav-active",
    "--spice-nav-active-text",
    "--spice-play-button",
    "--spice-playback-bar",
    "--spice-selected-row",
    "--spice-highlight",
    "--spice-highlight-elevated",
    "--spice-misc",
    "--spice-topbar-text",
    "--spice-notification",
    "--spice-notification-error",
    "--spice-tab-active",
    "--spice-shadow",
    "--sy-glow",
    "--sy-border",
    "--sy-main-bg",
    "--sy-cover-url",
    "--sy-cover-opacity",
    "--sy-cover-brightness",
  ];

  // Background lightness never goes above this, so the UI always stays dark.
  const MAX_BG_LIGHTNESS = 0.2;
  const HUE_BINS = 24;

  let lastImage = "";
  let lastMode = "";
  let lastThemeActive = false;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }

  function hueToRgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }

  function hslToHex(h, s, l) {
    let r;
    let g;
    let b;
    if (s <= 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hueToRgb(p, q, h + 1 / 3);
      g = hueToRgb(p, q, h);
      b = hueToRgb(p, q, h - 1 / 3);
    }
    const toHex = (value) =>
      Math.round(clamp(value, 0, 1) * 255)
        .toString(16)
        .padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function bg(h, s, l) {
    return hslToHex(h, s, clamp(l, 0, MAX_BG_LIGHTNESS));
  }

  function alpha(hex, a) {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function themeActive() {
    const theme = String(Spicetify?.Config?.current_theme || "").toLowerCase();
    return theme === THEME_NAME;
  }

  function clearVars() {
    const root = document.documentElement;
    VARS.forEach((name) => root.style.removeProperty(name));
  }

  function applyVars(values) {
    const root = document.documentElement;
    Object.entries(values).forEach(([name, value]) => root.style.setProperty(name, value));
  }

  function hueDistance(a, b) {
    const d = Math.abs(a - b);
    return Math.min(d, 1 - d);
  }

  function paletteFrom(data, mode) {
    // How colourful the cover really is: 0 = white/black/grey, 1 = clearly coloured.
    const colorWeight = clamp((data.chroma - 0.05) / 0.17, 0, 1);
    const neutral = colorWeight < 0.15;
    const w = neutral ? 0 : colorWeight;

    const rgb = data.main;
    let [h, s, l] = rgbToHsl(rgb.r, rgb.g, rgb.b);
    if (neutral) {
      h = 0;
      s = 0;
    }

    let bgS = clamp(s * 0.55, 0.12, 0.32) * w;
    let accentS = clamp(Math.max(s, 0.45), 0.45, 0.8) * (0.3 + 0.7 * w);
    let accentL = clamp(l + 0.18, 0.58, 0.72);
    let bgL = { main: 0.09, sidebar: 0.07, player: 0.13, card: 0.16, secondary: 0.11, selected: 0.22 };
    let textSat = Math.min(0.16, s * 0.35) * w;
    let textL = 0.93;
    let glow = 0.18;
    let coverUrl = "none";
    let coverOpacity = "0";
    let coverBrightness = "1";

    if (mode === "vibrant") {
      bgS = clamp(s * 0.72, 0.18, 0.42) * w;
      accentS = clamp(Math.max(s, 0.55) + 0.08, 0.55, 0.9) * (0.3 + 0.7 * w);
      accentL = clamp(l + 0.22, 0.62, 0.78);
      bgL = { main: 0.085, sidebar: 0.07, player: 0.125, card: 0.17, secondary: 0.105, selected: 0.235 };
      textSat = Math.min(0.2, s * 0.4) * w;
      textL = 0.95;
      glow = 0.22;
    } else if (mode === "gradient") {
      bgS = clamp(s * 0.6, 0.14, 0.36) * w;
      accentS = clamp(Math.max(s, 0.5) + 0.05, 0.5, 0.85) * (0.3 + 0.7 * w);
      accentL = clamp(l + 0.2, 0.6, 0.76);
    } else if (mode === "blur") {
      bgS = clamp(s * 0.5, 0.08, 0.2) * w;
      accentS = clamp(Math.max(s, 0.3), 0.3, 0.5) * (0.3 + 0.7 * w);
      accentL = clamp(l + 0.16, 0.56, 0.7);
      bgL = { main: 0.1, sidebar: 0.08, player: 0.14, card: 0.17, secondary: 0.12, selected: 0.22 };
      textSat = Math.min(0.1, s * 0.25) * w;
      textL = 0.94;
      glow = 0.14;
      coverUrl = `url("${data.url}")`;
      coverOpacity = "0.55";
      // Dim bright covers so the blurred layer can never wash the UI out to grey/white.
      coverBrightness = String(Math.round(clamp(0.26 / Math.max(data.luminance, 0.01), 0.15, 1) * 100) / 100);
    }

    if (neutral) {
      // White / black / grey covers: near-black, colourless UI.
      bgL = { main: 0.06, sidebar: 0.045, player: 0.09, card: 0.12, secondary: 0.08, selected: 0.17 };
      accentS = 0;
      accentL = 0.8;
      glow = 0.06;
    }

    const accent = hslToHex(h, accentS, accentL);
    const accentActive = hslToHex(h, accentS, clamp(accentL + 0.08, 0, 0.86));
    const text = hslToHex(h, textSat, textL);
    const subtext = hslToHex(h, Math.min(0.14, s * 0.3) * w, mode === "vibrant" ? 0.72 : 0.68);
    const card = bg(h, bgS, bgL.card);
    const main = bg(h, bgS, bgL.main);

    let mainBg = `radial-gradient(1200px 620px at 12% -12%, ${alpha(accent, glow)}, transparent 62%)`;
    if (mode === "gradient") {
      const stops = (data.accents && data.accents.length ? data.accents : [rgb]).slice(0, 3);
      const toGrad = (color, lightness) => {
        if (neutral) return hslToHex(0, 0, lightness * 0.6);
        const [gh, gs] = rgbToHsl(color.r, color.g, color.b);
        return hslToHex(gh, clamp(Math.max(gs, 0.5), 0.5, 0.82) * w, lightness);
      };
      const c1 = toGrad(stops[0], 0.2);
      const c2 = toGrad(stops[1] || stops[0], 0.12);
      const c3 = toGrad(stops[2] || stops[0], 0.26);
      mainBg = `linear-gradient(135deg, ${c1} 0%, ${c2} 55%, ${c3} 100%)`;
    }

    return {
      "--spice-main": main,
      "--spice-sidebar": bg(h, bgS, bgL.sidebar),
      "--spice-player": bg(h, bgS, bgL.player),
      "--spice-card": card,
      "--spice-main-secondary": bg(h, bgS, bgL.secondary),
      "--spice-text": text,
      "--spice-subtext": subtext,
      "--spice-button": accent,
      "--spice-button-active": accentActive,
      "--spice-button-secondary": hslToHex(h, accentS, clamp(accentL - 0.1, 0.4, 0.72)),
      "--spice-button-disabled": hslToHex(h, bgS, 0.3),
      "--spice-nav-active": accent,
      "--spice-nav-active-text": main,
      "--spice-play-button": accent,
      "--spice-playback-bar": accent,
      "--spice-selected-row": hslToHex(h, bgS, bgL.selected),
      "--spice-highlight": accent,
      "--spice-highlight-elevated": hslToHex(h, bgS, bgL.selected),
      "--spice-misc": text,
      "--spice-topbar-text": text,
      "--spice-notification": card,
      "--spice-notification-error": "#e25a5a",
      "--spice-tab-active": card,
      "--spice-shadow": "#000000",
      "--sy-glow": alpha(accent, glow),
      "--sy-border": alpha(text, 0.1),
      "--sy-main-bg": mainBg,
      "--sy-cover-url": coverUrl,
      "--sy-cover-opacity": coverOpacity,
      "--sy-cover-brightness": coverBrightness,
    };
  }

  function imageUrl(item) {
    const metadata = (item && item.metadata) || {};
    let value =
      metadata.image_xlarge_url ||
      metadata.image_large_url ||
      metadata.image_url ||
      metadata.image_small_url ||
      "";
    if (value.startsWith("spotify:image:")) {
      value = "https://i.scdn.co/image/" + value.slice("spotify:image:".length);
    }
    return value;
  }

  function weightedAverage(list) {
    let r = 0;
    let g = 0;
    let b = 0;
    let weight = 0;
    for (const sample of list) {
      r += sample.r * sample.score;
      g += sample.g * sample.score;
      b += sample.b * sample.score;
      weight += sample.score;
    }
    if (!weight) return null;
    return { r: Math.round(r / weight), g: Math.round(g / weight), b: Math.round(b / weight) };
  }

  // Analyse the cover: how much of it is actually coloured, which hue covers the
  // most area, and how bright it is overall.
  function analyse(pixels, url) {
    const samples = [];
    let total = 0;
    let lumSum = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 128) continue;
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      total += 1;
      lumSum += (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const value = max / 255;
      const saturation = max === 0 ? 0 : (max - min) / max;
      // Ignore near-black and washed-out pixels; they carry no real hue.
      if (value < 0.14 || saturation < 0.22 || max - min < 28) continue;
      const [h] = rgbToHsl(r, g, b);
      samples.push({ r, g, b, h, score: saturation * Math.sqrt(value) });
    }
    if (!total) return null;

    const chroma = samples.length / total;
    const luminance = lumSum / total;
    const result = { chroma, luminance, url, main: { r: 18, g: 18, b: 18 }, accents: [] };
    if (!samples.length) return result;

    // Hue histogram, weighted by colourfulness: the peak is the hue that
    // dominates the cover by area, not just the single most saturated pixel.
    const bins = new Array(HUE_BINS).fill(0);
    for (const sample of samples) bins[Math.floor(sample.h * HUE_BINS) % HUE_BINS] += sample.score;
    let peak = 0;
    let best = -1;
    for (let i = 0; i < HUE_BINS; i += 1) {
      const smoothed = bins[i] + 0.5 * (bins[(i + 1) % HUE_BINS] + bins[(i + HUE_BINS - 1) % HUE_BINS]);
      if (smoothed > best) {
        best = smoothed;
        peak = i;
      }
    }
    const peakHue = (peak + 0.5) / HUE_BINS;
    const inPeak = samples.filter((sample) => hueDistance(sample.h, peakHue) <= 1.5 / HUE_BINS);
    inPeak.sort((a, b) => b.score - a.score);
    result.main = weightedAverage(inPeak.slice(0, Math.max(1, Math.ceil(inPeak.length * 0.35)))) || result.main;

    samples.sort((a, b) => b.score - a.score);
    const accents = [{ ...result.main, h: peakHue }];
    for (const sample of samples) {
      if (accents.every((entry) => hueDistance(sample.h, entry.h) > 0.08)) {
        accents.push({ r: sample.r, g: sample.g, b: sample.b, h: sample.h });
        if (accents.length >= 3) break;
      }
    }
    result.accents = accents;
    return result;
  }

  function sampleImage(url) {
    return new Promise((resolve) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        try {
          const size = 64;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext("2d", { willReadFrequently: true });
          context.drawImage(image, 0, 0, size, size);
          resolve(analyse(context.getImageData(0, 0, size, size).data, url));
        } catch (error) {
          console.error("[SpotifyYou] Color extraction failed", error);
          resolve(null);
        }
      };
      image.onerror = () => resolve(null);
      image.src = url;
    });
  }

  async function update() {
    if (!themeActive()) {
      if (lastThemeActive) clearVars();
      lastThemeActive = false;
      lastImage = "";
      lastMode = "";
      return;
    }
    lastThemeActive = true;

    const scheme = String(Spicetify?.Config?.color_scheme || "").toLowerCase();
    const mode = scheme.includes("gradient")
      ? "gradient"
      : scheme.includes("blur")
        ? "blur"
        : scheme.includes("vibrant")
          ? "vibrant"
          : "base";

    const item = Spicetify?.Player?.data?.item;
    const url = imageUrl(item);
    if (!url) {
      clearVars();
      lastImage = "";
      lastMode = "";
      return;
    }
    if (url === lastImage && mode === lastMode) return;
    lastImage = url;
    lastMode = mode;

    const data = await sampleImage(url);
    if (!themeActive()) {
      clearVars();
      return;
    }
    if (!data) {
      // Image could not be read: keep the current colours instead of jumping
      // back to the static scheme, and retry on the next tick.
      lastImage = "";
      lastMode = "";
      return;
    }
    applyVars(paletteFrom(data, mode));
  }

  window.SpotifyYouDynamic = { analyse, paletteFrom, sampleImage, update };

  function boot() {
    if (!Spicetify?.Player) {
      setTimeout(boot, 500);
      return;
    }
    Spicetify.Player.addEventListener("songchange", () => {
      lastImage = "";
      lastMode = "";
      setTimeout(update, 150);
    });
    update();
    for (let i = 1; i <= 8; i += 1) {
      setTimeout(update, i * 1000);
    }
    setInterval(() => {
      if (!themeActive() && lastThemeActive) {
        clearVars();
        lastThemeActive = false;
        lastImage = "";
        lastMode = "";
      } else if (themeActive() && !lastImage) {
        update();
      }
    }, 5000);
  }

  boot();
})();
