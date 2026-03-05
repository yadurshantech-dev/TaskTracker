/**
 * tasks.js — Task CRUD, completion logic, and rendering.
 */

const TaskSystem = (() => {
  let tasks = [];

  const XP_VALUES = { small: 10, medium: 15, large: 20 };

  /* ── Persistence ─────────────────────────────────────── */

  function load() {
    tasks = Storage.get(Storage.KEYS.TASKS, []);
  }

  function save() {
    Storage.set(Storage.KEYS.TASKS, tasks);
  }

  /* ── CRUD ────────────────────────────────────────────── */

  function addTask(text, size = 'medium') {
    const task = {
      id:        Date.now(),
      text:      text.trim(),
      size,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    tasks.unshift(task);
    save();
    renderList();
    Stats.recordAdd();
    return task;
  }

  function completeTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task || task.completed) return null;

    task.completed   = true;
    task.completedAt = new Date().toISOString();
    save();

    // XP
    const xpAmount = XP_VALUES[task.size] || 10;
    const xpResult = XPSystem.addXP(xpAmount);

    // Streak
    const streak = StreakSystem.markActivity();

    // Stats
    Stats.recordComplete();

    // Achievements check
    AchievementSystem.check();

    // UI updates
    renderList();
    XPSystem.render();
    StreakSystem.render();
    updateDailyProgress();

    // Floating XP
    showXPFloat(xpAmount);

    // Bird reaction
    const todayDone = getTodayCount();
    const goal      = Storage.get(Storage.KEYS.DAILY_GOAL, 5);
    if (todayDone >= goal) {
      BirdMascot.setState('celebrating');
      launchConfetti();
    } else {
      BirdMascot.setState('happy');
    }

    return { task, xpResult, streak };
  }

  function deleteTask(id) {
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) return;
    tasks.splice(idx, 1);
    save();
    renderList();
    updateDailyProgress();
  }

  /* ── Queries ─────────────────────────────────────────── */

  function getAll() { return tasks; }

  function getTodayCount() {
    const today = new Date().toISOString().slice(0, 10);
    return tasks.filter(t => t.completed && t.completedAt && t.completedAt.startsWith(today)).length;
  }

  function getTodayTotal() {
    const today = new Date().toISOString().slice(0, 10);
    return tasks.filter(t => t.createdAt.startsWith(today)).length;
  }

  /* ── Daily Progress ──────────────────────────────────── */

  function updateDailyProgress() {
    const goal    = Storage.get(Storage.KEYS.DAILY_GOAL, 5);
    const done    = getTodayCount();
    const pct     = Math.min(100, Math.round((done / goal) * 100));
    const barEl   = document.getElementById('daily-bar-fill');
    const textEl  = document.getElementById('daily-progress-text');
    const goalEl  = document.getElementById('daily-goal-num');
    if (barEl)  barEl.style.width = pct + '%';
    if (textEl) textEl.textContent = `${done} / ${goal} tasks`;
    if (goalEl) goalEl.textContent = goal;
  }

  /* ── Render ──────────────────────────────────────────── */

  function renderList() {
    const container = document.getElementById('task-list');
    if (!container) return;

    if (tasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🐦</span>
          <p>No tasks yet! Add one to get started.</p>
        </div>`;
      return;
    }

    // Sort: incomplete first, then complete
    const sorted = [...tasks].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return b.id - a.id;
    });

    container.innerHTML = sorted.map(task => `
      <div class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}" id="task-${task.id}">
        <label class="task-check-wrap" onclick="TaskSystem.completeTask(${task.id})">
          <span class="task-checkbox ${task.completed ? 'checked' : ''}">
            ${task.completed ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
          </span>
        </label>
        <div class="task-content">
          <span class="task-text">${escHtml(task.text)}</span>
          <span class="task-badge task-size-${task.size}">${task.size} · +${XP_VALUES[task.size]} XP</span>
        </div>
        <button class="task-delete" onclick="TaskSystem.deleteTask(${task.id})" title="Delete task">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14H6L5 6"/>
            <path d="M10 11v6M14 11v6"/>
          </svg>
        </button>
      </div>
    `).join('');
  }

  /* ── Helpers ─────────────────────────────────────────── */

  function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function showXPFloat(amount) {
    const el = document.createElement('div');
    el.className = 'xp-float';
    el.textContent = `+${amount} XP`;
    // Place near XP bar
    const bar = document.getElementById('xp-bar-fill');
    if (bar) {
      const rect = bar.getBoundingClientRect();
      el.style.left = (rect.left + rect.width / 2) + 'px';
      el.style.top  = (rect.top + window.scrollY - 20) + 'px';
    }
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  return {
    load, addTask, completeTask, deleteTask,
    getAll, getTodayCount, getTodayTotal,
    updateDailyProgress, renderList,
  };
})();
