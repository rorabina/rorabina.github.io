// Standalone Web Setting: Live PST Clock Fallback
(function applyPstClockSetting() {
  if (window.__rorabinaPstClockStarted) return;
  window.__rorabinaPstClockStarted = true;

  const tickClock = () => {
    const nowPST =
      new Date().toLocaleString('en-US', {
        timeZone: 'Asia/Manila',
        dateStyle: 'medium',
        timeStyle: 'medium',
        hour12: true
      }) + ' PST';
    document.querySelectorAll('.pst-live-clock').forEach((el) => {
      if (!el.querySelector('#live-clock')) el.textContent = nowPST;
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tickClock, { once: true });
  } else {
    tickClock();
  }
  setInterval(tickClock, 1000);
})();
