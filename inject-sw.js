const fs = require('fs');
const path = require('path');

function walkDir(dir) {
  fs.readdirSync(dir).forEach(file => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (file !== '.git' && file !== '.github') walkDir(fullPath);
    } else if (path.extname(fullPath) === '.html') {
      let content = fs.readFileSync(fullPath, 'utf8');
      content = content.replace(/\s*<script src="\/?pwa-cache-manager\.js"><\/script>\s*/g, '\n');
      content = content.replace(/\s*<script src="\/?pwa-offline-ui\.js"><\/script>\s*/g, '\n');
      content = content.replace(/\s*<script src="\/?sw-register\.js"><\/script>\s*/g, '\n');

      const scriptTags = [
        '<script src="/pwa-cache-manager.js"></script>',
        '<script src="/pwa-offline-ui.js"></script>',
        '<script src="/sw-register.js"></script>'
      ].join('\n');

      content = content.replace('</body>', `${scriptTags}\n</body>`);
      fs.writeFileSync(fullPath, content, 'utf8');
    }
  });
}

walkDir('./');
