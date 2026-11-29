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

  // Frosted Glassmorphism Navbar Script (targets the inner pill container)
  const glassNavScript = `  <script id="glass-nav-script">
  (function applyGlassNav() {
    const style = document.createElement('style');
    style.textContent = \`
      /* Keep the outer full-width Mobirise header/nav completely invisible even on hover */
      section[class*="menu"],
      header,
      nav.navbar,
      nav.navbar:hover,
      nav.navbar.scrolled,
      nav.navbar.opened {
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
        border: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }

      /* Apply clear white translucent frosted glass strictly to the inner pill container */
      .glass-nav-pill {
        border-radius: 999px !important;
        background: rgba(255, 255, 255, 0.08) !important;
        background-color: rgba(255, 255, 255, 0.08) !important;
        backdrop-filter: blur(22px) saturate(160%) !important;
        -webkit-backdrop-filter: blur(22px) saturate(160%) !important;
        border: 1px solid rgba(255, 255, 255, 0.28) !important;
        box-shadow:
          0 8px 32px rgba(0, 0, 0, 0.24),
          inset 0 1px 0 rgba(255, 255, 255, 0.45),
          inset 0 -1px 0 rgba(255, 255, 255, 0.12) !important;
        transition: background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease !important;
      }

      .glass-nav-pill:hover {
        background: rgba(255, 255, 255, 0.14) !important;
        background-color: rgba(255, 255, 255, 0.14) !important;
        border-color: rgba(255, 255, 255, 0.42) !important;
      }

      /* Keep inner link wrappers transparent so there's no double-box inside the pill */
      .glass-nav-pill .navbar-collapse,
      .glass-nav-pill .navbar-nav {
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
      }

      /* Frosted glass dropdown menus */
      .glass-nav-pill .dropdown-menu,
      .glass-nav-pill ul ul {
        background: rgba(255, 255, 255, 0.14) !important;
        backdrop-filter: blur(24px) saturate(160%) !important;
        -webkit-backdrop-filter: blur(24px) saturate(160%) !important;
        border: 1px solid rgba(255, 255, 255, 0.28) !important;
        border-radius: 18px !important;
        box-shadow:
          0 12px 32px rgba(0, 0, 0, 0.30),
          inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      }
    \`;
    document.head.appendChild(style);

    function styleNavbarPill() {
      // Look inside nav.navbar for Mobirise's inner pill container (.container or .container-fluid)
      let pill = document.querySelector('nav.navbar > .container, nav.navbar > .container-fluid');

      // Fallback: walk up from the 'Merch' link to find the capsule container narrower than the full viewport
      if (!pill) {
        const links = Array.from(document.querySelectorAll('a'));
        const merchLink = links.find(a => a.textContent.trim() === 'Merch');
        if (merchLink) {
          let parent = merchLink.parentElement;
          while (parent && parent !== document.body) {
            const rect = parent.getBoundingClientRect();
            if (
              rect.width >= 480 &&
              rect.width < window.innerWidth - 24 &&
              rect.height >= 44 &&
              rect.height <= 110 &&
              rect.top < 120
            ) {
              pill = parent;
              break;
            }
            parent = parent.parentElement;
          }
        }
      }

      if (pill) {
        pill.classList.add('glass-nav-pill');
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', styleNavbarPill);
    } else {
      styleNavbarPill();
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

    // 4. Inject Glassmorphism Navbar script into all HTML pages
    if (!content.includes('glass-nav-script')) {
      content = content.replace(/<\/body>/i, glassNavScript);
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

  console.log('Dynamics, clock, countdown, glass navbar, and animation script injected successfully.');
};
