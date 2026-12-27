import { ARCHETYPES, ARCHETYPE_ORDER, ANIMAL_IMAGES, DUO_CHEMISTRY } from "./data.js";

export function trackEvent(eventName, params = {}) {
  try {
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }
  } catch {
    // Analytics optional
  }
}

export function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeName(raw = "") {
  return String(raw)
    .replace(/[\r\n\t~]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20);
}

export function generateCid() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  try {
    const arr = new Uint8Array(6);
    window.crypto.getRandomValues(arr);
    for (let i = 0; i < 6; i++) {
      out += chars[arr[i] % chars.length];
    }
  } catch {
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return out;
}

function bytesToBase64Url(bytes) {
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(b64) {
  const norm = b64.replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm.length % 4 === 0 ? "" : "=".repeat(4 - (norm.length % 4));
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

/**
 * Compact URL-safe challenge payload:
 * v1~<archIdx>~<p>,<w>,<pw>,<e>~<q0..q5>~<cid>~<name>
 */
export function encodeChallengePayload({ name, archetypeId, dims, picks, cid }) {
  const safeName = sanitizeName(name) || "Your Friend";
  const archIdx = Math.max(0, ARCHETYPE_ORDER.indexOf(archetypeId));
  const dimStr = [
    Math.round(dims?.presence ?? 75),
    Math.round(dims?.warmth ?? 75),
    Math.round(dims?.power ?? 75),
    Math.round(dims?.expressiveness ?? 75)
  ].join(",");
  const pickStr = (picks || [0, 0, 0, 0, 0, 0])
    .slice(0, 6)
    .map((n) => {
      const v = Number(n);
      return Number.isInteger(v) && v >= 0 && v <= 3 ? String(v) : "0";
    })
    .join("");
  const safeCid = (cid || generateCid()).replace(/[^a-z0-9]/gi, "").slice(0, 8) || generateCid();
  const raw = `v1~${archIdx}~${dimStr}~${pickStr}~${safeCid}~${safeName}`;
  const bytes = new TextEncoder().encode(raw);
  return bytesToBase64Url(bytes);
}

export function decodeChallengePayload(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const bytes = base64UrlToBytes(token.trim());
    const raw = new TextDecoder().decode(bytes);
    const parts = raw.split("~");
    if (parts.length < 6 || parts[0] !== "v1") return null;

    const archIdx = Number(parts[1]);
    const archetypeId = ARCHETYPE_ORDER[archIdx];
    if (!archetypeId || !ARCHETYPES[archetypeId]) return null;

    const dArr = parts[2].split(",").map((x) => Number(x));
    const fallback = ARCHETYPES[archetypeId].targetProfile;
    const validDim = (val, fb) =>
      Number.isFinite(val) && val >= 20 && val <= 100 ? Math.round(val) : fb;
    const dims = {
      presence: validDim(dArr[0], fallback.presence),
      warmth: validDim(dArr[1], fallback.warmth),
      power: validDim(dArr[2], fallback.power),
      expressiveness: validDim(dArr[3], fallback.expressiveness)
    };

    const pickStr = parts[3];
    if (!/^[0-3]{6}$/.test(pickStr)) return null;
    const picks = pickStr.split("").map((ch) => Number(ch));

    const cid = parts[4].replace(/[^a-z0-9]/gi, "").slice(0, 8) || "shared";
    const name = sanitizeName(parts.slice(5).join("~")) || "Your Friend";

    return {
      name,
      archetypeId,
      archetype: ARCHETYPES[archetypeId],
      dims,
      picks,
      cid
    };
  } catch {
    return null;
  }
}

export function buildChallengeUrl(payload) {
  const token = encodeChallengePayload(payload);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://mycharismaquiz.com";
  return `${origin}/challenge?d=${encodeURIComponent(token)}`;
}

export function buildInviteCopy(name, url) {
  const cleanName = sanitizeName(name);
  const opener = cleanName
    ? `I just got my Charisma Animal 👀 Bet you can't guess what ${cleanName} would do in 6 awkward moments — take this 30s vibe check & unlock our duo chemistry:`
    : `I just got my Charisma Animal 👀 Bet you can't guess what I'd do in 6 awkward moments — take this 30s vibe check & unlock our duo chemistry:`;
  return `${opener} ${url}`;
}

export function getDuoPairKey(idA, idB) {
  return [idA, idB].sort().join("__");
}

export function getDuoChemistry(idA, idB) {
  const key = getDuoPairKey(idA, idB);
  return DUO_CHEMISTRY[key] || {
    key,
    title: "Magnetic Counterparts",
    chemistry: 88,
    vibeTag: "Balanced Social Duo",
    summary: "You bring complementary social instincts that naturally elevate conversations and rooms you share.",
    banter: "Put you two at the same table and the energy immediately shifts."
  };
}

export function renderAnimalImgHtml(archetypeId, { alt, loading = "eager", size = 132 } = {}) {
  const arch = ARCHETYPES[archetypeId];
  const src = ANIMAL_IMAGES[archetypeId] || "/assets/animals/panther.png";
  const label = alt || (arch ? `${arch.name} (${arch.styleName}) vintage emblem` : "Charisma animal emblem");
  return `<img class="animal-emblem-img" src="${src}" alt="${escapeHtml(label)}" width="${size}" height="${size}" loading="${loading}" decoding="async">`;
}

export function loadImageAsset(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(" ");
  let line = "";
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY;
}

export function drawCircularEmblem(ctx, img, cx, cy, size) {
  if (!img) return;
  const r = size / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, cx - r, cy - r, size, size);
  ctx.restore();
}
