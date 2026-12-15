/* DevKit — tools and interface behavior.
   No dependencies. Everything runs in the browser; nothing is sent anywhere. */
"use strict";

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage can be blocked */ } }
  };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;

  /* ---------- Icons ---------- */
  const ICONS = {
    mark: '<path d="M13 5c-2.500 0-3.500 1-3.500 3v2.500c0 1.300-1 2.500-2.500 2.500 1.500 0 2.500 1.200 2.500 2.500V16c0 2 1 3 3.500 3M19 5c2.500 0 3.500 1 3.500 3v2.500c0 1.300 1 2.500 2.500 2.500-1.500 0-2.500 1.200-2.500 2.500V16c0 2-1 3-3.500 3" transform="translate(-4 0)"/>',
    json: '<path d="M8 4C6 4 5 5 5 7v2c0 1-1 2-2 3 1 1 2 2 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 2 2 3-1 1-2 2-2 3v2c0 2-1 3-3 3"/>',
    case: '<text x="12" y="17" text-anchor="middle" font-size="13" font-weight="700" stroke="none" fill="currentColor" font-family="Instrument Sans, system-ui, sans-serif">Aa</text>',
    base64: '<path d="M5 8h13l-3.500-3.500M19 16H6l3.500 3.500"/>',
    url: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    html: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14"/>',
    uuid: '<path d="M9 4L7 20M17 4l-2 16M4 9h16M3 15h16"/>',
    passgen: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
    timestamp: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    color: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
    password: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>',
    moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',
    paste: '<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    sample: '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    swap: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/>',
    eye: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.600 6.200A9.800 9.800 0 0 1 12 6c6.500 0 10 6 10 6a17 17 0 0 1-3.200 3.900M6.500 7.700A16.600 16.600 0 0 0 2 12s3.500 6 10 6a9.900 9.900 0 0 0 4-.8"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.500-3.500L4 9M4 5v4h4M4 13a8 8 0 0 0 14.500 3.500L20 15M20 19v-4h-4"/>'
  };
  const icon = (name, size = 18) =>
    `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  /* ---------- Helpers ---------- */
  const textEnc = new TextEncoder();
  const textDec = new TextDecoder("utf-8", { fatal: true });

  const toBase64 = (s) => {
    const bytes = textEnc.encode(s);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };
  const fromBase64 = (s) => {
    let c = s.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(c) || c.length % 4 === 1) throw new Error("This isn't valid Base64. Check for stray characters or a missing part.");
    c = c.padEnd(Math.ceil(c.length / 4) * 4, "=");
    const bin = atob(c);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    try { return textDec.decode(bytes); }
    catch (e) { throw new Error("These bytes decode, but they aren't readable UTF-8 text."); }
  };

  const sortObject = (v) => {
    if (Array.isArray(v)) return v.map(sortObject);
    if (v && typeof v === "object") return Object.keys(v).sort().reduce((acc, k) => (acc[k] = sortObject(v[k]), acc), {});
    return v;
  };
  const jsonError = (e, src) => {
    let msg = String(e.message || "Could not parse this JSON.");
    const m = msg.match(/position (\d+)/);
    if (m && !/line \d+/.test(msg)) {
      const pos = +m[1], before = src.slice(0, pos);
      msg += ` (line ${before.split("\n").length}, column ${pos - before.lastIndexOf("\n")})`;
    }
    return msg;
  };
  const highlightJson = (value) => {
    if (value.length > 300000) return null;
    const token = /("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(true|false|null)/g;
    let out = "", last = 0, m;
    while ((m = token.exec(value)) !== null) {
      out += esc(value.slice(last, m.index));
      const cls = m[1] ? "t-key" : m[2] ? "t-str" : m[3] ? "t-num" : "t-lit";
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = token.lastIndex;
    }
    return out + esc(value.slice(last));
  };

  const randomIndex = (max) => {
    const limit = Math.floor(4294967296 / max) * max, buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % max;
  };

  const words = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_\-./]+/g, " ").match(/[\p{L}\p{N}]+/gu) || [];
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  const perLine = (s, fn) => s.split("\n").map(fn).join("\n");

  const toHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0, s = 0; const l = (max + min) / 2;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  };
  const luminance = (r, g, b) => {
    const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const grade = (r) => (r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA large text" : "Fails");

  const relativeTime = (ms) => {
    const diff = (ms - Date.now()) / 1000, abs = Math.abs(diff);
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    const steps = [[60, "second", 1], [3600, "minute", 60], [86400, "hour", 3600], [2592000, "day", 86400], [31536000, "month", 2592000], [Infinity, "year", 31536000]];
    for (const [limit, unit, size] of steps) if (abs < limit) return rtf.format(Math.round(diff / size), unit);
    return "";
  };

  const CHARSETS = { upper: "ABCDEFGHJKLMNPQRSTUVWXYZ", lower: "abcdefghijkmnopqrstuvwxyz", number: "23456789", symbol: "!@#$%^&*()-_=+[]{}?" };

  /* ---------- Tool definitions ---------- */
  const TOOLS = [
    {
      id: "json", group: "Format", name: "JSON formatter", short: "JSON", icon: "json", ext: "json",
      desc: "Format, validate, minify and sort the keys of JSON.",
      ph: "Paste JSON here", empty: "Paste JSON to format and validate it.", errTitle: "Invalid JSON",
      keywords: "format validate minify pretty print sort keys",
      sample: () => '{ "name": "DevKit", "version": 2, "features": ["format", "validate"], "free": true }',
      opts: [
        { id: "mode", type: "seg", label: "Output", def: "pretty", choices: [["pretty", "Pretty"], ["minify", "Minify"]] },
        { id: "sort", type: "toggle", label: "Sort keys", def: false }
      ],
      run(v, o) {
        let parsed;
        const source = v.replace(/^\uFEFF/, "").trim();
        try { parsed = JSON.parse(source); } catch (e) { throw new Error(jsonError(e, source)); }
        if (o.sort) parsed = sortObject(parsed);
        const text = o.mode === "minify" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
        return { text, html: highlightJson(text), status: o.mode === "minify" ? "Valid JSON, minified" : "Valid JSON, formatted" };
      }
    },
    {
      id: "case", group: "Format", name: "Text case converter", short: "Case", icon: "case",
      desc: "Change text to upper, lower, title, camel, snake or kebab case.",
      ph: "Type or paste text", empty: "Type or paste text to change its case.", errTitle: "Can't convert this text",
      keywords: "uppercase lowercase title camel snake kebab constant",
      sample: () => "hello from devkit",
      opts: [
        {
          id: "mode", type: "seg", label: "Case", def: "title",
          choices: [["upper", "UPPER"], ["lower", "lower"], ["title", "Title"], ["sentence", "Sentence"], ["camel", "camelCase"], ["snake", "snake_case"], ["kebab", "kebab-case"], ["constant", "CONSTANT_CASE"], ["alt", "aLtErNaTe"]]
        }
      ],
      run(v, o) {
        let r = v;
        switch (o.mode) {
          case "upper": r = v.toUpperCase(); break;
          case "lower": r = v.toLowerCase(); break;
          case "title": r = v.toLowerCase().replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()); break;
          case "sentence": r = v.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()); break;
          case "camel": r = perLine(v, (l) => words(l).map((w, i) => (i ? cap(w) : w.toLowerCase())).join("")); break;
          case "snake": r = perLine(v, (l) => words(l).map((w) => w.toLowerCase()).join("_")); break;
          case "kebab": r = perLine(v, (l) => words(l).map((w) => w.toLowerCase()).join("-")); break;
          case "constant": r = perLine(v, (l) => words(l).map((w) => w.toUpperCase()).join("_")); break;
          case "alt": r = Array.from(v).map((c, i) => (i % 2 ? c.toLowerCase() : c.toUpperCase())).join(""); break;
        }
        return { text: r, status: "Converted" };
      }
    },
    {
      id: "base64", group: "Encode", name: "Base64 converter", short: "Base64", icon: "base64",
      desc: "Encode text to Base64 or decode Base64 back to text.",
      ph: "Type or paste text", empty: "Paste text or Base64 to convert it.", errTitle: "Can't decode this Base64",
      keywords: "encode decode binary text utf-8",
      sample: (o) => (o.mode === "decode" ? "SGVsbG8sIGRldmVsb3BlciE=" : "Hello, developer!"),
      opts: [{ id: "mode", type: "seg", label: "Action", def: "encode", choices: [["encode", "Encode"], ["decode", "Decode"]] }],
      run(v, o) {
        return { text: o.mode === "decode" ? fromBase64(v) : toBase64(v), status: o.mode === "decode" ? "Decoded" : "Encoded" };
      }
    },
    {
      id: "url", group: "Encode", name: "URL encoder", short: "URL", icon: "url",
      desc: "Encode or decode URL components and full URLs.",
      ph: "Paste a URL or text", empty: "Paste a URL or text to encode or decode it.", errTitle: "Can't process this text",
      keywords: "percent encode decode uri component query string",
      sample: (o) => (o.mode === "decode" ? "hello%20world%26more%3Dtext" : "https://example.com/search?q=hello world&lang=en"),
      opts: [{ id: "mode", type: "seg", label: "Action", def: "component", choices: [["component", "Encode part"], ["full", "Encode full URL"], ["decode", "Decode"]] }],
      run(v, o) {
        try {
          const text = o.mode === "decode" ? decodeURIComponent(v.replace(/\+/g, "%20")) : o.mode === "full" ? encodeURI(v) : encodeURIComponent(v);
          return { text, status: o.mode === "decode" ? "Decoded" : "Encoded" };
        } catch (e) {
          throw new Error(o.mode === "decode" ? "This text has a broken % sequence, so it can't be decoded." : "This text has an unpaired surrogate character that can't be encoded.");
        }
      }
    },
    {
      id: "html", group: "Encode", name: "HTML entity tool", short: "HTML", icon: "html",
      desc: "Escape special characters to HTML entities, or decode them.",
      ph: "Paste HTML or text", empty: "Paste HTML to escape it, or entities to decode them.", errTitle: "Can't process this text",
      keywords: "escape unescape entities ampersand angle brackets",
      sample: (o) => (o.mode === "decode" ? "&lt;section class=&quot;hero&quot;&gt;Hello &amp; welcome&lt;/section&gt;" : '<section class="hero">Hello & welcome</section>'),
      opts: [{ id: "mode", type: "seg", label: "Action", def: "escape", choices: [["escape", "Escape"], ["decode", "Decode"]] }],
      run(v, o) {
        if (o.mode === "decode") { const el = document.createElement("textarea"); el.innerHTML = v; return { text: el.value, status: "Decoded" }; }
        return { text: esc(v), status: "Escaped" };
      }
    },
    {
      id: "htmlgen", group: "Generate", name: "HTML page generator", short: "HTML Page", icon: "html", ext: "html",
      desc: "Turn plain text into a complete, ready-to-use HTML page.",
      ph: "Type the text you want on your page", empty: "Enter some text to generate a complete HTML page.", errTitle: "Can't generate this page",
      keywords: "html generator create page website markup boilerplate",
      sample: () => "Hello, welcome to my website!",
      opts: [
        { id: "title", type: "text", label: "Page title", def: "My First Website", placeholder: "My First Website" }
      ],
      run(v, o) {
        const title = String(o.title || "My First Website").trim() || "My First Website";
        const content = esc(v).replace(/\r\n?/g, "\n").split("\n").map((line) => line ? `    <p>${line}</p>` : "    <br>").join("\n");
        const text = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 48px auto; padding: 0 20px; line-height: 1.6; }
    h1 { color: #2563eb; }
  </style>
</head>
<body>
  <h1>${esc(title)}</h1>
${content}
</body>
</html>`;
        return { text, status: "HTML page generated", stats: "Ready to save as an .html file" };
      }
    },
    {
      id: "uuid", group: "Generate", name: "UUID generator", short: "UUID", icon: "uuid", gen: true,
      desc: "Create random version 4 UUIDs. Click one to copy it.",
      empty: "Press Generate to create UUIDs.", errTitle: "Can't generate UUIDs",
      keywords: "guid identifier unique random v4",
      opts: [
        { id: "count", type: "range", label: "How many", def: 5, min: 1, max: 50 },
        { id: "prefix", type: "text", label: "Prefix", def: "", placeholder: "Optional" }
      ],
      run(_, o) {
        if (!window.crypto || !crypto.randomUUID) throw new Error("This browser can't generate UUIDs. Try a recent version of Chrome, Safari or Firefox.");
        const count = Math.min(50, Math.max(1, Number(o.count) || 1)), prefix = String(o.prefix || "").trim();
        const list = Array.from({ length: count }, () => (prefix ? prefix + "-" : "") + crypto.randomUUID());
        return { kind: "list", rows: list, text: list.join("\n"), status: "Generated on this device", stats: plural(count, "UUID") };
      }
    },
    {
      id: "passgen", group: "Generate", name: "Password generator", short: "Password", icon: "passgen", gen: true,
      desc: "Generate a strong random password with the character types you choose.",
      empty: "Press Generate to create a password.", errTitle: "Pick at least one character type",
      keywords: "random secure strong generate",
      opts: [
        { id: "length", type: "range", label: "Length", def: 20, min: 8, max: 64 },
        { id: "upper", type: "toggle", label: "A–Z", def: true },
        { id: "lower", type: "toggle", label: "a–z", def: true },
        { id: "number", type: "toggle", label: "0–9", def: true },
        { id: "symbol", type: "toggle", label: "Symbols", def: true }
      ],
      run(_, o) {
        const pools = ["upper", "lower", "number", "symbol"].filter((k) => o[k]).map((k) => CHARSETS[k]);
        if (!pools.length) throw new Error("Turn on at least one character type to generate a password.");
        const len = Math.min(64, Math.max(8, Number(o.length) || 20)), all = pools.join("");
        const chars = pools.map((p) => p[randomIndex(p.length)]);
        while (chars.length < len) chars.push(all[randomIndex(all.length)]);
        for (let i = chars.length - 1; i > 0; i--) { const j = randomIndex(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
        const bits = Math.round(len * Math.log2(all.length));
        return { kind: "pass", text: chars.join(""), status: "Generated on this device", stats: `${len} characters, about ${bits} bits` };
      }
    },
    {
      id: "timestamp", group: "Inspect", name: "Unix timestamp", short: "Timestamp", icon: "timestamp", compact: true,
      desc: "Turn a Unix timestamp into a date, or a date into a timestamp.",
      ph: "1765766640 or 2026-12-15 10:30", empty: "Enter a Unix timestamp or a date to convert it.", errTitle: "Unrecognized time",
      keywords: "epoch seconds milliseconds date time iso utc",
      sample: () => String(Math.floor(Date.now() / 1000)),
      opts: [{ id: "unit", type: "seg", label: "Timestamp unit", def: "auto", choices: [["auto", "Auto"], ["s", "Seconds"], ["ms", "Milliseconds"]] }],
      run(v, o) {
        const s = v.trim();
        let ms, note;
        if (/^-?\d+(\.\d+)?$/.test(s)) {
          const n = Number(s), unit = o.unit === "auto" ? (Math.abs(n) >= 1e11 ? "ms" : "s") : o.unit;
          ms = unit === "ms" ? n : n * 1000;
          note = unit === "ms" ? "Read as milliseconds" : "Read as seconds";
        } else {
          ms = Date.parse(s);
          if (Number.isNaN(ms)) throw new Error("Enter a Unix timestamp like 1765766640, or a date like 2026-12-15 10:30.");
          note = "Read as a date";
        }
        const d = new Date(ms);
        if (Number.isNaN(d.getTime())) throw new Error("That value is outside the range of dates a browser can show.");
        const rows = [
          ["Local", d.toLocaleString(undefined, { dateStyle: "full", timeStyle: "long" })],
          ["UTC", d.toUTCString()],
          ["ISO 8601", d.toISOString()],
          ["Unix seconds", String(Math.floor(ms / 1000))],
          ["Unix ms", String(Math.round(ms))],
          ["Relative", relativeTime(ms)]
        ];
        return { kind: "rows", rows, text: rows.map((r) => r[0] + ": " + r[1]).join("\n"), status: note, stats: plural(rows.length, "format") };
      }
    },
    {
      id: "color", group: "Inspect", name: "Color studio", short: "Color", icon: "color", compact: true,
      desc: "Convert a color between HEX, RGB and HSL, and check text contrast.",
      ph: "#FFD21F or 255, 210, 31", empty: "Enter a HEX or RGB color, or press Pick.", errTitle: "Unrecognized color",
      keywords: "hex rgb hsl contrast wcag accessibility picker",
      sample: () => "#FFD21F",
      opts: [],
      run(v) {
        const s = v.trim();
        let r, g, b, m;
        if ((m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i))) {
          let hex = m[1]; if (hex.length === 3) hex = Array.from(hex).map((c) => c + c).join("");
          r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16);
        } else if ((m = s.match(/^(?:rgb\(\s*)?(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)?$/i)) && [m[1], m[2], m[3]].every((n) => +n <= 255)) {
          r = +m[1]; g = +m[2]; b = +m[3];
        } else {
          throw new Error("Enter a HEX color like #FFD21F, or an RGB value like 255, 210, 31.");
        }
        const hex = "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase();
        const [h, sat, l] = toHsl(r, g, b), lum = luminance(r, g, b);
        const cw = contrast(lum, 1), cb = contrast(lum, 0);
        const rows = [
          ["HEX", hex],
          ["RGB", `rgb(${r}, ${g}, ${b})`],
          ["HSL", `hsl(${h}, ${sat}%, ${l}%)`],
          ["White text", `${cw.toFixed(2)} : 1  ${grade(cw)}`, false],
          ["Black text", `${cb.toFixed(2)} : 1  ${grade(cb)}`, false]
        ];
        return {
          kind: "rows", rows, swatch: { hex, ink: cw >= cb ? "#FFFFFF" : "#000000" },
          text: rows.slice(0, 3).map((x) => x[0] + ": " + x[1]).join("\n"), status: "Color converted", stats: hex
        };
      }
    },
    {
      id: "password", group: "Inspect", name: "Password strength", short: "Strength", icon: "password", secret: true, compact: true,
      desc: "Check how strong a password is. It stays on this device.",
      ph: "Enter a password to check", empty: "Enter a password to see how strong it is.", errTitle: "Can't check this password",
      keywords: "checker strength security entropy",
      sample: () => "DevKit!2026",
      opts: [],
      run(v) {
        const checks = [
          ["At least 12 characters", v.length >= 12],
          ["Lowercase letters", /[a-z]/.test(v)],
          ["Uppercase letters", /[A-Z]/.test(v)],
          ["Numbers", /[0-9]/.test(v)],
          ["Symbols", /[^A-Za-z0-9]/.test(v)]
        ];
        const score = checks.filter((c) => c[1]).length, label = ["Very weak", "Weak", "Fair", "Good", "Strong", "Very strong"][score];
        const text = `Strength: ${label} (${score}/5)\nLength: ${v.length} characters\n` + checks.map((c) => (c[1] ? "✓ " : "○ ") + c[0]).join("\n");
        return { kind: "strength", score, label, checks, text, status: label + ", checked on this device", stats: plural(v.length, "character") };
      }
    }
  ];

  const byId = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

  /* ---------- State ---------- */
  const field = $("#field"), secret = $("#secret"), readout = $("#readout"), panes = $("#panes");
  const optionsEl = $("#options"), statusEl = $("#status"), statusText = $("#status-text"), statsEl = $("#stats");
  const nativeColor = $("#color-native");
  let current = null, last = { text: "" }, copyVals = [];
  const state = {}, drafts = {};

  const defaultsOf = (t) => Object.fromEntries((t.opts || []).map((o) => [o.id, o.def]));
  const sampleOf = (t, o) => (t.sample ? t.sample(o || state[t.id] || {}) : "");
  const active = () => (current && current.secret ? secret : field);
  const getValue = () => active().value;
  const setValue = (v) => { active().value = v; };

  /* ---------- Rendering ---------- */
  const textStats = (text) => {
    const lines = text ? text.split("\n").length : 0, bytes = textEnc.encode(text).length;
    return `${plural(lines, "line")}, ${bytes < 1024 ? bytes + " B" : (bytes / 1024).toFixed(1) + " KB"}`;
  };

  const setStatus = (kind, text, stats) => {
    statusEl.className = "status" + (kind ? " st-" + kind : "");
    statusText.textContent = text;
    statsEl.textContent = stats || "";
  };
  const syncResultButtons = () => $$("[data-needs-result]").forEach((b) => { b.disabled = !last.text; });

  const rowsHTML = (rows, plain) => {
    const body = rows.map((row) => {
      const k = plain ? "" : row[0], v = plain ? row : row[1], copyable = plain ? true : row[2] !== false;
      if (!copyable) return `<div class="row"><span class="row-k">${esc(k)}</span><span class="row-v">${esc(v)}</span><span></span></div>`;
      copyVals.push({ label: k, value: String(v) });
      const idx = copyVals.length - 1;
      return `<button type="button" class="row${plain ? " row-plain" : ""}" data-copy="${idx}" aria-label="Copy ${esc(k || v)}">${plain ? "" : `<span class="row-k">${esc(k)}</span>`}<span class="row-v">${esc(v)}</span><span class="row-ic">${icon("copy", 16)}</span></button>`;
    }).join("");
    return `<div class="rows">${body}</div>`;
  };

  const passHTML = (pw) => {
    copyVals.push({ label: "Password", value: pw });
    const chars = Array.from(pw).map((c) => (/[0-9]/.test(c) ? `<span class="t-num">${c}</span>` : /[a-zA-Z]/.test(c) ? esc(c) : `<span class="t-lit">${esc(c)}</span>`)).join("");
    return `<button type="button" class="bigpass" data-copy="0" aria-label="Copy password">${chars}</button><p class="note">Digits and symbols are tinted so look-alike characters are easy to tell apart. Click the password to copy it.</p>`;
  };

  const strengthHTML = (r) => {
    const segs = Array.from({ length: 5 }, (_, i) => `<i class="${i < r.score ? "on" : ""}"></i>`).join("");
    const list = r.checks.map((c) => `<li class="${c[1] ? "pass" : ""}"><span class="mk">${c[1] ? icon("check", 12) : ""}</span>${esc(c[0])}</li>`).join("");
    return `<div data-level="${r.score}"><div class="strength-top"><span class="strength-label">${esc(r.label)}</span><span class="strength-score">${r.score} of 5</span></div><div class="meter">${segs}</div><ul class="checks">${list}</ul><p class="note">Longer is stronger. Use a unique password for every account.</p></div>`;
  };

  const showResult = (res, fresh) => {
    last = { text: res.text || "" };
    copyVals = [];
    let html;
    if (res.kind === "rows") {
      const sw = res.swatch ? `<div class="swatch" style="background:${res.swatch.hex};color:${res.swatch.ink}">${esc(res.swatch.hex)}</div>` : "";
      html = sw + rowsHTML(res.rows, false);
    } else if (res.kind === "list") html = rowsHTML(res.rows, true);
    else if (res.kind === "pass") html = passHTML(res.text);
    else if (res.kind === "strength") html = strengthHTML(res);
    else html = `<pre class="out">${res.html || esc(res.text)}</pre>`;
    readout.innerHTML = html;
    if (fresh) { readout.classList.remove("fresh"); void readout.offsetWidth; readout.classList.add("fresh"); }
    setStatus("ok", res.status || "Done", res.stats || textStats(res.text || ""));
    syncResultButtons();
  };

  const showEmpty = () => {
    last = { text: "" }; copyVals = [];
    readout.innerHTML = `<div class="empty"><div class="empty-ic">${icon(current.icon, 22)}</div><p class="empty-t">Nothing to show yet</p><p class="empty-d">${esc(current.empty)}</p></div>`;
    setStatus("", "Ready", "");
    syncResultButtons();
  };

  const showError = (e) => {
    last = { text: "" }; copyVals = [];
    const msg = (e && e.message) || "Something went wrong.";
    readout.innerHTML = `<div class="err"><span class="err-ic" aria-hidden="true">!</span><div><p class="err-t">${esc(current.errTitle || "Can't process this input")}</p><p class="err-d">${esc(msg)}</p></div></div>`;
    setStatus("err", current.errTitle || "Error", "");
    syncResultButtons();
  };

  const run = (opts = {}) => {
    const t = current;
    try {
      const v = getValue();
      if (!t.gen && !v.trim()) { showEmpty(); return; }
      const res = t.run(v, state[t.id]);
      if (!res) { showEmpty(); return; }
      showResult(res, opts.fresh);
    } catch (e) { showError(e); }
  };

  let timer = 0;
  const schedule = () => { clearTimeout(timer); timer = setTimeout(() => run(), 140); };

  /* ---------- Options ---------- */
  const optionHTML = (t, o) => {
    const val = state[t.id][o.id];
    if (o.type === "seg") {
      const items = o.choices.map(([v, l]) => `<label><input type="radio" name="${t.id}-${o.id}" data-opt="${o.id}" value="${esc(v)}"${v === val ? " checked" : ""}><span>${esc(l)}</span></label>`).join("");
      return `<div class="opt"><span class="opt-label" id="lb-${o.id}">${esc(o.label)}</span><div class="seg" role="radiogroup" aria-labelledby="lb-${o.id}">${items}</div></div>`;
    }
    if (o.type === "toggle") return `<label class="tog"><input type="checkbox" role="switch" data-opt="${o.id}"${val ? " checked" : ""}><span class="track"></span><span class="tog-label">${esc(o.label)}</span></label>`;
    if (o.type === "range") {
      const p = ((val - o.min) / (o.max - o.min)) * 100;
      return `<label class="opt"><span class="opt-label">${esc(o.label)}</span><input class="range" type="range" data-opt="${o.id}" min="${o.min}" max="${o.max}" value="${val}" style="--p:${p}%"><output class="range-out">${val}</output></label>`;
    }
    if (o.type === "text") return `<label class="opt"><span class="opt-label">${esc(o.label)}</span><input class="mini" type="text" data-opt="${o.id}" value="${esc(val)}" placeholder="${esc(o.placeholder || "")}" autocomplete="off" spellcheck="false"></label>`;
    return "";
  };

  const buildOptions = (t) => {
    let html = (t.opts || []).map((o) => optionHTML(t, o)).join("");
    if (t.gen) html += `<button type="button" class="btn btn-primary btn-sm gen-btn" data-action="run"><span class="ic-slot">${icon("refresh", 16)}</span><span class="lbl">Generate</span></button>`;
    optionsEl.innerHTML = html;
  };

  const onOptionChange = (e) => {
    const el = e.target, id = el.dataset && el.dataset.opt;
    if (!id) return;
    if (e.type === "change") return; /* "input" already fires for every control, including text as you type */
    const t = current, st = state[t.id];
    const prevSample = sampleOf(t, st);
    st[id] = el.type === "checkbox" ? el.checked : el.type === "range" ? Number(el.value) : el.value;
    if (el.type === "range") {
      const min = +el.min, max = +el.max;
      el.style.setProperty("--p", ((el.value - min) / (max - min)) * 100 + "%");
      const out = el.parentElement.querySelector("output"); if (out) out.textContent = el.value;
    }
    if (!t.gen && t.sample && getValue() === prevSample) setValue(sampleOf(t, st));
    if (el.type === "text") schedule(); else run({ fresh: t.gen });
  };
  optionsEl.addEventListener("input", onOptionChange);
  optionsEl.addEventListener("change", onOptionChange);

  /* ---------- Tool selection ---------- */
  const nav = $("#tools-nav");
  const buildNav = () => {
    const groups = Array.from(new Set(TOOLS.map((t) => t.group)));
    nav.innerHTML = groups.map((g) => `<div class="nav-group"><div class="nav-title">${g}</div>${TOOLS.filter((t) => t.group === g).map((t) =>
      `<button type="button" class="nav-item" data-tool="${t.id}"><span class="nav-ic">${icon(t.icon, 18)}</span><span class="nav-name">${esc(t.name)}</span><span class="nav-short">${esc(t.short)}</span></button>`).join("")}</div>`).join("");
  };

  const isMobile = () => matchMedia("(max-width: 899px)").matches;

  const select = (id, o = {}) => {
    const t = byId[id] || TOOLS[0];
    if (current && !current.secret && !current.gen) drafts[current.id] = field.value;
    current = t;
    if (!state[t.id]) state[t.id] = defaultsOf(t);
    store.set("devkit:tool", t.id);
    if (o.push !== false && location.hash.slice(1) !== t.id) history.replaceState(null, "", "#" + t.id);

    $$(".nav-item").forEach((b) => { const on = b.dataset.tool === t.id; if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (isMobile()) { const chip = $(`.nav-item[data-tool="${t.id}"]`); if (chip) chip.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }

    $("#tool-title").textContent = t.name;
    $("#tool-desc").textContent = t.desc;
    document.title = `${t.name} · DevKit`;
    buildOptions(t);

    if (t.gen) panes.setAttribute("data-noinput", ""); else panes.removeAttribute("data-noinput");
    if (t.compact) panes.setAttribute("data-compact", ""); else panes.removeAttribute("data-compact");
    field.hidden = !!t.secret; secret.hidden = !t.secret;
    secret.type = "password"; setRevealUI(false);
    field.placeholder = t.ph || ""; secret.placeholder = t.ph || "";
    setValue(t.gen ? "" : t.secret ? sampleOf(t) : drafts[t.id] != null ? drafts[t.id] : sampleOf(t));

    $("#b-paste").hidden = !!t.gen;
    $("#b-sample").hidden = !t.sample || !!t.gen;
    $("#b-clear").hidden = !!t.gen;
    $("#b-swap").hidden = !!t.gen;
    $("#b-now").hidden = t.id !== "timestamp";
    $("#b-pick").hidden = t.id !== "color";
    $("#b-reveal").hidden = !t.secret;

    const dock = $("#dock-main");
    if (t.gen) { dock.dataset.action = "run"; dock.querySelector(".ic-slot").innerHTML = icon("refresh", 18); dock.querySelector(".lbl").textContent = "Generate"; }
    else { dock.dataset.action = "paste"; dock.querySelector(".ic-slot").innerHTML = icon("paste", 18); dock.querySelector(".lbl").textContent = "Paste"; }

    ["#tool-head", "#options", "#panes"].forEach((s) => { const el = $(s); el.classList.remove("fresh"); void el.offsetWidth; el.classList.add("fresh"); });
    readout.scrollTop = 0;
    run({ fresh: false });
    if (o.focus && matchMedia("(hover: hover)").matches && !t.gen) active().focus({ preventScroll: true });
  };

  nav.addEventListener("click", (e) => { const b = e.target.closest(".nav-item"); if (b) select(b.dataset.tool, { focus: true }); });
  window.addEventListener("hashchange", () => { const id = location.hash.slice(1); if (byId[id] && (!current || current.id !== id)) select(id, { push: false }); });

  /* ---------- Clipboard, toast ---------- */
  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-100px;opacity:0";
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand("copy"); ta.remove(); return ok;
      } catch (err) { return false; }
    }
  };

  const toastEl = $("#toast"); let toastTimer = 0;
  const toast = (msg, good = true) => {
    toastEl.innerHTML = (good ? icon("check", 16) : "") + `<span>${esc(msg)}</span>`;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1900);
  };

  const flash = (btn) => {
    const lbl = btn.querySelector(".lbl"), slot = btn.querySelector(".ic-slot");
    if (!lbl || btn.classList.contains("done")) return;
    const oldText = lbl.textContent, oldIcon = slot.innerHTML;
    btn.classList.add("done"); lbl.textContent = "Copied"; slot.innerHTML = icon("check", 16);
    setTimeout(() => { btn.classList.remove("done"); lbl.textContent = oldText; slot.innerHTML = oldIcon; }, 1500);
  };

  /* ---------- Actions ---------- */
  const setRevealUI = (shown) => {
    const b = $("#b-reveal"); if (!b) return;
    b.querySelector(".ic-slot").innerHTML = icon(shown ? "eyeoff" : "eye", 16);
    b.querySelector(".lbl").textContent = shown ? "Hide" : "Show";
    b.setAttribute("aria-label", shown ? "Hide password" : "Show password");
  };

  const actions = {
    async copy(btn) {
      if (!last.text) return;
      const ok = await copyText(last.text);
      if (ok) { toast("Copied to clipboard"); flash(btn); } else toast("Couldn't copy. Select the text and copy it manually.", false);
    },
    async paste() {
      try {
        const text = await navigator.clipboard.readText();
        if (!text) { toast("The clipboard is empty.", false); return; }
        setValue(text); run({ fresh: true }); toast("Pasted from clipboard");
      } catch (e) { toast("Couldn't read the clipboard. Paste into the input instead.", false); active().focus(); }
    },
    clear() { setValue(""); run(); active().focus(); },
    sample() { setValue(sampleOf(current)); run({ fresh: true }); },
    download() {
      if (!last.text) return;
      const blob = new Blob([last.text], { type: "text/plain;charset=utf-8" }), url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = `${current.id}-result.${current.ext || "txt"}`;
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      toast("Download started");
    },
    swap() { if (!last.text) return; setValue(last.text); run({ fresh: true }); toast("Result moved to the input"); },
    now() { const unitMs = state.timestamp && state.timestamp.unit === "ms"; setValue(String(unitMs ? Date.now() : Math.floor(Date.now() / 1000))); run({ fresh: true }); },
    pick() { try { nativeColor.click(); } catch (e) { /* ignored */ } },
    reveal() { const show = secret.type === "password"; secret.type = show ? "text" : "password"; setRevealUI(show); },
    run() { run({ fresh: true }); }
  };

  document.addEventListener("click", async (e) => {
    const row = e.target.closest("[data-copy]");
    if (row) {
      const item = copyVals[+row.dataset.copy];
      if (!item) return;
      const ok = await copyText(item.value);
      toast(ok ? (item.label ? `${item.label} copied` : "Copied") : "Couldn't copy. Select the text and copy it manually.", ok);
      return;
    }
    const btn = e.target.closest("[data-action]");
    if (btn && actions[btn.dataset.action]) actions[btn.dataset.action](btn);
  });

  nativeColor.addEventListener("input", () => { setValue(nativeColor.value.toUpperCase()); run({ fresh: true }); });
  [field, secret].forEach((el) => {
    el.addEventListener("input", schedule);
    el.addEventListener("focus", () => { if (current && !current.gen && el.value && el.value === sampleOf(current)) el.select(); });
  });

  /* ---------- Search palette ---------- */
  const pal = $("#palette"), palInput = $("#pal-input"), palList = $("#pal-list");
  let palItems = [], palIdx = 0, returnFocus = null;

  const renderPalette = () => {
    const q = palInput.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    palItems = TOOLS.filter((t) => { const hay = `${t.name} ${t.desc} ${t.group} ${t.keywords || ""}`.toLowerCase(); return q.every((w) => hay.includes(w)); });
    palIdx = Math.min(palIdx, Math.max(0, palItems.length - 1));
    palList.innerHTML = palItems.length
      ? palItems.map((t, i) => `<button type="button" class="pal-item" role="option" id="pal-${t.id}" data-i="${i}" aria-selected="${i === palIdx}"><span class="pal-ic">${icon(t.icon, 18)}</span><span class="pal-text"><span class="pal-name">${esc(t.name)}</span><span class="pal-desc">${esc(t.desc)}</span></span><span class="pal-group">${esc(t.group)}</span></button>`).join("")
      : `<div class="pal-none">No tool matches "${esc(palInput.value)}".</div>`;
  };
  const movePalette = (d) => {
    if (!palItems.length) return;
    palIdx = (palIdx + d + palItems.length) % palItems.length;
    $$(".pal-item", palList).forEach((b, i) => b.setAttribute("aria-selected", i === palIdx));
    const sel = $$(".pal-item", palList)[palIdx]; if (sel) sel.scrollIntoView({ block: "nearest" });
  };
  const openPalette = () => { returnFocus = document.activeElement; pal.hidden = false; palInput.value = ""; palIdx = Math.max(0, TOOLS.indexOf(current)); renderPalette(); palInput.focus(); };
  const closePalette = () => { pal.hidden = true; if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true }); };
  const choosePalette = (i) => { const t = palItems[i]; if (!t) return; pal.hidden = true; select(t.id, { focus: true }); };

  palInput.addEventListener("input", () => { palIdx = 0; renderPalette(); });
  palInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); movePalette(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); movePalette(-1); }
    else if (e.key === "Enter") { e.preventDefault(); choosePalette(palIdx); }
    else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
    else if (e.key === "Tab") e.preventDefault();
  });
  palList.addEventListener("click", (e) => { const b = e.target.closest(".pal-item"); if (b) choosePalette(+b.dataset.i); });
  palList.addEventListener("mousemove", (e) => { const b = e.target.closest(".pal-item"); if (b && +b.dataset.i !== palIdx) { palIdx = +b.dataset.i; $$(".pal-item", palList).forEach((x, i) => x.setAttribute("aria-selected", i === palIdx)); } });
  pal.addEventListener("mousedown", (e) => { if (e.target === pal) closePalette(); });
  $("#open-palette").addEventListener("click", openPalette);

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? openPalette() : closePalette(); return; }
    if (e.key === "/" && !typing && pal.hidden) { e.preventDefault(); openPalette(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && pal.hidden) { e.preventDefault(); run({ fresh: true }); }
  });

  /* ---------- Theme ---------- */
  const themeBtn = $("#theme-btn");
  const updateThemeUI = () => {
    const light = document.documentElement.dataset.theme === "light";
    themeBtn.innerHTML = icon(light ? "moon" : "sun", 18);
    themeBtn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", light ? "#E6E8EC" : "#111215");
  };
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next; store.set("devkit:theme", next); updateThemeUI();
  });

  /* ---------- Start ---------- */
  $$("[data-icon]").forEach((el) => { el.innerHTML = icon(el.dataset.icon, +el.dataset.size || 16); });
  $("#year").textContent = new Date().getFullYear();
  $("#kbd-hint").textContent = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘ K" : "Ctrl K";
  updateThemeUI();
  buildNav();
  const startId = location.hash.slice(1);
  select(byId[startId] ? startId : byId[store.get("devkit:tool")] ? store.get("devkit:tool") : "json", { push: !!byId[startId] ? false : true });
})();