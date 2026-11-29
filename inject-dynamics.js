const fs = require('fs');

module.exports = function injectDynamics() {
  const htmlFiles = fs.readdirSync('./').filter(file => file.endsWith('.html'));

  const now = new Date();
  const buildTimeString = now.toLocaleString('en-US', {
    timeZone: 'Asia/Manila',
    dateStyle: 'medium',
    timeStyle: 'medium',
    hour12: true
  }) + ' PST';

  // iOS Glassmorphism Navbar Script (injected across all HTML pages)
  const iosGlassNavScript = `  <script id="ios-glass-nav-script">
  (function applyIOSGlassNav() {
    const style = document.createElement('style');
    style.textContent = \`
      .ios-glass-navbar {
        background: rgba(28, 28, 30, 0.45) !important;
        backdrop-filter: blur(20px) saturate(180%) !important;
        -webkit-backdrop-filter: blur(20px) saturate(180%) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        box-shadow:
          0 8px 32px rgba(0, 0, 0, 0.37),
          inset 0 1px 0 rgba(255, 255, 255, 0.25) !important;
        transition: background 0.3s ease, backdrop-filter 0.3s ease, border-color 0.3s ease !important;
      }

      .ios-glass-navbar:hover {
        background: rgba(38, 38, 42, 0.55) !important;
        border-color: rgba(255, 255, 255, 0.24) !important;
      }

      .ios-glass-navbar ul ul,
      .ios-glass-navbar [class*="dropdown"],
      .ios-glass-navbar [class*="menu"] {
        background: rgba(28, 28, 30, 0.72) !important;
        backdrop-filter: blur(24px) saturate(180%) !important;
        -webkit-backdrop-filter: blur(24px) saturate(180%) !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        border-radius: 16px !important;
      }
    \`;
    document.head.appendChild(style);

    function styleNavbar() {
      let nav = document.querySelector('header nav, nav.navbar, nav, header');

      if (!nav || nav.offsetHeight > 140) {
        const links = Array.from(document.querySelectorAll('a'));
        const merchLink = links.find(a => a.textContent.trim() === 'Merch');
        if (merchLink) {
          let parent = merchLink.parentElement;
          while (parent && parent !== document.body) {
            const rect = parent.getBoundingClientRect();
            if (rect.width > 500 && rect.height >= 45 && rect.height <= 120 && rect.top < 100) {
              nav = parent;
              break;
            }
            parent = parent.parentElement;
          }
        }
      }

      if (nav) {
        nav.classList.add('ios-glass-navbar');
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', styleNavbar);
    } else {
      styleNavbar();
    }
  })();
  </script>\n</body>`;

  htmlFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // 1. Inject Web App Manifest link into <head>
    if (!content.includes('rel="manifest"') && !content.includes('href="manifest.json"')) {
      content = content.replace(/<\/head>/i, '  <link rel="manifest" href="manifest.json">\n</head>');
    }

    // 2. Inject sw-register.js script right before </body>
    if (!content.includes('sw-register.js')) {
      content = content.replace(/<\/body>/i, '  <script src="sw-register.js"></script>\n</body>');
    }

    // 3. Inject animated-header.js ONLY into index.html homepage
    if (file === 'index.html' && !content.includes('animated-header.js')) {
      content = content.replace(/<\/body>/i, '  <script src="animated-header.js"></script>\n</body>');
    }

    // 4. Inject iOS Glassmorphism Navbar script into all HTML pages
    if (!content.includes('ios-glass-nav-script')) {
      content = content.replace(/<\/body>/i, iosGlassNavScript);
    }

    // 5. Replace NULL1 / NUL1 with build time
    content = content.replace(/NULL1|NUL1/g, `<span class="site-last-updated" style="font:inherit; color:inherit;">${buildTimeString}</span>`);

    // 6. Replace NULL2 / NUL2 with live clock
    const liveClockHtml = '<span class="pst-live-clock" style="font:inherit; color:inherit;"><span id="live-clock">Loading clock...</span></span>' +
      '<script>' +
      '(function() {' +
      '  function updateClock() {' +
      '    const now = new Date();' +
      '    const timeStr = now.toLocaleString("en-US", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "medium", hour12: true }) + " PST";' +
      '    const el = document.getElementById("live-clock");' +
      '    if (el) el.innerHTML = timeStr;' +
      '  }' +
      '  setInterval(updateClock, 1000);' +
      '  updateClock();' +
      '})();' +
      '</script>';
    content = content.replace(/NULL2|NUL2/g, liveClockHtml);

    // 7. Replace NULL3 / NUL3 with live countdown
    const targetDate = new Date('2028-03-01T10:00:00+08:00').getTime();
    const countdownHtml = '<span class="target-countdown" style="font:inherit; color:inherit;"><span id="live-countdown">Calculating countdown...</span></span>' +
      '<script>' +
      '(function() {' +
      '  const targetTime = ' + targetDate + ';' +
      '  function updateCountdown() {' +
      '    const now = new Date().getTime();' +
      '    const distance = targetTime - now;' +
      '    const el = document.getElementById("live-countdown");' +
      '    if (!el) return;' +
      '    if (distance < 0) {' +
      '      el.innerHTML = "Target Reached";' +
      '      return;' +
      '    }' +
      '    const days = Math.floor(distance / (1000 * 60 * 60 * 24));' +
      '    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));' +
      '    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));' +
      '    const seconds = Math.floor((distance % (1000 * 60)) / 1000);' +
      '    el.innerHTML = days + "d " + hours + "h " + minutes + "m " + seconds + "s";' +
      '  }' +
      '  setInterval(updateCountdown, 1000);' +
      '  updateCountdown();' +
      '})();' +
      '</script>';
    content = content.replace(/NULL3|NUL3/g, countdownHtml);

    fs.writeFileSync(file, content, 'utf8');
  });

  console.log('Dynamics, clock, countdown, iOS glass navbar, and animation script injected successfully.');
};
