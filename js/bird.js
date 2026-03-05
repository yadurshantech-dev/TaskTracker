/**
 * bird.js — Mascot state machine and motivational messages.
 */

const BirdMascot = (() => {
  const MESSAGES = {
    idle:        ['Ready to tackle tasks! 🐦', 'What shall we do today?', 'I\'m here to help!'],
    happy:       ['Great job! Keep going! 🎉', 'You\'re on fire! 🔥', 'Awesome work! ✨'],
    excited:     ['WOW! You\'re amazing! 🚀', 'Look at you go!! 💪', 'INCREDIBLE! 🌟'],
    sad:         ['Don\'t give up! 😢', 'Come back, I miss you!', 'Let\'s try again! 💙'],
    celebrating: ['ALL DONE! You crushed it! 🎊', 'DAILY GOAL COMPLETE! 🏆', 'LEGEND! 🌈'],
  };

  let currentState = 'idle';
  let messageTimer  = null;

  function setState(state) {
    if (!MESSAGES[state]) return;
    currentState = state;

    const birdEl = document.getElementById('bird-mascot');
    if (!birdEl) return;

    // Remove all state classes
    birdEl.classList.remove('idle','happy','excited','sad','celebrating');
    birdEl.classList.add(state);

    // Show message
    showMessage(state);

    // Auto-revert to idle after 3s (except idle)
    if (state !== 'idle') {
      clearTimeout(messageTimer);
      messageTimer = setTimeout(() => setState('idle'), 4000);
    }
  }

  function showMessage(state) {
    const msgs = MESSAGES[state];
    const msg  = msgs[Math.floor(Math.random() * msgs.length)];
    const el   = document.getElementById('bird-message');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('pop');
    void el.offsetWidth; // reflow
    el.classList.add('pop');
  }

  function init() {
    // Pulse idle periodically
    setInterval(() => {
      if (currentState === 'idle') {
        showMessage('idle');
      }
    }, 8000);
    setState('idle');
  }

  return { setState, init, showMessage };
})();
