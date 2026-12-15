const fs = require('fs');

function orderSettingScripts(scripts) {
  const priorityOrder = [
    'settings/dark-mode-core-setting.js',
    'settings/dark-mode-rules-setting.js',
    'settings/image-section-buttons-setting.js',
    'settings/dark-mode-ui-setting.js',
    'settings/glass-nav-setting.js',
    'settings/glass-nav-typography-setting.js',
    'settings/split-nav-menus-setting.js',
    'settings/split-nav-builder-setting.js',
    'settings/split-nav-sync-setting.js'
  ];
  const prioritySet = new Set(priorityOrder);

  const orderedPriority = priorityOrder.filter((script) => scripts.includes(script));
  const sortedRemaining = [...scripts]
    .filter((script) => !prioritySet.has(script))
    .sort((a, b) => a.localeCompare(b));

  return [...orderedPriority, ...sortedRemaining];
}

module.exports = function injectDynamics() {
  const rootFiles = fs.readdirSync('./');
  const htmlFiles = rootFiles.filter((file) => file.endsWith('.html'));

  // Auto-discover standalone web setting modules (*-setting.js) in root and settings/
  const rootSettingScripts = rootFiles.filter((file) => file.endsWith('-setting.js')).sort();
  const settingsDir = './settings';
  const folderSettingScripts = fs.existsSync(settingsDir)
    ? fs
        .readdirSync(settingsDir)
        .filter((file) => file.endsWith('-setting.js'))
        .sort()
        .map((file) => `settings/${file}`)
    : [];
  const settingScripts = orderSettingScripts([...rootSettingScripts, ...folderSettingScripts]);

  const now = new Date();
  const buildTimeString =
    now.toLocaleString('en-US', {
      timeZone: 'Asia/Manila',
      dateStyle: 'medium',
      timeStyle: 'medium',
      hour12: true
    }) + ' PST';

  htmlFiles.forEach((file) => {
    let content = fs.readFileSync(file, 'utf8');

    // Clean up legacy animated-header.js, old root *-setting.js, PWA tags, and previous anti-FOUC tags
    content = content.replace(/\s*<script src="animated-header\.js"><\/script>\s*/g, '\n');
    content = content.replace(/\s*<script src="[^"/]+-setting\.js"><\/script>\s*/g, '\n');
    content = content.replace(/\s*<script src="\/?pwa-cache-manager\.js"><\/script>\s*/g, '\n');
    content = content.replace(/\s*<script src="\/?pwa-offline-ui\.js"><\/script>\s*/g, '\n');
    content = content.replace(/\s*<script src="\/?sw-register\.js"><\/script>\s*/g, '\n');
    content = content.replace(/\s*<style id="anti-fouc-style">[\s\S]*?<\/style>\s*/g, '\n');
    content = content.replace(/\s*<script id="anti-fouc-head">[\s\S]*?<\/script>\s*/g, '\n');
    content = content.replace(/\s*<script id="anti-fouc-reveal">[\s\S]*?<\/script>\s*/g, '\n');

    // 0. Inject pre-paint anti-FOUC gate into <head> before first render
    const antiFoucHead =
      '  <style id="anti-fouc-style">\n' +
      '    html.setting-loading body { opacity: 0 !important; }\n' +
      '  </style>\n' +
      '  <script id="anti-fouc-head">\n' +
      '    document.documentElement.classList.add("setting-loading");\n' +
      '    setTimeout(function() {\n' +
      '      document.documentElement.classList.remove("setting-loading");\n' +
      '    }, 1000);\n' +
      '  </script>\n' +
      '</head>';
    content = content.replace(/<\/head>/i, antiFoucHead);

    // 1. Inject Web App Manifest link into <head>
    if (!content.includes('rel="manifest"') && !content.includes('href="manifest.json"')) {
      content = content.replace(/<\/head>/i, '  <link rel="manifest" href="manifest.json">\n</head>');
    }

    // 2. Inject PWA modules in strict load order before sw-register.js
    const pwaScripts =
      '  <script src="pwa-cache-manager.js"></script>\n' +
      '  <script src="pwa-offline-ui.js"></script>\n' +
      '  <script src="sw-register.js"></script>\n' +
      '</body>';
    content = content.replace(/<\/body>/i, pwaScripts);

    // 3. Auto-inject all standalone *-setting.js modules into every HTML page
    settingScripts.forEach((scriptFile) => {
      if (!content.includes(`src="${scriptFile}"`)) {
        content = content.replace(/<\/body>/i, `  <script src="${scriptFile}"></script>\n</body>`);
      }
    });

    // 4. Replace NULL1 / NUL1 with build time while preserving Mobirise typography
    content = content.replace(
      /NULL1|NUL1/g,
      `<span class="site-last-updated" style="color:inherit;">${buildTimeString}</span>`
    );

    // 5. Replace NULL2 / NUL2 with live clock while preserving Mobirise typography
    const liveClockHtml =
      '<span class="pst-live-clock" style="color:inherit;"><span id="live-clock">Loading clock...</span></span>' +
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

    // 6. Replace NULL3 / NUL3 with live countdown while preserving Mobirise typography & bold styling
    const targetDate = new Date('2028-03-01T10:00:00+08:00').getTime();
    const countdownHtml =
      '<span class="target-countdown" style="color:inherit; font-weight:inherit;"><strong id="live-countdown" style="font-weight:inherit;">Calculating countdown...</strong></span>' +
      '<script>' +
      '(function() {' +
      '  const targetTime = ' +
      targetDate +
      ';' +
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

    // 7. Reveal the page right after all setting scripts and dynamic blocks have executed
    content = content.replace(
      /<\/body>/i,
      '  <script id="anti-fouc-reveal">document.documentElement.classList.remove("setting-loading");</script>\n</body>'
    );

    fs.writeFileSync(file, content, 'utf8');
  });

  console.log(
    `Dynamics, clock, countdown, and ${settingScripts.length} setting module(s) [${settingScripts.join(', ')}] injected successfully.`
  );
};