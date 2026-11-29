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

  // iOS Glassmorphism Navbar Script (tailored for Mobirise Sticky Navbar)
  const iosGlassNavScript = `  <script id="ios-glass-nav-script">
  (function applyIOSGlassNav() {
    const style = document.createElement('style');
    style.textContent = \`
      /* Keep outer Mobirise header wrapper transparent so background shows through */
      section[class*="menu"],
      header {
        background: transparent !important;
      }

      .ios-glass-navbar {
        border-radius: 999px !important;

        /* Authentic iOS Frosted Dark Glass */
        background: rgba(22, 22, 24, 0.52) !important;
        backdrop-filter: blur(24px) saturate(190%) !important;
        -webkit-backdrop-filter: blur(24px) saturate(190%) !important;
        border: 1px solid rgba(255, 255, 255, 0.22) !important;
        box-shadow:
          0 10px 30px rgba(0, 0, 0, 0.25),
          inset 0 1px 0 rgba(255, 255, 255, 0.35),
          inset 0 -1px 0 rgba(255, 255, 255, 0.08) !important;
        transition: background 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease !important;
      }

      .ios-glass-navbar:hover {
        background: rgba(28, 28, 32, 0.62) !important;
        border-color: rgba(255, 255, 255, 0.32) !important;
      }

      /* Strip opaque Mobirise inner backgrounds so only one unified glass pill renders */
      .ios-glass-navbar .container,
      .ios-glass-navbar .container-fluid,
      .ios-glass-navbar .navbar-collapse,
      .ios-glass-navbar .navbar-nav {
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
      }

      /* Frosted glass dropdown menus */
      .ios-glass-navbar .dropdown-menu,
      .ios-glass-navbar ul ul {
        background: rgba(24, 24, 28, 0.78) !important;
        backdrop-filter: blur(24px) saturate(180%) !important;
        -webkit-backdrop-filter: blur(24px) saturate(180%) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-radius: 18px !important;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35) !important;
      }
    \`;
    document.head.appendChild(style);

    function styleNavbar() {
      let nav = document.querySelector('nav.navbar');

      if (!nav) {
        const links = Array.from(document.querySelectorAll('a'));
        const merchLink = links.find(a => a.textContent.trim() === 'Merch');
        if (merchLink) {
          let parent = merchLink.parentElement;
          while (parent && parent !== document.body) {
            const rect = parent.getBoundingClientRect();
            const bg = window.getComputedStyle(parent).backgroundColor;
            if (
              rect.width > 500 &&
              rect.height >= 45 &&
              rect.height <= 120 &&
              rect.top < 120 &&
              bg !== 'rgba(0, 0, 0, 0)' &&
              bg !== 'transparent'
            ) {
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
