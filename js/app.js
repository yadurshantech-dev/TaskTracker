/**
 * app.js — Main entry point. Wires everything together.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Init ────────────────────────────────────────────── */
  StreakSystem.checkReset();
  TaskSystem.load();
  TaskSystem.renderList();
  TaskSystem.updateDailyProgress();
  XPSystem.render();
  StreakSystem.render();
  BirdMascot.init();
  applyDarkMode();

  /* ── Add Task Form ───────────────────────────────────── */
  const form    = document.getElementById('add-task-form');
  const input   = document.getElementById('task-input');
  const sizeEl  = document.getElementById('task-size');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      TaskSystem.addTask(text, sizeEl ? sizeEl.value : 'medium');
      input.value = '';
      input.focus();
      BirdMascot.setState('happy');
    });
  }

  /* ── Nav Tabs ────────────────────────────────────────── */
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = btn.dataset.page;
      if (page === 'achievements') {
        window.location.href = 'pages/achievements.html';
      } else if (page === 'settings') {
        window.location.href = 'pages/settings.html';
      }
    });
  });

  /* ── Focus Mode Button ───────────────────────────────── */
  const focusBtn = document.getElementById('btn-focus');
  if (focusBtn) focusBtn.addEventListener('click', FocusMode.open);

  const focusClose = document.getElementById('focus-close');
  if (focusClose) focusClose.addEventListener('click', FocusMode.close);

  const focusStart = document.getElementById('focus-btn-start');
  if (focusStart) focusStart.addEventListener('click', FocusMode.start);

  const focusPause = document.getElementById('focus-btn-pause');
  if (focusPause) focusPause.addEventListener('click', FocusMode.pause);

  const focusReset = document.getElementById('focus-btn-reset');
  if (focusReset) focusReset.addEventListener('click', FocusMode.reset);

  /* ── Mystery Box ─────────────────────────────────────── */
  const mysteryBox = document.getElementById('mystery-box');
  if (mysteryBox) {
    mysteryBox.addEventListener('click', () => {
      mysteryBox.classList.add('open');
      setTimeout(() => mysteryBox.classList.remove('open'), 2000);
      const rewards = ['+5 XP Bonus!','Keep it up! 🌟','You\'re a star! ⭐','Lucky Bird! 🍀','Double Vibes! 🎵'];
      const msg = rewards[Math.floor(Math.random() * rewards.length)];
      if (msg.includes('XP')) XPSystem.addXP(5);
      showToast(msg);
      XPSystem.render();
    });
  }

  /* ── Dark Mode Toggle (from header) ─────────────────── */
  const dmToggle = document.getElementById('header-dark-toggle');
  if (dmToggle) {
    dmToggle.addEventListener('click', () => {
      const isDark = document.body.classList.toggle('dark');
      Storage.set(Storage.KEYS.DARK_MODE, isDark);
      dmToggle.textContent = isDark ? '☀️' : '🌙';
    });
    const isDark = Storage.get(Storage.KEYS.DARK_MODE, false);
    dmToggle.textContent = isDark ? '☀️' : '🌙';
  }
});

/* ── Helpers ─────────────────────────────────────────── */

function applyDarkMode() {
  const isDark = Storage.get(Storage.KEYS.DARK_MODE, false);
  document.body.classList.toggle('dark', isDark);
}

function showToast(msg) {
  const t = document.createElement('div');
  t.className = 'simple-toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('show'), 50);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 2500);
}
