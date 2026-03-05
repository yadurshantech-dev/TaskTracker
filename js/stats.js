/**
 * stats logic used across pages.
 * Stats object is embedded in app.js for the main page
 * and read by achievements.html / settings.html.
 */

const Stats = (() => {
  function getData() {
    return Storage.get(Storage.KEYS.STATS, {
      totalCompleted: 0,
      totalAdded: 0,
      bestStreak: 0,
      weeklyCompleted: {}, // "YYYY-MM-DD": count
    });
  }

  function save(data) {
    Storage.set(Storage.KEYS.STATS, data);
  }

  function recordComplete() {
    const data  = getData();
    const today = new Date().toISOString().slice(0, 10);
    data.totalCompleted++;
    data.weeklyCompleted[today] = (data.weeklyCompleted[today] || 0) + 1;
    // Trim to last 30 days
    const keys = Object.keys(data.weeklyCompleted).sort();
    if (keys.length > 30) delete data.weeklyCompleted[keys[0]];
    // Best streak
    const streak = StreakSystem.getCount();
    if (streak > data.bestStreak) data.bestStreak = streak;
    save(data);
  }

  function recordAdd() {
    const data = getData();
    data.totalAdded++;
    save(data);
  }

  function getWeeklyCount() {
    const data = getData();
    let count  = 0;
    const now  = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      count += data.weeklyCompleted[key] || 0;
    }
    return count;
  }

  function getTodayCount() {
    const data  = getData();
    const today = new Date().toISOString().slice(0, 10);
    return data.weeklyCompleted[today] || 0;
  }

  return { getData, recordComplete, recordAdd, getWeeklyCount, getTodayCount };
})();
