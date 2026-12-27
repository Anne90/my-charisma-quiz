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
  buildInviteCopy,
  getDuoChemistry,
  renderAnimalImgHtml,
  loadImageAsset,
  drawRoundedRect,
  wrapCanvasText,
  drawCircularEmblem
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
    const normalized = (rawDims[key] - minDims[key]) / span;
    dims[key] = Math.round(clamp(32 + normalized * 66, 30, 99));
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
  const cx = 140;
  const cy = 140;
  const maxR = 84;
  // All 4 axes use consistent full dimension labels + consistent "XX / 100" value formatting
  const axes = [
    { key: "presence", label: "Presence", angle: -Math.PI / 2 },
    { key: "expressiveness", label: "Expressiveness", angle: 0 },
    { key: "power", label: "Power", angle: Math.PI / 2 },
    { key: "warmth", label: "Warmth", angle: Math.PI }
  ];

  const rings = [0.25, 0.5, 0.75, 1]
    .map((pct) => {
      const pts = axes
        .map((a) => {
          const x = cx + Math.cos(a.angle) * maxR * pct;
          const y = cy + Math.sin(a.angle) * maxR * pct;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");
      return `<polygon points="${pts}" fill="none" stroke="#e4dccf" stroke-width="1"/>`;
    })
    .join("");

  const spokes = axes
    .map((a) => {
      const x = cx + Math.cos(a.angle) * maxR;
      const y = cy + Math.sin(a.angle) * maxR;
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e4dccf" stroke-width="1"/>`;
    })
    .join("");

  const dataPts = axes
    .map((a) => {
      const pct = clamp(dims[a.key] || 50, 10, 100) / 100;
      const x = cx + Math.cos(a.angle) * maxR * pct;
      const y = cy + Math.sin(a.angle) * maxR * pct;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const dots = axes
    .map((a) => {
      const pct = clamp(dims[a.key] || 50, 10, 100) / 100;
      const x = cx + Math.cos(a.angle) * maxR * pct;
      const y = cy + Math.sin(a.angle) * maxR * pct;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${accentColor}" stroke="#ffffff" stroke-width="2"/>`;
    })
    .join("");

  const labels = axes
    .map((a) => {
      const val = dims[a.key] || 50;
      const cos = Math.cos(a.angle);
      const sin = Math.sin(a.angle);
      if (Math.abs(cos) < 0.1) {
        const labelY = sin < 0 ? cy - maxR - 26 : cy + maxR + 20;
        const valY = labelY + 16;
        return `<text x="${cx}" y="${labelY}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2d3330">${a.label}</text>
        <text x="${cx}" y="${valY}" text-anchor="middle" font-size="12" font-weight="700" fill="${accentColor}">${val} / 100</text>`;
      }
      const lx = cos > 0 ? cx + maxR + 14 : cx - maxR - 14;
      const anchor = cos > 0 ? "start" : "end";
      return `<text x="${lx}" y="${cy - 3}" text-anchor="${anchor}" font-size="12.5" font-weight="700" fill="#2d3330">${a.label}</text>
      <text x="${lx}" y="${cy + 14}" text-anchor="${anchor}" font-size="12" font-weight="700" fill="${accentColor}">${val} / 100</text>`;
    })
    .join("");

  return `<svg viewBox="-86 -26 462 332" role="img" aria-label="4-dimension charisma radar chart">
    ${rings}
    ${spokes}
    <polygon points="${dataPts}" fill="${accentColor}" fill-opacity="0.18" stroke="${accentColor}" stroke-width="2.5" stroke-linejoin="round"/>
    ${dots}
    ${labels}
  </svg>`;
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

  ctx.save();
  ctx.shadowColor = "rgba(29, 34, 32, 0.08)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, 64, 64, 952, 1222, 40);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, 64, 64, 952, 1222, 40);
  ctx.strokeStyle = "#e5dccd";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#a35b1c";
  ctx.font = "700 24px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  const topHeader = cleanName
    ? `${cleanName.toUpperCase()}'S CHARISMA STYLE`
    : "MY CHARISMA QUIZ RESULT";
  ctx.fillText(topHeader, 540, 130);

  // Draw vintage woodcut PNG emblem cleanly inside circular medallion frame
  const emblemImg = await loadImageAsset(ANIMAL_IMAGES[archetype.id]);
  if (emblemImg) {
    drawCircularEmblem(ctx, emblemImg, 540, 266, 224);
  }

  ctx.fillStyle = "#1d2220";
  ctx.font = '700 60px Georgia, "Palatino Linotype", serif';
  ctx.textAlign = "center";
  ctx.fillText(archetype.name, 540, 442);

  ctx.fillStyle = "#24574e";
  ctx.font = "700 26px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(`${archetype.styleName.toUpperCase()}  •  ${result.primaryMatch}% MATCH`, 540, 486);

  ctx.fillStyle = "#565d59";
  ctx.font = "400 25px -apple-system, BlinkMacSystemFont, sans-serif";
  wrapCanvasText(ctx, archetype.tagline, 540, 538, 780, 35);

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
    ctx.fillStyle = "#1d2220";
    ctx.font = "700 24px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(dim.label, barX, y);

    ctx.textAlign = "right";
    ctx.fillStyle = "#24574e";
    ctx.fillText(`${score} / 100`, barX + barW, y);

    drawRoundedRect(ctx, barX, y + 14, barW, 18, 9);
    ctx.fillStyle = "#efe8dc";
    ctx.fill();

    const fillW = Math.max(24, (barW * score) / 100);
    const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    barGrad.addColorStop(0, "#24574e");
    barGrad.addColorStop(1, "#c5742c");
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
      document.getElementById("friend-card-bars").innerHTML = DIMENSIONS.map((dim) => {
        const val = friendDims[dim.key];
        return `<div>
          <div class="score-row-head"><span>${dim.label}</span><span>${val} / 100</span></div>
          <div class="score-bar-track"><div class="score-bar-fill" style="width:${val}%"></div></div>
        </div>`;
      }).join("");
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
    const waLink = document.getElementById("btn-share-whatsapp");
    const xLink = document.getElementById("btn-share-x");
    const previewLink = document.getElementById("btn-preview-challenge");

    if (panelTitle) {
      panelTitle.textContent = `Do your friends see you as ${primary.name} too?`;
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
      const url = buildChallengeUrl({
        name: enteredName,
        archetypeId: primary.id,
        dims: result.dims,
        picks,
        cid
      });
      const inviteText = buildInviteCopy(enteredName, url);
      latestChallenge = { name: enteredName, url, inviteText, cid };

      trackEvent("challenge_create", {
        source_mode: "solo_16",
        archetype: primary.id,
        cid
      });

      if (sharePreview) {
        sharePreview.innerHTML = `<strong>Ready to send:</strong> ${escapeHtml(inviteText)}`;
      }
      if (waLink) {
        waLink.href = `https://wa.me/?text=${encodeURIComponent(inviteText)}`;
        waLink.onclick = () => {
          trackEvent("challenge_share", { channel: "whatsapp", archetype: primary.id, cid, from_invite: false });
          trackEvent("share_result_link", { archetype: primary.id, channel: "whatsapp" });
        };
      }
      if (xLink) {
        xLink.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(inviteText)}`;
        xLink.onclick = () => {
          trackEvent("challenge_share", { channel: "x", archetype: primary.id, cid, from_invite: false });
          trackEvent("share_result_link", { archetype: primary.id, channel: "x" });
        };
      }
      if (previewLink) {
        previewLink.href = url;
      }

      const supportsNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
      if (nativeBtn) {
        nativeBtn.hidden = !supportsNativeShare;
        nativeBtn.onclick = async () => {
          try {
            await navigator.share({
              title: `Can you guess ${enteredName}'s Charisma Animal?`,
              text: buildInviteCopy(enteredName, "").trim(),
              url
            });
            trackEvent("challenge_share", { channel: "native", archetype: primary.id, cid, from_invite: false });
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
              showToast("Invite & challenge link copied! Send it to a friend.");
            } else {
              window.prompt("Copy your friend challenge invite:", inviteText);
            }
          } catch {
            window.prompt("Copy your friend challenge invite:", inviteText);
          }
          trackEvent("challenge_share", { channel: "copy", archetype: primary.id, cid, from_invite: false });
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

    document.getElementById("result-bars").innerHTML = DIMENSIONS.map((dim) => {
      const val = result.dims[dim.key];
      return `<div>
        <div class="score-row-head">
          <span>${dim.label}</span>
          <span>${val} / 100</span>
        </div>
        <div class="score-bar-track">
          <div class="score-bar-fill" style="width:${val}%"></div>
        </div>
      </div>`;
    }).join("");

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
