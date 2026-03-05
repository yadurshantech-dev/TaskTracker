/**
 * utils.js — Confetti, focus mode / Pomodoro timer, misc helpers.
 */

/* ── Confetti ──────────────────────────────────────────── */
function launchConfetti() {
  const colors = ['#58cc02','#89e219','#ff9600','#ff4b4b','#1cb0f6','#ce82ff'];
  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `
      left:${Math.random()*100}vw;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      width:${6+Math.random()*8}px;
      height:${6+Math.random()*8}px;
      border-radius:${Math.random()>0.5?'50%':'2px'};
      animation-delay:${Math.random()*0.6}s;
      animation-duration:${1.2+Math.random()*1}s;
    `;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

/* ── Focus / Pomodoro ──────────────────────────────────── */
const FocusMode = (() => {
  let timer    = null;
  let seconds  = 25 * 60;
  let running  = false;
  let isPaused = false;

  function open() {
    document.getElementById('focus-overlay').classList.add('active');
    reset();
    render();
  }

  function close() {
    document.getElementById('focus-overlay').classList.remove('active');
    clearInterval(timer);
    running = false;
  }

  function start() {
    if (running) return;
    running = true;
    isPaused = false;
    timer = setInterval(() => {
      if (seconds <= 0) {
        clearInterval(timer);
        running = false;
        onComplete();
        return;
      }
      seconds--;
      render();
    }, 1000);
    document.getElementById('focus-btn-start').style.display = 'none';
    document.getElementById('focus-btn-pause').style.display = '';
  }

  function pause() {
    if (!running) return;
    clearInterval(timer);
    running  = false;
    isPaused = true;
    document.getElementById('focus-btn-start').style.display = '';
    document.getElementById('focus-btn-start').textContent   = 'Resume';
    document.getElementById('focus-btn-pause').style.display = 'none';
  }

  function reset() {
    clearInterval(timer);
    running  = false;
    isPaused = false;
    seconds  = 25 * 60;
    const startBtn = document.getElementById('focus-btn-start');
    const pauseBtn = document.getElementById('focus-btn-pause');
    if (startBtn) { startBtn.style.display = ''; startBtn.textContent = 'Start'; }
    if (pauseBtn)  pauseBtn.style.display = 'none';
    render();
  }

  function render() {
    const m = String(Math.floor(seconds / 60)).padStart(2,'0');
    const s = String(seconds % 60).padStart(2,'0');
    const el = document.getElementById('focus-timer');
    if (el) el.textContent = `${m}:${s}`;
    // Arc progress
    const pct   = 1 - seconds / (25 * 60);
    const circ  = 2 * Math.PI * 90; // r=90
    const dash  = pct * circ;
    const arc   = document.getElementById('focus-arc');
    if (arc) {
      arc.style.strokeDashoffset = circ - dash;
    }
  }

  function onComplete() {
    BirdMascot.setState('excited');
    const el = document.getElementById('focus-timer');
    if (el) el.textContent = 'Done! 🎉';
    // Give XP bonus
    XPSystem.addXP(25);
    XPSystem.render();
  }

  return { open, close, start, pause, reset };
})();
