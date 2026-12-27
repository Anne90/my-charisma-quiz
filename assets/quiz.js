import {
  DIMENSIONS,
  ARCHETYPES,
  ARCHETYPE_ORDER,
  ANIMAL_IMAGES,
  CELEBRITY_DISCLAIMER,
  CHALLENGE_QUESTION_INDICES,
  QUESTIONS
} from "./data.js";
import {
  trackEvent,
  escapeHtml,
  sanitizeName,
  generateCid,
  buildChallengeUrl,
  buildSmsHref,
  buildInviteCopy,
  getDuoChemistry,
  renderAnimalImgHtml,
  loadImageAsset,
  drawRoundedRect,
  wrapCanvasText,
  drawCircularEmblem,
  downloadChallengeStoryCardPng
} from "./challenge-codec.js";

const STORAGE_KEY = "mcq_latest_result_v1";

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function computeResult(answers, questionList = QUESTIONS) {
  const rawDims = { presence: 0, warmth: 0, power: 0, expressiveness: 0 };
  const minDims = { presence: 0, warmth: 0, power: 0, expressiveness: 0 };
  const maxDims = { presence: 0, warmth: 0, power: 0, expressiveness: 0 };
  const affinity = {};
  ARCHETYPE_ORDER.forEach((id) => {
    affinity[id] = 0;
  });

  questionList.forEach((q, idx) => {
    const pickedIndex = answers[idx] ?? 0;
    const picked = q.options[pickedIndex] || q.options[0];

    DIMENSIONS.forEach(({ key }) => {
      const vals = q.options.map((o) => o.scores[key]);
      minDims[key] += Math.min(...vals);
      maxDims[key] += Math.max(...vals);
      rawDims[key] += picked.scores[key];
    });

    if (picked.boost) {
      Object.entries(picked.boost).forEach(([archetypeId, pts]) => {
        affinity[archetypeId] = (affinity[archetypeId] || 0) + pts;
      });
    }
  });

  const dims = {};
  DIMENSIONS.forEach(({ key }) => {
    const span = Math.max(1, maxDims[key] - minDims[key]);
    const rawNorm = (rawDims[key] - minDims[key]) / span;
    // Gently stretch realistic human middle-range scores [0.16..0.84] so pillar differences stand out cleanly
    const stretched = clamp((rawNorm - 0.16) / 0.68, 0, 1);
    dims[key] = Math.round(clamp(28 + stretched * 69, 28, 97));
  });

  const maxAffinity = {};
  ARCHETYPE_ORDER.forEach((id) => {
    maxAffinity[id] = 0;
  });
  questionList.forEach((q) => {
    ARCHETYPE_ORDER.forEach((id) => {
      const best = Math.max(...q.options.map((o) => (o.boost && o.boost[id]) || 0));
      maxAffinity[id] += best;
    });
  });

  const ranked = ARCHETYPE_ORDER.map((id) => {
    const target = ARCHETYPES[id].targetProfile;
    const distSq = DIMENSIONS.reduce((sum, { key }) => {
      const diff = dims[key] - target[key];
      return sum + diff * diff;
    }, 0);
    const dimSim = Math.max(0, 1 - Math.sqrt(distSq) / 110);
    const affRatio = maxAffinity[id] > 0 ? affinity[id] / maxAffinity[id] : 0;
    const combined = affRatio * 0.62 + dimSim * 0.38;
    const matchPct = Math.round(clamp(62 + combined * 36, 62, 98));
    return { id, score: combined, matchPct };
  }).sort((a, b) => b.score - a.score);

  const primary = ARCHETYPES[ranked[0].id];
  const secondary = ARCHETYPES[ranked[1].id];

  return {
    primaryId: primary.id,
    primaryMatch: ranked[0].matchPct,
    secondaryId: secondary.id,
    secondaryMatch: Math.min(ranked[0].matchPct - 3, ranked[1].matchPct),
    dims,
    ranked
  };
}

export function buildRadarSvg(dims, accentColor = "#24574e") {
  const cx = 160;
  const cy = 160;
  const maxR = 92;
  const uid = `rad_${Math.random().toString(36).slice(2, 7)}`;

  const axes = [
    { key: "presence", label: "Presence", glyph: "◉", color: "#1e5b52", angle: -Math.PI / 2 },
    { key: "expressiveness", label: "Expressiveness", glyph: "✦", color: "#9b3d52", angle: 0 },
    { key: "power", label: "Power", glyph: "◆", color: "#2b3e52", angle: Math.PI / 2 },
    { key: "warmth", label: "Warmth", glyph: "☀", color: "#c5742c", angle: Math.PI }
  ];

  // Identify #1 top pillar to highlight with an antique-gold halo
  const maxVal = Math.max(...axes.map((a) => dims[a.key] || 50));

  // Concentric astrolabe rings + subtle degree ticks
  const circles = [0.25, 0.5, 0.75, 1]
    .map((pct, i) => {
      const r = (maxR * pct).toFixed(1);
      const dash = i === 1 || i === 2 ? ' stroke-dasharray="3 4"' : "";
      const stroke = i === 3 ? "#d4c3a7" : "#e5dac8";
      const sw = i === 3 ? "1.6" : "1";
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash}/>`;
    })
    .join("");

  // Fine compass tick marks around outer ring
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const ang = (i * Math.PI * 2) / 24;
    const isCardinal = i % 6 === 0;
    const r1 = maxR + (isCardinal ? 0 : 1);
    const r2 = maxR + (isCardinal ? 7 : 4);
    const x1 = cx + Math.cos(ang) * r1;
    const y1 = cy + Math.sin(ang) * r1;
    const x2 = cx + Math.cos(ang) * r2;
    const y2 = cy + Math.sin(ang) * r2;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${isCardinal ? "#c59858" : "#d9cbb4"}" stroke-width="${isCardinal ? "1.6" : "1"}"/>`;
  }).join("");

  const spokes = axes
    .map((a) => {
      const x = cx + Math.cos(a.angle) * maxR;
      const y = cy + Math.sin(a.angle) * maxR;
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e3d7c3" stroke-width="1.1"/>`;
    })
    .join("");

  // Subtle scale markers on upper spoke (50 / 100)
  const scaleMarks = `<text x="${cx + 5}" y="${(cy - maxR * 0.5 + 3).toFixed(1)}" font-size="8.5" font-weight="600" fill="#a89d8c">50</text>`;

  const dataPts = axes
    .map((a) => {
      const pct = clamp(dims[a.key] || 50, 12, 100) / 100;
      const x = cx + Math.cos(a.angle) * maxR * pct;
      const y = cy + Math.sin(a.angle) * maxR * pct;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const dots = axes
    .map((a) => {
      const val = dims[a.key] || 50;
      const pct = clamp(val, 12, 100) / 100;
      const x = (cx + Math.cos(a.angle) * maxR * pct).toFixed(1);
      const y = (cy + Math.sin(a.angle) * maxR * pct).toFixed(1);
      const isPeak = val === maxVal;
      const halo = isPeak
        ? `<circle cx="${x}" cy="${y}" r="10.5" fill="${a.color}" fill-opacity="0.18" stroke="#d5a662" stroke-width="1.4"/>`
        : "";
      return `${halo}<circle cx="${x}" cy="${y}" r="${isPeak ? "5.8" : "5"}" fill="${a.color}" stroke="#ffffff" stroke-width="2.2"/>`;
    })
    .join("");

  const labels = axes
    .map((a) => {
      const val = dims[a.key] || 50;
      const isPeak = val === maxVal;
      const cos = Math.cos(a.angle);
      const sin = Math.sin(a.angle);
      if (Math.abs(cos) < 0.1) {
        const labelY = sin < 0 ? cy - maxR - 30 : cy + maxR + 24;
        const valY = labelY + 17;
        return `<text x="${cx}" y="${labelY}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${a.color}">${a.glyph} ${a.label}</text>
        <text x="${cx}" y="${valY}" text-anchor="middle" font-size="13" font-weight="800" fill="#1d2220">${val}<tspan font-size="10.5" font-weight="600" fill="#8b8378"> / 100${isPeak ? " ★" : ""}</tspan></text>`;
      }
      const lx = cos > 0 ? cx + maxR + 16 : cx - maxR - 16;
      const anchor = cos > 0 ? "start" : "end";
      return `<text x="${lx}" y="${cy - 4}" text-anchor="${anchor}" font-size="12.5" font-weight="700" fill="${a.color}">${a.glyph} ${a.label}</text>
      <text x="${lx}" y="${cy + 14}" text-anchor="${anchor}" font-size="13" font-weight="800" fill="#1d2220">${val}<tspan font-size="10.5" font-weight="600" fill="#8b8378"> / 100${isPeak ? " ★" : ""}</tspan></text>`;
    })
    .join("");

  return `<svg viewBox="-82 -26 488 372" role="img" aria-label="4-dimension charisma astrolabe radar chart">
    <defs>
      <radialGradient id="${uid}_dial" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fffdf9"/>
        <stop offset="100%" stop-color="#f5ede0"/>
      </radialGradient>
      <linearGradient id="${uid}_fill" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e5b52" stop-opacity="0.30"/>
        <stop offset="55%" stop-color="#c5742c" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#9b3d52" stop-opacity="0.26"/>
      </linearGradient>
      <linearGradient id="${uid}_stroke" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e5b52"/>
        <stop offset="55%" stop-color="#c5742c"/>
        <stop offset="100%" stop-color="#9b3d52"/>
      </linearGradient>
      <filter id="${uid}_glow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#1d2220" flood-opacity="0.10"/>
      </filter>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${maxR + 7}" fill="url(#${uid}_dial)" stroke="#e4d6be" stroke-width="1"/>
    ${circles}
    ${ticks}
    ${spokes}
    ${scaleMarks}
    <polygon points="${dataPts}" fill="url(#${uid}_fill)" stroke="url(#${uid}_stroke)" stroke-width="2.8" stroke-linejoin="round" filter="url(#${uid}_glow)"/>
    <circle cx="${cx}" cy="${cy}" r="3" fill="#d5a662"/>
    ${dots}
    ${labels}
  </svg>`;
}

export function buildDimensionCardsHtml(dims) {
  const entries = DIMENSIONS.map((dim) => ({ dim, val: dims[dim.key] ?? 50 }));
  const maxVal = Math.max(...entries.map((e) => e.val));
  const minVal = Math.min(...entries.map((e) => e.val));
  let taggedTop = false;
  let taggedGrowth = false;

  return entries
    .map(({ dim, val }) => {
      let badgeHtml = "";
      let cardClass = "dim-score-card";
      if (!taggedTop && val === maxVal) {
        taggedTop = true;
        cardClass += " is-peak";
        badgeHtml = `<span class="dim-role-pill is-peak">★ Top Pillar</span>`;
      } else if (!taggedGrowth && val === minVal && maxVal - minVal >= 4) {
        taggedGrowth = true;
        cardClass += " is-growth";
        badgeHtml = `<span class="dim-role-pill is-growth">↗ Growth Dial</span>`;
      }

      return `<div class="${cardClass}" style="--dim-color:${dim.color};--dim-end:${dim.colorEnd};--dim-soft:${dim.softBg};">
        <div class="dim-score-top">
          <div class="dim-score-title-wrap">
            <span class="dim-glyph-dot" aria-hidden="true">${dim.glyph}</span>
            <div>
              <div class="dim-score-name-row">
                <span class="dim-score-name">${dim.label}</span>
                ${badgeHtml}
              </div>
              <div class="dim-score-hint">${dim.hint}</div>
            </div>
          </div>
          <div class="dim-score-num"><strong>${val}</strong><span>/100</span></div>
        </div>
        <div class="dim-bar-track">
          <div class="dim-bar-fill" style="width:${val}%"></div>
        </div>
      </div>`;
    })
    .join("");
}

export function showToast(message) {
  let el = document.getElementById("mcq-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "mcq-toast";
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("is-visible");
  window.clearTimeout(el._timer);
  el._timer = window.setTimeout(() => {
    el.classList.remove("is-visible");
  }, 2400);
}

export async function downloadResultCardPng(result, customName = "") {
  const archetype = ARCHETYPES[result.primaryId];
  const cleanName = sanitizeName(customName);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#fdfaf4");
  grad.addColorStop(1, "#f2e8d9");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  const romanIdx = ["I", "II", "III", "IV", "V", "VI"][ARCHETYPE_ORDER.indexOf(archetype.id)] || "I";

  // Luxury dark forest-charcoal top collector band inside white tarot frame
  ctx.save();
  drawRoundedRect(ctx, 56, 56, 968, 1238, 36);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.clip();
  const topBand = ctx.createLinearGradient(0, 56, 1080, 490);
  topBand.addColorStop(0, "#162320");
  topBand.addColorStop(1, "#203933");
  ctx.fillStyle = topBand;
  ctx.fillRect(56, 56, 968, 436);
  ctx.fillStyle = "#d5a662";
  ctx.fillRect(56, 490, 968, 3);
  ctx.restore();

  drawRoundedRect(ctx, 56, 56, 968, 1238, 36);
  ctx.strokeStyle = "#d8cab5";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawRoundedRect(ctx, 74, 74, 932, 1202, 24);
  ctx.strokeStyle = "rgba(213, 166, 98, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Four corner stars
  ctx.fillStyle = "#d5a662";
  ctx.font = "700 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("✦", 104, 110);
  ctx.fillText("✦", 976, 110);
  ctx.fillText("✦", 104, 1256);
  ctx.fillText("✦", 976, 1256);

  ctx.fillStyle = "#e6be82";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  const topHeader = cleanName
    ? `ARCHETYPE ${romanIdx}  ·  ${cleanName.toUpperCase()}'S CHARISMA STYLE`
    : `ARCHETYPE ${romanIdx}  ·  MY CHARISMA QUIZ`;
  ctx.fillText(topHeader, 540, 126);

  // Gold halo + vintage woodcut PNG emblem
  ctx.beginPath();
  ctx.arc(540, 256, 116, 0, Math.PI * 2);
  ctx.strokeStyle = "#d5a662";
  ctx.lineWidth = 3;
  ctx.stroke();

  const emblemImg = await loadImageAsset(ANIMAL_IMAGES[archetype.id]);
  if (emblemImg) {
    drawCircularEmblem(ctx, emblemImg, 540, 256, 220);
  }

  ctx.fillStyle = "#fdfaf4";
  ctx.font = '700 58px Georgia, "Palatino Linotype", serif';
  ctx.textAlign = "center";
  ctx.fillText(archetype.name, 540, 424);

  ctx.fillStyle = "#e6be82";
  ctx.font = "700 24px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(`${archetype.styleName.toUpperCase()}  ·  ${result.primaryMatch}% MATCH`, 540, 464);

  ctx.fillStyle = "#565d59";
  ctx.font = "400 25px -apple-system, BlinkMacSystemFont, sans-serif";
  wrapCanvasText(ctx, archetype.tagline, 540, 544, 780, 35);

  ctx.font = "600 22px -apple-system, BlinkMacSystemFont, sans-serif";
  const pillWidths = archetype.traits.map((t) => ctx.measureText(t).width + 42);
  const totalW = pillWidths.reduce((a, b) => a + b, 0) + (archetype.traits.length - 1) * 16;
  let px = 540 - totalW / 2;
  archetype.traits.forEach((trait, idx) => {
    const w = pillWidths[idx];
    drawRoundedRect(ctx, px, 610, w, 46, 23);
    ctx.fillStyle = "#f9ecdd";
    ctx.fill();
    ctx.fillStyle = "#8a4b15";
    ctx.textAlign = "center";
    ctx.fillText(trait, px + w / 2, 641);
    px += w + 16;
  });

  const barStartY = 710;
  const barX = 148;
  const barW = 784;
  DIMENSIONS.forEach((dim, i) => {
    const y = barStartY + i * 76;
    const score = result.dims[dim.key];
    ctx.textAlign = "left";
    ctx.fillStyle = dim.color || "#1d2220";
    ctx.font = "700 24px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(`${dim.glyph}  ${dim.label}`, barX, y);

    ctx.textAlign = "right";
    ctx.fillStyle = dim.color || "#24574e";
    ctx.fillText(`${score} / 100`, barX + barW, y);

    drawRoundedRect(ctx, barX, y + 14, barW, 18, 9);
    ctx.fillStyle = dim.softBg || "#efe8dc";
    ctx.fill();

    const fillW = Math.max(24, (barW * score) / 100);
    const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    barGrad.addColorStop(0, dim.color || "#24574e");
    barGrad.addColorStop(1, dim.colorEnd || "#c5742c");
    drawRoundedRect(ctx, barX, y + 14, fillW, 18, 9);
    ctx.fillStyle = barGrad;
    ctx.fill();
  });

  const celebNames = (archetype.celebrityParallels || []).map((c) => c.name).join("  ·  ");
  drawRoundedRect(ctx, 148, 1004, 784, 96, 20);
  ctx.fillStyle = "#fffdf9";
  ctx.fill();
  ctx.strokeStyle = "#ecd0ad";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#a35b1c";
  ctx.font = "700 20px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("PUBLIC-FIGURE ENERGY PARALLELS", 540, 1034);

  ctx.fillStyle = "#1d2220";
  ctx.font = "700 24px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(celebNames, 540, 1066);

  ctx.fillStyle = "#7a817c";
  ctx.font = "400 15px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Illustrative persona parallels only — no affiliation or endorsement implied.", 540, 1091);

  const secondary = ARCHETYPES[result.secondaryId];
  drawRoundedRect(ctx, 148, 1118, 784, 62, 18);
  ctx.fillStyle = "#faf7f2";
  ctx.fill();
  ctx.strokeStyle = "#e6dfd3";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#565d59";
  ctx.font = "600 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(
    `Secondary Style: ${secondary.name} (${secondary.styleName} · ${result.secondaryMatch}%)`,
    540,
    1156
  );

  ctx.fillStyle = "#24574e";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Can you guess my style? Take the free quiz at mycharismaquiz.com", 540, 1236);

  const link = document.createElement("a");
  link.download = `my-charisma-quiz-${archetype.slug}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();

  trackEvent("download_result_card", { archetype: archetype.id });
  trackEvent("challenge_share", { channel: "png_card", archetype: archetype.id, from_invite: false });
  showToast("Result card saved as PNG!");
}

function initQuizApp() {
  const quizShell = document.getElementById("quiz-shell");
  const resultShell = document.getElementById("result-shell");
  if (!quizShell || !resultShell) return;

  const progressFill = document.getElementById("quiz-progress-fill");
  const stepLabel = document.getElementById("quiz-step-label");
  const dimTag = document.getElementById("quiz-dim-tag");
  const quizBody = document.getElementById("quiz-body");
  const qContext = document.getElementById("question-context");
  const qPrompt = document.getElementById("question-prompt");
  const optionsList = document.getElementById("options-list");
  const backBtn = document.getElementById("quiz-back-btn");
  const friendBanner = document.getElementById("friend-banner");
  const friendCard = document.getElementById("friend-card");

  let currentIndex = 0;
  const answers = new Array(QUESTIONS.length).fill(null);
  let hasTrackedStart = false;
  let advancingTimer = null;
  let sharedFriend = null;
  let latestChallenge = null;

  // Backwards-compatible support for legacy shared links (?r=panther&p=86&w=62&pw=80&e=48)
  const params = new URLSearchParams(window.location.search);
  const sharedType = params.get("r");
  if (sharedType && ARCHETYPES[sharedType]) {
    const friendArchetype = ARCHETYPES[sharedType];
    const parseDim = (paramName, fallback) => {
      const raw = Number(params.get(paramName));
      return Number.isFinite(raw) && raw >= 20 && raw <= 100 ? Math.round(raw) : fallback;
    };
    const friendDims = {
      presence: parseDim("p", friendArchetype.targetProfile.presence),
      warmth: parseDim("w", friendArchetype.targetProfile.warmth),
      power: parseDim("pw", friendArchetype.targetProfile.power),
      expressiveness: parseDim("e", friendArchetype.targetProfile.expressiveness)
    };
    sharedFriend = { archetype: friendArchetype, dims: friendDims };

    if (friendCard) {
      document.getElementById("friend-card-emblem").innerHTML = renderAnimalImgHtml(friendArchetype.id);
      document.getElementById("friend-card-title").textContent = `${friendArchetype.name} — ${friendArchetype.styleName}`;
      document.getElementById("friend-card-subtitle").textContent = friendArchetype.tagline;
      document.getElementById("friend-card-traits").innerHTML = friendArchetype.traits
        .map((t) => `<span class="trait-chip">${t}</span>`)
        .join("");
      document.getElementById("friend-card-radar").innerHTML = buildRadarSvg(friendDims, friendArchetype.accent);
      document.getElementById("friend-card-bars").innerHTML = buildDimensionCardsHtml(friendDims);
      const friendCelebsEl = document.getElementById("friend-card-celebs");
      if (friendCelebsEl && friendArchetype.celebrityParallels) {
        const names = friendArchetype.celebrityParallels.map((c) => c.name).join(" · ");
        friendCelebsEl.innerHTML = `<div class="friend-celebs-line"><strong>Energy Parallels:</strong> ${names}</div><div class="celebrity-disclaimer">${CELEBRITY_DISCLAIMER}</div>`;
      }
      const guideEl = document.getElementById("friend-card-guide");
      if (guideEl) {
        guideEl.href = friendArchetype.pageUrl;
        guideEl.textContent = `Read ${friendArchetype.name} Guide`;
      }

      friendCard.hidden = false;
      quizShell.hidden = true;

      const startCompareBtn = document.getElementById("btn-start-compare");
      if (startCompareBtn) {
        startCompareBtn.onclick = () => {
          friendCard.hidden = true;
          quizShell.hidden = false;
          if (friendBanner) {
            const bannerText = document.getElementById("friend-banner-text");
            if (bannerText) {
              bannerText.innerHTML = `Comparing with your friend's style: <strong>${friendArchetype.name} (${friendArchetype.styleName})</strong>.`;
            }
            friendBanner.hidden = false;
          }
          quizShell.scrollIntoView({ behavior: "smooth", block: "start" });
        };
      }

      const peekFriendBtn = document.getElementById("btn-peek-friend");
      if (peekFriendBtn) {
        peekFriendBtn.onclick = () => {
          quizShell.hidden = true;
          if (friendBanner) friendBanner.hidden = true;
          friendCard.hidden = false;
          friendCard.scrollIntoView({ behavior: "smooth", block: "start" });
        };
      }
    }
  }

  function renderQuestion() {
    const q = QUESTIONS[currentIndex];
    const total = QUESTIONS.length;
    stepLabel.textContent = `Question ${currentIndex + 1} of ${total}`;
    dimTag.textContent = q.dimension;
    progressFill.style.width = `${((currentIndex + 1) / total) * 100}%`;

    qContext.textContent = q.context;
    qPrompt.textContent = q.prompt;

    const letters = ["A", "B", "C", "D"];
    optionsList.innerHTML = "";

    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      if (answers[currentIndex] === idx) {
        btn.classList.add("is-selected");
      }
      btn.innerHTML = `<span class="option-letter notranslate" translate="no">${letters[idx]}</span><span>${opt.text}</span>`;
      btn.addEventListener("click", () => selectOption(idx));
      optionsList.appendChild(btn);
    });

    backBtn.disabled = currentIndex === 0;
  }

  function selectOption(optionIdx) {
    if (!hasTrackedStart) {
      hasTrackedStart = true;
      trackEvent("quiz_start", { mode: "solo_16" });
    }

    answers[currentIndex] = optionIdx;
    const buttons = optionsList.querySelectorAll(".option-btn");
    buttons.forEach((b, i) => {
      b.classList.toggle("is-selected", i === optionIdx);
    });

    window.clearTimeout(advancingTimer);
    advancingTimer = window.setTimeout(() => {
      if (currentIndex < QUESTIONS.length - 1) {
        quizBody.classList.add("is-transitioning");
        window.setTimeout(() => {
          currentIndex += 1;
          renderQuestion();
          quizBody.classList.remove("is-transitioning");
        }, 120);
      } else {
        finishQuiz();
      }
    }, 180);
  }

  function finishQuiz() {
    const result = computeResult(answers, QUESTIONS);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    } catch {
      // Ignore storage failures
    }
    trackEvent("quiz_complete", {
      mode: "solo_16",
      archetype: result.primaryId,
      secondary: result.secondaryId,
      from_invite: Boolean(sharedFriend)
    });
    renderResult(result);
    quizShell.hidden = true;
    if (friendBanner) friendBanner.hidden = true;
    resultShell.hidden = false;
    resultShell.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function wireChallengeBuilder(result, primary) {
    const panelTitle = document.getElementById("challenge-panel-title");
    const form = document.getElementById("challenge-create-form");
    const nameInput = document.getElementById("challenge-name-input");
    const shareDock = document.getElementById("challenge-share-dock");
    const sharePreview = document.getElementById("challenge-share-preview");
    const nativeBtn = document.getElementById("btn-share-native");
    const copyBtn = document.getElementById("btn-copy-challenge");
    const msgLink = document.getElementById("btn-share-messages");
    const waLink = document.getElementById("btn-share-whatsapp");
    const storyBtn = document.getElementById("btn-share-story");
    const previewLink = document.getElementById("btn-preview-challenge");

    if (panelTitle) {
      panelTitle.textContent = `You got ${primary.name} — think your friends actually see you that way?`;
    }
    if (shareDock) shareDock.hidden = true;
    latestChallenge = null;

    if (!form || !nameInput) return;

    try {
      const savedName = window.localStorage.getItem("mcq_user_name_v1");
      if (savedName && !nameInput.value) nameInput.value = savedName;
    } catch {
      // ignore
    }

    form.onsubmit = async (e) => {
      e.preventDefault();
      const enteredName = sanitizeName(nameInput.value);
      if (!enteredName) {
        nameInput.focus();
        showToast("Enter your first name so friends know whose style they're guessing!");
        return;
      }

      try {
        window.localStorage.setItem("mcq_user_name_v1", enteredName);
      } catch {
        // ignore
      }

      const picks = CHALLENGE_QUESTION_INDICES.map((qIdx) => answers[qIdx] ?? 0);
      const cid = generateCid();
      const payload = {
        name: enteredName,
        archetypeId: primary.id,
        dims: result.dims,
        picks,
        cid,
        gen: 0,
        parentCid: ""
      };
      const copyUrl = buildChallengeUrl(payload, "cp");
      const nativeUrl = buildChallengeUrl(payload, "nat");
      const msgUrl = buildChallengeUrl(payload, "msg");
      const waUrl = buildChallengeUrl(payload, "wa");
      const previewUrl = buildChallengeUrl(payload, "prev");
      const inviteText = buildInviteCopy(enteredName, copyUrl);
      latestChallenge = { name: enteredName, url: copyUrl, inviteText, cid };

      trackEvent("challenge_create", {
        source_mode: "solo_16",
        archetype: primary.id,
        cid,
        gen: 0,
        parent_cid: "none",
        from_invite: false
      });

      if (sharePreview) {
        sharePreview.innerHTML = `<strong>Ready to send:</strong> ${escapeHtml(inviteText)}`;
      }
      if (msgLink) {
        msgLink.href = buildSmsHref(buildInviteCopy(enteredName, msgUrl));
        msgLink.onclick = () => {
          trackEvent("challenge_share", {
            channel: "messages",
            archetype: primary.id,
            cid,
            gen: 0,
            parent_cid: "none",
            from_invite: false
          });
          trackEvent("share_result_link", { archetype: primary.id, channel: "messages" });
        };
      }
      if (waLink) {
        waLink.href = `https://wa.me/?text=${encodeURIComponent(buildInviteCopy(enteredName, waUrl))}`;
        waLink.onclick = () => {
          trackEvent("challenge_share", {
            channel: "whatsapp",
            archetype: primary.id,
            cid,
            gen: 0,
            parent_cid: "none",
            from_invite: false
          });
          trackEvent("share_result_link", { archetype: primary.id, channel: "whatsapp" });
        };
      }
      if (storyBtn) {
        storyBtn.onclick = async () => {
          await downloadChallengeStoryCardPng({
            name: enteredName,
            archetypeId: primary.id,
            cid,
            gen: 0,
            parentCid: "",
            fromInvite: false
          });
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(buildChallengeUrl(payload, "story"));
              showToast("9:16 Story card saved & link copied! Paste link as a Story sticker.");
              return;
            }
          } catch {
            // ignore clipboard failure
          }
          showToast("9:16 Story card saved! Post it to Stories with your challenge link sticker.");
        };
      }
      if (previewLink) {
        previewLink.href = previewUrl;
      }

      const supportsNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
      if (nativeBtn) {
        nativeBtn.hidden = !supportsNativeShare;
        nativeBtn.onclick = async () => {
          try {
            await navigator.share({
              title: `Can you guess ${enteredName}'s Charisma Animal?`,
              text: buildInviteCopy(enteredName, ""),
              url: nativeUrl
            });
            trackEvent("challenge_share", {
              channel: "native",
              archetype: primary.id,
              cid,
              gen: 0,
              parent_cid: "none",
              from_invite: false
            });
            trackEvent("share_result_link", { archetype: primary.id, channel: "native" });
          } catch {
            // User dismissed native share sheet
          }
        };
      }

      if (copyBtn) {
        copyBtn.onclick = async () => {
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(inviteText);
              showToast("Invite & link copied! Paste it in your group chat or Story.");
            } else {
              window.prompt("Copy your friend challenge invite:", inviteText);
            }
          } catch {
            window.prompt("Copy your friend challenge invite:", inviteText);
          }
          trackEvent("challenge_share", {
            channel: "copy",
            archetype: primary.id,
            cid,
            gen: 0,
            parent_cid: "none",
            from_invite: false
          });
          trackEvent("share_result_link", { archetype: primary.id, channel: "copy" });
        };
      }

      if (shareDock) shareDock.hidden = false;

      // Auto-copy invite immediately on creation to minimize friction
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(inviteText);
          showToast("Challenge link created & copied! Paste it in a chat or tap Share.");
        } else {
          showToast("Challenge link ready! Pick a share option below.");
        }
      } catch {
        showToast("Challenge link ready! Tap Copy or Share below.");
      }
    };
  }

  function renderResult(result) {
    const primary = ARCHETYPES[result.primaryId];
    const secondary = ARCHETYPES[result.secondaryId];

    document.getElementById("result-emblem").innerHTML = renderAnimalImgHtml(primary.id);
    document.getElementById("result-kicker").textContent = `Your Charisma Style · ${result.primaryMatch}% Match`;
    document.getElementById("result-title").textContent = `${primary.name} — ${primary.styleName}`;
    document.getElementById("result-subtitle").textContent = primary.tagline;

    document.getElementById("result-traits").innerHTML = primary.traits
      .map((t) => `<span class="trait-chip">${t}</span>`)
      .join("");

    // Inline celebrity energy parallels right on screen 1 of result hero
    const celebStrip = document.getElementById("result-celeb-strip");
    if (celebStrip && primary.celebrityParallels) {
      const names = primary.celebrityParallels.map((c) => c.name).join(" · ");
      celebStrip.innerHTML = `<strong>Energy Parallels:</strong> ${escapeHtml(names)}`;
      celebStrip.hidden = false;
    }

    document.getElementById("result-radar").innerHTML = buildRadarSvg(result.dims, primary.accent);

    document.getElementById("result-bars").innerHTML = buildDimensionCardsHtml(result.dims);

    document.getElementById("result-secondary").innerHTML =
      `<strong>Secondary Energy:</strong> ${secondary.name} (${secondary.styleName}, ${result.secondaryMatch}% match). ${primary.vibeNote}`;

    const celebBox = document.getElementById("result-celebrities");
    if (celebBox && primary.celebrityParallels) {
      const itemsHtml = primary.celebrityParallels
        .map(
          (c) => `<div class="celebrity-item">
            <span class="celebrity-name">${c.name}</span>
            <span class="celebrity-note">${c.note}</span>
          </div>`
        )
        .join("");
      celebBox.innerHTML = `<div class="celebrity-box-head">Public-Figure Energy Parallels</div>
        <div class="celebrity-items">${itemsHtml}</div>
        <p class="celebrity-disclaimer">${CELEBRITY_DISCLAIMER}</p>`;
    }

    let compareEl = document.getElementById("result-friend-compare");
    if (!compareEl) {
      compareEl = document.createElement("div");
      compareEl.id = "result-friend-compare";
      compareEl.className = "friend-compare-box";
      const secondaryEl = document.getElementById("result-secondary");
      secondaryEl.parentNode.insertBefore(compareEl, secondaryEl);
    }
    if (sharedFriend) {
      const f = sharedFriend.archetype;
      const duo = getDuoChemistry(f.id, primary.id);
      compareEl.innerHTML = `<strong>Duo Chemistry (${duo.chemistry}% Match): ${escapeHtml(duo.title)}</strong> — You scored <strong>${primary.name}</strong> &amp; your friend scored <strong>${f.name}</strong>. ${escapeHtml(duo.summary)}`;
      compareEl.hidden = false;
    } else {
      compareEl.hidden = true;
    }

    document.getElementById("result-strengths").innerHTML = primary.strengths
      .map((item) => `<li>${item}</li>`)
      .join("");

    document.getElementById("result-blindspots").innerHTML = primary.blindSpots
      .map((item) => `<li>${item}</li>`)
      .join("");

    document.getElementById("result-habits").innerHTML = primary.habits
      .map((item) => `<li>${item}</li>`)
      .join("");

    const deepLink = document.getElementById("result-deep-link");
    const deepHeading = document.getElementById("result-deep-heading");
    const deepDesc = document.getElementById("result-deep-desc");
    if (deepLink && deepHeading && deepDesc) {
      deepLink.href = primary.pageUrl;
      deepHeading.textContent = `Read the Full ${primary.name} Guide`;
      deepDesc.textContent = `Explore how ${primary.name} shines in meetings, networking, and relationships—plus how you compare with the other 5 charisma styles.`;
    }

    wireChallengeBuilder(result, primary);

    const downloadBtn = document.getElementById("btn-download-card");
    const retakeBtn = document.getElementById("btn-retake-quiz");

    if (downloadBtn) {
      downloadBtn.onclick = () => {
        const nameInput = document.getElementById("challenge-name-input");
        const nm = (latestChallenge && latestChallenge.name) || (nameInput ? nameInput.value : "");
        downloadResultCardPng(result, nm);
      };
    }

    if (retakeBtn) {
      retakeBtn.onclick = () => {
        answers.fill(null);
        currentIndex = 0;
        resultShell.hidden = true;
        quizShell.hidden = false;
        renderQuestion();
        quizShell.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    }
  }

  backBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      window.clearTimeout(advancingTimer);
      currentIndex -= 1;
      renderQuestion();
    }
  });

  const navCta = document.querySelector('.nav-cta[href="#quiz-stage"]');
  if (navCta) {
    navCta.addEventListener("click", (e) => {
      e.preventDefault();
      if (friendCard && !friendCard.hidden) {
        friendCard.hidden = true;
        quizShell.hidden = false;
        if (sharedFriend && friendBanner) {
          const bannerText = document.getElementById("friend-banner-text");
          if (bannerText) {
            bannerText.innerHTML = `Comparing with your friend's style: <strong>${sharedFriend.archetype.name} (${sharedFriend.archetype.styleName})</strong>.`;
          }
          friendBanner.hidden = false;
        }
      } else if (!resultShell.hidden) {
        answers.fill(null);
        currentIndex = 0;
        resultShell.hidden = true;
        quizShell.hidden = false;
        renderQuestion();
      }
      quizShell.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  document.addEventListener("keydown", (e) => {
    if (quizShell.hidden) return;
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    const idx = ["1", "2", "3", "4"].indexOf(e.key);
    if (idx !== -1) {
      selectOption(idx);
    }
  });

  renderQuestion();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initQuizApp);
}
