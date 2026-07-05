const UNLOCK_HOLD_MS = 1500;

const home = document.getElementById("home");
const cleaningScreen = document.getElementById("cleaning");
const startBtn = document.getElementById("startBtn");
const timerSeg = document.getElementById("timerSeg");
const statusEl = document.getElementById("status");
const countdownEl = document.getElementById("countdown");
const unlockBtn = document.getElementById("unlockBtn");
const unlockFill = document.getElementById("unlockFill");
const unlockHint = document.getElementById("unlockHint");

let isCleaning = false;
let blockedCount = 0;
let timerSecs = 30;

let countdownTimer = null;
let remaining = 0;

let holdRAF = null;
let holdStart = 0;

// ---- Timer segmented control ------------------------------------------------
timerSeg.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  [...timerSeg.children].forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  timerSecs = Number(btn.dataset.secs);
});

// ---- Swallow every key while cleaning is active -----------------------------
function swallow(e) {
  if (!isCleaning) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.type === "keydown" && !e.repeat) {
    blockedCount++;
    statusEl.textContent = `${blockedCount} keystroke${blockedCount === 1 ? "" : "s"} blocked`;
  }
}
window.addEventListener("keydown", swallow, true);
window.addEventListener("keyup", swallow, true);
window.addEventListener("keypress", swallow, true);

// ---- Start / stop -----------------------------------------------------------
async function startCleaning() {
  isCleaning = true;
  blockedCount = 0;
  statusEl.textContent = "0 keystrokes blocked";
  home.classList.add("hidden");
  cleaningScreen.classList.remove("hidden");

  await window.cleaning.start();

  if (timerSecs > 0) {
    remaining = timerSecs;
    tickCountdown();
  } else {
    countdownEl.textContent = "";
  }
}

function tickCountdown() {
  if (!isCleaning) return;
  if (remaining <= 0) {
    stopCleaning();
    return;
  }
  countdownEl.textContent = `Auto-unlock in ${remaining}s`;
  remaining--;
  countdownTimer = setTimeout(tickCountdown, 1000);
}

async function stopCleaning() {
  isCleaning = false;
  if (countdownTimer) clearTimeout(countdownTimer);
  countdownTimer = null;
  cancelHold();

  await window.cleaning.stop();

  cleaningScreen.classList.add("hidden");
  home.classList.remove("hidden");
}

startBtn.addEventListener("click", startCleaning);

// ---- Hold-to-unlock (mouse only) --------------------------------------------
function progressHold() {
  const elapsed = performance.now() - holdStart;
  const pct = Math.min(100, (elapsed / UNLOCK_HOLD_MS) * 100);
  unlockFill.style.width = pct + "%";
  unlockHint.textContent = `Unlocking… ${Math.floor(pct)}%`;
  if (elapsed >= UNLOCK_HOLD_MS) {
    resetHoldVisual();
    stopCleaning();
    return;
  }
  holdRAF = requestAnimationFrame(progressHold);
}

function startHold(e) {
  e.preventDefault();
  if (!isCleaning) return;
  holdStart = performance.now();
  holdRAF = requestAnimationFrame(progressHold);
}

function cancelHold() {
  if (holdRAF) cancelAnimationFrame(holdRAF);
  holdRAF = null;
  resetHoldVisual();
}

function resetHoldVisual() {
  unlockFill.style.width = "0%";
  unlockHint.textContent = "Press and hold with the mouse (1.5s)";
}

unlockBtn.addEventListener("mousedown", startHold);
unlockBtn.addEventListener("mouseup", cancelHold);
unlockBtn.addEventListener("mouseleave", cancelHold);
