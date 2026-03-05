/**
 * storage.js — LocalStorage wrapper for TaskBird
 * Handles all persistent data read/write with safe JSON parsing.
 */

const Storage = (() => {
  const KEYS = {
    TASKS:        'tb_tasks',
    STREAK:       'tb_streak',
    XP:           'tb_xp',
    LEVEL:        'tb_level',
    ACHIEVEMENTS: 'tb_achievements',
    DAILY_GOAL:   'tb_daily_goal',
    LAST_DATE:    'tb_last_date',
    STATS:        'tb_stats',
    DARK_MODE:    'tb_dark_mode',
    FOCUS:        'tb_focus',
  };

  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn(`[Storage] Failed to read "${key}":`, e);
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`[Storage] Failed to write "${key}":`, e);
    }
  }

  function remove(key) {
    localStorage.removeItem(key);
  }

  function clearAll() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  }

  return { get, set, remove, clearAll, KEYS };
})();
