/**
 * streak.js — Daily streak tracking and display.
 */

const StreakSystem = (() => {
  function todayStr() {
    return new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  }

  function yesterday() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  function getData() {
    return Storage.get(Storage.KEYS.STREAK, { count: 0, lastDate: null });
  }

  /**
   * Call when user completes a task. Increments streak if needed.
   * Returns the new streak count.
   */
  function markActivity() {
    const today = todayStr();
    let data = getData();

    if (data.lastDate === today) {
      // Already counted today
      return data.count;
    }

    if (data.lastDate === yesterday()) {
      // Consecutive day
      data.count += 1;
    } else if (data.lastDate === null || data.lastDate < yesterday()) {
      // Missed a day or first ever
      data.count = 1;
    }

    data.lastDate = today;
    Storage.set(Storage.KEYS.STREAK, data);
    return data.count;
  }

  /**
   * Check if streak should be reset (missed a day) — call on app load.
   */
  function checkReset() {
    const today = todayStr();
    let data = getData();
    if (data.lastDate && data.lastDate < yesterday()) {
      // Missed days — reset
      data.count = 0;
      data.lastDate = null;
      Storage.set(Storage.KEYS.STREAK, data);
    }
    return data;
  }

  function getCount() {
    return getData().count;
  }

  function render() {
    const count = getCount();
    const el = document.getElementById('streak-count');
    if (el) el.textContent = count;

    // Animate fire if streak > 0
    const fireEl = document.getElementById('streak-fire');
    if (fireEl) {
      fireEl.classList.toggle('active', count > 0);
    }
  }

  return { markActivity, checkReset, getCount, render };
})();
