import {
  ARCHETYPES,
  ARCHETYPE_ORDER,
  ANIMAL_IMAGES,
  CHALLENGE_QUESTION_INDICES,
  EXPRESS_QUESTION_INDICES,
  CHALLENGE_SCENARIOS,
  QUESTIONS
} from "./data.js";
import {
  trackEvent,
  escapeHtml,
  sanitizeName,
  generateCid,
  decodeChallengePayload,
  buildChallengeUrl,
  getShareSourceFromUrl,
  buildSmsHref,
  buildInviteCopy,
  getDuoPairKey,
  getDuoChemistry,
  renderAnimalImgHtml,
  loadImageAsset,
  drawRoundedRect,
  wrapCanvasText,
  drawCircularEmblem,
  downloadChallengeStoryCardPng
} from "./challenge-codec.js";
import { computeResult, showToast, downloadResultCardPng } from "./quiz.js";

const EXPRESS_QUESTIONS = EXPRESS_QUESTION_INDICES.map((idx) => QUESTIONS[idx]);

function fillName(template, name) {
  return template.replace(/\{name\}/g, name);
}

function getGuessVerdict(correctCount, animalHit, hostName) {
  if (correctCount >= 5 && animalHit) {
    return {
      title: `Mind Reader! You know ${hostName} inside out.`,
      sub: "You nailed their charisma animal AND predicted almost every social move."
    };
  }
  if (correctCount >= 5) {
    return {
      title: `Inner Circle Energy (${correctCount}/6)!`,
      sub: `You predicted ${hostName}'s real-life moves with scary accuracy—even with a surprise animal twist.`
    };
  }
  if (correctCount >= 3) {
    return {
      title: `Solid Intuition — with a Plot Twist!`,
      sub: `You definitely know ${hostName}, though a few of their social instincts might surprise you.`
    };
  }
  return {
    title: `Plot Twist! Wait… do you even know ${hostName}?`,
    sub: `${hostName}'s real social superpower is way more unexpected than you thought—screenshot this and send it back!`
  };
}

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI"];

function drawCollectorPosterFrame(ctx, w, h) {
  // Deep botanical-charcoal top collector theater band
  const bandGrad = ctx.createLinearGradient(0, 0, w, 460);
  bandGrad.addColorStop(0, "#162320");
  bandGrad.addColorStop(1, "#203933");
  drawRoundedRect(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.save();
  drawRoundedRect(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.clip();
  ctx.fillStyle = bandGrad;
  ctx.fillRect(56, 56, w - 112, 468);
  // Subtle warm gold divider under dark band
  ctx.fillStyle = "#d5a662";
  ctx.fillRect(56, 522, w - 112, 3);
  ctx.restore();

  // Outer card border + inner antique-gold hairline tarot border
  drawRoundedRect(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "#d8cab5";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawRoundedRect(ctx, 74, 74, w - 148, h - 148, 24);
  ctx.strokeStyle = "rgba(213, 166, 98, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Four celestial corner stars
  ctx.fillStyle = "#d5a662";
  ctx.font = "700 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("✦", 104, 110);
  ctx.fillText("✦", w - 104, 110);
  ctx.fillText("✦", 104, h - 94);
  ctx.fillText("✦", w - 104, h - 94);
}

async function downloadDuoCardPng({ hostName, hostArch, userName, userArch, duo, cid }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#faf6ef");
  grad.addColorStop(1, "#ede1ce");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  drawCollectorPosterFrame(ctx, 1080, 1350);

  ctx.textAlign = "center";
  ctx.fillStyle = "#e6be82";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("CHARISMA DUO EDITION  ·  COLLECTOR CARD", 540, 138);

  const [hostImg, userImg] = await Promise.all([
    loadImageAsset(ANIMAL_IMAGES[hostArch.id]),
    loadImageAsset(ANIMAL_IMAGES[userArch.id])
  ]);

  // Gold halo rings around both medallions
  [335, 745].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, 294, 122, 0, Math.PI * 2);
    ctx.strokeStyle = "#d5a662";
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  drawCircularEmblem(ctx, hostImg, 335, 294, 232);
  drawCircularEmblem(ctx, userImg, 745, 294, 232);

  // Center gold spark seal
  ctx.beginPath();
  ctx.arc(540, 294, 36, 0, Math.PI * 2);
  ctx.fillStyle = "#e6be82";
  ctx.fill();
  ctx.fillStyle = "#162320";
  ctx.font = "700 34px Georgia, serif";
  ctx.fillText("✦", 540, 306);

  const leftName = sanitizeName(hostName) || "Friend";
  const rightName = sanitizeName(userName) || "You";

  ctx.fillStyle = "#fdfaf4";
  ctx.font = "700 27px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(leftName, 335, 456);
  ctx.fillText(rightName, 745, 456);

  ctx.fillStyle = "#e6be82";
  ctx.font = "600 21px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(hostArch.name, 335, 488);
  ctx.fillText(userArch.name, 745, 488);

  // Chemistry pill
  drawRoundedRect(ctx, 290, 566, 500, 52, 26);
  ctx.fillStyle = "#e6f1ee";
  ctx.fill();
  ctx.fillStyle = "#24574e";
  ctx.font = "700 23px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(`${duo.chemistry}% CHEMISTRY  ·  ${duo.vibeTag.toUpperCase()}`, 540, 600);

  // Big Duo Title
  ctx.fillStyle = "#1d2220";
  ctx.font = '700 56px Georgia, "Palatino Linotype", serif';
  const titleEndY = wrapCanvasText(ctx, duo.title, 540, 696, 820, 66);

  // Summary
  ctx.fillStyle = "#565d59";
  ctx.font = "400 26px -apple-system, BlinkMacSystemFont, sans-serif";
  const sumEndY = wrapCanvasText(ctx, duo.summary, 540, titleEndY + 56, 780, 38);

  // Banter quote box
  const boxY = Math.min(990, Math.max(890, sumEndY + 46));
  drawRoundedRect(ctx, 132, boxY, 816, 152, 22);
  ctx.fillStyle = "#faf6ef";
  ctx.fill();
  ctx.strokeStyle = "#d5a662";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#a35b1c";
  ctx.font = "700 19px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("✦ GROUP CHAT REALITY CHECK ✦", 540, boxY + 38);

  ctx.fillStyle = "#1d2220";
  ctx.font = 'italic 24px Georgia, "Palatino Linotype", serif';
  wrapCanvasText(ctx, `"${duo.banter}"`, 540, boxY + 80, 720, 34);

  // Footer
  ctx.fillStyle = "#24574e";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Test your friend duo at mycharismaquiz.com/challenge", 540, 1232);

  const link = document.createElement("a");
  link.download = `charisma-duo-${hostArch.slug}-${userArch.slug}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();

  trackEvent("challenge_share", {
    channel: "duo_png",
    duo_pair: getDuoPairKey(hostArch.id, userArch.id),
    cid: cid || "direct",
    from_invite: true
  });
  showToast("Duo Chemistry card saved as PNG!");
}

function initChallengeApp() {
  const viewGuessAnimal = document.getElementById("view-guess-animal");
  const viewGuessQuiz = document.getElementById("view-guess-quiz");
  const viewGuessReveal = document.getElementById("view-guess-reveal");
  const viewExpressQuiz = document.getElementById("view-express-quiz");
  const viewDuoResult = document.getElementById("view-duo-result");

  const allViews = [
    viewGuessAnimal,
    viewGuessQuiz,
    viewGuessReveal,
    viewExpressQuiz,
    viewDuoResult
  ];

  function showView(target) {
    allViews.forEach((v) => {
      if (v) v.hidden = v !== target;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const params = new URLSearchParams(window.location.search);
  const hostChallenge = decodeChallengePayload(params.get("d"));
  const shareSource = getShareSourceFromUrl(window.location.search);

  // State
  let guessedAnimalId = null;
  let guessIndex = 0;
  const guessAnswers = new Array(CHALLENGE_SCENARIOS.length).fill(null);
  let guessAdvTimer = null;

  let expressIndex = 0;
  const expressAnswers = new Array(EXPRESS_QUESTIONS.length).fill(null);
  let expressAdvTimer = null;
  let hasTrackedExpressStart = false;
  let expressResult = null;

  // --- MODE A: FRIEND GUESS FLOW ---
  function startGuessAnimalStep() {
    const hostName = hostChallenge.name;
    document.title = `Can You Guess ${hostName}'s Charisma Animal? | My Charisma Quiz`;
    document.getElementById("guess-animal-title").textContent = `Can you guess ${hostName}'s Charisma Animal?`;
    document.getElementById("guess-animal-sub").textContent =
      `Before we reveal what ${hostName} actually scored—tap the animal vibe that fits them best.`;

    const grid = document.getElementById("animal-guess-grid");
    grid.innerHTML = ARCHETYPE_ORDER.map((id, idx) => {
      const a = ARCHETYPES[id];
      return `<button type="button" class="animal-guess-btn" data-id="${id}">
        <span class="tarot-numeral">${ROMAN_NUMERALS[idx] || ""}</span>
        <span class="animal-guess-avatar">${renderAnimalImgHtml(id, { size: 96 })}</span>
        <span class="animal-guess-name">${escapeHtml(a.name)}</span>
        <span class="animal-guess-style">${escapeHtml(a.styleName)}</span>
      </button>`;
    }).join("");

    grid.querySelectorAll(".animal-guess-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        guessedAnimalId = btn.dataset.id;
        grid.querySelectorAll(".animal-guess-btn").forEach((b) =>
          b.classList.toggle("is-selected", b === btn)
        );
        trackEvent("guess_start", {
          cid: hostChallenge.cid,
          gen: hostChallenge.gen,
          share_channel: shareSource,
          host_archetype: hostChallenge.archetypeId,
          guessed_animal: guessedAnimalId
        });
        window.setTimeout(() => {
          guessIndex = 0;
          renderGuessQuestion();
          showView(viewGuessQuiz);
        }, 160);
      });
    });

    showView(viewGuessAnimal);
  }

  function renderGuessQuestion() {
    const scenario = CHALLENGE_SCENARIOS[guessIndex];
    const total = CHALLENGE_SCENARIOS.length;
    const hostName = hostChallenge.name;

    document.getElementById("guess-step-label").textContent = `Guess ${guessIndex + 1} of ${total}`;
    document.getElementById("guess-context-tag").textContent = scenario.context;
    document.getElementById("guess-progress-fill").style.width = `${((guessIndex + 1) / total) * 100}%`;
    document.getElementById("guess-kicker").textContent = `What would ${hostName} do?`;
    document.getElementById("guess-prompt").textContent = fillName(scenario.prompt, hostName);

    const optionsEl = document.getElementById("guess-options");
    const letters = ["A", "B", "C", "D"];
    optionsEl.innerHTML = "";
    scenario.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      if (guessAnswers[guessIndex] === idx) btn.classList.add("is-selected");
      btn.innerHTML = `<span class="option-letter notranslate" translate="no">${letters[idx]}</span><span>${escapeHtml(fillName(optText, hostName))}</span>`;
      btn.addEventListener("click", () => selectGuessOption(idx));
      optionsEl.appendChild(btn);
    });
  }

  function selectGuessOption(idx) {
    guessAnswers[guessIndex] = idx;
    const buttons = document.getElementById("guess-options").querySelectorAll(".option-btn");
    buttons.forEach((b, i) => b.classList.toggle("is-selected", i === idx));

    window.clearTimeout(guessAdvTimer);
    guessAdvTimer = window.setTimeout(() => {
      if (guessIndex < CHALLENGE_SCENARIOS.length - 1) {
        const body = document.getElementById("guess-body");
        body.classList.add("is-transitioning");
        window.setTimeout(() => {
          guessIndex += 1;
          renderGuessQuestion();
          body.classList.remove("is-transitioning");
        }, 110);
      } else {
        renderGuessReveal();
      }
    }, 170);
  }

  document.getElementById("guess-back-btn").addEventListener("click", () => {
    window.clearTimeout(guessAdvTimer);
    if (guessIndex > 0) {
      guessIndex -= 1;
      renderGuessQuestion();
    } else {
      showView(viewGuessAnimal);
    }
  });

  function renderGuessReveal() {
    const hostName = hostChallenge.name;
    const actualArch = hostChallenge.archetype;
    const guessedArch = ARCHETYPES[guessedAnimalId] || ARCHETYPES.panther;
    const animalHit = guessedArch.id === actualArch.id;

    let correctCount = 0;
    CHALLENGE_SCENARIOS.forEach((_, idx) => {
      if (guessAnswers[idx] === hostChallenge.picks[idx]) correctCount += 1;
    });
    const pct = Math.round((correctCount / CHALLENGE_SCENARIOS.length) * 100);

    trackEvent("guess_complete", {
      cid: hostChallenge.cid,
      gen: hostChallenge.gen,
      share_channel: shareSource,
      guess_score: correctCount,
      guess_pct: pct,
      animal_hit: animalHit,
      host_archetype: actualArch.id
    });

    const verdict = getGuessVerdict(correctCount, animalHit, hostName);
    document.getElementById("reveal-score-pill").textContent = `${correctCount} / 6 Scenarios · ${pct}% Mind-Read`;
    document.getElementById("reveal-verdict-title").textContent = verdict.title;
    document.getElementById("reveal-verdict-sub").textContent = verdict.sub;

    document.getElementById("twist-guessed-avatar").innerHTML = renderAnimalImgHtml(guessedArch.id, { size: 96 });
    document.getElementById("twist-guessed-name").textContent = guessedArch.name;
    document.getElementById("twist-guessed-style").textContent = guessedArch.styleName;

    document.getElementById("twist-actual-label").textContent = `${hostName} Actually Scored`;
    document.getElementById("twist-actual-avatar").innerHTML = renderAnimalImgHtml(actualArch.id, { size: 96 });
    document.getElementById("twist-actual-name").textContent = actualArch.name;
    document.getElementById("twist-actual-style").textContent = actualArch.styleName;

    const twistBanner = document.getElementById("twist-verdict-banner");
    if (animalHit) {
      twistBanner.classList.remove("is-twist");
      twistBanner.innerHTML = `<strong>Spot-on animal read!</strong> You immediately clocked ${escapeHtml(hostName)} as <strong>${escapeHtml(actualArch.name)} (${escapeHtml(actualArch.styleName)})</strong>.`;
    } else {
      twistBanner.classList.add("is-twist");
      twistBanner.innerHTML = `<strong>Plot Twist!</strong> You saw <strong>${escapeHtml(guessedArch.name)}</strong>, but ${escapeHtml(hostName)} actually scored <strong>${escapeHtml(actualArch.name)} (${escapeHtml(actualArch.styleName)})</strong>!`;
    }

    const reactionBtn = document.getElementById("btn-copy-reaction");
    if (reactionBtn) {
      reactionBtn.textContent = `Copy my ${correctCount}/6 reaction for chat`;
      const reactionText = animalHit
        ? `I got ${correctCount}/6 on ${hostName}'s Charisma Vibe Check and immediately clocked them as ${actualArch.name} 😌`
        : `Plot twist on ${hostName}'s Charisma Vibe Check — I guessed ${guessedArch.name} (${correctCount}/6) and they're actually ${actualArch.name} 👀`;
      reactionBtn.onclick = async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(reactionText);
            showToast("Reaction copied! Drop it back into your chat.");
          } else {
            window.prompt("Copy your reaction for chat:", reactionText);
          }
        } catch {
          window.prompt("Copy your reaction for chat:", reactionText);
        }
        trackEvent("challenge_share", {
          channel: "reaction_copy",
          cid: hostChallenge.cid,
          gen: hostChallenge.gen,
          share_channel: shareSource,
          from_invite: true
        });
      };
    }

    const celebs = (actualArch.celebrityParallels || []).map((c) => c.name).join(" · ");
    document.getElementById("reveal-host-celebs").innerHTML =
      `<strong>${escapeHtml(hostName)}'s Energy Parallels:</strong> ${escapeHtml(celebs)} — <em>${escapeHtml(actualArch.tagline)}</em>`;

    document.getElementById("reveal-cta-title").textContent = animalHit
      ? `Now it's your turn — are you ${actualArch.name} too, or ${hostName}'s total opposite?`
      : `Plot twist settled — now what's YOUR Charisma Animal next to ${hostName}?`;
    document.getElementById("reveal-cta-desc").textContent =
      `8 quick scenarios · 45 seconds · no signup. Unlocks your Duo Chemistry card with ${hostName}.`;
    document.getElementById("btn-start-express-from-reveal").textContent =
      `Reveal My Animal & Duo Match →`;

    document.getElementById("breakdown-summary").textContent =
      `See all 6 guesses (${correctCount} right · ${6 - correctCount} plot twists)`;

    document.getElementById("breakdown-list").innerHTML = CHALLENGE_SCENARIOS.map((sc, idx) => {
      const myPick = guessAnswers[idx] ?? 0;
      const hostPick = hostChallenge.picks[idx] ?? 0;
      const hit = myPick === hostPick;
      return `<div class="breakdown-item ${hit ? "is-hit" : "is-miss"}">
        <div class="breakdown-q">${hit ? "✓" : "✕"} ${escapeHtml(sc.context)}</div>
        <div class="breakdown-meta">
          <strong>${escapeHtml(hostName)} picked:</strong> ${escapeHtml(fillName(sc.options[hostPick], hostName))}
          ${hit ? "" : `<br><strong>You guessed:</strong> ${escapeHtml(fillName(sc.options[myPick], hostName))}`}
        </div>
      </div>`;
    }).join("");

    document.getElementById("btn-start-express-from-reveal").onclick = () => {
      expressIndex = 0;
      renderExpressQuestion();
      showView(viewExpressQuiz);
    };

    showView(viewGuessReveal);
  }

  // --- MODE B: EXPRESS 8-QUESTION QUIZ & DUO UNLOCK ---
  function renderExpressQuestion() {
    const q = EXPRESS_QUESTIONS[expressIndex];
    const total = EXPRESS_QUESTIONS.length;
    document.getElementById("express-step-label").textContent = `Question ${expressIndex + 1} of ${total}`;
    document.getElementById("express-dim-tag").textContent = hostChallenge
      ? `Unlocking ${hostChallenge.name} × You`
      : "45-Second Express Quiz";
    document.getElementById("express-progress-fill").style.width = `${((expressIndex + 1) / total) * 100}%`;
    document.getElementById("express-context").textContent = q.context;
    document.getElementById("express-prompt").textContent = q.prompt;

    const optionsEl = document.getElementById("express-options");
    const letters = ["A", "B", "C", "D"];
    optionsEl.innerHTML = "";
    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      if (expressAnswers[expressIndex] === idx) btn.classList.add("is-selected");
      btn.innerHTML = `<span class="option-letter notranslate" translate="no">${letters[idx]}</span><span>${escapeHtml(opt.text)}</span>`;
      btn.addEventListener("click", () => selectExpressOption(idx));
      optionsEl.appendChild(btn);
    });

    document.getElementById("express-back-btn").disabled = expressIndex === 0;
  }

  function selectExpressOption(idx) {
    if (!hasTrackedExpressStart) {
      hasTrackedExpressStart = true;
      trackEvent("quiz_start", {
        mode: "express_8",
        from_invite: Boolean(hostChallenge)
      });
    }

    expressAnswers[expressIndex] = idx;
    const buttons = document.getElementById("express-options").querySelectorAll(".option-btn");
    buttons.forEach((b, i) => b.classList.toggle("is-selected", i === idx));

    window.clearTimeout(expressAdvTimer);
    expressAdvTimer = window.setTimeout(() => {
      if (expressIndex < EXPRESS_QUESTIONS.length - 1) {
        const body = document.getElementById("express-body");
        body.classList.add("is-transitioning");
        window.setTimeout(() => {
          expressIndex += 1;
          renderExpressQuestion();
          body.classList.remove("is-transitioning");
        }, 110);
      } else {
        finishExpressQuiz();
      }
    }, 170);
  }

  document.getElementById("express-back-btn").addEventListener("click", () => {
    window.clearTimeout(expressAdvTimer);
    if (expressIndex > 0) {
      expressIndex -= 1;
      renderExpressQuestion();
    }
  });

  function finishExpressQuiz() {
    expressResult = computeResult(expressAnswers, EXPRESS_QUESTIONS);
    const myArch = ARCHETYPES[expressResult.primaryId];

    trackEvent("quiz_complete", {
      mode: "express_8",
      archetype: myArch.id,
      secondary: expressResult.secondaryId,
      from_invite: Boolean(hostChallenge)
    });

    // Render Duo section if invited by a friend
    const duoSection = document.getElementById("duo-hero-section");
    const downloadDuoBtn = document.getElementById("btn-download-duo-png");
    if (hostChallenge) {
      const duo = getDuoChemistry(hostChallenge.archetypeId, myArch.id);
      const duoPair = getDuoPairKey(hostChallenge.archetypeId, myArch.id);
      trackEvent("duo_unlocked", {
        duo_pair: duoPair,
        cid: hostChallenge.cid,
        gen: hostChallenge.gen,
        share_channel: shareSource
      });

      document.getElementById("duo-host-avatar").innerHTML = renderAnimalImgHtml(hostChallenge.archetypeId, { size: 112 });
      document.getElementById("duo-host-label").textContent = `${hostChallenge.name} · ${hostChallenge.archetype.animal}`;
      document.getElementById("duo-you-avatar").innerHTML = renderAnimalImgHtml(myArch.id, { size: 112 });
      document.getElementById("duo-you-label").textContent = `You · ${myArch.animal}`;
      document.getElementById("duo-kicker").textContent = `${duo.chemistry}% Charisma Chemistry · ${duo.vibeTag}`;
      document.getElementById("duo-title").textContent = duo.title;
      document.getElementById("duo-summary").textContent = duo.summary;
      document.getElementById("duo-banter").textContent = `"${duo.banter}"`;

      duoSection.hidden = false;
      downloadDuoBtn.hidden = false;
      downloadDuoBtn.onclick = () => {
        const nameInput = document.getElementById("express-name-input");
        downloadDuoCardPng({
          hostName: hostChallenge.name,
          hostArch: hostChallenge.archetype,
          userName: nameInput ? nameInput.value : "You",
          userArch: myArch,
          duo,
          cid: hostChallenge.cid
        });
      };

      document.getElementById("express-challenge-title").textContent =
        `Send YOUR challenge back to ${hostChallenge.name} & friends`;
    } else {
      duoSection.hidden = true;
      downloadDuoBtn.hidden = true;
      document.getElementById("express-challenge-title").textContent =
        `Challenge friends to guess you are ${myArch.name}`;
    }

    // Render self result summary
    document.getElementById("express-emblem").innerHTML = renderAnimalImgHtml(myArch.id);
    document.getElementById("express-kicker").textContent = `Your Charisma Style · ${expressResult.primaryMatch}% Match`;
    document.getElementById("express-title").textContent = `${myArch.name} — ${myArch.styleName}`;
    document.getElementById("express-subtitle").textContent = myArch.tagline;
    document.getElementById("express-traits").innerHTML = myArch.traits
      .map((t) => `<span class="trait-chip">${escapeHtml(t)}</span>`)
      .join("");
    const celebs = (myArch.celebrityParallels || []).map((c) => c.name).join(" · ");
    document.getElementById("express-celeb-strip").innerHTML =
      `<strong>Energy Parallels:</strong> ${escapeHtml(celebs)}`;

    // Wire challenge creation form for reverse viral loop
    const form = document.getElementById("express-challenge-form");
    const nameInput = document.getElementById("express-name-input");
    const shareDock = document.getElementById("express-share-dock");
    const sharePreview = document.getElementById("express-share-preview");
    const nativeBtn = document.getElementById("btn-express-native");
    const copyBtn = document.getElementById("btn-express-copy");
    const msgLink = document.getElementById("btn-express-messages");
    const waLink = document.getElementById("btn-express-wa");
    const storyBtn = document.getElementById("btn-express-story");
    const previewLink = document.getElementById("btn-express-preview");

    shareDock.hidden = true;
    try {
      const savedName = window.localStorage.getItem("mcq_user_name_v1");
      const sameAsHost = hostChallenge && savedName && savedName.toLowerCase() === hostChallenge.name.toLowerCase();
      if (savedName && !sameAsHost && !nameInput.value) nameInput.value = savedName;
    } catch {
      // ignore
    }

    form.onsubmit = async (e) => {
      e.preventDefault();
      const enteredName = sanitizeName(nameInput.value);
      if (!enteredName) {
        nameInput.focus();
        showToast("Enter your first name to create your personal challenge link!");
        return;
      }
      try {
        window.localStorage.setItem("mcq_user_name_v1", enteredName);
      } catch {
        // ignore
      }

      // Extract the 6 challenge scenario answers from the 8 express answers
      const picks = CHALLENGE_QUESTION_INDICES.map((qIdx) => {
        const expPos = EXPRESS_QUESTION_INDICES.indexOf(qIdx);
        return expPos !== -1 ? (expressAnswers[expPos] ?? 0) : 0;
      });
      const newCid = generateCid();
      const nextGen = hostChallenge ? Math.min(5, hostChallenge.gen + 1) : 0;
      const parentCid = hostChallenge ? hostChallenge.cid : "";
      const payload = {
        name: enteredName,
        archetypeId: myArch.id,
        dims: expressResult.dims,
        picks,
        cid: newCid,
        gen: nextGen,
        parentCid
      };
      const copyUrl = buildChallengeUrl(payload, "cp");
      const nativeUrl = buildChallengeUrl(payload, "nat");
      const msgUrl = buildChallengeUrl(payload, "msg");
      const waUrl = buildChallengeUrl(payload, "wa");
      const previewUrl = buildChallengeUrl(payload, "prev");
      const inviteText = buildInviteCopy(enteredName, copyUrl);
      const fromInvite = Boolean(hostChallenge);

      trackEvent("challenge_create", {
        source_mode: "express_8",
        archetype: myArch.id,
        cid: newCid,
        gen: nextGen,
        parent_cid: parentCid || "none",
        from_invite: fromInvite
      });

      sharePreview.innerHTML = `<strong>Ready to send:</strong> ${escapeHtml(inviteText)}`;
      if (msgLink) {
        msgLink.href = buildSmsHref(buildInviteCopy(enteredName, msgUrl));
        msgLink.onclick = () => {
          trackEvent("challenge_share", {
            channel: "messages",
            archetype: myArch.id,
            cid: newCid,
            gen: nextGen,
            parent_cid: parentCid || "none",
            from_invite: fromInvite
          });
          trackEvent("share_result_link", { archetype: myArch.id, channel: "messages" });
        };
      }
      waLink.href = `https://wa.me/?text=${encodeURIComponent(buildInviteCopy(enteredName, waUrl))}`;
      waLink.onclick = () => {
        trackEvent("challenge_share", {
          channel: "whatsapp",
          archetype: myArch.id,
          cid: newCid,
          gen: nextGen,
          parent_cid: parentCid || "none",
          from_invite: fromInvite
        });
        trackEvent("share_result_link", { archetype: myArch.id, channel: "whatsapp" });
      };
      if (storyBtn) {
        storyBtn.onclick = async () => {
          await downloadChallengeStoryCardPng({
            name: enteredName,
            archetypeId: myArch.id,
            cid: newCid,
            gen: nextGen,
            parentCid,
            fromInvite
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
      previewLink.href = previewUrl;

      const supportsNative = typeof navigator !== "undefined" && typeof navigator.share === "function";
      nativeBtn.hidden = !supportsNative;
      nativeBtn.onclick = async () => {
        try {
          await navigator.share({
            title: `Can you guess ${enteredName}'s Charisma Animal?`,
            text: buildInviteCopy(enteredName, ""),
            url: nativeUrl
          });
          trackEvent("challenge_share", {
            channel: "native",
            archetype: myArch.id,
            cid: newCid,
            gen: nextGen,
            parent_cid: parentCid || "none",
            from_invite: fromInvite
          });
          trackEvent("share_result_link", { archetype: myArch.id, channel: "native" });
        } catch {
          // dismissed
        }
      };

      copyBtn.onclick = async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(inviteText);
            showToast("Invite & link copied! Paste it in your group chat or Story.");
          } else {
            window.prompt("Copy your invite:", inviteText);
          }
        } catch {
          window.prompt("Copy your invite:", inviteText);
        }
        trackEvent("challenge_share", {
          channel: "copy",
          archetype: myArch.id,
          cid: newCid,
          gen: nextGen,
          parent_cid: parentCid || "none",
          from_invite: fromInvite
        });
        trackEvent("share_result_link", { archetype: myArch.id, channel: "copy" });
      };

      shareDock.hidden = false;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(inviteText);
          showToast("Challenge link created & copied! Paste it in a chat.");
        } else {
          showToast("Challenge link ready! Tap Copy or Share below.");
        }
      } catch {
        showToast("Challenge link ready! Tap Copy or Share below.");
      }
    };

    document.getElementById("btn-download-express-png").onclick = () => {
      downloadResultCardPng(expressResult, nameInput ? nameInput.value : "");
    };

    showView(viewDuoResult);
  }

  // Keyboard shortcuts 1-4 for active quiz views
  document.addEventListener("keydown", (e) => {
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    const idx = ["1", "2", "3", "4"].indexOf(e.key);
    if (idx === -1) return;
    if (!viewGuessQuiz.hidden) {
      selectGuessOption(idx);
    } else if (!viewExpressQuiz.hidden) {
      selectExpressOption(idx);
    }
  });

  // Boot into Friend Guess Mode if valid ?d= token exists, otherwise Express Quiz Mode
  if (hostChallenge) {
    trackEvent("challenge_open", {
      cid: hostChallenge.cid,
      gen: hostChallenge.gen,
      parent_cid: hostChallenge.parentCid || "none",
      share_channel: shareSource,
      host_archetype: hostChallenge.archetypeId
    });
    startGuessAnimalStep();
  } else {
    renderExpressQuestion();
    showView(viewExpressQuiz);
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initChallengeApp);
}
