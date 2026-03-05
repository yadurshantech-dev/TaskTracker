/**
 * achievements.js — Badge definitions and unlock logic.
 */

const AchievementSystem = (() => {
  const BADGES = [
    {
      id:    'first_task',
      name:  'First Flight',
      desc:  'Complete your first task',
      icon:  '🐣',
      check: (s) => s.totalCompleted >= 1,
    },
    {
      id:    'five_tasks',
      name:  'Getting Warmed Up',
      desc:  'Complete 5 tasks',
      icon:  '✨',
      check: (s) => s.totalCompleted >= 5,
    },
    {
      id:    'twenty_tasks',
      name:  'Task Titan',
      desc:  'Complete 20 tasks',
      icon:  '⚡',
      check: (s) => s.totalCompleted >= 20,
    },
    {
      id:    'fifty_tasks',
      name:  'Centurion',
      desc:  'Complete 50 tasks',
      icon:  '🏆',
      check: (s) => s.totalCompleted >= 50,
    },
    {
      id:    'streak_3',
      name:  '3 Day Streak',
      desc:  'Keep a 3-day streak',
      icon:  '🔥',
      check: (s, streak) => streak >= 3,
    },
    {
      id:    'streak_7',
      name:  'Week Warrior',
      desc:  'Keep a 7-day streak',
      icon:  '🌟',
      check: (s, streak) => streak >= 7,
    },
    {
      id:    'streak_30',
      name:  'Monthly Legend',
      desc:  'Keep a 30-day streak',
      icon:  '👑',
      check: (s, streak) => streak >= 30,
    },
    {
      id:    'level_5',
      name:  'Level 5 Hero',
      desc:  'Reach Level 5',
      icon:  '🚀',
      check: (s, streak, xp) => XPSystem.getData().level >= 5,
    },
    {
      id:    'level_10',
      name:  'Productivity Master',
      desc:  'Reach Level 10',
      icon:  '🌈',
      check: (s, streak, xp) => XPSystem.getData().level >= 10,
    },
    {
      id:    'daily_goal',
      name:  'Daily Champion',
      desc:  'Complete your daily goal',
      icon:  '🎯',
      check: (s) => {
        const goal = Storage.get(Storage.KEYS.DAILY_GOAL, 5);
        return Stats.getTodayCount() >= goal;
      },
    },
  ];

  function getUnlocked() {
    return Storage.get(Storage.KEYS.ACHIEVEMENTS, []);
  }

  function check() {
    const unlocked = getUnlocked();
    const stats    = Stats.getData();
    const streak   = StreakSystem.getCount();
    const { xp }   = XPSystem.getData();

    let newOnes = [];
    BADGES.forEach(badge => {
      if (!unlocked.includes(badge.id) && badge.check(stats, streak, xp)) {
        unlocked.push(badge.id);
        newOnes.push(badge);
      }
    });

    if (newOnes.length > 0) {
      Storage.set(Storage.KEYS.ACHIEVEMENTS, unlocked);
      newOnes.forEach(b => showUnlockToast(b));
    }

    return newOnes;
  }

  function showUnlockToast(badge) {
    const toast = document.createElement('div');
    toast.className = 'achievement-toast';
    toast.innerHTML = `
      <span class="achievement-toast-icon">${badge.icon}</span>
      <div>
        <strong>Achievement Unlocked!</strong>
        <span>${badge.name}</span>
      </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 500);
    }, 3500);
  }

  function renderGrid(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const unlocked = getUnlocked();
    container.innerHTML = BADGES.map(b => `
      <div class="badge-card ${unlocked.includes(b.id) ? 'unlocked' : 'locked'}" title="${b.desc}">
        <div class="badge-icon">${b.icon}</div>
        <div class="badge-name">${b.name}</div>
        <div class="badge-desc">${b.desc}</div>
        ${unlocked.includes(b.id) ? '<div class="badge-check">✓</div>' : '<div class="badge-lock">🔒</div>'}
      </div>
    `).join('');
  }

  return { BADGES, check, getUnlocked, renderGrid, showUnlockToast };
})();
