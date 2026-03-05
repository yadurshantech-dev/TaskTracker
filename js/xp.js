/**
 * xp.js — XP gain, levelling, and progress bar logic.
 */

const XPSystem = (() => {
  // XP thresholds per level (cumulative)
  const LEVELS = [
    { level: 1,  title: 'Beginner',            xpNeeded: 0   },
    { level: 2,  title: 'Getting Started',     xpNeeded: 50  },
    { level: 3,  title: 'On a Roll',           xpNeeded: 120 },
    { level: 4,  title: 'Task Warrior',        xpNeeded: 220 },
    { level: 5,  title: 'Consistent',          xpNeeded: 350 },
    { level: 6,  title: 'Dedicated',           xpNeeded: 520 },
    { level: 7,  title: 'Productivity Pro',    xpNeeded: 730 },
    { level: 8,  title: 'Flow State',          xpNeeded: 990 },
    { level: 9,  title: 'Unstoppable',         xpNeeded: 1300},
    { level: 10, title: 'Productivity Master', xpNeeded: 1700},
  ];

  function getData() {
    return {
      xp:    Storage.get(Storage.KEYS.XP, 0),
      level: Storage.get(Storage.KEYS.LEVEL, 1),
    };
  }

  function getLevelInfo(xp) {
    let current = LEVELS[0];
    let next    = LEVELS[1];
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (xp >= LEVELS[i].xpNeeded) {
        current = LEVELS[i];
        next    = LEVELS[i + 1] || null;
        break;
      }
    }
    return { current, next };
  }

  function addXP(amount) {
    let { xp } = getData();
    const oldLevel = getLevelInfo(xp).current.level;
    xp += amount;
    Storage.set(Storage.KEYS.XP, xp);
    const { current, next } = getLevelInfo(xp);
    Storage.set(Storage.KEYS.LEVEL, current.level);
    const leveledUp = current.level > oldLevel;
    return { xp, levelInfo: { current, next }, leveledUp };
  }

  function getProgress() {
    const { xp } = getData();
    const { current, next } = getLevelInfo(xp);
    if (!next) return { percent: 100, xpInLevel: xp - current.xpNeeded, xpNeeded: 0 };
    const xpInLevel  = xp - current.xpNeeded;
    const xpNeeded   = next.xpNeeded - current.xpNeeded;
    const percent     = Math.min(100, Math.round((xpInLevel / xpNeeded) * 100));
    return { percent, xpInLevel, xpNeeded };
  }

  function render() {
    const { xp } = getData();
    const { current, next } = getLevelInfo(xp);
    const prog = getProgress();

    const lvlEl  = document.getElementById('level-badge');
    const titleEl = document.getElementById('level-title');
    const barEl  = document.getElementById('xp-bar-fill');
    const xpText = document.getElementById('xp-text');

    if (lvlEl)   lvlEl.textContent  = current.level;
    if (titleEl) titleEl.textContent = current.title;
    if (xpText)  xpText.textContent = next
      ? `${prog.xpInLevel} / ${prog.xpNeeded} XP`
      : `${xp} XP — Max Level!`;
    if (barEl) {
      barEl.style.width = prog.percent + '%';
    }
  }

  return { addXP, getProgress, getLevelInfo, getData, render, LEVELS };
})();
