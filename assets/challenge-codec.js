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
 * v1 (legacy): v1~<archIdx>~<p>,<w>,<pw>,<e>~<q0..q5>~<cid>~<name>
 * v2 (multi-hop): v2~<archIdx>~<p>,<w>,<pw>,<e>~<q0..q5>~<cid>~<gen>~<pcid>~<name>
 */
export function encodeChallengePayload({
  name,
  archetypeId,
  dims,
  picks,
  cid,
  gen = 0,
  parentCid = ""
}) {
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
  const safeGen = Math.max(0, Math.min(5, Math.floor(Number(gen) || 0)));
  const safeParentCid = String(parentCid || "").replace(/[^a-z0-9]/gi, "").slice(0, 8);
  const raw = `v2~${archIdx}~${dimStr}~${pickStr}~${safeCid}~${safeGen}~${safeParentCid}~${safeName}`;
  const bytes = new TextEncoder().encode(raw);
  return bytesToBase64Url(bytes);
}

export function decodeChallengePayload(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const bytes = base64UrlToBytes(token.trim());
    const raw = new TextDecoder().decode(bytes);
    const parts = raw.split("~");
    const ver = parts[0];
    if ((ver !== "v1" || parts.length < 6) && (ver !== "v2" || parts.length < 8)) {
      return null;
    }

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
    let gen = 0;
    let parentCid = "";
    let name = "Your Friend";

    if (ver === "v2") {
      gen = Math.max(0, Math.min(5, Math.floor(Number(parts[5]) || 0)));
      parentCid = parts[6].replace(/[^a-z0-9]/gi, "").slice(0, 8);
      name = sanitizeName(parts.slice(7).join("~")) || "Your Friend";
    } else {
      name = sanitizeName(parts.slice(5).join("~")) || "Your Friend";
    }

    return {
      name,
      archetypeId,
      archetype: ARCHETYPES[archetypeId],
      dims,
      picks,
      cid,
      gen,
      parentCid
    };
  } catch {
    return null;
  }
}

export function buildChallengeUrl(payload, channel = "") {
  const token = encodeChallengePayload(payload);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://mycharismaquiz.com";
  const cleanChannel = String(channel || "").replace(/[^a-z0-9_-]/gi, "").toLowerCase().slice(0, 12);
  const channelQuery = cleanChannel ? `&s=${encodeURIComponent(cleanChannel)}` : "";
  return `${origin}/challenge?d=${encodeURIComponent(token)}${channelQuery}`;
}

export function getShareSourceFromUrl(search) {
  try {
    const rawSearch = typeof search === "string"
      ? search
      : (typeof window !== "undefined" ? window.location.search : "");
    const params = new URLSearchParams(rawSearch);
    const s = (params.get("s") || "").replace(/[^a-z0-9_-]/gi, "").toLowerCase().slice(0, 16);
    return s || "direct";
  } catch {
    return "direct";
  }
}

export function buildSmsHref(text) {
  return `sms:?&body=${encodeURIComponent(text)}`;
}

export function buildInviteCopy(name, url) {
  const cleanName = sanitizeName(name);
  const opener = cleanName
    ? `I just got my Charisma Animal 👀 Think you actually know my vibe? Guess what I'd do in 6 awkward moments (${cleanName}'s 30s challenge) & unlock our duo chemistry:`
    : `I just got my Charisma Animal 👀 Think you actually know my vibe? Guess what I'd do in 6 awkward moments (30s) & unlock our duo chemistry:`;
  return url ? `${opener} ${url}` : opener;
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

/**
 * Generates a spoiler-free 9:16 (1080x1920) IG/Snap Story Challenge Card
 * showcasing all 6 animal archetypes + dedicated Link Sticker zone.
 */
export async function downloadChallengeStoryCardPng({
  name,
  archetypeId,
  cid = "direct",
  gen = 0,
  parentCid = "",
  fromInvite = false
} = {}) {
  const cleanName = sanitizeName(name) || "My";
  const possessive = cleanName === "My"
    ? "MY"
    : (cleanName.endsWith("s") || cleanName.endsWith("S")
      ? `${cleanName.toUpperCase()}'`
      : `${cleanName.toUpperCase()}'S`);

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");

  // Forest-teal editorial Story backdrop
  const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
  bg.addColorStop(0, "#182824");
  bg.addColorStop(0.52, "#1f3e37");
  bg.addColorStop(1, "#14211e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Warm parchment inner poster card
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, 64, 110, 952, 1696, 44);
  ctx.fillStyle = "#fdfaf4";
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, 64, 110, 952, 1696, 44);
  ctx.strokeStyle = "#dfc8a5";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top eyebrow pill
  drawRoundedRect(ctx, 260, 174, 560, 56, 28);
  ctx.fillStyle = "#f9ecdd";
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#9d5617";
  ctx.font = "700 23px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("✦ 30-SECOND FRIEND VIBE CHECK ✦", 540, 211);

  // Main headline (safe wrapping even for 20-char names)
  ctx.fillStyle = "#1d2220";
  ctx.font = '700 62px Georgia, "Palatino Linotype", serif';
  const hEndY = wrapCanvasText(
    ctx,
    `Can You Guess ${possessive} Charisma Animal?`,
    540,
    314,
    820,
    76
  );

  // Subheadline
  ctx.fillStyle = "#565d59";
  ctx.font = "500 28px -apple-system, BlinkMacSystemFont, sans-serif";
  const subEndY = wrapCanvasText(
    ctx,
    "Guess my animal + 6 awkward-moment moves, then unlock our Duo Chemistry.",
    540,
    hEndY + 56,
    780,
    40
  );

  // Load all 6 vintage woodcut emblems (spoiler-free!)
  const imgs = await Promise.all(
    ARCHETYPE_ORDER.map((id) => loadImageAsset(ANIMAL_IMAGES[id]))
  );

  const gridTop = Math.max(545, subEndY + 56);
  const cols = [262, 540, 818];
  const rowGap = 278;
  const medalSize = 186;

  ARCHETYPE_ORDER.forEach((id, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const cx = cols[col];
    const cy = gridTop + row * rowGap + 94;
    const arch = ARCHETYPES[id];

    // Subtle circular border ring
    ctx.beginPath();
    ctx.arc(cx, cy, medalSize / 2 + 5, 0, Math.PI * 2);
    ctx.fillStyle = "#f4ebdc";
    ctx.fill();
    ctx.strokeStyle = "#e0cfb4";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (imgs[idx]) {
      drawCircularEmblem(ctx, imgs[idx], cx, cy, medalSize);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#1d2220";
    ctx.font = '700 24px Georgia, "Palatino Linotype", serif';
    ctx.fillText(arch.animal, cx, cy + medalSize / 2 + 38);

    ctx.fillStyle = "#24574e";
    ctx.font = "600 18px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(arch.styleName, cx, cy + medalSize / 2 + 64);
  });

  // Spoiler-free mystery callout banner
  const bannerY = gridTop + rowGap * 2 + 34;
  drawRoundedRect(ctx, 132, bannerY, 816, 118, 26);
  ctx.fillStyle = "#24574e";
  ctx.fill();
  ctx.fillStyle = "#f5e6cf";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("NO SPOILERS · NO SIGN-UP · FREE", 540, bannerY + 46);
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 30px Georgia, "Palatino Linotype", serif';
  ctx.fillText("See if you really know my vibe →", 540, bannerY + 90);

  // Dedicated Link Sticker slot for IG / Snapchat Stories
  const stickerY = Math.min(1488, bannerY + 152);
  drawRoundedRect(ctx, 170, stickerY, 740, 178, 30);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = "#c5742c";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#a35b1c";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("TAP MY LINK STICKER HERE ↑", 540, stickerY + 62);

  ctx.fillStyle = "#565d59";
  ctx.font = "500 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("(Paste your copied challenge link as a Story sticker)", 540, stickerY + 106);

  ctx.fillStyle = "#24574e";
  ctx.font = "700 25px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("mycharismaquiz.com", 540, stickerY + 150);

  // Subtle bottom credit
  ctx.fillStyle = "#7a817c";
  ctx.font = "600 21px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Panther · Fox · Lion · Golden Retriever · Dolphin · Peacock", 540, 1748);

  const link = document.createElement("a");
  const slugName = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my";
  link.download = `charisma-story-challenge-${slugName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();

  trackEvent("challenge_share", {
    channel: "story_png",
    archetype: archetypeId || "unknown",
    cid,
    gen,
    parent_cid: parentCid || "none",
    from_invite: Boolean(fromInvite)
  });
}
