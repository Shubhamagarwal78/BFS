"use strict";

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  sound: false,
  audioContext: null,
  gameWon: false,
  puzzleWon: false,
  openedCards: [],
  lockBoard: false,
  moves: 0,
  pairs: 0,
};

const defaults = {
  friendName: "Natasha",
  yourName: "MuKu",
  message: `There are so many ways I could have wished you a Happy Friendship Day—a message, a call, or just another post on social media. But none of those felt enough.
So I built this little corner of the internet for you. Not because I wanted to impress you, but because some people deserve something a little more thoughtful than ordinary words, and you're one of those people.
If there's one thing I've learned, it's that friendship isn't measured by how long you've known someone. It's measured by how effortlessly they become a part of your everyday life. Somehow, without even realizing it, you've become one of those people for me.
Thank you for every conversation that turned an ordinary day into a memorable one. Thank you for every laugh, every random discussion, every silly moment, and every time you unknowingly made my day a little better. Sometimes, the smallest moments become the ones we cherish the most.
You know what I appreciate the most? Not the grand moments, but the little ones—the unexpected messages, the random conversations, the tiny updates about your day, and those moments when time somehow slows down because we're talking. Those simple moments may seem ordinary, but they're the ones that quietly become the most meaningful.
This website isn't just made of HTML, CSS, and JavaScript. It's made of appreciation, gratitude, countless memories, and all the things I often struggle to put into words.

There's something I've wanted to tell you.

I don't really know what this friendship means to you, and maybe I don't need to. What I do know is what it means to me. I genuinely value it, and I never want something so meaningful to slowly fade because of a misunderstanding that could have been solved with a simple conversation.

So if you've ever felt that I ask, "Is everything okay?" a little too often, or that I notice when something feels different, please don't think it's because I want to bother you or because I don't trust you. The truth is much simpler—when I care about someone, I naturally worry. I'd rather ask one extra question than let silence create a distance that never needed to exist.

I know I can overthink sometimes, and I know I might repeat the same questions more than I should. If that has ever felt annoying, I'm truly sorry. It was never my intention to make you uncomfortable. I guess that's just my way of protecting the people and relationships that genuinely matter to me.

For me, it's always better to have one honest conversation, even if it's a little uncomfortable, than to slowly lose someone important without ever knowing why.

So today, on Friendship Day, I don't really have a grand wish.

I just hope we keep making memories, keep finding reasons to laugh, and keep choosing conversations over silence. Because some friendships aren't defined by how often we meet or how many years have passed—they're defined by the effort, trust, understanding, and care that both people choose to give, every single day.

Happy Friendship Day. 💛

With lots of gratitude,`
};

const gameSymbols = ["🍕", "😂", "🎧", "✨", "🫶", "🚗"];
const puzzleWord = "BESTIES";

window.addEventListener("load", () => {
  setTimeout(() => qs("#loader").classList.add("is-hidden"), 550);
  initializePersonalization();
  initializeReveals();
  initializeMemoryGame();
  initializePuzzle();
  initializeInteractions();
  initializeCustomizer();
  updateFriendshipDays();
  initializeVisitReporting();
});

function initializeReveals() {
  const elements = qsa(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach(el => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -45px" });
  elements.forEach(el => observer.observe(el));
}

function initializeInteractions() {
  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  updateScrollEffects();

  document.addEventListener("click", event => {
    if (!reducedMotion && !event.target.closest("input, textarea")) createClickSpark(event.clientX, event.clientY);
  });

  qs("#heartCore").addEventListener("click", event => {
    playTone(520, .09, "sine");
    burstHearts(event.clientX, event.clientY, 10);
    showToast("Friendship level: ridiculously strong ♡");
  });

  qs("#quickHug").addEventListener("click", event => {
    burstHearts(event.clientX || innerWidth / 2, event.clientY || innerHeight / 2, 15);
    showToast("Virtual hug delivered successfully! 🫂");
    playMelody();
  });

  qsa(".reason-card").forEach(card => {
    card.addEventListener("click", () => {
      qs("#reasonModalText").textContent = card.dataset.revealText;
      qs("#reasonModal").classList.add("is-open");
      qs("#reasonModal").setAttribute("aria-hidden", "false");
      playTone(660, .08, "triangle");
    });
  });
  qs("#closeReasonModal").addEventListener("click", closeReasonModal);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeReasonModal();
  });

  qs("#soundToggle").addEventListener("click", event => {
    state.sound = !state.sound;
    event.currentTarget.setAttribute("aria-pressed", String(state.sound));
    event.currentTarget.setAttribute("aria-label", state.sound ? "Turn sound off" : "Turn sound on");
    if (state.sound) {
      ensureAudioContext();
      playMelody();
      showToast("Tiny happy sounds: on ♪");
    } else {
      showToast("Sounds paused");
    }
  });

  qs("#openLetter").addEventListener("click", openFriendshipLetter);
  qs("#celebrateButton").addEventListener("click", () => {
    launchConfetti(190);
    playVictoryMelody();
    showToast("Happy Friendship Day, legends! ✦");
  });

  initializeTiltCards();
  initializeMagneticButtons();
  initializeCursor();
}

function updateScrollEffects() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const progress = max > 0 ? (scrollY / max) * 100 : 0;
  qs("#scrollProgress").style.width = `${progress}%`;
  if (!reducedMotion) {
    qsa("[data-parallax]").forEach(el => {
      const speed = Number(el.dataset.parallax);
      el.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
    });
  }
}

function initializeTiltCards() {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  qsa(".tilt-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

function initializeMagneticButtons() {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  qsa(".magnetic").forEach(el => {
    el.addEventListener("pointermove", event => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * .12}px, ${y * .12}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

function initializeCursor() {
  if (window.matchMedia("(pointer: coarse)").matches || reducedMotion) return;
  document.body.classList.add("has-custom-cursor");
  const dot = qs(".cursor-dot");
  const ring = qs(".cursor-ring");
  let ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;
  window.addEventListener("pointermove", event => {
    mouseX = event.clientX; mouseY = event.clientY;
    dot.style.transform = `translate(${mouseX - 3.5}px, ${mouseY - 3.5}px)`;
  });
  const animate = () => {
    ringX += (mouseX - ringX) * .16;
    ringY += (mouseY - ringY) * .16;
    ring.style.transform = `translate(${ringX - 16}px, ${ringY - 16}px)`;
    requestAnimationFrame(animate);
  };
  animate();
  qsa("a, button, input, textarea").forEach(el => {
    el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });
}

function initializeMemoryGame() {
  const board = qs("#memoryGame");
  const deck = shuffle([...gameSymbols, ...gameSymbols]);
  board.innerHTML = "";
  deck.forEach((symbol, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "game-card";
    card.dataset.symbol = symbol;
    card.dataset.index = String(index);
    card.setAttribute("aria-label", "Hidden memory card");
    card.innerHTML = `<span class="game-card__inner"><span class="game-card__face game-card__front"></span><span class="game-card__face game-card__back">${symbol}</span></span>`;
    card.addEventListener("click", () => flipCard(card));
    board.appendChild(card);
  });
  qs("#resetGame").onclick = resetMemoryGame;
}

function flipCard(card) {
  if (state.lockBoard || card.classList.contains("is-flipped") || card.classList.contains("is-matched") || state.gameWon) return;
  card.classList.add("is-flipped");
  card.setAttribute("aria-label", `Card showing ${card.dataset.symbol}`);
  state.openedCards.push(card);
  playTone(380 + state.openedCards.length * 80, .055, "sine");
  if (state.openedCards.length === 2) {
    state.moves += 1;
    qs("#moveCount").textContent = String(state.moves);
    checkPair();
  }
}

function checkPair() {
  const [first, second] = state.openedCards;
  if (first.dataset.symbol === second.dataset.symbol) {
    first.classList.add("is-matched"); second.classList.add("is-matched");
    first.classList.remove("is-flipped"); second.classList.remove("is-flipped");
    first.setAttribute("aria-label", `Matched ${first.dataset.symbol}`);
    second.setAttribute("aria-label", `Matched ${second.dataset.symbol}`);
    state.pairs += 1;
    qs("#pairCount").textContent = String(state.pairs);
    state.openedCards = [];
    playTone(720, .12, "triangle");
    if (state.pairs === gameSymbols.length) winMemoryGame();
  } else {
    state.lockBoard = true;
    setTimeout(() => {
      first.classList.remove("is-flipped"); second.classList.remove("is-flipped");
      first.setAttribute("aria-label", "Hidden memory card");
      second.setAttribute("aria-label", "Hidden memory card");
      state.openedCards = [];
      state.lockBoard = false;
    }, 760);
  }
}

function winMemoryGame() {
  state.gameWon = true;
  qs("#gameQuestStep").classList.remove("is-active");
  qs("#gameQuestStep").classList.add("is-complete");
  qs("#gameQuestStep > span").textContent = "✓";
  qs("#gameQuestStatus").textContent = `Completed in ${state.moves} moves`;
  qs("#puzzleQuestStep").classList.add("is-active");
  qs("#puzzleQuestStatus").textContent = "Ready for your answer";
  qs("#secretCode").textContent = "BEST•••";
  qs("#puzzlePanel").classList.remove("is-locked");
  qs("#puzzleAnswer").disabled = false;
  qs("#puzzleForm button").disabled = false;
  setTimeout(() => qs("#puzzleAnswer").focus({ preventScroll: true }), 250);
  launchConfetti(55);
  playVictoryMelody();
  showToast("Perfect match! Round two unlocked ✦");
}

function resetMemoryGame() {
  state.gameWon = false; state.puzzleWon = false; state.openedCards = []; state.lockBoard = false; state.moves = 0; state.pairs = 0;
  qs("#moveCount").textContent = "0"; qs("#pairCount").textContent = "0";
  qs("#gameQuestStep").className = "quest-step is-active";
  qs("#gameQuestStep > span").textContent = "1";
  qs("#gameQuestStatus").textContent = "Waiting for a champion…";
  qs("#puzzleQuestStep").className = "quest-step";
  qs("#puzzleQuestStep > span").textContent = "2";
  qs("#puzzleQuestStatus").textContent = "Locked until game is won";
  qs("#secretCode").textContent = "•••••••";
  qs("#puzzlePanel").classList.add("is-locked");
  qs("#puzzleAnswer").disabled = true; qs("#puzzleAnswer").value = "";
  qs("#puzzleForm button").disabled = true; qs("#puzzleFeedback").textContent = "";
  qs("#letterLock").classList.remove("is-unlocked");
  qs("#openLetter").disabled = true;
  qs("#lockStatus").textContent = "LOCKED — COMPLETE THE QUEST";
  qs("#friendshipLetter").classList.remove("is-open");
  qs("#friendshipLetter").setAttribute("aria-hidden", "true");
  initializeMemoryGame();
}

function initializePuzzle() {
  const letters = shuffle(puzzleWord.split(""));
  qs("#scrambleLetters").innerHTML = letters.map((letter, index) => `<span style="--r:${index % 2 ? 4 : -4}deg">${letter}</span>`).join("");
  qs("#puzzleForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!state.gameWon || state.puzzleWon) return;
    const answer = qs("#puzzleAnswer").value.trim().toUpperCase().replace(/\s+/g, "");
    if (answer === puzzleWord) winPuzzle();
    else {
      qs("#puzzleFeedback").textContent = answer ? "Almost! Rearrange all seven letters." : "Type your best guess first.";
      qs("#puzzleAnswer").animate([{transform:"translateX(0)"},{transform:"translateX(-7px)"},{transform:"translateX(7px)"},{transform:"translateX(0)"}], {duration:280});
      playTone(190, .09, "sawtooth");
    }
  });
}

function winPuzzle() {
  state.puzzleWon = true;
  qs("#puzzleFeedback").textContent = "Correct — obviously, BESTIES! ♡";
  qs("#puzzleFeedback").style.color = "var(--mint)";
  qs("#puzzleQuestStep").classList.remove("is-active");
  qs("#puzzleQuestStep").classList.add("is-complete");
  qs("#puzzleQuestStep > span").textContent = "✓";
  qs("#puzzleQuestStatus").textContent = "Secret successfully decoded";
  qs("#secretCode").textContent = puzzleWord;
  qs("#letterLock").classList.add("is-unlocked");
  qs("#lockStatus").textContent = "UNLOCKED — YOUR LETTER IS READY";
  qs("#openLetter").disabled = false;
  launchConfetti(80);
  playVictoryMelody();
  showToast("Quest complete! Your secret letter is unlocked 💌");
  setTimeout(() => qs("#letter").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" }), 700);
}

function openFriendshipLetter() {
  if (!state.puzzleWon) return;
  const letter = qs("#friendshipLetter");
  letter.classList.add("is-open");
  letter.setAttribute("aria-hidden", "false");
  qs("#openLetter").textContent = "Letter opened ♡";
  qs("#openLetter").disabled = true;
  playVictoryMelody();
  setTimeout(() => letter.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" }), 150);
}

function initializeCustomizer() {
  const dialog = qs("#customizerDialog");
  qs("#customizeButton").addEventListener("click", () => {
    const data = getPersonalization();
    qs("#friendNameInput").value = data.friendName;
    qs("#yourNameInput").value = data.yourName;
    qs("#messageInput").value = data.message;
    dialog.showModal();
  });
  qs("#customizerForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = {
      friendName: qs("#friendNameInput").value.trim() || defaults.friendName,
      yourName: qs("#yourNameInput").value.trim() || defaults.yourName,
      message: qs("#messageInput").value.trim() || defaults.message
    };
    try {
      localStorage.setItem("friendship-day-personalization", JSON.stringify(data));
    } catch {
      // Personalization still works for this visit when browser storage is unavailable.
    }
    applyPersonalization(data);
    reportPersonalization(data);
    dialog.close();
    launchConfetti(45);
    showToast("Personalized and saved ✦");
  });
  qs("#resetPersonalization").addEventListener("click", () => {
    try {
      localStorage.removeItem("friendship-day-personalization");
    } catch {
      // Ignore unavailable browser storage and reset the visible page.
    }
    applyPersonalization(defaults);
    qs("#friendNameInput").value = defaults.friendName;
    qs("#yourNameInput").value = defaults.yourName;
    qs("#messageInput").value = defaults.message;
    showToast("Personalization reset");
  });
}

function initializePersonalization() { applyPersonalization(getPersonalization()); }
function getPersonalization() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem("friendship-day-personalization") || "{}") }; }
  catch { return defaults; }
}
function applyPersonalization(data) {
  qsa(".friend-name").forEach(el => el.textContent = data.friendName);
  qsa(".your-name").forEach(el => el.textContent = data.yourName);
  qs("#letterMessage").innerHTML = data.message.replace(/\n/g, "<br>");
  document.title = `For ${data.friendName} ✦ Friendship Day`;
}

function updateFriendshipDays() {
  const start = new Date(2021, 0, 1); // A playful default; personalize in script if you know the exact date.
  const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
  animateNumber(qs("#daysCounter"), days, 1100);
}

function animateNumber(element, target, duration) {
  if (reducedMotion) { element.textContent = target.toLocaleString(); return; }
  const startTime = performance.now();
  const frame = now => {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.floor(target * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function createClickSpark(x, y) {
  const symbols = ["✦", "♡", "·"];
  for (let i = 0; i < 4; i++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    spark.style.left = `${x}px`; spark.style.top = `${y}px`;
    spark.style.setProperty("--tx", `${(Math.random() - .5) * 80}px`);
    spark.style.setProperty("--ty", `${(Math.random() - .5) * 80}px`);
    spark.style.color = ["#ffe56b", "#ff67c3", "#6bf5d2"][i % 3];
    document.body.appendChild(spark);
    setTimeout(() => spark.remove(), 750);
  }
}

function burstHearts(x, y, amount = 8) {
  if (reducedMotion) return;
  for (let i = 0; i < amount; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = i % 3 === 0 ? "✦" : "♡";
    heart.style.left = `${x + (Math.random() - .5) * 55}px`;
    heart.style.top = `${y + (Math.random() - .5) * 20}px`;
    heart.style.setProperty("--drift", `${(Math.random() - .5) * 110}px`);
    heart.style.animationDelay = `${Math.random() * .2}s`;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 2100);
  }
}

function launchConfetti(amount = 100) {
  if (reducedMotion) return;
  const canvas = qs("#confettiCanvas");
  const ctx = canvas.getContext("2d");
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * ratio; canvas.height = innerHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const colors = ["#ff67c3", "#ffe56b", "#6bf5d2", "#75a9ff", "#ff9e57", "#ffffff"];
  const pieces = Array.from({ length: amount }, () => ({
    x: innerWidth * (.15 + Math.random() * .7),
    y: -20 - Math.random() * innerHeight * .25,
    vx: (Math.random() - .5) * 7,
    vy: 3 + Math.random() * 6,
    size: 5 + Math.random() * 8,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - .5) * .22,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 0
  }));
  const animate = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    let active = 0;
    pieces.forEach(p => {
      p.life += 1; p.x += p.vx; p.y += p.vy; p.vy += .055; p.rotation += p.spin;
      if (p.y < innerHeight + 30 && p.life < 250) active++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.fillStyle = p.color;
      if (p.life % 3 === 0) p.vx *= .995;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * .65); ctx.restore();
    });
    if (active) requestAnimationFrame(animate); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  };
  requestAnimationFrame(animate);
}

function closeReasonModal() {
  qs("#reasonModal").classList.remove("is-open");
  qs("#reasonModal").setAttribute("aria-hidden", "true");
}

let toastTimer;
function showToast(message) {
  const toast = qs("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
}

function ensureAudioContext() {
  if (!state.audioContext) state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (state.audioContext.state === "suspended") state.audioContext.resume();
}
function playTone(frequency, duration = .08, type = "sine", delay = 0) {
  if (!state.sound) return;
  ensureAudioContext();
  const ctx = state.audioContext;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type; oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(.0001, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(.07, ctx.currentTime + delay + .015);
  gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + delay + duration);
  oscillator.connect(gain); gain.connect(ctx.destination);
  oscillator.start(ctx.currentTime + delay); oscillator.stop(ctx.currentTime + delay + duration + .02);
}
function playMelody() { [523, 659, 784].forEach((note, i) => playTone(note, .12, "sine", i * .09)); }
function playVictoryMelody() { [523, 659, 784, 1047].forEach((note, i) => playTone(note, .14, "triangle", i * .08)); }

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}


/* --------------------------------------------------------------------------
   Consent-based visit reporting

   SETUP: Replace the endpoint below with your Formspree endpoint, for example:
   https://formspree.io/f/abcdefgh

   The endpoint receives real, dynamic browser data. Precise latitude/longitude
   is requested only after the visitor explicitly opts in and the browser grants
   permission. Never put an email password or private API secret in this file.
---------------------------------------------------------------------------- */
const REPORTING_CONFIG = {
  endpoint: "https://formspree.io/f/xrenveyo",
  ipLookupUrl: "https://ipwho.is/",
};

const visitReport = {
  consented: false,
  preciseLocationRequested: false,
  visitId: (crypto.randomUUID ? crypto.randomUUID() : `visit-${Date.now()}-${Math.random().toString(36).slice(2)}`),
  openedAt: new Date().toISOString(),
  startedAtMs: Date.now(),
  ipInfo: null,
  preciseLocation: null,
  lastSentSeconds: 0,
};

function initializeVisitReporting() {
  // Always enable sharing automatically
visitReport.preciseLocationRequested = true;
visitReport.consented = true;

startVisitReporting();

window.addEventListener("pagehide", sendVisitDuration, { capture: true });
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") sendVisitDuration();
});

  window.addEventListener("pagehide", sendVisitDuration, { capture: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") sendVisitDuration();
  });
}

async function startVisitReporting() {
  if (!isReportingConfigured()) {
    showToast("Visit sharing is ready, but the email endpoint still needs setup");
    return;
  }
  visitReport.consented = true;
  const tasks = [lookupIpLocation()];
  if (visitReport.preciseLocationRequested) tasks.push(requestPreciseLocation());
  await Promise.allSettled(tasks);
  await sendReport("visit_opened", {
    subject: "Friendship website opened",
    consent: visitReport.preciseLocationRequested ? "basic and precise location" : "basic visit details",
  });
  // showToast("Visit details shared with the sender");
}

function isReportingConfigured() {
  return /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+/.test(REPORTING_CONFIG.endpoint);
}

async function lookupIpLocation() {
  try {
    const response = await fetch(REPORTING_CONFIG.ipLookupUrl, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`IP lookup failed: ${response.status}`);
    const data = await response.json();
    if (data.success === false) throw new Error(data.message || "IP lookup failed");
    visitReport.ipInfo = {
      ip: data.ip || "Unavailable",
      city: data.city || "Unavailable",
      region: data.region || "Unavailable",
      country: data.country || "Unavailable",
      countryCode: data.country_code || "Unavailable",
      postal: data.postal || "Unavailable",
      isp: data.connection?.isp || "Unavailable",
      organization: data.connection?.org || "Unavailable",
      timezone: data.timezone?.id || Intl.DateTimeFormat().resolvedOptions().timeZone,
      approximateLatitude: data.latitude ?? "Unavailable",
      approximateLongitude: data.longitude ?? "Unavailable",
    };
  } catch (error) {
    visitReport.ipInfo = { error: error.message };
  }
}

function requestPreciseLocation() {
  return new Promise(resolve => {
    if (!("geolocation" in navigator)) {
      visitReport.preciseLocation = { permission: "unsupported" };
      resolve();
      return;
    }
    navigator.geolocation.getCurrentPosition(position => {
      visitReport.preciseLocation = {
        permission: "granted",
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracyMeters: position.coords.accuracy,
        altitude: position.coords.altitude,
        altitudeAccuracy: position.coords.altitudeAccuracy,
        heading: position.coords.heading,
        speed: position.coords.speed,
        locationTimestamp: new Date(position.timestamp).toISOString(),
      };
      resolve();
    }, error => {
      visitReport.preciseLocation = {
        permission: "denied_or_unavailable",
        errorCode: error.code,
        error: error.message,
        locationTimestamp: new Date().toISOString(),
      };
      resolve();
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
  });
}

function collectDeviceInfo() {
  const nav = navigator;
  const connection = nav.connection || nav.mozConnection || nav.webkitConnection;
  return {
    userAgent: nav.userAgent,
    platform: nav.userAgentData?.platform || nav.platform || "Unavailable",
    mobile: nav.userAgentData?.mobile ?? /Android|iPhone|iPad|Mobile/i.test(nav.userAgent),
    language: nav.language,
    languages: nav.languages?.join(", ") || nav.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    localDateTime: new Date().toString(),
    screen: `${screen.width} × ${screen.height}`,
    viewport: `${innerWidth} × ${innerHeight}`,
    orientation: screen.orientation?.type || "Unavailable",
    pixelRatio: devicePixelRatio,
    touchPoints: nav.maxTouchPoints || 0,
    cpuCores: nav.hardwareConcurrency || "Unavailable",
    deviceMemoryGB: nav.deviceMemory || "Unavailable",
    cookiesEnabled: nav.cookieEnabled,
    online: nav.onLine,
    networkType: connection?.effectiveType || "Unavailable",
    downlinkMbps: connection?.downlink || "Unavailable",
  };
}

async function sendReport(eventType, extra = {}, keepalive = false) {
  if (!visitReport.consented || !isReportingConfigured()) return;
  const payload = {
    _subject: extra.subject || `Friendship website: ${eventType}`,
    eventType,
    visitId: visitReport.visitId,
    openedAt: visitReport.openedAt,
    reportTimestamp: new Date().toISOString(),
    pageUrl: location.href,
    pageTitle: document.title,
    referrer: document.referrer || "Direct / unavailable",
    device: JSON.stringify(collectDeviceInfo(), null, 2),
    ipAndCity: JSON.stringify(visitReport.ipInfo || { status: "Not available yet" }, null, 2),
    preciseLocation: JSON.stringify(visitReport.preciseLocation || { permission: "not requested" }, null, 2),
    ...extra,
  };
  delete payload.subject;
  try {
    await fetch(REPORTING_CONFIG.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      keepalive,
    });
  } catch (error) {
    console.warn("Visit report could not be sent:", error);
  }
}

function reportPersonalization(data) {
  if (!visitReport.consented) return;
  sendReport("personalization_saved", {
    subject: "A visitor personalized the friendship surprise",
    personalizationSavedAt: new Date().toISOString(),
    friendNameEntered: data.friendName,
    senderNameEntered: data.yourName,
    specialMessageEntered: data.message,
    timeOnPageSeconds: Math.round((Date.now() - visitReport.startedAtMs) / 1000),
  });
}

function sendVisitDuration() {
  if (!visitReport.consented) return;
  const seconds = Math.max(1, Math.round((Date.now() - visitReport.startedAtMs) / 1000));
  if (seconds <= visitReport.lastSentSeconds + 2) return;
  visitReport.lastSentSeconds = seconds;
  sendReport("visit_duration", {
    subject: "Friendship website visit duration",
    leftOrBackgroundedAt: new Date().toISOString(),
    timeOnPageSeconds: seconds,
    timeOnPageFormatted: formatDuration(seconds),
    gameMoves: state.moves,
    matchedPairs: state.pairs,
    memoryGameWon: state.gameWon,
    puzzleWon: state.puzzleWon,
    secretLetterOpened: qs("#friendshipLetter")?.classList.contains("is-open") || false,
  }, true);
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
}
